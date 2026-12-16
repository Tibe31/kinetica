import {topics} from './fieldbook.js'
import {explainTraining} from './imitation.js'
import engine from './physics/engine.py?raw'
import train from './physics/train.py?raw'
import compare from './physics/compare.py?raw'
import './unpack.css'
const scripts={engine,train,compare}
const fmt=(v,n=5)=>Number(v).toLocaleString('it-IT',{minimumFractionDigits:n,maximumFractionDigits:n})
function codePanel(parent,t){
 const lines=scripts[t.file].trimEnd().split(/\r?\n/)
 const pos=lines.findIndex(l=>l.includes(t.anchor))
 parent.innerHTML='<p>'+t.guide+'</p><div class="row"><small>physics/'+t.file+'.py</small><button>File completo</button></div><pre></pre>'
 const pre=parent.querySelector('pre'),button=parent.querySelector('button')
 function render(all){
  button.textContent=all?'Solo il passaggio':'File completo'
  pre.replaceChildren()
  lines.forEach((s,i)=>{
   if(!all&&(i<pos-5||i>pos+6))return
   const line=document.createElement(i===pos?'mark':'span')
   line.textContent=String(i+1).padStart(3)+'  '+s+'\n'
   pre.append(line)
  })
  pre.scrollTop=0
  button.onclick=()=>render(!all)
 }
 render(false)
}
async function inspect(host,joint=3){
 host.textContent='Leggo lo studente salvato…'
 if(location.origin!=='http://127.0.0.1:8765'){
  host.innerHTML='<p>I pesi restano sul tuo computer. Apri Avvia-Kinetica.cmd e poi <a href="http://127.0.0.1:8765/#studente">la guida locale</a>.</p>'
  return
 }
 try{
  const res=await fetch('/api/weights',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({joint})})
  const d=await res.json()
  if(!res.ok)throw Error(d.error)
  host.innerHTML='<p>Studente locale · '+d.report.samples+' esempi · λ '+fmt(d.report.reg,3)+'. Maestro e studente ricevono esattamente le stesse misure. Così puoi confrontare le risposte senza che cambi la posa. I valori cambiano se riaddestri lo studente.</p><select aria-label="Giunto dello studente"></select><label>Coefficiente da esaminare <b></b><input type="range" min="0" max="128" value="35"></label><output></output><label><input type="checkbox"> Escludi questo termine nella somma</label><p class="weightTarget"></p><button>Rileggi lo studente salvato ↻</button>'
  const menu=host.querySelector('select'),[idx,omit]=host.querySelectorAll('input')
  d.names.forEach((n,j)=>menu.add(new Option(n.replace('_joint',''),j,false,j===joint)))
  menu.onchange=()=>inspect(host,+menu.value)
  host.querySelector('button').onclick=()=>inspect(host,joint)
  function show(){
   const i=+idx.value,v=d.features[i],w=d.weights[i],p=v*w
   const a=d.prediction-(omit.checked?p:0)
   const angle=y=>(d.home+d.scale*y)*180/Math.PI
   host.querySelector('b').textContent=i===128?'128 · bias':i+' / 127'
   host.querySelector('output').textContent=fmt(v)+' × '+fmt(w)+' = '+fmt(p)+'\nAltri 128 termini  '+fmt(d.prediction-p)+'\nAzione risultante  '+fmt(a)
   host.querySelector('.weightTarget').textContent='Angolo richiesto dal maestro '+fmt(angle(d.teacher),3)+'°. Dallo studente '+fmt(angle(a),3)+'°. Variazione rispetto allo studente intatto '+fmt(angle(a)-angle(d.prediction),3)+'°.'
  }
  idx.oninput=omit.onchange=show;show()
 }catch(e){host.textContent=e.message+' Riapri la sezione dopo aver controllato il server.'}
}
export function unpack(parent,i){
 const t=topics[i]
 parent.innerHTML='<details class="study"><summary>Passo per passo</summary><p>'+t.intuition+'</p><p>'+t.detail+'</p><p class="focus">'+t.experiment+'</p></details>'+
 (i===4?'<details class="study" id="story"><summary>Dal maestro allo studente · confronto e PPO</summary><section id="imitation"></section></details>':'')+
 '<details class="study"><summary>Numeri, formula e prova misurata</summary><p>'+t.math+'</p><p>'+t.measure+'</p></details>'+
 (i===4?'<details class="study" id="weights"><summary>Esplora i pesi veri dello studente</summary><p>Ogni contributo è il prodotto fra un numero interno e il suo peso. L’indice 128 usa sempre 1 e aggiunge il bias. Puoi togliere un termine senza modificare il file salvato.</p><div id="probe"></div></details>':'')+
 '<details class="study"><summary>Leggi il codice · '+t.file+'.py</summary><div class="source"></div></details>'+
 '<details class="study"><summary>Verifica la tua intuizione</summary><p>'+t.check+'</p><details><summary>Confronta la risposta</summary><p>'+t.solution+'</p></details></details>'
 codePanel(parent.querySelector('.source'),t)
 if(i===4){
  explainTraining(parent.querySelector('#imitation'))
  const weights=parent.querySelector('#weights')
  weights.ontoggle=()=>{if(weights.open)inspect(weights.querySelector('#probe'))}
 }
}
