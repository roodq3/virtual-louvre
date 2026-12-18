import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { cressent, cressentZone, cressentPhotos, cressentCuts, cressentOrigin } from '../src/rooms/cressent/cressent.js'
import { cressentRoom } from '../src/rooms/cressent/cressentScene.js'
import { cressentObject } from '../src/rooms/cressent/cressentObjects.js'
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
cressentRoom(scene, cuts, tex)
const targets = cressent.flatMap((w) => cressentObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = cressentOrigin
test('604. A single walk connects all four doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[143, 14]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 173 || j < -17 || j > 74 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [5.46, -0.75],
    [12.48, -0.75],
    [3.575, 7.04],
    [16.12, 7.04],
    ...[...cressent.map((w) => w.view), arrival(cressentZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of cressentCuts) assert.ok(!pass(x, z))
  // Check the full furniture footprints independently of the simplified
  // collision shapes. The upper paper holder projects past its base.
  const furniture = cressent.filter((w) => [2149, 2150, 2154, 2155, 2157, 2158, 2159, 2161].includes(w.id))
  const span = (w) => (w.angle === Math.PI ? [w.width, w.depth] : [w.depth, w.width])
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
test('604. The first surface under the reticle is the requested work for all 16 arrivals', () => {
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
  for (const w of cressent) {
    const [x, z, yaw, pitch] = w.view
    const zone = cressentZone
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
    cressent.map((w) => w.id),
  )
})
test('604. All 27 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/cressent/cressentNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/cressent/cressentViews.json'))
  const all = [...cressent, ...Object.values(notes)]
  assert.equal(all.length, 27)
  assert.equal(cressent.length, 16)
  assert.equal(new Set([...cressent.map((w) => w.ark), ...Object.keys(notes)]).size, 27)
  assert.equal(all.length + Object.values(views).flat().length, 33)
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
    [...new Set(cressentPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    cressent.map((w) => w.id),
  )
  for (const [file, title, credit, url] of cressentPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})
