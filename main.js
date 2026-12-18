import {waveModule,waveLesson,links as waveLinks,study as waveStudy} from './wave-study.js'
import {chapters,chapterOf,moduleCode,sequence,lessons,pad,mission} from './mission.js'
import {atlas,trial,passed} from './trials.js'
import {prepareJourney} from './journey.js'
import {overview} from './introduction.js'
import {reader} from './reader.js'
import {catalogue} from './chapters.js'
import {engineering} from './engineering.js'
import {learning,renderLearning} from './learning.js'
import {architecture,title as architectureTitle,quiz as architectureQuiz,searchText} from './architecture.js'
import {practices,mountPractice} from './practice.js'
import {guide,chapter as showExperiment,go,runExperiment} from './path.js'
import {searchCards,readCard} from './knowledge.js'
import './navigation.css'
import {drills,introductions,observations} from './drills.js'
import {enhance,depth} from './course.js'
import {createIcons,Compass,Route,Activity,Layers,BookOpen,Search,Bookmark,GraduationCap,FileText,Rotate3d,ArrowRight,X,Ruler,Weight,Axis3d,BatteryMedium,Plus,Minus,RotateCcw,SlidersHorizontal,Maximize,ArrowUpRight,BookmarkCheck,ArrowUp} from 'lucide'
const icons={Compass,Route,Activity,Layers,BookOpen,Search,Bookmark,GraduationCap,FileText,Rotate3d,ArrowRight,X,Ruler,Weight,Axis3d,BatteryMedium,Plus,Minus,RotateCcw,SlidersHorizontal,Maximize,ArrowUpRight,BookmarkCheck,ArrowUp}
import {robot} from './robot.js'
import {attachLab} from './module-lab.js'
import {studies} from './module-studies.js'
import './experience.css'
const $=s=>document.querySelector(s), icon=n=>'<i data-lucide="'+n+'"></i>', refresh=()=>createIcons({icons})

