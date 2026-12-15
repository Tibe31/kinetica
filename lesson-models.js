import data from './lesson-traces.json'
import {jointLabel} from './flow-lesson.js'

const rad=Math.PI/180
const round=(x,n=2)=>x.toFixed(n).replace('.',',')
const angle=q=>round(q/rad,1)+'°'
const curve=x=>(1-Math.cos(Math.PI*x))/2
const arm=q=>({angles:{left_elbow:q},joint:'left_elbow'})
const names=data.names.map(n=>n.replace(/_joint$/,''))
const slots=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,19,22,23,24,25,26]
const series=fn=>Array.from({length:101},(_,k)=>fn(k,k*.02))

export const experiments=[
 {
  controls:[['Rotazione della spalla (°)',-60,20,-40,5],['Gomito finale (°)',0,115,90,5]],
  keys:['Spalla','Gomito'],unit:'°',
  compute:([s,e])=>series((k,t)=>{
   const q=30+(e-30)*curve(Math.min(t,1)),a=s*curve(Math.max(0,t-1))
   return {t,trace:true,joint:t<1?'left_elbow':'left_shoulder_pitch',angles:{left_elbow:q*rad,left_shoulder_pitch:a*rad},
    plot:[a,q],values:['Spalla '+round(a,1)+'°','Gomito '+round(q,1)+'°',t<1?'Si piega il gomito':'Si muove la spalla']}
  })
 },
 {
  controls:[['Rumore massimo (°)',0,10,4,1],['Peso del campione α',.05,1,.25,.05],['Errore di zero (°)',-8,8,2,1]],
  keys:['Reale','Lettura','Stima'],unit:'°',
  compute:([noise,alpha,bias])=>{
   let estimate
   return series((k,t)=>{
    const q=30+60*curve(Math.min(1,t)), raw=q+bias+noise*Math.sin(k*17.3)
    const ticks=Math.round(raw*4096/360),reading=ticks*360/4096
    estimate=estimate===undefined?reading:estimate+alpha*(reading-estimate)
    return {...arm(q*rad),t,plot:[q,reading,estimate],values:[ticks+' conteggi', 'Stima '+round(estimate,1)+'°','Errore '+round(estimate-q,1)+'°']}
   })
  }
 },
 {
  controls:[['Rigidezza kp (N·m/rad)',2,30,16,1],['Smorzamento kd (N·m·s/rad)',.2,6,1.6,.2],['Limite di coppia (N·m)',1,10,6,.5]],
  keys:['Bersaglio','Angolo'],unit:'°',
  compute:([kp,kd,limit])=>{
   let q=30*rad,v=0
   const goal=70*rad
   const request=()=>kp*(goal-q)-kd*v
   const torque=()=>Math.min(limit,Math.max(-limit,request()))
   return series((k,t)=>{
    const f={...arm(q),t,torque:torque(),plot:[70,q/rad],values:['Angolo '+angle(q),'Richiesti '+round(request())+' N·m','Applicati '+round(torque())+' N·m']}
    for(let sub=0;sub<4;sub++){
     v+=.005*torque()/.16
     q+=.005*v
    }
    return f
   })
  }
 },
 {
  controls:[['Giunto',data.names.map(jointLabel),3]],
  keys:['Misura','Comando'],unit:'rad',
  compute:([j])=>data.traces[0].map((f,k)=>({
   ...walk(f,j),plot:[f.q[j],f.target[j]],values:['LowState · '+round(f.q[j],4)+' rad','LowCmd · '+round(f.target[j],4)+' rad',round(f.torque[j])+' N·m'],
   packet:['LowState.motor_state['+slots[j]+']','obs['+(11+j)+']','action['+j+']','LowCmd.motor_cmd['+slots[j]+']'],
   fields:['q = '+round(f.q[j],5)+' rad','dq = '+round(f.dq[j],5)+' rad/s','azione = '+round(f.action[j],5),'q* = '+round(f.target[j],5)+' rad','kp = '+round(data.kp[j]),'kd = '+round(data.kd[j]),'dq* = 0 rad/s','τff = 0 N·m']
  }))
 },
 {
  controls:[['Ritardo aggiunto',['Nessuno','2 decisioni · 40 ms'],1]],
  keys:['Calcolata','Applicata'],unit:'azione',
  compute:([delay])=>data.traces[delay].map(f=>({
   ...walk(f,3),plot:[f.action[3],f.applied[3]],values:['Ora '+round(f.action[3],5),'Usata '+round(f.applied[3],5),'Scelta a '+round(f.t-.04*delay)+' s']
  }))
 },
 {
  controls:[['Sconto γ',0,1,.95,.01],['Peso dello sforzo λ',0,1,.2,.05]],
  keys:['Premio istantaneo','Premio scontato da 3 s'],unit:'punti',
  compute:([gamma,lambda])=>{
   let sum=0
   return data.traces[0].map((f,k)=>{
    const reward=Math.exp(-((f.vx-.45)**2)/.25)-lambda*(f.torque[3]/30)**2
    const discounted=gamma**k*reward
    sum+=discounted
    return {...walk(f,3),plot:[reward,discounted],values:['vx '+round(f.vx)+' m/s','Punti '+round(reward,3),'Somma scontata '+round(sum,3)]}
   })
  }
 },
 {
  controls:[['Ritardo (ms)',0,800,300,20],['Costante di tempo (ms)',60,800,450,10]],
  keys:['Riferimento','Risposta'],unit:'°',
  compute:([lag,tau])=>series((k,t)=>{
   const a=-70*(1-Math.exp(-Math.max(0,k*20-lag)/tau))
   return {t,joint:'left_shoulder_pitch',angles:{right_shoulder_pitch:-70*rad,left_shoulder_pitch:a*rad},
    plot:[-70,a],values:['Attesa '+lag+' ms','Sinistra '+round(a,1)+'°','Scarto '+round(70+a,1)+'°']}
  })
 },
 {
  controls:[['Interruzione (ms)',0,1200,600,20],['Scadenza (ms)',20,500,140,20],['Mostra in 3D',['Ultima lettura','Movimento reale simulato'],0]],
  keys:['Reale','Disponibile'],unit:'°',
  compute:([gap,expiry,truth])=>{
   let last=0,value=30
   return series((k,t)=>{
    const q=30+60*curve(t)
    if(k<30||k*20>=600+gap){last=k;value=q}
    const age=(k-last)*20
    return {...arm((truth?q:value)*rad),t,plot:[q,value],values:['Età '+age+' ms',age>expiry?'Dato scaduto':'Entro la soglia','Scarto '+round(q-value,1)+'°']}
   })
  }
 }
]
function walk(f,j){
 return {t:f.t,joint:names[j],angles:Object.fromEntries(names.map((name,i)=>[name,f.q[i]])),
  base:f.base,torque:f.torque[j],feet:f.feet,centers:f.centers}
}
