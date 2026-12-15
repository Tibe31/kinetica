import walkthrough from './physics/walkthrough.py?raw'

// Rounded samples from physics.engine.Engine().rollout(), frames 185 and 186.
// Only the transport and Python field layout are reconstructed here.
const samples=[
 {joint:'Ginocchio sinistro',name:'left_knee_joint',index:3,slot:3,q:.39523,dq:-.06626,home:.30,scale:.15,action:-.38616,next:.39072},
 {joint:'Polso destro',name:'right_wrist_roll_joint',index:23,slot:26,q:-.00717,dq:.27403,home:0,scale:.412,action:.01133,next:-.00415}
]
const fmt=n=>n.toFixed(5).replace('.',',')
const snippet=(title,code)=>'<details><summary>'+title+'</summary><pre>'+code+'</pre></details>'

export function followMessage(root){
 root.innerHTML=`<h3>Ricostruisci il viaggio di una misura</h3>
 <p>Confronta due giunti nello stesso istante. Cambia giunto e cerca dove l’indice del messaggio smette di coincidere con quello della rete.</p>
 <label>Prova a 0,45 m/s · 3,70 s
 <select aria-label="Giunto del messaggio">${samples.map(s=>'<option>'+s.joint+'</option>').join('')}</select></label>
 <div aria-live="polite"></div>
 <p>Valori arrotondati della simulazione locale con il maestro, senza ritardo. Kinetica legge direttamente lo stato di MuJoCo. La struttura dei messaggi è ricostruita seguendo l’esercizio Python con il bridge DDS.</p>
 ${snippet('Leggi il codice Python del controller · estratti',`# Init · una volta, quando il programma si iscrive
self.sub = ChannelSubscriber("rt/lowstate", LowState_)
self.sub.Init(self.OnLowState, 10)

# L’SDK richiama questa funzione alla consegna
def OnLowState(self, msg: LowState_):
    self.low_state = msg

# ReadState · una lettura dello stato disponibile
s = self.low_state
q = np.array([s.motor_state[i].q for i in self.idl], dtype=np.float32)
dq = np.array([s.motor_state[i].dq for i in self.idl], dtype=np.float32)

# BuildObs · preparazione degli ingressi
obs = np.concatenate([gyro, self.ProjectedGravity(quat), cmd, phase, q - self.default_q, dq, self.last_action])

# PolicyStep · inferenza e conversione
action = self.session.run(None, {"obs": obs})[0][0]
self.last_action = action.astype(np.float32)
self.action_queue.append(self.last_action)
applied = self.action_queue.pop(0)
# Con policy attiva e dry_run disattivato
self.target_q = self.default_q + applied * self.scale

# Step · dopo aver compilato i campi dei motori
self.low_cmd.crc = self.crc.Crc(self.low_cmd)
self.pub.Write(self.low_cmd)`)}
 <p>Gli estratti mostrano funzioni diverse di r1_velocity_policy_controller.py. Il numero 10 passato a Init non stabilisce la frequenza della rete. Il programma decide quando eseguire la policy nel ciclo Step.</p>`
 const select=root.querySelector('select')
 function draw(){
  const {name,index:j,slot,q,dq,home,action,scale,next}=samples[select.selectedIndex]
  root.querySelector('div').innerHTML=`<ol>
  <li><b>Il bridge pubblica</b><br>Il campo q esprime radianti. Il campo dq esprime radianti al secondo.<pre>motor_state[${slot}].q  = ${fmt(q)}
motor_state[${slot}].dq = ${fmt(dq)}</pre></li>
  <li><b>Il controller riordina</b><br>Per ${name} cerca il nome nella tabella e legge la casella ${slot}. La rete si aspetta quel giunto alla posizione ${j}.<pre>self.idl[${j}] = ${slot}
q[${j}] = ${fmt(q)}</pre></li>
  <li><b>Il controller prepara la riga di ingresso</b><br>I primi 11 numeri descrivono la rotazione del corpo (3), la direzione della gravità rispetto al busto (3), la velocità richiesta in avanti, lateralmente e in rotazione (3) e la fase del passo (2). Seguono gli scarti angolari dei 24 giunti, le loro 24 velocità e le 24 azioni precedenti. In totale 83 numeri. Le velocità dei giunti cominciano a 11 + 24 = 35.<pre>obs[11 + ${j}] = ${fmt(q)} − ${fmt(home)}
obs[${11+j}] = ${fmt(q-home)}
obs[${35+j}] = ${fmt(dq)}</pre></li>
  <li><b>La rete decide e il programma converte</b><br>L’azione è una delle 24 uscite della rete. La scala la trasforma in una variazione rispetto alla posa di riferimento.<pre>action[${j}] = ${fmt(action)}
${fmt(home)} + (${fmt(action)}) × ${fmt(scale)}
motor_cmd[${slot}].q ≈ ${fmt(home+action*scale)} rad</pre></li>
  <li><b>Il simulatore risponde</b><br>A 3,72 s la nuova misura è ${fmt(next)} rad. In 20 ms l’angolo è cambiato di ${fmt(next-q)} rad. Questo valore dipende anche dalle forze in gioco. Per conoscerlo bisogna osservare l’esito del comando.</li>
  </ol>`
 }
 select.onchange=draw
 draw()
}

