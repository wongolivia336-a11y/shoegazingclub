// node test.cjs   or   node studio/test-flight.cjs dist/track.js
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const file = process.argv[2] || [path.join(__dirname, 'track.js'), path.join(__dirname, '../dist/track.js')].find(fs.existsSync)
const make = vm.runInNewContext(fs.readFileSync(file, 'utf8') + '\nmakeFlightTrack')
const near = (a, b, margin = 1e-10) => assert(Math.abs(a-b) < margin, [a, b].join(' vs '))
function settle(track) {
 const direction = Math.sign(track.target - track.position)
 let left = 1200
 while (track.moving && left--) {
  const previous = track.position
  const current = track.step(1 / 120)
  assert(current >= 0 && current <= 6)
  assert(direction * (current - previous) >= -1e-12)
  assert(direction * (track.target - current) >= -1e-12)
 }
 assert(!track.moving)
 assert.equal(track.position, track.target)
 assert.equal(track.speed, 0)
 return track.position
}
const t = make({matches: false})
assert.equal(t.position, 0)
t.wheel(100)
near(t.target, .2)
assert(t.step(.04) > 0 && t.position < .2)
near(settle(t), .2)
t.wheel(100)
near(settle(t), .4)
t.wheel(-100)
near(settle(t), .2)
t.wheel(100)
t.step(.07)
const before = t.position
t.wheel(-100)
assert(t.step(.01) < before && t.speed < 0)
near(settle(t), .2)
t.jump(0, true)
t.wheel(490)
near(settle(t), 1)
for (let i = 0; i < 110; i++) {
 t.wheel(1)
 t.step(1/120)
}
near(settle(t), 1.2)
t.jump(2, true)
t.wheel(-1)
assert(t.target < 2)
t.jump(0, true)
t.drag(310)
near(t.target, 310/320)
t.release()
near(settle(t), 1)
t.drag(144)
t.release()
near(settle(t), 1.45)
t.drag(-144)
t.release()
near(settle(t), 1)
t.jump(2.987)
near(settle(t), 2.987)
t.jump(80)
near(settle(t), 6)
t.wheel(9000)
t.wheel(-100)
near(settle(t), 5.8)
t.wheel(-9000)
near(settle(t), 0)
t.jump(6)
near(settle(t), 6)
t.jump(0)
t.jump(3.5, true)
assert.equal(t.position, 3.5)
assert(!t.moving)
for (const input of [0, undefined, NaN, Infinity]) {
 t.drag(input)
 t.wheel(input)
 t.step(input)
}
near(t.position, 3.5)
t.jump(6)
t.step(.1)
const intermediate = t.position
t.wheel(-100)
near(settle(t), intermediate-.2)
t.jump(0)
t.step(.1)
const interrupted = t.position
t.drag(64)
near(t.target, interrupted+.2)
const media = {matches:false}
const polite = make(media)
polite.wheel(100)
polite.step(.025)
media.matches = true
near(polite.step(0), .2)
assert(!polite.moving)
polite.jump(4.75)
near(polite.step(1/60), 4.75)
function run(fps) {
 const f = make()
 const history = []
 for (const [action, arg] of [['wheel',100],['wheel',90],['wheel',-70],['drag',196],['release'],['jump',5.4],['jump',2]]) {
  f[action](arg)
  for (let i = 0; i < fps / 10; i++) f.step(1/fps)
  history.push(f.position,f.speed)
 }
 return history
}
const coarse = run(30)
for (const fps of [60,90,120,240]) run(fps).forEach((state,i)=>near(state,coarse[i]))
console.log('Flight track passed · 30, 60, 90, 120 and 240 Hz')
