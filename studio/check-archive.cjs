// Read the archive exactly like the static pages. No network access or audio playback.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const dist = path.join(__dirname, '..', 'dist')
const read = name => fs.readFileSync(path.join(dist, name), 'utf8')
const scope = vm.createContext({window: {}, URL, URLSearchParams})
for (const name of ['bands.js', 'live-links.js', 'link.js']) {
  vm.runInContext(read(name), scope, {filename: name})
}
const {LD_BANDS: bands, LD_LIVE: shows} = scope.window
const groupText = read('cluster.js').split('const paths=[')[1].split('].map')[0]
const paths = vm.runInNewContext('[' + groupText + ']')
assert.equal(paths.length, 6)
const ids = paths.flatMap(group => {
  const items = group[2].split(' ')
  assert.equal(items.length, 5)
  return items
})
assert.deepEqual([...ids].sort(), Object.keys(bands).sort())
const links = new Set()
let licensed = 0
const secure = link => assert.equal(new URL(link).protocol, 'https:', link)
for (const id of ids) {
  const item = bands[id]
  assert.equal(item.id, id)
  assert(item.artist && item.city && item.bio && item.photo.caption, id)
  secure(item.source)
  secure(item.photo.source)
  if (item.photo.license) {
    assert(item.photo.author && item.photo.title, id)
    secure(item.photo.licenseURL)
    licensed++
  }
  const photo = fs.readFileSync(path.join(dist, 'portraits', id + '.webp'))
  assert.equal(photo.toString('ascii', 8, 12), 'WEBP', id)
  assert.equal(item.records.length, 3)
  for (const r of item.records) {
    assert(Number.isInteger(r.year) && r.title, id)
    secure(r.url)
    const host = new URL(r.url).hostname
    assert(host === 'music.apple.com' || host.endsWith('.bandcamp.com'), host)
    assert(!links.has(r.url), r.url)
    links.add(r.url)
  }
}
const videos = new Set()
for (const show of shows) {
  const parsed = scope.parseVideoLink(show.url)
  assert(parsed && !videos.has(parsed.id), show.url)
  videos.add(parsed.id)
  secure(show.source)
  if (show.bandId) assert(bands[show.bandId], show.bandId)
}
for (const name of ['index.html', 'studio.html']) {
  assert(!read(name).includes('check.html'))
  for (const match of read(name).matchAll(/(?:src|href)="([^"?]+)/g)) {
    const file = match[1]
    if (!/^(https?:|#|data:)/.test(file)) assert(fs.existsSync(path.join(dist, file)), file)
  }
}
console.log({artists: ids.length, commons: licensed, releases: links.size, shows: videos.size})
