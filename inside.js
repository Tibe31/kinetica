import * as T from 'three'
const V=T.Vector3
function offset(name) {
 const side=name.startsWith('left')?1:-1
 const group=name.replace(/^(left|right)_/,'').replace('_link','')
 const entries={
  camera:[.26,0,.24],head_yaw:[0,0,.26],head_pitch:[0,0,.12],
  waist_yaw:[-.36,0,.08],waist_roll:[-.16,0,.03],pelvis:[-.24,0,-.04],
  imu_in_pelvis:[.22,0,-.04],
  shoulder_pitch:[0,.16,.12],shoulder_roll:[0,.25,.07],shoulder_yaw:[0,.33,.02],
  elbow:[0,.40,-.05],wrist_roll:[0,.49,-.13],
  hip_pitch:[0,.09,-.05],hip_roll:[0,.15,-.09],hip_yaw:[0,.19,-.13],
  knee:[0,.24,-.19],ankle_pitch:[0,.25,-.27],ankle_roll:[0,.26,-.33]
 }
 const [x,y,z]=entries[group]||[group.includes('_A')?.12:-.12,.24,-.2]
 return new V(x,y*side,z)
}
export function assembly(nodes,joints,root) {
 const parts=[], rotors=[], lines=[]
 const material=color=>new T.MeshStandardMaterial({color,metalness:.45,roughness:.36})
 const amber=material(0xff9b32), graphite=material(0x263344), green=material(0xa6ff55)
 const group=new T.Group()
 root.add(group)
 const bar=new T.CylinderGeometry(.006,.006,1,8)
 const wire=new T.LineBasicMaterial({color:0x9de8d4,transparent:true,opacity:.38})
 for(const [name,node] of Object.entries(nodes)){
  const mesh=node.children.find(c=>c.isMesh)
  if(mesh){
   const sensor=/camera|imu/.test(name)
   if(sensor)mesh.material=material(0x42ebff)
   const line=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),wire)
   line.frustumCulled=false;node.add(line);lines.push(line)
   parts.push({node,mesh,line,shift:offset(name),sensor})
  }
  if(joints[name]){
   const hub=new T.Group()
   hub.quaternion.setFromUnitVectors(new V(0,1,0),joints[name].axis)
   for(const [r,h,m] of [[.027,.04,graphite],[.028,.018,amber],[.017,.049,amber],[.009,.055,graphite]]){
    hub.add(new T.Mesh(new T.CylinderGeometry(r,r,h,24),m))
   }
   hub.name='Asse · '+name
   hub.userData.note='Rappresentazione schematica del giunto'
   node.add(hub);rotors.push(hub)
   const bone=new T.Mesh(bar,graphite)
   bone.position.copy(node.position).multiplyScalar(.5)
   bone.quaternion.setFromUnitVectors(new V(0,1,0),node.position.clone().normalize())
   bone.scale.y=node.position.length()
   bone.name='Catena cinematica'
   bone.userData.note='Collegamento schematico fra due assi'
   node.parent.add(bone);rotors.push(bone)
  }
 }
 function block(parent,x,y,z,w,d,h,mat){
  const m=new T.Mesh(new T.BoxGeometry(w,d,h),mat)
  m.position.set(x,y,z);parent.add(m)
 }
 const card=new T.Group(),battery=new T.Group()
 card.name='Scheda elettronica';battery.name='Batteria'
 card.userData.note='Schema illustrativo · elaborazione dei dati'
 battery.userData.note='Schema illustrativo · alimentazione'
 group.add(card,battery)
 block(card,0,0,0,.012,.14,.12,material(0x157360))
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)
  block(card,.012,.031*i-.046,.036*j-.036,.012,.022,.025, i===1?amber:graphite)
 for(let i=0;i<15;i++)block(card,.009,.008*i-.056,-.055,.006,.003,.009,amber)
 block(battery,0,0,0,.085,.14,.11,graphite)
 for(let i=0;i<6;i++)block(battery,.043,.021*i-.052,0,.008,.015,.082,green)
 const inverse=new T.Quaternion(),q=new T.Quaternion()
 return amount=>{
  const on=amount>.001
  group.visible=on
  card.position.set(.03+.18*amount,0,.215)
  battery.position.set(.045+.39*amount,0,.087)
  for(const m of rotors)m.visible=on
  for(const l of lines)l.visible=on
  root.updateMatrixWorld(true)
  root.getWorldQuaternion(q)
  for(const {node,mesh,line,shift,sensor} of parts){
   if(sensor)mesh.visible=on
   node.getWorldQuaternion(inverse).invert().multiply(q)
   mesh.position.copy(shift).multiplyScalar(amount).applyQuaternion(inverse)
   const pos=line.geometry.attributes.position
   pos.setXYZ(1,...mesh.position.toArray());pos.needsUpdate=true
  }
 }
}
