import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { dange, dangeZone, dangePhotos, dangeCuts, dangeOrigin } from '../src/rooms/dange/dange.js'
import { dangeRoom } from '../src/rooms/dange/dangeScene.js'
import { dangeObject } from '../src/rooms/dange/dangeObjects.js'
import { navigation } from '../src/core/architecture.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  tex = () => new T.Texture(),
  cuts = []
dangeRoom(scene, cuts, tex)
const targets = dange.flatMap((w) => dangeObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = dangeOrigin
test('608. A single walk connects the south doorway and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[18, 60]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 47 || j < 0 || j > 66 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [1.82, 6.21],
    [1.82, 5.82],
    [0.87, 2.83],
    [3.61, 2.78],
    ...[...dange.map((w) => w.view), arrival(dangeZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of dangeCuts) assert.ok(!pass(x, z))
})
test('608. The first surface under the reticle is the requested work for all twenty arrivals', () => {
  const faults = []
  scene.traverse((o) => {
    if (o.isMesh) assert.equal(typeof o.material.onBeforeRender, 'function')
  })
  for (const w of dange) {
    const [x, z, yaw, pitch] = w.view
    const zone = dangeZone
    assert.equal(nav.at(x, z), zone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')

    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone,
      sight: (t) => nav.sight({ x, z, zone }, t),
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
    [...new Set(targets.map((o) => o.userData.art))],
    dange.map((w) => w.id),
  )
})
test('608. All 31 accessions have local images and two introductions. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/dange/dangeNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/dange/dangeViews.json'))
  const all = [...dange, ...Object.values(notes)]
  assert.equal(all.length, 31)
  assert.equal(dange.length, 20)
  assert.equal(new Set([...dange.map((w) => w.ark), ...Object.keys(notes)]).size, 31)
  assert.equal(all.length + Object.values(views).flat().length, 45)
  for (const w of all)
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length > 36 && (i ? /[a-z]/ : /[一-龥]/).test(desc), w.title.join())
  for (const n of Object.keys(notes)) assert.ok(readFileSync('public/objects/' + n + '.jpg').length > 14000)
  assert.deepEqual(
    [...new Set(dangePhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    dange.map((w) => w.id),
  )
  for (const [file, title, credit, url] of dangePhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})
