import trace from './diagnosis.json'
import {chapters,pad,moduleCode} from './mission.js'

export const passed=JSON.parse(localStorage.kineticaTrials||'[]')
const nodes=[
 ['Obiettivo','Raggiungi la porta e prendi la scatola. La richiesta descrive il risultato desiderato.',[0,12,24]],
 ['Percezione','Localizza il bordo del tavolo e riconosci la scatola nella scena.',[2,21]],
 ['Stima','Combina le misure e la previsione per stimare posa e velocità.',[16]],
 ['Piano','Aggira il tavolo. Una sequenza di celle indica dove passare.',[20,11]],
 ['Velocità','Traduci il prossimo tratto in velocità locale, per esempio 0,45 m/s in avanti.',[5,23]],
 ['Policy','Il controller esegue la rete. Nel laboratorio 83 numeri diventano 24 azioni. Il controller le converte in bersagli.',[6,7,8,9,10,22,13]],
 ['Giunti','LowCmd sul topic rt/lowcmd porta i riferimenti al bridge nell’esercizio DDS.',[4,17]],
 ['PD','Confronta obiettivo e misura. Calcola la coppia richiesta usando anche la velocità.',[3,18]],
 ['Corpo','Il contatto con il terreno cambia il movimento. La posa risultante prepara il passo successivo.',[1,19,14]],
 ['Sensori ↺','Le nuove letture aggiornano lo stato. LowState viaggia su rt/lowstate nell’esercizio DDS. Il controller può ora correggere il gesto.',[15,2]]
]
export function atlas(host,n,ids,meta){
 const start=nodes.findIndex(row=>row[2].includes(n))
 host.innerHTML='<div class="nodeGrid">'+nodes.map(([name],i)=>'<button><small>'+pad(i+1)+'</small>'+name+'</button>').join('')+'</div><div class="nodeNote" aria-live="polite"></div><button class="outline">Passo successivo →</button>'
 const buttons=[...host.querySelectorAll('.nodeGrid button')]
 function show(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  const [name,desc,list]=nodes[i]
  host.querySelector('.nodeNote').innerHTML='<b>'+name+'</b><p>'+desc+'</p>'+list.map(k=>'<button class="item" data-id="'+ids[k]+'">'+moduleCode(k)+' · '+meta[ids[k]][0]+' ↗</button>').join('')
  host.lastElementChild.textContent=i===9?'Ritorna alla stima ↺':'Segui il segnale →'
  host.lastElementChild.onclick=()=>show(i===9?2:i+1)
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 show(start)
}

const fmt=x=>Number(x.toFixed(4)).toLocaleString('it-IT',{maximumFractionDigits:4})
function graph(series){
 const values=series.flat(),min=Math.min(...values),range=Math.max(...values)-min||1
 return '<svg class="trialPlot" viewBox="0 0 320 105" aria-hidden="true">'+series.map((line,i)=>'<polyline stroke="'+['#62deff','#bdff50','#ffab62'][i]+'" stroke-dasharray="'+['none','6 3','2 3'][i]+'" points="'+line.map((v,k)=>(5+310*k/(line.length-1))+','+(99-92*(v-min)/range)).join(' ')+'"/>').join('')+'</svg>'
}
function pd(kp,kd){
 let q=0,v=0
 const line=[q]
 for(let i=0;i<200;i++){
  v+=(kp*(1-q)-kd*v)*.005
  q+=v*.005
  line.push(q)
 }
 return line
}
const tasks=[
 ['Ricostruisci la posa','Un segmento di 30 cm parte orizzontale. Porta la punta a 15 cm sopra l’origine, poi indica quale misura avrebbe fornito l’encoder.','Angolo rispetto all’orizzontale (°)',0,90,5,0,
  ['Altezza della punta','Rotazione del giunto','Distanza dalla scatola'],1,
  a=>{const h=30*Math.sin(a*Math.PI/180)
   return [Math.abs(h-15)<.01,'Altezza '+fmt(h)+' cm','<svg class="trialPlot" viewBox="0 0 320 105"><path d="M70 52H250" stroke="#bdff50" stroke-dasharray="4 4"/><path d="M110 97h90" stroke="#53616b"/><path d="M110 97h90" stroke="#62deff" stroke-width="5" transform="rotate(-'+a+' 110 97)"/></svg>']},
  'La quota è 30 × sin(angolo). La ricostruisci conoscendo anche la lunghezza.'],
 ['Regola il gomito','Raggiungi 1 rad in 1 s con errore sotto 0,02 rad e picco entro 1,01 rad. Modello senza gravità, inerzia unitaria, kp = 64. Quale termine frena il moto quando la velocità desiderata è zero?','Guadagno kd',0,30,1,2,
  ['Proporzionale','Costante di posa','Derivativo'],2,
  d=>{const q=pd(64,d),peak=Math.max(...q),end=q.at(-1)
   return [Math.abs(end-1)<.02&&peak<=1.01,'Posizione finale '+fmt(end)+' rad · massimo '+fmt(peak)+' rad',graph([q,[1,1]])]},
  'La linea tratteggiata indica il bersaglio. Aumenta kd se lo superi, riducilo se arrivi troppo lentamente.'],
 ['Correggi la stima','Previsione 1 m, sensore 1,20 m. Il riferimento del simulatore è 1,05 m. Porta l’errore sotto 0,005 m. Se il sensore diventa più rumoroso a parità di previsione, come cambia il peso della misura?','Peso della misura',0,1,.05,1,
  ['Diminuisce','Aumenta','Diventa sempre 1'],0,
  w=>[Math.abs(.2*w-.05)<.005,'Stima '+fmt(1+.2*w)+' m · errore '+fmt(Math.abs(.2*w-.05))+' m',''],
  'Aggiungi alla previsione una frazione dello scarto di 0,20 m. Il riferimento è disponibile qui per verificare la prova.'],
 ['Scegli lo studente','Due policy lineari hanno visto x = 1. Scegli quella che a x = 2 si avvicina al bersaglio 1 rad con errore sotto 0,1 rad. A propone 0,5 × x e B propone sempre 0,5. Che cosa dimostra il confronto?','Ingresso x',0,3,.1,1,
  ['A è sempre migliore','B non ha imparato nulla','A generalizza meglio su questo test'],2,
  x=>[x===2,'A propone '+fmt(.5*x)+' rad · B propone 0,5 rad',graph([[0,1.5],[.5,.5]])],
  'Prova x = 2. Un solo caso nuovo permette un confronto locale.'],
 ['Trova il dato vecchio','Il controller inizia a 1.000 ms e impiega 5 ms. Scegli il campione meno recente che rispetta un limite di età di 25 ms alla fine del calcolo. Gli orologi sono allineati. Che cosa misuri?','Acquisizione (ms)',940,1000,5,940,
  ['Solo il calcolo','Età all’uso','Solo il transito DDS'],1,
  t=>[1005-t===25,'Età all’uso '+(1005-t)+' ms',''],
  'Sottrai il tempo del campione da 1.005 ms. Cerca il limite ammesso.'],
 ['Riprogramma il percorso','Il tavolo chiude il passaggio centrale. Scegli una deviazione che richieda al massimo 6 passi sulla griglia. Quale componente deve trovare il nuovo percorso?','Corridoio',0,2,1,1,
  ['Pianificatore','Regolatore PD','Encoder'],0,
  x=>[x===0,['Superiore · 6 passi','Centro · bloccato','Inferiore · 8 passi'][x],'<svg class="trialPlot" viewBox="0 0 320 105"><rect x="141" y="34" width="38" height="38" fill="#70471d"/><path d="M80 44H120V'+[24,44,84][x]+'H200V44H240" stroke="#62deff" stroke-width="3"/></svg>'],
  'La policy segue la richiesta locale. Chi conosce la griglia e i costi?']
]
export function trial(host,i,render){
 function finish(){
  if(!passed.includes(i)){passed.push(i);localStorage.kineticaTrials=JSON.stringify(passed);render()}
  host.querySelector('.verdict').innerHTML='✓ Prova superata. '+(i<5?'<a href="#modulo-'+chapters[i+1][1][0]+'">Capitolo successivo →</a>':i===5?'<a href="#sfida-7">Diagnosi finale →</a>':'<button data-page="progress">Vedi i progressi →</button>')
 }
 if(i===6)return diagnosis(host,finish)
 const [title,brief,label,min,max,step,value,choices,right,compute,hint]=tasks[i]
 host.innerHTML=`<h2>${title}</h2><small>CALCOLO DIDATTICO · NEL BROWSER</small><p>${brief}</p>
 <form class="trial"><label>${label} <output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>
 <div class="readingTrial"></div>${choices.map((c,k)=>'<label><input required type="radio" name="choice" value="'+k+'"> '+c+'</label>').join('')}
 <button class="primary">Verifica la prova</button><div class="verdict" role="status"></div></form>`
 const form=host.querySelector('form'),input=form.querySelector('input'),note=form.querySelector('.verdict')
 form.oninput=()=>{
  form.querySelector('output').value=fmt(+input.value)
  const [,text,picture]=compute(+input.value)
  form.querySelector('.readingTrial').innerHTML=picture+text
  note.textContent=''
 }
 form.oninput()
 form.onsubmit=e=>{
  e.preventDefault()
  if(compute(+input.value)[0]&&+form.elements.choice.value===right)finish()
  else note.textContent=hint
 }
}

function diagnosis(host,finish){
 const period=trace.period,delay=1+Math.floor(Math.random()*(trace.runs.length-1))
 const [a,b]=[trace.runs[0],trace.runs[delay]]
 host.innerHTML=`<h2>Perché le due prove divergono?</h2>
 <small>REPLAY MUJOCO · GINOCCHIO SINISTRO</small>
 <p>Stessa policy, stessa rampa verso 0,45 m/s. Qualcosa cambia in B. Confronta le tre colonne a 0 ms, ritrova il primo bersaglio nella colonna Applicato e misura il tempo trascorso. Poi osserva l’effetto sul ginocchio.</p>
 <form class="trial">
 <div>Prova B · 0–380 ms · rad<br>━━ Prodotto　┅ Applicato　··· Misurato</div>
 ${graph([0,1,2].map(k=>b.map(row=>row[k])))}
 <label>Istante <output></output><input type="range" min="0" max="${b.length-1}" value="0"></label>
 <div class="diagnostic"></div>
 <label>Ritardo di B (ms)<input required type="number" min="0" step="${period}"></label>
 <label>Prima differenza fra A e B<select required><option value="">Scegli il segnale</option><option>Angolo misurato</option><option>Bersaglio prodotto</option><option value="target">Bersaglio applicato</option></select></label>
 <label>Una sola modifica per controllare l’ipotesi<select required><option value="">Scegli una prova</option><option>Cambia la gravità</option><option value="queue">Azzera la coda dei comandi</option><option>Cambia la velocità</option></select></label>
 <button class="primary">Confronta con il replay di controllo</button><div role="status" class="verdict"></div></form>
 <details><summary>Come leggere le tracce</summary><p>Prodotto è il bersaglio ottenuto dall’azione della rete. Applicato è quello che arriva al PD dopo la coda. Misurato è l’angolo prima del successivo aggiornamento fisico. Ogni colonna usa radianti. Le tracce provengono da physics/diagnosis.py e sono campionate ogni ${period} ms.</p></details>`
 const form=host.querySelector('form'),slider=form.querySelector('input'),[first,change]=form.querySelectorAll('select')
 slider.oninput=()=>{
  form.querySelector('output').value=slider.value*period+' ms'
  form.querySelector('.diagnostic').innerHTML='<b>Prova</b><b>Prodotto</b><b>Applicato</b><b>Misurato</b>'+[a,b].map((run,k)=>'<b>'+'AB'[k]+'</b>'+run[slider.value].map(v=>'<span>'+fmt(v)+'</span>').join('')).join('')
 }
 slider.oninput()
 form.onsubmit=e=>{
  e.preventDefault()
  const msg=form.querySelector('.verdict')
  if(first.value!=='target')msg.textContent='Torna a 0 ms. Solo una delle tre colonne è già diversa.'
  else if(+form.querySelector('[type=number]').value!==delay*period)msg.textContent='Segui '+fmt(b[0][0])+' rad nella colonna Applicato di B. Conta gli intervalli da 20 ms.'
  else if(change.value!=='queue')msg.textContent='La prova di controllo deve isolare il tempo di attesa mantenendo identica la fisica.'
  else{
   finish()
   msg.insertAdjacentHTML('beforeend','<p>Riferimento A e prova B · angoli misurati (rad)</p>'+graph([a.map(r=>r[2]),b.map(r=>r[2])])+'<p>La coda trattiene il comando per '+delay+' × '+period+' ms. A 20 ms il ginocchio in B misura '+fmt(b[1][2])+' rad. Con la coda azzerata ottieni la prova A, '+fmt(a[1][2])+' rad. La differenza iniziale modifica anche gli ingressi futuri della rete. Questo ritardo è introdotto dal simulatore, senza misurare la rete DDS.</p>')
  }
 }
}
