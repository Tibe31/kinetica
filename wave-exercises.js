const fmt=(x,n=2)=>x.toFixed(n).replace('.',',')
const replay=(runs,label)=>({label,run:runs[label]})

export function training(root,ctx,runs){
 const steps=[
  ['Prepara il mondo','train.py avvia gli ambienti. La configurazione del task descrive robot, regole e obiettivi. In mjlab il manager dei comandi chiede di stare fermi. Quello degli eventi può variare il carico al polso tra episodi.'],
  ['Osserva','Il manager delle osservazioni riunisce le misure e la memoria. Nel progetto 73 → 14, la rete vede anche la spalla che sale. Nel replay D accanto, lungo1 riceve invece zero per il suo scarto.'],
  ['Scegli e stima','Durante il training l’actor produce i parametri di una distribuzione da cui si estrae un’azione. Il critic stima quanto premio futuro aspettarsi. Serve a capire se la prova è andata meglio del previsto.'],
  ['Muovi il corpo','Il manager delle azioni smista 14 uscite a joint_pos. Il termine arm_traj consuma zero uscite e genera 10 riferimenti. Il PD trasforma gli errori in coppie. La fisica avanza di quattro passi da 5 ms.'],
  ['Valuta e registra','Il manager dei premi valuta il nuovo stato. Quello delle terminazioni controlla se la prova finisce. Si salva la transizione, inclusi premio e fine episodio. Dopo una caduta quella copia può ricominciare.'],
  ['Raccogli il lotto','Ripeti la scelta per 24 decisioni in ogni ambiente. Le copie condividono la policy, ma incontrano condizioni diverse. Il lotto raccoglie esperienze da tutte le copie.'],
  ['Aggiorna con PPO','L’algoritmo rilegge il lotto in gruppi più piccoli. Aumenta la probabilità delle azioni migliori delle attese e addestra il critic a stimare meglio i ritorni. Poi ricomincia con i nuovi pesi. Per il controller si esporta l’actor in ONNX.']
 ]
 root.innerHTML=`<h3>Come si addestra una rete a compensare il gesto?</h3>
 <p>Segui una copia, poi allarga lo sguardo al lotto. Lo schema illustra il progetto mjlab. Il 3D mostra un intervallo di 24 decisioni della prova D già registrata con lungo1. La sequenza parte a 0,32 s e termina a 0,80 s. Il player permette di esplorare anche il resto del gesto.</p>
 <label>Ambienti paralleli<select><option>1</option><option>128</option><option selected>2048</option></select></label>
 <div class="wCopies"></div><div class="wFlow"></div>
 <div class="wRow"><button>Indietro</button><button>Passo avanti</button><button>Animazione</button></div>
 <div class="wStep" aria-live="polite"></div>
 <details><summary>Un aggiornamento PPO con numeri semplici</summary>
 <p>Immagina due scelte discrete per il ginocchio. Alla fine di un episodio il critic prevedeva 2 punti. Ne ottieni 3. In questo ultimo passo il vantaggio vale 3 − 2 = +1. La scelta fatta aveva probabilità 0,50.</p>
 <label>Nuova probabilità<input type="range" min="10" max="90" value="65"></label><output></output>
 <p>Con soglia 0,20 e vantaggio positivo, oltre 1,20 il termine tagliato smette di premiare ulteriori aumenti. Altri campioni possono ancora cambiare i pesi. Su R1 le azioni sono continue e si confrontano densità di probabilità.</p>
 <p>Con più passi, GAE combina gli errori tra il premio più il valore futuro scontato e la stima corrente. Così un cedimento successivo può influire anche sulle decisioni precedenti.</p>
 <a href="#modulo-22-1">Confronta i pesi addestrati sul gomito →</a></details>`
 const select=root.querySelector('select'),[prev,next,auto]=root.querySelectorAll('button')
 const slider=root.querySelector('input')
 slider.oninput=()=>{
  const p=+slider.value/100,r=p/.5
  root.querySelector('output').textContent='Rapporto '+fmt(p)+' / 0,50 = '+fmt(r)+' · contributo PPO = min('+fmt(r)+', 1,20) × 1 = '+fmt(Math.min(r,1.2))
 }
 slider.oninput()
 let i=0,timer
 ctx.compare(replay(runs,'D'))
 function update(){
  const count=+select.value
  root.querySelector('.wCopies').innerHTML=Array.from({length:Math.min(count,128)},()=>'<i></i>').join('')
  root.querySelector('.wFlow').textContent=(count===2048?'Un punto = 16 copie. ':'Un punto = 1 copia. ')+count+' × 24 = '+(count*24).toLocaleString('it-IT')+' transizioni'
  root.querySelector('.wStep').innerHTML='<b>0'+(i+1)+' / 07 · '+steps[i][0]+'</b><p>'+steps[i][1]+'</p>'
  if(i===5)ctx.animateBatch(41,65)
  else ctx.seek(41+[0,0,0,1,1,24,24][i])
  prev.disabled=i===0;next.textContent=i===6?'Nuovo lotto':'Passo avanti'
 }
 function stop(){clearInterval(timer);timer=null;auto.textContent='Animazione';ctx.pause()}
 prev.onclick=()=>{stop();i--;update()}
 next.onclick=()=>{stop();i=(i+1)%7;update()}
 auto.onclick=()=>{
  if(timer)return stop()
  if(i===6){i=0;update()}
  auto.textContent='Pausa schema'
  timer=setInterval(()=>{i++;update();if(i===6)stop()},6500)
 }
 select.onchange=update;update()
 return stop
}

