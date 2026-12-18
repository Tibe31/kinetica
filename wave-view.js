import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

// Both panes use the same camera and geometry. Only pose and diagnostics change.
export function waveView(host,{body,joints}){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
 const canvas=renderer.domElement
 host.prepend(canvas)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.02,30)
 cam.up.set(0,0,1)
 const robot=body.clone()
 const light=new T.DirectionalLight(0xfffaf0,2.1)
 light.position.set(3,-2,5)
 const floor=new T.GridHelper(12,80,0x43788b,0x20404e)
 floor.rotation.x=Math.PI/2
 scene.add(robot,light,floor,new T.HemisphereLight(0xffffff,0x8eabbc,1.9))
 const controls=new OrbitControls(cam,canvas)
 controls.enablePan=false
 controls.minDistance=1.1;controls.maxDistance=5;controls.maxPolarAngle=1.62
 const dots=[]
 const geom=new T.SphereGeometry(.023,12,10)
 function point(color){
  const m=new T.Mesh(geom,new T.MeshBasicMaterial({color,depthTest:false}))
  m.renderOrder=5;scene.add(m);dots.push(m);return m
 }
 const com=point(0xbdff50),footprint=point(0xbdff50),focus=point(0xffa253)
 const nodes=Object.entries(joints).map(([name,j])=>[robot.getObjectByName(name),j,name.replace('_link','_joint')])
 const channels=Array.from({length:24},()=>point(0x64dfff))
 let views=[],markers=true,selected=19,mode=''
 function render(){
  if(!views.length||!host.clientWidth)return
  const w=host.clientWidth/views.length,h=host.clientHeight
  cam.aspect=w/h;cam.updateProjectionMatrix()
  renderer.setScissorTest(true)
  views.forEach(({f,run},index)=>{
   robot.position.set(0,0,f[2])
   robot.quaternion.set(f[4],f[5],f[6],f[3]).normalize()
   floor.position.set(-f[0],-f[1],0)
   for(const [node,j,name] of nodes){
    const i=run.names.indexOf(name)
    node.quaternion.copy(j.base).multiply(new T.Quaternion().setFromAxisAngle(j.axis,i<0?0:f[7+i]))
   }
   robot.updateMatrixWorld(true)
   for(const [node,,name] of nodes){
    const i=run.names.indexOf(name)
    if(i<0)continue
    if(i===selected)node.getWorldPosition(focus.position)
    const mark=channels[i]
    mark.visible=!!mode
    if(mode){
     node.getWorldPosition(mark.position)
     const arm=i>=14,override=mode==='hybrid'?arm:mode!=='full'&&run.arm.includes(i)
     mark.material.color.set(override?0xffab62:0x5bddff)
    }
   }
   com.position.set(f[34],f[35],f[2]+f[36])
   footprint.position.set(f[34],f[35],.015)
   com.visible=footprint.visible=focus.visible=markers&&!mode
   renderer.setViewport(w*index,0,w,h);renderer.setScissor(w*index,0,w,h)
   renderer.render(scene,cam)
  })
 }
 function reset(){
  cam.position.set(2.73,-.60,1.02)
  controls.target.set(0,0,.67)
  controls.update()
 }
 function resize(){
  if(!host.clientWidth)return
  renderer.setSize(host.clientWidth,host.clientHeight,false)
  reset();render()
 }
 reset();controls.addEventListener('change',render)
 const observer=new ResizeObserver(resize);observer.observe(host);resize()
 return {
  draw(v,i,show,colors){views=v;selected=i;markers=show;mode=colors;render()},
  reset,
  close(){
   observer.disconnect();controls.dispose();canvas.remove();geom.dispose()
   dots.forEach(m=>m.material.dispose());floor.dispose();renderer.dispose();renderer.forceContextLoss()
  }
 }
}
