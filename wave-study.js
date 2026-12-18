import {wavePlot} from './wave-plot.js'
import runs from './wave-traces.json'
import {waveView} from './wave-view.js'
import {training,rewards,orchestra} from './wave-exercises.js'
import './wave.css'

const source='https://github.com/Tibe31/unitree-r1-experiments/blob/1961a1e/demos/stand_wave_mujoco/'
export const waveModule={
 keywords:'saluto mjlab PPO gesto maschera last_action robustezza premi VLA 73 14',
 title:'Coordinare più comportamenti',ask:'Chi controlla il robot mentre saluta?',color:'#65dcff',
 sources:[['Prove e progetto del task robusto',source+'docs/guida.md'],['WaveController',source+'wave_controller.py']],
 quiz:['Perché una policy con 14 uscite dovrebbe ricevere gli angoli delle braccia?','Per inviare due LowCmd simultanei','Per compensare il movimento usando gambe e busto','Per evitare di calcolare la coppia',1,'Osservare il braccio aiuta a compensarne gli effetti. Il generatore può controllarne la traiettoria.']
}
const titles=['Due R1 a confronto','Chi comanda i giunti?','Dentro il training','Quanto margine rimane?','Coordinare i gesti','Progettare il premio']
export function waveLesson(body){
 body.innerHTML=`<h3>Camminare e salutare insieme</h3><p>Una persona entra nel campo visivo. Il rilevatore segnala una presenza. Un programma decide se salutare e quando farlo. Ora il problema è fisico. Alzando il braccio, R1 modifica la distribuzione della massa mentre le gambe devono ancora tenerlo in equilibrio.</p>
 <h3>Tre modi per distribuire il lavoro</h3><p><b>Selettore.</b> Passa da una policy all’altra. Se il saluto prende il controllo del corpo intero, deve anche garantire l’appoggio. Controlla la continuità dei bersagli al cambio.</p>
 <p><b>Rete multitask.</b> Una rete riceve anche la richiesta del gesto e coordina tutti i giunti. Ha bisogno di esperienze che combinino passi, gesti e recuperi.</p>
 <p><b>Controllo ibrido.</b> Il generatore disegna il gesto. La policy osserva il corpo e controlla gambe e busto. Un solo controller compone il messaggio finale. È il progetto robusto della guida, ancora da addestrare.</p>
 <div data-track="1"><h3>Il caso del saluto</h3><p>Inizia con i due gemelli in MuJoCo. Le sei pagine mantengono separati i risultati misurati dalle ipotesi da verificare.</p>${titles.map((t,i)=>'<a class="item" href="#saluto-'+(i+1)+'">'+(i+1)+' · '+t+' →</a>').join('')}</div>
 <div data-track="2"><h3>Una decisione può essere sostituita</h3><p>Nel controller di base, PolicyStep salva l’azione appena prodotta in last_action. WaveController richiama quel metodo e solo dopo sostituisce cinque angoli in target_q. Al giro successivo la rete riceve la propria proposta precedente. Il corpo si è mosso seguendo anche il generatore.</p>
 <pre>obs = BuildObs(q, dq, last_action)
action = actor(obs)
last_action = action.copy()
target = home + scale * action
target[right_arm] = wave_pose(t)
# Un solo publisher invia i riferimenti</pre>
 <p>Questo pseudocodice omette la coda e i limiti. Per verificare se conta la memoria dell’azione servirebbe una prova separata. Registrare la differenza non dimostra che sia la causa della caduta.</p>
 <p>Con un modello visione-linguaggio-azione (VLA) si può proporre il gesto a partire dalla scena e dalla frase. L’orchestratore deve ancora controllare se le condizioni consentono di iniziarlo. Nel laboratorio la scelta è una regola esplicita, senza VLA attivo.</p><a href="#saluto-5">Prova la sequenza →</a></div>`
}
const cases=['A · Fermo','B · Saluto','C · Cammino e saluto','D · Saluto con maschera','E · Cammino e saluto con maschera']
const joints=['Spalla · flessione','Spalla · apertura','Spalla · rotazione','Gomito','Polso']
const fmt=(n,d=2)=>n.toFixed(d).replace('.',',')
const option=(s,i)=>'<option value="'+i+'">'+s+'</option>'
const ref=(k)=>({run:runs[k],label:k})
function panelOne(root,ctx){
 root.innerHTML=`<h3>Un gesto, due reazioni</h3>
 <p class="wHint">In B la rete vede il movimento reale. In D riceve dieci zeri al posto degli scarti angolari e delle velocità del braccio destro. Il generatore, una funzione che calcola gli angoli del braccio nel tempo, impone lo stesso saluto. Quale robot riuscirà a sostenerlo?</p>
 <div class="wFields">${['Sinistra','Destra'].map((l,i)=>'<label>'+l+'<select class="pick">'+cases.map(option).join('')+'</select></label>').join('')}</div>
 <div class="wRow"><button data-pair="BD">Da fermo</button><button data-pair="CE">In cammino</button><button data-pair="AD">A contro D</button></div>
 <div class="wPlot"></div><details><summary>Perché guardare il ginocchio?</summary><p>Scegli «Da fermo» e premi «Braccio su». A 0,80 s la spalla destra riceve lo stesso bersaglio in B e D. Eppure l’azione senza unità per il ginocchio sinistro vale circa 1,70 in B e 0,20 in D. La rete usa tutte le osservazioni insieme. Cambiare ciò che vede del braccio può cambiare cosa chiede alle gambe.</p><p>Seleziona «Spalla DX · scarto visto». La linea di D resta a zero anche mentre il braccio sale. Passa all’angolo misurato e verifica che la spalla si sia mossa davvero. In basso trovi anche le forze di contatto dei piedi in newton.</p></details>
 <details><summary>Confronta con le tue prove DDS</summary>
 <p>Nel progetto stand_wave_mujoco la prima serie ha dato 0 cadute su 5 in A, D ed E e 5 su 5 in B e C. Il gesto parte dopo 5 s. In C ed E la richiesta è 0,30 m/s. Le ripetizioni quasi identiche non misurano la probabilità di caduta.</p>
 <p>Qui il tempo zero coincide con l’inizio previsto del saluto. Le tracce sono nuove simulazioni locali con lungo1 e passo fisico di 5 ms, senza DDS, filtri sui bersagli o watchdog. Il bacino sotto 40 cm è il nostro indicatore di caduta. I tempi possono differire dai tuoi log.</p>
 <p>DDS distribuisce i dati tra programmi. Nelle tue prove il controller riceve le misure sul topic rt/lowstate e pubblica LowCmd su rt/lowcmd. Qui lo scambio avviene in memoria.</p><p>La divergenza è compatibile con ingressi insoliti rispetto al training. Mascherare il braccio è una prova diagnostica. La rete perde informazioni sul movimento del braccio.</p></details>`
 const picks=[...root.querySelectorAll('.pick')]
 wavePlot(root.querySelector('.wPlot'),ctx)
 const hint=root.querySelector('.wHint'),initial=hint.textContent
 const change=()=>{
  const keys=picks.map(s=>'ABCDE'[s.selectedIndex])
  hint.textContent=keys.join('')==='BD'?initial:keys[0]===keys[1]?'Due copie della stessa prova. Scegli un’altra lettera per cambiare una condizione.':keys.join('')==='CE'?'Entrambi ricevono una richiesta di 0,30 m/s. In E la rete vede zero per scarti e velocità del braccio destro. Osserva il bacino dopo due secondi.':keys.join('')==='AD'?'A resta fermo. D saluta e maschera il braccio. Confronta gli appoggi. Qui cambiano due condizioni insieme.':'A resta fermo. B e D salutano da fermi, C ed E in cammino. D ed E azzerano dieci ingressi del braccio destro.'
  ctx.compare(...keys.map(ref))
 }
 picks.forEach(s=>s.onchange=change)
 for(const b of root.querySelectorAll('[data-pair]'))b.onclick=()=>{
  picks.forEach((s,i)=>s.selectedIndex='ABCDE'.indexOf(b.dataset.pair[i]));change()
 }
 root.querySelector('[data-pair]').click()
}
function architecture(root,ctx){
 root.innerHTML=`<h3>Colora i giunti in base a chi decide</h3><select aria-label="Architettura">
 <option value="full">A · Solo lungo1</option><option value="replace">B · Sostituisci 5 bersagli</option><option value="mask">D · Maschera 10 ingressi</option><option value="hybrid">Progetto · 73 → 14</option></select>
 <p><b class="cyan">● Policy</b>　<b class="orange">● Generatore</b></p>
 <div class="archNumbers"></div>
 <details><summary>Da dove arrivano i numeri?</summary><p>In mjlab la dimensione dipende dai termini attivi. Se joint_pos passa da 24 a 14 uscite e arm_traj ne richiede zero, anche la memoria passa da 24 a 14. Il file ONNX di lungo1 richiede sempre 83 numeri. Il progetto a 73 richiede un altro addestramento.</p><p>Gli 11 valori iniziali sono 3 velocità angolari, 3 componenti della gravità proiettata, 3 comandi e 2 segnali di fase. Seguono 24 scarti angolari e 24 velocità dei giunti. La memoria dell’azione aggiunge 24 oppure 14 numeri.</p>
 <p>Per ciascun indice i del braccio, BuildObs può azzerare le posizioni 11+i e 35+i, contando da zero. Si modifica la copia destinata alla policy. I sensori e il PD continuano a usare lo stato fisico.</p></details>`
 const select=root.querySelector('select')
 select.onchange=()=>{
  const mode=select.value,plan=mode==='hybrid',full=mode==='full'
  root.querySelector('.archNumbers').innerHTML=`<small>${plan?'PROGETTO · NON ADDESTRATO':'LUNGO1 · REPLAY'}</small>
  <p>11 + 24 + 24 + ${plan?14:24} = <b>${plan?73:83} ingressi</b></p>
  <div class="wFlow">Misure → ONNX → ${plan?14:24} azioni</div>
  <p>${plan?'12 gambe + 2 busto. Il generatore decide per entrambe le braccia. La rete continua a osservarle. La posa in 3D è un riferimento statico.':full?'La rete controlla tutti i 24 giunti. Nessun saluto.':(mode==='mask'?'Dieci valori sono azzerati. La dimensione rimane 83. ':'La rete vede il braccio. ')+'Il controller conserva 19 bersagli e sostituisce i 5 del braccio destro durante il gesto.'}</p>
  <div class="wFlow">${plan?'14 + 10':full?'24 + 0':'19 + 5'} → 24 bersagli → PD</div>`
  ctx.mode=mode;ctx.compare(ref(full?'A':mode==='replace'?'B':'D'));ctx.seek(65)
 }
 select.onchange()
}

