import {engineering} from './engineering.js'
import {learning,renderLearning} from './learning.js'
import {architecture,title as architectureTitle,quiz as architectureQuiz,searchText} from './architecture.js'
import {practices,mountPractice} from './practice.js'
import {guide,chapter,go,runExperiment} from './path.js'
import {searchCards,readCard} from './knowledge.js'
import './navigation.css'
import {drills,introductions,observations} from './drills.js'
import {enhance,depth} from './course.js'
import {createIcons,Compass,Route,Activity,Layers,BookOpen,Search,Bookmark,GraduationCap,FileText,Rotate3d,ArrowRight,X,Ruler,Weight,Axis3d,BatteryMedium,Plus,Minus,RotateCcw,SlidersHorizontal,Maximize,ArrowUpRight,BookmarkCheck,ArrowUp} from 'lucide'
const icons={Compass,Route,Activity,Layers,BookOpen,Search,Bookmark,GraduationCap,FileText,Rotate3d,ArrowRight,X,Ruler,Weight,Axis3d,BatteryMedium,Plus,Minus,RotateCcw,SlidersHorizontal,Maximize,ArrowUpRight,BookmarkCheck,ArrowUp}
import {robot} from './robot.js'
import {attachLab} from './module-lab.js'
import {studies} from './module-studies.js'
const $=s=>document.querySelector(s), icon=n=>'<i data-lucide="'+n+'"></i>', refresh=()=>createIcons({icons})
$('#stats').innerHTML=[['ruler','123 cm','Altezza'],['weight','≈29 kg','Peso'],['axis-3d','26–40','DOF'],['battery-medium','≈1 h','Autonomia']].map(([i,v,l])=>'<div class="stat">'+icon(i)+'<b>'+v+'</b><span>'+l+'</span></div>').join('')
$('#tools').innerHTML=[['plus','Avvicina'],['minus','Allontana'],['rotate-ccw','Ripristina vista'],['sliders-horizontal','Modifica posa'],['maximize','Schermo intero']].map(([i,t])=>'<button title="'+t+'">'+icon(i)+'</button>').join('')
$('#tools').lastElementChild.onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#view').requestFullscreen()
let edit
const modelReady=robot((i,key)=>lesson(i,key)).then(fn=>{edit=fn;return fn.lessonModel}).catch(e=>{console.error(e);$('#status').textContent='3D non disponibile · verifica WebGL'})
const meta=[
 ['Anatomia e hardware','Che cosa ruota quando pieghi il gomito?','#baff59'],
 ['Sensori e percezione','Come sa R1 dove si trova la mano?','#58dcff'],
 ['Movimento e controllo','Come diventa un passo la richiesta di avanzare?','#ae94ff'],
 ['Comunicazione','Come viaggiano misure e comandi?','#ffab62'],
 ['Latenza e frequenze','Quando reagisce il motore?','#55ddec'],
 ['Reinforcement Learning da zero','Come si impara dalle conseguenze di un passo?','#bdff50'],
 ['Sim-to-real','Cosa cambia fuori dal simulatore?','#ffa164'],
 ['Diagnostica e validazione','Il robot si è fermato o mancano i dati?','#bfa9ff']]
