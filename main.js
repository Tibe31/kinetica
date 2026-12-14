import {drills} from './drills.js'
import {enhance,depth} from './course.js'
import {createIcons,Compass,Layers,BookOpen,Search,Bookmark,GraduationCap,FileText,Rotate3d,ArrowRight,X,Ruler,Weight,Axis3d,BatteryMedium,Plus,Minus,RotateCcw,SlidersHorizontal,Maximize,ArrowUpRight,BookmarkCheck,ArrowUp} from 'lucide'
const icons={Compass,Layers,BookOpen,Search,Bookmark,GraduationCap,FileText,Rotate3d,ArrowRight,X,Ruler,Weight,Axis3d,BatteryMedium,Plus,Minus,RotateCcw,SlidersHorizontal,Maximize,ArrowUpRight,BookmarkCheck,ArrowUp}
import {robot} from './robot.js'
const $=s=>document.querySelector(s), icon=n=>'<i data-lucide="'+n+'"></i>', refresh=()=>createIcons({icons})
$('#stats').innerHTML=[['ruler','123 cm','Altezza'],['weight','≈29 kg','Peso'],['axis-3d','26–40','DOF'],['battery-medium','≈1 h','Autonomia']].map(([i,v,l])=>'<div class="stat">'+icon(i)+'<b>'+v+'</b><span>'+l+'</span></div>').join('')
$('#tools').innerHTML=[['plus','Avvicina'],['minus','Allontana'],['rotate-ccw','Ripristina vista'],['sliders-horizontal','Modifica posa'],['maximize','Schermo intero']].map(([i,t])=>'<button title="'+t+'">'+icon(i)+'</button>').join('')
$('#tools').lastElementChild.onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#view').requestFullscreen()
let edit
robot((i,key)=>lesson(i,key)).then(fn=>edit=fn).catch(e=>{console.error(e);$('#status').textContent='3D non disponibile · verifica WebGL'})
const meta=[
 ['Anatomia e hardware','Giunti, attuatori e struttura meccanica.','#baff59'],
 ['Sensori e percezione','Dalla visione stereo alla stima dello stato.','#58dcff'],
 ['Movimento e controllo','Locomozione e controllo dei motori.','#ae94ff'],
 ['Comunicazione','Controller, rete e canali DDS.','#ffab62'],
 ['Latenza e frequenze','Misura i ritardi nel ciclo di controllo.','#55ddec'],
 ['Training di una policy','Osservazioni, reward e apprendimento.','#bdff50'],
 ['Sim-to-real','Valida il modello in condizioni diverse.','#ffa164'],
 ['Diagnostica','Leggi i log e interpreta le anomalie.','#bfa9ff']]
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
let expanded=false
const done=JSON.parse(localStorage.done||'[]'), saved=JSON.parse(localStorage.saved||'[]')
function render(){
 $('#progress span').textContent=Math.round(done.length/8*100)+'%'
 $('#start').innerHTML=(done.length===8?'Ripassa':done.length?'Continua':'Inizia il percorso')+icon('arrow-right')
 $('#cards').innerHTML=meta.slice(0,expanded?8:4).map(([title,desc,c],i)=>'<button data-id="'+i+'" class="card" style="--c:'+c+'"><small>MODULO 0'+(i+1)+'</small>'+art(i)+'<h3>'+title+'</h3><p>'+desc+'</p><div class="row">'+(done.includes(i)?'Completato ✓':'3 lezioni · Quiz')+icon('arrow-up-right')+'</div></button>').join('')
 refresh()
}
render()
import {units,terms,refs} from './lessons.js'
import {lab} from './labs.js'
const dialog=$('dialog'),article=$('article'), ids=meta.map((_,i)=>i)
function modal(label,html){
 $('#label').textContent=label;article.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;refresh()
}
function links(list){return list.map(i=>'<a target="_blank" rel="noopener" href="'+refs[i][1]+'">'+refs[i][0]+' ↗</a>').join('')}
function list(set){return set.map(i=>'<button class="item" data-id="'+i+'">'+(done.includes(i)?'✓':'0'+(i+1))+' &nbsp; '+meta[i][0]+' →</button>').join('')}
function lesson(i,key){
 const u=units[i],q=u[3]
 modal('MODULO 0'+(i+1)+' / 08','<button id="save"></button><h2>'+meta[i][0]+'</h2>'+'<div id="lessonTopics"></div>'+'<section id="lab"></section><small>VERIFICA</small><h3>'+q[0]+'</h3><div id="quiz">'+q.slice(1,4).map(s=>'<button class="item">'+s+'</button>').join('')+'</div><p id="feedback" aria-live="polite"></p><div id="next"></div><h3>Fonti</h3>'+links(u[4]))
 enhance(i,button=>{
  if(!edit){button.textContent='Attendi il caricamento del 3D';return}
  const args=[...document.querySelectorAll('#lab input')].map(e=>+e.value)
  const [a,b,c]=args
  const values=button.classList.contains('apply')?[
   undefined,[240,c,a,b],args,[a,-40],[a,b,c],[Number($('#lab').dataset.count),a,b]
  ][i]:undefined
  dialog.close();edit.launch(i,values)
 })
 const bookmark=$('#save')
 function sync(){bookmark.innerHTML=icon(saved.includes(i)?'bookmark-check':'bookmark')+(saved.includes(i)?'Salvato':'Salva');refresh()}
 sync()
 bookmark.onclick=()=>{saved.includes(i)?saved.splice(saved.indexOf(i),1):saved.push(i);localStorage.saved=JSON.stringify(saved);sync()}
 if(key){const desc={camera_link:"Visione · La camera è solidale con la testa. Ruotando il collo cambia il campo osservato.",right_shoulder_pitch_link:"Spalla destra · Ruota il primo asse per osservare la traiettoria della mano.",waist_yaw_link:"Torso · La rotazione del busto trascina entrambe le braccia e la testa.",right_knee_link:"Ginocchio destro · Prova a fletterlo di 45° e osserva lo spostamento del piede.",left_ankle_roll_link:"Caviglia sinistra · Il rollio inclina il piede lateralmente. Il beccheggio ne solleva la punta."};article.querySelector("h2").insertAdjacentHTML("afterend","<p class=focus>"+desc[key]+"</p>")};lab(i,key,k=>{
 if(!edit){$('#try').textContent='Attendi il caricamento 3D';return}
 dialog.close();edit(k);$('#view').scrollIntoView({block:'center'})
 })
 $('#quiz').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{
 const ok=n===q[4]
 $('#feedback').textContent=ok?'Corretto! '+q[5]:'Riprova. '+q[5]
 if(ok){
 if(!done.includes(i)){done.push(i);localStorage.done=JSON.stringify(done);render()}
 $('#quiz').querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('on')
 const next=ids.find(x=>x>i&&!done.includes(x))??ids.find(x=>!done.includes(x))
 $('#next').innerHTML=next===undefined?'<button class="primary" data-page="progress">Percorso completato ✓</button>':'<button class="primary" data-id="'+next+'">Prossimo modulo →</button>'
 }
 })
}
function page(p){
 if(['courses','home'].includes(p)){
 dialog.close()
 if(p==='courses'){expand(true);$('#courses').scrollIntoView({behavior:'smooth'})}else window.scrollTo({top:0,behavior:'smooth'})
 return
 }
 if(p==='spec')modal('UNITREE / R1 EDU','<h2>Scheda tecnica</h2><p>Versione EDU per lo sviluppo. Il modello 3D usa il file R1 a 26 assi con colori illustrativi. La dotazione può variare in base all’ordine.</p>'+Object.entries({'Dimensioni in piedi':'1230 × 357 × 190 mm','Peso con batteria':'Circa 29 kg','Assi complessivi':'26–40 DOF','Gamba / braccio':'6 / 5 DOF base','Busto / testa':'2 / 2 DOF','Mani articolate':'Opzionali','Ginocchio':'−10° … +139°','Busto':'Yaw ±150° · Roll ±30°','Motori':'Sincroni a magneti permanenti','Sensori':'Camera binoculare · encoder · IMU','Audio':'4 microfoni · altoparlante','Connettività':'Wi-Fi 6 · Bluetooth 5.2','Processore base':'8 core','Calcolo aggiuntivo':'Opzioni Orin da 40 a 100 TOPS','Batteria':'Litio estraibile · circa 1 ora'}).map(([l,v])=>'<div class="item row"><span>'+l+'</span>'+v+'</div>').join('')+links([0,1,2]))
 if(p==='sources')modal('KINETICA','<h2>Fonti e licenze</h2><p>Guida didattica indipendente. Nessun collegamento al robot. Per l’hardware fai riferimento al manuale della tua variante. Geometrie e URDF di Unitree Robotics, licenza BSD 3-Clause.</p>'+links(refs.map((_,i)=>i)))
 if(p==='saved')modal('RACCOLTA','<h2>Moduli salvati</h2>'+(list(saved)||'<p>Usa “Salva” in un modulo per ritrovarlo qui.</p>'))
 if(p==='progress')modal('IL TUO PERCORSO','<h2>'+done.length+' di 8 moduli completati</h2><p>Supera il quiz di ogni modulo. I progressi restano in questo browser.</p>'+list(ids))
 if(['terms','search'].includes(p)){
 modal('KINETICA','<h2>'+(p==='terms'?'Glossario':'Cerca nella guida')+'</h2><input type="search" aria-label="Cerca" placeholder="Prova con DDS, policy, giunti…"><div id="results"></div>')
 const input=$('article input')
 input.oninput=()=>{
 const match=s=>s.toLowerCase().includes(input.value.toLowerCase().trim())
 $('#results').innerHTML=((p==='terms'?'':list(ids.filter(i=>match(meta[i].join(' ')+JSON.stringify([units[i],depth[i],drills[i]])))))+Object.entries(terms).filter(t=>match(t.join(' '))).map(([k,v])=>'<h3>'+k+'</h3><p>'+v+'</p>').join(''))||'<p>Nessun risultato.</p>'
 }
 input.oninput();input.focus()
 }
}
function expand(v){expanded=v;$('#all').innerHTML=(v?'Mostra meno':'Tutti i moduli')+icon(v?'arrow-up':'arrow-right');render()}
$('#all').onclick=()=>expand(!expanded)
$('#start').onclick=()=>lesson(ids.find(i=>!done.includes(i))??0)
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.dataset.page)page(b.dataset.page)
 if(b?.dataset.id!=null)lesson(+b.dataset.id)
})
document.onkeydown=e=>{if(e.key==='/'&&!dialog.open){e.preventDefault();page('search')}}


import './studio.css'


function moduleRoute(){
 const m=location.hash.match(/^#modulo-([1-8])$/)
 if(m)lesson(Number(m[1])-1)
}
moduleRoute()
window.addEventListener('hashchange',moduleRoute)