$('#tools').innerHTML=[['plus','Avvicina'],['minus','Allontana'],['rotate-ccw','Ripristina vista'],['sliders-horizontal','Modifica posa'],['maximize','Schermo intero']].map(([i,t])=>'<button title="'+t+'">'+icon(i)+'</button>').join('')
$('#tools').lastElementChild.onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#view').requestFullscreen()
let edit
const modelReady=robot((i,key)=>lesson(i,key)).then(fn=>{edit=fn;return fn.lessonModel}).catch(e=>{console.error(e);$('#status').textContent='3D non disponibile · verifica WebGL'})
prepareJourney(modelReady)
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
learning[24]=waveModule
for(const [id,m] of Object.entries(learning))meta[id]=[m.title,m.ask,m.color]
// Stable storage IDs are independent of the order in the course.
const ids=[introId,0,1,2,3,4,9,10,5,11,12,13,14,15,6,7,16,17,18,19,20,21,22,23,24]
const chapterIndex=$('#chapterIndex')
chapters.forEach(([name],i)=>chapterIndex.add(new Option(pad(i+1)+' · '+name,i+1)))
chapterIndex.onchange=()=>go(chapterIndex.value==='all'?'courses':'capitolo-'+chapterIndex.value)
const numberOf=id=>moduleCode(ids.indexOf(id))
const publicNumber=id=>ids.indexOf(id)
const activities=['Comprendi','Sperimenta','Approfondisci','Verifica']
function resume(){
 const match=localStorage.resume?.match(/^modulo-(\d+)-(\d)(?:-\d+)?$/)
 if(!match||!lessons[+match[1]]||!activities[+match[2]])return
 const entry=$('#entry')
 entry.removeAttribute('data-page')
 entry.classList.remove('introLink')
 entry.querySelector('b').textContent='Riprendi '+moduleCode(+match[1])+' · '+activities[+match[2]]
 entry.querySelector('span').hidden=false
 entry.querySelector('span').textContent=meta[ids[+match[1]]][0]
 entry.onclick=()=>{
  const [,moduleNumber,part,index]=localStorage.resume.split('-')
  lesson(ids[+moduleNumber],null,+part,+index||0)
 }
 $('#review').hidden=false
 $('#review').className='introLink'
}
resume()
let expanded=false
const done=JSON.parse(localStorage.done||'[]'), saved=JSON.parse(localStorage.saved||'[]')
function render(){
 $('#progress span').textContent=Math.round(done.length/ids.length*100)+'%'
 $('#progress').setAttribute('aria-label','Quiz superati '+done.length+' di 25. Apri i progressi')
 $('#areaBar').hidden=!expanded
 $('#chapterPreview').hidden=expanded
 $('#cards').hidden=!expanded
 $('#chapterPreview').innerHTML=chapters.map(([name,group],index)=>{
  const count=group.filter(n=>done.includes(ids[n])).length
  const n=group.find(n=>!done.includes(ids[n]))??group[0]
  return '<button data-id="'+ids[n]+'"><small>CAPITOLO '+pad(index+1)+'</small><b>'+name+'</b><span>'+group.length+' moduli'+(count===group.length?' · Quiz completati':count?' · Riprendi da '+moduleCode(n):'')+'</span><i data-lucide="arrow-right"></i></button>'
 }).join('')
 $('#cards').innerHTML='<button data-id="'+introId+'" class="archCard"><small>MODULO '+moduleCode(0)+' · '+(done.includes(introId)?'QUIZ ✓':'ARCHITETTURA')+'</small><strong>'+lessons[0][0]+'</strong><span>'+architectureTitle+'</span><i aria-hidden="true">→</i></button>'+ids.slice(1).map(i=>{const [title,desc,c]=meta[i];return '<button data-id="'+i+'" class="card" style="--c:'+c+'"><small>MODULO '+numberOf(i)+'</small>'+art(i)+'<h3>'+lessons[publicNumber(i)][0]+'</h3><p>'+title+'</p><div class="row">'+(done.includes(i)?'Quiz ✓':lessons[publicNumber(i)][4].split(' · ')[0])+icon('arrow-up-right')+'</div></button>'}).join('')
 if(expanded)catalogue($('#cards'),ids,done,passed,chapterIndex.value)
 refresh()
}
render()
import {units,terms,refs} from './lessons.js'
import {lab} from './labs.js'
const dialog=$('dialog'),article=$('article')
let disposeLesson,overlayOrigin
function cleanupLesson(){disposeLesson?.();disposeLesson=null}
dialog.addEventListener('close',()=>{if(!dialog.open){
 cleanupLesson()
 if(/^#(modulo-|sfida-)/.test(location.hash)){
 if(history.state?.linked)return history.back()
 const back=history.state?.from||'#courses'
 history.replaceState(null,'',back)
 if(back==='#courses'&&!expanded)route()
 }
 }})
