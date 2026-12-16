// Keep the recorded episode separate from the editable configuration.
export function workbench(panel,trace){
 const $=s=>panel.querySelector(s)
 const [help,training]=panel.querySelectorAll('details')
 const knobs=$('.knobs'),actor=$('#actor'),fit=$('#fit'),solve=$('#solve')
 const inputs=[...knobs.children]
 const tabs=document.createElement('div')
 tabs.className='modeRail'
 tabs.innerHTML='<button data-mode="sim">Simula</button><button id="follow" data-mode="analysis">Analizza</button><button id="compareJump" data-mode="compare">Confronta</button><button data-mode="train">Addestra</button>'
 tabs.setAttribute('role','group')
 tabs.setAttribute('aria-label','Attività MuJoCo')
 const draft=document.createElement('section')
 draft.id='draft'
 draft.innerHTML=`<div class="row"><small>CONFIGURA PROVA</small><button id="undo">Annulla modifiche</button></div>
 <p class="strategy"></p><details class="conditions"><summary>Condizioni fisiche e ritardo</summary></details><div class="actions"></div>`
 draft.querySelector('.strategy').before(actor)
 draft.querySelector('.conditions').before(inputs[0])
 draft.querySelector('.conditions').append(knobs)
 draft.querySelector('.actions').append(solve,$('#pending'))
 draft.append(help)
 const train=document.createElement('section')
 train.id='trainZone'
 train.innerHTML='<small>IMITAZIONE · 24 GIUNTI</small><p>Lo studente impara da lungo1. Dopo il training vedrai la sua prova con i parametri di Simula.</p><div id="fitConfig"></div>'
 train.append(...training.querySelectorAll('label'),fit,training)
 fit.className='primary'
 const tools=document.createElement('div')
 tools.id='analysisTools'
 tools.append($('#freeze'))
 tools.insertAdjacentHTML('beforeend','<button class="outline" id="graphs">Grafici e segnali ↓</button>')
 const intro=document.createElement('section')
 intro.id='baseline'
 intro.innerHTML='<small>CONFRONTO A/B</small><p>Usa il replay attivo come riferimento. Potrai sovrapporre i grafici di velocità, inclinazione, altezza e avanzamento.</p><button class="outline">Configura la prova B →</button>'
 intro.querySelector('button').onclick=()=>select('sim')
 const status=document.createElement('p')
 status.id='runStatus'
 status.setAttribute('role','status')
 $('.actions').remove()
 $('.cycleLinks').remove()
 $('#barSlot').after($('#measures'))
 panel.append(tabs,$('#state'),$('#transport'),status,draft,tools,train,intro)
 function select(mode){
  panel.dataset.mode=mode
  for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.mode===mode))
  draft.hidden=mode!=='sim'
  train.hidden=mode!=='train'
  tools.hidden=mode!=='analysis'
  const first=intro.querySelector('#comparison')
  if(first)trace.prepend(first)
  const empty=mode==='compare'&&!trace.querySelector('.duo')
  intro.hidden=!empty
  trace.dataset.mode=mode
  trace.hidden=!['analysis','compare'].includes(mode)||!trace.querySelector('#comparison')
  const comparison=trace.querySelector('#comparison')
  if(comparison)comparison.open=mode==='compare'
  if(empty&&comparison){
   intro.querySelector('button').before(comparison)
   trace.hidden=true
  }
 }
 tabs.onclick=e=>{
  const mode=e.target.dataset.mode
  if(!mode)return
  select(mode)
  if(mode==='compare'&&!trace.hidden)trace.scrollIntoView({block:'start'})
 }
 $('#graphs').onclick=()=>trace.scrollIntoView({block:'start'})
 function sync(changed,busy,loaded){
  const staticPose=['pose','free'].includes(actor.value)
  inputs[0].hidden=inputs[4].hidden=staticPose
  $('.conditions summary').textContent=staticPose?'Spinta, gravità e attrito':'Condizioni fisiche e ritardo'
  $('.strategy').textContent=actor.value==='pose'?'Il PD cerca di mantenere la posa. La velocità e il ritardo della policy non si applicano.':
   actor.value==='free'?'Motori senza coppia. Osserva il bacino sotto l’effetto della gravità.':
   actor.value==='student'?'Riproduci le azioni apprese dallo studente. Se è la prima volta, apri Addestra.':''
  $('#undo').hidden=!changed||busy
  $('#fitConfig').textContent=inputs.map(el=>el.firstChild.textContent.trim()+' '+el.querySelector('b').textContent).join(' · ')
  draft.querySelectorAll('input,select').forEach(el=>el.disabled=busy)
  train.querySelectorAll('select').forEach(el=>el.disabled=busy)
  for(const btn of tabs.children)btn.disabled=busy||(!loaded&&btn.dataset.mode!=='sim')
 }
 select('sim')
 return {select,sync,status,training,train}
}
