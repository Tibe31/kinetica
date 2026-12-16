// JOINT_TO_IDL in r1_velocity_policy_controller.py, keyed by joint name.
export const slots={waist_roll_joint:12,waist_yaw_joint:13}
for(const [side,leg,arm] of [['left',0,15],['right',6,22]]){
 for(const [offset,parts] of [[leg,['hip_pitch','hip_roll','hip_yaw','knee','ankle_pitch','ankle_roll']],[arm,['shoulder_pitch','shoulder_roll','shoulder_yaw','elbow','wrist_roll']]]){
  parts.forEach((name,k)=>slots[side+'_'+name+'_joint']=offset+k)
 }
}
const n=(x,d=3)=>Number(x.toFixed(d)).toFixed(d).replace('.',',')
const angle=x=>n(x*180/Math.PI,2)+'°'
const joints={hip:'Anca',knee:'Ginocchio',ankle:'Caviglia',shoulder:'Spalla',elbow:'Gomito',wrist:'Polso',waist:'Busto'}
const axes={pitch:'flessione',roll:'rotazione laterale',yaw:'rotazione verticale'}
export function jointLabel(name){
 const [side,part,axis]=name.replace(/_joint$/,'').split('_')
 if(side==='head')return 'Testa · '+(part==='pitch'?'inclinazione':'rotazione')
 if(side==='waist')return 'Busto · '+axes[part]
 const end=['hip','ankle','shoulder'].includes(part)?'a':'o'
 return joints[part]+' '+(side==='left'?'sinistr':'destr')+end+(axis?' · '+axes[axis]:'')
}

