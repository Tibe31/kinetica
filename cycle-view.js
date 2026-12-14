import * as T from 'three'

// Only the endpoints are recorded samples. Interpolate the 3D pose for display.
export function cycleView(flow,data,{root,ground,joints,markers,height,update},draw){
 const view=document.querySelector('#view'),hero=document.querySelector('#hero')
 const home=document.createComment('flow position')
 flow.before(home)
 const hud=document.createElement('div')
 hud.className='cycleHud'
 let animation=0,fromIndex=null
 function enter(){
  if(!hud.isConnected){
   view.append(hud)
   hero.classList.add('guided')
   view.before(flow)
  }
  hero.scrollIntoView({block:'start'})
 }
 function cancel(){
  if(animation){
   cancelAnimationFrame(animation)
   animation=0
   flow.inert=false
   draw(fromIndex)
  }
 }
 function leave(){
  cancel()
  if(!hud.isConnected)return
  hud.remove()
  hero.classList.remove('guided')
  home.after(flow)
 }
 function frozen(i,j){
  if(hud.isConnected&&!animation)hud.textContent='Posa ferma · '+data.frames[i].t.toFixed(2)+' s · '+data.frames[i].q[j].toFixed(3)+' rad'
 }
 function advance(i,j,finish){
  const a=data.frames[i],b=data.frames[i+1]
  if(!b)return
  enter()
  fromIndex=i
  flow.inert=true
  const start=performance.now()
  const toQuat=f=>new T.Quaternion(...f.root.slice(4),f.root[3]).normalize()
  const qa=toQuat(a),qb=toQuat(b)
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1400
  hud.textContent='Movimento rallentato · interpolazione di 20 ms'
  markers.forEach(m=>m.visible=false)
  function frame(now){
   const t=duration?T.MathUtils.clamp((now-start)/duration,0,1):1
   const pos=k=>T.MathUtils.lerp(a.root[k],b.root[k],t)
   root.position.z=pos(2)+height
   root.quaternion.slerpQuaternions(qa,qb,t)
   ground.position.set(-pos(0),-pos(1),height)
   data.names.forEach((name,k)=>joints[name.replace(/_joint$/,'_link')].set(T.MathUtils.lerp(a.q[k],b.q[k],t)))
   update()
   if(t<1){animation=requestAnimationFrame(frame);return}
   animation=0
   flow.inert=false
   finish()
   const delta=T.MathUtils.radToDeg(b.q[j]-a.q[j])
   hud.textContent='Dopo 20 ms · '+a.q[j].toFixed(4)+' → '+b.q[j].toFixed(4)+' rad · Δ '+(delta>0?'+':'')+delta.toFixed(3)+'°'
  }
  animation=requestAnimationFrame(frame)
 }
 return {enter,leave,frozen,advance,cancel}
}
