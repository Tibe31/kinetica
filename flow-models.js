import * as T from 'three'
import {SVGRenderer} from 'three/addons/renderers/SVGRenderer.js'

// Render on interaction only. Both drawings are schematic, independent of the physics scene.
export function model(host,network){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,1.8,-1.8,.1,30)
 camera.position.z=10
 const renderer=new SVGRenderer()
 renderer.setSize(150,90)
 renderer.setPrecision(1)
 renderer.domElement.setAttribute('aria-hidden','true')
 host.append(renderer.domElement)
 const light=new T.DirectionalLight(0xffffff,2.4)
 light.position.set(-3,5,6)
 scene.add(light,new T.AmbientLight(0xffffff,1.15))
 const group=new T.Group()
 scene.add(group)
 const cyan=0x5bddff,lime=0xbaff50,slate=0x456080
 function mesh(geo,color,x,y,z){
  const obj=new T.Mesh(geo,new T.MeshLambertMaterial({color}))
  obj.position.set(x,y,z);group.add(obj);return obj
 }
 if(network){
  const layers=[4,5,5,3].map((n,k)=>Array.from({length:n},(_,i)=>{
   const p=new T.Vector3((k-1.5)*1.32,(i-(n-1)/2)*.61,k%2?.45:-.45)
   mesh(new T.OctahedronGeometry(.17),[cyan,0x939aff,0x939aff,lime][k],p.x,p.y,p.z)
   return p
  }))
  const edges=[]
  layers.slice(1).forEach((layer,k)=>layer.forEach(a=>layers[k].forEach(b=>edges.push(a,b))))
  group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(edges),new T.LineBasicMaterial({color:0x829cdb,transparent:true,opacity:.48})))
 }else{
  mesh(new T.BoxGeometry(4.1,2.4,.15),0x198762,0,0,0)
  mesh(new T.BoxGeometry(1.7,1.65,.24),0x111d29,0,0,.18)
  for(let n=-3;n<=3;n++)mesh(new T.BoxGeometry(.115,1.53,.32),slate,n*.22,0,.4)
  for(const x of [-1.52,1.52]){
   for(const y of [-.65,0,.65])mesh(new T.BoxGeometry(.68,.46,.39),0xc9dcec,x,y,.23)
  }
  for(let n=-4;n<=4;n++)mesh(new T.BoxGeometry(.1,.18,.12),n%2?lime:cyan,n*.19,-1,.12)
 }
 function render(angle){
  group.rotation.set(network?-.15:-.38,angle,.04)
  renderer.render(scene,camera)
  renderer.domElement.style.background='transparent'
 }
 render(-.32)
 host.onpointermove=e=>{
  if(e.pointerType!=='mouse')return
  const rect=host.getBoundingClientRect()
  render((e.clientX-rect.left)/rect.width*1.6-.8)
 }
 host.onpointerleave=()=>render(-.32)
}
