import {moduleCode} from './mission.js'
import data from './architecture.json'
import source from './physics/architecture.py?raw'
import {jointLabel} from './flow-lesson.js'
import './architecture.css'

export const title='Architettura di un robot intelligente'
export const quiz=[
 'R1 deve cambiare destinazione e raggiungere una seconda porta. Quale dato aggiorna la navigazione per guidare lungo1?',
 'Le coordinate della porta tra gli 83 ingressi',
 'Le velocità richieste di avanzamento, spostamento laterale e rotazione',
 'I pesi della rete a ogni curva',1,
 'La navigazione usa la destinazione per calcolare il prossimo comando locale. lungo1 riceve le velocità richieste e lo stato del corpo. La rete può cambiare passo mantenendo gli stessi pesi.'
]
const fmt=(x,n=5)=>x.toFixed(n).replace('.',',')
const labels=['Avanti','Indietro','A sinistra','Ruota']
const requests=['Avanza a 0,45 m/s','Arretra a 0,45 m/s','Spostati a sinistra a 0,25 m/s','Ruota a 0,50 rad/s']
const nodes=['Comando','Osservazione','Rete lungo1','Bersaglio','Regolatore PD','Nuova misura']
const icons=[
 '<circle cx="18" cy="18" r="15"/><path d="M12 24l4-8 9-5-5 9z"/>',
 '<path d="M3 8h30M3 18h30M3 28h30"/><circle cx="10" cy="8" r="3"/><circle cx="23" cy="18" r="3"/><circle cx="15" cy="28" r="3"/>',
 '<path d="M4 10L18 5 32 18 18 31 4 26 18 18 4 10 18 31M4 26L18 5M18 18H32"/>'+[[4,10],[4,26],[18,5],[18,18],[18,31],[32,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join(''),
 '<circle cx="18" cy="18" r="14"/><circle cx="18" cy="18" r="7"/><path d="M18 1v9M18 26v9M1 18h9M26 18h9"/>',
 '<path d="M1 19h8l5-13 8 24 6-16 3 5h4"/>',
 '<path d="M18 2v12M20 21l8 11M5 6q-8 12 3 22M4 28h5v-6"/><circle cx="18" cy="18" r="4"/>'
]
const markup=`
<p>Immagina che R1 debba raggiungere una porta a cinque metri. Chi sceglie la strada? Chi decide quando piegare il ginocchio? Con la rete di Kinetica queste due decisioni avvengono in punti diversi del sistema.</p>
<h3>01 · Dalla porta a tre numeri</h3>
<p>Per prima cosa devi sapere dove si trova la porta. Una videocamera può aiutarti a riconoscerla. Per raggiungerla serve anche stimare dove si trova il robot e se il tragitto è libero. Se c’è un tavolo in mezzo, un pianificatore può scegliere un percorso che gli gira attorno.</p>
<p>Il programma di navigazione guarda il prossimo tratto del percorso e lo traduce in una richiesta locale, per esempio «avanza a 0,45 metri al secondo». Se il robot si avvicina al tavolo, la richiesta può diventare «gira a sinistra». È qui che finisce la scelta della direzione e inizia il lavoro della policy di locomozione.</p>
<div class="archRoom">
 <label>Percorso verso la porta<select class="roomChoice"><option>Tavolo di lato</option><option>Tavolo sul percorso</option></select></label>
 <svg viewBox="0 0 480 190" role="img" aria-label="Pianta della stanza con R1 a sinistra e la porta a destra">
  <defs><pattern id="roomGrid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#1b303a" fill="none"/></pattern></defs>
  <rect x="10" y="12" width="449" height="166" fill="url(#roomGrid)"/>
  <path d="M459 88V12H10V178H459V142" fill="none" stroke="#4a6977" stroke-width="3"/>
  <path d="M459 88L422 55M459 142V88" stroke="#8bdfff" stroke-width="3"/>
  <text x="392" y="163">Porta</text>
  <g class="tableTop"><rect x="183" y="21" width="111" height="50" rx="8" fill="#503726" stroke="#ffab62"/><text x="211" y="52">Tavolo</text></g>
  <circle cx="60" cy="115" r="19" fill="#123d49" stroke="#58dcff"/>
  <path d="M53 106L70 115 53 124Z" fill="#8beaff"/>
  <text x="48" y="158">R1</text>
  <path class="planLine" d="M80 115H450" fill="none" stroke="#bdff50" stroke-width="3"/>
 </svg>
 <div aria-live="polite" class="planDecision"></div>
 <button class="outline sendPlan">Segui il comando nella rete ↓</button>
 <p>La linea verde è il percorso previsto. Qui usiamo due percorsi disegnati e una regola semplice per scegliere la prima richiesta. La stanza non fa parte della simulazione fisica.</p>
</div>
<details class="topic"><summary>Quali informazioni riceve davvero lungo1?</summary>
<p>Una policy è una regola che associa una situazione a una risposta. La rete lungo1 ha imparato a scegliere come muovere i giunti per seguire una velocità richiesta. Nessuno dei suoi 83 ingressi contiene le coordinate della porta, la foto della stanza o una mappa degli ostacoli.</p>
<pre>cmd = [vx, vy, wz]
cmd = [0.45, 0, 0]</pre>
<p>Le direzioni sono relative al robot. vx è la velocità in avanti, vy quella verso sinistra, entrambe in metri al secondo. wz è la velocità di rotazione attorno alla verticale in radianti al secondo. Un valore negativo inverte il verso. Una rotazione costante cambia progressivamente la direzione verso cui guarda il corpo.</p>
<p>Nella prova MuJoCo di Kinetica sei tu a scegliere la velocità in avanti con il cursore. Nell’esercizio Python il valore proviene dal programma. In un sistema autonomo potrebbe arrivare da un’altra rete. La porta e il tavolo sono un esempio per capire la navigazione. Questa simulazione non rileva gli ostacoli.</p></details>
<h3>02 · Stessa posa, quattro richieste</h3>
<p>Ferma idealmente il robot durante un passo. Ora creane quattro copie con gli stessi angoli, le stesse velocità e la stessa storia. Se la rete ricevesse dati identici, come potrebbe distinguere una richiesta di avanzare da una di arretrare?</p>
<p>Prima scegli di avanzare, poi di arretrare. Mantieni selezionato il ginocchio sinistro. Quale numero cambia per primo? Il robot non ha ancora fatto un passo, quindi la misura iniziale del ginocchio è identica. Cambia la velocità richiesta. Confronta poi l’uscita della rete, il riferimento e la misura successiva. Segui il segnale con l’animazione oppure scegli una tappa del diagramma. I primi 20 millisecondi sono rallentati per poter leggere ogni passaggio.</p>
<section class="archLab" aria-label="Flusso dei dati nella locomozione">
 <div class="archInputs">
  <label>Richiesta di movimento<select class="archCmd">${requests.map(r=>'<option>'+r+'</option>').join('')}</select></label>
  <label>Giunto da seguire<select class="archJoint">${data.names.map((name,j)=>'<option '+(j===3?'selected':'')+'>'+jointLabel(name)+'</option>').join('')}</select></label>
 </div>
 <div class="archMap">
  ${nodes.map((name,i)=>`<button data-hop="${i}"><svg aria-hidden="true" viewBox="0 0 36 36">${icons[i]}</svg><strong>${name}</strong><span></span></button>`).join('')}
  <svg class="archLines" aria-hidden="true"></svg>
 </div>
 <div class="archLegend">↺ Le nuove misure tornano al controller</div>
 <div class="archControls"><button class="primary play"></button><button class="outline prev">← Indietro</button><button class="outline next"></button></div>
 <div class="archNote" aria-live="polite"></div>
 <details><summary>Confronta le quattro risposte</summary><div class="archCompare"></div></details>
</section>
<p>Le quattro prove sono state calcolate con il modello ONNX lungo1 e MuJoCo. La pagina riproduce i risultati salvati, anche offline. Per una sola decisione cambiamo la richiesta e teniamo fisse tutte le misure iniziali. Una brusca inversione durante un passo mette alla prova la risposta immediata. Per valutare una camminata all’indietro servirebbe una prova più lunga.</p>
<h3>03 · Chi decide quando il robot è autonomo?</h3>
<p>Supponi che un operatore lasci il radiocomando e sia il robot a scegliere il percorso. Una rete può riconoscere la porta, un algoritmo può costruire il percorso e un’altra rete può scegliere le velocità da inviare a lungo1. Questa suddivisione in livelli si chiama architettura gerarchica. Ogni livello risponde a una domanda diversa.</p>
<p>Se il robot cammina bene verso la porta sbagliata, verifica quale destinazione ha riconosciuto e quali velocità ha richiesto il navigatore. Se riceve la richiesta giusta e cade, controlla il ciclo tra misure, policy e motori. Separare le decisioni aiuta a capire dove cercare l’errore.</p>
<details class="topic"><summary>Una sola rete potrebbe scegliere anche il percorso?</summary>
<p>Sì, se ha gli ingressi necessari e viene addestrata per quel compito. Un modello visione-linguaggio (VLM) può interpretare immagini e istruzioni come «raggiungi la porta blu». Un modello visione-linguaggio-azione (VLA) può produrre anche azioni. Il loro significato dipende dall’addestramento e dall’interfaccia del robot.</p>
<p>In un approccio end-to-end puoi imparare direttamente una trasformazione da immagini, obiettivo e stato alle azioni. Anche in quel caso occorre stabilire come trasformare le uscite in richieste ai motori. Per capire cosa decide una rete, guarda quali dati entrano, quali azioni escono e quale risultato è stato premiato.</p></details>
<section class="reading"><small>APPROFONDIMENTI TECNICI</small>
<details class="technical"><summary>Come impara la rete a seguire una velocità?</summary>
<p>Durante il training per rinforzo il simulatore assegna comandi diversi. La policy sceglie le azioni e il simulatore misura la velocità risultante. Se il robot deve avanzare a 0,45 m/s ma raggiunge solo 0,25 m/s, lo scarto è 0,20 m/s. Una funzione di ricompensa può trasformare lo scarto in punti.</p>
<label>Velocità ottenuta <b class="rewardSpeed"></b><input type="range" min="-0.5" max="1" step="0.05" value="0.25" class="rewardInput"></label>
<pre class="rewardResult"></pre>
<p>Questo esempio usa una sola dimensione e una tolleranza scelta per la lezione. Un punteggio alto su questo termine indica che la velocità si avvicina alla richiesta. Un robot che cade in avanti potrebbe ottenere lo stesso punteggio per un istante. Il compito completo valuta anche altre conseguenze nel tempo. Nel modulo ${moduleCode(9)} vedrai come PPO usa l’esperienza per modificare i pesi.</p>
<p>Nel replay i pesi sono fissi. Cambiare il comando fa eseguire un calcolo diverso con gli stessi pesi. Nessun aggiornamento della rete è necessario per passare da una richiesta all’altra.</p></details></section>
<details id="codeTopic" class="topic"><summary>Codice Python delle quattro prove</summary>
<p>Le prime sei posizioni contengono le velocità di rotazione e la direzione della gravità. La scrittura x[6:9] sostituisce le tre velocità richieste, lasciando intatti gli altri 80 valori. Tutte le richieste hanno ampiezza sufficiente a mantenere attiva la fase del passo.</p>
<p>Con l’ambiente Python locale e la policy lungo1, esegui <code>python -m physics.architecture</code> dalla radice di Kinetica. Lo script controlla l’uguaglianza degli altri ingressi e rigenera i dati della lezione. Per aggiornare anche la copia offline serve una nuova build.</p><pre></pre></details>
<p>Ora hai visto da dove arriva il comando. Nel modulo successivo lo seguiremo fino a un solo giunto per capire cosa significa chiedere a un motore di raggiungere un angolo.</p>`

export const searchText=markup.replace(/<[^>]*>/g,' ')

export function architecture(root){
 root.innerHTML=markup
 const get=s=>root.querySelector(s)
 const joint=get('.archJoint'),cmd=get('.archCmd'),play=get('.play')
 const buttons=[...root.querySelectorAll('[data-hop]')]
 const lines=get('.archLines')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let step=0,timer
 function layout(){
  const box=lines.getBoundingClientRect()
  if(!box.width)return
  const cells=buttons.map(button=>{
   const r=button.getBoundingClientRect()
   return {x:r.left-box.left+r.width/2,y:r.top-box.top+r.height/2,w:r.width/2,h:r.height/2}
  })
  lines.innerHTML=cells.map((a,i)=>{
   const b=cells[i===5?1:i+1]
   let path
   if(i===5){
    if(Math.abs(a.x-b.x)<1)path=`M${a.x+a.w} ${a.y}h13 V${b.y}h-13`
    else path=`M${a.x} ${a.y-a.h}v-14 H${b.x}V${b.y+b.h}`
   }else if(Math.abs(a.y-b.y)<1){
    const sign=Math.sign(b.x-a.x)
    path=`M${a.x+a.w*sign} ${a.y}H${b.x-b.w*sign}`
   }else path=`M${a.x} ${a.y+a.h}V${b.y-b.h}`
   return `<path d="${path}" pathLength="100" marker-end="url(#archTip)"/>`
  }).join('')+'<defs><marker id="archTip" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path fill="#84b4c6" d="M0 0L8 4 0 8Z"/></marker></defs>'
  mark()
 }
 function mark(){
  lines.querySelectorAll(':scope > path').forEach((path,i)=>path.classList.toggle('pulse',i===step))
 }
 function draw(){
  get('.archLab').classList.toggle('isPlaying',!!timer)
  const j=joint.selectedIndex,t=data.trials[cmd.selectedIndex],q=data.q[j],home=data.home[j]
  const vector='['+t.cmd.map(v=>fmt(v,2)).join(' · ')+']'
  const values=[vector,'83 ingressi',fmt(t.action[j]),fmt(t.target[j])+' rad',fmt(t.torque[j],2)+' N·m',fmt(t.next[j])+' rad']
  const notes=[
   ['Chi sceglie la direzione?',requests[cmd.selectedIndex]+'. Che sia tu o il navigatore a dare l’ordine, il controller lo inserisce nelle posizioni 6, 7 e 8 della riga che passerà alla rete. A parità di tutti gli 83 ingressi, lungo1 darebbe la stessa risposta.','[avanti · laterale · rotazione] = '+vector],
   ['Come si uniscono richiesta e misure?', 'Il controller riceve lo stato del robot. Nell’esercizio il messaggio LowState arriva sul topic DDS rt/lowstate, il canale delle misure. Aggiunge comando, fase del passo e azioni precedenti. L’angolo del giunto diventa uno scarto dalla posa di riferimento. Prova a cambiare direzione e osserva che lo scarto rimane uguale.', 'obs['+(11+j)+'] = '+fmt(q)+' − ('+fmt(home)+') ≈ '+fmt(q-home)+' rad'],
   ['Quale decisione prende lungo1?', 'Il controller esegue il modello ONNX sul computer che lo ospita, per esempio un PC o una Jetson. La rete combina tutti gli ingressi per ottenere 24 correzioni. Qui isoliamo una risposta senza unità. Le altre 23 arrivano nello stesso calcolo.','83 → 512 → 256 → 128 → 24\nazione['+j+'] = '+fmt(t.action[j])],
   ['Come diventa un angolo?', 'Il controller moltiplica la correzione per la scala del giunto e la somma alla posa di riferimento. Il controller inserisce questo valore nel messaggio LowCmd e lo pubblica sul topic DDS rt/lowcmd, il canale dei comandi. Nel replay locale i dati passano in memoria.',fmt(home)+' + ('+fmt(t.action[j])+') × '+fmt(data.scale[j])+' ≈ '+fmt(t.target[j])+' rad'],
   ['Quanto deve spingere il motore?', 'Il regolatore PD confronta bersaglio e angolo misurato e tiene conto della velocità del giunto. Il risultato è una coppia, cioè una spinta di rotazione. Qui vedi il primo valore applicato. La policy sceglie un’azione ogni 20 ms (50 Hz). A 0, 5, 10 e 15 ms il PD mantiene lo stesso bersaglio e ricalcola la coppia usando l’angolo e la velocità aggiornati (200 Hz). A 20 ms la rete decide di nuovo.', 'Angolo '+fmt(q)+' rad · velocità '+fmt(data.dq[j])+' rad/s\nCoppia iniziale '+fmt(t.torque[j],3)+' N·m'],
   ['Il giunto ha già raggiunto il bersaglio?', 'Dopo 20 ms i sensori restituiscono una nuova misura. Il corpo ha inerzia e risente dei contatti. Al prossimo giro il controller userà lo stato aggiornato insieme alla richiesta di movimento. Questo ritorno delle informazioni chiude il ciclo.', 'Ora → dopo 20 ms\n'+fmt(q)+' → '+fmt(t.next[j])+' rad']
  ]
  buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===step))
   b.querySelector('span').textContent=values[i]
  })
  const [title,description,calc]=notes[step]
  get('.archNote').innerHTML=`<small>0${step+1} / 06 · ${jointLabel(data.names[j])}</small><h4>${title}</h4><p>${description}</p><pre>${calc}</pre>`
  get('.prev').disabled=step===0
  get('.next').textContent=step===5?'Da capo ↺':'Avanti →'
  play.textContent=timer?'Pausa':step===5?'Rivedi il ciclo':step?'Riprendi':'Avvia il flusso'
  get('.archCompare').innerHTML='<p>Partenza comune a '+fmt(q)+' rad. Confronta la proposta della rete, il bersaglio e l’angolo misurato dopo 20 ms.</p><table><thead><tr><th>Richiesta</th><th>Azione</th><th>Obiettivo<br>rad</th><th>Misura<br>rad</th></tr></thead><tbody>'+data.trials.map((r,i)=>`<tr class="${cmd.selectedIndex===i?'active':''}"><td>${labels[i]}</td><td>${fmt(r.action[j])}</td><td>${fmt(r.target[j])}</td><td>${fmt(r.next[j])}</td></tr>`).join('')+'</tbody></table><p>Osserva il ginocchio sinistro. Anche invertendo la richiesta, nei primi 20 ms l’angolo continua a diminuire. La correzione cambia subito, mentre invertire il moto del corpo richiede tempo.</p>'
  mark()
 }
 function stop(){clearInterval(timer);timer=null}
 function select(i){stop();step=i;draw()}
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 get('.prev').onclick=()=>select(step-1)
 get('.next').onclick=()=>select((step+1)%6)
 joint.onchange=cmd.onchange=()=>select(step)
 const room=get('.roomChoice')
 room.onchange=()=>{
  const blocked=room.selectedIndex===1
  get('.tableTop').setAttribute('transform',blocked?'translate(0 69)':'translate(0 0)')
  get('.planLine').setAttribute('d',blocked?'M74 101L146 46H331L415 115H450':'M80 115H450')
  get('.planDecision').textContent=blocked
   ?'Il tavolo interrompe la linea diretta. Il primo tratto è a sinistra rispetto a R1. Il navigatore chiede di ruotare sul posto a 0,50 rad/s. Dopo la svolta servirà una nuova richiesta.'
   :'R1 guarda verso la porta e il passaggio è libero. Il navigatore chiede di avanzare a 0,45 m/s.'
 }
 room.onchange()
 get('.sendPlan').onclick=()=>{
  cmd.selectedIndex=room.selectedIndex===1?3:0
  select(0)
  document.querySelector('.lessonRail [data-part="1"]').click()
  get('.archLab').scrollIntoView({block:'start'})
  play.focus({preventScroll:true})
 }
 play.onclick=()=>{
  if(timer){select(step);return}
  if(step===5)step=0
  timer=setInterval(()=>{
   if(++step===5)stop()
   draw()
  },reduced?9000:6500)
  draw()
 }
 const reward=get('.rewardInput')
 reward.oninput=()=>{
  const v=+reward.value,error=.45-v
  get('.rewardSpeed').textContent=fmt(v,2)+' m/s'
  get('.rewardResult').textContent='scarto = 0,45 − ('+fmt(v,2)+') = '+fmt(error,2)+' m/s\npunti = exp(−scarto² / 0,25) ≈ '+fmt(Math.exp(-(error**2)/.25),3)
 }
 reward.oninput()
 get('#codeTopic pre').textContent=source
 draw()
 const observer=new ResizeObserver(layout)
 observer.observe(get('.archMap'))
 buttons.forEach(b=>observer.observe(b))
 return ()=>{stop();observer.disconnect()}
}
