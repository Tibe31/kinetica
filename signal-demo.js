import * as T from 'three'
import {decode,replay} from './examples.js'
import {axes} from './simulator.js'
import {jointLabel} from './flow-lesson.js'

const rad=Math.PI/180
const fmt=(x,n=1)=>x.toFixed(n).replace('.',',')
const angle=q=>fmt(q/rad)+'°'
const sec=ms=>fmt(ms/1000,2)+' s'
const slots=axes.map((_,i)=>decode({motor_state:Array(31).fill({q:0})},i).slot)
const title=i=>jointLabel(axes[i])

// A common synthetic gesture lets the two demonstrations differ only in delivery.
export function recording(index,initial,peak,gap,neutral){
 const position=ms=>initial+(peak-initial)*(1-Math.abs(ms-2000)/2000)
 const samples=Array.from({length:41},(_,k)=>{
  const ms=k*100
  const motor_state=[]
  axes.forEach((name,j)=>{
   motor_state[slots[j]]={q:j===index?position(ms):neutral[j]}
  })
  return {ms,...decode({motor_state},index)}
 })
 const log=samples.filter(({ms})=>ms<1000||ms>=1000+gap)
 return {
  samples,log,
  at(ms,maxAge){
   const current=log.findLast(s=>s.ms<=ms)
   return {...replay(log,ms,maxAge),ms:current.ms,slot:current.slot,actual:position(ms)}
  }
 }
}
function graph({samples,log},gap){
 const x=t=>18+t*.101
 const y=q=>91-64*(q/rad-30)/80
 const steps=log.map(({ms,q},k)=>(k?'H'+x(ms)+'V':'M18 ')+y(q)).join('')
 return `<svg viewBox="0 0 440 118" role="img" aria-label="Angolo del gomito in quattro secondi. Bianco per il movimento simulato, azzurro per la misura ricevuta. La fascia arancione indica quando mancano messaggi.">
  <rect x="${x(1000)}" y="12" width="${gap*.101}" height="82" fill="#ff994429"/>
  <path d="M18 94H422" stroke="#43535b"/>
  <polyline points="${samples.map(s=>x(s.ms)+','+y(s.q)).join(' ')}" stroke="white" fill="none" stroke-width="2.5"/>
  <path d="${steps}" stroke="#54daff" fill="none" stroke-width="2"/>
  ${[0,1,2,3,4].map(t=>'<text x="'+x(t*1000)+'" y="111" text-anchor="middle">'+t+' s</text>').join('')}
  <path class="probeCursor" d="M0 5V95" stroke="#bdff50" stroke-width="2"/>
 </svg>`
}

// Capture only the forearm before assembly adds its explanatory geometry.
export function signalOverlay(nodes){
 const ghost=nodes.left_elbow_link.clone()
 const material=new T.MeshBasicMaterial({color:0x42dfff,transparent:true,opacity:.46,depthWrite:false})
 ghost.traverse(obj=>{if(obj.isMesh){obj.material=material;obj.raycast=()=>{}}})
 const marker=new T.Mesh(new T.SphereGeometry(.032,20,16),new T.MeshBasicMaterial({color:0xbdff50,depthTest:false}))
 marker.renderOrder=10
 marker.raycast=()=>{}
 return {
  clear(){ghost.removeFromParent();marker.removeFromParent()},
  focus(node){node.add(marker)},
  compare(joint,q,visible){
   if(!ghost.parent)joint.node.parent.add(ghost)
   ghost.quaternion.copy(joint.base)
   ghost.rotateOnAxis(joint.axis,q)
   ghost.visible=visible
  }
 }
}

