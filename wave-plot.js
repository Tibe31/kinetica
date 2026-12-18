// Horizontal coordinates are sample indices, shared with the 3D player.
const signals=[
 ['Ginocchio SX · azione ONNX',75,''],
 ['Spalla DX · scarto visto',52,' rad'],
 ['Spalla DX · angolo misurato',26,' rad'],
 ['Inclinazione del bacino',31,'°'],
 ['Appoggio sinistro',32,' N'],
 ['Appoggio destro',33,' N']
]
const fmt=x=>x.toFixed(2).replace('.',',')
export function wavePlot(host,ctx){
 host.innerHTML=`<label>Segnale sincronizzato<select>${signals.map(([label])=>'<option>'+label+'</option>').join('')}</select></label>
 <div class="wLegend"></div>
 <svg role="img" aria-label="Confronto delle due prove nel tempo" viewBox="0 0 360 112"></svg>
 <p>Tocca il grafico per fermare i robot nello stesso istante. Il tempo zero è l’inizio previsto del saluto.</p>`
 const select=host.querySelector('select'),plot=host.querySelector('svg'),legend=host.querySelector('.wLegend')
 const colors=['#70e1ff','#ffb16d']
 let last,frame,cache
 const x=i=>36+i*320/325
 ctx.frame=(views,k)=>{
  last=views;frame=k
  const [,id,unit]=signals[select.selectedIndex]
  const key=id+views.map(v=>v.run.case).join('')
  if(key!==cache){
   cache=key
   const series=views.map(v=>v.run.frames.map(f=>f[id]))
   const hi=Math.max(0,...series.flat()),lo=Math.min(0,...series.flat())
   const y=v=>9+(hi-v)*80/(hi-lo||1)
   plot.innerHTML=`<path d="M36 ${y(0)} H356 M${x(25)} 6V92" stroke="#607583"/>
   <g fill="#a5becb" font-size="9"><text y="12">${fmt(hi)}</text><text y="90">${fmt(lo)}</text>
   ${[0,1,2,3,4,5,6].map(t=>'<text x="'+x(t*50+25)+'" text-anchor="end" y="106">'+t+' s</text>').join('')}</g>
   ${series.map((s,i)=>'<polyline fill="none" stroke="'+colors[i]+'" stroke-width="1.4" points="'+s.map((v,j)=>x(j).toFixed(2)+','+y(v).toFixed(2)).join(' ')+'"/>').join('')}
   <path d="M0 4V92" stroke="#c1ff52" class="wCursor"/>`
  }
  plot.querySelector('.wCursor').setAttribute('transform','translate('+x(k)+' 0)')
  legend.innerHTML=views.map(({run,f},i)=>'<b style="color:'+colors[i]+'">'+run.case+' · '+fmt(f[id])+unit+'</b>').join('　')+'　'+fmt((k-25)/50)+' s'
 }
 select.onchange=()=>ctx.frame(last,frame)
 plot.onclick=e=>{
  const box=plot.getBoundingClientRect()
  ctx.seek(Math.min(325,Math.max(0,Math.round(((e.clientX-box.left)*360/box.width-36)*325/320))))
 }
}
