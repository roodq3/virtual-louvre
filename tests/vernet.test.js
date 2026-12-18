import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { vernet, vernetZone, vernetPhotos, vernetOrigin, vernetSight, medals } from '../src/rooms/vernet/vernet.js'
import { vernetRoom } from '../src/rooms/vernet/vernetScene.js'
import { vernetObject } from '../src/rooms/vernet/vernetObjects.js'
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
vernetRoom(scene, cuts, tex)
const targets = vernet.flatMap((w) => vernetObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = vernetOrigin

test('642. Both arches, four freestanding cases and each viewing position share one walkable area', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 49]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -18 || i > 118 || j < 0 || j > 90 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-1.65, 4.94],
    [11.55, 4.94],
    ...[...vernet.map((w) => w.view), arrival(vernetZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [3.97, 5.47],
    [6.68, 5.47],
    [3.93, 1.94],
    [7.96, 2.74],
  ]) {
    assert.ok(!pass(x, z))
  }
  assert.equal(nav.at(X - 1.65, Z + 4.94), findRoom(643, 1))
  assert.equal(nav.at(X + 11.55, Z + 4.94), findRoom(641, 1))
})
test('642. All 27 inspection rays reach their own model through the glass', () => {
  const faults = []
  for (const w of vernet) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), vernetZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')
    assert.equal(byId(w.id), w)
    const p = { x, z, floor: 1, zone: vernetZone, sight: (t) => nav.sight({ x, z, zone: vernetZone }, t) }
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
  assert.deepEqual(medals.map((a) => a[0]).sort(), [-1, 0, 1, 2, 3, 4, 5, 6])
  assert.equal(targets.filter((t) => t.userData.art === 1903).length, 8)
})
test('642. All 151 records have local pictures and bilingual notes, including the historic case 3 label', () => {
  const data = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const rows = data.rows.filter((r) => data.places[r.ref].key === vernetZone.key)
  assert.equal(rows.length, 151)
  const historical = 'cl010009353'
  assert.ok(rows.some((r) => r.ark === historical))
  assert.ok(!vernet.some((w) => w.ark === historical))
  const pins = new Set(vernetPhotos.flatMap((v) => v[4].map((pt) => pt[0])))
  assert.ok(vernet.every((w) => pins.has(w.id)))
  assert.equal(pins.size, 28)
  assert.ok([...pins].filter((x) => typeof x === 'string').every((a) => rows.some((r) => r.ark === a)))
  const notes = JSON.parse(readFileSync('src/rooms/vernet/vernetNotes.json'))
  let count = 0
  for (const a of rows.map((r) => r.ark)) {
    const w = vernet.find((w) => w.ark === a)
    assert.ok((w || notes[a]).description.every((s) => s.length && !/±|误差|修复备注/.test(s)))
    const path = w ? 'art/' + w.id : 'objects/' + a
    assert.ok(readFileSync('public/' + path + '.jpg').length)
    count++
    for (const v of caseViews[a] || []) {
      assert.ok(v.credit && v.source && readFileSync('public/views/' + v.file + '.jpg').length)
      count++
    }
  }
  assert.equal(count, 227)
})

test('642. The display can rotate an amulet without changing any catalogue measurement', async () => {
  const { dimensionsLabel } = await import('../src/core/dimensions.js')
  const expected = [
    [1918, 0.087, 0.026, '长 8.7 厘米，宽 2.6 厘米，厚 1.6 厘米'],
    [1919, 0.028, 0.0361, '高 1.74 厘米，长 3.61 厘米，宽 2.8 厘米'],
    [1924, 0.013, 0.0308, '长 3.08 厘米，宽 1.3 厘米，厚 0.3 厘米'],
    [1925, 0.04, 0.023, '高 2.3 厘米，长 4 厘米，厚 0.1 厘米'],
  ]
  for (const [id, fw, fh, label] of expected) {
    const w = byId(id)
    assert.equal(
      dimensionsLabel(w, (a) => a),
      label,
    )
    assert.ok(Math.abs(w.fw - fw) < 1e-7 && Math.abs(w.fh - fh) < 1e-7)
    assert.match(
      dimensionsLabel(w, (_, s) => s),
      /Length .+ cm/,
    )
  }
})