// Probe the final affine layer on a fixed, full-precision observation from lungo1.
export function followNeuron(root){
 root.innerHTML=`<h3>Da dove viene −0,38616?</h3>
 <p>Segui il campione a 3,70 s nella rete del maestro lungo1. La rete riceve 83 valori, li trasforma in gruppi di 512, 256 e 128 valori intermedi e produce 24 azioni. Ogni gruppo è uno strato. Le prime tre trasformazioni comprendono una funzione non lineare chiamata ELU.</p>
 <details><summary>Dentro il primo neurone · dallo scarto al segnale</summary>
 <p>Alla posizione 14 entra la differenza tra l’angolo del ginocchio e la posa di riferimento. Dentro il modello ONNX c’è un secondo calcolo. Sottrai la media memorizzata per quella posizione e dividi per il suo fattore di scala. Serve a rendere confrontabili ingressi con intervalli numerici diversi.</p>
 <pre>obs[14] ≈ 0,09523155 rad
(0,09523155 − 0,09786158) / 0,18570033
≈ −0,014163</pre>
 <p>Lo scarto dalla posa è positivo, ma il segnale normalizzato è negativo perché è sotto la media. Il primo neurone moltiplica questo segnale per il peso −0,011746. Il contributo vale circa +0,000166. Dopo aver sommato anche gli altri 82 contributi e il termine costante ottiene −0,249507.</p>
 <p>ELU lascia passare i valori positivi. Per questo valore negativo calcola exp(−0,249507) − 1 ≈ −0,220816. Questa è una delle 512 risposte disponibili per lo strato successivo.</p></details>
 <p>All’ultimo strato ciascuna azione è una somma di 128 contributi più una costante. Per il ginocchio la somma vale −0,444478 e la costante vale +0,058321. Tra i contributi c’è quello del neurone di indice 35. Cosa accadrebbe se ne riducessimo il peso solo per questa uscita?</p>
 <label>Peso mantenuto <b></b><input type="range" min="0" max="100" value="100" aria-label="Percentuale del peso del neurone 35"></label>
 <pre aria-live="polite"></pre>
 <p>Con il peso azzerato togli un contributo negativo. L’azione diventa meno negativa e il bersaglio aumenta. È un calcolo su una decisione registrata del maestro. Non cambia il file ONNX e non permette di prevedere l’esito di un’intera camminata.</p>
 <details><summary>Riproduci le 24 uscite in Python</summary>
 <p>Per capire quali numeri provengono dal modello cerca params, il dizionario dei pesi e delle costanti. Il simbolo @ moltiplica una matrice per un vettore. Confronta la riga che calcola tutti i giunti con quella che isola i 128 contributi del ginocchio.</p>
 <p>Con l’ambiente Python di Kinetica attivo e il maestro lungo1 in .local/policy.onnx, esegui dalla radice del progetto <code>python -m physics.walkthrough</code>. Lo script usa le osservazioni prima dell’arrotondamento del replay e confronta i risultati con ONNX Runtime. I nomi degli strati sono specifici di questo modello.</p>
 <pre class="teacherSource"></pre></details>`
 root.querySelector('.teacherSource').textContent=walkthrough
 const slider=root.querySelector('input')
 function draw(){
  const weight=-.089035876*Number(slider.value)/100
  const contribution=1.7177398*weight
  const action=-.38615662-(-.15294047)+contribution
  root.querySelector('b').textContent=slider.value+'%'
  root.querySelector('pre[aria-live]').textContent=
   'Valore interno × peso\n1,71774 × ('+fmt(weight)+') ≈ '+fmt(contribution)+
   '\nAltri 127 contributi e costante ≈ −0,23322\nAzione del ginocchio ≈ '+fmt(action)+
   '\nBersaglio = 0,30 + 0,15 × azione\n≈ '+fmt(.30+.15*action)+' rad'
 }
 slider.oninput=draw
 draw()
}

