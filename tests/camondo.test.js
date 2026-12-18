import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { camondo, camondoZone, camondoPhotos, camondoCuts, camondoOrigin } from '../src/rooms/camondo/camondo.js'
import { camondoRoom } from '../src/rooms/camondo/camondoScene.js'
import { camondoObject } from '../src/rooms/camondo/camondoObjects.js'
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
camondoRoom(scene, cuts, tex)
const targets = camondo.flatMap((w) => camondoObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = camondoOrigin
test('607. A single walk connects the four doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[11, 42]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -7 || i > 66 || j < 0 || j > 140 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-0.4, 3.65],
    [-0.4, 8.81],
    [6.06, 1.65],
    [6.06, 12.72],
    ...[...camondo.map((w) => w.view), arrival(camondoZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of camondoCuts) assert.ok(!pass(x, z))
})
test('607. The first surface under the reticle is the requested work for all twenty-five arrivals', () => {
  const faults = []
  scene.traverse((o) => {
    if (o.isMesh) assert.equal(typeof o.material.onBeforeRender, 'function')
  })
  for (const w of camondo) {
    const [x, z, yaw, pitch] = w.view
    const zone = camondoZone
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
    camondo.map((w) => w.id),
  )
})
test('607. All 37 accessions have local images and two introductions. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/camondo/camondoNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/camondo/camondoViews.json'))
  const all = [...camondo, ...Object.values(notes)]
  assert.equal(all.length, 37)
  assert.equal(camondo.length, 25)
  assert.equal(new Set([...camondo.map((w) => w.ark), ...Object.keys(notes)]).size, 37)
  assert.equal(all.length + Object.values(views).flat().length, 72)
  for (const w of all)
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length > 36 && (i ? /[a-z]/ : /[一-龥]/).test(desc), w.title.join())
  for (const n of Object.keys(notes)) assert.ok(readFileSync('public/objects/' + n + '.jpg').length > 14000)
  assert.deepEqual(
    [...new Set(camondoPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    camondo.map((w) => w.id),
  )
  for (const [file, title, credit, url] of camondoPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})
