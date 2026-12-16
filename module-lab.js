import {adjustableView} from './layout.js'
import {guidedPair} from './guided-pairs.js'
import {mountView} from './lesson-view.js'
import {experiments} from './lesson-models.js'
import {studies} from './module-studies.js'
import './module-lab.css'

const palette=['#58dcff','#ffad68','#bdff50']
const source=[
 ['Unitree · configurazioni R1 EDU','https://www.unitree.com/R1/'],
 ['Modern Robotics · Jacobiane e singolarità','https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-3-singularities/'],
 ['Fast DDS · politiche QoS','https://fast-dds.docs.eprosima.com/en/latest/fastdds/dds_layer/core/policy/standardQosPolicies.html'],
 ['Spinning Up · stato, policy e ritorno','https://spinningup.openai.com/en/latest/spinningup/rl_intro.html'],
 ['Ross, Gordon e Bagnell · DAgger','https://proceedings.mlr.press/v15/ross11a.html']
]
const refs=[[0,1],[0],[1],[2],[2],[3,4],[],[]]
const fmt=(x,d=2)=>x.toFixed(d).replace('.',',')
const ctrl=([label,a,b,value,step])=>Array.isArray(a)
 ? `<label>${label}<select>${a.map((name,i)=>'<option '+(b===i?'selected':'')+'>'+name+'</option>').join('')}</select></label>`
 : `<label>${label} <b></b><input type="range" min="${a}" max="${b}" value="${value}" step="${step}"></label>`
