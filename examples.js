// @example
export function joint(angleDeg, minRad, maxRad) {
  const rad = angleDeg * Math.PI / 180
  return Math.max(minRad, Math.min(maxRad, rad))
}
// @example
export function stereo(xLeft, xRight, fPx, baselineM) {
  const disparity = xLeft - xRight
  if (disparity <= 0) throw Error("Disparità non valida")
  const depth = fPx * baselineM / disparity
  // Coordinate orizzontali riferite al centro ottico
  const lateral = (xLeft + xRight) * depth / (2 * fPx)
  return { depth, yaw: -Math.atan2(lateral, depth) }
}
// @example
export function trajectory(vx, vy, omega, t) {
  const yaw = omega * t
  const a = omega === 0 ? t : Math.sin(yaw) / omega
  const b = omega === 0 ? 0 : (1 - Math.cos(yaw)) / omega
  return { x: vx*a - vy*b, y: vx*b + vy*a, yaw }
}
// @example
export function decode(state, index) {
  const slots = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,
                 15,16,17,18,19,22,23,24,25,26,29,30]
  const slot = slots[index]
  const q = state.motor_state[slot]?.q
  if (!Number.isFinite(q)) throw Error("Campione mancante")
  return { slot, q }
}
// @example
export function timing(eventMs, hz, networkMs, computeMs) {
  const cycle = Math.ceil(eventMs * hz / 1000)
  const sample = cycle * 1000 / hz
  const ready = sample + computeMs
  const send = Math.ceil(ready / 2) * 2
  return { sample, send, arrival: send + networkMs }
}
// @example
export function train(steps, lambda, rate) {
  let theta = 0
  for (let k = 0; k < steps; k++) {
    let gradient = 0
    for (const v of [-1, 1]) {
      const action = theta * v
      gradient += 2 * (action - v + lambda * action) * v
    }
    theta -= rate * gradient / 2
  }
  return { theta, loss: (theta-1)**2 + lambda*theta**2 }
}
// @example
export function transfer(target, time, delay, tau) {
  const elapsed = Math.max(0, time - delay)
  const actual = target * (1 - Math.exp(-elapsed / tau))
  return { actual, error: target - actual }
}
// @example
export function replay(log, now, maxAge) {
  const sample = log.filter(s => s.ms <= now).at(-1)
  if (!sample) return { valid: false, q: 0 }
  const age = now - sample.ms
  return { valid: age <= maxAge, age, q: sample.q }
}
