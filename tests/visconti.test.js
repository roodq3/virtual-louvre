import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { findRoom, unit, indexAt, zoneAt } from '../src/core/palace.js'
import { deckId, deckNavigation, overlook } from '../src/rooms/visconti/viscontiDeck.js'
import { buildDeck } from '../src/rooms/visconti/viscontiDeckScene.js'
import { lower } from '../src/rooms/lower/lower.js'
import { arrival, nearest } from '../src/core/visit.js'
import { navigation } from '../src/core/architecture.js'
import { viscontiRoom } from '../src/rooms/visconti/viscontiScene.js'
import { visitorLevel } from '../src/rooms/visconti/visconti.js'
const zone = findRoom(deckId)
const raw = PNG.sync.read(readFileSync('public/maps/-1.png')).data
const raster = new Uint8Array(raw.length / 4)
for (let i = 0; i < raster.length; i++) raster[i] = raw[4 * i]
const deck = deckNavigation(raster, zone, unit, indexAt, zoneAt)
const works = lower.filter((w) => w.zone === zone)
const lowerCuts = []
viscontiRoom(new T.Scene(), lowerCuts)
const aisle = navigation(-1, raster.slice(), lowerCuts)
const mosaics = findRoom('292042', -2)
test('Visconti uses separate masks above and below the same plan position', () => {
  assert.equal(visitorLevel(findRoom(187, -2)), -2)
  assert.equal(visitorLevel(zone), -1)
  const [x, z] = overlook(unit)
  assert.ok(deck.pass(x, z))
  assert.equal(deck.at(x, z), zone)
  assert.equal(aisle.at(x, z), mosaics)
  assert.ok(!deck.pass(x, z + 0.38), 'a railing stops the visitor')
  assert.equal(deck.at(584 * unit, 405 * unit), zone)
  assert.ok(!deck.pass(584 * unit, 405 * unit))
  const down = nearest({ x, z, floor: -1, zone })
  assert.equal(down.zone, mosaics)
  assert.deepEqual(arrival(mosaics, aisle, down.dest), down.dest)
  assert.equal(aisle.at(...down.dest), mosaics)
  assert.ok(aisle.pass(...down.dest))
  const up = nearest({ x: down.dest[0], z: down.dest[1], floor: -1, zone: mosaics })
  assert.equal(up.zone, zone)
  assert.deepEqual(up.dest, overlook(unit))
})
test('The introduction case can be circled. Both works, the balcony and four thresholds connect to the entry', () => {
  const step = 0.13
  const key = (x, z) => Math.round(x / step) * 10000 + Math.round(z / step)
  const start = key(...arrival(zone, deck))
  const seen = new Set([start])
  for (const p of seen)
    for (const d of [1, -1, 10000, -10000]) {
      const v = p + d
      if (seen.has(v)) continue
      const x = Math.floor(v / 10000) * step,
        z = (v % 10000) * step
      if (deck.pass(x, z)) seen.add(v)
    }
  for (const [x, z] of [
    [569, 375.5],
    [596, 375.5],
    [610, 379.4],
    [550.8, 386.8],
    [562, 410],
    [565, 388.3],
    [565, 392.4],
  ])
    assert.ok(seen.has(key(x * unit, z * unit)), [x, z].join())
  assert.ok(seen.has(key(...overlook(unit))))
  assert.equal(works.length, 2)
  for (const w of works) {
    assert.equal(deck.at(...w.view), zone)
    assert.ok(seen.has(key(...w.view)), w.ark)
    assert.ok(!deck.pass(w.x, w.z))
  }
})
test('The two items are independent catalogue meshes with unoccluded close views through glass', () => {
  const { scene, pictures } = buildDeck(() => new T.Texture(), lower)
  scene.updateMatrixWorld()
  assert.equal(pictures.length, 2)
  assert.ok(Math.abs(works[0].x - works[1].x + 3.954) < 0.001)
  for (const w of works) {
    const [x, z] = w.view
    assert.ok(deck.sight({ x, z }, w))
    const eye = new T.Vector3(x, 1.65, z)
    const ray = new T.Raycaster(eye, new T.Vector3(w.x, w.y, w.z).sub(eye).normalize())
    const first = ray.intersectObject(scene).find((h) => !h.object.material.transparent)
    assert.equal(first?.object.userData.art, w.id)
  }
  assert.equal(
    deck.sight(
      { x: works[0].x, z: works[0].z },
      lower.find((w) => w.id === 1543),
    ),
    false,
  )
})
test('Supplementary Visconti views have distinct URLs, with the historic image set still intact', async () => {
  const { default: photos } = await import('../src/rooms/visconti/viscontiPhotos.json', { with: { type: 'json' } })
  const { default: views } = await import('../src/rooms/lower/lowerViews.json', { with: { type: 'json' } })
  const { gunzipSync } = await import('node:zlib')
  const shards = new Map()
  assert.equal(Object.keys(photos).length, 41)
  assert.equal(Object.values(photos).flat().length, 128)
  for (const [ark, seq] of Object.entries(photos)) {
    const shard = ark.slice(0, -3)
    if (!shards.has(shard))
      shards.set(shard, JSON.parse(gunzipSync(readFileSync('public/catalog/' + shard + '.json.gz'))))
    const row = shards.get(shard)[ark]
    assert.ok(row.currentLocation.includes('Salle 185'))
    const seen = new Set([...row.image.map((v) => v.urlImage), ...(views[ark] || []).map((v) => v.source)])
    for (const v of seq) {
      assert.ok(v.credit && v.url.startsWith('https://collections.louvre.fr/media/'))
      assert.ok(!seen.has(v.url))
      seen.add(v.url)
    }
  }
})
