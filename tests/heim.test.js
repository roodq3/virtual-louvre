import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { heim, heimZone, heimPhotos, heimOrigin, heimSight, grisaille } from '../src/rooms/heim/heim.js'
import { heimRoom } from '../src/rooms/heim/heimScene.js'
import { heimObject } from '../src/rooms/heim/heimObjects.js'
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
heimRoom(scene, cuts, tex)
const targets = heim.flatMap((w) => heimObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = heimOrigin

test('648. Both arches, six freestanding cases and each viewing position share one walkable area', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 49]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -18 || i > 155 || j < 0 || j > 90 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-1.65, 4.94],
    [6.62, 7.53],
    [5, 7.47],
    [2.6, 7.47],
    [14.71, 4.94],
    ...[...heim.map((w) => w.view), arrival(heimZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [5.89, 3.48],
    [5.89, 6.25],
    [6.33, 5.02],
    [8.696, 4.81],
    [7.895, 3.652],
    [7.94, 6.21],
    [4.985, 4.13],
    [1.615, 0.31],
    [6.565, 8.56],
  ]) {
    assert.ok(!pass(x, z))
  }
  assert.equal(nav.at(X - 1.65, Z + 4.94), findRoom(649, 1))
  assert.equal(nav.at(X + 14.71, Z + 4.94), findRoom(647, 1))
})
test('648. All 7 inspection rays reach their own model through the glass', () => {
  const faults = []
  for (const w of heim) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), heimZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')
    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone: heimZone,
      sight: (t) => nav.sight({ x, z, zone: heimZone }, t),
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
    Array.from({ length: 11 }, (_, k) => k),
  )
  assert.equal(targets.filter((t) => t.userData.art === 2008).length, 11)
})
test('648. 410 local covers and bilingual notes, including the historical installations', () => {
  const data = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const rows = data.rows.filter((r) => data.places[r.ref].key === heimZone.key)
  assert.equal(rows.length, 410)
  const historical = 'cl010260117'
  assert.ok(rows.some((r) => r.ark === historical))
  assert.ok(!heim.some((w) => w.ark === historical))
  const pins = new Set(heimPhotos.flatMap((v) => v[4].map((pt) => pt[0])))
  assert.ok(heim.every((w) => pins.has(w.id)))
  assert.equal(pins.size, 7)
  assert.ok([...pins].filter((x) => typeof x === 'string').every((a) => rows.some((r) => r.ark === a)))
  const notes = JSON.parse(readFileSync('src/rooms/heim/heimNotes.json'))
  const local = JSON.parse(readFileSync('src/catalog/roomImages.json'))
  let count = 0
  for (const a of rows.map((r) => r.ark)) {
    const w = heim.find((w) => w.ark === a)
    assert.ok((w || notes[a]).description.every((s) => s.length && !/±|误差|修复备注/.test(s)))
    if (!w) assert.ok(local[a])
    const path = w ? 'art/' + w.id : 'objects/' + a
    assert.ok(readFileSync('public/' + path + '.jpg').length)
    count++
    for (const v of caseViews[a] || []) {
      assert.ok(v.credit && v.source && readFileSync('public/views/' + v.file + '.jpg').length)
      count++
    }
  }
  assert.equal(count, 434)
})