function art(i){
 let s=''
 for(let k=0;k<16;k++){
  const t=k/15
  s+=[
  '<g transform="translate(0 '+(k*2)+')"><path d="M22 30 68 7 115 30 68 54Z"/><ellipse cx="68" cy="30" rx="26" ry="12"/></g>',
  '<ellipse cx="'+(29+k*5)+'" cy="48" rx="'+(8+t*12)+'" ry="'+(12+t*27)+'" transform="rotate(18 '+(29+k*5)+' 48)"/>',
  '<path d="M4 '+(51+k)+' C48 '+(-45+k*8)+' 69 '+(146-k*6)+' 133 '+(27+k)+'"/>',
  '<g transform="rotate('+(k*22.5)+' 70 50)"><path d="M70 34V19L77 13"/><circle cx="77" cy="11" r="2"/><circle cx="70" cy="34" r="1.5"/></g>'
  ][i%4]
 }
 return '<svg class="art" viewBox="0 0 140 100" fill="none" stroke="currentColor" stroke-width=".8" opacity=".85">'+s+'</svg>'
}
// Append the introductory module internally to preserve saved and completed IDs.
const introId=meta.length
meta.push([architectureTitle,'Chi decide dove andare e chi sceglie come muovere i giunti?'])
for(const [id,m] of Object.entries(learning))meta[id]=[m.title,m.ask,m.color]
// Stable storage IDs are independent of the order in the course.
const ids=[introId,0,1,2,3,4,9,10,5,11,12,13,14,15,6,7,16,17,18,19,20,21,22,23]
const areas=[
 ['Fondamenti',[0,1,2]],['Matematica della robotica',[1,17]],['Sistemi di controllo',[3,18,19]],
 ['Percezione e stima dello stato',[2,16]],['Simulazione',[6,13,14]],['Apprendimento robotico',[6,7,8,9,10,11,22]],
 ['Robotica autonoma',[17,20,21]],['Physical AI e modelli multimodali',[0,11,12,21]],['Deployment e validazione',[4,5,14,15,23]]
]
const filter=$('#courseArea')
areas.forEach(([label],i)=>filter.add(new Option(String(i+1).padStart(2,'0')+' · '+label,i)))
filter.onchange=()=>render()
const numberOf=id=>String(ids.indexOf(id)).padStart(2,'0')
let expanded=false
const done=JSON.parse(localStorage.done||'[]'), saved=JSON.parse(localStorage.saved||'[]')
function render(){
 $('#progress span').textContent=Math.round(done.length/ids.length*100)+'%'
 $('#areaBar').hidden=!expanded
 $('#cards').innerHTML='<button data-id="'+introId+'" class="archCard"><small>MODULO 00 · '+(done.includes(introId)?'COMPLETATO ✓':'INIZIA QUI')+'</small><strong>'+architectureTitle+'</strong><span>'+meta[introId][1]+'</span><i aria-hidden="true">→</i></button>'+ids.slice(1,expanded?ids.length:5).map(i=>{const [title,desc,c]=meta[i];return '<button data-id="'+i+'" class="card" style="--c:'+c+'"><small>MODULO '+numberOf(i)+'</small>'+art(i)+'<h3>'+title+'</h3><p>'+desc+'</p><div class="row">'+(done.includes(i)?'Completato ✓':'3 lezioni · Quiz')+icon('arrow-up-right')+'</div></button>'}).join('')
 if(expanded&&filter.value!=='all'){
  const group=areas[+filter.value][1]
  for(const card of $('#cards').children)card.hidden=!group.includes(ids.indexOf(+card.dataset.id))
 }
 refresh()
}
render()
import {units,terms,refs} from './lessons.js'
import {lab} from './labs.js'
const dialog=$('dialog'),article=$('article')
let disposeLesson
function cleanupLesson(){disposeLesson?.();disposeLesson=null}
dialog.addEventListener('close',()=>{if(!dialog.open)cleanupLesson()})
function modal(label,html,isModule=false){
 cleanupLesson()
 dialog.classList.toggle('modulePage',isModule)
 dialog.onscroll=null
 $('#outline').replaceChildren()
 $('#sectionPicker').replaceChildren()
 $('#label').textContent=label;article.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;refresh()
}
function moduleIndex(){
 const outline=$('#outline'),picker=$('#sectionPicker')
 const sections=[
  [article.querySelector('h2'),'Introduzione'],
  ...Array.from(article.querySelectorAll('#lessonTopics > h3, .controllerReading > h3, #lessonTopics > .inlineLab > h3, .labSeries > h3, #lessonTopics > .practiceEntry > summary'),el=>[el,el.textContent]),
  [article.querySelector('.reading'),'Approfondimenti tecnici'],
  [$('#codeTopic'),'Codice e laboratorio'],
  [$('#quiz').previousElementSibling,'Verifica e fonti']
 ]
 outline.innerHTML='<small>IN QUESTO MODULO</small>'
 function jump(i){
  const [target]=sections[i]
  if(target.matches('summary'))target.parentElement.open=true
  if(i===0)dialog.scrollTop=0
  else target.scrollIntoView({block:'start'})
  target.tabIndex=-1
  target.focus({preventScroll:true})
 }
 const buttons=sections.map(([,title],i)=>{
  const button=document.createElement('button')
  button.textContent=title
  button.onclick=()=>jump(i)
  outline.append(button)
  picker.add(new Option(title,i))
  return button
 })
 picker.onchange=()=>jump(picker.selectedIndex)
 let current=-1
 function syncIndex(){
  const atEnd=dialog.scrollTop+dialog.clientHeight>=dialog.scrollHeight-2
  const active=atEnd?sections.length-1:Math.max(0,sections.findLastIndex(([el])=>el.getBoundingClientRect().top<=112))
  if(current===active)return
  buttons[current]?.removeAttribute('aria-current')
  buttons[active].setAttribute('aria-current','location')
  picker.selectedIndex=current=active
 }
 dialog.onscroll=syncIndex
 syncIndex()
}
function links(list){return list.map(i=>'<a target="_blank" rel="noopener" href="'+refs[i][1]+'">'+refs[i][0]+' ↗</a>').join('')}
function list(set){return set.map(i=>'<button class="item" data-id="'+i+'">'+(done.includes(i)?'✓':numberOf(i))+' &nbsp; '+meta[i][0]+' →</button>').join('')}
$('#workshops>div').innerHTML=practices.map(([title,desc],i)=>'<button data-practice="'+i+'"><small>LAB 0'+(i+1)+' ↗</small><strong>'+title+'</strong><span>'+desc+'</span></button>').join('')
function lesson(i,key){
 const intro=i===introId
 const lessonData=learning[i]
 const q=intro?architectureQuiz:lessonData?.quiz??units[i][3]
 modal('MODULO '+numberOf(i)+(intro?' · INTRODUZIONE':' / '+(ids.length-1)),'<button id="save"></button><h2>'+meta[i][0]+'</h2>'+'<div id="lessonTopics"></div>'+'<section id="lab"></section><small>VERIFICA</small><h3>'+q[0]+'</h3><div id="quiz">'+q.slice(1,4).map(s=>'<button class="item">'+s+'</button>').join('')+'</div><p id="feedback" aria-live="polite"></p><div id="next"></div><h3>Fonti</h3>'+(lessonData?lessonData.sources.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join(''):links(intro?[0,6,8]:units[i][4])),true)
 if(intro){
  $('#lab').remove()
  disposeLesson=architecture($('#lessonTopics'))
 }else if(lessonData){
  $('#lab').remove()
  disposeLesson=renderLearning(i,modelReady)
 }else enhance(i,button=>{
  if(!edit){button.textContent='Attendi il caricamento del 3D';return}
  const args=[...document.querySelectorAll('#lab input')].map(e=>+e.value)
  const [a,b,c]=args
  const values=button.classList.contains('apply')?[
   undefined,[240,c,a,b],args,[a,-40],[a,b,c],[Number($('#lab').dataset.count),a,b]
  ][i]:undefined
  showRobot();edit.launch(i,values)
 })
 if(!intro&&!lessonData)disposeLesson=attachLab(i,modelReady)
 for(const id of i===10?[0]:i===13?[1]:i===7?[2]:[]){
  const entry=document.createElement('details')
  entry.className='practiceEntry'
  entry.innerHTML='<summary>Laboratorio · '+practices[id][0]+'</summary><div></div>'
  entry.ontoggle=()=>{
   if(entry.open&&!entry.lastElementChild.childElementCount)mountPractice(entry.lastElementChild,id)
  }
  $('#lessonTopics .reading').before(entry)
 }
 const continuation=$('#next')
 const next=ids[ids.indexOf(i)+1]
 if(next!==undefined)continuation.innerHTML='<button class="on" data-id="'+next+'">Modulo '+numberOf(next)+' · '+meta[next][0]+' →</button>'
 const bookmark=$('#save')
 function sync(){bookmark.innerHTML=icon(saved.includes(i)?'bookmark-check':'bookmark')+(saved.includes(i)?'Salvato':'Salva');refresh()}
 sync()
 bookmark.onclick=()=>{saved.includes(i)?saved.splice(saved.indexOf(i),1):saved.push(i);localStorage.saved=JSON.stringify(saved);sync()}
 if(!intro&&!lessonData){
 if(key){const desc={camera_link:"Visione · La camera è solidale con la testa. Ruotando il collo cambia il campo osservato.",right_shoulder_pitch_link:"Spalla destra · Ruota il primo asse per osservare la traiettoria della mano.",waist_yaw_link:"Torso · La rotazione del busto trascina entrambe le braccia e la testa.",right_knee_link:"Ginocchio destro · Prova a fletterlo di 45° e osserva lo spostamento del piede.",left_ankle_roll_link:"Caviglia sinistra · Il rollio inclina il piede lateralmente. Il beccheggio ne solleva la punta."};article.querySelector("h2").insertAdjacentHTML("afterend","<p class=focus>"+desc[key]+"</p>")};lab(i,key,k=>{
 if(!edit){$('#try').textContent='Attendi il caricamento 3D';return}
 showRobot();edit(k);$('#view').scrollIntoView({block:'center'})
 })
 }
 moduleIndex()
 $('#quiz').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{
 const ok=n===q[4]
 $('#feedback').textContent=ok?'Corretto! '+q[5]:'Riprova. '+q[5]
 if(ok){
 if(!done.includes(i)){done.push(i);localStorage.done=JSON.stringify(done);render()}
 $('#quiz').querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('on')
 if(next===undefined)continuation.innerHTML='<button class="primary" data-page="progress">Vedi i risultati dei quiz →</button>'
 }
 })
}
function showRobot(){
 dialog.close()
 if($('#hero').hidden){
  history.pushState(null,'','#home')
  route()
 }
}
function page(p){
 if(['courses','home','guide','mujoco'].includes(p)||p.startsWith('tappa-')){
  go(p)
  return
 }
 if(p==='spec')modal('UNITREE / R1 EDU','<h2>Scheda tecnica</h2><p>Versione EDU per lo sviluppo. Il modello 3D usa il file R1 a 26 assi con colori illustrativi. La dotazione può variare in base all’ordine.</p>'+Object.entries({'Dimensioni in piedi':'1230 × 357 × 190 mm','Peso con batteria':'Circa 29 kg','Assi complessivi':'26–40 DOF','Gamba / braccio':'6 / 5 DOF base','Busto / testa':'2 / 2 DOF','Mani articolate':'Opzionali','Ginocchio':'−10° … +139°','Busto':'Yaw ±150° · Roll ±30°','Motori':'Sincroni a magneti permanenti','Sensori':'Camera binoculare · IMU','Encoder dei giunti':'Singoli e doppi','Audio':'4 microfoni · altoparlante','Connettività':'Wi-Fi 6 · Bluetooth 5.2','Processore base':'8 core','Calcolo aggiuntivo':'Opzioni Orin da 40 a 100 TOPS','Batteria':'Litio estraibile · circa 1 ora'}).map(([l,v])=>'<div class="item row"><span>'+l+'</span>'+v+'</div>').join('')+links([0,1,2]))
 if(p==='sources')modal('KINETICA','<h2>Fonti e licenze</h2><p>Guida didattica indipendente. Nessun collegamento al robot. Per l’hardware fai riferimento al manuale della tua variante. Geometrie e URDF di Unitree Robotics, licenza BSD 3-Clause.</p>'+links(refs.map((_,i)=>i)))
 if(p==='saved')modal('RACCOLTA','<h2>Moduli salvati</h2>'+(list(saved)||'<p>Usa “Salva” in un modulo per ritrovarlo qui.</p>'))
 if(p==='progress')modal('QUIZ DEI MODULI','<h2>'+done.length+' di '+ids.length+' moduli completati</h2><p>Supera il quiz di ogni modulo. I progressi restano in questo browser.</p>'+list(ids))
 if(['terms','search'].includes(p)){
 modal('KINETICA','<h2>'+(p==='terms'?'Glossario':'Cerca nella guida')+'</h2><input type="search" aria-label="Cerca" placeholder="Prova con DDS, policy, giunti…"><div id="results"></div>')
 const input=$('article input')
 input.oninput=()=>{
 const match=s=>s.toLowerCase().includes(input.value.toLowerCase().trim())
 $('#results').innerHTML=((p==='terms'?'':list(ids.filter(i=>match(meta[i].join(' ')+(i===introId?searchText:JSON.stringify(learning[i]?[learning[i],engineering[i]]:[introductions[i],observations[i],studies[i],units[i],depth[i],drills[i]]))))))+(p==='search'?practices.map(([title,desc],i)=>match(title+' '+desc)?'<button class="item" data-practice="'+i+'">Laboratorio · '+title+' →</button>':'').join('')+searchCards(input.value):'')+Object.entries(terms).filter(t=>match(t.join(' '))).map(([k,v])=>'<h3>'+k+'</h3><p>'+v+'</p>').join(''))||'<p>Nessun risultato.</p>'
 }
 input.oninput();input.focus()
 }
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.dataset.practice!=null){
  const id=+b.dataset.practice
  modal('LABORATORIO 0'+(id+1),'<h2>'+practices[id][0]+'</h2><div id="practice"></div>')
  mountPractice($('#practice'),id)
 }
 if(b?.dataset.page)page(b.dataset.page)
 if(b?.dataset.id!=null)lesson(+b.dataset.id)
 if(b?.dataset.card!=null){
  const query=$('article input').value
  modal('SCHEDA TECNICA','')
  readCard(article,+b.dataset.card)
  article.insertAdjacentHTML('afterbegin','<button id="backSearch">← Risultati</button>')
  $('#backSearch').onclick=()=>{page('search');const input=$('article input');input.value=query;input.oninput()}
 }
})
document.onkeydown=e=>{if(e.key==='/'&&!dialog.open){e.preventDefault();page('search')}}


