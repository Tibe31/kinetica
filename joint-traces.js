const metrics={
 q:['Angolo','rad',(f,j)=>f.q[j]],
 dq:['Velocità','rad/s',(f,j)=>f.obs[35+j]],
 torque:['Coppia','N·m',(f,j)=>f.torque[j]]
}
function label(name){
 const parts={left:'SX',right:'DX',hip:'Anca',knee:'Ginocchio',ankle:'Caviglia',waist:'Busto',shoulder:'Spalla',elbow:'Gomito',wrist:'Polso'}
 return name.replace(/_joint$/,'').split('_').map(k=>parts[k]||k).join(' ')
}
export function jointTraces(container,data,seek,refresh){
 const {names,frames}=data
 const last=frames.length-1
 const options=names.map((n,j)=>'<option value="'+j+'">'+label(n)+'</option>').join('')
 container.innerHTML=`
  <div class="row"><h2>Dal sensore al passo</h2>
   <div class="traceFilters">
    <select aria-label="Grandezza dei giunti" id="metric">${Object.entries(metrics).map(([v,[name,unit]])=>'<option value="'+v+'">'+name+' · '+unit+'</option>').join('')}</select>
    <select aria-label="Giunto osservato" id="motor"><option value="all">Tutti i giunti (${names.length})</option>${options}</select>
   </div>
  </div>
  <div id="flow"></div>
  <div class="row traceKey"><span></span><output></output></div>
  <div class="tracks"></div>
  <p class="traceHelp"></p>`
 const motor=container.querySelector('#motor'),metric=container.querySelector('#metric')
 const tracks=container.querySelector('.tracks'),clock=container.querySelector('output')
 let index=0,rows=[]
 function update(i){
  index=i
  clock.textContent=frames[i].t.toFixed(2)+' s'
  tracks.style.setProperty('--time',100*i/last+'%')
  const read=metrics[metric.value][2]
  for(const [j,out] of rows)out.textContent=read(frames[i],j).toFixed(2)
 }
 function render(){
  const all=motor.value==='all'
  const ids=all?names.map((_,j)=>j):[+motor.value]
  const [,unit,read]=metrics[metric.value]
  const target=!all&&metric.value==='q'&&data.mode!=='free'
  const range=Math.max(.01,...ids.map(j=>Math.max(...frames.map(f=>Math.max(Math.abs(read(f,j)),target?Math.abs(f.target[j]):0)))))
  const limit=Math.ceil(range*100)/100
  const curve=(fn,cls)=>'<polyline class="'+cls+'" points="'+frames.map((f,i)=>i+','+(50-47*fn(f)/limit).toFixed(2)).join(' ')+'"/>'
  container.querySelector('.traceKey span').innerHTML='Scala '+(all?'comune ':'')+'±'+limit+' '+unit+(target?' · <b>Angolo</b> · <em>Obiettivo</em>':'')
  container.querySelector('.traceHelp').textContent=(all?'Seleziona il nome di un giunto per isolarlo. ':'Scegli “Tutti i giunti” per confrontarli. ')+'Tocca una curva per fermare il robot in quell’istante.'
  tracks.classList.toggle('single',!all)
  const ticks='<div class="ticks">'+Array.from({length:7},(_,i)=>'<span>'+i+' s</span>').join('')+'</div>'
  tracks.innerHTML=ids.map((j,k)=>{
   const name=names[j],color=name.startsWith('left')?'#56deff':name.startsWith('right')?'#ffac55':'#baff50'
   const title=all?'<button data-j="'+j+'" title="'+name+'">'+label(name)+'</button>':'<strong>'+label(name)+'</strong>'
   return '<div class="track" style="--ink:'+(all?color:'#baff50')+'">'+title+
    '<div class="plot"><svg viewBox="0 0 '+last+' 100" preserveAspectRatio="none" fill="none">'+
    (target?curve(f=>f.target[j],'goal'):'')+curve(f=>read(f,j),'actual')+
    '</svg>'+(k===0||all&&k===12?ticks:'')+'</div><output></output></div>'
  }).join('')
  rows=Array.from(tracks.querySelectorAll('output'),(out,k)=>[ids[k],out])
  update(index)
 }
 tracks.onclick=e=>{
  const button=e.target.closest('button')
  if(button){
   motor.value=button.dataset.j
   motor.onchange()
   container.scrollIntoView({block:'start'})
   motor.focus({preventScroll:true})
   return
  }
  const plot=e.target.closest('.plot')
  if(plot){
   const box=plot.getBoundingClientRect()
   seek(Math.max(0,Math.min(last,Math.round((e.clientX-box.left)*last/box.width))))
  }
 }
 metric.onchange=render
 motor.onchange=()=>{render();refresh()}
 render()
 return update
}
