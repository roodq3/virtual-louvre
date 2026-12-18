import { glassOrigin as centre } from '../src/rooms/glass/glass.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import * as T from 'three'
import { works, exhibits } from '../src/catalog/gallery.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { arrival } from '../src/core/visit.js'
import { inReach, visible } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
import { glassRoom, glassArt } from '../src/rooms/glass/glassScene.js'

const room = findRoom(661, 1)
const group = exhibits.filter((w) => w.zone === room)
test('All room 661 records retain every archived photo and its attribution', () => {
  const entries = works.filter((w) => w.zone === room)
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { places, rows } = load('archive')
  const expected = rows.filter((r) => places[r.ref].key === room.key)
  assert.equal(entries.length, 57)
  assert.equal(group.length, 21)
  assert.deepEqual(new Set(entries.map((w) => w.ark)), new Set(expected.map((r) => r.ark)))
  let old = 0,
    now = 0
  for (const w of entries) {
    const views = [w, ...(w.reverse ? [w.reverse] : []), ...(caseViews[w.ark] || [])]
    assert.equal(new Set(views.map((v) => v.source)).size, views.length)
    const r = load('catalog/' + w.ark.slice(0, -3))[w.ark]
    for (const im of r.image) {
      old++
      assert.equal(views.find((v) => v.source === im.urlImage)?.credit, im.copyright, w.ark)
    }
    for (const v of views) {
      if (v.source.startsWith('https://collections.louvre.fr/')) now++
      const f = v === w ? 'art/' + w.id : v === w.reverse ? 'art/' + w.id + 'r' : 'views/' + v.file
      assert.ok(statSync('public/' + f + '.jpg').size > 1000)
      assert.ok(v.credit && v.pixels.every((x) => x > 0))
    }
  }
  assert.equal(old, 176)
  assert.equal(now, 182)
})
test('All twenty-one historical locations have picture references and clear approach paths', () => {
  const marked = new Set(wallViews[661].flatMap((row) => row[4].map(([id]) => id)))
  assert.deepEqual(marked, new Set(group.map((w) => w.id)))
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[4 * i])
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  const nav = navigation(1, raster, cuts)
  const start = arrival(room, nav)
  assert.equal(nav.at(...start), room)
  assert.ok(nav.pass(...start))
  for (const w of group) {
    const [x, z] = w.view,
      p = { floor: 1, zone: room, x, z }
    assert.ok(
      nav.at(x, z) === room && nav.pass(x, z) && nav.sight(p, w) && visible(p, w) && inReach(p, w),
      w.id,
    )
  }

  for (const x of [-1.86, 1.86]) assert.ok(!nav.pass(centre[0] + x, centre[1] + 4.29))
  for (const sign of [-1, 1]) {
    const x = centre[0] + sign * 6.39,
      z = centre[1] + 2
    assert.ok(!nav.pass(x, z))
    for (const w of group) assert.equal(nav.sight({ x, z, zone: room }, w), false)
  }
  // Route from room 704 through the offset eastern opening to room 660.
  const path = [
    [-9.6, -2.39],
    [-5, -2.39],
    [0, 0],
    [4.7, -2.73],
    [6.38, -2.73],
    [6.38, -0.59],
    [9.98, -0.59],
  ]
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1],
      [c, d] = path[i]
    for (let j = 0; j <= 120; j++)
      assert.ok(
        nav.pass(centre[0] + a + ((c - a) * j) / 120, centre[1] + b + ((d - b) * j) / 120),
        'Aisle ' + i + ' step ' + j,
      )
  }
})
test('All ceiling, wall and cabinet views put the intended work first along the viewing ray', () => {
  const scene = new T.Scene()
  glassRoom(scene, [], () => new T.Texture())
  for (const w of group) glassArt(scene, w, new T.Texture())
  scene.updateMatrixWorld()
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  for (const w of group) {
    const [x, z, yaw, pitch] = w.view
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObject(scene).find((it) => !it.object.material.transparent)
    assert.equal(hit?.object.userData.art, w.id)
  }
})
