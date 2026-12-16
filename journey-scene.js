import * as T from 'three'

const vec=(...a)=>new T.Vector3(...a)
const blue=0x5bddff,purple=0xb9a1ff,lime=0xbdff50,orange=0xffac55
const mix=T.MathUtils.lerp,clamp=x=>T.MathUtils.clamp(x,0,1)
const ease=x=>x*x*(3-2*x)
export function journeyScene(host,model,names,selectJoint,neural){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
 camera.position.z=6
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
 host.append(renderer.domElement)
 const light=new T.DirectionalLight(0xffffff,2.2)
 light.position.set(-2,4,5)
 const rim=new T.DirectionalLight(0x82e6ff,3)
 rim.position.set(1,1,-2)
 scene.add(light,rim,new T.HemisphereLight(0xe4f6ff,0xa5adcc,1.55))
 const decor=new T.Group(),rig=new T.Group(),axes=new T.Group(),body=model.body.clone()
 scene.add(decor,rig)
 rig.add(axes);axes.add(body)
 axes.rotation.x=-Math.PI/2
 rig.position.x=-1.03
 const joints=names.map(name=>{
  const link=name.replace(/_joint$/,'_link')
  return {...model.joints[link],node:body.getObjectByName(link)}
 })
 function shape(parent,geo,color,pos,flat=false){
  const mat=flat?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.48,metalness:.32})
  const obj=new T.Mesh(geo,mat)
  obj.position.copy(pos);parent.add(obj);return obj
 }
 const box=(g,x,y,z,w,h,d,c,flat)=>shape(g,new T.BoxGeometry(w,h,d),c,vec(x,y,z),flat)
 const ball=new T.SphereGeometry(1,12,8)
 function dot(parent,color,r,p=vec()){
  const m=shape(parent,ball,color,p,true)
  m.scale.setScalar(r);return m
 }
 function line(parent,points,color,alpha=.55){
  const m=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false}))
  parent.add(m);return m
 }
 function ring(parent,r,c,p){
  const o=shape(parent,new T.RingGeometry(r-.004,r,64),c,p,true)
  o.material.side=T.DoubleSide
  return o
 }
 // An outline of the selected link keeps its starting pose during the final motion.
 const ghost=shape(decor,new T.SphereGeometry(.001),orange,vec(),true)
 const placeholder=ghost.geometry
 ghost.material.transparent=true;ghost.material.opacity=.16;ghost.material.depthWrite=false;ghost.material.depthTest=false;ghost.renderOrder=1
 ghost.matrixAutoUpdate=false
 let ghostFrame,ghostJoint,ghostYaw
 const grid=new T.GridHelper(6,40,0x325565,0x203649)
 grid.position.set(0,-.71,0);grid.rotation.x=.18
 grid.material.transparent=true;grid.material.opacity=.52
 decor.add(grid)
 for(const x of [-1.03,.96]){
  const base=ring(decor,x<0?.61:.79,x<0?blue:purple,vec(x,-.7,0))
  base.rotation.x=1.38;base.material.transparent=true;base.material.opacity=.46
 }
 // The board and the enlarged network share one controller enclosure.
 const board=new T.Group()
 decor.add(board)
 board.position.set(.9,.38,0)
 const pcb=0x145553
 box(board,0,0,0,1.14,.47,.055,pcb)
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.084
  box(board,x,-.225,.04,.036,.055,.01,0xecc17b)
  box(board,x,0,.033,.005,.38,.006,0x37a094)
 }
 for(const s of [-1,1]){
  for(const y of [-.14,0,.14])box(board,.48*s,y,.077,.14,.10,.10,0xa5bece)
  for(const y of [-.12,.12])box(board,.316*s,y,.067,.095,.15,.058,0x132334)
 }
 box(board,0,0,.065,.51,.36,.065,0x0b1621)
 for(let i=-5;i<=5;i++)box(board,i*.041,0,.125,.021,.31,.095,0x52728c)
 for(let i=0;i<4;i++)dot(board,i===0?lime:blue,.013,vec(.28+i*.035,-.2,.049))
 const net=new T.Group()
 decor.add(net)
 net.position.set(.96,-.29,.21)
 const layers=[6,8,7,6,5].map((n,k)=>Array.from({length:n},(_,i)=>{
  const p=vec((k-2)*.314,(i-(n-1)/2)*.062,Math.sin(i*2.7+k)*.092)
  const o=shape(net,new T.OctahedronGeometry(.023),k===0?blue:k===4?lime:purple,p,true)
  return o
 }))
 const edges=[]
 layers.slice(1).forEach((layer,k)=>layer.forEach(a=>layers[k].forEach(b=>edges.push(a.position,b.position))))
 const wires=new T.LineSegments(new T.BufferGeometry().setFromPoints(edges),new T.LineBasicMaterial({color:purple,transparent:true,opacity:.2}))
 net.add(wires)
 const hub=vec(),imu=vec(),boardIn=vec(.38,.37,.11),input=vec(.33,-.29,.22),output=vec(1.59,-.29,.22)
 const dots=names.concat('imu').map(()=>({
  cap:dot(decor,blue,.018),pulse:dot(decor,blue,.014),path:line(decor,[vec(),vec(),vec()],blue)
 }))
 const core=dot(decor,blue,.04),halo=ring(decor,.081,blue,vec()),focus=ring(decor,.06,orange,vec())
 const packet=new T.Group()
 decor.add(packet)
 const shell=box(packet,0,0,0,.205,.135,.064,blue,true)
 shell.material.transparent=true;shell.material.opacity=.32
 const outline=new T.LineSegments(new T.EdgesGeometry(shell.geometry),new T.LineBasicMaterial({color:blue}))
 packet.add(outline)
 const strips=[0,1,2].map(i=>box(packet,-.014,.033-i*.033,.036,.132-.023*i,.010,.008,blue,true))
 const routes=[blue,purple,lime,lime].map(c=>line(decor,Array.from({length:41},()=>vec()),c))
 const sparks=Array.from({length:12},()=>dot(decor,purple,.014))
 const pins=['R1 · 24 giunti + IMU','Controller','Policy','', '', ''].map(t=>{
  const tag=document.createElement('span')
  tag.className='jrPin';tag.textContent=t;host.append(tag);return tag
 })
 function label(k,p,t,c){
  const tag=pins[k],v=p.clone().project(camera)
  tag.style.left=(v.x+1)*50+'%';tag.style.top=(1-v.y)*50+'%'
  tag.hidden=t===''
  if(t!==undefined&&tag.textContent!==t)tag.textContent=t
  if(k===3||k===5){
   const pad=tag.offsetWidth/2+6
   tag.style.left=Math.max(pad,Math.min(width-pad,(v.x+1)*width/2))+'px'
   tag.style.top=Math.max(16,Math.min(height-16,(1-v.y)*height/2))+'px'
  }
  tag.style.color=c||'#dcebf6'
 }
 let width=0,height=0,yaw=-1.12,lastX,origin
 const canvas=renderer.domElement
 canvas.onpointerdown=e=>{
  origin=[e.clientX,e.clientY];lastX=e.clientX
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointerup=e=>{
  if(!origin||Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>5)return
  const rect=canvas.getBoundingClientRect()
  let nearest=-1,distance=18
  dots.slice(0,names.length).forEach(({cap},i)=>{
   const p=cap.position.clone().project(camera)
   const d=Math.hypot((p.x+1)*width/2+rect.left-e.clientX,(1-p.y)*height/2+rect.top-e.clientY)
   if(d<distance){nearest=i;distance=d}
  })
  if(nearest>=0)selectJoint(nearest)
 }
 canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)){
   yaw+=(e.clientX-lastX)*.013;lastX=e.clientX
   repaint()
  }
 }
 const quat=f=>new T.Quaternion(...f.root.slice(4),f.root[3]).normalize()
 let previous
 function repaint(){if(previous)render(...previous)}
 function render(a,b,j,k,t,hostName,netName,tagText,datum){
  previous=[a,b,j,k,t,hostName,netName,tagText,datum]
  if(width!==host.clientWidth||height!==host.clientHeight){
   width=host.clientWidth;height=host.clientHeight
   if(!width||!height)return
   renderer.setSize(width,height,false)
   const w=Math.max(3.78,2.02*width/height),h=w*height/width
   Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  net.visible=neural
  const motion=k===7?ease(clamp(t*1.35)):0
  rig.rotation.y=yaw
  function pose(motion){
   body.position.set((b.root[0]-a.root[0])*motion,(b.root[1]-a.root[1])*motion,mix(a.root[2],b.root[2],motion)-.70)
   body.quaternion.copy(quat(a)).slerp(quat(b),motion)
   joints.forEach(({node,axis,base},i)=>node.quaternion.copy(base).multiply(new T.Quaternion().setFromAxisAngle(axis,mix(a.q[i],b.q[i],motion))))
   rig.updateMatrixWorld(true)
  }
  ghost.visible=false
  if(k===7){
   const mesh=joints[j].node.children.find(o=>o.isMesh)
   if(mesh){
    if(ghostFrame!==a||ghostJoint!==j||ghostYaw!==yaw){
     pose(0)
     ghost.geometry=mesh.geometry
     ghost.matrix.copy(mesh.matrixWorld)
     ghost.matrixWorldNeedsUpdate=true
     ghostFrame=a;ghostJoint=j;ghostYaw=yaw
    }
    ghost.visible=true
   }
  }
  pose(motion)
  body.localToWorld(hub.set(0,0,.12));body.localToWorld(imu.set(0,0,.025))
  hub.z=.56;imu.z=.55
  const returning=k>=5,color=returning?lime:blue
  const points=joints.map(({node})=>node.getWorldPosition(vec()))
  points.push(imu)
  const spread=k===6||k===0
  dots.forEach(({cap,pulse,path},i)=>{
   const p=points[i];p.z=.51
   const c=i===j?orange:i===24?purple:color
   cap.material.color.setHex(c);cap.position.copy(p);cap.scale.setScalar(i===j?.033:i===24?.026:.014)
   cap.visible=k<7||i===j
   const mid=vec(p.x,mix(p.y,hub.y,.56),.52)
   path.geometry.setFromPoints([p,mid,hub])
   path.frustumCulled=false;path.material.color.setHex(c)
   path.material.opacity=i===j?.98:.32
   path.visible=pulse.visible=spread&&(k===0||i!==24)
   pulse.material.color.setHex(c)
   pulse.scale.setScalar(i===j?.026:.014)
   const phase=clamp((t-(i%5)*.045)*1.28)
   const f=k===6?1-phase:phase
   pulse.position.lerpVectors(f<.5?p:mid,f<.5?mid:hub,f<.5?f*2:f*2-1)
   pulse.position.z=.6
  })
  focus.position.copy(points[j]);focus.position.z=.62
  focus.scale.setScalar(1+.12*Math.sin(t*12))
  core.position.copy(hub);core.material.color.setHex(color)
  halo.position.copy(hub);halo.material.color.setHex(color)
  halo.scale.setScalar(.85+.2*Math.sin(t*15))
  core.visible=halo.visible=k!==7
  const curves=[
   new T.CubicBezierCurve3(hub,vec(-.63,.65,.6),vec(-.15,.42,.3),boardIn),
   new T.CubicBezierCurve3(boardIn,vec(.06,.3,.2),vec(.08,-.24,.2),input),
   new T.CubicBezierCurve3(boardIn,vec(-.02,-.40,.33),vec(-.64,-.51,.65),hub),
   new T.CubicBezierCurve3(output,vec(1.86,-.15,.26),vec(1.77,.32,.21),vec(1.42,.37,.11))
  ]
  routes.forEach((route,i)=>{
   route.visible=neural||i===0||i===2
   route.geometry.setFromPoints(curves[i].getPoints(40));route.frustumCulled=false
   route.material.opacity=k===[1,2,5,4][i]?.98:.23
  })
  board.rotation.set(-.37,.19+.11*Math.sin((k+t)*1.3),-.04)
  net.rotation.y=.14*Math.sin(k+t);net.updateMatrix()
  wires.material.opacity=k===3?.46:.16
  layers.forEach((layer,i)=>layer.forEach(o=>{
   const level=k===3?Math.max(0,1-Math.abs(t*5-i-.5)):k===4&&i===4?1:0
   o.scale.setScalar(.78+level*.84)
   o.material.color.setHex(i===0?blue:i===4?lime:purple).multiplyScalar(.48+level*1.15)
  }))
  sparks.forEach((s,i)=>{
   s.visible=neural&&k>=2&&k<=4
   const f=clamp(t*1.24-i*.02)
   if(k===2)s.position.copy(curves[1].getPoint(f)).lerp(layers[0][i%6].position.clone().applyMatrix4(net.matrix),f**4)
   if(k===3){
    const u=f*4,l=Math.min(3,Math.floor(u))
    const pick=h=>layers[h][i%layers[h].length].position
    s.position.lerpVectors(pick(l),pick(l+1),u-l).applyMatrix4(net.matrix)
   }
   if(k===4){
    s.position.copy(layers[4][i%5].position).applyMatrix4(net.matrix)
    s.position.lerp(curves[3].getPoint(f),clamp(f*4))
   }
   s.material.color.setHex(k===4?lime:purple)
  })
  packet.visible=k===1||k===5
  packet.position.copy(curves[k===1?0:2].getPoint(ease(clamp((t-.05)*1.12))))
  packet.rotation.set(-.25,.35*Math.sin(t*6),.07)
  for(const o of [shell,outline,...strips])o.material.color.setHex(color)
  packet.scale.setScalar(.78+.22*Math.sin(t*Math.PI))
  label(0,vec(-1.03,.84,0))
  label(1,vec(.92,.84,0),hostName,'#72ddff')
  label(2,vec(.98,.04,0),netName,'#c4b1ff')
  label(3,packet.position.clone().add(vec(0,k===1?.18:-.17,0)),packet.visible?(k===1?'LowState → ':'← LowCmd ')+datum:'',returning?'#bdff50':'#72ddff')
  const movingAngle=mix(a.q[j],b.q[j],motion)
  label(4,vec(-1.03,-.87,0),k===7?movingAngle.toFixed(5).replace('.',',')+' rad':tagText,'#ffb25d')
  const carrier=k===0||k===6?dots[j].pulse.position:k===2?curves[1].getPoint(t):k===4?curves[3].getPoint(t):vec(mix(.32,1.58,t),-.29,.2)
  label(5,carrier.clone().add(vec(k===0||k===6?.35:0,k===0||k===6?.10:.135,0)),[0,2,3,4,6].includes(k)&&neural?datum:'',k===6?'#bdff50':k===0?'#ffbf6b':'#dfceff')
  renderer.render(scene,camera)
 }
 const observer=new ResizeObserver(repaint);observer.observe(host)
 return {render,dispose(){
  observer.disconnect()
  ghost.geometry=placeholder
  decor.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  renderer.dispose()
  renderer.forceContextLoss()
  host.replaceChildren()
 }}
}
