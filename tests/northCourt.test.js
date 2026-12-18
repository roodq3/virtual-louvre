import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { northCourt, courtOrigin, courtRise, northCase, flight } from '../src/rooms/northCourt/northCourt.js'
import extra from '../src/rooms/northCourt/northCourtExtra.json' with { type: 'json' }
import { northCourtObject } from '../src/rooms/northCourt/northCourtObjects.js'
import { northCourtRoom } from '../src/rooms/northCourt/northCourtScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival, nearest } from '../src/core/visit.js'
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
northCourtRoom(scene, cuts, tex)
const targets = northCourt.flatMap((w) => northCourtObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('327. Scaled objects are the first surfaces under the reticle, including on the stairs', () => {
  for (const w of northCourt) {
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
    camera.position.set(x, 1.65 + courtRise(0, x, z), z)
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
      [w.length ?? w.width, size.x],
      [w.length ? w.width : w.depth, size.z],
    ])
      if (d) assert.ok(Math.abs(d - m) < 0.003, w.inv + ' ' + m + ' ' + d)
    assert.ok(wallViews[w.n].some((v) => v[4].some(([id]) => id === w.id)))
  }
})
test('327. Four exits, door clearance, rising flight and left-hand transfer', () => {
  const [x, z] = courtOrigin,
    zone = findRoom(327)
  assert.ok(nav.pass(...arrival(zone, nav)))
  const line = (a, b, c, d, n) => {
    for (let i = 0; i <= 120; i++) {
      const u = x + a + ((c - a) * i) / 120,
        v = z + b + ((d - b) * i) / 120
      assert.ok(nav.pass(u, v), 'Blocked at ' + [u / unit, v / unit])
    }
    assert.equal(nav.at(x + c, z + d)?.n, String(n))
  }
  line(4.95, 6, 4.95, -2.5, 324)
  line(12.5, 6.2, -1.3, 6.2, 334)
  line(13.5, 4, 13.5, -2.5, 326)
  line(13.5, 4, 13.5, 11.4, 328)
  line(flight.axis, 5.44, flight.axis, 14.25, 327)
  line(flight.axis, 14.25, 4.58, 14.33, 327)
  assert.equal(nearest({ floor: 0, x: x + 4.58, z: z + 14.33, zone })?.zone.id, '165624')
  assert.ok(!nav.pass(x + flight.axis, z + 15.18))
  assert.ok(!nav.pass(x + 4.58, z + 15.58))
  for (let i = 0; i <= flight.count; i++) {
    const u = x + flight.axis,
      v = z + flight.start + (i * flight.run) / flight.count
    assert.ok(Math.abs(courtRise(0, u, v) - (i * flight.rise) / flight.count) < 1e-6)
    assert.equal(courtRise(1, u, v), 0)
  }
  const ray = new T.Raycaster(new T.Vector3(x + 13.68, 1.65, z + 1.2), new T.Vector3(0, 0, -1), 0, 2.4)
  const closed = (d) => {
    scene.userData.courtDoor(x + 13.68, z + d)
    scene.updateMatrixWorld(true)
    return ray.intersectObject(scene).length > 0
  }
  assert.ok(closed(4) && !closed(0.35) && !closed(-0.35) && closed(-3))
})
test('327. All 165 records bilingual, 192 local photographs and 16 optional additions', () => {
  const { places, rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((w) => places[w.ref].key === '0_37')
  assert.equal(records.length, 165)
  let total = 0
  for (const c of [northCase]) {
    assert.equal(catalogueCase(c.id), c)
    assert.equal(records.filter((w) => w.ref === c.ref).length, c.count)
    if (c.number === 1) assert.ok(!showcase(c.id))
  }
  for (const row of records) {
    const w = northCourt.find((w) => w.ark === row.ark)
    assert.equal(!w, row.ref === 14)
    assert.ok(w || images[row.ark])
    assert.ok((w?.title || caseTitle(row.ark)).every(Boolean))
    assert.ok((w?.description || caseNote(row)).every((d) => d && !/误差|±|复核|偏差|模型图区/.test(d)))
    const views = caseViews[row.ark] || []
    assert.ok(views.every((v) => v.credit && v.source))
    total += 1 + views.length
  }
  assert.equal(total, 192)
  assert.equal(Object.values(extra).flat().length, 16)
  for (const [ark, views] of Object.entries(extra)) {
    assert.ok(records.some((r) => r.ark === ark))
    assert.ok(views.every((v) => v.credit && v.url.startsWith('https://collections.louvre.fr/media/')))
  }
})
