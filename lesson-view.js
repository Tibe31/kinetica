import {overlays} from './lesson-overlays.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

// Reuse one WebGL context across modules. The main viewer keeps its own pose.
let view
const V=T.Vector3
function create({body,joints}){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.02,20)
 camera.up.set(0,0,1)
 scene.add(body,new T.HemisphereLight(0xeeffff,0x8292a3,1.75))
 const light=new T.DirectionalLight(0xfffaff,2.4)
 light.position.set(3,3,5);scene.add(light)
 const grid=new T.GridHelper(6,40,0x628a92,0x23404b)
 grid.rotation.x=Math.PI/2;scene.add(grid)
 const axes=[new T.AxesHelper(.18),new T.AxesHelper(.16)]
 axes.forEach(a=>{a.material.depthTest=false;a.renderOrder=2})
 const names=Object.keys(joints)
 const nodes=Object.fromEntries(names.map(name=>[name.replace('_link',''),body.getObjectByName(name)]))
 const overlay=overlays(scene,body,nodes)
 const frame=new T.Group()
 frame.add(axes[0]);scene.add(frame)
 nodes.left_wrist_roll.add(axes[1])
 const trailGeometry=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(303),3)
 trailGeometry.setAttribute('position',positions)
 const trail=new T.Line(trailGeometry,new T.LineBasicMaterial({color:0x58dcff,depthTest:false}))
 trail.frustumCulled=false;trail.renderOrder=3;scene.add(trail)
 const mark=new T.Mesh(new T.SphereGeometry(.027,16,12),new T.MeshBasicMaterial({color:0xbdff50,depthTest:false}))
 mark.renderOrder=5;scene.add(mark)
 const objects=[0xff314c,0x236bff].map(color=>{
  const ball=new T.Mesh(new T.SphereGeometry(.062,24,16),new T.MeshStandardMaterial({color,roughness:.5}))
  ball.visible=false
  scene.add(ball)
  return ball
 })
 const arrows=[0x58dcff,0xffac60,0xbdff50].map(c=>{
  const arrow=new T.ArrowHelper(new V(0,0,1),new V(),.3,c)
  for(const obj of arrow.children){obj.material.depthTest=false;obj.renderOrder=4}
  scene.add(arrow);return arrow
 })
 let drag,active,moveTarget
 const canvas=renderer.domElement,ray=new T.Raycaster(),plane=new T.Plane()
 function point(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
  return ray.ray.intersectPlane(plane,new V())
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!active?.wristGoal||active.pick||!moveTarget)return
  plane.set(new V(0,1,0),-active.wristGoal[1])
  const p=point(e)
  if(!p||p.distanceTo(new V(...active.wristGoal))>.055)return
  e.stopImmediatePropagation()
  drag=e.pointerId
  canvas.setPointerCapture(drag)
 })
 canvas.addEventListener('pointermove',e=>{
  if(drag!==e.pointerId||!active?.origin)return
  const p=point(e)
  if(p)moveTarget(Math.round((p.x-active.origin[0])*100),Math.round((p.z-active.origin[2])*100))
 })
 canvas.addEventListener('lostpointercapture',()=>{drag=undefined})
 const controls=new OrbitControls(camera,renderer.domElement)
 controls.enablePan=false;controls.enableZoom=false
 controls.minPolarAngle=.3;controls.maxPolarAngle=2.8
 function render(){renderer.render(scene,camera)}
 controls.addEventListener('change',render)
 function pose(f){
  if(f.base){
   const [,,z,w,x,y,r]=f.base
   body.position.set(0,0,z)
   body.quaternion.set(x,y,r,w).normalize()
  }else{body.position.set(0,0,.74);body.quaternion.identity()}
  for(const [name,node] of Object.entries(nodes)){
   const joint=joints[name+'_link']
   const value=f.angles[name]??(f.base?0:joint.initial)
   node.quaternion.copy(joint.base)
   node.rotateOnAxis(joint.axis,value)
  }
  body.updateMatrixWorld(true)
 }
 function reset(frames,resetCamera){
  const first=frames[0]
  if(resetCamera){
   controls.target.set(0,0,first.base ? .62 : .92)
   camera.position.set(1.95,first.base?1.55:1.05,first.base?1.05:1.32)
   if(first.yawError!=null){controls.target.set(0,0,.7);camera.position.set(-1.5,-1.05,2.7)}
   else if(first.ghost!=null){controls.target.set(0,0,.62);camera.position.set(.65,-2.62,1.12)}
   else if(first.wristGoal){controls.target.set(.2,.1,.86);camera.position.set(.69,1.57,1.23)}
   else if(first.map){controls.target.set(0,0,.32);camera.position.set(0,-2.25,4.7)}
   else if(first.balance){controls.target.set(0,0,.62);camera.position.set(2.6,.5,1.34)}
   else if(first.redLeft!=null){controls.target.set(.12,0,.76);camera.position.set(-1.97,0,2.1)}
   else if(!first.base)camera.position.lerp(controls.target,.19)
   controls.update()
  }
  grid.visible=!!(first.base||first.map||first.balance)
  trail.visible=!!first.trace
  if(trail.visible){
   const p=new V()
   frames.forEach((f,i)=>{
    pose(f);nodes.left_wrist_roll.getWorldPosition(p);positions.setXYZ(i,p.x,p.y,p.z)
   })
   positions.needsUpdate=true
  }
 }
 function draw(f,k,guides){
  pose(f)
  active=f
  if(f.globalPose)body.position.set(...f.base.slice(0,3))
  grid.position.x=-(f.displacement??0)
  overlay(f,guides)
  frame.position.copy(body.position)
  axes.forEach(a=>a.visible=guides&&!!f.trace)
  trail.visible=guides&&!!f.trace
  trailGeometry.setDrawRange(0,k+1)
  objects.forEach((ball,i)=>{
   ball.visible=f.redLeft!=null
   ball.position.set(.59,(f.redLeft===(i===0)?1:-1)*.33,.98)
  })
  mark.visible=guides&&f.ghost==null&&!f.map&&!f.balance&&(!f.wristGoal||new V(...f.wristGoal).distanceTo(nodes.left_wrist_roll.getWorldPosition(new V()))>.027)
  nodes[f.joint].getWorldPosition(mark.position)
  arrows.forEach((arrow,i)=>{
   arrow.visible=false
   if(!guides)return
   if(i<2&&f.feet?.[i]>1){
    const p=f.centers[i]
    arrow.position.set(p[0]-f.base[0],p[1]-f.base[1],p[2])
    arrow.setDirection(new V(0,0,1))
    arrow.setLength(Math.min(.67,f.feet[i]*.0013),.044,.022)
    arrow.visible=true
   }
   if(i===2&&Math.abs(f.torque)>.005){
    const axis=joints[f.joint+'_link'].axis.clone().transformDirection(nodes[f.joint].matrixWorld)
    arrow.position.copy(mark.position)
    arrow.setDirection(axis.multiplyScalar(Math.sign(f.torque)))
    arrow.setLength(.065+Math.min(.34,Math.abs(f.torque)*.018),.045,.025)
    arrow.visible=true
   }
  })
  render()
 }
 function resize(width,height){
  if(width<1||height<1)return
  camera.aspect=width/height
  camera.zoom=Math.min(1,camera.aspect/.86)
  camera.updateProjectionMatrix();renderer.setSize(width,height,false);render()
 }
 return {canvas,draw,reset,resize,onMove(fn){moveTarget=fn;drag=undefined}}
}

export function mountView(container,model){
 view??=create(model)
 container.replaceChildren(view.canvas)
 const size=new ResizeObserver(([entry])=>view.resize(entry.contentRect.width,entry.contentRect.height))
 size.observe(container)
 return {...view,close(){size.disconnect();view.onMove(null);view.canvas.remove()}}
}
