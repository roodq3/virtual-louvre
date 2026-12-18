import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { histoire, histoireZone, histoirePhotos, histoireCuts, histoireOrigin } from '../src/rooms/histoire/histoire.js'
import { histoireRoom } from '../src/rooms/histoire/histoireScene.js'
import { histoireObject } from '../src/rooms/histoire/histoireObjects.js'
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
histoireRoom(scene, cuts, tex)
const targets = histoire.flatMap((w) => histoireObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = histoireOrigin
test('601. A single walk connects all three doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[137, 61]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 150 || j < -8 || j > 84 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [1.365, -0.52],
    [13.91, -0.52],
    [13.43, 8.02],
    ...[...histoire.map((w) => w.view), arrival(histoireZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of histoireCuts) assert.ok(!pass(x, z))
  // Check the full furniture footprints independently of the simplified
  // collision shapes.
  const furniture = histoire.filter((w) => !['ceiling', 'cove', 'hanging'].includes(w.wall))
  for (const [i, a] of furniture.entries())
    for (const b of furniture.slice(i + 1)) {
      const depth = (w) => w.depth ?? w.diameter ?? w.fw
      assert.ok(
        Math.abs(a.y - b.y) + 0.00001 >= (a.fh + b.fh) / 2 ||
          Math.abs(a.x - b.x) >= (a.fw + b.fw) / 2 ||
          Math.abs(a.z - b.z) >= (depth(a) + depth(b)) / 2,
        'Overlapping furniture ' + a.inv + ' and ' + b.inv,
      )
    }
})
test('601. The first surface under the reticle is the requested work for all 19 arrivals', () => {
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
  for (const w of histoire) {
    const [x, z, yaw, pitch] = w.view
    const zone = histoireZone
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
    histoire.map((w) => w.id),
  )
})
test('601. All 20 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/histoire/histoireNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/histoire/histoireViews.json'))
  const all = [...histoire, ...Object.values(notes)]
  assert.equal(all.length, 20)
  assert.equal(histoire.length, 19)
  assert.equal(new Set([...histoire.map((w) => w.ark), ...Object.keys(notes)]).size, 20)
  assert.equal(all.length + Object.values(views).flat().length, 72)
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
    [...new Set(histoirePhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    histoire.map((w) => w.id),
  )
  for (const [file, title, credit, url] of histoirePhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})
