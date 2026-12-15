import {examples,initial,forward,update,episodes,windowAt,chunksAt,denoise} from './practice-models.js'
import {reading} from './knowledge.js'
import './practice.css'

const fmt=(x,n=2)=>Number(x).toFixed(n).replace('.',',')
const seq=a=>a.map(v=>fmt(v,1)+'°').join(' · ')
const options=labels=>labels.map((s,i)=>`<option value="${i}">${s}</option>`).join('')
const slider=(name,label,min,max,value)=>`<label>${label} <b data-value="${name}">${value}</b><input type="range" name="${name}" min="${min}" max="${max}" value="${value}"></label>`
const fold=(label,content)=>`<details><summary>${label}</summary>${content}</details>`
const chart=(rows,labels)=>{
 const all=rows.flat(),lo=Math.min(...all)-3,hi=Math.max(...all)+3
 const x=i=>36+i*302/Math.max(1,rows[0].length-1),y=v=>103-88*(v-lo)/(hi-lo)
 return `<svg viewBox="0 0 360 128" role="img" aria-label="${rows.map((r,j)=>labels[j]+' '+seq(r)).join('. ')}">
 ${[hi,(hi+lo)/2,lo].map(v=>`<text x="1" y="${y(v)+4}">${Math.round(v)}°</text><path d="M34 ${y(v)}H350" stroke="#30414b"/>`).join('')}
 ${rows.map((r,j)=>`<g color="${j?'#bdff50':'#58dcff'}"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${r.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${r.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="currentColor"/>`).join('')}</g>`).join('')}
 ${rows[0].map((_,i)=>`<text text-anchor="middle" x="${x(i)}" y="122">${i}</text>`).join('')}</svg>
 <div class="keys"><span>${labels[0]}</span><b>${labels[1]}</b></div>`
}

function network(el){
 el.innerHTML=`<p>Il gomito è a 30° e deve raggiungere 90°. Quanto conviene spostare il prossimo bersaglio? Un maestro di esempio dimezza la distanza rimasta e frena se il braccio è già in movimento. La rete deve imparare questa regola dagli esempi. H1 e H2 sono due neuroni che combinano gli ingressi. I numeri nel disegno sono espressi in unità di 60°.</p>
 <label>Situazione da osservare<select name="sample">${options(examples.map(([q,g,v])=>q+'° → '+g+'° · ultimo spostamento '+v+'°'))}</select></label>
 <div class="draw"></div>
 <div class="choices"><button class="primary" data-n="1">Aggiorna i pesi</button><button class="outline" data-n="20">20 passi</button><button data-n="0">Riparti dai pesi iniziali</button></div>
 <p class="practiceHint">Inizialmente la rete può perfino muoversi nella direzione sbagliata. Premi 20 passi più volte e osserva la loss, il numero che riassume gli errori sui sei esempi. Più scende, più le risposte si avvicinano a quelle del maestro.</p>
 ${fold('Segui un peso prima e dopo il calcolo',`<label>Peso da ispezionare<select name="weight">${options(['H1 → uscita','H2 → uscita','Errore → H1','Moto → H1'])}</select></label><div class="math"></div>`)}
 ${fold('Come impara la rete e cosa cambia in MuJoCo?',`<p>Dividiamo gli angoli per 60° per lavorare con numeri piccoli. Il primo ingresso è la distanza dal bersaglio, il secondo è lo spostamento nell’ultimo intervallo. Il maestro sceglie metà del primo meno un quarto del secondo. Nel primo caso chiede quindi una correzione di +30°, per arrivare a 60°.</p>
 <p>Ogni neurone nascosto moltiplica gli ingressi per i propri pesi, somma una costante (bias) e applica tanh, che mantiene la risposta tra −1 e 1. L’uscita combina le due risposte e un altro bias. Moltiplichiamo il risultato per 60° per leggerlo sul gomito.</p>
 <p>Per ciascuno dei sei casi calcoliamo metà del quadrato dello scarto normalizzato. La media è la loss. La retropropagazione misura quanto cambierebbe la loss variando ciascun peso. Aggiorniamo tutti e nove i parametri insieme. Valutare gli stessi sei casi misura l’adattamento agli esempi. Per valutare la generalizzazione servirebbero dati nuovi.</p>
 <p>Questa rete didattica gira nel browser. Nella tappa 5 lo studente mantiene fissi i 128 valori estratti dal maestro per ciascuna osservazione e impara soltanto l’ultimo strato con una regressione. Qui cambiano anche gli strati interni.</p>`)}`
 let w=initial(),count=0,previous
 const get=s=>el.querySelector(s)
 function draw(){
  const [q,g,v]=examples[+get('[name=sample]').value]
  const {h,y,target,x}=forward(w,[q,g,v])
  const loss=examples.reduce((a,r)=>a+forward(w,r).loss,0)/examples.length
  const nodes=[[52,39,'Scarto',x[0]],[52,123,'Moto',x[1]],[201,39,'H1',h[0]],[201,123,'H2',h[1]],[350,81,'Uscita',y]]
  const [j,k]=[[2,0],[2,1],[0,0],[0,1]][+get('[name=weight]').value]
  const links=[[0,2,0,0],[1,2,0,1],[0,3,1,0],[1,3,1,1],[2,4,2,0],[3,4,2,1]]
  get('.draw').innerHTML=`<svg viewBox="0 0 402 162" role="img" aria-label="Due ingressi, due neuroni nascosti e una correzione">
  ${links.map(([a,b,r,c])=>`<path d="M${nodes[a][0]+39} ${nodes[a][1]} L${nodes[b][0]-39} ${nodes[b][1]}" stroke="${r===j&&c===k?'#bdff50':w[r][c]<0?'#ffab62':'#58dcff'}" stroke-width="${1+4*Math.abs(w[r][c])}" class="signal"/>`).join('')}
  ${nodes.map(([cx,cy,label,value])=>`<g transform="translate(${cx} ${cy})"><rect x="-39" y="-25" width="78" height="50" rx="12" stroke="#38505a" fill="#121e24"/><text text-anchor="middle" y="-5">${label}</text><text text-anchor="middle" y="14">${fmt(value,3)}</text></g>`).join('')}</svg>
  <div class="keys"><span>Peso positivo</span><em>Negativo</em><b>In esame</b></div>
  <output aria-live="polite">Passo ${count} · loss ${fmt(loss,6)}<br>Correzione del maestro ${fmt(target*60)}°<br>Correzione della rete ${fmt(y*60)}°<br>Nuovo bersaglio ${fmt(q+y*60)}°</output>`
  const next=update(w,examples,.2)
  get('.math').innerHTML=`<p>${j===2?'L’uscita somma i contributi di H1 e H2 e il bias.':'H1 somma i contributi degli ingressi e il bias prima di applicare tanh.'} Il collegamento verde contribuisce così alla somma.</p>
  <output>${fmt(j===2?h[k]:x[k],4)} × ${fmt(w[j][k],4)} = ${fmt((j===2?h[k]:x[k])*w[j][k],4)}</output>
  <p>Il gradiente medio indica la pendenza della loss rispetto al peso. Con un passo di 0,2 ci muoviamo in direzione opposta. I valori sono arrotondati.</p>
  <output>${previous?'Prima dell’ultimo passo '+fmt(previous[j][k],5)+'<br>':''}Ora ${fmt(w[j][k],5)}<br>Prossimo peso = ${fmt(w[j][k],5)} − 0,2 × (${fmt((w[j][k]-next[j][k])/.2,5)}) = ${fmt(next[j][k],5)}</output>`
 }
 el.onchange=draw
 el.querySelectorAll('[data-n]').forEach(btn=>btn.onclick=()=>{
  const n=+btn.dataset.n
  if(!n){w=initial();previous=null;count=0}
  for(let i=0;i<n;i++){previous=w;w=update(w,examples,.2);count++}
  draw()
 })
 draw()
}

function architectures(el){
 el.innerHTML=`<p>Una persona mostra come piegare e distendere il gomito. Come può una policy ricavare i prossimi quattro comandi? Parti dai dati, poi confronta due modi di produrre una sequenza.</p>
 <label>Dimostrazione<select name="episode">${options(['Da 30° a 90°','Da 90° a 30°'])}</select></label>
 ${slider('frame','Fotogramma di partenza',0,6,2)}
 <label>Esperimento<select name="method">${options(['1 · LeRobot — leggere i dati','2 · ACT — combinare previsioni','3 · Diffusion Policy — togliere rumore'])}</select></label>
 <div class="explain"></div>
 <div class="control"></div>
 <div class="draw"></div>
 <p class="practiceHint">Dati sintetici a 10 Hz. Le azioni qui sono angoli desiderati. Le due policy sono esempi matematici illustrativi. Nessuna rete ACT o Diffusion addestrata viene caricata.</p>
 ${reading([18,16,17])}`
 const get=s=>el.querySelector(s)
 const value=name=>+get('[name='+name+']').value
 const explain=get('.explain'),control=get('.control')
 function select(){
  const m=value('method')
  explain.innerHTML=[
   '<p>LeRobot è una libreria che include un formato per registrare dimostrazioni. A ogni istante associamo l’angolo osservato e il comando impartito. Spostati al fotogramma 5. Perché rimangono soltanto due azioni?</p>',
   '<p>ACT prevede più azioni in una volta sola. Una sequenza si chiama chunk. Se ricalcoli a ogni istante, puoi avere più previsioni per lo stesso momento. Prova al fotogramma 2 e cambia la lunghezza del chunk. Guarda quali numeri entrano nella media.</p>',
   '<p>Immagina due modi di raggiungere lo stesso bersaglio, uno più rapido e uno più graduale. Parti da numeri casuali e riduci progressivamente il rumore. Cambia il seme, cioè il numero che sceglie il rumore iniziale, e confronta le traiettorie finali.</p>'
  ][m]
  control.innerHTML=['',slider('size','Azioni per chunk',1,4,4),slider('seed','Seme',1,20,1)+slider('step','Passi di pulizia su 12',0,12,0)+'<button class="outline">Avanza di un passo</button>'][m]
  if(m===2)control.querySelector('button').onclick=()=>{get('[name=step]').stepUp();draw()}
  draw()
 }
 function draw(){
  const t=value('frame'),e=value('episode'),m=value('method'),row=episodes[e][t]
  el.querySelectorAll('[data-value]').forEach(b=>b.textContent=value(b.dataset.value))
  const ref=windowAt(e,t,4)
  let html=`<output>t = ${fmt(row.timestamp,1)} s · gomito ${row['observation.state'][0]}° · comando ${row.action[0]}°</output>`
  if(!m){
   html+=chart([episodes[e].map(r=>r['observation.state'][0]),episodes[e].map(r=>r.action[0])],['Angolo misurato','Comando'])
   html+=`<p>Dal fotogramma ${t} raccogli ${ref.length} azioni su 4.</p><output>${seq(ref)}</output><p>${ref.length<4?'L’episodio finisce qui. Prendere i valori dal successivo mescolerebbe prove diverse. Qui tagliamo la finestra. Per addestrare con lunghezza fissa puoi completarla e segnalare quali posizioni ignorare.':'Sposta il cursore. La finestra scorre di un comando ogni 0,1 secondi.'}</p><pre>${JSON.stringify(row,null,2)}</pre><p>episode_index identifica la prova, frame_index la riga. In questo esempio ideale il comando diventa la misura successiva. Nella realtà i motori possono accumulare ritardo.</p>`
  }else if(m===1){
   const chunks=chunksAt(e,t,value('size')),avg=chunks.reduce((s,c)=>s+c.now,0)/chunks.length
   html+=`<p>Ogni riga è una previsione fatta al fotogramma indicato. In verde trovi sempre il comando per il fotogramma ${t}.</p>
    <div class="chunks">${chunks.slice().reverse().map(c=>`<div>Da ${c.start} · ${c.values.map((v,i)=>c.start+i===t?'<b>['+v+'°]</b>':v+'°').join(' ')}</div>`).join('')}</div>
    <output>(${chunks.map(c=>c.now).join(' + ')}) / ${chunks.length} = ${fmt(avg)}°</output>
    <p>${chunks.length===1?'Hai un solo voto. Scegli una lunghezza maggiore di uno e un fotogramma successivo al primo per vedere la sovrapposizione.':'Qui tutti i voti hanno lo stesso peso. L’aggregazione temporale può anche pesare diversamente le previsioni in base alla loro età.'} Per rendere visibili i disaccordi aggiungiamo piccoli scarti ai comandi registrati. Nella rete vera il Transformer ricava le sequenze dalle osservazioni.</p>`
  }else{
   const step=value('step'),path=denoise(e,t,value('seed'))
   control.querySelector('button').disabled=step===12
   html+=chart([ref,path[step]],['Esempio registrato','Proposta · passo '+step])
   html+=`<p>Ogni punto è un comando futuro, a partire da quello attuale. I passi di pulizia sono calcoli sulla stessa sequenza. Il tempo del robot resta fermo.</p><output>${seq(path[step])}</output>
    <p>${step===12?'Confronta il risultato con un altro seme. Le due varianti condividono l’ultimo bersaglio nelle finestre complete.':'Le proposte intermedie possono superare i limiti del giunto. Restano nel grafico.'}</p>
    ${fold('Da dove arriva la correzione?', '<p>Partiamo dalla sequenza registrata e costruiamo due alternative aggiungendo o sottraendo 3°, 6°, 4° e 0°. Centriamo gli angoli sulla misura attuale e dividiamo per 30°. A ogni passo confrontiamo la sequenza rumorosa con le due alternative attenuate e diamo più peso a quella più plausibile.</p><p>Il calcolo usa z = a × traiettoria + b × rumore. Da z sottraiamo il prodotto di a per la traiettoria stimata e dividiamo per b per stimare il rumore. Nel passo successivo aumentiamo a e riduciamo b seguendo un quarto di circonferenza. In una Diffusion Policy addestrata una rete apprende la stima dalle dimostrazioni, condizionata dalle osservazioni. Qui conosciamo già le alternative.</p>')}`
  }
  get('.draw').innerHTML=html
 }
 get('[name=method]').onchange=select
 el.oninput=e=>{if(e.target.name!=='method')draw()}
 select()
}

const cases=[
 {label:'Una misura rimane bloccata',why:'Il comando arriva, ma la misura conserva lo stesso istante di origine per tre campioni. Questo dimostra che la lettura è vecchia. Dal log non puoi dedurre se il motore fosse fermo.',pair:[0,1]},
 {label:'Il comando viene applicato in ritardo',why:'Le misure sono recenti. Il comando applicato ripete esattamente quello richiesto due intervalli prima. Questo localizza il ritardo dopo la decisione. Per distinguerne la causa occorrono altri tempi intermedi.',pair:[3,4]},
 {label:'La scala della correzione è sbagliata',why:'La misura è recente e il comando arriva subito. La correzione applicata è sempre metà di quella prevista rispetto alla posizione neutra di 30°. Verifica la conversione da azione ad angolo.',pair:[2,4]}
]
const signals=['Istante del replay','Istante della misura','Angolo richiesto ora','Richiesta di due cicli prima','Angolo applicato ora','Angolo misurato']
function diagnose(el){
 let index=0,passed=false
 const order=[1,0,2]
 function start(){
  const id=order[index],problem=cases[id]
  const commands=[30,34,42,50,54,46,36,32]
  let q=30
  const frames=commands.map((cmd,i)=>{
   const origin=id===0&&i>=3&&i<=5?2:i
   const old=commands[Math.max(0,i-2)]
   const applied=[cmd,old,30+(cmd-30)/2][id]
   const row=[20*i,20*origin,cmd,old,applied,q]
   q+=(applied-q)*.6
   return row
  })
  frames.forEach(f=>{f[5]=frames[f[1]/20][5]})
  el.innerHTML=`<small>CASO ${index+1} / 3 · REPLAY SINTETICO</small>
   <p>Il gomito sembra inseguire male il bersaglio. Il programma registra una riga ogni 20 ms. La posa neutra è 30°. In condizioni ideali, il comando applicato coincide con quello richiesto e il sensore aggiorna l’angolo a ogni riga. La massa del braccio può far ritardare il movimento.</p>
   ${chart([commands,frames.map(f=>f[5])],['Richiesta','Misura'])}
   ${slider('tick','Campione',0,7,4)}
   <p>Scorri i campioni e seleziona le due letture che sostengono la tua diagnosi. Puoi cambiare scelta prima di verificarla.</p>
   <fieldset><legend>Indizi</legend>${signals.map((s,i)=>`<label><input type="checkbox" value="${i}">${s}<b></b></label>`).join('')}</fieldset>
   <label>Che cosa sospetti?<select name="cause"><option value="">Scegli una diagnosi</option>${options(cases.map(c=>c.label))}</select></label>
   <button class="primary" data-check>Verifica la diagnosi</button><div role="status"></div>
   <button class="outline" hidden data-next>${index===2?'Ricomincia dai tre casi':'Caso successivo →'}</button>`
  const tick=el.querySelector('[name=tick]'),answer=el.querySelector('select'),out=el.querySelector('[role=status]')
  const boxes=[...el.querySelectorAll('fieldset input')]
  const next=el.querySelector('[data-next]')
  function draw(){
   const f=frames[+tick.value]
   el.querySelector('[data-value]').textContent=tick.value
   boxes.forEach((b,i)=>b.nextElementSibling.textContent=i<2?f[i]+' ms':fmt(f[i],1)+'°')
   if(!passed)out.textContent=''
  }
  el.oninput=draw
  el.querySelector('[data-check]').onclick=()=>{
   const f=frames[+tick.value]
   const has=i=>boxes[i].checked
   const pair=problem.pair.every(has)
   if(answer.value===''||boxes.filter(b=>b.checked).length!==2){out.textContent='Scegli due letture e una diagnosi.';return}
   if(+answer.value!==id){out.textContent='Riprova. Controlla prima se l’ora della misura avanza, poi se il comando applicato riproduce una richiesta passata o ne cambia l’ampiezza.';return}
   if(!pair||id===0&&f[0]===f[1]||id===1&&f[2]===f[4]||id===2&&f[2]===30){
    out.textContent=['Confronta i due orologi al campione 4.','Cerca il valore applicato ora tra le richieste precedenti al campione 4.','Confronta i due bersagli attuali al campione 4, sottraendo 30° da ciascuno.'][id];return
   }
   passed=true
   out.innerHTML=`<b>Diagnosi confermata al campione ${tick.value}.</b><p>${[f[0]+' − '+f[1]+' = '+(f[0]-f[1])+' ms di età.',f[4]+'° applicati ora, richiesti 40 ms prima. Ora servirebbero '+f[2]+'°.', '('+f[4]+' − 30) / ('+f[2]+' − 30) = 0,5.'][id]} ${problem.why}</p>`
   boxes.forEach(b=>b.disabled=true)
   answer.disabled=true
   el.querySelector('[data-check]').disabled=true
   next.hidden=false
  }
  next.onclick=()=>{index=(index+1)%3;passed=false;start();el.scrollIntoView({block:'start'})}
  draw()
 }
 start()
}

export const practices=[
 ['Dentro un neurone','Segui i pesi mentre una rete impara a correggere il gomito.',network],
 ['Dai dati alla sequenza','Esplora LeRobot, ACT e Diffusion Policy con lo stesso gesto.',architectures],
 ['Trova il guasto','Analizza tre replay e difendi la diagnosi con due misure.',diagnose]
]
export function mountPractice(parent,id){
 parent.classList.add('practice')
 practices[id][2](parent)
}
