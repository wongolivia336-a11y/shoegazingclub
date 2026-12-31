'use strict'

// −1 Earth, 0 galaxy, 1…6 clusters. Tests may use a narrower range. No camera, DOM or timer dependencies.
function makeFlightTrack(reduced,end=6,start=0) {
 const clamp = value => Math.max(start, Math.min(end, value))
 // Preserve the unsnapped coordinate. Successive trackpad deltas, however small,
 // always count, even when the lens has settled exactly on an artist.
 let source = 'jump', wheelDirection = 0
 let travel = 0, goal = 0, lens = 0, velocity = 0, rate = 19

 function attract(value, direction) {
  const center = Math.round(value), distance = Math.abs(value - center)
  // A departure responds to the first pixel. Slow only on the approach.
  const inner = .035, outer = .155
  if ((value - center) * direction >= 0 || distance >= outer) return value
  if (distance <= inner) return center
  // A Hermite shoulder joins the free-motion interval with slope one
  // and reaches the stop with slope zero. Keep the phase reversible.
  const span = outer - inner, t = (distance - inner) / span
  const eased = t * t * ((3 - 2 * t) * outer + (t - 1) * span)
  return center + Math.sign(value - center) * eased
 }

 function steer(to, frequency) {
  goal = to
  rate = frequency
  // Cancel residual motion away from the new destination. Bounding the
  // incoming speed by omega * distance keeps a critical spring monotone.
  const limit = rate * (goal - lens)
  velocity = Math.max(Math.min(limit, 0), Math.min(Math.max(limit, 0), velocity))
 }

 function wheel(px) {
  if (!Number.isFinite(px) || !px) return
  // Interrupt a long programmed flight at the current lens position.
  const direction = Math.sign(px)
  if (source !== 'wheel') travel = lens
  else if (direction !== wheelDirection) travel = goal
  const origin = source === 'wheel' ? goal : lens
  source = 'wheel'
  wheelDirection = direction
  travel = clamp(travel + px / 500)
  // Follow a precision trackpad closely. Spread the sudden displacement of
  // a mechanical detent over more frames, preserving every pixel of travel.
  const notch = Math.min(1, Math.abs(px) / 110)
  const speed = 23.5 - 10.25 * notch * notch * (3 - 2 * notch)
  // Starting one pixel short of a stop must not pay the whole magnetic
  // offset in the very first frame (e.g. after dragging the range input).
  const limit = Math.abs(px) / 500 * 1.9
  const amount = (attract(travel, direction) - origin) * direction
  steer(clamp(origin + direction * Math.min(limit, Math.max(0, amount))), speed)
 }

 function drag(px) {
  if (!Number.isFinite(px) || !px) return
  // The next touch gesture starts at the visible detent.
  if (source !== 'drag') travel = lens
  source = 'drag'
  travel = clamp(travel + px / 320)
  steer(travel, 54)
 }

 function release() {
  if (source !== 'drag') return
  source = 'release'
  steer(attract(travel, Math.sign(Math.round(travel) - travel)), 15)
 }

 function jump(value, instant = false) {
  if (!Number.isFinite(value)) return
  source = 'jump'
  travel = clamp(value)
  // A long index jump still travels through the intervening stars.
  steer(travel, 11 / Math.sqrt(Math.max(1, Math.abs(travel - lens))))
  if (instant) { lens = goal; velocity = 0 }
 }

 function step(dtSeconds) {
  if (reduced?.matches) { lens = goal; velocity = 0 }
  if (lens === goal || !(dtSeconds > 0) || !Number.isFinite(dtSeconds)) return lens
  // Closed form of x'' + 2*rate*x' + rate^2*(x-goal) = 0.
  // Integrate real elapsed time, including slow frames and background resumes.
  const decay = Math.exp(-rate * dtSeconds)
  const error = lens - goal
  const impulse = (velocity + rate * error) * dtSeconds
  lens = goal + (error + impulse) * decay
  velocity = (velocity - rate * impulse) * decay
  if (Math.abs(lens - goal) < .000005 && Math.abs(velocity) < .0001) {
   lens = goal
   velocity = 0
  }
  return lens
 }

 return {
  get position() { return lens },
  get target() { return goal },
  get speed() { return velocity },
  get moving() { return lens !== goal },
  wheel, drag, release, jump, step
 }
}
