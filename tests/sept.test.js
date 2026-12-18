import { centre, screens } from '../src/rooms/sept/sept.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readPublic } from '../scripts/studioViews.mjs'
import { readFileSync } from 'node:fs'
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
import { septRoom, septArt } from '../src/rooms/sept/septScene.js'

const room = findRoom(709, 1)
const group = exhibits.filter((w) => w.zone === room)
test('All room 709 records retain every archived photo and its attribution', () => {
  const entries = works.filter((w) => w.zone === room)
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { places, rows } = load('archive')
  const expected = rows.filter((r) => places[r.ref].key === room.key)
  assert.equal(entries.length, 108)
  assert.equal(group.length, 15)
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
      assert.ok(readPublic('/' + f + '.jpg').length > 1000)
      assert.ok(v.credit && v.pixels.every((x) => x > 0))
    }
  }
  assert.equal(old, 485)
  assert.equal(now, 485)
})
test('All fifteen historical locations have picture references and clear approach paths', () => {
  const marked = new Set(wallViews[709].flatMap((row) => row[4].map(([id]) => id)))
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

  for (const [s, z] of Object.values(screens)) {
    const x = centre[0] + s * 1.2
    assert.ok(!nav.pass(x, z + centre[1]))
    assert.ok(!nav.sight({ x, z: z + centre[1] - 2, zone: room }, { x, z: z + centre[1] + 2 }))
  }
  // Continuous route from 710, past both sets of transverse screens, to the offset north exit.
  const path = [
    [0, 17],
    [0, 12],
    [-1.18, 10],
    [-1.18, 3],
    [1.15, -1],
    [1.15, -13],
    [1.57, -15.76],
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
  for (const w of group)
    for (const v of group) {
      if (w === v || w.sept !== v.sept) continue
      assert.ok(
        Math.hypot(w.x - v.x, w.z - v.z) > (w.fw + v.fw) / 2 || Math.abs(w.y - v.y) > (w.fh + v.fh) / 2,
        w.id + ' overlaps ' + v.id,
      )
    }
})
test('Every approach points directly at its panel, including the two miniature pictures behind glass', () => {
  const scene = new T.Scene()
  septRoom(scene, [])
  for (const w of group) {
    const pic = septArt(scene, w, new T.Texture())
    pic.geometry.computeBoundingBox()
    const dim = pic.geometry.boundingBox.getSize(new T.Vector3())
    assert.ok(
      Math.abs(dim.x - (w.diameter ? w.fw : w.width)) < 1e-5 &&
        Math.abs(dim.y - (w.diameter ? w.fh : w.height)) < 1e-5,
    )
  }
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
