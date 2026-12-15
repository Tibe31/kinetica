const n=(x,d=3)=>Number(x.toFixed(d)).toFixed(d).replace('.',',')
const angle=x=>n(x*180/Math.PI,2)+'°'
const joints={hip:'Anca',knee:'Ginocchio',ankle:'Caviglia',shoulder:'Spalla',elbow:'Gomito',wrist:'Polso',waist:'Busto'}
const axes={pitch:'flessione',roll:'rotazione laterale',yaw:'rotazione verticale'}
export function jointLabel(name){
 const [side,part,axis]=name.replace(/_joint$/,'').split('_')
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
   'Il robot invia insieme le misure di tutti i giunti. Questo messaggio si chiama LowState. Il controller, il programma sul PC o sulla Jetson, prende dall’ultimo messaggio l’angolo e la velocità del giunto che stai seguendo.',
   label+' · il controller legge '+angle(q)+' e '+angle(dq)+'/s',
   'Immagina due elenchi numerati da zero. Nel messaggio questo giunto ha indice '+slot+'. Nell’elenco dei 24 giunti della policy ha indice '+j+'. '+(slot===j?'Qui i numeri coincidono. Per il polso destro, invece, il controller legge la voce 26 e la copia alla voce 23.':'Il controller riordina le misure perché il messaggio ha anche posti riservati a giunti che la policy non usa.')+' All’avvio JOINT_TO_IDL associa ogni nome alla sua posizione nel messaggio. OnLowState conserva l’ultimo messaggio ricevuto sul canale rt/lowstate. ReadState usa la corrispondenza già pronta.',
   'motor_state['+slot+'].q  → q['+j+']  = '+n(q)+' rad\nmotor_state['+slot+'].dq → dq['+j+'] = '+n(dq)+' rad/s'
  ]
 case 2:
  return [
   neural?'Che cosa deve sapere la rete?':'Quali dati restano disponibili?',
   neural?'Il controller unisce ciò che il robot sta facendo a ciò che gli chiedi di fare. Per ogni giunto calcola quanto l’angolo attuale si discosta dalla posa di riferimento. Questo scarto è uno degli 83 numeri che passa alla rete.':'Il replay registra le misure anche a rete esclusa. Puoi confrontare l’angolo con la posa di riferimento, ma in questa prova nessuna decisione viene chiesta alla rete.',
   'Angolo '+angle(q)+' · riferimento '+angle(home)+' · scarto '+angle(q-home),
   'BuildObs prepara gli ingressi in un ordine preciso. I primi 11 numeri descrivono rotazione del busto (3), direzione della gravità (3), movimento richiesto (3) e fase del passo (2). Seguono tre gruppi di 24 valori. Per trovare questo giunto si somma il suo indice, '+j+', all’inizio di ogni gruppo.',
   'obs[6] · velocità richiesta = '+n(f.obs[6])+' m/s\nobs['+(11+j)+'] · scarto = '+n(f.obs[11+j])+' rad\nobs['+(35+j)+'] · velocità = '+n(dq)+' rad/s\nobs['+(59+j)+'] · azione precedente = '+n(f.obs[59+j])
  ]
 case 3:
  if(!neural)return ['Chi decide il movimento?',free?'I motori sono spenti. La gravità e i contatti continuano ad agire sul corpo.':'Il controller chiede sempre la stessa posa. Il motore corregge gli scostamenti senza usare una rete neurale.','Rete esclusa','Durante questa prova il controller salta il calcolo della policy.',free?'Coppia richiesta = 0 N·m':'Angolo richiesto = '+n(home)+' rad']
  return [
   'Che cosa decide la rete?',
   'La policy è la regola che il robot ha imparato per scegliere un’azione. Ogni 20 ms il controller le passa gli 83 numeri e ottiene una proposta per ogni giunto. Il controller deve ancora convertire ciascuna proposta in un angolo.',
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
   timing+' Il messaggio di ritorno, LowCmd, indica al motore quale angolo cercare di raggiungere.',
   'Angolo misurato '+angle(q)+' → angolo richiesto '+angle(target),
   'Sul canale rt/lowcmd il programma scrive il bersaglio nella stessa posizione in cui aveva letto la misura in LowState. Qui q indica l’angolo desiderato. La velocità richiesta è zero. I parametri kp e kd stabiliscono quanto correggere l’errore e quanto frenare il movimento.',
   'motor_cmd['+slot+'].q = '+n(home)+' + ('+n(applied)+') × '+n(scale)+' ≈ '+n(target)+' rad\ndq = 0 rad/s   ·   kp = '+n(data.kp[j],2)+'   ·   kd = '+n(data.kd[j],2)+'   ·   tau = 0 N·m'
  ]
 }
 case 5:
  return [
   'Quanto si è mosso davvero?',
   free?'Un motore spento non blocca il giunto. Il corpo può continuare a muoversi per inerzia, per la gravità o per il contatto con il terreno.':'Il motore prova a ridurre la distanza fra l’angolo misurato e quello richiesto. Il corpo ha inerzia e i piedi spingono sul terreno. Per sapere dove è arrivato il giunto, il controller deve leggere di nuovo i sensori.',
   response,
   free?'Il simulatore continua a calcolare il movimento anche quando la coppia del motore è nulla.':'Ogni 5 ms il regolatore PD calcola una coppia, cioè una spinta che fa ruotare il giunto. Il termine P corregge la posizione, il termine D frena la rotazione. MuJoCo applica i limiti del motore. Dopo quattro passi fisici otteniamo la prossima misura del replay.',
   (free?'':'P = kp × (bersaglio − angolo) ≈ '+n(data.kp[j]*(target-q),2)+' N·m\nD = −kd × velocità ≈ '+n(-data.kd[j]*dq,2)+' N·m\n')+'Coppia applicata = '+n(f.torque[j],2)+' N·m'
  ]
 }
}