function robustness(root,ctx){
 const params=[['cmd','Ritardo comando · ms',0,120,20,0],['state','Ritardo stato · ms',0,120,20,0],['load','Carico al polso · kg',0,2,.25,0],['mass','Massa corpo ×',.9,1.2,.05,1],['kp','kp ×',.7,1.15,.05,1],['kd','kd ×',.7,1.15,.05,1],['friction','Attrito μ',.2,1.5,.1,1]]
 const config={D:{},delay:{cmd:40},load:{load:1},gain:{kp:.85,kd:.85},mix:{cmd:40,load:1,kp:.85,kd:.85}}
 const labels=['Riferimento','Comando +40 ms','Polso +1 kg','kp e kd ×0,85','Insieme']
 root.innerHTML=`<h3>Tre prove superate. E insieme?</h3><p>D saluta nascondendo il braccio alla rete. Confronta D con una variazione alla volta. Poi combinane tre. Guarda l’inclinazione massima e il primo istante col bacino sotto 40 cm.</p>
 <div class="wRow">${Object.keys(config).map((k,i)=>'<button data-preset="'+k+'">'+labels[i]+'</button>').join('')}</div>
 <details><summary>Imposta una nuova simulazione MuJoCo</summary>
 <form><label>Prova<select name="case">${cases.map((s,i)=>option(s,'ABCDE'[i])).join('')}</select></label>
 ${params.map(([name,label,min,max,step,v])=>`<label>${label} <output></output><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`).join('')}
 <button class="primary">Simula nuova prova</button><p role="status"></p></form>
 <p>Richiede il server Python aggiornato. I ritardi sono multipli di 20 ms. Un comando in ritardo di 40 ms applica il bersaglio di due decisioni fa. La prima misura e il primo bersaglio riempiono le code all’avvio. La coda dello stato agisce sulle misure per la rete, il PD usa sempre quelle correnti. Il carico è puntiforme al centro di massa del polso.</p></details>
 <div class="wTable"></div><details><summary>Come leggere il margine</summary><p>Il PD usa kp per correggere l’errore di posizione e kd per frenare il movimento. Moltiplicare entrambi per 0,85 riduce del 15% la coppia richiesta a parità di stato e bersaglio.</p><p>Picco in gradi, caduta in secondi rispetto al gesto, saturazione come percentuale dei passi fisici con almeno un comando oltre il limite. Confronta il picco prima della caduta sulla traccia. Dopo il ribaltamento il picco descrive soprattutto la caduta stessa.</p><p>Nelle tue prove con DDS, la combinazione ha fatto cadere D in 4 prove su 4, mentre A è rimasto in piedi. Questi risultati dipendono dal modello e dal gesto. I cursori modificano la valutazione a pesi fissi. La domain randomization cambia le condizioni durante il training.</p></details>`
 const form=root.querySelector('form'),status=form.querySelector('p')
 const entries=Object.keys(config).map((k,i)=>[labels[i],runs[k]])
 function table(){
  root.querySelector('.wTable').innerHTML='<table><thead><tr><th>Prova</th><th>Picco</th><th>Caduta</th><th>Sat.</th></tr></thead><tbody>'+entries.map(([l,r])=>`<tr><td>${l}</td><td>${fmt(r.peak,1)}°</td><td>${r.fall==null?'—':fmt(r.fall)+' s'}</td><td>${fmt(r.sat,1)}%</td></tr>`).join('')+'</tbody></table>'
 }
 function values(){
  for(const input of form.querySelectorAll('input'))input.previousElementSibling.value=input.value.replace('.',',')
 }
 form.oninput=()=>{values();status.textContent='Parametri modificati. Il replay resta quello precedente.'}
 for(const [i,b] of [...root.querySelectorAll('[data-preset]')].entries())b.onclick=()=>{
  const k=b.dataset.preset
  form.elements.namedItem('case').value='D'
  for(const [name,,,,,v] of params)form.elements.namedItem(name).value=config[k][name]??v
  values();status.textContent=''
  ctx.compare(ref('D'),{label:labels[i],run:runs[k]})
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(form))
  const label=data.case+' · '+data.cmd+'/'+data.state+' ms · '+data.load+' kg · ×'+[data.mass,data.kp,data.kd,data.friction].join('/')
  data.cmd/=20;data.state/=20
  for(const c of root.querySelectorAll('button,input,select'))c.disabled=true
  status.textContent='Calcolo 11 secondi in MuJoCo…'
  try{
   if(location.protocol==='file:')throw Error('Apri Avvia-Kinetica.cmd e torna qui dal server locale.')
   const res=await fetch('http://127.0.0.1:8765/api/wave',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctx.signal})
   if(!res.ok)throw Error(res.status===409?'Simulatore occupato, riprova.':'Riavvia il server aggiornato con Avvia-Kinetica.cmd.')
   const run=await res.json()
   if(ctx.signal.aborted)return
   entries.push([label,run]);table()
   ctx.compare(ref(data.case),{label:'Test '+data.case,run})
   status.textContent='Confronto con '+data.case+' standard. '+label+' (massa, kp, kd, attrito).'
  }catch(err){status.textContent=err.message}finally{for(const c of root.querySelectorAll('button,input,select'))c.disabled=false}
 }
 table();root.querySelector('[data-preset="mix"]').click()
}

