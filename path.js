import {prediction} from './predictions.js'
import {unpack} from './unpack.js'
import {topics} from './fieldbook.js'
import {reading} from './knowledge.js'

const repo='https://github.com/Tibe31/unitree-r1-experiments/'
const scripts='blob/main/unitree_sdk2_python/example/r1/low_level/'
const steps=[
 ['Dove nasce il movimento?','Spegni i motori','free',{},scripts+'r1_low_level_example.py'],
 ['Perché una posa non basta?','Mantieni la posa','pose',{},scripts+'r1_leg_example.py'],
 ['Come fa il robot a recuperare?','Applica una spinta','expert',{speed:0,push:65},'blob/main/docs/guida_unitree_r1_rl.md'],
 ['Che cosa vede la policy?','Segui un passo','expert',{speed:.45},scripts+'r1_velocity_policy_controller.py'],
 ['Come si impara a camminare?','Addestra per imitazione','expert',{speed:.45},'tree/main/unitree_rl_mjlab'],
 ['Come si valuta una policy?','Cambia il terreno','expert',{speed:.65,friction:.25},scripts+'r1_measure_velocity.py'],
 ['Come si passa da una rete a un sistema?','Introduci latenza','expert',{delay:2},'tree/main/demos/greet_unitree_mujoco']
]
const $=s=>document.querySelector(s)
const number=i=>String(i+1).padStart(2,'0')
let current=-1
export function guide(){
 const block=$('#learning')
 block.innerHTML=`
 <aside><small>PERCORSO GUIDATO</small><h2>Imparare dalla simulazione</h2>
 <div id="road">${steps.map((_,i)=>'<button data-step="'+i+'"><span>'+number(i)+'</span>'+topics[i].title+'</button>').join('')}</div>
 <select id="stepSelect" aria-label="Scegli una tappa">${steps.map((_,i)=>'<option value="'+i+'">'+number(i)+' · '+topics[i].title+'</option>').join('')}</select>
 </aside><div id="chapter" tabindex="-1"></div>`
 $('#stepSelect').onchange=e=>go('tappa-'+(+e.target.value+1))
 block.querySelectorAll('[data-step]').forEach((el,k)=>el.onclick=()=>go('tappa-'+(k+1)))
}
export function chapter(i){
 if(i===current)return
 current=i
 $('#stepSelect').value=i
 $('#road').querySelectorAll('button').forEach((el,k)=>{
  el.classList.toggle('chosen',k===i)
  if(k===i)el.setAttribute('aria-current','step')
  else el.removeAttribute('aria-current')
 })
 const [title,action,,,url]=steps[i]
 $('#chapter').innerHTML=`
 <small>TAPPA ${i+1} DI 7</small>
 <h2>${title}</h2><p>${topics[i].short}</p>
 ${prediction(i)}
 <button class="primary" id="experiment">${action} in MuJoCo →</button>
 <div id="levels"></div>
 <details class="pathDeep"><summary>Schede tecniche della tappa</summary>${reading([i])}</details>
 <div class="row"><a href="${repo+url}" rel="noopener" target="_blank">Esercizio GitHub ↗</a>
 <button id="advance">${i===6?'Torna alla prima tappa':'Tappa '+(i+2)+' · '+topics[i+1].title} →</button></div>`
 unpack($('#levels'),i)
 $('#experiment').onclick=()=>{
  const choice=$('input[name=forecast]:checked')
  go('prova-'+(i+1)+(choice?'-'+choice.value:''))
 }
 $('#advance').onclick=()=>go('tappa-'+((i+1)%7+1))
}
let physics
export function connectPhysics(open){
 physics=open
 if(location.protocol!=='file:'&&/^#(mujoco|prova-[1-7](?:-si|-no)?)$/.test(location.hash))queueMicrotask(runExperiment)
}
export function runExperiment(){
 if(!physics)return
 const from=location.hash.match(/^#prova-([1-7])(?:-si|-no)?$/)
 const i=from?Number(from[1])-1:-1
 const back=$('#leaveLab')
 back.textContent=from?'← Tappa '+(i+1):'← Home'
 back.dataset.page=from?'tappa-'+(i+1):'home'
 if(from)physics(steps[i][2],steps[i][3])
 else physics()
 if(i===4)$('#trainZone details').open=true
}
export function go(path){
 if(path==='guide')path='tappa-'+(current+1||1)
 if(location.hash==='#'+path)window.dispatchEvent(new Event('hashchange'))
 else location.hash=path
}
