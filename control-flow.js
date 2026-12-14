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
const names=['Sensori','LowState','BuildObs','Policy','LowCmd','Motore']
const colors=['#5bdeff','#5bdeff','#abaaff','#abaaff','#baff50','#ffac55']
export function controlFlow(el,data,config,seek,pause,cycle){
 const neural=['expert','student'].includes(data.mode),free=data.mode==='free'
 const icons=[vector,packet,'','',command,motor]
 const root=s=>el.querySelector(s)
 el.innerHTML=`
 <button class="leaveCycle">← Torna al replay</button>
 <div class="row"><small class="flowTitle"></small><div class="flowTools"><button class="tour">▷ Segui un ciclo</button><button class="flowNext">+20 ms →</button></div></div>
 <div class="deployment"><span>Schema · controller Python su</span><select aria-label="Computer del controller · schema"><option>PC esterno</option><option>Jetson a bordo</option></select><p></p></div>
 <div class="flowHosts"><strong>Robot R1</strong><strong>DDS · schema</strong><strong>Controller <small>PC esterno</small></strong></div>
 <div class="flowNodes">${names.map((name,k)=>`<button data-node="${k}" style="--tone:${colors[k]}"><span>0${k+1} · ${name}</span><i>${icons[k]}</i><b></b><small></small><u aria-hidden="true"></u></button>`).join('')}</div>
 <div class="feedbackLine"><span></span></div>
 <div class="flowInfo"><div class="row"><h3></h3><button class="flowStep"></button></div><p></p><pre></pre></div>
 <div class="flowTime"><output></output><input type="range" min="0" max="${data.frames.length-1}" aria-label="Tempo del ciclo di controllo"></div>
 <details><summary>Dentro il controller Python · 200 Hz e 50 Hz</summary>
 <p>Il controller è un programma Python. Il file policy.onnx contiene la rete e i pesi. Il programma apre il file con ort.InferenceSession e usa session.run per calcolare le azioni. Il tuo script specifica CPUExecutionProvider, quindi esegue la rete sulla CPU anche su Jetson. La GPU richiede un provider compatibile configurato esplicitamente. La scelta del computer qui cambia solo lo schema. La simulazione continua sul server locale.</p>
 <p><b>Dal robot al programma.</b> Nel tuo esercizio <code>OnLowState</code> conserva l’ultimo messaggio ricevuto su <code>rt/lowstate</code>. Ogni 5 ms <code>Step</code> usa <code>ReadState</code> per leggere gli angoli, le velocità, il quaternione e il giroscopio. Una lettura può riusare lo stesso messaggio se non ne è arrivato uno nuovo.</p>
 <p><b>Dentro il programma.</b> Durante la camminata, ogni quattro iterazioni <code>PolicyStep</code> unisce le misure al comando di velocità, alla fase del passo e all’azione precedente. <code>BuildObs</code> prepara 83 ingressi e <code>session.run</code> esegue il modello ONNX. Il controller trasforma le 24 uscite in angoli obiettivo.</p>
 <p><b>Ritorno al robot.</b> Ogni 5 ms <code>SetMotor</code> compila i campi e <code>pub.Write</code> pubblica su <code>rt/lowcmd</code>. Tra due inferenze il programma riutilizza lo stesso obiettivo. La coppia aggiuntiva <code>tau</code> è zero nell’esercizio. Il regolatore può comunque generare coppia correggendo l’errore di posizione.</p>
 <p>Il diagramma segue la fase di camminata del tuo esempio. I valori vengono dal replay locale, che usa una propria rampa di velocità e scambia dati in memoria. Le frecce illustrano il percorso logico, senza misurare la latenza DDS.</p>
 <a href="https://github.com/Tibe31/unitree-r1-experiments/blob/main/unitree_sdk2_python/example/r1/low_level/r1_velocity_policy_controller.py#L89-L189" target="_blank" rel="noopener">Apri r1_velocity_policy_controller.py ↗</a></details>`
 const host=root('.deployment select')
 function describeHost(){
  root('.flowHosts small').textContent=host.value
  const route=host.selectedIndex?'La Jetson è sul robot. Lo stato e i comandi passano tra componenti a bordo.':'Il PC scambia stato e comandi con il robot attraverso la rete.'
  root('.deployment p').textContent=route+' '+(data.mode==='expert'?'Il controller esegue policy.onnx sulla CPU di questo computer con ONNX Runtime.':neural?'Qui lo studente usa le feature del maestro e i pesi appresi.':'La policy è esclusa in questa prova.')
 }
 host.onchange=()=>{describeHost();if(selected===3)update(index,j,el.classList.contains('running'))}
 describeHost()
 const nodes=[...el.querySelectorAll('[data-node]')]
 model(nodes[2].querySelector('i'),false)
 model(nodes[3].querySelector('i'),true)
 const bars=nodes[0].querySelectorAll('path')
 const lever=root('.lever')
 let index=0,j=3,selected=0,timer
 const tour=root('.tour')
 function stop(){
  clearInterval(timer);timer=null
  tour.textContent='▷ Segui un ciclo'
 }
 tour.onclick=()=>{
  if(timer){select(selected);return}
  cycle.enter()
  if(index===data.frames.length-1)seek(0)
  select(0)
  tour.textContent='Ⅱ Ferma percorso'
  timer=setInterval(()=>{
   if(!el.isConnected||el.closest('[hidden]')){stop();return}
   if(selected===5){move();return}
   selected++;update(index,j,false)
  },3500)
  update(index,j,false)
 }
 const next=root('.flowNext'),step=root('.flowStep'),slider=root('input')
 function update(i,joint,playing){
  if(timer&&(i!==index||joint!==j||playing))stop()
  index=i;j=joint
  cycle.frozen(i,j)
  const f=data.frames[i],after=data.frames[i+1],lag=i-config.delay
  const a=lag<0?0:data.frames[lag].action[j]
  const q=f.q[j],dq=f.obs[35+j],target=f.target[j],kp=data.kp[j],kd=data.kd[j]
  const slot=slots[data.names[j]]
  const value=[fmt(q)+' rad','rt/lowstate','83 valori',neural?'24 azioni':'Esclusa',free?'Disattivato':fmt(target)+' rad',fmt(f.torque[j],2)+' N·m']
  root('.flowTitle').textContent='CICLO DI CONTROLLO · '+data.names[j].replace('_joint','')+' · '+(timer?'passaggio '+(selected+1)+'/6 · tempo rallentato':document.querySelector('#motor').value==='all'?'esempio':'50 Hz')
  el.classList.toggle('running',playing)
  nodes[3].classList.toggle('bypass',!neural)
  const captions=['dq '+fmt(dq,2)+' rad/s','motor_state['+slot+']','vx '+fmt(f.obs[6],2)+' m/s',neural?'a['+j+'] = '+fmt(f.action[j]):'nessuna rete',free?'—':'rt/lowcmd','PD · 5 ms']
  nodes.forEach((node,k)=>{
   node.querySelector('small').textContent=captions[k]
   node.querySelector('b').textContent=value[k]
   node.setAttribute('aria-pressed',String(k===selected))
  })
  const readings=[...f.obs.slice(0,3),...f.root.slice(3,7),q,dq,...f.q.slice(0,3)]
  bars.forEach((bar,k)=>bar.setAttribute('d','M'+(16+k*8)+' 37v'+(-26*Math.tanh(readings[k]*2)).toFixed(2)))
  lever.setAttribute('transform','rotate('+(q*180/Math.PI)+' 60 35)')
  root('.feedbackLine span').textContent=after?'↩ Sensori a +20 ms · '+fmt(after.q[j])+' rad':'Fine replay · ultima misura'
  slider.value=i
  root('output').textContent=fmt(f.t,2)+' s'
  next.disabled=!after
  step.textContent=selected===5?'Mostra movimento →':names[selected+1]+' →'
  step.disabled=selected===5&&!after
  const info=[
   ['Che cosa misura il robot?', 'L’encoder del giunto rileva l’angolo. La velocità indica quanto rapidamente cambia. L’IMU misura il moto del busto. Il robot riunisce queste informazioni in LowState.',
    'q = '+fmt(q)+' rad   ·   dq = '+fmt(dq)+' rad/s   ·   giroscopio XYZ = ['+f.obs.slice(0,3).map(v=>fmt(v)).join(', ')+'] rad/s'],
   ['Robot → controller · rt/lowstate', 'OnLowState conserva il messaggio. ReadState cerca il giunto per nome nella mappa JOINT_TO_IDL e legge lo slot '+slot+'. Lo inserisce alla posizione '+j+' nell’ordine usato dalla policy.',
    'motor_state['+slot+'].q = '+fmt(q)+' rad   ·   motor_state['+slot+'].dq = '+fmt(dq)+' rad/s   ·   imu_state → quaternion, gyroscope'],
   ['Controller · come si preparano gli 83 ingressi?', 'Sul PC o sulla Jetson, BuildObs combina giroscopio (3), gravità nel corpo (3), velocità richiesta (3), fase (2), scarti dalla posa di riferimento (24), velocità articolari (24) e azioni precedenti (24). La velocità richiesta è un ingresso separato dalle misure.',
    'Avanti → obs[6] = '+fmt(f.obs[6])+' m/s   ·   obs['+(11+j)+'] = '+fmt(q)+' − ('+fmt(data.home[j])+') ≈ '+fmt(f.obs[11+j])+' rad   ·   obs['+(35+j)+'] = '+fmt(dq)+' rad/s   ·   obs['+(59+j)+'] = '+fmt(f.obs[59+j])],
   neural?['Come decide la policy?', 'La policy '+(data.mode==='student'?'studente':'PPO')+' combina tutti gli ingressi con i pesi appresi. Ogni 20 ms restituisce 24 numeri senza unità, uno per giunto. Seguiamo quello alla posizione '+j+'. I nodi in figura sono schematici.',
    '83 ingressi  →  24 azioni   ·   a['+j+'] = '+fmt(f.action[j],5)+'   ·   scala = '+fmt(data.scale[j],5)+' rad']:
    ['Rete esclusa',free?'I motori sono spenti. Il corpo evolve per effetto della fisica.':'Il regolatore mantiene la posa di riferimento senza consultare la policy.','Nessuna inferenza in questa modalità'],
   free?['Nessun bersaglio attivo','Il comando di coppia è azzerato.','Motori spenti']:
    ['Controller → robot · rt/lowcmd',neural?'L’equivalente del campo q di LowCmd è la posa di riferimento più l’azione moltiplicata per la scala. '+(lag<0?'La coda del ritardo contiene ancora zeri.':'L’azione usata proviene da t = '+fmt(data.frames[lag].t,2)+' s, con '+config.delay*20+' ms di ritardo.'):'Con la sola regolazione PD il bersaglio resta la posa di riferimento.',
     'motor_cmd['+slot+'].q = '+fmt(data.home[j])+' + ('+fmt(a)+') × '+fmt(data.scale[j])+' ≈ '+fmt(target)+' rad   ·   dq = 0   ·   kp = '+fmt(kp,2)+'   ·   kd = '+fmt(kd,2)+'   ·   tau = 0'],
   ['Come reagisce il giunto?',free?'Con coppia nulla il corpo può ancora muoversi per inerzia, gravità e contatti.':'Ogni 5 ms il regolatore PD corregge l’errore di posizione e frena il movimento. MuJoCo applica i limiti del motore e risolve i contatti. Dopo quattro passi fisici ricominciamo a leggere i sensori.',
    (free?'':('PD ≈ '+fmt(kp,2)+' × ('+fmt(target)+' − '+fmt(q)+') − '+fmt(kd,2)+' × ('+fmt(dq)+') ≈ '+fmt(kp*(target-q)-kd*dq,2)+' N·m   ·   '))+'Coppia applicata '+value[5]]
  ][selected]
  root('h3').textContent=selected===3&&data.mode==='expert'?'Controller → policy.onnx · '+host.value:info[0]
  root('.flowInfo p').textContent=info[1]
  root('pre').textContent=info[2]
 }
 function select(k){stop();pause();selected=k;update(index,j,false)}
 nodes.forEach((node,k)=>node.onclick=()=>select(k))
 function move(){
  stop()
  pause()
  cycle.advance(index,j,()=>{selected=0;seek(index+1)})
 }
 step.onclick=()=>selected===5?move():select(selected+1)
 next.onclick=()=>{stop();seek(index+1)}
 slider.oninput=()=>{stop();seek(+slider.value)}
 update.start=()=>{stop();tour.onclick()}
 update.stop=()=>{stop();cycle.cancel()}
 update.leave=()=>{stop();cycle.leave()}
 root('.leaveCycle').onclick=()=>{update.leave();document.querySelector('#hero').scrollIntoView({block:'start'})}
 return update
}