export const links={0:5,3:1,4:2,5:4,6:2,8:6,13:3,15:1,19:1,14:4,12:5,23:4,24:1}
export function study(host,page,ready){
 const cancel=new AbortController()
 const $=s=>host.querySelector(s)
 host.innerHTML=`<div class="wTop"><a href="#modulo-24">← Corso · 6.5</a><select aria-label="Pagina del caso di studio">${titles.map(option).join('')}</select></div>
 <small>R1 / CASO DI STUDIO　0${page} / 06</small><h2>${titles[page-1]}</h2>
 <div class="wGrid"><section><div class="wStage"><div class="wLabels"></div></div>
 <div class="wRead"></div>
 <div class="wPlayer"><button class="primary">Avvia</button><input type="range" aria-label="Tempo dal saluto" min="0" max="325" value="25"><output></output><button aria-label="Avanza di 20 ms">+20 ms</button></div>
 <div class="wExtra"><div class="wRow"><button data-time="25">Inizio</button><button data-time="65">Braccio su</button><button data-time="105">+1,60 s</button><button data-time="255">Fine gesto</button></div>
 <details class="wInspect"><summary>Segui il segnale di un giunto</summary>
 <select aria-label="Giunto destro">${joints.map(option).join('')}</select><div class="wSignals"></div>
 <p>Angoli in rad, velocità in rad/s. La rete propone un’azione senza unità. Il controller la converte in un angolo e può sostituirlo. last_action conserva l’uscita ONNX del ciclo prima, anche quando il generatore ha preso il controllo.</p></details>
 <label><input type="checkbox" checked> Verde · baricentro e proiezione　Arancio · giunto</label></div>
 <button class="resetCamera">Ripristina vista</button> <small class="wOrigin"></small>
 </section><section class="wLesson"></section></div>
 <div class="wBottom"><a href="${source}docs/guida.md" target="_blank" rel="noopener">Guida dell’esperimento ↗</a><a href="${page===6?'#modulo-24-3':'#saluto-'+(page+1)}">${page===6?'Verifica 6.5':titles[page]} →</a></div>`
 const menu=$('.wTop select');menu.selectedIndex=page-1
 menu.onchange=()=>location.hash='saluto-'+(menu.selectedIndex+1)
 const seek=$('.wPlayer input'),play=$('.wPlayer button'),step=$('.wPlayer button:last-child'),joint=$('.wInspect select'),marks=$('.wExtra input')
 let current=[],k=25,view,request=0,stamp,end=325,period=20
 const ctx={signal:cancel.signal,mode:'',compare(...items){
  current=items
  $('.wLabels').innerHTML=items.map(it=>'<b>'+it.label+'</b>').join('')
  $('.wStage').classList.toggle('dual',items.length===2)
  $('.wPlayer').hidden=$('.wExtra').hidden=ctx.mode==='hybrid'||page===5
  $('.wOrigin').textContent=ctx.mode==='hybrid'?'Schema · posa fissa':'MuJoCo · replay 50 Hz'
  stop();draw()
 },seek(n){k=n;stop();draw()}}
 function draw(){
  if(!current.length)return
  const j=joint.selectedIndex
  const views=current.map(({run})=>({run,f:run.frames[ctx.mode==='hybrid'?25:k]}))
  view?.draw(views,views[0].run.arm[j],marks.checked,ctx.mode && ctx.mode!=='hybrid' && (k<25||k>255)?'full':ctx.mode)
  seek.value=k;$('.wPlayer output').textContent=fmt((k-25)/50)+' s'
  $('.wRead').innerHTML=ctx.mode==='hybrid'?'Azzurro · 14 uscite　Arancio · 10 riferimenti esterni':views.map(({f,run})=>`<div><b>${fmt(f[31],1)}°</b> · bacino ${fmt(f[2])} m<br>↓ SX ${Math.round(f[32])} N · DX ${Math.round(f[33])} N<br>${run.fall!==null&&(k-25)/50>=run.fall?'Prima caduta a '+fmt(run.fall)+' s':'Velocità X '+fmt(f[86])+' m/s'}</div>`).join('')
  if($('.wInspect').open){
   const rows=[['Scarto visto',52+j],['Velocità vista',57+j],['last_action',62+j],['Azione ONNX',67+j],['Proposta (rad)',37+j],['Bersaglio inviato',42+j],['Applicato PD',47+j],['Misurato',7+views[0].run.arm[j]],['Azione ginocchio SX',75]]
   $('.wSignals').innerHTML='<table>'+rows.map(([name,id])=>'<tr><th>'+name+'</th>'+views.map(({f})=>'<td>'+fmt(f[id],4)+'</td>').join('')+'</tr>').join('')+'</table>'
  }
  ctx.frame?.(views,k)
 }
 function stop(){cancelAnimationFrame(request);request=0;end=325;period=20;play.textContent=k===325?'Ripeti':'Avvia'}
 function tick(now){
  if(cancel.signal.aborted)return
  const next=Math.min(end,Math.floor((now-stamp)/period))
  if(next!==k){k=next;draw()}
  if(k===end)return stop()
  request=requestAnimationFrame(tick)
 }
 play.onclick=()=>{if(request)return stop();if(k===325)k=0;stamp=performance.now()-k*20;play.textContent='Pausa';request=requestAnimationFrame(tick)}
 seek.oninput=()=>ctx.seek(+seek.value);step.onclick=()=>ctx.seek(Math.min(k+1,325))
 for(const b of host.querySelectorAll('[data-time]'))b.onclick=()=>ctx.seek(+b.dataset.time)
 joint.onchange=marks.onchange=$('.wInspect').ontoggle=draw
 $('.resetCamera').onclick=()=>view?.reset()
 ctx.play=()=>play.click()
 ctx.pause=stop
 ctx.animateBatch=(start,finish)=>{
  ctx.seek(start);end=finish;period=160
  stamp=performance.now()-k*period
  play.textContent='Pausa'
  request=requestAnimationFrame(tick)
 }
 if(page===2)marks.parentElement.hidden=true
 if(page===5)marks.checked=false
 const dispose=[panelOne,architecture,training,robustness,orchestra,rewards][page-1]($('.wLesson'),ctx,runs)
 ready.then(model=>{
  if(cancel.signal.aborted)return
  if(!model){$('.wOrigin').textContent='3D non disponibile. Verifica WebGL.';return}
  view=waveView($('.wStage'),model);draw()
 })
 return ()=>{stop();cancel.abort();dispose?.();view?.close();host.replaceChildren()}
}