export function signalPanel({panel,mode,values,overlay,limits,set,reset,seek}){
 const fault=mode===7
 let index=fault?17:values?.[0]??17
 let data,gap=0,threshold=100
 const $=s=>panel.querySelector(s)
 const inputs=[...panel.querySelectorAll('label input')]
 const neutral=axes.map(name=>limits(name).initial)
 const controls=$('#readout')
 if(!fault){
  $('p').insertAdjacentHTML('afterend','<select id="signalJoint" aria-label="Giunto da osservare">'+axes.map((_,i)=>'<option value="'+i+'">'+title(i)+'</option>').join('')+'</select>')
  $('#signalJoint').value=index
 }
 controls.insertAdjacentHTML('beforebegin',`
  <div class="signalData">
   <div class="signalValues"></div>
   <div class="signalGraph"></div>
  </div>`)
 controls.insertAdjacentHTML('afterend',`<div class="signalStops"></div>
  <details class="signalExplain"><summary>${fault?'Come riconosco un dato scaduto?':'Come trovo l’angolo nel messaggio?'}</summary><div></div></details>`)
 const stop=$('.signalStops')
 function setup(){
  const name=axes[index],joint=limits(name)
  reset(name.split('_')[0])
  if(!fault){
   const slider=inputs[0]
   slider.min=Math.max(-120,Math.ceil(joint.min/rad))
   slider.max=Math.min(125,Math.floor(joint.max/rad))
   slider.value=name.includes('elbow')?110:name.includes('shoulder_pitch')?-70:
     Math.abs(+slider.min)>Math.abs(+slider.max)?Math.max(+slider.min,-55):Math.min(+slider.max,70)
   overlay.focus(joint.node)
  }
  $('.signalValues').innerHTML=fault?
   '<span>Gomito simulato<b></b></span><span>Ultima lettura<b></b></span><span>Età del dato<b></b></span>':
   '<span>1 · Sensore<b></b></span><span>2 · LowState<b></b></span><span>3 · Controller<b></b></span>'
  $('.signalExplain div').innerHTML=fault?
   'Nella prova arriva una misura ogni 100 ms. L’età è il tempo trascorso dall’ultima misura disponibile. Se supera la soglia, il controller considera il valore troppo vecchio. Cambia la soglia a tempo fermo. Cambia il giudizio sul dato, mentre il gesto rimane identico. Il bianco è il riferimento noto solo nella simulazione.':
   `Il sensore di posizione misura un angolo. Il programma cerca <code>${name}</code> nella mappa dell’esempio R1 a 26 assi. Nell’elenco del programma ha indice ${index}, contando da zero. Il messaggio usa la casella ${slots[index]}.<pre>q = low_state.motor_state[${slots[index]}].q
gradi = q * 180 / π</pre>Il campo <code>q</code> contiene radianti. Le caselle riservate spiegano perché i due numeri possono differire. Prova il polso destro, indice 23 e casella 26. Il messaggio LowState viaggia sul topic rt/lowstate e descrive una misura. Per chiedere un movimento il controller invierebbe un messaggio LowCmd sul topic rt/lowcmd.`
 }
 function configure(){
  const name=axes[index]
  gap=fault?+inputs[0].value:0
  threshold=fault?+inputs[1].value:100
  const start=name.includes('elbow')?30*rad:limits(name).initial
  data=recording(index,start,(fault?110:+inputs[0].value)*rad,gap,neutral)
  if(fault)$('.signalGraph').innerHTML=graph(data,gap)
  const points=fault?(gap?[[900,'Prima'],[1000+Math.floor(gap/150)*100,'Durante'],[1000+gap,'Al ritorno']]:[[900,'0,90 s'],[1600,'1,60 s'],[2000,'2,00 s']]):[[0,'Inizio'],[1600,'1,60 s'],[2000,'Metà gesto'],[4000,'Fine']]
  stop.innerHTML=points.map(([ms,label])=>'<button data-ms="'+ms+'">'+label+'</button>').join('')
 }
 stop.onclick=e=>{if(e.target.dataset.ms)seek(+e.target.dataset.ms)}
 setup();configure()
 if(!fault)$('#signalJoint').onchange=e=>{
  const previous=axes[index]
  set(previous,limits(previous).initial)
  index=+e.target.value
  setup();configure();seek(2000)
 }
 function draw(time){
  const point=data.at(time,threshold)
  const {ms,slot,q,age,valid,actual}=point
  const name=axes[index]
  set(name,fault?actual:q)
  controls.classList.toggle('warn',!valid)
  const labels=fault?[angle(actual),angle(q),Math.floor(age)+' ms']:[angle(q),fmt(q,3)+' rad',angle(q)]
  $('.signalValues').querySelectorAll('b').forEach((el,i)=>el.textContent=labels[i])
  if(!fault){
   controls.textContent=title(index)+' · '+sec(ms)+'\nIl controller trova l’angolo nella casella '+slot+' del messaggio. Legge motor_state['+slot+'].q e lo converte da radianti a gradi.'
   return
  }
  overlay.compare(limits(name),q,Math.abs(actual-q)>.001)
  $('.probeCursor').setAttribute('transform','translate('+(18+time*.101)+' 0)')
  const missing=gap>0&&time>=1000&&time<1000+gap
  const status=missing?(valid?'Messaggio mancante · dato ancora valido':'Dato scaduto'):(gap&&time>=1000+gap?'Ricezione ripresa':'Dati regolari')
  const description=missing?'Ultima misura a '+sec(ms)+'. '+Math.floor(time)+' − '+ms+' = '+Math.floor(age)+' ms. '+(valid?'Siamo entro il limite di ':'Superato il limite di ')+threshold+' ms.':
   gap&&time>=1000+gap?'A '+sec(1000+gap)+' il controller ha ricevuto la nuova posizione. Il salto riguarda la lettura del gomito.':
   gap?'Da 1,00 a '+sec(1000+gap)+' mancheranno i messaggi. La fascia arancione mostra l’interruzione.':'Nessuna interruzione. Tra due messaggi la lettura resta ferma per 100 ms.'
  controls.textContent=status+'\n'+description
 }
 return {draw,configure}
}