function modal(label,html,isModule=false){
 cleanupLesson()
 dialog.querySelector('.lessonRail')?.remove()
 delete dialog.dataset.part
 dialog.classList.toggle('modulePage',isModule)
 dialog.onscroll=null
 $('#outline').replaceChildren()
 $('#sectionPicker').replaceChildren()
 $('#sectionPicker').hidden=true
 $('#label').textContent=label;article.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;refresh()
}
function links(list){return list.map(i=>'<a target="_blank" rel="noopener" href="'+refs[i][1]+'">'+refs[i][0]+' ↗</a>').join('')}
function list(set){return set.map(i=>'<button class="item" data-id="'+i+'">'+(done.includes(i)?'✓ ':'')+numberOf(i)+' &nbsp; '+meta[i][0]+' →</button>').join('')}
$('#workshops>div').innerHTML=practices.map(([title,desc],i)=>'<button data-practice="'+i+'"><small>LAB 0'+(i+1)+' ↗</small><strong>'+title+'</strong><span>'+desc+'</span></button>').join('')
function lesson(i,key,part=0,position=0){
 const n=publicNumber(i),chapter=chapterOf(n)
 const [question,context,predict,example,scope]=lessons[n]
 const from=location.hash.startsWith('#modulo-')?history.state?.from||'#courses':location.hash||'#home'
 if(!location.hash.startsWith('#modulo-')){
  overlayOrigin=location.hash
  history.pushState({from,linked:true},'','#modulo-'+n)
 }
 const remember=(p,index)=>{
  if(!dialog.open||!location.hash.startsWith('#modulo-'))return
  const hash='modulo-'+n+'-'+p+(index?'-'+index:'')
  if(location.hash!=='#'+hash)history.replaceState({from,linked:history.state?.linked},'','#'+hash)
  if(localStorage.resume!==hash){localStorage.resume=hash;resume()}
 }

 const intro=i===introId
 const lessonData=learning[i]
 const q=intro?architectureQuiz:lessonData?.quiz??units[i][3]
 modal('MODULO '+numberOf(i),'<button id="save"></button><h2>'+meta[i][0]+'</h2>'+'<div id="lessonTopics"></div>'+'<section id="lab"></section><small>VERIFICA</small><h3>'+q[0]+'</h3><div id="quiz">'+q.slice(1,4).map(s=>'<button class="item">'+s+'</button>').join('')+'</div><p id="feedback" aria-live="polite"></p><div id="next"></div><h3>Fonti</h3>'+(lessonData?lessonData.sources.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join(''):links(intro?[0,6,8]:units[i][4])),true)
 if(intro){
  $('#lab').remove()
  disposeLesson=architecture($('#lessonTopics'))
 }else if(lessonData){
  $('#lab').remove()
  if(i===24)waveLesson($('#lessonTopics'))
  else disposeLesson=renderLearning(i,modelReady)
 }else enhance(i,button=>{
  if(!edit){button.textContent='Attendi il caricamento del 3D';return}
  const args=[...document.querySelectorAll('#lab input')].map(e=>+e.value)
  const [a,b,c]=args
  const values=button.classList.contains('apply')?[
   undefined,[240,c,a,b],args,[a],args,[Number($('#lab').dataset.count),a,b]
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
 const next=ids[sequence[sequence.indexOf(n)+1]]
 const chapterName=document.createElement('span')
 chapterName.className='chapterName'
 chapterName.textContent=' · '+chapters[chapter][0]
 $('#label').append(chapterName)
 const title=article.querySelector('h2')
 title.textContent=question
 title.insertAdjacentHTML('beforebegin','<div class="subject">'+meta[i][0]+' <button id="openAtlas" aria-expanded="false">Mappa ↗</button></div>')
 const graph=document.createElement('div')
 graph.className='inlineGraph'
 graph.hidden=true
 title.before(graph)
 $('#openAtlas').onclick=()=>{
  graph.hidden=!graph.hidden
  if(!graph.hidden)atlas(graph,n,ids,meta)
  $('#openAtlas').setAttribute('aria-expanded',String(!graph.hidden))
  $('#openAtlas').textContent=graph.hidden?'Mappa ↗':'Chiudi mappa ↑'
 }
 const body=$('#lessonTopics')
 if(waveLinks[n]&&n!==24)body.insertAdjacentHTML('beforeend','<a class="trialLink" data-track="1" href="#saluto-'+waveLinks[n]+'">Il saluto in 3D · '+['','Confronta le prove','Segui i bersagli','Esplora il training','Verifica la stabilità','Scegli quando salutare','Modifica il premio'][waveLinks[n]]+' →</a>')
 const words=[context,example,predict].join(' ').toLowerCase().split(/[^a-z0-9]+/)
 const keywords=Object.keys(terms).filter(term=>words.includes(term.toLowerCase()))
 const definitions=keywords.map(term=>'<button type="button" aria-expanded="false">'+term+'</button>').join('')
 body.insertAdjacentHTML('afterbegin',`<div class="brief" data-track="0"><small>MISSIONE · ${pad(chapter+1)} / 06</small><p>${context}</p><div class="keywords">${definitions}</div><p class="definition" hidden></p></div>
 <div class="brief" data-track="1"><small>${scope}</small><p>${predict}</p><details><summary>Confronta la tua previsione</summary><p>${example}</p></details></div>
 <div class="brief" data-track="2"><small>ESEMPIO RAGIONATO</small><p>${example}</p></div>`)
 const definition=body.querySelector('.definition')
 const chips=body.querySelectorAll('.keywords button')
 chips.forEach(chip=>chip.onclick=()=>{
  const open=chip.getAttribute('aria-expanded')==='false'
  chips.forEach(b=>b.setAttribute('aria-expanded',String(open&&b===chip)))
  definition.hidden=!open
  definition.textContent=terms[chip.textContent]
 })
 if(n===5||n===23)article.querySelector('#next').nextElementSibling.insertAdjacentHTML('afterend','<p>'+(n===5?'Ankle Swing mostra il ciclo di comando SDK. I tempi della prova sono quelli del modello didattico.':'Le opzioni QoS di Fast DDS illustrano il concetto di coda. Nell’esercizio del modulo '+moduleCode(4)+' l’SDK usa Cyclone DDS.')+'</p>')

 if(next!==undefined)continuation.innerHTML='<button class="on" data-id="'+next+'">Modulo '+numberOf(next)+' · '+lessons[publicNumber(next)][0]+' →</button>'
 if(chapters[chapter][1].at(-1)===n)continuation.insertAdjacentHTML('beforeend','<a class="trialLink" href="#sfida-'+(chapter+1)+'">Prova la sfida del capitolo →</a>')
 if(n===24)continuation.insertAdjacentHTML('beforeend','<a class="trialLink" href="#sfida-7">Diagnosi finale →</a>')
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
 reader(dialog,article,part,position,remember)
 $('#quiz').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{
 const ok=n===q[4]
 $('#feedback').textContent=ok?'Corretto! '+q[5]:'Riprova. '+q[5]
 if(!ok){
  const review=document.createElement('button')
  review.textContent='Rivedi la prova →'
  review.className='outline'
  review.onclick=()=>$('.lessonRail [data-part="1"]').click()
  $('#feedback').append(' ',review)
 }
 if(ok){
 if(!done.includes(i)){done.push(i);localStorage.done=JSON.stringify(done);render()}
 $('#quiz').querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('on')
 if(next===undefined&&!continuation.querySelector('button'))continuation.insertAdjacentHTML('beforeend','<button class="primary" data-page="progress">Vedi i risultati dei quiz →</button>')
 }
 })
}
function showRobot(){
 dialog.close()
 if($('#hero').hidden||location.hash.startsWith('#modulo-')){
  history.pushState(null,'','#home')
  route()
 }
}
const menu=$('#labMenu')
let opener
function placeMenu(){
 if(!menu.matches(':popover-open')||!opener)return
 const r=opener.getBoundingClientRect()
 const w=menu.offsetWidth,h=menu.offsetHeight
 menu.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+(opener.id==='labToggle'?(r.width-w)/2:0)))+'px'
 const y=r.bottom+h+16<=innerHeight?r.bottom+6:r.top-h-6
 menu.style.top=Math.max(10,Math.min(innerHeight-h-10,y))+'px'
}
menu.addEventListener('beforetoggle',e=>{
 if(e.newState==='open'){
  opener=e.source||document.activeElement
  requestAnimationFrame(placeMenu)
 }
})
for(const el of document.querySelectorAll('[popovertarget="labMenu"]'))el.addEventListener('click',()=>{opener=el})
menu.addEventListener('click',e=>{if(e.target.closest('button'))menu.hidePopover()})
menu.addEventListener('keydown',e=>{
 const items=[...menu.children],pos=items.indexOf(document.activeElement)
 if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault()
  items[(pos+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
 }
})
window.addEventListener('resize',placeMenu)
window.addEventListener('scroll',placeMenu,{passive:true})
function page(p){
 if(p==='atlas'){
  modal('MAPPA INTERATTIVA','<h2>Dal compito ai sensori</h2><p>'+mission+'</p><div id="atlas"></div>')
  atlas($('#atlas'),0,ids,meta)
 }
 if(['lab3d','esercizi','courses','home','guide','mujoco','introduzione'].includes(p)||p.startsWith('tappa-')){
  go(p)
  return
 }
 if(p==='spec')modal('UNITREE / R1 EDU','<h2>Scheda tecnica</h2><p>Versione EDU per lo sviluppo. Il modello 3D usa il file R1 a 26 assi con colori illustrativi. La dotazione può variare in base all’ordine.</p>'+Object.entries({'Dimensioni in piedi':'1230 × 357 × 190 mm','Peso con batteria':'Circa 29 kg','Assi complessivi':'26–40 DOF','Gamba / braccio':'6 / 5 DOF base','Busto / testa':'2 / 2 DOF','Mani articolate':'Opzionali','Ginocchio':'−10° … +139°','Busto':'Yaw ±150° · Roll ±30°','Motori':'Sincroni a magneti permanenti','Sensori':'Camera binoculare · IMU','Encoder dei giunti':'Singoli e doppi','Audio':'4 microfoni · altoparlante','Connettività':'Wi-Fi 6 · Bluetooth 5.2','Processore base':'8 core','Calcolo aggiuntivo':'Opzioni Orin da 40 a 100 TOPS','Batteria':'Litio estraibile · circa 1 ora'}).map(([l,v])=>'<div class="item row"><span>'+l+'</span>'+v+'</div>').join('')+links([0,1,2]))
 if(p==='sources')modal('KINETICA','<h2>Fonti e licenze</h2><p>Guida didattica indipendente. Nessun collegamento al robot. Per l’hardware fai riferimento al manuale della tua variante. Geometrie e URDF di Unitree Robotics, licenza BSD 3-Clause.</p>'+links(refs.map((_,i)=>i)))
 if(p==='saved')modal('RACCOLTA','<h2>Moduli salvati</h2>'+(list(saved)||'<p>Usa “Salva” in un modulo per ritrovarlo qui.</p>'))
 if(p==='progress')modal('QUIZ DEI MODULI','<h2>'+done.length+' di '+ids.length+' quiz superati</h2><p>I progressi restano in questo browser. Le prove pratiche sono indipendenti dai quiz.</p>'+chapters.concat([['Diagnosi finale']]).map(([t],i)=>'<a class="trialLink" href="#sfida-'+(i+1)+'">'+(passed.includes(i)?'✓ ':'')+t+' →</a>').join('')+list(sequence.map(n=>ids[n])))
 if(['terms','search'].includes(p)){
 modal('KINETICA','<h2>'+(p==='terms'?'Glossario':'Cerca nella guida')+'</h2><input type="search" aria-label="Cerca" placeholder="Prova con 2.2, DDS, giunti…"><div id="results"></div>')
 const input=$('article input')
 input.oninput=()=>{
 const match=s=>s.toLowerCase().includes(input.value.toLowerCase().trim())
 const code=input.value.trim().match(/^(?:modulo\s+)?([1-6]\.\d+)$/i)?.[1]
 if(p==='search'&&code&&sequence.some(n=>moduleCode(n)===code)){
  $('#results').innerHTML=list([ids[sequence.find(n=>moduleCode(n)===code)]])
  return
 }
 const introResult=p==='search'&&input.value.trim()&&match($('#overview').textContent)
 $('#results').innerHTML=(introResult?'<button class="item" data-page="introduzione">Unitree R1 · Guida introduttiva →</button>':'')+((p==='terms'?'':list(sequence.map(n=>ids[n]).filter(i=>match(chapters[chapterOf(publicNumber(i))][0]+' '+meta[i].join(' ')+lessons[publicNumber(i)].join(' ')+(i===introId?searchText:JSON.stringify(learning[i]?[learning[i],engineering[i]]:[introductions[i],observations[i],studies[i],units[i],depth[i],drills[i]]))))))+(p==='search'?practices.map(([title,desc],i)=>match(title+' '+desc)?'<button class="item" data-practice="'+i+'">Laboratorio · '+title+' →</button>':'').join('')+searchCards(input.value):'')+Object.entries(terms).filter(t=>match(t.join(' '))).map(([k,v])=>'<h3>'+k+'</h3><p>'+v+'</p>').join(''))||'<p>Nessun risultato.</p>'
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
document.onkeydown=e=>{if(e.key==='/'&&!document.querySelector('dialog[open]')){e.preventDefault();page('search')}}


import './studio.css'
import './mission.css'
import './home.css'


const showOverview=overview($('#overview'),number=>lesson(ids[number]))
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
let disposeWave
function route(event){
 if(menu.matches(':popover-open'))menu.hidePopover()
 // A lesson opened over an active lab must return to the same simulation frame.
 const origin=overlayOrigin
 overlayOrigin=undefined
 if(event?.type==='hashchange'&&origin===location.hash){
  if(dialog.open)dialog.close()
  return
 }
 pendingLab?.abort()
 pendingLab=null
 const path=location.hash.slice(1)
 disposeWave?.()
 disposeWave=null
 const wave=path.match(/^saluto-([1-6])$/)
 $('#wavePage').hidden=!wave
 if(wave)disposeWave=waveStudy($('#wavePage'),Number(wave[1]),modelReady)

 const module=path.match(/^modulo-(0?[0-9]|1[0-9]|2[0-4])(?:-([0-3])(?:-(\d+))?)?$/)
 const stage=path.match(/^tappa-([1-7])$/)
 const guided=!!stage||path==='studente'
 const physical=/^(mujoco|prova-[1-7](?:-si|-no)?)$/.test(path)
 const task=path.match(/^sfida-([1-7])$/)
 const base=module?(history.state?.from?.slice(1)||'courses'):path
 const chapter=base.match(/^capitolo-([1-6])$/)?.[1]||'all'
 const courses=base==='courses'||chapter!=='all'||!!task
 const introPage=path==='introduzione', exercises=path==='esercizi',lab3d=path==='lab3d'
 if(dialog.open)dialog.close()
 if(!physical)edit?.home()
 const offlineLab=physical&&location.protocol==='file:'
 $('#connectLab').hidden=!offlineLab
 $('#hero').hidden=!!wave||guided||courses||offlineLab||introPage||exercises
 $('#learning').hidden=!guided
 $('#courses').hidden=!!wave||guided||physical||introPage||exercises||lab3d
 $('#workshops').hidden=!exercises
 showOverview(introPage)
 $('#all').hidden=courses
 if(expanded!==courses||chapterIndex.dataset.current!==chapter){
  chapterIndex.value=chapter
  chapterIndex.dataset.current=chapter
  expanded=courses;render()
 }
 menu.querySelectorAll('button').forEach(button=>{
  if(button.dataset.page===(guided?'guide':physical?'mujoco':path))button.setAttribute('aria-current','page')
  else button.removeAttribute('aria-current')
 })
 document.querySelectorAll('nav button').forEach(button=>{
  const active=button.dataset.page===(wave||guided||physical||exercises||lab3d?'labs':courses||introPage?'courses':'home')
  button.classList.toggle('active',active)
  if(active)button.setAttribute('aria-current','page')
  else button.removeAttribute('aria-current')
 })
 document.title=(wave?'Il saluto in 3D':introPage?'Guida introduttiva':exercises?'Esercizi interattivi':lab3d?'LAB 3D':guided?'Esperimenti guidati':courses?'Corso':physical?'MuJoCo':'Unitree R1 EDU')+' · Kinetica'
 if(guided){
  showExperiment(stage?+stage[1]-1:4)
  if(path==='studente')$('#story').open=true
  $('#chapter').focus({preventScroll:true})
 }else if(offlineLab)connectLab(path)
 else if(physical)runExperiment()
 else if(lab3d)modelReady.then(()=>{if(location.hash==='#lab3d')edit?.launch(2)})
 else if(module)lesson(ids[+module[1]],null,+module[2]||0,+module[3]||0)
 else if(task){
  modal(+task[1]===7?'DIAGNOSI FINALE':'SFIDA '+task[1]+' / 6','')
  trial(article,+task[1]-1,render)
 }
 window.scrollTo(0,0)
}
route()
window.addEventListener('hashchange',route)
