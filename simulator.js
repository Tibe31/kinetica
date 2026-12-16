import {joint,stereo,trajectory,train,transfer} from './examples.js'
const deg=180/Math.PI
const f=(n,d=2)=>n.toFixed(d).replace('.',',')
const angle=n=>f(n,1)+'°'

export const demos=[
 ['Rotazione di un giunto',[['Angolo richiesto (°)',-180,180,90,1]],'Segui il punto verde. Il giunto ruota e trascina le parti collegate. Prova a chiedere 180° al gomito sinistro e guarda dove si ferma la mano.'],
 ['Puntamento stereo',[['Scarto dal centro (px)',-400,400,240,5],['Disparità (px)',1,100,20,1],['Focale (px)',200,900,500,1],['Distanza fra camere (mm)',30,150,60,1]],'Due camere vedono lo stesso oggetto in punti diversi. La freccia azzurra segue la testa. Cambia la disparità da 20 a 40 pixel. La distanza si dimezza. La testa deve girare ancora?'],
 ['Traiettoria del corpo',[['Avanti (m/s)',-1,1,.35,.05],['Verso sinistra (m/s)',-1,1,0,.05],['Rotazione (rad/s)',-2,2,.45,.05],['Durata (s)',1,6,4,1]],'La camera segue il bacino. Guarda la traccia azzurra sulla griglia. A fine percorso porta la rotazione a zero. Come cambia la traccia se il robot continua ad avanzare alla stessa velocità?'],
 ['LowState · dal sensore al controller',[['Angolo a metà gesto (°)',-55,125,110,1]],'Il punto verde indica il giunto osservato. In questa simulazione il robot invia gli angoli ogni 100 ms in un messaggio chiamato LowState. Qui rallentiamo gli invii per renderli visibili. Nell’esercizio DDS il canale delle misure si chiama rt/lowstate. Il controller legge la posa, senza comandare il movimento.'],
 ['Ritardo del comando',[['Letture al secondo (Hz)',10,200,50,5],['Transito in rete (ms)',0,65,20,1],['Calcolo (ms)',1,50,5,1],['Pressione del pulsante (ms)',0,100,7,1]],'Immagina di premere «Alza il braccio» sul PC. Quanto passa prima che il robot riceva il comando? Scegli quando premere rispetto allo zero del cronometro, poi avvia la prova.'],
 ['Policy di velocità',[['Aggiornamenti del peso',0,100,8,1],['Penalità sul movimento λ',0,3,.2,.1],['Ampiezza del passo di apprendimento',.01,.22,.1,.01]],'Chiediamo 0,50 m/s per 4 s. La rete più semplice possibile moltiplica la richiesta per un peso. Vai a fine prova e passa da 0 a 8 aggiornamenti. Come cambia la distanza rispetto ai 2 m richiesti?'],
 ['Confronto sim-to-real',[['Ritardo iniziale (ms)',0,900,300,10],['Tempo di risposta τ (ms)',50,1100,450,10]],'Il braccio destro mostra subito la posa ideale. Il sinistro, segnato in verde, simula un motore che reagisce in ritardo. Prima di muoversi aspetta, poi recupera gradualmente.'],
 ['Replay di un guasto · dati mancanti',[['Interruzione (ms)',0,1800,900,100],['Età massima accettata (ms)',100,600,200,50]],'Si è fermato il gomito o si sono fermati i messaggi? Il braccio bianco continua il gesto della prova 04. L’azzurro mostra l’ultima posizione ricevuta dal controller.']
]
export const order=['hip_pitch','hip_roll','hip_yaw','knee','ankle_pitch','ankle_roll']
const pair=names=>['left','right'].flatMap(side=>names.map(n=>side+'_'+n))
export const axes=[...pair(order),'waist_roll','waist_yaw',...pair(['shoulder_pitch','shoulder_roll','shoulder_yaw','elbow','wrist_roll']),'head_pitch','head_yaw']
export function simulate(i,params,time,machine,selected) {
 const [a,b,c,d]=params,t=time/1000
 const ease=n=>{const x=Math.max(0,Math.min(1,n));return x*x*(3-2*x)}
 const {set,limits,walk,look}=machine
 if(i===0||i===1){
  const stereoMode=i===1
  const data=stereoMode?stereo(a+b/2,a-b/2,c,d/1000):null
  const name=stereoMode?'head_yaw':selected
  const {min,max,initial}=limits(name)
  const request=stereoMode?data.yaw*deg:a
  const end=joint(request,min,max)
  const start=name==='left_elbow'?Math.PI/6:initial
  const current=start+(end-start)*ease(t/1.35)
  set(name,current)
  const clipped=Math.abs(request-end*deg)>.0001
  if(stereoMode){
   look(true)
   return {values:[f(data.depth)+' m',angle(request),angle(current*deg)],
    text:(clipped?'La testa raggiunge il limite di '+angle(end*deg):a===0?'Oggetto al centro':a>0?'Oggetto a destra del robot':'Oggetto a sinistra del robot')+
     '\nProfondità = '+c+' × '+f(d/1000,3)+' ÷ '+b+' = '+f(data.depth)+' m. La direzione dipende dallo scarto dal centro e dalla focale.'}
  }
  return {values:[angle(request),angle(end*deg),angle(current*deg)],
   text:(clipped?'Richiesta oltre il limite del modello':time>=1350?'Posa raggiunta':'Dalla posa iniziale alla meta')+
    '\nIntervallo da '+angle(min*deg)+' a '+angle(max*deg)+'. Per arrivare alla posa ammessa restano '+angle(Math.abs(end-current)*deg)+'.'}
 }
 if(i===2||i===5){
  const policy=i===5?train(a,b,c):null
  const [vx,vy,w]=policy?[.5*policy.theta,0,0]:params
  const path=trajectory(vx,vy,w,t)
  walk(path,vx,vy,w,t,d??4)
  if(policy){
   const target=1/(1+b)
   return {values:[f(policy.theta,3),f(vx)+' m/s',f(path.x)+' m'],
    text:(a===0?'Peso iniziale zero · il robot resta fermo':Math.abs(policy.theta-target)<.001?'Peso vicino al minimo del costo':'Peso dopo '+a+' aggiornamenti')+
     '\nIn 4 s percorrerebbe '+f(4*vx)+' m (obiettivo 2,00 m). Con λ = '+f(b,1)+' il peso ottimale è '+f(target,3)+'.'}
  }
  return {values:[f(path.x)+' m',f(path.y)+' m',angle(path.yaw*deg)],
   text:(!vx&&!vy?w?'Rotazione sul posto':'Robot fermo':!w?'Percorso rettilineo':w>0?'Il corpo ruota verso sinistra':'Il corpo ruota verso destra')+
    '\nPercorsi '+f(Math.hypot(vx,vy)*t)+' m in '+f(t)+' s. Le velocità seguono il corpo. X e Y restano orientati come alla partenza.'}
 }
 if(i===6){
  const {actual,error}=transfer(-1.3,time,a,b)
  set('right_shoulder_pitch',-1.3)
  set('left_shoulder_pitch',actual)
  return {values:[angle(-1.3*deg),angle(actual*deg),angle(Math.abs(error)*deg)],
   text:(time<a?'Il sinistro aspetta':time===a?'Inizia il recupero':'Recuperato il '+f(-100*actual/1.3,1)+'% del gesto')+
    '\nA '+(a+b)+' ms (ritardo + τ) il sinistro ha coperto circa il 63% dell’angolo. Aumenta τ e confronta le braccia allo stesso istante.'}
 }
 throw Error('Simulazione non gestita')
}
