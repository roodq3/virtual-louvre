import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { landauCases, landau, landauZone, landauPhotos, landauCuts, landauOrigin } from '../src/rooms/landau/landau.js'
import { landauRoom } from '../src/rooms/landau/landauScene.js'
import { landauObject } from '../src/rooms/landau/landauObjects.js'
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
landauRoom(scene, cuts, tex)
const targets = landau.flatMap((w) => landauObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = landauOrigin
test('609. A single walk connects both doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[53, 31]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 76 || j < -8 || j > 64 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [5.53, -0.4],
    [5.64, 6.11],
    ...[...landauCases.map((w) => w.view), ...landau.map((w) => w.view), arrival(landauZone, nav)].map(
      ([x, z]) => [x - X, z - Z],
    ),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of landauCuts) assert.ok(!pass(x, z))
})
test('609. The first surface under the reticle is the requested work for all 31 arrivals', () => {
  const faults = []
  scene.traverse((o) => {
    if (o.isMesh) {
      assert.equal(typeof o.material.onBeforeRender, 'function')
      assert.ok(o.matrixWorld.elements.every(Number.isFinite), 'Invalid transform on ' + o.userData.art)
      assert.ok(
        o.geometry.attributes.position.array.every(Number.isFinite),
        'Invalid vertices on ' + o.userData.art,
      )
    }
  })
  for (const w of landau) {
    const [x, z, yaw, pitch] = w.view
    const zone = landauZone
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
    landau.map((w) => w.id),
  )
})
test('609. All 119 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/landau/landauNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/landau/landauViews.json'))
  const all = [...landau, ...Object.values(notes)]
  assert.equal(all.length, 119)
  assert.equal(landau.length, 31)
  assert.equal(new Set([...landau.map((w) => w.ark), ...Object.keys(notes)]).size, 119)
  assert.equal(all.length + Object.values(views).flat().length, 120)
  for (const w of all)
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length > 36 && (i ? /[a-z]/ : /[一-龥]/).test(desc), w.title.join())
  const covers = JSON.parse(readFileSync('src/catalog/roomImages.json'))
  assert.deepEqual(
    Object.keys(notes)
      .filter((n) => !covers[n])
      .sort(),
    [],
  )
  for (const n of Object.keys(notes))
    if (covers[n]) assert.ok(readFileSync('public/objects/' + n + '.jpg').length > 1000)
  assert.deepEqual(
    [...new Set(landauPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    landau.map((w) => w.id),
  )
  for (const [file, title, credit, url] of landauPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})

test('609. All six lock plates select their own directories', () => {
  const ray = new T.Raycaster()
  for (const c of landauCases) {
    const [x, z, yaw, pitch] = c.view
    const cam = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
    cam.position.set(x, 1.65, z)
    cam.rotation.set(pitch, yaw, 0, 'YXZ')
    cam.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, cam)
    const first = ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
    assert.equal(first?.object.userData.roomCase?.id, c.id)
  }
})

test('609. The plate is the sole front face of each pierced relief', () => {
  const photographed = targets.filter((o) => o.material.map)
  assert.deepEqual([...new Set(photographed.map((o) => o.userData.art))], [2213, 2214, 2215])
  const shells = targets.filter((o) => o.geometry.type === 'ExtrudeGeometry')
  assert.equal(shells.length, photographed.length)
  for (const mesh of shells) {
    const { index, attributes } = mesh.geometry
    assert.ok(index.count)
    for (const j of index.array) assert.ok(attributes.normal.getZ(j) < 0.5)
  }
})
