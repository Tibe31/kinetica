import * as T from 'three'

// Clone before adding helpers so the estimate shares geometry but never materials.
export function overlays(scene,body,nodes){
 const ghost=body.clone()
 const blue=new T.MeshPhongMaterial({color:0x24dafa,emissive:0x054077,transparent:true,opacity:.43,depthWrite:false})
 ghost.traverse(obj=>{if(obj.isMesh)obj.material=blue})
 const pairs=Object.values(nodes).map(node=>[node,ghost.getObjectByName(node.name)])
 const mesh=(shape,color)=>new T.Mesh(shape,new T.MeshBasicMaterial({color}))
 const ball=mesh(new T.SphereGeometry(.029,24,16),0xffab5c)
 ball.renderOrder=6
 ball.material.depthTest=false
 const support=new T.Group(),map=new T.Group()
 const slab=mesh(new T.BoxGeometry(.25,.2,.01),0x447f63)
 const com=mesh(new T.SphereGeometry(.026),0x58dcff),zmp=mesh(new T.SphereGeometry(.025),0xffad68)
 support.add(slab,com,zmp)
 const barriers=[0,1,-1].map(y=>{
  const box=mesh(new T.BoxGeometry(.37,.37,.45),0xbb6845)
  box.position.set(0,y*.5,.225)
  map.add(box)
  return box
 })
 const dots=Array.from({length:7},()=>{
  const dot=mesh(new T.SphereGeometry(.043),0xbdff50)
  map.add(dot)
  return dot
 })
 const vector=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),.2,0xffad68)
 const fixed=new T.Group()
 for(const sign of [-1,1]){
  const bar=mesh(new T.BoxGeometry(.012,.43,.01),0xffad68)
  bar.position.set(sign*.125,0,.01)
  fixed.add(bar)
 }
 scene.add(ghost,ball,support,map,vector,fixed)
 const vertical=new T.Vector3(0,0,1)
 return (f,guides)=>{
  ghost.visible=f.ghost!=null&&guides
  if(ghost.visible){
   for(const [a,b] of pairs)b.quaternion.copy(a.quaternion)
   ghost.position.copy(body.position)
   ghost.position.x+=f.ghost
   ghost.quaternion.copy(body.quaternion)
   if(f.yawError!=null)ghost.rotateOnWorldAxis(vertical,f.yawError)
  }
  fixed.visible=!!f.globalPose&&guides
  vector.visible=!!f.velocity&&guides&&Math.abs(f.velocity)>.001
  if(vector.visible){
   nodes.left_wrist_roll.getWorldPosition(vector.position)
   vector.setDirection(new T.Vector3(Math.sign(f.velocity),0,0))
   vector.setLength(.4*Math.abs(f.velocity),.024,.016)
  }
  ball.visible=!!f.wristGoal
  if(f.wristGoal)ball.position.fromArray(f.wristGoal)
  support.visible=!!f.balance&&guides
  if(f.balance){
   com.position.set(.13,f.balance.x,f.balance.height)
   zmp.position.set(.13,f.balance.zmp,.04)
  }
  map.visible=!!f.map
  if(f.map){
   const {x,y,yaw,path,side}=f.map
   body.position.set((x-2)*.5,y*.5,.74)
   body.rotation.set(0,0,yaw)
   dots.forEach((dot,i)=>dot.position.set((path[i][0]-2)*.5,path[i][1]*.5,.03))
   dots.forEach(dot=>dot.visible=guides)
   barriers.forEach((box,i)=>box.visible=i===0||i===side)
  }
 }
}
