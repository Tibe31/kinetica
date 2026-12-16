import {workbench} from './workbench.js'
import {outcome} from './predictions.js'
import {comparison} from './comparison.js'
import './experiments.css'
import {cycleView} from './cycle-view.js'
import {controlFlow} from './control-flow.js'
import * as T from 'three'
import './physics.css'
import './joint-traces.css'
import {jointTraces} from './joint-traces.js'
import {connectPhysics,go} from './path.js'
const $=s=>document.querySelector(s)
const fmt=(x,n=2)=>Number(x).toFixed(n)
const base='http://127.0.0.1:8765'
const modes={expert:'lungo1 · PPO',student:'Studente · imitazione',pose:'Solo PD · posa fissa',free:'Motori spenti'}
const settings=[
 ['speed','Avanti','m/s',0,1,.05,.45],['push','Spinta a 3 s','N',-180,180,10,0],
 ['gravity','Gravità','m/s²',0,15,.01,9.81],['friction','Attrito μ','',.05,1.5,.05,1],['delay','Ritardo','tick',0,6,1,0]]
const fields=settings.map(([id,label,unit,min,max,step,v])=>'<label>'+label+' <b></b><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>').join('')
function graph(frames){
 const line=(get,color)=>'<polyline stroke="'+color+'" points="'+frames.map((r,i)=>i+','+(48-38*get(r))).join(' ')+'"/>'
 return '<svg viewBox="0 0 300 68" preserveAspectRatio="none" fill="none"><path d="M0 48H300" stroke="#51636a"/>'+line(r=>r.obs[6],'#baff50')+line(r=>r.vx,'#59d6ff')+'<line id="cursor" y2="68" stroke="white"/></svg>'
}
export function physicsLab({root,ground,scene,joints,update,reset,exit,pose,neutral,hideInfo,collapse}){
 const panel=$('#dynamics'),trace=$('#trace'),hero=$('#hero')
 const markers=[0x56deff,0xffac55,0xbaff50].map((color,i)=>{
  const marker=new T.Mesh(new T.RingGeometry(.65,1,40),new T.MeshBasicMaterial({color,side:T.DoubleSide,depthTest:false}))
  marker.renderOrder=10;marker.visible=false;scene.add(marker);return marker
 })
 let data,active=false,playing=false,stamp=0,idx=0,token=0,updateComparison,updateTraces,episode,updateFlow
 const compare=comparison(modes,settings)
 const height=ground.position.z
 panel.innerHTML='<div class="row"><button id="leaveLab" data-page="home">← Home</button><small>MUJOCO · REPLAY 50 HZ</small></div>'+
 '<select aria-label="Controllore" id="actor">'+Object.entries(modes).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')+'</select>'+
 '<div class="knobs">'+fields+'</div><div class="actions"><button id="solve" hidden class="primary">Simula nuovi parametri</button><button class="outline" id="fit">Addestra studente</button></div><small id="pending" hidden>Modifiche da applicare</small>'+
 '<details><summary>Che cosa cambia quando sposto un cursore?</summary><p>Prova con lungo1 e 0,45 m/s. In sei secondi percorreresti 2,70 m se mantenessi subito quella velocità. È una richiesta. Confrontala con la distanza ottenuta e controlla se il bacino rimane sopra la soglia per tutta la prova.</p><p><b>Spinta a 3 s.</b> Passa da 0 a 60 N e simula di nuovo. La forza laterale agisce per 5 intervalli da 20 ms, cioè 0,10 s. Osserva i carichi sui piedi prima e dopo 3 s. Una differenza dopo 3,10 s è già una conseguenza della spinta.</p><p><b>Gravità e attrito.</b> Riparti senza spinta. La gravità determina quanto il corpo viene accelerato verso il basso. Riduci solo μ, il coefficiente di attrito. Il piede ha meno presa a parità di carico. Controlla se scivola prima di concludere che la policy ha sbagliato.</p><p><b>Ritardo.</b> Un tick qui è una decisione ogni 20 ms. Con 2 tick la decisione delle 3,00 s viene usata a 3,04 s. Segui il ginocchio e confronta azione calcolata e applicata. Nel LAB 3D 05 misuri invece l’intervallo fra la pressione e la ricezione di un singolo comando.</p></details>'+
 '<details><summary>Come impara lo studente</summary><p>Il maestro mostra cosa chiedere ai 24 giunti. Lo studente conserva la parte della rete che interpreta i sensori e impara a riprodurre le 24 risposte. Ogni dimostrazione aggiunge 200 esempi. Ogni nuovo training sostituisce lo studente precedente.</p><button id="explainFit">Tappa 5 · Esempio sul ginocchio →</button><p>Inizia con una dimostrazione e lascia λ a 0,001. Poi ripeti con tre. Aumentando λ chiedi al programma di preferire pesi più piccoli, anche se la copia diventa meno precisa.</p><label>Dimostrazioni da 4 s <select id="count"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label><label>Regolarizzazione λ <select id="reg"><option>0.001</option><option>0.1</option><option>1</option><option>10</option></select></label></details>'+
 '<div id="state" role="status"></div><div id="transport" hidden><div id="measures"></div><div id="barSlot"><div class="row" id="replayBar"><button id="playback">Pausa</button><input id="scrub" aria-label="Tempo MuJoCo" type="range" min="0" max="299" value="0"><output id="seconds"></output><button id="slow" aria-label="Cambia velocità del replay">1×</button><button id="toRobot" aria-label="Torna al robot">↑</button></div></div><div class="cycleLinks"><button id="freeze">Ferma e segui in 3D</button></div><div id="predictionResult" hidden></div></div>'
 const bench=workbench(panel,trace)
 const slot=$('#barSlot'),bar=$('#replayBar')
 function dock(){
  bar.classList.toggle('docked',active&&!trace.hidden&&!hero.classList.contains('guided')&&slot.getBoundingClientRect().top<=0)
 }
 window.addEventListener('scroll',dock,{passive:true})
 window.addEventListener('resize',dock)
 new ResizeObserver(dock).observe(slot)
 $('#toRobot').onclick=()=>hero.scrollIntoView()
 $('#undo').onclick=()=>{
  $('#actor').value=data.mode
  for(const [id] of settings){
   const el=$('#'+id);el.value=episode[id];el.oninput()
  }
  bench.status.textContent=''
  syncSolve()
 }
 function seek(i){
  updateFlow.stop()
  idx=i
  play(false)
  draw(i)
 }
 function syncSolve(){
  const fixed=['free','pose'].includes($('#actor').value)
  const changed=episode&&($('#actor').value!==data.mode||settings.some(([id])=>!(fixed&&['speed','delay'].includes(id))&&+$('#'+id).value!==episode[id]))
  bench.sync(changed,$('#fit').disabled,!!episode)
  $('#solve').disabled=$('#fit').disabled||!!episode&&!changed
  $('#solve').hidden=$('#solve').disabled
  $('#solve').textContent=episode?({pose:'Simula posa fissa',free:'Simula a motori spenti'}[$('#actor').value]||'Simula modifiche'):'Riprova simulazione'
  $('#pending').hidden=!changed||$('#fit').disabled
 }
 $('#actor').onchange=syncSolve
 for(const [id,,unit] of settings){
  const el=$('#'+id)
  const show=()=>el.previousElementSibling.textContent=el.value+' '+unit
  el.oninput=()=>{show();syncSolve()};show()
 }
 let factor=1
 function play(on){
  document.querySelector('#flow')?.classList.toggle('running',on)
  playing=on;stamp=performance.now()-idx*20/factor
  $('#playback').textContent=on?'Pausa':idx===299?'Rivedi':idx===0?'Riproduci':'Riprendi'
 }
 $('#slow').onclick=()=>{factor=factor===1?.25:1;$('#slow').textContent=factor+'×';play(playing)}
 $('#playback').onclick=()=>{updateFlow.stop();if(idx===299)draw(0);play(!playing)}
 $('#scrub').oninput=e=>seek(+e.target.value)

 function draw(i){
  idx=i
  const f=data.frames[i], [x,y,z,w,a,b,c]=f.root
  root.position.z=z+height
  root.quaternion.set(a,b,c,w).normalize()
  ground.visible=true;ground.position.set(-x,-y,height)
  data.names.forEach((name,k)=>joints[name.replace(/_joint$/,'_link')].set(f.q[k]))
  markers.forEach((marker,k)=>{
   const p=k===2?f.com:f.centers[k]
   marker.visible=k===2||f.feet[k]>1
   marker.position.set(p[0]-x,p[1]-y,height+.003)
   marker.scale.setScalar(k===2?.025:Math.min(.11,.025+f.feet[k]*.00015))
  })
  $('#measures').innerHTML=[['Bacino',fmt(z)+' m'],['Inclinazione',fmt(f.tilt,1)+'°'],['Piede sinistro',Math.round(f.feet[0])+' N'],['Piede destro',Math.round(f.feet[1])+' N']].map(([l,v])=>'<div>'+l+'<b>'+v+'</b></div>').join('')
  $('#scrub').value=i;$('#seconds').textContent=fmt(f.t)+' s'
  $('#cursor').setAttribute('x1',i);$('#cursor').setAttribute('x2',i)
  updateTraces(i)
  updateComparison(i)
  const joint=$('#motor').value
  updateFlow(i,joint==='all'?data.names.indexOf('left_knee_joint'):+joint,playing)
  if($('#vector').open)$('#values').textContent=Object.entries({'Giroscopio':[0,3],'Gravità':[3,6],'Comando':[6,9],'Fase':[9,11],'q − q₀':[11,35],'dq':[35,59],'Ultima azione':[59,83]}).map(([l,[a,b]])=>l+' ['+a+'…'+(b-1)+']\n'+f.obs.slice(a,b).map(n=>fmt(n,3)).join('  ')).join('\n\n')
  $('#liveV').textContent='vx '+fmt(f.vx)+' m/s · comando '+fmt(f.obs[6])+' m/s'
  update()
 }
 function diagnostics(config,updateEpisode){
  const f=data.frames, tail=f.at(-1),report=data.report
  const driven=['expert','student'].includes(data.mode)
  const desc='<small>REPLAY ATTIVO · 6 S</small><h3>'+modes[data.mode]+'</h3>'+(driven?'Richiesta '+String(config.speed).replace('.',',')+' m/s · ':'')+'Spostamento X '+fmt(tail.root[0]-f[0].root[0]).replace('.',',')+' m · '+(f.some(t=>t.root[2]<.4)?'caduta':'bacino ≥ 40 cm')
  bench.select('sim')
  trace.hidden=false
  bench.train.querySelector('#trainingReport')?.remove()
  trace.innerHTML='<details id="comparison"><summary>Confronta due prove</summary><div id="compareContent"></div></details><div id="jointOverview"></div>'+
   '<p>Campionamento ogni 20 ms. Passo fisico di 5 ms. Ritardo impostato '+config.delay*20+' ms. Parametri del replay · g '+config.gravity+' m/s² · μ '+config.friction+' · spinta laterale '+config.push+' N per 100 ms.</p>'+
   '<div class="row"><small>VELOCITÀ · 6 S</small><output id="liveV"></output></div><div id="chart">'+graph(f)+'</div><p>Verde · richiesta longitudinale nel corpo. Azzurro · velocità lungo X nel mondo. Se il robot ruota, gli assi divergono. Tocca il grafico per fermarti su un campione.</p>'+
   '<details id="vector"><summary>Esamina gli 83 valori al tempo selezionato</summary><pre id="values"></pre></details>'+
   (report?'<details id="trainingReport" open><summary>Ultimo training · '+report.samples+' campioni</summary><p>Quanto è simile la copia? Su una prova separata a 0,45 m/s lo studente riceve le stesse osservazioni del maestro. Confrontiamo le 24 risposte, eleviamo le differenze al quadrato e facciamo la media. Più il risultato è vicino a zero, più le risposte si somigliano.</p><p>Rispondendo sempre zero, l’errore sarebbe '+report.before.toExponential(3)+', dopo il training '+report.after.toExponential(3)+'. Sugli esempi usati per imparare è '+report.train.toExponential(3)+'. λ = '+report.reg+'. Ora seleziona lo studente e verifica se riesce a camminare da solo. Guarda quanto avanza e se cade.</p></details>':'')
  trace.insertAdjacentHTML('beforeend','<p>Azzurro e arancio indicano gli appoggi sinistro e destro. Il cerchio verde mostra la proiezione del centro di massa. La camera segue il bacino. Il modello fisico ha 24 giunti attivi e testa fissa.</p><button class="outline" id="downloadLog">Salva episodio JSON ↓</button>')
  $('#downloadLog').onclick=()=>{
   const blob=new Blob([JSON.stringify({config,...data})],{type:'application/json'})
   const file=document.createElement('a')
   file.href=URL.createObjectURL(blob)
   file.download='kinetica-'+data.mode+'-'+Date.now()+'.json'
   file.click();setTimeout(()=>URL.revokeObjectURL(file.href),2000)
  }
  updateComparison=compare($('#compareContent'),data,config,seek)
  if($('#trainingReport'))bench.train.append($('#trainingReport'))
  $('#predictionResult').hidden=true
  if(!updateEpisode)outcome($('#predictionResult'),data,config,i=>{
   seek(i)
   hero.scrollIntoView({block:'start'})
  })
  $('#state').innerHTML=desc
  bench.status.textContent=''
  updateTraces=jointTraces($('#jointOverview'),data,seek,()=>{updateFlow.stop();draw(idx)})
  const cycle=cycleView($('#flow'),data,{root,ground,joints,markers,height,update},draw)
  updateFlow=controlFlow($('#flow'),data,config,seek,()=>play(false),cycle)
  $('#freeze').onclick=()=>updateFlow.start()
  $('#vector').ontoggle=()=>{if(active&&data)draw(idx)}
  $('#chart').onclick=e=>{const box=$('#chart').getBoundingClientRect();seek(Math.max(0,Math.min(299,Math.floor((e.clientX-box.left)*300/box.width))))}
 }
 async function run(fit=false){
  updateFlow?.leave()
  const request=++token
  play(false)
  const config={fit,mode:$('#actor').value,count:+$('#count').value,reg:+$('#reg').value}
  for(const [id] of settings)config[id]=+$('#'+id).value
  if(!fit&&['free','pose'].includes(config.mode))config.speed=config.delay=0
  $('#solve').disabled=$('#fit').disabled=true
  syncSolve()
  bench.status.textContent=fit?'Raccolgo dimostrazioni, addestro e valuto…':'Calcolo 1.200 passi fisici…'
  try{
   const res=await fetch(base+'/api/episode',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(config),signal:AbortSignal.timeout(60000)})
   const result=await res.json()
   if(request!==token)return
   if(!res.ok){bench.status.textContent=result.error;return}
   const updateEpisode=!!episode
   data=result;episode=config
   $('#actor').value=data.mode
   $('#transport').hidden=false
   diagnostics(config,updateEpisode)
   bench.select(fit||location.hash.startsWith('#prova-5')&&!updateEpisode?'train':'sim')
   draw(0);play(true);dock()
  }catch{
   if(request===token)bench.status.textContent='Motore locale non raggiungibile. Avvia Avvia-Kinetica.cmd e apri la guida sulla porta 8765.'
  }finally{if(request===token){$('#fit').disabled=false;syncSolve()}}
 }
 $('#solve').onclick=()=>run()
 $('#fit').onclick=()=>run(true)
 function close(){
  if(!active)return
  updateFlow?.leave()
  token++;active=false;dock();play(false);neutral();hideInfo()
  episode=null;$('#state').replaceChildren()
  bench.select('sim')
  trace.replaceChildren()
  bench.train.querySelector('#trainingReport')?.remove()
  markers.forEach(m=>m.visible=false)
  panel.hidden=trace.hidden=$('#transport').hidden=true
  $('.intro').hidden=false
  hero.classList.remove('physical')
  $('#pins').hidden=false
  $('#solve').disabled=$('#fit').disabled=false
  if(/^#(mujoco|prova-[1-7](?:-si|-no)?)$/.test(location.hash)){
   history.replaceState(null,'','#home')
   $('#courses').hidden=false
   document.title='Unitree R1 EDU · Kinetica'
   document.querySelectorAll('nav button').forEach(button=>{
    button.classList.toggle('active',button.dataset.page==='home')
    if(button.dataset.page==='home')button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
   })
  }
 }
 function open(mode='expert',params={}){
  if(active)return
  exit();hideInfo();neutral();collapse();reset()
  pose.hidden=true;$('#tools').children[3].classList.remove('on')
  panel.hidden=false;active=true;
  bench.select('sim');panel.querySelectorAll('details').forEach(el=>el.open=false);hero.classList.add('physical')
  $('.intro').hidden=$('#pins').hidden=true
  $('#actor').value=mode
  for(const [id,,,,,,defaultValue] of settings){const el=$('#'+id);el.value=params[id]??defaultValue;el.oninput()}
  hero.scrollIntoView({block:'start'});run()
 }
 $('#explainFit').onclick=()=>go('studente')
 connectPhysics(open)
 return {close,frame(now){
  if(!playing)return
  const n=Math.max(0,Math.min(299,Math.floor((now-stamp)*factor/20)))
  if(n!==idx)draw(n)
  if(n===299)play(false)
 }}
}
