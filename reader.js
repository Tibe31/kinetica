const labels=['Comprendi','Sperimenta','Approfondisci','Verifica']

export function reader(dialog,article,part,position,remember){
 const outline=dialog.querySelector('#outline'),picker=dialog.querySelector('#sectionPicker')
 const body=article.querySelector('#lessonTopics')
 const rail=document.createElement('div')
 rail.className='modeRail lessonRail'
 rail.setAttribute('role','group')
 rail.setAttribute('aria-label','Attività del modulo')
 rail.innerHTML=labels.map((name,i)=>'<button data-part="'+i+'">'+name+'</button>').join('')
 dialog.querySelector('.bar').append(rail)
 const steps=[...rail.children]
 steps[1].className='labJump'
 const next=document.createElement('button')
 next.className='primary nextPart'
 article.append(next)
 // Preserve all live widgets and listeners when switching between activities.
 const groups=[[],[],[],[]]
 let section=0
 for(const el of body.children){
  if(el.dataset.track){groups[+el.dataset.track].push(el);continue}
  if(el.tagName==='H3')section=el.textContent.startsWith('02 · Stessa posa')?1:0
  if(el.matches('.reading,#codeTopic,.technical'))section=2
  const part=el.matches('.inlineLab,.labSeries,.practiceEntry,.archLab')?1:
   el.matches('.controllerReading')?2:section
  groups[part].push(el)
 }
 let quiz=false
 for(const el of article.children){
  if(el===next||el===body||el.matches('#save,h2,.subject,.inlineGraph'))continue
  if(el.tagName==='SMALL')quiz=true
  groups[quiz?3:el.matches('#lab,.demoLink')?1:el.id==='codeTopic'?2:0].push(el)
 }
 for(const h of body.querySelectorAll(':scope > h3'))if(!h.children.length)h.textContent=h.textContent.replace(/^\d+ · /,'')
 const jump=article.querySelector('.labJump')
 if(jump)jump.remove()
 const indexTargets=[]
 function index(part){
  outline.replaceChildren()
  picker.replaceChildren()
  indexTargets.length=0
  const items=[[article.querySelector('h2'),labels[part]]]
  for(const el of groups[part]){
   if(el.dataset.track)continue
   if(el.matches('.controllerReading'))for(const h of el.querySelectorAll('h3,h4'))if(h.textContent.includes('DDS'))items.push([h,h.textContent])
   if(el.tagName==='H3')items.push([el,el.textContent])
   if(el.matches('.inlineLab,.labSeries,.controllerReading,#lab'))for(const h of el.querySelectorAll(':scope > h3'))items.push([h,h.textContent])
   if(el.matches('.reading,#codeTopic,.practiceEntry,.technical'))items.push([el,el.querySelector('summary')?.textContent&& !el.matches('.reading')?el.querySelector('summary').textContent:'Schede tecniche'])
  }
  outline.innerHTML='<small>IN QUESTA SEZIONE</small>'
  for(const [i,[target,title]] of items.entries()){
   const button=document.createElement('button')
   button.textContent=title
   button.onclick=()=>goTo(i)
   outline.append(button)
   picker.add(new Option(title,i))
   indexTargets.push({target,button})
  }
  picker.hidden=items.length<2
  outline.hidden=items.length<2
  function goTo(i){
   const el=indexTargets[i].target
   if(el.matches('details'))el.open=true
   if(!i)dialog.scrollTop=0
   else{
    const top=rail.parentNode.getBoundingClientRect().bottom
    dialog.scrollTop+=el.getBoundingClientRect().top-top-12
   }
   el.tabIndex=-1;el.focus({preventScroll:true})
  }
  picker.onchange=()=>goTo(picker.selectedIndex)
 }
 function sync(){
  const top=rail.parentNode.getBoundingClientRect().bottom+40
  const active=Math.max(0,indexTargets.findLastIndex(({target})=>target.getBoundingClientRect().top<=top))
  for(const [i,{button}] of indexTargets.entries()){
   if(i===active)button.setAttribute('aria-current','location')
   else button.removeAttribute('aria-current')
  }
  picker.selectedIndex=active
  remember(+dialog.dataset.part,active)
 }
 function show(part){
  groups.forEach((els,i)=>els.forEach(el=>el.hidden=i!==part))
  steps.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===part)))
  dialog.dataset.part=part
  next.hidden=part===3
  next.textContent=(labels[part+1]||'')+' →'
  next.onclick=()=>{show(part+1);steps[part+1].focus({preventScroll:true})}
  index(part)
  dialog.scrollTop=0
  sync()
  window.dispatchEvent(new Event('resize'))
 }
 steps.forEach((btn,i)=>btn.onclick=()=>show(i))
 dialog.onscroll=sync
 show(part)
 if(position&&indexTargets[position])indexTargets[position].button.click()
}