import './studio.css'


guide()
let pendingLab
async function connectLab(path){
 const message=$('#connectLab h2'),instructions=$('#connectLab div')
 const back=$('#cancelLab'),stage=path.match(/^prova-([1-7])/)
 back.dataset.page=stage?'tappa-'+stage[1]:'home'
 back.textContent=stage?'← Torna alla tappa '+stage[1]:'← Home'
 message.textContent='Connessione al simulatore…'
 instructions.hidden=true
 const server='http://127.0.0.1:8765'
 const request=new AbortController()
 pendingLab=request
 const timeout=setTimeout(()=>request.abort(),3500)
 try{
  const res=await fetch(server+'/api/health',{signal:request.signal,credentials:'omit',cache:'no-store',redirect:'error'})
  const health=res.ok&&await res.json()
  if(health.service!=='kinetica'||health.ready!==true)throw Error('Server non disponibile')
  if(pendingLab===request&&location.hash==='#'+path)location.replace(server+'/#'+path)
 }catch{
  if(pendingLab!==request)return
  message.textContent='Il simulatore locale non risponde'
  instructions.hidden=false
 }finally{
  clearTimeout(timeout)
  if(pendingLab===request)pendingLab=null
 }
}
$('#retryLab').onclick=route
function route(){
 pendingLab?.abort()
 pendingLab=null
 const path=location.hash.slice(1)
 const module=path.match(/^modulo-(0?[0-9]|1[0-9]|2[0-3])$/)
 const stage=path.match(/^tappa-([1-7])$/)
 const guided=!!stage||path==='studente'
 const physical=/^(mujoco|prova-[1-7](?:-si|-no)?)$/.test(path)
 const courses=path==='courses'
 if(dialog.open)dialog.close()
 if(!physical)edit?.home()
 const offlineLab=physical&&location.protocol==='file:'
 $('#connectLab').hidden=!offlineLab
 $('#hero').hidden=guided||courses||offlineLab
 $('#learning').hidden=!guided
 $('#courses').hidden=guided||physical
 $('#all').hidden=courses
 if(expanded!==courses){expanded=courses;render()}
 document.querySelectorAll('nav button').forEach(button=>{
  const active=button.dataset.page===(guided?'guide':courses?'courses':physical?'mujoco':'home')
  button.classList.toggle('active',active)
  if(active)button.setAttribute('aria-current','page')
  else button.removeAttribute('aria-current')
 })
 document.title=(guided?'Percorso guidato':courses?'Moduli':physical?'MuJoCo':'Unitree R1 EDU')+' · Kinetica'
 if(guided){
  chapter(stage?+stage[1]-1:4)
  if(path==='studente')$('#story').open=true
  $('#chapter').focus({preventScroll:true})
 }else if(offlineLab)connectLab(path)
 else if(physical)runExperiment()
 else if(module)lesson(ids[+module[1]])
 window.scrollTo(0,0)
}
route()
window.addEventListener('hashchange',route)
