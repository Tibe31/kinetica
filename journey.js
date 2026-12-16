import {journeyScene} from './journey-scene.js'
import {jointLabel,slots} from './flow-lesson.js'
import trace from './lesson-traces.json'
import meta from './architecture.json'
import './journey.css'

const fmt=(x,n=4)=>x.toFixed(n).replace('.',',').replace('-','−')
const recorded={...trace,...meta,mode:'expert',frames:trace.traces[0].map(f=>({...f,root:f.base}))}
const names=['Sensori','LowState','Controller','Policy','Azioni','LowCmd','Coppia PD','Movimento']
let modelReady
export function prepareJourney(ready){modelReady=ready}

export async function openJourney(data=recorded,index=0,joint=3,delay=0,onboard=false){
 if(document.querySelector('.journey'))return
 const dlg=document.createElement('dialog')
 dlg.className='journey'
 dlg.setAttribute('aria-label','Il viaggio dei dati in 3D')
 document.body.append(dlg)
 dlg.innerHTML='<p>Caricamento della scena 3D…</p>'
 dlg.showModal()
 const $=s=>dlg.querySelector(s)
 let raf,view
 function close(){dlg.close()}
 const key=e=>{
  if(e.key==='/')e.stopPropagation()
  if(e.target.matches('select,input,button'))return
  if(e.key===' '){e.preventDefault();$('.jrPlay')?.click()}
 }
 dlg.onkeydown=key
 window.addEventListener('hashchange',close)
 dlg.onclose=()=>{
  cancelAnimationFrame(raf)
  view?.dispose()
  window.removeEventListener('hashchange',close)
  dlg.remove()
 }
 const model=await modelReady
 if(!dlg.open)return
 if(!model){
  dlg.innerHTML='<p>Il modello richiede WebGL. Puoi usare lo schema nella guida.</p><button>Chiudi</button>'
  $('button').onclick=close;return
 }
 const expert=data.mode==='expert',student=data.mode==='student'
 const neural=expert||student,free=data.mode==='free'
 const route=neural?[0,1,2,3,4,5,6,7]:free?[0,1,7]:[0,1,2,5,6,7]
 const netName=expert?'Policy ONNX':student?'Policy studente':'Policy esclusa'
 const max=data.frames.length-2
 index=Math.min(max,index)
 const labels=data.names.map(jointLabel)
 dlg.innerHTML=`
 <div class="jrHeader"><div><small>R1-EDU · ${data===recorded?'ESEMPIO REGISTRATO':'REPLAY MUJOCO'}</small><h2>Il viaggio dei dati</h2></div>
 <button class="outline jrClose">Chiudi ×</button></div>
 <div class="jrSettings">
 <label>Giunto <select class="jrJoint">${labels.map(l=>'<option>'+l+'</option>').join('')}</select></label>
 <label>Controller <select class="jrHost"><option>PC esterno</option><option>Jetson a bordo</option></select></label>
 <label>Campione <input class="jrFrame" type="range" min="0" max="${max}" value="${index}"><output></output></label>
 </div>
 <div class="jrMain">
 <div class="jrWorld"></div>
 <div class="jrCard">
 <small></small><h3></h3><p></p><div class="jrData"></div>
 <details><summary>Come leggere la scena</summary>
 <p>Tocca un punto per scegliere un giunto oppure trascina R1 per ruotarlo. L’arancione identifica il giunto scelto. L’azzurro porta le misure al controller, il viola mostra l’elaborazione, il verde i comandi.</p>
 <p>La scena ingrandisce la scheda e la rete che il controller esegue. Anche con la Jetson a bordo le mostriamo separate per vedere il percorso. I punti indicano i 24 giunti della policy e l’unità inerziale (IMU). Il punto di raccolta, le connessioni e i neuroni sono schematici.</p>
 <p>Il replay locale scambia dati in memoria. I pacchetti illustrano l’esercizio DDS. Il giro rallentato mostra una decisione, omettendo gli invii intermedi dello stesso bersaglio. La durata dell’animazione non misura il ritardo di rete. Le misure e i comandi provengono dalla prova locale. Nella versione del bridge descritta nelle prove sim2sim, il calcolo del PD alla ricezione di LowCmd è dedotto dal codice di LowCmdHandler. La posa intermedia tra due campioni distanti 20 ms è interpolata.</p></details>
 </div></div>
 <div class="jrSteps">${route.map((k,i)=>`<button><small>0${i+1}</small>${names[k]}</button>`).join('')}</div>
 <div class="jrBottom"><button class="primary jrPlay"></button><input type="range" class="jrTime" aria-label="Posizione nell’animazione" min="0" max="${route.length*1000}" step="1" value="0">
 <button class="outline jrNext">Ciclo successivo →</button></div>`
 $('.jrClose').onclick=close
 $('.jrClose').focus()
 try{view=journeyScene($('.jrWorld'),model,data.names,chooseJoint,neural)}
 catch(e){
  console.error(e);$('.jrMain').textContent='Scena 3D non disponibile. Chiudi questa vista per tornare alla guida.';return
 }
 const steps=[...dlg.querySelectorAll('.jrSteps button')]
 const time=$('.jrTime'),play=$('.jrPlay'),sample=$('.jrFrame'),next=$('.jrNext')
 $('.jrJoint').selectedIndex=joint
 $('.jrHost').selectedIndex=Number(onboard)
 let position=0,running=false,stamp,stage=-1
 const limit=route.length
 function explain(k,a,b,j){
  const q=a.q[j],dq=a.dq?.[j]??a.obs[j+35],goal=a.target[j],home=data.home[j]
  const source=data.frames[index-delay]
  const action=neural&&source?source.action[j]:0
  const slot=slots[data.names[j]]
  const cmd=a.obs?.[6]??.45
  return [
   ['Dove nasce la misura?', 'Gli encoder misurano gli angoli dei giunti. L’IMU rileva il moto del busto. Tocca un giunto per seguirlo in arancione mentre le misure confluiscono nello stato del robot.',[['Angolo q',fmt(q)+' rad'],['Velocità dq',fmt(dq)+' rad/s']]],
   ['Le misure viaggiano insieme', 'Nell’esercizio DDS il bridge pubblica LowState sul topic rt/lowstate. OnLowState salva il messaggio. Kinetica illustra lo scambio con misure lette in memoria.',[['Topic','rt/lowstate'],['motor_state['+slot+'].q',fmt(q,5)+' rad'],['motor_state['+slot+'].dq',fmt(dq,5)+' rad/s']]],
   ['Il controller legge lo stato',neural?'Ogni 5 ms ReadState riordina le misure per nome. Ogni quarto giro BuildObs unisce angoli relativi, velocità, dati inerziali, comando, fase e azioni precedenti in 83 valori.':'Il controllo a posa fissa usa gli angoli di riposo. In questa modalità la rete è esclusa.',neural?[['Casella DDS → indice policy',slot+' → '+j],['Richiesta in avanti',fmt(cmd,2)+' m/s'],['q − riferimento',fmt(q)+' − ('+fmt(home)+')'],['obs['+(11+j)+']',fmt(a.obs?.[11+j]??q-home,5)+' rad']]:[['Posa fissa',fmt(home)+' rad']]],
   ['La rete gira nel controller',expert?'Il controller passa gli 83 ingressi al modello ONNX. Ogni strato combina i valori ricevuti utilizzando i pesi appresi. I punti luminosi rappresentano il passaggio fra strati.':'Lo studente riutilizza le prime trasformazioni del maestro. I pesi appresi dalle dimostrazioni convertono i segnali in 24 azioni.',[['Ingresso','83 valori'],['Strati interni',expert?'512 → 256 → 128':'Rappresentazione del maestro'],['Uscita','24 azioni']]],
   ['Un numero per ogni giunto','La rete restituisce al controller 24 correzioni senza unità. Il controller conserva questa uscita per la prossima osservazione. Il bersaglio si ottiene con posa di riferimento + azione usata × scala.'+(delay?' In questa prova la proposta resta in coda per '+delay*20+' ms.':''),[['action['+j+']',fmt(a.action[j],5)],['Scala',fmt(data.scale[j])+' rad'],['Angolo proposto',fmt(home+data.scale[j]*a.action[j])+' rad']]],
   ['Il comando torna al robot', 'SetMotor scrive angoli e guadagni in LowCmd. A ogni giro di Step, pub.Write invia il messaggio sul topic rt/lowcmd. Ora q è un obiettivo.'+(delay&&neural?(source?' Qui si applica la proposta di '+delay*20+' ms prima.':' La coda non ha ancora restituito una proposta.'):''),[['Topic','rt/lowcmd'],...(neural?[['Azione usata',fmt(action)]]:[]),['motor_cmd['+slot+'].q',fmt(goal,5)+' rad'],['kp · kd',data.kp[j]+' · '+data.kd[j]]]],
   ['I motori correggono il movimento','Il PD usa la posizione e la velocità locali. In Kinetica ricalcola la coppia ogni 5 ms. Nel bridge Python dell’esercizio il calcolo avviene alla ricezione di LowCmd.',[['Errore q* − q',fmt(goal-q)+' rad'],['P · D',fmt(data.kp[j]*(goal-q),2)+' · '+fmt(-data.kd[j]*dq,2)+' N·m'],['Coppia iniziale applicata',fmt(a.torque[j],2)+' N·m']]],
   ['Che cosa è cambiato?',free?'I motori sono spenti. Gravità e contatti continuano a modificare la posa.':'La sagoma arancione conserva la posa iniziale. Dopo quattro passi fisici osserva di quanto è cambiato l’angolo. Questa nuova misura alimenta il ciclo successivo.',[['Prima',fmt(q,5)+' rad'],['Dopo 20 ms',fmt(b.q[j],5)+' rad'],['Spostamento',fmt((b.q[j]-q)*180/Math.PI,3)+'°']]]
  ][k]
 }
 function paint(){
  const s=Math.min(Math.floor(position),limit-1),k=route[s],t=position-s
  const a=data.frames[index],b=data.frames[index+1]
  const host=onboard?'Jetson · a bordo':'Controller · PC'
  if(stage!==s){
   stage=s
   const [title,desc,values]=explain(k,a,b,joint)
   dlg.style.setProperty('--tone',k<3?'#66deff':k<5?'#bbaaff':k<7?'#bdff50':'#ffb25d')
   $('.jrCard small').textContent='0'+(s+1)+' / 0'+limit+' · '+names[k]
   $('.jrCard h3').textContent=title
   $('.jrCard p').textContent=desc
   $('.jrData').replaceChildren()
   for(const [label,value] of values){
    const row=document.createElement('div'),b=document.createElement('b')
    row.textContent=label;b.textContent=value;row.append(b);$('.jrData').append(row)
   }
   steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s)))
   $('.jrSettings output').textContent=fmt(a.t,2)+' s'
   next.disabled=index>=max
  }
  play.textContent=running?'Ⅱ Pausa':position===limit?'↻ Ripeti':position?'▶ Riprendi':'▶ Avvia'
  time.value=Math.round(position*1000)
  time.setAttribute('aria-valuetext',names[k])
  const text=[fmt(a.q[joint])+' rad','Misura q',neural?'obs['+(11+joint)+']':'Posa fissa',netName,'action['+joint+']',fmt(a.target[joint])+' rad',fmt(a.torque[joint],2)+' N·m',fmt(b.q[joint]-a.q[joint],5)+' rad Δ'][k]
  const datum=['q '+fmt(a.q[joint],3),'q '+fmt(a.q[joint],3)+' rad','obs['+(11+joint)+'] '+fmt(a.q[joint]-data.home[joint],3),'83 → 24','a['+joint+'] '+fmt(a.action[joint],3),'q* '+fmt(a.target[joint],3)+' rad',fmt(a.torque[joint],2)+' N·m'][k]
  view.render(a,b,joint,k,t,host,netName,text,datum)
 }
 function pause(){running=false;cancelAnimationFrame(raf)}
 function move(to){pause();position=to;stage=-1;paint()}
 function animate(now){
  if(!dlg.open||document.hidden){pause();paint();return}
  // A frame timestamp can precede the click handler that scheduled it.
  position=Math.min(limit,position+Math.max(0,Math.min(now-stamp,120))/4800)
  stamp=now
  if(position===limit)pause()
  paint()
  if(running)raf=requestAnimationFrame(animate)
 }
 function start(){
  if(position===limit)position=0
  running=true;stamp=performance.now();paint();raf=requestAnimationFrame(animate)
 }
 play.onclick=()=>{if(running){pause();paint()}else start()}
 time.oninput=()=>move(+time.value/1000)
 sample.oninput=()=>{index=+sample.value;move(0)}
 function chooseJoint(j){
  joint=j;$('.jrJoint').selectedIndex=j
  move(position)
 }
 $('.jrJoint').onchange=e=>chooseJoint(e.target.selectedIndex)
 $('.jrHost').onchange=e=>{onboard=!!e.target.selectedIndex;move(position)}
 steps.forEach((b,i)=>b.onclick=()=>{
  if(i===limit-1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   move(i);start()
  }else move(i+(i===limit-1?1:.5))
 })
 next.onclick=()=>{sample.value=++index;move(0);start()}
 $('.jrCard details').ontoggle=e=>{if(e.target.open){pause();paint()}}
 dlg.scrollTop=0
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)paint()
 else start()
}
