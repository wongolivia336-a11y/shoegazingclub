// Offline check of the same artist, song and listener data as the site.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const dist = process.argv[2] || path.join(__dirname, '../dist')
const read = file => fs.readFileSync(path.join(dist, file), 'utf8')
const scope = vm.createContext({window:{}})
for (const file of ['bands.js','routes.js']) vm.runInContext(read(file), scope, {filename:file})
const roster = read('club.js').match(/const fans\s*=([\s\S]*?)\nconst here\s*=/)
assert(roster, 'Could not locate the listener list')
const fans = vm.runInContext(roster[1], scope)
const bands = scope.window.LD_BANDS
assert.equal(fans.length, 17)
assert.equal(new Set(fans.map(c=>c.city)).size, 17)
assert.equal(Object.keys(bands).length, 30)

for (const cities of [fans, [...fans].reverse()]) {
  const {fromCity, fromBand} = scope.makeListeningRoutes(cities, bands)
  let exact = 0
  const related = []
  for (const [i, fan] of cities.entries()) {
    const route = fromCity(i)
    assert.equal(route.city, i)
    assert.equal(route.exact, bands[route.id].artist === fan.band)
    if (route.exact) exact++
    else related.push(fan.city)
    assert.equal(route.disc === -1, !route.exact || fan.song === 'Avalyn I')
    assert.deepEqual(fromBand(route.id, route.disc, i), route, fan.city)
  }
  assert.equal(exact, 14)
  assert.deepEqual(related.sort(), ['Chengdu','Portland','São Paulo'])
  for (const [id, band] of Object.entries(bands)) {
    for (const disc of [-1, ...band.records.keys()]) {
      const route = fromBand(id, disc)
      assert.equal(route.id, id)
      assert.equal(route.exact, cities[route.city].band === band.artist)
      assert(route.disc === -1 || band.records[route.disc])
      assert(route.why)
    }
  }
  const ny = cities.findIndex(f=>f.city==='New York')
  const sp = cities.findIndex(f=>f.city==='Sapporo')
  for (const [disc, album, song, city, other] of [[0,'Today','Tugboat',ny,sp],[1,'On Fire','Blue Thunder',sp,ny]]) {
    assert.equal(bands.galaxie.records[disc].title, album)
    assert.equal(cities[city].song, song)
    assert.equal(fromBand('galaxie', disc, other).city, city)
    assert.equal(fromCity(city).disc, disc)
  }
  assert.equal(fromBand('galaxie', 2, ny).city, ny)
  assert.equal(fromBand('galaxie', 2, sp).city, sp)
  assert.equal(fromBand('unknown'), null)
  assert.equal(fromCity(-1), null)
}
console.log('Routes passed · 17 cities, 14 artist matches, 3 recommendations, 30 bands and return trips')