export function orchestra(root,ctx,runs){
 root.innerHTML=`<h3>Una persona rimane davanti a R1. Quanti saluti?</h3>
 <p>Simula un fotogramma alla volta. Tre rilevamenti consecutivi con confidenza almeno 0,80 autorizzano un gesto. Una lettura incerta azzera il conteggio.</p>
 <div class="wRow"><button>Persona · 0,95</button><button>Incerto · 0,55</button><button>Scena vuota</button></div>
 <div class="wFlow" aria-live="polite"></div><p class="wExplain"></p>
 <button>Ricomincia</button>
 <details><summary>Chi decide, chi esegue?</summary><p>Il rilevatore stima la presenza. Una macchina a stati ricorda se ha già salutato. Durante il gesto il controller combina le decisioni della rete con il generatore del braccio. Invia un solo LowCmd per ciclo. Dopo il gesto aspetta una scena vuota prima di riarmarsi.</p>
 <p>Un modello VLA potrebbe interpretare «saluta chi entra» insieme all’immagine e proporre un’azione. Qui i pulsanti simulano il rilevatore, la regola è scritta a mano e il movimento è il replay di D. Le soglie illustrano la logica. Una singola mancata rilevazione può riarmarla per errore.</p></details>`
 const flow=root.querySelector('.wFlow'),msg=root.querySelector('.wExplain')
 const [yes,maybe,empty,reset]=root.querySelectorAll('button')
 let count,phase
 function show(){
  flow.textContent=['Attesa · '+count+' / 3','Saluto in corso','Già salutato'][phase]
  msg.textContent=['Invia tre fotogrammi «Persona». Prova anche a interrompere la sequenza con «Incerto».','Altre richieste vengono ignorate. Lascia terminare il saluto.','Invia un altro rilevamento. R1 aspetta che la scena si svuoti.'][phase]
 }
 function init(){count=phase=0;ctx.compare(replay(runs,'D'));ctx.seek(25);show()}
 yes.onclick=()=>{
  if(phase)return
  if(++count===3){phase=1;ctx.play()}
  show()
 }
 maybe.onclick=()=>{if(!phase){count=0;show()}}
 empty.onclick=()=>{if(phase!==1)init()}
 reset.onclick=init
 ctx.frame=(_,k)=>{if(phase===1&&k>=255){phase=2;show()}}
 init()
}

