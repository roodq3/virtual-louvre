import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { caryatids, obstacles, origin } from '../src/rooms/caryatids/caryatids.js'
import { caryatidsRoom, caryatidObject } from '../src/rooms/caryatids/caryatidsScene.js'
import { navigation } from '../src/core/architecture.js'
import { batch, colored } from '../src/core/scene.js'
import { arrival } from '../src/core/visit.js'
import { caseViews } from '../src/catalog/caseViews.js'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import { byId } from '../src/catalog/gallery.js'
import { inReach, visible } from '../src/core/walk.js'
import { findRoom } from '../src/core/palace.js'
import { wallViews, pins } from '../src/ui/guide.js'

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = Uint8Array.from(img.data.filter((v, k) => k % 4 === 0))
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
caryatidsRoom(scene, cuts, tex)
const placed = caryatids.filter((w) => w.wall)
const pics = placed.flatMap((w) => caryatidObject(scene, w, tex))
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('Fourteen Caryatids gallery views select each figure and drum independently', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(placed.length, 14)
  for (const w of placed) {
    const [x, z, a, p] = w.view
    assert.equal(nav.at(x, z), w.zone)
    assert.ok(nav.pass(x, z), w.inv + ' viewpoint inside collision')
    const visitor = {
      x,
      z,
      zone: w.zone,
      floor: 0,
      sight: (target) => nav.sight({ x, z }, target),
    }
    assert.ok(inReach(visitor, w) && visible(visitor, w), w.inv)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(p, a, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObjects(pics, false)[0]
    const visibleObject = ray.intersectObject(scene).find(({ object: o }) => !o.material.transparent)
    assert.equal(hit?.object.userData.art, w.id, w.inv)
    assert.equal(visibleObject?.object.userData.art, w.id, w.inv)
    assert.ok(
      pins[291592].some(([id]) => id === w.id) ||
        wallViews[w.n].some((photo) => photo[4].some((row) => row[0] === w.id)),
      w.inv,
    )
  }
})
test('The current gallery has 34 records and fourteen evidenced positions. All 38 June entries have local media', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const members = rows.filter((r) => places[r.ref].key === '0_10')
  assert.equal(members.length, 38)
  assert.equal(caryatids.length, 34)
  const sources = new Map()
  let photographs = 0
  for (const r of members) {
    const shard = r.ark.slice(0, -3)
    if (!sources.has(shard)) {
      sources.set(shard, JSON.parse(gunzipSync(readFileSync('public/catalog/' + shard + '.json.gz'))))
    }
    const source = sources.get(shard)[r.ark]
    const credits = new Map(source.image.map((v) => [v.urlImage, v.copyright]))
    const w = caryatids.find((w) => w.ark === r.ark)
    if (!w) {
      assert.ok(['cl010277493', 'cl010278716', 'cl010278914', 'cl010382823'].includes(r.ark))
      assert.ok(roomImages[r.ark] && readFileSync('public/objects/' + r.ark + '.jpg').length)
      continue
    }
    assert.equal(byId(w.id), w)
    assert.equal(w.zone, findRoom(348, 0))
    assert.ok(!/±|待核|误差|偏差|unconfirmed|modelled/i.test(w.description.join(' ')))
    const local = [w, ...(caseViews[w.ark] || [])]
    assert.equal(new Set(local.map((v) => v.source)).size, local.length)
    for (const v of local) assert.equal(credits.get(v.source), v.credit, w.ark)
    if (w.wall) assert.equal(local.length, source.image.length)
    for (const v of caseViews[w.ark] || []) {
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length)
      photographs++
    }
    photographs++
  }
  assert.equal(photographs, 233)
})
test('Walk from the southern opening, around either side of the rail, through the loft and north doorway', () => {
  const [x, z] = origin
  const zone = findRoom(348, 0)
  const start = arrival(zone, nav)
  assert.equal(nav.at(...start), zone)
  for (const [a, b] of obstacles) assert.ok(!nav.pass(x + a, z + b))
  for (const side of [-1, 1]) {
    const path = [
      [0, 30.44],
      [0, 23],
      [side * 2.25, 18.85],
      [side * 2.25, 12.37],
      [0, 8.52],
      [0, 1.63],
      [-1.22, 0.94],
      [-1.22, -1.73],
    ]
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [c, d] = path[i]
      for (let j = 0; j <= 100; j++) {
        const u = a + ((c - a) * j) / 100,
          v = b + ((d - b) * j) / 100
        assert.ok(nav.pass(x + u, z + v), [u, v].join(', '))
      }
    }
  }
})

test('The south arch, Centaur rail and fluted columns leave a path into 346 from both aisles', () => {
  const [x, z] = origin
  for (const sign of [-1, 1]) {
    const route = [
      [0, 27.6],
      [0, 30.66],
      [2.1 * sign, 31.6],
      [2.1 * sign, 34.7],
      [0, 35.7],
      [-4.05, 36.74],
      [-4.05, 39.83],
      [-4.05, 40.4],
    ]
    for (const [index, [a, b]] of route.slice(1).entries()) {
      const [prevX, prevZ] = route[index]
      for (let step = 0; step <= 120; step++) {
        const u = prevX + ((a - prevX) * step) / 120,
          v = prevZ + ((b - prevZ) * step) / 120
        assert.ok(nav.pass(x + u, z + v), 'Blocked near ' + [u, v].join(', '))
      }
    }
    assert.equal(nav.at(x - 4.05, z + 40.4).n, '346')
  }
  for (const [sx, sz] of [
    [0, 37.52],
    [1.3, 32.19],
    [-2.84, 25.5],
  ])
    assert.ok(!nav.pass(x + sx, z + sz))
})
