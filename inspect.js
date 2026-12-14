import * as T from 'three'
export function inspect(stage,camera,root,xml,joints) {
 const card=document.createElement('button')
 card.id='partInfo';card.hidden=true
 card.onclick=()=>card.hidden=true
 stage.parentNode.append(card)
 const ray=new T.Raycaster()
 const pointer=new T.Vector2()
 let start
 stage.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
 stage.addEventListener('pointerup',e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
  const rect=stage.getBoundingClientRect()
  pointer.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height)
  ray.setFromCamera(pointer,camera)
  const targets=[]
  root.traverseVisible(o=>{if(o.isMesh)targets.push(o)})
  let obj=ray.intersectObjects(targets,false)[0]?.object
  while(obj&&!obj.name)obj=obj.parent
  if(!obj){card.hidden=true;return}
  const name=obj.name, j=joints[name]
  const mass=xml.querySelector('link[name="'+name+'"] mass')?.getAttribute('value')
  const description=obj.userData.note||[
   mass?Number(mass).toFixed(3)+' kg · URDF':'',
   j?[j.min,j.max].map(n=>(n*180/Math.PI).toFixed(1)+'°').join(' … '):'fisso'
  ].filter(Boolean).join(' · ')
  card.innerHTML='<b></b><span></span>'
  card.firstChild.textContent=name+'   ×'
  card.lastChild.textContent=description
  card.hidden=false
 })
 return ()=>card.hidden=true
}