export function rewards(root,ctx,runs){
 const weights=['Gesto','Stabilità','Avanti a 0,30 m/s','Costo del movimento']
 const presets={'Saluta da fermo':[4,3,0,1],'Risparmia soltanto':[0,0,0,5],'Saluta in cammino':[4,3,5,0]}
 const scores=['A','B','D','E'].map(id=>{
  const frames=runs[id].frames.slice(25,256)
  const mean=fn=>frames.reduce((sum,f,i)=>sum+fn(f,i),0)/frames.length
  const arm=mean((f,i)=>Math.max(0,1-runs.D.arm.reduce((s,j,k)=>s+Math.abs(f[7+j]-runs.D.frames[25+i][42+k]),0)/5))
  return {id,terms:[arm,mean(f=>f[2]>=.4?Math.max(0,1-f[31]/45):0),mean(f=>Math.max(0,1-Math.abs(f[86]-.30)/.30)),mean(f=>f[87]/100)]}
 })
 root.innerHTML=`<h3>Quale comportamento premieresti?</h3>
 <p>Vuoi un saluto economico. Premi solo il risparmio e osserva chi vince. Poi aggiungi un premio per il gesto. Cambia la classifica di quattro replay, i pesi della rete restano fissi.</p>
 <div class="wRow">${Object.keys(presets).map(n=>'<button>'+n+'</button>').join('')}</div>
 ${weights.map(n=>'<label>'+n+' <output></output><input type="range" min="0" max="6" step="0.5"></label>').join('')}
 <div class="wTable"></div><p class="wExplain"></p>
 <details><summary>Come calcolo i punti?</summary><p>Su 231 fotogrammi da 0 a 4,60 s calcolo quattro medie. Il gesto vale 1 meno l’errore assoluto medio dei cinque angoli rispetto al gesto richiesto in D, diviso per 1 rad. La stabilità vale 1 meno l’inclinazione divisa per 45°, zero sotto 40 cm. Per la velocità sottraggo da 1 lo scarto assoluto da 0,30 diviso per 0,30. Taglio a zero i valori negativi.</p>
 <p>Sommo le medie moltiplicate per i pesi e sottraggo il costo pesato, la somma delle potenze meccaniche assolute |τ × dq| divisa per 100 W, mediata nel tempo. È una misura dello sforzo, non del consumo della batteria.</p><div class="wMath"></div></details>
 <details><summary>Cambia obiettivo e cerca la scorciatoia</summary>
 <select aria-label="Compito"><option>Postura</option><option>Cammino</option><option>Salto</option><option>Saluto</option><option>Piegamento sulle braccia</option></select><p></p></details>`
 const task=root.querySelector('select')
 task.onchange=()=>task.nextElementSibling.textContent=[
  'Premiare solo la quiete favorisce anche un robot sdraiato. Verifica altezza e orientamento.',
  'La velocità del bacino può premiare una caduta in avanti. Misura il mantenimento della velocità e la durata in piedi.',
  'Premiare solo l’altezza massima trascura l’atterraggio. Richiedi una fase in volo e un appoggio stabile dopo il contatto.',
  'Premiare solo la mano alta favorisce un braccio immobile. Confronta la traiettoria con le oscillazioni richieste.',
  'Premiare solo la discesa del petto favorisce il collasso. Conta una ripetizione dopo discesa e risalita con appoggi corretti.'
 ][task.selectedIndex]
 task.onchange()
 const sliders=[...root.querySelectorAll('input')]
 function update(){
  const w=sliders.map(s=>{s.previousElementSibling.value=fmt(+s.value,1);return +s.value})
  for(const s of scores)s.total=s.terms.reduce((v,t,i)=>v+t*w[i]*(i===3?-1:1),0)
  scores.sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id))
  const best=scores[0]
  root.querySelector('.wTable').innerHTML='<table><tr><th>Prova</th><th>Gesto</th><th>Stab.</th><th>Vel.</th><th>Costo</th><th>Punti</th></tr>'+scores.map(s=>'<tr><th>'+s.id+'</th>'+[...s.terms,s.total].map(n=>'<td>'+fmt(n)+'</td>').join('')+'</tr>').join('')+'</table>'
  root.querySelector('.wMath').textContent=best.id+' · '+best.terms.map((v,i)=>(i===3?' − ':i?' + ':'')+fmt(v)+' × '+fmt(w[i],1)).join('')+' ≈ '+fmt(best.total)
  root.querySelector('.wExplain').textContent=best.total===scores[1].total?'Parità. Quale requisito manca?':best.id==='A'?'Vince A senza salutare. Ottiene il punteggio migliore eludendo il compito.':'Vince '+best.id+'. Confronta in 3D le prime due prove.'
  ctx.compare(...scores.slice(0,2).map(s=>replay(runs,s.id)))
 }
 sliders.forEach(s=>s.oninput=update)
 root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{sliders.forEach((s,j)=>s.value=Object.values(presets)[i][j]);update()})
 root.querySelector('button').click()
}
