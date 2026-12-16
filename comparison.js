const series={
 x:['Avanzamento X','m',f=>f.root[0]],
 tilt:['Inclinazione','°',f=>f.tilt],
 z:['Quota bacino','m',f=>f.root[2]],
 vx:['Velocità X','m/s',f=>f.vx]
}
const fmt=(n,d=2)=>n.toFixed(d).replace('.',',')
function snapshot(data,config,modes,settings){
 const frames=data.frames
 const fall=frames.find(f=>f.root[2]<.4)
 const params={Controllore:modes[data.mode]}
 for(const [id,title,unit] of settings)params[title]=['pose','free'].includes(data.mode)&&['delay','speed'].includes(id)?'Non applicabile':id==='delay'?config.delay*20+' ms':String(config[id]).replace('.',',')+' '+unit
 if(data.mode==='student'&&data.report){
  params['Campioni']=data.report.samples
  params['λ']=data.report.reg
 }
 const signals={}
 for(const [key,[,,read]] of Object.entries(series)){
  signals[key]=frames.map(f=>read(f)-(key==='x'?read(frames[0]):0))
 }
 return {params,signals,stats:{
  'Avanzamento X':fmt(signals.x.at(-1))+' m',
  'Inclinazione max':fmt(Math.max(...signals.tilt),1)+'°',
  'Prima caduta':fall?fmt(fall.t)+' s':'Nessuna'
 }}
}
export function comparison(modes,settings){
 let last,pinned,metric='x',index=0
 return function mount(host,data,config,seek){
  const current=snapshot(data,config,modes,settings)
  const previous=last
  last=current
  const get=s=>host.querySelector(s)
  let a,values,marker
  function plot(){
   const [label,unit]=series[metric]
   const b=current.signals[metric],v=a.signals[metric]
   const lo=Math.min(0,...v,...b),hi=Math.max(.01,...v,...b)
   const line=(arr,cls)=>'<polyline class="'+cls+'" points="'+arr.map((y,i)=>i+','+(99-98*(y-lo)/(hi-lo)).toFixed(2)).join(' ')+'"/>'
   get('.duo').innerHTML=`<div class="bounds"><span>${fmt(hi)} ${unit}</span><span>${fmt(lo)} ${unit}</span></div>
    <div class="overlay"><svg role="img" aria-label="${label} delle due prove" viewBox="0 0 ${b.length-1} 100" preserveAspectRatio="none" fill="none">${line(b,'now')}${line(v,'then')}</svg>
    <i></i><div class="duoTicks"><span>0 s</span><span>2 s</span><span>4 s</span><span>5,98 s</span></div></div>`
   const overlay=get('.overlay')
   overlay.onclick=e=>{
    const rect=overlay.getBoundingClientRect()
    seek(Math.round(Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width))*(b.length-1)))
   }
   marker=get('.overlay i')
   values=get('.duoValues')
   update(index)
  }
  function update(i){
   index=i
   if(!a)return
   marker.style.left=100*i/(data.frames.length-1)+'%'
   const unit=series[metric][1]
   values.textContent='A '+fmt(a.signals[metric][i])+' '+unit+'   ·   B '+fmt(current.signals[metric][i])+' '+unit
  }
  function render(){
   a=pinned||previous
   host.innerHTML='<div class="compareHead"><button class="pinRun">'+(pinned?(previous?'Usa la prova precedente':'Sblocca riferimento'):'Fissa la prova attuale come A')+'</button></div><div class="compareBody"></div>'
   get('.pinRun').onclick=()=>{pinned=pinned?null:current;render()}
   const body=get('.compareBody')
   if(!a||a===current){
    body.innerHTML='<p>'+(pinned?'Prova A fissata per questa sessione. ':'')+'Cambia un parametro e simula di nuovo per confrontare i due episodi.</p>'
    a=null
    return
   }
   const rows=(obj,obj2,keys)=>keys.map(k=>'<tr><th scope="row">'+k+'</th><td>'+obj[k]+'</td><td>'+obj2[k]+'</td></tr>').join('')
   const keys=Object.keys({...a.params,...current.params})
   const changed=keys.filter(k=>k==='Controllore'||a.params[k]!==current.params[k])
   const tableParams=entry=>Object.fromEntries(keys.map(k=>[k,entry.params[k]??'—']))
   body.innerHTML=`
    <table><thead><tr><th>Misura</th><th>A · ${pinned?'Fissata':'Precedente'}</th><th>B · Attuale</th></tr></thead>
    <tbody>${rows(tableParams(a),tableParams(current),changed)}${rows(a.stats,current.stats,Object.keys(a.stats))}</tbody></table>
    <div class="compareHead"><select aria-label="Misura da confrontare">${Object.entries(series).map(([v,[name]])=>'<option value="'+v+'">'+name+'</option>').join('')}</select><output class="duoValues"></output></div>
    <div class="duo"></div>
    <p>La curva tratteggiata indica A, quella continua B. Tocca il grafico per fermare il replay B. La caduta è il primo campione con bacino sotto 40 cm. La tabella mostra il controllore e i parametri cambiati.</p>`
   get('select').value=metric
   get('select').onchange=e=>{metric=e.target.value;plot()}
   plot()
  }
  render()
  return update
 }
}
