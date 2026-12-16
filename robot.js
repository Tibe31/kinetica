import {inspect} from './inspect.js'
import {deck} from './deck.js'
import * as T from 'three'
import {STLLoader} from 'three/addons/loaders/STLLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s)
const view=$('#view'), stage=$('#stage'), pose=$('#pose')
const vec=s=>s.split(' ').map(Number)
export async function robot(open){
 const xml=new DOMParser().parseFromString(window.offlineModel?.xml ?? await (await fetch('/assets/R1.urdf')).text(),'application/xml')
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(28,1,.01,30)
 camera.up.set(0,0,1)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 stage.append(renderer.domElement)
 const controls=new OrbitControls(camera,renderer.domElement)
 controls.enablePan=false; controls.enableZoom=false
 controls.minPolarAngle=.25;controls.maxPolarAngle=2.8
 const nodes={}, joints={}, loader=new STLLoader()
 for(const l of xml.querySelectorAll('link[name]'))nodes[l.getAttribute('name')]=new T.Group()
 for(const j of xml.querySelectorAll('joint')){
  const name=j.querySelector('child').getAttribute('link'),node=nodes[name],o=j.querySelector('origin')
  nodes[j.querySelector('parent').getAttribute('link')].add(node)
  node.position.fromArray(vec(o.getAttribute('xyz')))
  node.rotation.set(...vec(o.getAttribute('rpy')),'ZYX')
  if(j.getAttribute('type')==='revolute'){
   const lim=j.querySelector('limit'), base=node.quaternion.clone(), axis=new T.Vector3(...vec(j.querySelector('axis').getAttribute('xyz')))
   const initial=name.includes('shoulder_roll')?(name.startsWith('left')?.52:-.52):name.includes('elbow')?1.05:0
   joints[name]={node,axis,base,initial,min:+lim.getAttribute('lower'),max:+lim.getAttribute('upper'),set(v){this.value=v;node.quaternion.copy(base);node.rotateOnAxis(axis,v)}}
   joints[name].set(initial)
  }
 }
 await Promise.all([...xml.querySelectorAll('link > visual')].map(async l=>{
  const name=l.parentElement.getAttribute('name'),file=l.querySelector('mesh')?.getAttribute('filename')
  if(!file)return
  const geo=await loadMesh(loader,file.split('/').pop())
  const dark=/head_pitch|hip_roll|waist_roll|ankle_pitch|shoulder_(roll|yaw)|wrist/.test(name)
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:dark?0x30363c:0xe6eaf0,metalness:.28,roughness:.48}))
  if(name==="head_yaw_link")mesh.material.onBeforeCompile=s=>{s.vertexShader="varying vec3 localPos;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nlocalPos=position;");s.fragmentShader="varying vec3 localPos;\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\nif(localPos.x>0.045 && abs(localPos.z+0.013)<0.036)diffuseColor.rgb=vec3(0.012,0.02,0.025);")};nodes[name].add(mesh)
 }))
 for(const [name,node] of Object.entries(nodes))node.name=name
 const root=nodes.pelvis_link;scene.add(root)
 const box=new T.Box3().setFromObject(root)
 root.position.z=-box.getCenter(new T.Vector3()).z
 scene.add(new T.HemisphereLight(0xeeffff,0x8493a3,1.35))
 for(const [x,y,z,c,p] of [[3,-4,4,0xffffff,2.4],[-3,2,2,0xdbffbb,3],[1,4,1,0xafdeff,1.1]]){
  const light=new T.DirectionalLight(c,p);light.position.set(x,y,z);scene.add(light)
 }
 const pins=[['camera','Visione',1,1],['right_shoulder_pitch','Spalla',-1,0],['waist_yaw','Torso',1,0],['right_knee','Ginocchio',-1,0],['left_ankle_roll','Caviglia',1,2]]
 $('#pins').innerHTML=pins.map(([n,t,d])=>'<button class="pin '+(d<0?'left':'')+'" title="'+t+'"><b></b><span>'+t+'</span></button>').join('')
 const buttons=[...document.querySelectorAll('.pin')]
 buttons.forEach((b,i)=>b.onclick=()=>open(pins[i][3],pins[i][0]+'_link'))
 let lab;let zoom=1,dirty=true
 function update(){dirty=true}
 function reset(side){
  camera.position.set(side==='left'||side==='right'?2.15:2.85,side==='left'?2.25:side==='right'?-2.25:-1.23,.52);controls.target.set(0,0,0);controls.update()
  zoom=1;resize()
 }
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  camera.aspect=w/h;camera.zoom=zoom*(lab?.scale()??1)*Math.min(1,camera.aspect/0.85);camera.updateProjectionMatrix()
  renderer.setSize(w,h);update()
 }
 reset();new ResizeObserver(resize).observe(stage);controls.addEventListener('change',update)
 // Capture the clean skeleton before the exploded view adds auxiliary geometry.
 toggle.lessonModel={body:root.clone(),joints}
 const hideInfo=inspect(stage,camera,root,xml,joints)
 lab=deck({hideInfo,scene,root,nodes,joints,update,resize,lesson:open,pose,reset});renderer.setAnimationLoop(now=>{lab.frame(now);
  if(!dirty)return
  dirty=false;renderer.render(scene,camera)
  pins.forEach(([n],i)=>{
   const p=nodes[n+'_link'].getWorldPosition(new T.Vector3()).project(camera)
   buttons[i].style.left=(p.x+1)*50+'%';buttons[i].style.top=(1-p.y)*50+'%'
  })
 })
 $('#status').hidden=true
 pose.innerHTML='<small>GIUNTI · CINEMATICA</small><select aria-label="Giunto">'+Object.keys(joints).map(k=>'<option value="'+k+'">'+k.replace('_link','')+'</option>').join('')+'</select><input aria-label="Angolo" step=".001" type="range"><output></output><button>Ripristina posa</button>'
 const select=pose.querySelector('select'),input=pose.querySelector('input'),out=pose.querySelector('output')
 function show(){const j=joints[select.value];input.min=j.min;input.max=j.max;input.value=j.value;out.textContent=[j.min,j.value,j.max].map(n=>(n*180/Math.PI).toFixed(1)+'°').join('   ·   ');lab.refresh();update()}
 select.onchange=show;input.oninput=()=>{joints[select.value].set(+input.value);show()}
 pose.querySelector('button').onclick=()=>{Object.values(joints).forEach(j=>j.set(j.initial));show()}
 const tools=$('#tools').children
 tools[0].onclick=()=>{zoom=Math.min(3,zoom+.2);resize()}
 tools[1].onclick=()=>{zoom=Math.max(.6,zoom-.2);resize()}
 tools[2].onclick=reset
 function toggle(key){hideInfo();lab.exit();
  if(key)select.value=key
  pose.hidden=key?false:!pose.hidden;tools[3].classList.toggle('on',!pose.hidden);show()
  lab.pinsVisible()
 }
 tools[3].onclick=()=>toggle()
 toggle.launch=lab.launch
 toggle.home=()=>{lab.exit();if(!pose.hidden)toggle();hideInfo()}
 return toggle
}


async function loadMesh(loader,name){
 if(!window.offlineModel)return loader.loadAsync('/assets/'+name)
 const bytes=Uint8Array.from(atob(window.offlineModel.meshes[name]),c=>c.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return loader.parse(await new Response(stream).arrayBuffer())
}

