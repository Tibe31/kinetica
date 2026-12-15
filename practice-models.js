// Tiny differentiable policy. Each input and output uses a 60-degree scale.
export const examples = [[30,90,0],[60,90,12],[90,30,0],[60,30,-12],[90,90,12],[30,30,-12]]
export const initial = () => [[.3,-.4,.1],[-.5,.1,-.2],[.1,.4,0]]
const dot = (w,x) => w.reduce((s,v,i)=>s+v*x[i],0)
export function forward(w,[angle,goal,motion]){
 const x=[(goal-angle)/60,motion/60,1]
 const h=[Math.tanh(dot(w[0],x)),Math.tanh(dot(w[1],x)),1]
 const y=dot(w[2],h), target=.5*x[0]-.25*x[1]
 const error=y-target
 const gradients=w.map((row,j)=>row.map((_,k)=>error*(j===2?h[k]:w[2][j]*(1-h[j]**2)*x[k])))
 return {x,h,y,target,gradients,loss:error**2/2}
}
export function update(w,rows,rate){
 const batch=rows.map(row=>forward(w,row))
 return w.map((row,j)=>row.map((v,k)=>v-rate*batch.reduce((s,r)=>s+r.gradients[j][k],0)/batch.length))
}

// Two synthetic episodes at 10 Hz. Actions are absolute references, in degrees.
export const episodes=[[30,37,48,62,76,85,90],[90,82,70,53,40,33,30]].map((angles,episode_index)=>
 angles.map((angle,frame_index)=>({episode_index,frame_index,timestamp:frame_index/10,
  'observation.state':[angle],action:[angles[Math.min(frame_index+1,angles.length-1)]]})))
export const windowAt=(episode,start,size)=>episodes[episode].slice(start,start+size).map(row=>row.action[0])
// Illustrative predictions for overlapping chunks, not outputs from a trained ACT model.
export function chunksAt(episode,t,size){
 const sign=episode===0?1:-1
 return Array.from({length:Math.min(t+1,size)},(_,age)=>{
  const start=t-age
  const values=windowAt(episode,start,size).map((a,i)=>a+sign*(i*2-start%3))
  return {start,values,now:values[age]}
 })
}

// Deterministic reverse steps with an analytic noise estimate for two equally
// likely clean trajectories. Values are centered on the current angle.
export function denoise(episode,t,seed){
 const angle=episodes[episode][t]['observation.state'][0]
 const candidates=[-1,1].map(side=>windowAt(episode,t,4).map((a,i)=>(a-angle+side*[3,6,4,0][i])/30))
 let state=seed
 const uniform=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)+1)/4294967297
 let z=candidates[0].map(()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform()))
 const path=[z]
 for(let step=12;step>0;step--){
  const a=Math.cos(step*Math.PI/24), b=Math.sin(step*Math.PI/24)
  const score=candidates.map(c=>-z.reduce((s,v,i)=>s+(v-a*c[i])**2,0)/(2*b*b))
  const p=1/(1+Math.exp(score[0]-score[1]))
  const next=(step-1)*Math.PI/24
  z=z.map((v,i)=>{
   const clean=(1-p)*candidates[0][i]+p*candidates[1][i]
   const noise=(v-a*clean)/b
   return Math.cos(next)*clean+Math.sin(next)*noise
  })
  path.push(z)
 }
 return path.map(row=>row.map(v=>angle+30*v))
}
