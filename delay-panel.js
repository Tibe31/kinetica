import {timing} from './examples.js'
import './delay-panel.css'

const fmt=n=>Number(n.toFixed(2)).toLocaleString('it-IT')
const ms=n=>fmt(n)+' ms'
const slowdown=20
const gesture=70

export function delayPanel({panel,machine,overlay,reset,seek}){
 const inputs=[...panel.querySelectorAll('label input')]
 const output=panel.querySelector('#readout')
 const joint='right_shoulder_pitch'
 overlay.focus(machine.limits(joint).node)
 reset('right')
 const host=document.createElement('section')
 host.className='delayLab'
 inputs[0].parentElement.before(host)
 const knobs=document.createElement('div')
 knobs.className='delayKnobs'
 host.append(knobs)
 for(const i of [3,0,2,1])knobs.append(inputs[i].parentElement)
 const timeline=document.createElement('div')
 host.append(timeline)
 output.after(Object.assign(document.createElement('details'),{className:'signalExplain delayDetail'}))
 const detail=panel.querySelector('.delayDetail')
 let end,events,buttons,elapsed,cursor,phase,intervals
 function configure(){
  // DOM order follows the causal sequence rather than the lesson's parameter order.
  const [hz,network,compute,press]=inputs.map(el=>+el.value)
  const {sample,send,arrival}=timing(press,hz,network,compute)
  const ready=sample+compute,period=1000/hz,delay=arrival-press
  end=arrival+gesture
  const wait=sample-press,queue=send-ready
  const total=arrival+' − '+press+' = '+ms(delay)
  const parts=ms(wait)+' di attesa + '+ms(compute)+' di calcolo + '+ms(queue)+' per inviare + '+ms(network)+' in rete.'
  events=[
   [0,'Inizio','Cronometro avviato','Il pulsante verrà premuto a '+ms(press)+'. Finora il programma non ha ricevuto richieste.'],
   [press,'Pressione','Premi «Alza il braccio»','La richiesta è disponibile sul PC. Il controller la leggerà a '+ms(sample)+'. Attesa '+ms(wait)+'.'],
   [sample,'Lettura','Il controller legge la richiesta','Il programma prepara gli obiettivi dei motori. Impiega '+ms(compute)+' e termina a '+ms(ready)+'.'],
   [ready,'Pronto','Comando LowCmd pronto','Il programma ha calcolato gli angoli. Aspetta '+ms(queue)+' fino alla prima occasione di invio, a '+ms(send)+'.'],
   [send,'Invio','LowCmd in viaggio','Il PC pubblica il messaggio LowCmd sul topic DDS rt/lowcmd, il canale dei comandi. Impiega '+ms(network)+' per arrivare al robot. La spalla è ancora ferma.'],
   [arrival,'Arrivo','Comando ricevuto · parte il braccio','Il ritardo tra pressione e ricezione è '+total+'. Da ora il braccio impiega altri '+ms(gesture)+' per alzarsi.'],
   [end,'Fine','Braccio alzato','Dalla pressione alla posa finale passano '+ms(delay+gesture)+'. Di questi, '+ms(delay)+' precedono la ricezione e '+ms(gesture)+' servono al gesto.']
  ]
  timeline.innerHTML=`
   <div class="delayResult"><strong>Pressione → ricezione</strong><b>${total}</b></div>
   <div class="delayParts">${parts}</div>
   <div class="delayTrack" aria-hidden="true">${events.slice(1).map(([time],j)=>'<i style="width:'+100*(time-events[j][0])/end+'%"></i>').join('')}<span></span></div>
   <div class="delayEvents">${events.map(([time,name],j)=>'<button data-event="'+j+'">'+name+'<b>'+ms(time)+'</b></button>').join('')}</div>
   <div class="delayClock"><span>Tempo simulato · rallentato 20×</span><strong></strong></div>`
  buttons=[...timeline.querySelectorAll('button')]
  cursor=timeline.querySelector('.delayTrack span')
  elapsed=timeline.querySelector('.delayClock strong')
  phase=-1
  intervals=events.map(([at])=>at*slowdown)
  detail.innerHTML=`<summary>Perché il braccio aspetta? Segui il calcolo</summary>
   <div><b>1 · Da quando contiamo?</b> Lo zero avvia il cronometro. La pressione a ${ms(press)} è un istante scelto da te. Da lì contiamo quanto aspetti perché il robot riceva il comando. Cambiando un parametro la prova torna a zero.</div>
   <div><b>2 · Perché il programma aspetta?</b> A ${hz} Hz controlla l’ingresso ogni 1.000 ÷ ${hz} = ${ms(period)}. ${wait>0?'Al controllo precedente, a '+ms(Math.max(0,sample-period))+', non avevi ancora premuto. Al successivo, a '+ms(sample)+', la richiesta c’è.':'Hai premuto esattamente sul ciclo di lettura. Qui il programma vede subito la richiesta.'} L’attesa vale ${ms(wait)}.</div>
   <div><b>3 · Quando parte LowCmd?</b> Il controller sul PC o sulla Jetson impiega ${ms(compute)} per preparare il messaggio con i riferimenti dei motori. L’invio è possibile ogni 2 ms (500 Hz). ${queue?'Il calcolo termina a '+ms(ready)+'. Il primo invio utile è a '+ms(send)+'.':'Il calcolo finisce proprio quando si può inviare.'} Il viaggio dura ${ms(network)}.</div>
   <div><b>4 · Quando si muove la spalla verde?</b> In questo esempio l’attuatore inizia subito alla ricezione. Il movimento termina a ${ms(end)} sul cronometro. Su un robot fisico occorre misurare anche il tempo fra ricezione e primo movimento. I 70 ms del gesto sono illustrativi. Qui seguiamo una sola richiesta, senza code di calcoli precedenti.</div>
   <div><b>Prova a cambiare solo la frequenza.</b> Mantieni la stessa pressione, lo stesso calcolo e la stessa rete. Confronta il momento della prima lettura utile.</div>
   <table><thead><tr><th>Frequenza</th><th>Lettura</th><th>Ricezione</th><th>Attesa totale</th></tr></thead><tbody>${[10,50,100,200].map(h=>{
    const row=timing(press,h,network,compute)
    return '<tr><td>'+h+' Hz</td><td>'+ms(row.sample)+'</td><td>'+ms(row.arrival)+'</td><td>'+ms(row.arrival-press)+'</td></tr>'
   }).join('')}</tbody></table>
   <div>A 7 ms, sia 100 sia 200 Hz leggono a 10 ms. Prova invece a premere a 4 ms. A 200 Hz il controller legge già a 5 ms. A 100 Hz aspetta fino a 10 ms. I valori frazionari sono arrotondati per la lettura.</div>`
 }
 function draw(time){
  const now=time/slowdown
  const index=intervals.findLastIndex(at=>at<=time)
  const arrival=events[5][0],press=events[1][0]
  const u=Math.max(0,Math.min(1,(now-arrival)/gesture))
  machine.set(joint,-1.1*u*u*(3-2*u))
  cursor.style.left=(100*now/end)+'%'
  elapsed.textContent=now<press?'Prima della pressione':now<arrival?'Attesa '+ms(now-press):'Gesto '+ms(now-arrival)+' / 70 ms'
  if(index!==phase){
   phase=index
   buttons.forEach((b,j)=>b.setAttribute('aria-current',String(intervals[j]===intervals[index])))
   const same=events.filter(([at])=>at===events[index][0])
   const label=same.length>1?same.map(e=>e[1]).join(' + ')+' · '+events[index][2]:events[index][2]
   output.textContent=label+'\n'+events[index][3]
  }
 }
 timeline.onclick=e=>{
  const button=e.target.closest('button')
  if(button)seek(intervals[+button.dataset.event])
 }
 configure()
 return {configure,draw,duration:()=>end*slowdown}
}
