import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { seances, seancesZone, seancesPhotos, seancesOrigin } from '../src/rooms/seances/seances.js'
import { seancesRoom } from '../src/rooms/seances/seancesScene.js'
import { seancesObject } from '../src/rooms/seances/seancesObjects.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  tex = () => new T.Texture(),
  cuts = []
seancesRoom(scene, cuts, tex)
const targets = seances.flatMap((w) => seancesObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = seancesOrigin
test('663. The offset north exit and the door to 662 lead to all 17 viewing positions', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[63, 59]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 127 || j < -24 || j > 352 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [11.14, -2.17],
    [6.63, 33.86],
    [1.64, 15.7],
    [11.16, 18.6],
    [3.13, 13.11],
    [7.65, 9.13],
    [4.98, 28.32],
    ...[...seances.map((w) => w.view), arrival(seancesZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [9.03, 11.02],
    [3.73, 11.02],
    [6.35, 17.3],
  ])
    assert.ok(!pass(x, z), [x, z].join())
})
test('663. Seventeen inspection rays hit their own artwork through the glazing', () => {
  const faults = []
  for (const w of seances) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), seancesZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')

    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone: seancesZone,
      sight: (t) => nav.sight({ x, z, zone: seancesZone }, t),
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
  assert.equal(new Set(targets.map((o) => o.userData.art)).size, 17)
})
test('663. All archive entries have bilingual text. Only two lack pictures, pins agree with photo sightings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/seances/seancesNotes.json'))
  const views = JSON.parse(readFileSync('src/rooms/seances/seancesViews.json'))
  const records = [...Object.entries(notes), ...seances.map((w) => [w.ark, w])]
  assert.equal(new Set(records.map(([ark]) => ark)).size, 634)
  assert.equal(records.length, 634)
  let count = 0
  for (const [ark, w] of records) {
    for (const field of [w.title, w.description]) {
      assert.match(field[0], /[㐀-鿿]/)
      assert.match(field[1], /[a-zA-Z]/)
    }
    if (['cl010256065', 'cl010292283'].includes(ark)) {
      assert.equal(w.id, undefined)
      continue
    }
    const files = [
      w.id ? 'art/' + w.id : 'objects/' + ark,
      ...(views[ark] || []).map((v) => 'views/' + v.file),
    ]
    for (const f of files) {
      assert.equal(readFileSync('public/' + f + '.jpg').readUInt16BE(), 0xffd8)
      count++
    }
  }
  assert.equal(count, 654)
  const pins = new Set(seancesPhotos.flatMap((v) => v[4].map((pin) => pin[0])))
  assert.deepEqual(
    seances.filter((w) => !pins.has(w.id)).map((w) => w.id),
    [],
  )
})
