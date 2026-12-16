import trace from './lesson-traces.json'
import './controller-timing.css'

// Left knee before mj_step at 0.45 m/s. Replay frames cover multiples of 20 ms.
const frames=trace.traces[0].slice(35,38)
const sample=f=>[f.q[3],f.dq[3],f.torque[3]]
const samples=[
 sample(frames[0]),[.39431,-.18420,-14.85499733],[.39315,-.23278,-14.6414],[.39192,-.24462,-14.4955],
 sample(frames[1]),[.38887,-.37045,-14.9400],[.38677,-.41838,-14.63495],[.38467,-.42106,-14.41906],
 sample(frames[2])
]
const number=(n,d=5)=>n.toFixed(d).replace('.',',').replace('-','−')

export function timing(root,onInteract=()=>{}){
 root.classList.add('ctlTiming')
 const rows=Array.from({length:9},(_,i)=>({
  time:i*5,decide:i%4===0,target:'ABC'[Math.floor(i/4)]
 }))
 root.innerHTML=`<h3>Se la rete decide ogni 20 ms, chi controlla il ginocchio nel frattempo?</h3>
 <p>Segui il bersaglio A. Il controller lo invia a <b>0, 5, 10 e 15 ms</b>. Ogni volta MuJoCo ricalcola la coppia perché il ginocchio si è mosso. Solo a <b>20 ms</b> la rete viene eseguita di nuovo e il controller passa al bersaglio B.</p>
 <div class="ctlBoard">
 <div class="ctlScroll">
 <table aria-label="Ciclo del controller durante il cammino">
 <thead><tr><th>Tempo</th><th>OnLowState</th><th>ReadState</th><th>Policy<br>ONNX</th><th>Invio<br>LowCmd</th><th>Calcolo<br>coppia PD</th></tr></thead>
 <tbody>${rows.map(({time,decide,target})=>`<tr><th scope="row"><button>${time} ms</button></th><td>✓</td><td>✓</td><td>${decide?'🧠':'—'}</td><td>✓ Target ${target}</td><td>✓</td></tr>`).join('')}</tbody>
 </table></div>
 <div class="ctlButtons"><button class="primary">Avvia</button><button class="outline">+5 ms</button><button class="outline">Da capo</button></div>
 <p class="ctlNow" aria-live="polite"></p>
 <div class="ctlPath">
 <section><small>CONTROLLER PYTHON · PC O JETSON</small>
 <div>OnLowState <span>salva LowState</span></div>
 <div>ReadState <span>200 Hz</span></div>
 <div class="ctlNet">Policy ONNX <span>50 Hz</span></div>
 <div>Target angolare <b></b></div>
 <div>SetMotor <span>200 Hz</span></div>
 <div>pub.Write <span>200 Hz</span></div>
 </section>
 <div class="ctlWire">LowCmd <strong>→</strong> <small>DDS</small> <strong>←</strong> LowState</div>
 <section><small>SIMULATORE MUJOCO</small>
 <div>Ricezione LowCmd</div>
 <div>Regolatore PD <span>alla ricezione*</span></div>
 <div>Calcolo coppia <b></b></div>
 <div>Movimento fisico <span>5 ms</span></div>
 <div>Nuove misure</div>
 <div>Invio LowState <span>200 Hz*</span></div>
 </section>
 </div>
 <div class="r1Readout"></div>
 </div>
 <p>* Nell’esempio il simulatore invia una misura ogni 5 ms e la consegna avviene prima della lettura. Le frecce mostrano il percorso DDS dell’esercizio Python. Gli angoli e le coppie provengono dalla simulazione locale di Kinetica, che scambia i dati in memoria.</p>
 <p><b>Arrivo e lettura sono due eventi distinti.</b> Quando DDS consegna un messaggio LowState sul topic <code>rt/lowstate</code>, l’SDK chiama <code>OnLowState</code> per salvare il messaggio. È una callback asincrona. Un timer avvia invece <code>Step</code> ogni 5 ms e <code>ReadState</code> legge l’ultimo messaggio salvato.</p>
 <p><b>Chi decide e chi esegue?</b> Ogni quattro giri di Step, <code>PolicyStep</code> esegue la rete. Il controller ricava un nuovo bersaglio e a ogni giro pubblica un messaggio <code>LowCmd</code> sul topic <code>rt/lowcmd</code>. Nel bridge Python della prova il PD usa le misure locali quando riceve LowCmd. In Kinetica il PD viene eseguito prima di ogni passo fisico, anche senza messaggi DDS.</p>
 <details><summary>Segui il codice Python del controller</summary><pre>def OnLowState(self, msg):
    self.low_state = msg

# In Step, durante la camminata
q, dq, quat, gyro = self.ReadState()
k = self.tick - self.policy_tick0
if k % POLICY_EVERY == 0:
    cmd, action = self.PolicyStep(q, dq, quat, gyro, k * CONTROL_DT)
# ... SetMotor prepara il comando a ogni giro
self.pub.Write(self.low_cmd)</pre>
 <p>Con POLICY_EVERY = 4 il resto della divisione per 4 è zero ai giri 0, 4, 8… Il contatore avanza a ogni esecuzione di Step. Nel bridge del simulatore la funzione che riceve il comando si chiama LowCmdHandler.</p></details>`
 const [play,next,reset]=root.querySelectorAll('.ctlButtons button')
 const lines=root.querySelectorAll('tbody tr')
 let index=0,timer
 function pause(){
  clearInterval(timer)
  timer=null
  play.textContent=next.disabled?'Ripeti':index?'Riprendi':'Avvia'
 }
 function show(i){
  index=i
  const {time,decide,target}=rows[i]
  lines.forEach((line,k)=>{
   line.classList.toggle('now',k===i)
   line.querySelector('button').setAttribute('aria-pressed',String(k===i))
  })
  const [q,dq,tau]=samples[i]
  const angle=number(frames[Math.floor(i/4)].target[3])+' rad'
  const torque=number(tau,2)+' N·m'
  root.querySelector('.ctlNow').textContent=time+' ms · '+(decide?
   'La rete calcola una nuova azione. Il controller invia il target '+target+' ('+angle+').':
   'La rete salta questo giro. LowCmd ripete il target '+target+'. La coppia passa da '+number(samples[i-1][2],2)+' a '+torque+'.')
  const net=root.querySelector('.ctlNet')
  net.classList.toggle('idle',!decide)
  net.querySelector('span').textContent=decide?'50 Hz · eseguita':'50 Hz · in attesa'
  const [goal,effort]=root.querySelectorAll('.ctlPath b')
  goal.textContent=target+' · '+angle
  effort.textContent=torque
  root.querySelector('.r1Readout').innerHTML=`<b>Ginocchio sinistro · +${time} ms</b>
   <dl><div><dt>Angolo richiesto</dt><dd>${angle}</dd></div>
   <div><dt>Angolo misurato</dt><dd>${number(q)} rad</dd></div>
   <div><dt>Velocità misurata</dt><dd>${number(dq)} rad/s</dd></div>
   <div><dt>Coppia richiesta</dt><dd>${torque}</dd></div></dl>`
  next.disabled=i===rows.length-1
  if(next.disabled||!timer)pause()
 }
 lines.forEach((line,i)=>line.onclick=()=>{onInteract();pause();show(i)})
 play.onclick=()=>{
  onInteract()
  if(timer)return pause()
  if(next.disabled)show(0)
  play.textContent='Pausa'
  timer=setInterval(()=>{
   if(!root.isConnected||!root.getClientRects().length||document.hidden)return pause()
   show(index+1)
  },1800)
 }
 next.onclick=()=>{onInteract();pause();show(index+1)}
 reset.onclick=()=>{onInteract();pause();show(0)}
 show(0)
 return pause
}

