import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { picot, picotZone, picotPhotos, picotOrigin, picotSight, grisaille } from '../src/rooms/picot/picot.js'
import { picotRoom } from '../src/rooms/picot/picotScene.js'
import { picotObject } from '../src/rooms/picot/picotObjects.js'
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
picotRoom(scene, cuts, tex)
const targets = picot.flatMap((w) => picotObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = picotOrigin

test('644. Both arches, three freestanding cases and each viewing position share one walkable area', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 49]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -18 || i > 103 || j < 0 || j > 90 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-1.65, 4.94],
    [7.2, 7.84],
    [5, 7.84],
    [2.6, 7.84],
    [9.65, 4.94],
    ...[...picot.map((w) => w.view), arrival(picotZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [6.415, 6.232],
    [3.251, 6.232],
    [6.827, 2.88],
    [4.03, 0.538],
  ]) {
    assert.ok(!pass(x, z))
  }
  assert.equal(nav.at(X - 1.65, Z + 4.94), findRoom(645, 1))
  assert.equal(nav.at(X + 9.65, Z + 4.94), findRoom(643, 1))
})
test('644. All 14 inspection rays reach their own model through the glass', () => {
  const faults = []
  for (const w of picot) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), picotZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')
    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone: picotZone,
      sight: (t) => nav.sight({ x, z, zone: picotZone }, t),
    }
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
  assert.deepEqual(
    grisaille.map((a) => a[0]).sort((a, b) => a - b),
    Array.from({ length: 8 }, (_, k) => k),
  )
  assert.equal(targets.filter((t) => t.userData.art === 1961).length, 8)
})
test('644. All 100 records have local pictures and bilingual notes, including the historical installations', () => {
  const data = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const rows = data.rows.filter((r) => data.places[r.ref].key === picotZone.key)
  assert.equal(rows.length, 100)
  const historical = 'cl010007172'
  assert.ok(rows.some((r) => r.ark === historical))
  assert.ok(!picot.some((w) => w.ark === historical))
  const pins = new Set(picotPhotos.flatMap((v) => v[4].map((pt) => pt[0])))
  assert.ok(picot.every((w) => pins.has(w.id)))
  assert.equal(pins.size, 14)
  assert.ok([...pins].filter((x) => typeof x === 'string').every((a) => rows.some((r) => r.ark === a)))
  const notes = JSON.parse(readFileSync('src/rooms/picot/picotNotes.json'))
  let count = 0
  for (const a of rows.map((r) => r.ark)) {
    const w = picot.find((w) => w.ark === a)
    assert.ok((w || notes[a]).description.every((s) => s.length && !/±|误差|修复备注/.test(s)))
    const path = w ? 'art/' + w.id : 'objects/' + a
    assert.ok(readFileSync('public/' + path + '.jpg').length)
    count++
    for (const v of caseViews[a] || []) {
      assert.ok(v.credit && v.source && readFileSync('public/views/' + v.file + '.jpg').length)
      count++
    }
  }
  assert.equal(count, 218)
})
