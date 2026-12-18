import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { etruria, etruriaZone, etruriaPhotos, etruriaOrigin, board, table, cases } from '../src/rooms/etruria/etruria.js'
import { etruriaRoom } from '../src/rooms/etruria/etruriaScene.js'
import { etruriaObject } from '../src/rooms/etruria/etruriaObjects.js'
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
etruriaRoom(scene, cuts, tex)
const targets = etruria.flatMap((w) => etruriaObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = etruriaOrigin
test('660. Both side doors and the Henri II passage reach every cabinet', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[66, 16]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -17 || i > 150 || j < -26 || j > 188 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-1.6, 1.625],
    [14.94, 1.625],
    [1.82, -2.38],
    [3.5, 4],
    [7.1, 4],
    [10.22, 4],
    [12, 7.3],
    [2, 10],
    [4, 12.7],
    [9.23, 12.77],
    [12.13, 15.2],
    [6.63, 17.6],
    ...[...etruria.map((w) => w.view), arrival(etruriaZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [board, table, ...cases.map((c) => c.slice(1))]) assert.ok(!pass(x, z), [x, z].join())
})
test('660. Twelve inspection rays hit their own artwork through the glazing', () => {
  const faults = []
  for (const w of etruria) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), etruriaZone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')

    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone: etruriaZone,
      sight: (t) => nav.sight({ x, z, zone: etruriaZone }, t),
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
  assert.equal(new Set(targets.map((o) => o.userData.art)).size, 12)
})
test('660. All archive entries have bilingual text and a local plate, with photographed pins only', () => {
  const notes = JSON.parse(readFileSync('src/rooms/etruria/etruriaNotes.json'))
  const views = JSON.parse(readFileSync('src/rooms/etruria/etruriaViews.json'))
  const records = [...Object.entries(notes), ...etruria.map((w) => [w.ark, w])]
  assert.equal(new Set(records.map(([ark]) => ark)).size, 235)
  assert.equal(records.length, 235)
  let count = 0
  for (const [ark, w] of records) {
    for (const field of [w.title, w.description]) {
      assert.match(field[0], /[㐀-鿿]/)
      assert.match(field[1], /[a-zA-Z]/)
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
  assert.equal(count, 243)
  const pins = new Set(etruriaPhotos.flatMap((v) => v[4].map((pin) => pin[0])))
  assert.deepEqual(
    etruria.filter((w) => !pins.has(w.id)).map((w) => w.id),
    [2018, 2020],
  )
})
