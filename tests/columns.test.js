import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { columns, columnsZone, columnsPhotos, columnsOrigin, columnsSight } from '../src/rooms/columns/columns.js'
import { columnsRoom } from '../src/rooms/columns/columnsScene.js'
import { columnsObject } from '../src/rooms/columns/columnsObjects.js'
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
columnsRoom(scene, cuts, tex)
const targets = columns.flatMap((w) => columnsObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = columnsOrigin

test('645. Both arches, three freestanding cases and each viewing position share one walkable area', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, -45]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -126 || i > 126 || j < -58 || j > 58 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-11.6, 1.04],
    [11.6, 1.04],
    [0, -2],
    [2, 0],
    [-2, 0],
    [0, 2],
    ...[...columns.map((w) => w.view), arrival(columnsZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [0, 0],
    [2.9, 2.66],
    [-2.89, 2.71],
    [0, 4.09],
    [4.77, -0.594],
  ]) {
    assert.ok(!pass(x, z))
  }
  assert.equal(nav.at(X - 11.6, Z + 1.04), findRoom(646, 1))
  assert.equal(nav.at(X + 11.6, Z + 1.04), findRoom(644, 1))
})
test('645. All four inspection rays reach their own model through the glass', () => {
  const faults = []
  for (const w of columns) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), columnsZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')
    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone: columnsZone,
      sight: (t) => nav.sight({ x, z, zone: columnsZone }, t),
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
  assert.equal(targets.filter((t) => t.userData.art === 1974).length, 3)
})
test('645. All 775 records have local pictures and bilingual notes, including the historical installations', () => {
  const data = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const rows = data.rows.filter((r) => data.places[r.ref].key === columnsZone.key)
  assert.equal(rows.length, 775)
  const historical = 'cl010252923'
  assert.ok(rows.some((r) => r.ark === historical))
  assert.ok(!columns.some((w) => w.ark === historical))
  const pins = new Set(columnsPhotos.flatMap((v) => v[4].map((pt) => pt[0])))
  assert.ok(columns.every((w) => pins.has(w.id)))
  assert.equal(pins.size, 21)
  assert.ok([...pins].filter((x) => typeof x === 'string').every((a) => rows.some((r) => r.ark === a)))
  const notes = JSON.parse(readFileSync('src/rooms/columns/columnsNotes.json'))
  let count = 0
  for (const a of rows.map((r) => r.ark)) {
    const w = columns.find((w) => w.ark === a)
    assert.ok((w || notes[a]).description.every((s) => s.length && !/±|误差|修复备注/.test(s)))
    const path = w ? 'art/' + w.id : 'objects/' + a
    assert.ok(readFileSync('public/' + path + '.jpg').length)
    count++
    for (const v of caseViews[a] || []) {
      assert.ok(v.credit && v.source && readFileSync('public/views/' + v.file + '.jpg').length)
      count++
    }
  }
  assert.equal(count, 805)
})
