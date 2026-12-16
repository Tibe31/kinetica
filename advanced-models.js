import trace from './lesson-traces.json' with {type:'json'}
import checkpoints from './ppo-traces.json' with {type:'json'}
import {Vector3,Matrix4,Matrix3} from 'three'

const f=(n,d=2)=>n.toFixed(d).replace('.',',')
const frames=fn=>Array.from({length:101},(_,k)=>fn(k,k*.02))
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const angles=a=>Object.fromEntries(trace.names.map((n,i)=>[n.replace(/_joint$/,''),a[i]]))
const series=trace.traces[0]
const arm=(q,t,plot,values)=>({t,joint:'left_elbow',angles:{left_elbow:q},plot,values})
// Repeat the same noise for fair A/B comparisons, including after a seek.
function noise(){
 let seed=127
 const uniform=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+1)/4294967297
 return ()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform())
}
function estimate([mode,bias,sigma,interval]){
 const random=noise()
 // Covariance of [position, velocity bias]. F = [[1,-dt],[0,1]], H = [1,0].
 let raw=0,x=0,P=0,b=0,cross=0,B=mode===3?.2**2:0
 return series.map(({base,q,t},k)=>{
  const truth=base[0]-series[0].base[0],z=truth+.02*random()
  let K=0,innovation=0
  if(k){
   const dx=base[0]-series[k-1].base[0]+.02*(bias+sigma*random())/100
   raw+=dx;x+=dx-.02*b
   P+=(.02*sigma/100)**2+.003**2-2*.02*cross+.02**2*B
   cross-=.02*B
   if(mode&&k%interval===0){
    innovation=z-x
    K=mode===1?1:P/(P+.02**2)
    const kb=cross/(P+.02**2)
    b+=kb*innovation
    B-=kb*cross
    cross*=1-K
    x+=K*innovation
    P*=1-K
   }
  }
  return {t,base,angles:angles(q),joint:'left_knee',ghost:x-truth,displacement:truth,plot:[100*(x-truth),100*(raw-truth)],
   values:['MuJoCo '+f(100*truth,1)+' cm','Stima '+f(100*x,1)+' cm','Errore '+f(100*(x-truth),1)+' cm'],
   note:(mode===3?'Bias stimato '+f(100*b,1)+' cm/s · ':'')+(K?'Misura '+f(z*100,1)+' cm · innovazione '+f(innovation*100,1)+' cm × K '+f(K,3)+' → correzione '+f(100*K*innovation,1)+' cm':k?'Solo previsione · '+(mode?'nuova misura tra '+(interval-k%interval)*20+' ms':'correzioni disattivate'):'Partenza comune · X relativa = 0 cm')}
 })
}

