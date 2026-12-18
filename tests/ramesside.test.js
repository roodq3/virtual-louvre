import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { ramesside, ramZone, ramPhotos, ramOrigin, ramSight, friezes } from '../src/rooms/ramesside/ramesside.js'
import { ramRoom } from '../src/rooms/ramesside/ramessideScene.js'
import { ramObject } from '../src/rooms/ramesside/ramessideObjects.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival, nearest } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  tex = () => new T.Texture(),
  cuts = []
ramRoom(scene, cuts, tex)
const targets = ramesside.flatMap((w) => ramObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = ramOrigin

test('641. Clear passage from 642 to the south landing and from each viewpoint to the central aisle', () => {
  const route = (a, b, c, d) => {
    for (let k = 0; k <= 120; k++) {
      const x = a + ((c - a) * k) / 120,
        z = b + ((d - b) * k) / 120
      assert.ok(nav.pass(X + x, Z + z), 'passage ' + [x, z])
    }
  }
  route(-1.65, 4.85, 4.19, 4.85)
  route(4.19, 4.85, 7.8, 4.156)
  route(7.8, 4.156, 16.675, 4.156)
  assert.equal(nav.at(X - 1.65, Z + 4.85), findRoom(642))
  assert.equal(nav.at(X + 16.675, Z + 4.156), findRoom('165624', 1))
  for (const w of ramesside) {
    const x = w.view[0] - X,
      z = w.view[1] - Z
    route(x, z, x, 4.106)
  }
  for (const [x, z] of [
    [0.4, 7.221],
    [0.442, 1.138],
    [6.684, 2.413],
    [3.85, 0.441],
  ])
    assert.ok(!nav.pass(X + x, Z + z))
  assert.ok(nav.pass(...arrival(ramZone, nav)))
})
test('641. All 17 sight lines through the glass, from the Queen to the ceiling', () => {
  const faults = []
  for (const w of ramesside) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), ramZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')
    assert.equal(byId(w.id), w)
    const p = { x, z, floor: 1, zone: ramZone, sight: (t) => nav.sight({ x, z, zone: ramZone }, t) }
    assert.ok(visible(p, w) && inReach(p, w), w.id + ' sight')
    const camera = new T.PerspectiveCamera(58, 1.67, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const first = ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
    if (first?.object.userData.art !== w.id)
      faults.push([
        w.id,
        first?.object.userData.art,
        first?.point
          .clone()
          .sub(new T.Vector3(X, 0, Z))
          .toArray(),
      ])
  }
  assert.deepEqual(faults, [])
  assert.deepEqual(friezes.map((a) => a[7]).sort(), [0, 1, 2, 3, 4, 5])
  assert.equal(targets.filter((t) => t.userData.art === 1887).length, 6)
})
test('641. The 2019 relief stays in the archive. Each of 53 entries and the historical pin has a local picture', () => {
  const data = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const rows = data.rows.filter((r) => data.places[r.ref].key === ramZone.key)
  assert.equal(rows.length, 53)
  const historical = 'cl010009693'
  assert.ok(!rows.some((r) => r.ark === historical))
  assert.ok(!ramesside.some((w) => w.ark === historical))
  const pins = new Set(ramPhotos.flatMap((v) => v[4].map((pt) => pt[0])))
  assert.deepEqual(pins, new Set([...ramesside.map((w) => w.id), historical]))
  const notes = JSON.parse(readFileSync('src/rooms/ramesside/ramessideNotes.json'))
  let count = 0
  for (const a of [...rows.map((r) => r.ark), historical]) {
    const w = ramesside.find((w) => w.ark === a)
    assert.ok((w || notes[a]).description.every((s) => s.length && !/±|误差|修复备注/.test(s)))
    const path = w ? 'art/' + w.id : 'objects/' + a
    assert.ok(readFileSync('public/' + path + '.jpg').length)
    count++
    for (const v of caseViews[a] || []) {
      assert.ok(v.credit && v.source && readFileSync('public/views/' + v.file + '.jpg').length)
      count++
    }
  }
  assert.equal(count, 173)
})
