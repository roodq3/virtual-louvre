import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { chapels, origins, chapelCases } from '../src/rooms/chapels/chapels.js'
import { chapelObject, chapelRoom } from '../src/rooms/chapels/chapelScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import { catalogueCase, showcase } from '../src/shared/cabinets.js'
import { wallViews } from '../src/ui/guide.js'

import images from '../src/catalog/roomImages.json' with { type: 'json' }

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
chapelRoom(scene, cuts, tex)
const targets = chapels.flatMap((w) => chapelObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('325 and 328. Four sightlines, all three walls of the chamber, and the real dimensions', () => {
  for (const w of chapels) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(byId(w.id), w)
    assert.equal(nav.at(x, z)?.n, w.n)
    assert.ok(nav.pass(x, z))
    const p = {
      x,
      z,
      floor: 0,
      zone: w.zone,
      sight: (t) => nav.sight({ x, z }, t),
    }
    assert.ok(visible(p, w) && inReach(p, w))
    const camera = new T.PerspectiveCamera(55, 1.667, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    assert.equal(ray.intersectObjects(targets, false)[0]?.object.userData.art, w.id)
    const first = ray.intersectObject(scene).find((r) => !r.object.material.transparent)
    assert.equal(first?.object.userData.art, w.id, w.inv)
    const box = new T.Box3()
    for (const m of targets.filter((m) => m.userData.art === w.id)) box.expandByObject(m, true)
    const size = box.getSize(new T.Vector3())
    for (const [d, m] of [
      [w.height, size.y],
      [w.width, size.x],
      [w.depth ?? w.length, size.z],
    ])
      if (d) assert.ok(Math.abs(d - m) < 0.003, w.inv + ' ' + m + ' ' + d)
    assert.ok(wallViews[w.n].some((v) => v[4].some(([id]) => id === w.id)))
  }
  const [x, z] = origins[325]
  for (const k of [-1, 1]) {
    const ray = new T.Raycaster(new T.Vector3(x + 1.815, 1.65, z + 1.56), new T.Vector3(k, 0, 0))
    assert.equal(ray.intersectObject(scene)[0]?.object.userData.art, 1876)
  }
  assert.ok(!nav.sight({ x: x + 4.1, z: z + 3.28 }, byId(1876)))
  assert.ok(!visible({ floor: 0, zone: findRoom(328) }, byId(1874)))
  assert.ok(!byId(1874).height && !byId(1877).width && !byId(1877).height)
})
test('325 and 328. Entrance, chapel interior, north and south passages', () => {
  for (const n of [325, 328]) assert.ok(nav.pass(...arrival(findRoom(n), nav)))
  const path = (n, a, b, c, d) => {
    const [x, z] = origins[n]
    for (let i = 0; i <= 100; i++) {
      const s = x + a + ((c - a) * i) / 100,
        t = z + b + ((d - b) * i) / 100
      assert.ok(nav.pass(s, t), 'Blocked at ' + [s / unit, t / unit])
    }
  }
  path(325, -1, 3.63, 3.8, 3.63)
  path(325, 1.815, 0.65, 1.815, 6.12)
  path(328, 1.38, -0.95, 1.38, 7.11)
  const [x, z] = origins[328]
  assert.equal(nav.at(x + 1.38, z - 0.95)?.n, '327')
  assert.equal(nav.at(x + 1.38, z + 7.11)?.n, '329')
  assert.ok(!nav.pass(x + 2.7, z + 1.94))
})
test('325 and 328. Six bilingual records, twelve local plates, no false precise location in case 1', () => {
  const { places, rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((w) => ['0_40', '0_42'].includes(places[w.ref].key))
  assert.equal(records.length, 6)
  let total = 0
  for (const c of chapelCases) {
    assert.equal(catalogueCase(c.id), c)
    assert.equal(records.filter((w) => w.ref === c.ref).length, c.count)
    if (c.number === 1) assert.ok(!showcase(c.id))
  }
  for (const row of records) {
    const w = chapels.find((w) => w.ark === row.ark)
    assert.equal(!w, row.ref === 223)
    assert.ok(w || images[row.ark])
    assert.ok((w?.title || caseTitle(row.ark)).every(Boolean))
    assert.ok((w?.description || caseNote(row)).every((d) => d && !/误差|±|复核|偏差|模型图区/.test(d)))
    const views = caseViews[row.ark] || []
    assert.ok(views.every((v) => v.credit && v.source))
    total += 1 + views.length
  }
  assert.equal(total, 12)
})