const row=(values,cell)=>'<tr>'+values.map(v=>'<'+cell+'>'+v+'</'+cell+'>').join('')+'</tr>'
function graph(frames){
 const all=frames.flatMap(f=>f.plot),lo=Math.min(...all),hi=Math.max(...all)
 const y=v=>106-91*(v-lo)/(hi-lo||1)
 return `<svg viewBox="0 0 432 132" aria-hidden="true">
 ${[hi,(hi+lo)/2,lo].map(v=>`<text x="1" y="${y(v)+4}">${fmt(v,Math.abs(v)>10?0:2)}</text><path d="M56 ${y(v)}H422" stroke="#30434d"/>`).join('')}
 ${frames[0].plot.map((_,j)=>`<polyline fill="none" stroke="${palette[j]}" stroke-width="2.2" stroke-linejoin="round" points="${frames.map((f,k)=>(56+3.66*k)+','+y(f.plot[j])).join(' ')}"/>`).join('')}
 ${[0,50,100].map(k=>`<text text-anchor="${k===100?'end':'start'}" x="${56+3.66*k}" y="128">${fmt(frames[k].t,1)} s</text>`).join('')}
 <path class="labCursor" stroke="white" d="M0 5V110"/></svg>`
}
export function attachLab(i,modelReady,s=studies[i],exp=experiments[i],host){
 const box=document.createElement('section')
 box.className='inlineLab'
 const $=q=>box.querySelector(q)
 const recorded=exp.recorded??(i>=3&&i<=5)
 const guides=exp.guides??(recorded?'Punto verde sul giunto, freccia verde per la coppia. Frecce azzurra e arancio per i carichi sinistro e destro. Lunghezze indicative.':i===0?'Assi e traccia del polso':i===2?'Asse della coppia':'Evidenzia il giunto')
 box.innerHTML=`
 <h3>${s.title}</h3><p>${s.why}</p>
 <div class="labFlow" aria-label="Ordine dei passaggi">${s.path.map(v=>'<span>'+v+'</span>').join('')}</div>
 <div class="labBoard">
 <div class="labPanels"><div class="labFrame">
 <div class="labStage" role="img" aria-label="R1 EDU, ${s.title}">Caricamento del modello…</div>
 <label class="labGuides"><input type="checkbox" checked> ${recorded?'Vettori e giunto':guides}</label>
 </div>
 <div class="labSettings">${exp.controls.map(ctrl).join('')}<div class="labPlot"></div>
 <div class="labKey"></div></div></div>
 ${i===16?'<button class="outline difference" aria-pressed="false">Isola lo scarto</button><div class="errorBand" hidden><div><i></i></div><b></b><p>Lo zero centrale indica la posa simulata. A destra la stima è in anticipo, a sinistra è indietro. Quale misura indipendente può correggere la deriva?</p></div>':''}
 <div class="labNumbers"></div><div class="labNote"></div>
 ${i===22?'<div class="signalStops ppoStops"><button data-frame="0">Prima scelta</button><button data-frame="50">Dopo 10 mosse</button><button data-frame="55">Dopo 11 mosse</button><button data-frame="100">Fine prova</button></div>':''}
 <div class="labTransport">
 <button class="primary labPlay">Avvia</button>
 <button class="outline labStep" aria-label="Avanza di 20 millisecondi">+20 ms</button>
 <input aria-label="Scorri la prova 3D" type="range" min="0" max="100" step="1" class="labSeek">
 <output></output><button class="labReset">Ripristina</button></div>
 ${i===3?'<div class="packetView"></div>':''}
 <p class="labSource">${s.basis} Riproduzione al rallentatore ×4. ${recorded?guides:''}</p>
 </div>
 <p>${s.watch}</p>
 <details class="labDetail"><summary>Dai componenti ai calcoli</summary>
 <div class="labTable" tabindex="0"><table><thead>${row(s.table[0],'th')}</thead><tbody>${s.table.slice(1).map(r=>row(r,'td')).join('')}</tbody></table></div>
 ${s.detail.map(([title,text])=>'<h4>'+title+'</h4><p>'+text+'</p>').join('')}
 ${(refs[i]??[]).map(index=>'<a target="_blank" rel="noopener" href="'+source[index][1]+'">'+source[index][0]+' ↗</a>').join('')}
 </details>
 <details class="labDetail"><summary>Controlla se hai capito · 2 domande</summary>
 ${s.checks.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}
 </details>`
 const parent=document.querySelector('#lessonTopics')
 if(host)host.replaceChildren(box)
 else parent.querySelectorAll(':scope > .topic')[s.after-1].after(box)
 const fields=[...box.querySelectorAll('.labSettings input,.labSettings select')]
 const playback=$('.labPlay'),step=$('.labStep'),seek=$('.labSeek'),guide=$('.labGuides input')
 let k=exp.start??(recorded?35:0),frames,scene,closed=false,running=false,request,start
 let settings
 const markPair=guidedPair(i,s,exp,box,(frame,index,value)=>{
  pause()
  restore()
  const field=fields[index]
  if(field.tagName==='SELECT')field.selectedIndex=value
  else field.value=value
  k=frame;compute()
 })
 const path=[...box.querySelectorAll('.labFlow span')]
 function draw(){
  markPair(k,settings)
  const f=frames[k]
  scene?.draw(f,k,guide.checked)
  $('.labNote').textContent=f.note??''
  $('.labNumbers').innerHTML=f.values.map(v=>'<span>'+v+'</span>').join('')
  $('.labCursor').setAttribute('transform','translate('+(56+k*3.66)+' 0)')
  const delta=$('.errorBand')
  if(delta){
   const angular=f.yawError!=null
   const gap=angular?f.yawError*180/Math.PI:100*f.ghost
   const extent=Math.max(1,...frames.map(row=>Math.abs(angular?row.yawError*180/Math.PI:100*row.ghost)))
   delta.querySelector('i').style.left=(50+48*gap/extent)+'%'
   delta.querySelector('b').textContent='Stima − simulazione = '+fmt(gap)+(angular?'°':' cm')+' · scala ±'+fmt(extent)+(angular?'°':' cm')
  }
  const legend=f.legend??exp
  $('.labKey').innerHTML=legend.keys.map((name,j)=>'<span style="color:'+palette[j]+'">'+name+' '+fmt(f.plot[j],legend.unit==='rad'?4:2)+' '+legend.unit+'</span>').join('')
  $('.labTransport output').textContent=fmt(f.t)+' s'
  seek.value=k
  step.disabled=k===100
  playback.textContent=running?'Pausa':k===100?'Ripeti':'Avvia'
  if(f.fields){
   path.forEach((p,j)=>p.textContent=f.packet[j])
   $('.packetView').innerHTML=f.fields.map(v=>'<span>'+v+'</span>').join('')
  }
 }
 function advance(now){
  if(!running)return
  const next=Math.max(k,Math.min(100,Math.floor((now-start)/80)))
  if(next!==k){k=next;if(k===100)pause();draw()}
  if(running)request=requestAnimationFrame(advance)
 }
 function pause(){
  cancelAnimationFrame(request)
  running=false
  box.classList.remove('animating')
  playback.textContent=k===100?'Ripeti':'Avvia'
 }
 function compute(){
  const values=fields.map(el=>{
   if(el.tagName==='SELECT')return el.selectedIndex
   el.previousElementSibling.textContent=el.value.replace('.',',')
   return Number(el.value)
  })
  settings=values
  frames=exp.compute(values)
  $('.labPlot').innerHTML=graph(frames)
  scene?.reset(frames)
  draw()
 }
 fields.forEach(el=>el.oninput=()=>{if(i===22)pause();compute()})
 if(i===22)$('.ppoStops').onclick=e=>{
  if(e.target.dataset.frame){pause();k=+e.target.dataset.frame;draw()}
 }
 if(i===16){
  const button=$('.difference')
  button.onclick=()=>{
   const on=button.getAttribute('aria-pressed')!=='true'
   button.setAttribute('aria-pressed',String(on))
   button.textContent=on?'Mostra i due R1':'Isola lo scarto'
   $('.errorBand').hidden=!on
   $('.labFrame').hidden=on
   $('.labNumbers').hidden=on
   $('.labPanels').classList.toggle('onlyError',on)
   window.dispatchEvent(new Event('resize'))
  }
 }
 guide.onchange=draw
 seek.oninput=()=>{pause();k=+seek.value;draw()}
 step.onclick=()=>{pause();k=Math.min(k+1,100);draw()}
 playback.onclick=()=>{
  if(running){pause();return}
  if(k===100)k=0
  running=true;start=performance.now()-k*80
  box.classList.add('animating')
  draw();request=requestAnimationFrame(advance)
 }
 function restore(){
  fields.forEach((el,j)=>{
   if(el.tagName==='SELECT')el.selectedIndex=exp.controls[j][2]
   else el.value=el.defaultValue
  })
  guide.checked=true
 }
 $('.labReset').onclick=()=>{
  if($('.difference')?.getAttribute('aria-pressed')==='true')$('.difference').click()
  pause();restore();k=0;compute();scene?.reset(frames,true);draw()
 }
 compute()
 $('.labPanels').after($('.labTransport'))
 const stage=$('.labStage')
 adjustableView($('.labFrame'),box)
 function prepare(){
  if(scene)return
  modelReady.then(model=>{
   if(closed||scene)return
   scene=mountView(stage,model)
   if(frames[0].wristGoal&&!frames[0].pick)scene.onMove((x,z)=>{
    pause()
    fields[0].value=x;fields[1].value=z
    compute()
   })
   scene.reset(frames,true);draw()
  }).catch(error=>{console.error(error);if(!closed)stage.textContent='3D non disponibile. Puoi usare il grafico e i controlli.'})
 }
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)prepare()
  else pause()
 })
 const jump=box.closest('article').querySelector('.labJump')
 jump?.addEventListener('click',prepare)
 observer.observe(box)
 return ()=>{closed=true;jump?.removeEventListener('click',prepare);pause();observer.disconnect();scene?.close()}
}
