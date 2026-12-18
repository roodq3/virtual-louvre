import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { clarac, claracZone, claracPhotos, claracOrigin, claracSight, grisaille } from '../src/rooms/clarac/clarac.js'
import { claracRoom } from '../src/rooms/clarac/claracScene.js'
import { claracObject } from '../src/rooms/clarac/claracObjects.js'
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
claracRoom(scene, cuts, tex)
const targets = clarac.flatMap((w) => claracObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = claracOrigin

test('649. Both arches, two benches and each viewing position share one walkable area', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 49]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -18 || i > 92 || j < 0 || j > 90 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-1.65, 4.94],
    [5.96, 7.53],
    [5, 7.47],
    [2.6, 7.47],
    [8.72, 4.94],
    ...[...clarac.map((w) => w.view), arrival(claracZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [0.52, 1.746],
    [0.52, 6.638],
    [3.51, 8.81],
    [0.955, 0.31],
  ]) {
    assert.ok(!pass(x, z))
  }
  assert.equal(nav.at(X - 1.65, Z + 4.94), findRoom(650, 1))
  assert.equal(nav.at(X + 8.72, Z + 4.94), findRoom(648, 1))
})
test('649. All 3 inspection rays reach their own model below the cornice', () => {
  const faults = []
  for (const w of clarac) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), claracZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')

    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone: claracZone,
      sight: (t) => nav.sight({ x, z, zone: claracZone }, t),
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
  assert.equal(targets.filter((t) => t.userData.art === 2015).length, 4)
  assert.deepEqual(
    grisaille.map((a) => a[0]).sort((a, b) => a - b),
    Array.from({ length: 8 }, (_, k) => k),
  )
  assert.equal(targets.filter((t) => t.userData.art === 2016).length, 8)
})

test('649. Three separate catalogue records with their thirteen local plates and photograph pins', () => {
  const data = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const rows = data.rows.filter((r) => data.places[r.ref].key === claracZone.key)
  assert.equal(rows.length, 3)
  const pins = new Set(claracPhotos.flatMap((v) => v[4].map((pt) => pt[0])))
  let count = 0
  for (const w of clarac) {
    assert.ok(rows.some((r) => r.ark === w.ark) && pins.has(w.id))
    assert.ok(w.description.every((s) => s.length && !/±|误差|修复备注/.test(s)))
    assert.ok(readFileSync('public/art/' + w.id + '.jpg').length)
    count++
    for (const v of caseViews[w.ark] || []) {
      assert.ok(v.credit && v.source && readFileSync('public/views/' + v.file + '.jpg').length)
      count++
    }
  }
  assert.equal(count, 13)
})
