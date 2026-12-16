// example
export function target(action=-0.38616) {
  return {ginocchioRad: 0.30 + 0.15 * action}
}
// example
export function update(w=0, rate=0.5) {
  const gradient = w - 1
  const next = w - rate * gradient
  return {gradient, next, gradi: 20 + 40 * next}
}
// example
export function clip(old=0.5, next=0.75, advantage=2) {
  const ratio = next / old
  const bounded = Math.min(1.2, Math.max(0.8, ratio))
  return Math.min(ratio * advantage, bounded * advantage)
}
// example
export function ridge(x=[1,2], y=[2,4], lambda=0.1) {
  // Un solo peso, senza bias. Il maestro risponde y = 2x.
  const xy = x.reduce((s,v,i) => s + v*y[i], 0)
  const xx = x.reduce((s,v) => s + v*v, 0)
  return {peso: xy / (xx + lambda)}
}
// example
export function observe(changeMs=1100, actions=25) {
  const interval = actions * 20
  const next = Math.ceil(changeMs / interval) * interval
  return {letturaMs: next, ritardoMs: next - changeMs}
}
// example
export function indicate(redLeft=true, askRed=false, score=95) {
  if (score < 80) return 'attesa'
  return redLeft === askRed ? 'sinistra' : 'destra'
}
// example
export function batch(environments=64, steps=25) {
  return {transizioni: environments * steps, secondiPerAmbiente: steps / 50}
}

 // example
export function kalman(x=.22, P=.0009, z=.18, R=.0004) {
  const K=P/(P+R)
  return {K, stima:x+K*(z-x), varianza:(1-K)*P}
}
// example
export function rotate(x=.2, y=0, angle=Math.PI/2) {
  return [x*Math.cos(angle)-y*Math.sin(angle), x*Math.sin(angle)+y*Math.cos(angle)]
}
// example
export function pid(error=.1, velocity=.2, integral=.04) {
  const torque=12*error-1.25*velocity+14*integral
  return Math.max(-6, Math.min(6,torque))
}
// example
export function support(x=0,h=.75,a=.8) {
  const zmp=x-h*a/9.81
  return {zmp, margine:.1-Math.abs(zmp)}
}
// example
export function priority(x=1,y=1,steps=2) {
  const h=Math.abs(4-x)+Math.abs(y)
  return {costo:steps, stima:h, priorita:steps+h}
}
// example
export function grasp(error=[.008,.009,.01]) {
  const distance=Math.hypot(...error)
  return {distance, presa:distance<.015}
}
// example
export function reward(goal=1.1,q=.7,action=.04) {
  const next=Math.max(0,Math.min(1.5,q+action))
  return {next, reward:-((goal-next)**2)}
}
// example
export function age(t=1000,duration=35) {
  const completed=Math.floor(t/duration)
  const start=(completed-1)*duration
  return completed ? {fifo:t-(completed-1)*20, recente:t-Math.floor(start/20)*20} : null
}