// Explain the same sample at two levels. The DDS fields describe the Python
// controller, while the actual numbers come from the in-memory MuJoCo replay.
export function explainStep(step,data,config,i,j,slot){
 const f=data.frames[i],next=data.frames[i+1],q=f.q[j],dq=f.obs[35+j]
 const home=data.home[j],target=f.target[j],scale=data.scale[j]
 const label=jointLabel(data.names[j])
 const free=data.mode==='free',neural=['expert','student'].includes(data.mode)
 const response=next?'Dopo 20 ms · '+angle(q)+' → '+angle(next.q[j]):'Ultima misura · '+angle(q)
 switch(step){
 case 0:
  return [
   'In che posizione si trova il giunto?',
   'Nel robot fisico gli encoder rilevano la posizione degli assi. Qui MuJoCo calcola l’angolo simulato. Leggendolo più volte si può capire anche in che direzione si muove il giunto e quanto velocemente. Il robot raccoglie queste misure in un messaggio.',
   label+' · '+angle(q)+' · '+angle(dq)+'/s',
   'Nel codice q è l’angolo in radianti e dq è la sua velocità. Un valore negativo di dq indica che l’angolo sta diminuendo. Il giroscopio misura invece la rotazione del busto attorno a tre assi.',
   'q = '+n(q)+' rad   ·   dq = '+n(dq)+' rad/s\nGiroscopio = ['+f.obs.slice(0,3).map(v=>n(v)).join('  ')+'] rad/s'
  ]
 case 1:
  return [
   'Come arrivano le misure al controller?',
   'Nel tuo esercizio Python, MuJoCo e il controller sono due programmi separati. Un ponte, il bridge, legge i giunti e l’unità inerziale nel simulatore e pubblica il loro stato in un messaggio LowState sul topic DDS rt/lowstate, il canale delle misure. Il controller si iscrive a quel canale all’avvio. Quando arriva un messaggio lo conserva. È il ciclo di controllo, ogni 5 ms, a leggere l’ultimo stato disponibile. Se nel frattempo non è arrivato nulla, rilegge lo stesso stato.',
   label+' · il controller legge '+angle(q)+' e '+angle(dq)+'/s',
   'L’SDK chiama OnLowState quando consegna un messaggio. ReadState salva in s un riferimento a quell’oggetto. Così, se arriva un altro messaggio mentre il programma sta leggendo gli angoli, anche le velocità vengono ancora dal primo. Nel messaggio questo giunto ha indice '+slot+'. Nella lista ordinata per la rete ha indice '+j+'. '+(slot===j?'Qui i numeri coincidono. Prova il polso destro per vedere perché serve la mappa.':'Il controller salta le posizioni che la rete non usa.')+' La tabella self.idl viene costruita una volta dai nomi nel modello ONNX. Qui ricostruiamo il percorso dai dati del replay in memoria. Gli arrivi DDS non sono registrati.',
   'self.sub = ChannelSubscriber("rt/lowstate", LowState_)\nself.sub.Init(self.OnLowState, 10)\n\ndef OnLowState(self, msg: LowState_):\n    self.low_state = msg\n\n# ReadState · estratto\ns = self.low_state\nq = np.array([s.motor_state[i].q for i in self.idl], dtype=np.float32)\n\n'+data.names[j]+'\nself.idl['+j+'] = '+slot+'\nmotor_state['+slot+'].q  → q['+j+']  = '+n(q,5)+' rad\nmotor_state['+slot+'].dq → dq['+j+'] = '+n(dq,5)+' rad/s'
  ]
 case 2:
  return [
   neural?'Che cosa deve sapere la rete?':'Quali dati restano disponibili?',
   neural?'Immagina due copie di R1 nella stessa posa e con gli stessi dati dei sensori. Una deve avanzare, l’altra arretrare. Come potrebbe la rete distinguerle? Il controller aggiunge tre velocità richieste allo stato del corpo. In questa prova chiedi '+(f.obs[6]===0?'di restare sul posto':(f.obs[6]>0?'di avanzare':'di arretrare')+' a '+n(Math.abs(f.obs[6]),2)+' m/s')+'. La rete sceglie come coordinare i giunti per seguire la richiesta. La scelta della destinazione spetta a te o a un sistema di navigazione.':'Il replay registra le misure anche a rete esclusa. Puoi confrontare l’angolo con la posa di riferimento, ma in questa prova nessuna decisione viene chiesta alla rete.',
   'Angolo '+angle(q)+' · riferimento '+angle(home)+' · scarto '+angle(q-home),
   'Il controller costruisce una riga di 83 numeri. Il comando indica quanto avanzare, spostarsi lateralmente e ruotare per unità di tempo, rispetto al corpo. La fase indica a che punto del passo siamo. Per il giunto selezionato sottrae la posa di riferimento alla misura, così zero indica la posa di riferimento. BuildObs dispone i dati in ordine. I primi 11 numeri descrivono rotazione del busto (3), direzione della gravità (3), movimento richiesto (3) e fase del passo (2). Seguono tre gruppi di 24 valori. Per trovare questo giunto si somma il suo indice, '+j+', all’inizio di ogni gruppo.',
   'q['+j+'] − posa['+j+'] = '+n(q,5)+' − ('+n(home,5)+') ≈ '+n(f.obs[11+j],5)+' rad\nobs[6] · avanti = '+n(f.obs[6])+' m/s\nobs[7] · laterale = '+n(f.obs[7])+' m/s\nobs[8] · rotazione = '+n(f.obs[8])+' rad/s\nobs['+(11+j)+'] · scarto = '+n(f.obs[11+j])+' rad\nobs['+(35+j)+'] · velocità = '+n(dq)+' rad/s\nobs['+(59+j)+'] · azione precedente = '+n(f.obs[59+j])
  ]
 case 3:
  if(!neural)return ['Chi decide il movimento?',free?'I motori sono spenti. La gravità e i contatti continuano ad agire sul corpo.':'Il controller chiede sempre la stessa posa. Il motore corregge gli scostamenti senza usare una rete neurale.','Rete esclusa','Durante questa prova il controller salta il calcolo della policy.',free?'Coppia richiesta = 0 N·m':'Angolo richiesto = '+n(home)+' rad']
  return [
   'Che cosa decide la rete?',
   'Il controller presenta alla rete una riga di 83 numeri. Uno stesso angolo può richiedere correzioni diverse se il corpo sta cadendo o si sta già rialzando. Per questo la rete usa l’intera riga per produrre 24 risposte. Segui la risposta alla posizione '+j+'. Il suo segno indica da che parte spostare il bersaglio rispetto alla posa di riferimento. Per sapere di quanto, serve la scala di questo giunto.',
   label+' · proposta '+n(f.action[j],4)+' → variazione rispetto alla posa '+angle(f.action[j]*scale),
   (data.mode==='student'?'Lo studente usa la prima parte della rete del maestro e i pesi appresi dalle dimostrazioni.':'Il controller esegue il modello policy.onnx con session.run.')+' Ogni uscita è un numero senza unità. Moltiplicandolo per la scala del giunto si ottiene lo scostamento desiderato in radianti. Con un ritardo, questa proposta verrà usata più avanti.',
   '83 ingressi → 24 azioni\nAzione['+j+'] × scala = '+n(f.action[j],5)+' × '+n(scale,5)+' ≈ '+n(f.action[j]*scale,4)+' rad'
  ]
 case 4:{
  if(free)return ['Che cosa riceve il motore?','Il motore è spento. Anche se cambia l’angolo del giunto, il controller non cerca di riportarlo in posizione.','Nessun angolo richiesto','MuJoCo riceve una richiesta di coppia nulla a ogni passo fisico.','Coppia richiesta = 0 N·m']
  const source=data.frames[i-config.delay]
  const applied=neural&&source?source.action[j]:0
  const timing=!neural?'Il bersaglio è sempre la posa di riferimento.':!source?'Le prime proposte sono ancora in attesa. Il controller usa una variazione pari a zero.':config.delay?'Con '+config.delay*20+' ms di ritardo usa la proposta di '+n(source.t,2)+' s invece di quella appena calcolata.':'Il controller somma la variazione proposta dalla rete all’angolo di riferimento.'
  return [
   'Quale angolo chiede il controller?',
   timing+' Nel controller Python il percorso si inverte. Il programma scrive il bersaglio in un messaggio LowCmd e lo pubblica sul topic DDS rt/lowcmd, il canale dei comandi. Alla ricezione, il bridge usa anche le misure locali per calcolare la coppia. Lo stesso campo q che in LowState descriveva una misura ora esprime un obiettivo.',
   'Angolo misurato '+angle(q)+' → angolo richiesto '+angle(target),
   'Sul canale rt/lowcmd il programma scrive il bersaglio nella stessa posizione in cui aveva letto la misura in LowState. Qui q indica l’angolo desiderato. La velocità richiesta è zero. I parametri kp e kd stabiliscono quanto correggere l’errore e quanto frenare il movimento.',
   'motor_cmd['+slot+'].q = '+n(home,5)+' + ('+n(applied,5)+') × '+n(scale,5)+' ≈ '+n(target,5)+' rad\ndq = 0 rad/s   ·   kp = '+n(data.kp[j],2)+'   ·   kd = '+n(data.kd[j],2)+'   ·   tau = 0 N·m'
  ]
 }
 case 5:
  return [
   'Quanto si è mosso davvero?',
   free?'Un motore spento non blocca il giunto. Il corpo può continuare a muoversi per inerzia, per la gravità o per il contatto con il terreno.':'Il replay mostra un fotogramma ogni 20 ms. In questo intervallo il regolatore PD ricalcola quattro volte la coppia, a 0, 5, 10 e 15 ms. Il bersaglio resta fisso, ma il giunto si muove. Ogni 5 ms il PD usa il nuovo angolo e la nuova velocità per correggere la spinta. Il corpo ha inerzia e i piedi spingono sul terreno. Per sapere dove è arrivato il giunto, il controller deve leggere di nuovo i sensori.',
   response,
   free?'Il simulatore continua a calcolare il movimento anche quando la coppia del motore è nulla.':'Nel motore locale di Kinetica, ogni 5 ms il regolatore PD calcola una coppia, cioè una spinta che fa ruotare il giunto. Il termine P corregge la posizione, il termine D frena la rotazione. MuJoCo applica i limiti del motore. Dopo quattro passi fisici otteniamo la prossima misura del replay.',
   (free?'':'P = kp × (bersaglio − angolo) ≈ '+n(data.kp[j]*(target-q),2)+' N·m\nD = −kd × velocità ≈ '+n(-data.kd[j]*dq,2)+' N·m\n')+'Coppia iniziale applicata = '+n(f.torque[j],2)+' N·m'
  ]
 }
}
