export function labModes(panel){
 const rail=document.createElement('div')
 rail.className='modeRail'
 rail.setAttribute('role','group')
 rail.setAttribute('aria-label','Vista del laboratorio')
 rail.innerHTML='<button>Osserva</button><button>Sperimenta</button><button>Approfondisci</button>'
 panel.querySelector('#demo').after(rail)
 const detail=panel.querySelector('.signalExplain')
 const knobs=panel.querySelector('.delayKnobs')
 const settings=knobs?[knobs]:panel.querySelectorAll(':scope > label,#signalJoint,#axis')
 const controls=panel.querySelector('.actions')
 panel.append(detail)
 const note=panel.querySelector('p')
 const summary=document.createElement('p')
 summary.className='observeHint'
 summary.textContent='Apri Sperimenta per modificare i parametri.'
 controls.after(summary)
 function choose(i){
  for(const [j,btn] of [...rail.children].entries())btn.setAttribute('aria-pressed',String(i===j))
  for(const el of settings)el.hidden=i!==1
  detail.hidden=i!==2
  detail.open=i===2
  summary.hidden=i!==0
  note.hidden=i===2
  if(i===2)rail.after(detail)
  else panel.append(detail)
 }
 for(const [i,btn] of [...rail.children].entries())btn.onclick=()=>choose(i)
 choose(0)
}

export function adjustableView(view,parent){
 const control=document.createElement('button')
 control.className='resizeScene'
 const sizes=['standard','large','compact']
 let index=0
 const names=['Ingrandisci 3D','Riduci 3D','Dimensione normale']
 function apply(){
  parent.dataset.size=sizes[index]
  control.textContent=names[index]
 }
 control.onclick=()=>{index=(index+1)%3;apply()}
 view.append(control)
 apply()
}
