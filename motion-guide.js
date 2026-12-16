import {moduleCode} from './mission.js'
import {jointLabel} from './flow-lesson.js'
import {simulate} from './simulator.js'
import {delayPanel} from './delay-panel.js'

const guides={
 0:[['Richiesta','Meta ammessa','Posa attuale'],'Perché la mano si ferma prima?',
 'Il file URDF descrive per ogni giunto l’asse di rotazione e gli angoli estremi. La simulazione limita la richiesta a quell’intervallo. Col gomito a 30° chiedi 90°. A metà del gesto leggi 60°. Poi cambia giunto. Il punto verde si sposta sul nuovo asse e tutte le parti a valle ruotano con lui. Qui osservi la geometria, senza calcolare forze o collisioni.'],
 1:[['Profondità','Rotazione richiesta','Testa ora'],'Come si passa dai pixel ai metri?',
 'Immagina di sovrapporre le immagini delle due camere allineate. Se il punto cade a +250 e +230 pixel dai rispettivi centri, lo scarto medio è +240 px e la differenza, detta disparità, è 20 px. Con una focale di 500 px e camere distanti 60 mm ottieni 1,50 m di profondità. Con 40 px ottieni 0,75 m. Per girare la testa a sinistra porta invece lo scarto sotto zero. La focale determina quanto pesa ogni pixel. La freccia indica solo la direzione orizzontale. La calibrazione è di esempio.'],
 2:[['X · avanti','Y · sinistra','Rotazione'],'Perché la distanza percorsa è diversa da X?',
 'Con 0,35 m/s in avanti, velocità laterale e rotazione a zero, in 4 s avanzi di 1,40 m lungo X. Imposta 0,45 rad/s. In 4 s il corpo ruota di 1,80 rad (103°). Percorri ancora 1,40 m ma lungo un arco. Una velocità laterale positiva sposta il corpo verso la sua sinistra. La linea mostra il percorso del bacino visto a terra. I passi sono illustrativi e non simulano l’equilibrio.'],
 5:[['Peso','Velocità','Percorso'],'Cosa cambia quando addestro questa policy?',
 'Una policy è la regola che sceglie l’azione. Qui velocità = peso × richiesta. Prima del replay partiamo da peso zero e proviamo due richieste, −1 e +1. A ogni aggiornamento correggiamo il peso per ridurre sia l’errore al quadrato sia la velocità al quadrato moltiplicata per λ. Con 100 aggiornamenti e passo 0,10 prova λ = 0 e poi 3. Il peso passa da circa 1 a 0,25 e in 4 s percorri 2 m oppure 0,50 m. Il passo regola quanto correggi il peso ogni volta. Con pochi aggiornamenti un passo piccolo può lasciare molto errore. Qui usiamo una formula a un solo peso, distinta dal training PPO del modulo '+moduleCode(22)+'.'],
 6:[['Destro ideale','Sinistro simulato','Differenza'],'Perché il sinistro non scatta alla stessa altezza?',
 'Il destro è il riferimento ideale. Il sinistro rappresenta una possibile risposta fisica. Un angolo negativo qui indica che la spalla ruota in avanti. Con 300 ms di ritardo fino a 0,30 s non accade nulla. Poi, ogni τ (tau), il motore recupera circa il 63% della distanza rimasta. Con τ = 450 ms, a 0,75 s manca ancora il 37%, a 1,20 s circa il 14%. È un modello ipotetico per studiare la differenza fra simulazione e realtà, senza misure hardware.']
}

export function motionPanel({panel,mode,overlay,machine,reset,seek}){
 if(mode===4)return delayPanel({panel,machine,overlay,reset,seek})
 const axis=panel.querySelector('#axis')
 const output=panel.querySelector('#readout')
 const [labels,summary,detail]=guides[mode]
 output.insertAdjacentHTML('beforebegin','<div class="signalValues">'+labels.map(l=>'<span>'+l+'<b></b></span>').join('')+'</div>')
 output.insertAdjacentHTML('afterend','<div class="signalStops"></div><details class="signalExplain"><summary>'+summary+'</summary><div>'+detail+'</div></details>')
 const numbers=panel.querySelectorAll('.signalValues b')
 const stops=panel.querySelector('.signalStops')
 stops.onclick=e=>{if(e.target.dataset.ms)seek(+e.target.dataset.ms)}
 const inputs=[...panel.querySelectorAll('label input')]
 function configure(){
  const [a,b,c,d]=inputs.map(el=>+el.value)
  let points
  if(mode===6)points=[[0,'Inizio'],[a,'Partenza'],[a+b,'Dopo τ'],[a+2*b,'Dopo 2τ'],[4000,'Fine']]
  else if(mode===0||mode===1)points=[[0,'Inizio'],[675,'Metà gesto'],[1350,'Posa finale']]
  else points=[[0,'Inizio'],[(d??4)*500,'A metà'],[(d??4)*1000,'Fine percorso']]
  stops.innerHTML=points.map(([t,l])=>'<button data-ms="'+t+'">'+l+'</button>').join('')
 }
 function focus(name){
  overlay.focus(machine.limits(name).node)
  reset(name.split('_')[0])
 }
 if(axis){
  for(const opt of axis.options)opt.textContent=jointLabel(opt.value)
  focus(axis.value)
  let previous=axis.value
  axis.onchange=()=>{
   machine.set(previous,machine.limits(previous).initial)
   previous=axis.value
   focus(previous)
   seek(1350)
  }
 }
 if(mode===6)focus('left_shoulder_pitch')
 configure()
 return {configure,draw(time,args){
  const {values,text}=simulate(mode,args,time,machine,axis?.value)
  numbers.forEach((el,k)=>el.textContent=values[k])
  output.textContent=text
 }}
}
