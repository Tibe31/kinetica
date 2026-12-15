import {joint,stereo,trajectory,decode,timing,train,transfer,replay} from './examples.js'
const deg=180/Math.PI
const fixed=n=>n.toFixed(2)
export const demos=[
 ['Rotazione di un giunto',[['Angolo °',-180,180,90,1]],'Il gomito sinistro parte da 30°. Segui la mano mentre l’angolo cambia. Il modello mostra la posa e limita gli angoli secondo il file URDF.'],
 ['Puntamento stereo',[['Centro oggetto · px',-400,400,240,5],['Disparità · px',1,100,20,1],['Focale · px',200,900,500,1],['Base · mm',30,150,60,1]],'Calibrazione ipotetica. Il segmento azzurro indica la direzione dello sguardo in pianta.'],
 ['Traiettoria del corpo',[['Avanti · m/s',-1,1,.35,.05],['Laterale · m/s',-1,1,0,.05],['Rotazione · rad/s',-2,2,.45,.05],['Durata · s',1,6,4,1]],'La camera segue il bacino. La griglia resta fissa. Il passo è illustrativo, senza dinamica di contatto.'],
 ['Lettura di LowState',[['Indice logico',0,25,14,1],['Posizione · °',-90,90,-40,1]],'Riproduzione di un messaggio sintetico con la mappa IDL dell’esempio R1. Il movimento interpola la lettura.'],
 ['Ritardo del comando',[['Policy · Hz',10,200,50,5],['Rete · ms',0,65,20,1],['Calcolo · ms',1,50,5,1]],'Tempo rallentato 20×. Evento a 7 ms, invio su tick di 2 ms. La durata del gesto è arbitraria.'],
 ['Policy di velocità',[['Passi di training',0,100,8,1],['Penalità λ',0,3,.2,.1],['Learning rate',.01,.22,.1,.01]],'Qui impari un solo peso, senza la rete di MuJoCo. Il peso moltiplica il comando di 0,5 m/s. Confronta la distanza per λ = 0 e λ = 3.'],
 ['Confronto sim-to-real',[['Ritardo · ms',0,900,300,10],['Costante τ · ms',50,1100,450,10]],'Il braccio destro segue il riferimento, il sinistro un sistema del primo ordine ipotetico.'],
 ['Replay di un guasto',[['Buco nei dati · ms',0,1800,900,100],['Età massima · ms',100,600,200,50]],'Il gomito mantiene l’ultimo dato. Il colore del messaggio segnala quando scade. Nessuna azione di sicurezza reale.']
]
export const order=['hip_pitch','hip_roll','hip_yaw','knee','ankle_pitch','ankle_roll']
const pair=names=>['left','right'].flatMap(side=>names.map(n=>side+'_'+n))
const axes=[...pair(order),'waist_roll','waist_yaw',...pair(['shoulder_pitch','shoulder_roll','shoulder_yaw','elbow','wrist_roll']),'head_pitch','head_yaw']
export function simulate(i,params,time,machine,selected) {
 const [a,b,c]=params,t=time/1000,ease=n=>{const f=Math.max(0,Math.min(1,n));return f*f*(3-2*f)}
 const {set,limits,walk,look}=machine
 const move=(name,target,ratio=ease(t/1.35))=>{
  const {min,max,initial}=limits(name)
  const end=joint(target*deg,min,max)
  const start=i===0&&name==='left_elbow'?Math.PI/6:initial
  const current=start+(end-start)*ratio
  set(name,current)
  if(i===0)return fixed(current*deg)+'° · obiettivo '+fixed(end*deg)+'° · scarto '+fixed((end-current)*deg)+'°'
  return fixed(end*deg)+'°'
 }
 if(i===0)return selected+' → '+move(selected,a/deg)
 if(i===1){
  const data=stereo(a+b/2,a-b/2,c,params[3]/1000)
  look(true)
  return 'Z '+fixed(data.depth)+' m  ·  yaw '+move('head_yaw',data.yaw)
 }
 if(i===2||i===5){
  const policy=i===5?train(a,b,c):null
  const [vx,vy,w]=policy?[.5*policy.theta,0,0]:params
  const path=trajectory(vx,vy,w,t)
  walk(path,vx,vy,w,t,params[3]??4)
  return (policy?'θ '+fixed(policy.theta)+' · costo '+fixed(policy.loss):'SetVelocity('+params.join(', ')+')')+'  →  x '+fixed(path.x)+' m · y '+fixed(path.y)+' m'
 }
 if(i===3){
  const motor_state=Array.from({length:31},()=>({q:b/deg}))
  const {slot,q}=decode({motor_state},a)
  return 'slot '+slot+' → '+axes[a]+' · '+move(axes[a],q)
 }
 if(i===4){
  const ms=time/20,{sample,send,arrival}=timing(7,a,b,c)
  move('right_shoulder_pitch',-1.1,ease((ms-arrival)/70))
  const state=ms<7?'In attesa':ms<sample?'Campionamento':ms<send?'Calcolo / tick':ms<arrival?'In rete':'Ricevuto'
  return Math.round(ms)+' ms · '+state+' · ritardo '+(arrival-7)+' ms'
 }
 if(i===6){
  const {actual,error}=transfer(-1.3,time,a,b)
  move('right_shoulder_pitch',-1.3,1)
  move('left_shoulder_pitch',actual,1)
  return 'Errore '+fixed(Math.abs(error)*deg)+'° · t '+fixed(t)+' s'
 }
 const log=Array.from({length:41},(_,k)=>({ms:k*100,q:1.05-.9*Math.sin(k*Math.PI/20)})).filter(s=>s.ms<1000||s.ms>=1000+a)
 const point=replay(log,time,b)
 move('left_elbow',point.q,1)
 return (point.valid?'Valido':'SCADUTO')+' · età '+Math.round(point.age)+' ms · q '+fixed(point.q)+' rad'
}
