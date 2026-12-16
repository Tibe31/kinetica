import {labModes,adjustableView} from './layout.js'

import './signal-demo.css'
import {signalOverlay,signalPanel} from './signal-demo.js'
import {physicsLab} from './physics.js'
import * as T from 'three'
import {assembly} from './inside.js'
import {motionPanel} from './motion-guide.js'
import {trajectory} from './examples.js'
import {demos} from './simulator.js'
const $=s=>document.querySelector(s)
export function deck({hideInfo,scene,root,nodes,joints,update,resize,lesson,pose,reset}) {
 const panel=$('#console'),split=$('#split'),pins=$('#pins'),view=$('#view')
 adjustableView(view,$('#hero'))
 const initialHeight=root.position.z
 const overlay=signalOverlay(nodes)
 let guide
 const expand=assembly(nodes,joints,root)
 const ground=new T.GridHelper(12,48,0xbaff55,0x598483)
 ground.rotation.x=Math.PI/2
 ground.position.z=new T.Box3().setFromObject(nodes.left_ankle_roll_link).min.z
 ground.material.transparent=true;ground.material.opacity=.5
 scene.add(ground)
 const line=new T.BufferGeometry()
 const track=new T.BufferAttribute(new Float32Array(81*3),3)
 line.setAttribute('position',track)
 const trail=new T.Line(line,new T.LineBasicMaterial({color:0x42dfff}))
 trail.frustumCulled=false
 ground.add(trail)
 const ray=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),.48,0x40eeff,.055,.028)
 nodes.head_yaw_link.add(ray)
 let fraction=0,goal=0,active=false,playing=false,time=0,last=0,mode=2
 const limits=n=>joints[n+'_link']
 const set=(n,v)=>{const j=limits(n);j.set(T.MathUtils.clamp(v,j.min,j.max))}
 const machine={limits,set,look:v=>ray.visible=v,walk(path,vx,vy,w,t,duration){
  ground.visible=trail.visible=true
  for(let k=0;k<=80;k++){
   const p=trajectory(vx,vy,w,t*k/80)
   track.setXYZ(k,p.x,.01,-p.y)
  }
  track.needsUpdate=true
  ground.position.x=-path.x;ground.position.y=-path.y
  root.rotation.z=path.yaw
  const phase=t*2*Math.PI
  const gain=Math.min(1,Math.hypot(vx,vy,w*.25)*3)*Math.min(1,t*5,(duration-t)*5)
  for(const [side,s] of [['left_',1],['right_',-1]]){
   const swing=s*Math.sin(phase), knee=Math.max(0,s*Math.cos(phase))*.57*gain
   set(side+'hip_pitch',-.6*vx*swing*gain-knee/2)
   set(side+'hip_roll',.55*vy*swing*gain)
   set(side+'knee',knee)
   set(side+'ankle_pitch',.6*vx*swing*gain-knee/2)
   set(side+'shoulder_pitch',.24*swing*gain)
  }
 }}
 function neutral(){
  for(const j of Object.values(joints))j.set(j.initial)
  root.position.z=initialHeight;root.quaternion.identity();ground.visible=trail.visible=ray.visible=false
  update()
 }
 neutral()
 function pinsVisible(){pins.hidden=active||goal>0||!pose.hidden||fraction>.01}
 function separate(v){
  hideInfo();goal=v/100;split.style.setProperty('--pos',v+'%');split.value=v;$('#amount').textContent=v+'%'
  $('#legend').hidden=!v
  $('#assemble').textContent=v?'Ricomponi':'Scomponi'
  pinsVisible()
 }
 split.oninput=()=>separate(+split.value)
 $('#assemble').onclick=()=>separate(goal?0:100)
 function syncPlayback(){
  const label=playing?'Pausa':time===0?(mode===4?'Avvia prova':mode===3||mode===7?'Avvia replay':'Simula comando'):time>=duration()?'Ripeti':'Riprendi'
  const button=$('#send')
  if(button.textContent!==label)button.textContent=label
 }
 function pause(flag=false){
  playing=flag;last=performance.now()
  syncPlayback()
 }
 function duration(){return mode===4?guide.duration():mode===2?1000*Number(panel.querySelectorAll('label input')[3].value):4000}
 function run(){
  $('#seek').max=duration();time=Math.min(duration(),time)
  const controls=[...panel.querySelectorAll('label input')]
  const args=controls.map(el=>{el.previousElementSibling.textContent=el.value.replace('.',',');return +el.value})
  guide.draw(time,args)
  $('#seek').value=time
  $('#stamp').textContent=mode===4?(time/20).toFixed(2).replace('.',',')+' ms':(time/1000).toFixed(3).replace(/0$/,'').replace('.',',')+' s'
  if(time>=duration())playing=false
  syncPlayback()
  update()
 }
 function begin(){
  neutral();time=0;pause(true);run()
 }
 function clearGuide(){
  if(!guide)return
  overlay.clear();guide=null
  panel.classList.remove('signalDemo')
  $('#strip').classList.remove('signalMode')
  reset()
 }
 function seek(ms){
  pause();time=ms;run();expand(fraction)
 }
 function exit(){
  physics.close()
  if(!active)return
  clearGuide()
  active=playing=false;panel.hidden=true;$('.intro').hidden=false
  $('#launch').hidden=false
  view.classList.remove('simulating');neutral();expand(fraction);pinsVisible()
 }
 function launch(i,play=false,values){
  physics.close()
  clearGuide()
  hideInfo();mode=i;active=true;playing=false;time=0
  neutral();pose.hidden=true;$('#tools').children[3].classList.remove('on')
  panel.hidden=false;$('.intro').hidden=true;view.classList.add('simulating')
  $('#launch').hidden=true
  pinsVisible()
  const [title,params,note]=demos[i]
  const guided=i===3||i===7
  panel.innerHTML='<div class="row"><small>LAB 3D · SIMULAZIONE</small><button id="leave">Chiudi ×</button></div><select id="demo" aria-label="Esperimento">'+demos.map(([name],k)=>'<option value="'+k+'">0'+(k+1)+' · '+name+'</option>').join('')+'</select><p>'+note+'</p>'+
    (i===0?'<select id="axis" aria-label="Asse">'+Object.keys(joints).map(k=>'<option value="'+k.replace('_link','')+'">'+k.replace('_link','')+'</option>').join('')+'</select>':'')+
    params.map(([l,min,max,value,step],k)=>'<label>'+l+'<b></b><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(values?.[k]??value)+'"></label>').join('')+
    '<output id="readout"></output><div class="row"><input aria-label="Tempo della simulazione" id="seek" type="range" min="0" max="4000" step="1" value="0"><output id="stamp"></output></div><div class="actions"><button class="primary" id="send"></button><button id="learn">Lezione ↗</button></div>'
  $('#demo').value=i;$('#demo').onchange=e=>launch(+e.target.value)
  if(i===0)$('#axis').value='left_elbow'
  separate(0);fraction=0;expand(0)
  panel.classList.add('signalDemo')
  $('#strip').classList.add('signalMode')
  $('#readout').setAttribute('aria-live','off')
  guide=(guided?signalPanel:motionPanel)({panel,mode,values,overlay,machine,limits,set,reset,seek})
  if(guided)$('#learn').textContent=i===3?'Come viaggiano i dati ↗':'Come leggere i log ↗'
  $('#leave').onclick=exit
  $('#learn').onclick=()=>{pause();lesson(mode)}
  $('#send').onclick=()=>{
   if(playing)pause()
   else if(time===0||time>=duration())begin()
   else pause(true)
  }
  $('#seek').oninput=e=>seek(+e.target.value)
  panel.querySelectorAll('label input').forEach(el=>el.oninput=()=>{
   guide.configure()
   if(mode===4)return seek(0)
   if(!guided&&!playing&&time===0)return seek(mode===6?750:mode<=1?1350:duration())
   if(mode===3&&!playing&&(time===0||time===duration()))seek(2000)
   else {run();expand(fraction)}
  })
  if(i===5&&values?.[0]>100){const slider=panel.querySelector('input');slider.max=values[0];slider.value=values[0]}
  labModes(panel)
  if(play)begin();else run()
  expand(fraction)
 }
 $('#launch').onclick=()=>launch(2,true)
 $('#launch').disabled=false
 const physics=physicsLab({root,ground,scene,joints,update,reset,exit,pose,neutral,hideInfo,collapse(){separate(0);fraction=0;expand(0);pinsVisible()}})
 expand(0)
 return {
  launch(i,values){separate(0);reset();launch(i,true,values);$('#hero').scrollIntoView({block:'center'})},
  exit,pinsVisible,
  scale:()=>1/(1+.58*fraction),
  frame(now){
   physics.frame(now)
   let changed=false
   if(playing){
    time=Math.min(duration(),time+Math.max(0,now-last));last=now
    run();changed=true
   }
   if(goal!==fraction){
    fraction+=(goal-fraction)*.18
    if(Math.abs(goal-fraction)<.002)fraction=goal
    resize();pinsVisible();changed=true
   }
   if(changed)expand(fraction)
  },refresh(){expand(fraction)}
 }
}
