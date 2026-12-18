import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { bavaria, bavariaZone, bavariaPhotos, bavariaCuts, bavariaOrigin } from '../src/rooms/bavaria/bavaria.js'
import { bavariaRoom } from '../src/rooms/bavaria/bavariaScene.js'
import { bavariaObject } from '../src/rooms/bavaria/bavariaObjects.js'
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
bavariaRoom(scene, cuts, tex)
const targets = bavaria.flatMap((w) => bavariaObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = bavariaOrigin
test('603. A single walk connects all four doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[137, 84]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 150 || j < -8 || j > 103 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [1.365, -0.52],
    [13.91, -0.52],
    [1.365, 9.9],
    [13.91, 9.9],
    ...[...bavaria.map((w) => w.view), arrival(bavariaZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of bavariaCuts) assert.ok(!pass(x, z))
  // Check the full furniture footprints independently of the simplified
  // collision shapes.
  const furniture = bavaria.filter((w) => [2167, 2168, 2169, 2171, 2172, 2173, 2174].includes(w.id))
  const span = (w) => (w.angle === 0 ? [w.width, w.depth] : [w.depth, w.width])
  for (const [i, a] of furniture.entries()) {
    const [width, depth] = span(a)
    for (const b of furniture.slice(i + 1)) {
      const [otherWidth, otherDepth] = span(b)
      assert.ok(
        Math.abs(a.x - b.x) > (width + otherWidth) / 2 || Math.abs(a.z - b.z) > (depth + otherDepth) / 2,
        'Overlapping furniture: ' + a.inv + ' and ' + b.inv,
      )
    }
  }
})
test('603. The first surface under the reticle is the requested work for all 13 arrivals', () => {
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
  for (const w of bavaria) {
    const [x, z, yaw, pitch] = w.view
    const zone = bavariaZone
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
    bavaria.map((w) => w.id),
  )
})
test('603. All 19 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/bavaria/bavariaNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/bavaria/bavariaViews.json'))
  const all = [...bavaria, ...Object.values(notes)]
  assert.equal(all.length, 19)
  assert.equal(bavaria.length, 13)
  assert.equal(new Set([...bavaria.map((w) => w.ark), ...Object.keys(notes)]).size, 19)
  assert.equal(all.length + Object.values(views).flat().length, 122)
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
    [...new Set(bavariaPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    bavaria.map((w) => w.id),
  )
  for (const [file, title, credit, url] of bavariaPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})