export function gains(root){
 root.classList.add('ctlGains')
 root.innerHTML=`<h3>Chi sceglie kp e kd?</h3>
 <p>Immagina di regolare una molla e un freno. <b>kp</b> stabilisce quanta coppia chiedere per ogni radiante di errore. <b>kd</b> stabilisce quanto correggere la velocità. Qui la velocità desiderata è zero, quindi il secondo contributo si oppone alla rotazione.</p>
 <p>Chi configura il modello sceglie questi guadagni per ciascun giunto. Nell’esempio lungo1 sono salvati nel file ONNX insieme alla rete. All’avvio il controller legge <code>joint_stiffness</code> e <code>joint_damping</code>. Le 24 uscite della rete indicano come cambiare gli angoli desiderati. I guadagni rimangono quelli caricati.</p>
 <p>A ogni invio <code>SetMotor</code> copia bersaglio e guadagni in LowCmd. Nel simulatore il PD usa le misure locali per calcolare la coppia. Il campo <code>tau = 0</code> azzera soltanto la coppia aggiuntiva.</p>
 <label>Giunto da esaminare <select><option value="3">Ginocchio sinistro</option><option value="23">Polso destro</option></select></label>
 <p class="ctlSample"></p>
 <label>kp · posizione <b></b><input type="range" min="0" max="150" step="5"></label>
 <label>kd · velocità <b></b><input type="range" min="0" max="8" step="0.5"></label>
 <pre aria-live="polite"></pre>
 <button class="outline">Ripristina valori ONNX</button>
 <p>Prova ad azzerare kp. Resta solo il freno. Poi azzera anche kd e osserva la richiesta di coppia. Stai ricalcolando un singolo istante prima dei limiti del motore. Le misure restano congelate.</p>
 <details><summary>Come si scelgono i valori iniziali?</summary>
 <p>Per un giunto ideale con inerzia costante J, senza attrito né carichi esterni, puoi scegliere quanto rapidamente correggere l’errore (pulsazione naturale ω) e quanto smorzare le oscillazioni (rapporto ζ). Con un bersaglio fisso, confrontando J·e″ + kd·e′ + kp·e = 0 con il modello di un oscillatore smorzato si ricavano le relazioni seguenti.</p>
 <pre>kp = J × ω²
kd = 2 × ζ × J × ω</pre>
 <p>Per esempio, con J = 0,05 kg·m², ω = 20 rad/s e ζ = 1 ottieni kp = 20 e kd = 2. È un esempio di progetto. I metadati di lungo1 forniscono i valori finali, senza documentare come siano stati scelti. In un robot cambiano anche postura, inerzia e appoggi.</p></details>`
 const select=root.querySelector('select'),[p,d]=root.querySelectorAll('input')
 const labels=root.querySelectorAll('label b')
 const fmt=(n,digits=5)=>n.toFixed(digits).replace('.',',')
 const f=trace.traces[0][35]
 function update(){
  const j=+select.value
  const position=p.value*(f.target[j]-f.q[j]),velocity=-d.value*f.dq[j]
  labels[0].textContent=p.value+' N·m/rad'
  labels[1].textContent=fmt(+d.value,1)+' N·m·s/rad'
  root.querySelector('pre').textContent=`P = ${p.value} × (${fmt(f.target[j])} − (${fmt(f.q[j])})) ≈ ${fmt(position,3)} N·m
D = ${fmt(+d.value,1)} × (0 − (${fmt(f.dq[j])})) ≈ ${fmt(velocity,3)} N·m
Coppia = P + D ≈ ${fmt(position+velocity,3)} N·m`
 }
 function restore(){
  const j=+select.value
  p.value=trace.kp[j]
  d.value=trace.kd[j]
  root.querySelector('.ctlSample').textContent='Valori ONNX del giunto di indice '+j+' · kp = '+p.value+' · kd = '+d.value+'. Angolo '+fmt(f.q[j])+' rad, bersaglio '+fmt(f.target[j])+' rad, velocità '+fmt(f.dq[j])+' rad/s.'
  update()
 }
 p.oninput=d.oninput=update
 select.onchange=root.querySelector('button').onclick=restore
 restore()
}
