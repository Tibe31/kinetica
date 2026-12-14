import {resolveNote,noteText} from './wiki-links.js'
import {unpack} from './unpack.js'
import {topics} from './fieldbook.js'
const repo='https://github.com/Tibe31/unitree-r1-experiments/'
const scripts='blob/main/unitree_sdk2_python/example/r1/low_level/'
const steps=[
 ['Dove nasce il movimento?','Spegni i motori','free',{},
 'Guida Introduttiva',scripts+'r1_low_level_example.py'],
 ['Perché una posa non basta?','Mantieni la posa','pose',{},
 'Marcia sul posto',scripts+'r1_leg_example.py'],
 ['Come fa il robot a recuperare?','Applica una spinta','expert',{speed:0,push:65},
 'Camminare con RL', 'blob/main/docs/guida_unitree_r1_rl.md'],
 ['Che cosa vede la policy?','Segui un passo','expert',{speed:.45},
 'Sim2sim con controller',scripts+'r1_velocity_policy_controller.py'],
 ['Come si impara a camminare?','Apri il laboratorio','expert',{speed:.45},
 'Task Unitree-R1-Flat','tree/main/unitree_rl_mjlab'],
 ['Come si valuta una policy?','Cambia il terreno','expert',{speed:.65,friction:.25},
 'Domain Randomization',scripts+'r1_measure_velocity.py'],
 ['Come si passa da una rete a un sistema?','Introduci latenza','expert',{delay:2},
 'Demo saluta','tree/main/demos/greet_unitree_mujoco']
]
const $=s=>document.querySelector(s)
const local=location.origin==='http://127.0.0.1:8765'
let titles=[]
async function notes(body){
 const res=await fetch('/api/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error('Note non disponibili. Verifica che Google Drive sia attivo.')
 return res.json()
}
export function guide(open){
 const block=$('#learning')
 block.innerHTML='<small>PERCORSO GUIDATO · 07 TAPPE</small><div class="row"><h2>Imparare dalla simulazione</h2><button id="library">La mia wiki ↗</button></div><div id="road">'+steps.map(([title],i)=>'<button data-step="'+i+'">0'+(i+1)+' · '+title+'</button>').join('')+'</div><div id="chapter"></div>'
 let current=0
 function chapter(i){
  current=i
  block.querySelectorAll('[data-step]').forEach((el,k)=>el.classList.toggle('chosen',k===i))

  const [title,action,mode,params,note,url]=steps[i]
  $('#chapter').innerHTML='<small>ESPERIMENTO 0'+(i+1)+'</small><h3>'+title+'</h3><p>'+topics[i].short+'</p><button class="primary" id="experiment">'+action+' →</button><div id="levels"></div><div class="row"><a href="'+repo+url+'" rel="noopener" target="_blank">Esercizio GitHub ↗</a><button id="handout">Scheda wiki ↗</button><button id="related">Nota originale ↗</button><button id="advance">'+(i===6?'Ricomincia':'Prossima tappa')+' →</button></div>'
  unpack($('#levels'),i)
  $('#experiment').onclick=()=>{
   open(mode,params)
   if(i===4)$('#dynamics details').open=true
  }
  $('#advance').onclick=()=>{chapter((current+1)%7);block.scrollIntoView()}
  $('#handout').onclick=()=>library('Kinetica 0'+(i+1)+' - ')
  $('#related').onclick=()=>library(note)
 }
 function route(){
  const m=location.hash.match(/^#tappa-([1-7])$/)
  if(m||location.hash==='#studente'){chapter(m?Number(m[1])-1:4);block.scrollIntoView()}
 }
 chapter(0);route()
 $('#start').disabled=false
 $('#start').onclick=()=>{
  block.querySelector('.chosen').focus({preventScroll:true})
  block.scrollIntoView({behavior:'smooth',block:'start'})
 }
 window.addEventListener('hashchange',route)
 window.addEventListener('kinetica:chapter',e=>{chapter(e.detail);block.scrollIntoView()})
 $('#explainFit').onclick=()=>{chapter(4);$('#story').open=true;block.scrollIntoView({behavior:'smooth'})}
 block.querySelectorAll('[data-step]').forEach((el,k)=>el.onclick=()=>chapter(k))
 $('#library').onclick=()=>library()
 let sequence=0
 async function library(match){
  if(!local){location.href='http://127.0.0.1:8765/#wiki'+(match?'/'+encodeURIComponent(match):'');return}
  const dialog=$('dialog'),article=$('article'),key=++sequence
  $('#label').textContent='WIKI LOCALE · PHYSICAL AI'
  article.textContent='Apro le note…'
  if(!dialog.open)dialog.showModal()
  try{
   if(!titles.length)titles=(await notes({})).titles
   if(key!==sequence||!dialog.open)return
   const [target,heading]=resolveNote(match)
   const idx=target?(titles.includes(target)?titles.indexOf(target):titles.findIndex(t=>t.includes(target))):-1
   if(idx<0){
    article.innerHTML='<h2>Le tue note</h2><input type="search" placeholder="Filtra le note" aria-label="Filtra note"><div id="noteList"></div>'
    if(!titles.length)$('#noteList').textContent='Configura .local/notes.json come indicato nel README.'
    titles.forEach(t=>{
     const b=document.createElement('button');b.className='item';b.textContent=t;b.onclick=()=>library(t)
     $('#noteList').append(b)
    })
    $('article input').oninput=e=>$('#noteList').querySelectorAll('button').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
   }else{
    const result=await notes({index:idx})
    if(key!==sequence||!dialog.open||article.textContent!=='Apro le note…')return
    article.innerHTML='<button id="backNotes">← Tutte le note</button><pre class="note"></pre>'
    noteText($('.note'),result.text,heading,titles[idx],titles,library)
    $('#backNotes').onclick=()=>library()
   }
   dialog.scrollTop=0
  }catch(e){article.textContent=e.message}
 }
 window.addEventListener('kinetica:note',e=>library(e.detail))
 if(location.hash==='#wiki')library()
 else if(location.hash.startsWith('#wiki/'))library(decodeURIComponent(location.hash.slice(6)))
}