export function followClock(root){
 root.innerHTML=`<h3>Quale stato vede la rete?</h3>
 <p>All’inizio il controller conserva lo stato A. Il simulatore produce B a 17 ms. Immagina che, per questa prova, B sia l’unico nuovo messaggio. Sposta l’arrivo di B da 19 a 21 ms. Quale decisione cambia?</p>
 <label>Consegna di B <b></b><input type="range" min="17" max="39" value="19" aria-label="Arrivo dello stato B in millisecondi"></label>
 <div aria-live="polite"></div>
 <p>Tempi ipotetici con calcoli istantanei. Se la consegna coincide con la lettura, qui facciamo arrivare prima il messaggio. In un programma reale conta l’ordine effettivo degli eventi.</p>
 ${snippet('Il punto in cui Step decide di chiamare la rete',`# Durante la fase di cammino
q, dq, quat, gyro = self.ReadState()
# ...
k = self.tick - self.policy_tick0
if k % POLICY_EVERY == 0:
    cmd, action = self.PolicyStep(q, dq, quat, gyro, k * CONTROL_DT)`)}
 <p>Con POLICY_EVERY uguale a 4, il resto della divisione per 4 è zero ai giri 0, 4, 8… Il timer avanza di 5 ms per giro. Nel frattempo la ricezione di LowState può aggiornare i dati indipendentemente dal timer.</p>`
 const slider=root.querySelector('input')
 function draw(){
  const arrival=+slider.value,read=Math.ceil(arrival/5)*5,decide=Math.ceil(arrival/20)*20
  root.querySelector('b').textContent=arrival+' ms'
  root.querySelector('div').innerHTML=`<table><thead><tr><th>ms</th><th>Lettura</th><th>Bersaglio pubblicato</th></tr></thead><tbody>${Array.from({length:9},(_,i)=>{
   const t=i*5
   return '<tr class="'+(t===decide?'chosen':'')+'"><td>'+t+'</td><td>'+(t>=arrival?'B':'A')+'</td><td>'+(i%4?'Ripete il precedente':'Ricalcola da '+(t>=arrival?'B':'A'))+'</td></tr>'
  }).join('')}</tbody></table>
  <p>Il controller legge B a ${read} ms. La prima inferenza che usa B avviene a <b>${decide} ms</b>. Dalla misura sono passati ${decide-17} ms, di cui ${arrival-17} per la consegna e ${decide-arrival} prima della decisione.</p>`
 }
 slider.oninput=draw
 draw()
}
