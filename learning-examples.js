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
