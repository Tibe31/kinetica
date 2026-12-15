import data from './learning-traces.json'

const format=(v,d=2)=>v.toFixed(d).replace('.',',')
const rad=Math.PI/180
const frames=fn=>Array.from({length:101},(_,k)=>fn(k,k*.02))
const ease=x=>(1-Math.cos(Math.PI*x))/2
function arm(t,q,plot,values,side='left'){
 const joint=side+'_elbow'
 return {t,joint,angles:{[joint]:q*rad},plot,values}
}
function replay(key,describe){
 return data[key].map((f,k)=>({
  ...f,joint:'left_knee',angles:Object.fromEntries(data.names.map((name,j)=>[name,f.q[j]])),
  ...describe(f,k)
 }))
}
const policies=['free','pose','clock','teacher','bc3']
export const comparison=policies.map(key=>{
 const run=data[key],low=run.find(f=>f.base[2]<.4)
 return [format(run[100].base[0])+' m',low?format(low.t)+' s':'Mai nei 2 s']
})
const agents=['Maestro PPO','Studente · 1 dimostrazione','Studente · 3 dimostrazioni']
const ids=['teacher','bc1','bc3']
const deg='°'
export const models={
 9:{
  recorded:true,controls:[['Strategia',['Motori spenti','PD · posa fissa','Sequenza programmata','RL · lungo1 ONNX','Imitazione · studente BC'],3]],
  keys:['Altezza bacino','Soglia'],unit:'m',
  compute:([i])=>replay(policies[i],f=>({
   plot:[f.base[2],.4],values:['Avanzamento '+format(f.base[0])+' m','Ginocchio '+format(f.q[3])+' rad',i?'Obiettivo '+format(f.target)+' rad':'Coppia nulla']
  }))
 },
 10:{
  controls:[['Aggiornamenti',0,20,1,1],['Passo η',0,1.8,.5,.1]],
  keys:['Maestro','Previsione'],unit:deg,
  compute:([steps,rate])=>{
   let w=0
   for(let j=0;j<steps;j++)w-=rate*(w-1)
   return frames((k,t)=>{
    const x=ease(k/100),q=20+40*x*w
    return arm(t,q,[20+40*x,q],['Peso '+format(w,4),'Errore finale '+format(40*(w-1))+'°','Loss '+format((w-1)**2/2,5)])
   })
  }
 },
 11:{
  controls:[['Probabilità nuova (%)',5,95,75,5],['Vantaggio',['+2','−2'],0],['Estrazione u (%)',0,99,65,1]],
  keys:['Politica iniziale','Proposta'],unit:deg,
  compute:([p,sign,u])=>{
   const ratio=p/50,A=sign?-2:2,objective=Math.min(ratio*A,Math.max(.8,Math.min(1.2,ratio))*A)
   return frames((k,t)=>{
    const move=prob=>20+(u<prob?60:10)*ease(k/100)
    return arm(t,move(p),[move(50),move(p)],['Rapporto '+format(ratio),'Senza clip '+format(ratio*A),'PPO '+format(objective)])
   })
  }
 },
 12:{
  recorded:true,controls:[['Chi controlla R1',agents,1]],
  keys:['Ginocchio maestro','Ginocchio selezionato'],unit:'rad',
  compute:([i])=>{
   const key=ids[i],report=data.reports[key]
   return replay(key,(f,k)=>({
    plot:[data.teacher[k].q[3],f.q[3]],values:[report?report.samples+' esempi':'Esperto ONNX',report?'MSE test '+report.after.toExponential(2):'Riferimento','Δ bacino '+format(1000*(f.base[0]-data.teacher[k].base[0]),2)+' mm']
   }))
  }
 },
 13:{
  controls:[['Azioni eseguite prima di osservare',1,50,25,1],['Cambio obiettivo (ms)',500,1500,1100,20]],
  keys:['Richiesta','Gomito'],unit:deg,
  compute:([chunk,change])=>{
   let q=20,target=20
   return frames((k,t)=>{
    const goal=k*20>=change?30:90
    if(k%chunk===0)target=goal
    const f=arm(t,q,[goal,q],['Piano verso '+target+'°',k%chunk?'Esegue':'Osserva','Prossima lettura tra '+20*(chunk-k%chunk)+' ms'])
    q+=Math.max(-2,Math.min(2,target-q))
    return f
   })
  }
 },
 14:{
  controls:[['Istruzione',['Indica il rosso','Indica il blu'],0],['Rosso nella scena',['A sinistra di R1','A destra di R1'],0],['Confidenza (%)',0,100,95,5]],
  keys:['Spalla sinistra','Spalla destra'],unit:deg,
  compute:([word,scene,score])=>frames((k,t)=>{
   const left=word===scene,ok=score>=80
   const q=ok?-75*ease(Math.min(1,k/70)):0
   const plot=left?[q,0]:[0,q]
   return {t,redLeft:scene===0,angles:{left_elbow:0,right_elbow:0,left_shoulder_pitch:plot[0]*rad,right_shoulder_pitch:plot[1]*rad},
    joint:(left?'left':'right')+'_shoulder_pitch',plot,values:[word?'Blu':'Rosso',left?'Lato sinistro':'Lato destro',ok?'Gesto autorizzato':'Attesa · confidenza bassa']}
  })
 },
 15:{
  recorded:true,controls:[['Policy in valutazione',agents,0],['Prova',['Senza spinta · 3–5 s','Spinta laterale · 3–5 s'],1]],
  keys:['Spostamento laterale','Senza spinta'],unit:'cm',
  compute:([i,push])=>{
   const ref=ids[i]+'baseline',key=push?(i?ids[i]+'push':'push'):ref
   let peak=0
   return replay(key,(f,k)=>{
    const y=name=>100*(data[name][k].base[1]-data[name][0].base[1])
    peak=Math.max(peak,Math.abs(y(key)-y(ref)))
    return {plot:[y(key),y(ref)],values:[push&&k<5?'Spinta 65 N':'Spinta 0 N','Scarto massimo '+format(peak)+' cm','Bacino '+format(f.base[2])+' m']}
   })
  }
 }
}