// R1.urdf, metres. Waist and shoulder yaw fixed at zero.
export function wrist(a,b,c=0){
 const R=new Matrix4().makeRotationX(.26187).multiply(new Matrix4().makeRotationY(a))
 const p=new Vector3(.0325,.085688,.98649)
 const add=(...v)=>p.add(new Vector3(...v).applyMatrix4(R))
 add(.03445,.047132,-.025693)
 R.multiply(new Matrix4().makeRotationX(c-.26187))
 add(-.03445,.0043,-.10835)
 add(.016191,.026461,-.082858)
 R.multiply(new Matrix4().makeRotationY(b))
 add(.11218,-.03002,-.011702)
 return p
}
function reach([dx,dz,damping],pick=false){
 let a=-.45,b=.85,c=0,attached=false
 const origin=wrist(a,b),target=origin.clone().add(new Vector3(dx/100,0,dz/100))
 const h=.00001
 return frames((k,t)=>{
  const lift=pick?Math.max(0,k-65)*.002:0
  const p=wrist(a,b,c),goal=target.clone().add(new Vector3(0,0,lift))
  const error=goal.clone().sub(p)
  if(k===65&&pick)attached=error.length()<.015
  const dist=p.distanceTo(attached?p:target)
  const frame={t,joint:'left_wrist_roll',angles:{left_shoulder_pitch:a,left_shoulder_roll:c,left_elbow:b},
   trace:true,wristGoal:(attached?p:target).toArray(),origin:origin.toArray(),pick,plot:pick?[100*(attached?p.z:target.z),100*p.z]:[100*(p.x-origin.x),dx],
   values:['Spalla '+f(a)+' rad','Gomito '+f(b)+' rad',pick?(attached?'Presa virtuale':k<65?'Avvicinamento':'Mancata presa'):'Residuo 3D '+f(error.length()*100,1)+' cm'],
   note:pick?'Distanza polso–oggetto '+f(dist*100,1)+' cm · soglia 1,5 cm':'ΔZ attuale '+f(100*(p.z-origin.z),1)+' cm · ΔZ richiesto '+dz+' cm'}
  const cols=[wrist(a+h,b,c),wrist(a,b+h,c),wrist(a,b,c+h)].map(v=>v.sub(p).divideScalar(h))
  const J=new Matrix3().fromArray(cols.flatMap(v=>v.toArray()))
  const JT=J.clone().transpose(),normal=JT.clone().multiply(J)
  for(const i of [0,4,8])normal.elements[i]+=damping**2
  const delta=error.applyMatrix3(JT).applyMatrix3(normal.invert()).multiplyScalar(.17).clampScalar(-.04,.04)
  a=clamp(a+delta.x,-3.14,2.09)
  b=clamp(b+delta.y,-.975,2.18)
  c=clamp(c+delta.z,-.226,2.47)
  return frame
 })
}
function dynamics([mode,mass,kp]){
 let q=.25,v=0,I=0,ref=1,vr=0
 return frames((k,t)=>{
  const push=k>=40&&k<55?-1:0
  const frame=arm(q,t,[1,q,ref],['Velocità '+f(v)+' rad/s','Disturbo '+push+' N·m','Scarto '+f(1-q)+' rad'])
  for(let n=0;n<10;n++){
   const dt=.002
   if(mode===2){
    vr+=dt*(push-1.6*vr-6*(ref-1))/.12
    ref+=vr*dt
   }
   const e=ref-q
   if(mode===1)I=clamp(I+dt*e,-.3,.3)
   const tau=clamp(kp*e-1.25*v+14*I,-6,6)
   v+=dt*(tau+push-.08*v-mass*9.81*.18*Math.sin(q))/(.065+mass*.18**2)
   q+=dt*v
  }
  return frame
 })
}
function balance([accel,height]){
 return frames((k,t)=>{
  const a=accel*Math.cos(Math.PI*t),x=-a/Math.PI**2,zmp=x-height*a/9.81
  return {t,joint:'waist_roll',angles:{waist_roll:-x*2},balance:{x,zmp,height},plot:[x*100,zmp*100],
   values:['Acc. '+f(a)+' m/s²','Margine '+f(10-100*Math.abs(zmp),1)+' cm',Math.abs(zmp)>.10?'Fuori appoggio':'Entro appoggio']}
 })
}
const cells=[[0,0],[1,0],[2,0],[3,0],[4,0]]
export function route(side){
 const open=[{p:cells[0],path:[cells[0]],cost:4}],seen=new Set()
 while(open.length){
  open.sort((a,b)=>a.cost-b.cost)
  const {p:[x,y],path}=open.shift()
  if(x===4&&y===0)return path
  if(seen.has(x+','+y))continue
  seen.add(x+','+y)
  for(const [a,b] of [[x+1,y],[x,y+1],[x,y-1],[x-1,y]]){
   if(a<0||a>4||Math.abs(b)>1||a===2&&(b===0||side===1&&b===1||side===2&&b===-1))continue
   open.push({p:[a,b],path:[...path,[a,b]],cost:path.length+4-a+Math.abs(b)})
  }
 }
}
function plan([side]){
 const path=route(side)
 return frames((k,t)=>{
  const index=Math.min(path.length-2,Math.floor(k*.06)),[x,y]=path[index],[X,Y]=path[index+1]
  const u=k*.06-index
  return {t,angles:{},joint:'waist_yaw',map:{path,side,x:x+(X-x)*u,y:y+(Y-y)*u,yaw:Math.atan2(Y-y,X-x)},
   plot:[x+(X-x)*u,y+(Y-y)*u],values:['Tratto '+(index+1)+' / 6','Prossima cella ('+X+', '+Y+')','Costo '+(path.length-1)]}
 })
}
function ppo([stage,choice]){
 const {step,q,probs,weight}=checkpoints[stage],goal=choice?1.1:.3
 const states=[.7,...q[choice]]
 const reached=states.findIndex(v=>Math.abs(v-goal)<1e-5)
 const tail=states.slice(-5)
 const range=f(Math.min(...tail))+' e '+f(Math.max(...tail))+' rad'
 const outcome=reached>=0?'Prima volta sulla meta alla mossa '+reached+'. '+(states.slice(reached).every(v=>Math.abs(v-goal)<1e-5)?'Mantiene la posizione.':'Poi la lascia. Negli ultimi istanti oscilla fra '+range+'.'):
  states.every(v=>Math.abs(v-.7)<1e-5)?'Prevale “fermo” per tutte le 20 mosse.':
  'Meta mancata. Scarto finale '+f(Math.abs(goal-states.at(-1)))+' rad.'+(Math.abs(tail[0]-tail[1])>.001?' Oscillazione finale fra '+range+'.':'')
 return frames((k,t)=>{
  const j=Math.min(19,Math.floor(k/5)),p=probs[choice][j]
  const value=states[j]+(states[j+1]-states[j])*(k/5-j)
  const action=p.indexOf(Math.max(...p))
  const change=['−0,04 rad','fermo','+0,04 rad'][action]
  const before=states[j],after=states[j+1]
  const distance=q=>Math.abs(goal-q)
  const effect=distance(before)<1e-5&&distance(after)>1e-5?'Era sulla meta e la lascia.':
   distance(after)<1e-5?'Raggiunge la meta.':after===before?'La posizione resta invariata.':
   distance(after)<distance(before)?'Si avvicina alla meta.':'Si allontana dalla meta.'
  return {...arm(value,t,[goal,value],[step?step*2560+' esperienze':'Pesi iniziali',step*4+' aggiornamenti','Peso w₀ '+f(weight,3)]),
   note:'Mossa '+(j+1)+'/20 · '+f(before)+' → '+f(after)+' rad ('+change+'). '+effect+'\nRiduci '+f(100*p[0],1)+'% · Fermo '+f(100*p[1],1)+'% · Aumenta '+f(100*p[2],1)+'%. Vince la probabilità più alta.\nEsito della prova · '+outcome}
 })
}
function latency([duration,mode]){
 let next=0,used=0,computed=0,count=0
 return frames((k,t)=>{
  const now=k*20
  while(next+duration<=now){
   used=computed
   next+=duration
   computed=mode?Math.floor(next/20)*20:++count*20
   next=Math.max(next,computed)
  }
  const ref=ms=>.75-.55*Math.cos(ms*Math.PI/500)
  return {...arm(ref(used),t,[ref(now),ref(used)],['Tempo '+now+' ms','Dato '+used+' ms','Età '+(now-used)+' ms']),
   note:now<duration?'In attesa del primo risultato. La posa iniziale è nota.':'Risultato più recente disponibile al tick di controllo.'}
 })
}
export const advancedModels={
 16:{start:65,guides:'Mostra la stima azzurra',controls:[['Stima',['Solo odometria','Sostituisci con la misura','Kalman 1D','Kalman con stima del bias'],0],['Bias velocità (cm/s)',-25,25,18,1],['Rumore σ (cm/s)',0,40,10,5],['Misura ogni N cicli',5,50,10,5]],keys:['Errore stima','Senza correzioni'],unit:'cm',compute:estimate},
 17:{start:45,controls:[['Avanti ΔX (cm)',-8,28,5,1],['Altezza ΔZ (cm)',-8,16,5,1],['Smorzamento',.005,.15,.035,.005]],keys:['Polso ΔX','Richiesta'],unit:'cm',compute:v=>reach(v)},
 18:{controls:[['Controllo',['PD','PID','Ammettenza + PD'],0],['Carico (kg)',0,1,.6,.1],['Rigidezza (N·m/rad)',6,24,12,1]],keys:['Obiettivo','Gomito','Riferimento PD'],unit:'rad',compute:dynamics},
 19:{guides:'Mostra appoggio, centro e ZMP',controls:[['Ampiezza (m/s²)',0,1.3,.75,.05],['Altezza modello (m)',.5,.9,.75,.05]],keys:['Centro di massa','ZMP'],unit:'cm',compute:balance},
 20:{guides:'Mostra le tappe del percorso',controls:[['Corridoio chiuso',['Solo centro','Centro e sinistra','Centro e destra'],0]],keys:['X','Y'],unit:'celle',compute:plan},
 21:{start:85,controls:[['Oggetto avanti (cm)',0,30,6,1],['Oggetto in alto (cm)',0,12,3,1]],keys:['Quota oggetto','Quota polso'],unit:'cm',compute:([x,z])=>reach([x,z,.02],true)},
 22:{start:0,controls:[['Training già svolto',checkpoints.map(c=>c.step?c.step+' lotti':'0 · prima del training'),0],['Obiettivo',['0,30 rad','1,10 rad'],1]],keys:['Richiesta','Gomito'],unit:'rad',compute:ppo},
 23:{start:50,controls:[['Durata inferenza (ms)',5,80,35,5],['Coda',['In ordine · FIFO','Solo il più recente'],0]],keys:['Attuale','Disponibile'],unit:'rad',compute:latency}
}
