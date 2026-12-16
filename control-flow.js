import {openJourney} from './journey.js'
import {explainStep,jointLabel} from './flow-lesson.js'
import {model} from './flow-models.js'

import './control-flow.css'
const fmt=(x,n=3)=>Number(x).toFixed(n)
const glyph=body=>'<svg aria-hidden="true" viewBox="0 0 120 76" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'+body+'</svg>'
const packet=glyph([0,1,2].map(i=>`<g transform="translate(0 ${i*17})"><rect x="25" y="12" width="70" height="13" rx="4" fill="#163448"/><path d="M32 18h6m6 0h${12+i*9}"/><circle cx="87" cy="18" r="2" fill="currentColor"/></g>`).join(''))
const vector=glyph(Array.from({length:12},(_,i)=>'<path d="M'+(16+i*8)+' 37v20" stroke-width="4"/>').join(''))
const command=glyph([24,49,32,55].map((y,i)=>`<g transform="translate(${30+i*20} 0)"><path d="M0 12v52" opacity=".5"/><rect x="-6" y="${y-4}" width="12" height="8" rx="3" fill="currentColor"/></g>`).join(''))
const motor=glyph('<path d="M47 8L60 35" stroke-width="12"/><g class="lever"><path d="M60 35v30" stroke-width="12"/><path d="M60 65h14" stroke-width="7"/></g><circle cx="60" cy="35" r="13" fill="#12212a"/><circle cx="60" cy="35" r="5" fill="currentColor"/>')
// JOINT_TO_IDL in r1_velocity_policy_controller.py, keyed by joint name.
const slots={waist_roll_joint:12,waist_yaw_joint:13}
for(const [side,leg,arm] of [['left',0,15],['right',6,22]]){
 for(const [offset,parts] of [[leg,['hip_pitch','hip_roll','hip_yaw','knee','ankle_pitch','ankle_roll']],[arm,['shoulder_pitch','shoulder_roll','shoulder_yaw','elbow','wrist_roll']]]){
  parts.forEach((name,k)=>slots[side+'_'+name+'_joint']=offset+k)
 }
}
const names=['Sensori','Stato','Ingressi','Policy','Comando','Motore']
const actions=['Invia le misure','Prepara i dati','Consulta la rete','Prepara il comando','Aziona il motore','Mostra il movimento']
const colors=['#5bdeff','#5bdeff','#abaaff','#abaaff','#baff50','#ffac55']
export function controlFlow(el,data,config,seek,pause,cycle){
 const neural=['expert','student'].includes(data.mode),free=data.mode==='free'
 const icons=[vector,packet,'','',command,motor]
 const root=s=>el.querySelector(s)
 el.innerHTML=`
 <button class="leaveCycle">← Torna al replay</button>
 <div class="row"><small class="flowTitle"></small><div class="flowTools"><button class="jrLaunch">▷ Segui i dati in 3D</button><button class="tour">▷ Segui un ciclo</button><button class="flowPrev" aria-label="Campione precedente di 20 ms">← −20 ms</button><button class="flowNext">+20 ms →</button></div></div>
 <div class="deployment"><span>Schema · controller Python su</span><select aria-label="Computer del controller · schema"><option>PC esterno</option><option>Jetson a bordo</option></select><p></p></div>
 <div class="flowHosts"><strong>Robot R1</strong><strong>Messaggi DDS</strong><strong>Controller <small>PC esterno</small></strong></div>
 <div class="flowNodes">${names.map((name,k)=>`<button data-node="${k}" style="--tone:${colors[k]}"><span>0${k+1} · ${name}</span><i>${icons[k]}</i><b></b><small></small><u aria-hidden="true"></u></button>`).join('')}</div>
 <div class="feedbackLine"><span></span></div>
 <div class="flowInfo">
  <h3></h3><p></p><output class="flowExample"></output>
  <details class="flowMath"><summary>Nel codice e nei calcoli</summary><p></p><pre></pre></details>
  <button class="flowLessonLink on" hidden></button>
  <div class="row"><button class="flowBack">← Indietro</button><button class="flowStep"></button></div>
 </div>
 <div class="flowTime"><output></output><input type="range" min="0" max="${data.frames.length-1}" aria-label="Tempo del ciclo di controllo"></div>
 <p class="flowCompare"></p>
 <details><summary>Dentro il controller Python · 200 Hz e 50 Hz</summary>
 <p>Il controller è un programma Python. Il file policy.onnx contiene la rete e i pesi. Il programma apre il file con ort.InferenceSession e usa session.run per calcolare le azioni. Il tuo script specifica CPUExecutionProvider, quindi esegue la rete sulla CPU anche su Jetson. La GPU richiede un provider compatibile configurato esplicitamente. La scelta del computer qui cambia solo lo schema. La simulazione continua sul server locale.</p>
 <p><b>Dal robot al programma.</b> Nel tuo esercizio <code>OnLowState</code> conserva l’ultimo messaggio LowState ricevuto sul topic DDS <code>rt/lowstate</code>. Ogni 5 ms <code>Step</code> usa <code>ReadState</code> per leggere gli angoli, le velocità, il quaternione e il giroscopio. Una lettura può riusare lo stesso messaggio se non ne è arrivato uno nuovo.</p>
 <p><b>Dentro il programma.</b> Durante la camminata, ogni quattro iterazioni <code>PolicyStep</code> unisce le misure al comando di velocità, alla fase del passo e all’azione precedente. <code>BuildObs</code> prepara 83 ingressi e <code>session.run</code> esegue il modello ONNX. Il controller trasforma le 24 uscite in angoli obiettivo.</p>
 <p><b>Ritorno al robot.</b> Ogni 5 ms <code>SetMotor</code> compila i campi e <code>pub.Write</code> pubblica il messaggio LowCmd sul topic DDS <code>rt/lowcmd</code>. Tra due inferenze il programma riutilizza lo stesso obiettivo. La coppia aggiuntiva <code>tau</code> è zero nell’esercizio. Il regolatore può comunque generare coppia correggendo l’errore di posizione.</p>
 <p>Il diagramma segue la fase di camminata del tuo esempio. I valori vengono dal replay locale, che usa una propria rampa di velocità e scambia dati in memoria. Le frecce illustrano il percorso logico, senza misurare la latenza DDS.</p>
 <a href="https://github.com/Tibe31/unitree-r1-experiments/blob/main/unitree_sdk2_python/example/r1/low_level/r1_velocity_policy_controller.py#L89-L189" target="_blank" rel="noopener">Apri r1_velocity_policy_controller.py ↗</a></details>`
 const host=root('.deployment select')
 function describeHost(){
  root('.flowHosts small').textContent=host.value
  const route=host.selectedIndex?'La Jetson è sul robot. Lo stato e i comandi passano tra componenti a bordo.':'Il PC scambia stato e comandi con il robot attraverso la rete.'
  root('.deployment p').textContent=route+' '+(data.mode==='expert'?'Il programma esegue la rete salvata in policy.onnx.':neural?'Il programma usa lo studente che hai addestrato.':'La rete è esclusa in questa prova.')+' In questo replay MuJoCo scambia i dati in memoria.'
 }
 host.onchange=()=>{describeHost();if(selected===3)update(index,j,el.classList.contains('running'))}
 describeHost()
 const nodes=[...el.querySelectorAll('[data-node]')]
 model(nodes[2].querySelector('i'),false)
 model(nodes[3].querySelector('i'),true)
 const bars=nodes[0].querySelectorAll('path')
 const lever=root('.lever')
 let index=0,j=3,selected=0,timer
 root('.jrLaunch').onclick=()=>{stop();pause();openJourney(data,index,j,config.delay,host.selectedIndex===1)}
 const tour=root('.tour')
 function stop(){
  clearInterval(timer);timer=null
  tour.textContent='▷ Segui un ciclo'
 }
 tour.onclick=()=>{
  if(timer){select(selected);return}
  math.open=false
  cycle.enter()
  if(index===data.frames.length-1)seek(0)
  select(0)
  tour.textContent='Ⅱ Ferma percorso'
  timer=setInterval(()=>{
   if(!el.isConnected||el.closest('[hidden]')){stop();return}
   if(selected===5){move();return}
   selected++;update(index,j,false)
  },10000)
  update(index,j,false)
 }
 const next=root('.flowNext'),step=root('.flowStep'),slider=root('input')
 function update(i,joint,playing){
  if(timer&&(i!==index||joint!==j||playing))stop()
  index=i;j=joint
  cycle.frozen(i,j)
  const f=data.frames[i],after=data.frames[i+1]
  const q=f.q[j],dq=f.obs[35+j],target=f.target[j]
  const slot=slots[data.names[j]]
  const value=[fmt(q)+' rad','LowState','83 valori',neural?'24 azioni':'Esclusa',free?'Disattivato':fmt(target)+' rad',fmt(f.torque[j],2)+' N·m']
  root('.flowTitle').textContent='CICLO DI CONTROLLO · '+jointLabel(data.names[j])+' · '+(timer?'passaggio '+(selected+1)+'/6 · tempo rallentato':document.querySelector('#motor').value==='all'?'esempio':'50 Hz')
  el.classList.toggle('running',playing)
  nodes[3].classList.toggle('bypass',!neural)
  const captions=['Velocità '+fmt(dq,2)+' rad/s','Verso il programma','Avanti '+fmt(f.obs[6],2)+' m/s',neural?'Azione '+fmt(f.action[j]):'Nessuna rete',free?'—':'LowCmd',free?'Spento':'Ogni 5 ms']
  nodes.forEach((node,k)=>{
   node.querySelector('small').textContent=captions[k]
   node.querySelector('b').textContent=value[k]
   node.setAttribute('aria-pressed',String(k===selected))
  })
  const readings=[...f.obs.slice(0,3),...f.root.slice(3,7),q,dq,...f.q.slice(0,3)]
  bars.forEach((bar,k)=>bar.setAttribute('d','M'+(16+k*8)+' 37v'+(-26*Math.tanh(readings[k]*2)).toFixed(2)))
  lever.setAttribute('transform','rotate('+(q*180/Math.PI)+' 60 35)')
  root('.feedbackLine span').textContent=after?'↩ Nuova lettura dopo 20 ms':'Fine replay · ultima misura'
  slider.value=i
  root('.flowTime output').textContent=fmt(f.t,2)+' s'
  root('.flowPrev').disabled=i===0
  root('.flowCompare').textContent=jointLabel(data.names[j])+' · '+(after?
   'Ora '+fmt(q,3)+' rad'+(free?' · motore spento':' · bersaglio '+fmt(target,3)+' rad')+' · dopo 20 ms '+fmt(after.q[j],3)+' rad'+(free?'':' · distanza dal bersaglio di partenza '+fmt(Math.abs(target-after.q[j]),3)+' rad'):
   'Ultima misura. Torna indietro di 20 ms per confrontare due campioni.')
  next.disabled=!after
  const skip=!neural&&selected===2
  step.textContent=(skip?'Rete esclusa':free&&selected===4?'Osserva il giunto':actions[selected])+' →'
  step.disabled=selected===5&&!after
  root('.flowBack').disabled=selected===0
  const [title,text,example,detail,math]=explainStep(selected,data,config,i,j,slot)
  root('.flowInfo h3').textContent=title
  root('.flowInfo p').textContent=text
  root('.flowExample').textContent=example
  root('.flowMath p').textContent=detail
  root('.flowMath pre').textContent=math
  const link=root('.flowLessonLink')
  link.hidden=selected!==1&&!(selected===2&&neural)&&!(selected===3&&data.mode==='expert')
  link.dataset.id=selected===1?'3':selected===2?'8':'10'
  link.textContent=selected===1?'Modulo 4 · Segui un messaggio DDS →':selected===2?'Modulo 00 · Chi decide dove andare? →':'Modulo 07 · Dentro la rete del maestro →'
 }
 const math=root('.flowMath')
 root('.flowLessonLink').onclick=()=>select(selected)
 math.ontoggle=()=>{if(math.open)select(selected)}
 root('.flowBack').onclick=()=>select(selected-1)
 function select(k){
  if(k!==selected)math.open=false
  stop();pause();selected=k;update(index,j,false)
 }
 nodes.forEach((node,k)=>node.onclick=()=>select(k))
 function move(){
  stop()
  pause()
  math.open=false
  cycle.advance(index,j,()=>{selected=0;seek(index+1)})
 }
 step.onclick=()=>selected===5?move():select(selected+1)
 root('.flowPrev').onclick=()=>{stop();seek(index-1)}
 next.onclick=()=>{stop();seek(index+1)}
 slider.oninput=()=>{stop();seek(+slider.value)}
 update.start=()=>{stop();tour.onclick()}
 update.stop=()=>{stop();cycle.cancel()}
 update.leave=()=>{stop();cycle.leave()}
 root('.leaveCycle').onclick=()=>{update.leave();document.querySelector('#hero').scrollIntoView({block:'start'})}
 return update
}
