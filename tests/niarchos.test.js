import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { niarchos, niarchosZone, niarchosPhotos, niarchosCuts, niarchosOrigin } from '../src/rooms/niarchos/niarchos.js'
import { niarchosRoom } from '../src/rooms/niarchos/niarchosScene.js'
import { niarchosObject } from '../src/rooms/niarchos/niarchosObjects.js'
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
niarchosRoom(scene, cuts, tex)
const targets = niarchos.flatMap((w) => niarchosObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = niarchosOrigin
test('605. A single walk connects all five doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[138, 69]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -14 || i > 166 || j < 0 || j > 151 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-0.7, 10.14],
    [16, 5.07],
    [16, 10.27],
    [5.46, 14.6],
    [12.48, 14.6],
    ...[...niarchos.map((w) => w.view), arrival(niarchosZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of niarchosCuts) assert.ok(!pass(x, z))
})
test('605. The first surface under the reticle is the requested work for all 16 arrivals', () => {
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
  for (const w of niarchos) {
    const [x, z, yaw, pitch] = w.view
    const zone = niarchosZone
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
    niarchos.map((w) => w.id),
  )
})
test('605. All 368 accessions have two introductions and 360 have local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/niarchos/niarchosNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/niarchos/niarchosViews.json'))
  const all = [...niarchos, ...Object.values(notes)]
  assert.equal(all.length, 368)
  assert.equal(niarchos.length, 16)
  assert.equal(new Set([...niarchos.map((w) => w.ark), ...Object.keys(notes)]).size, 368)
  assert.equal(all.length - 8 + Object.values(views).flat().length, 374)
  for (const w of all)
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length > 36 && (i ? /[a-z]/ : /[一-龥]/).test(desc), w.title.join())
  const covers = JSON.parse(readFileSync('src/catalog/roomImages.json'))
  assert.deepEqual(
    Object.keys(notes)
      .filter((n) => !covers[n])
      .sort(),
    [
      'cl010099301',
      'cl010099302',
      'cl010107024',
      'cl010117468',
      'cl010117862',
      'cl010117866',
      'cl010117867',
      'cl010117875',
    ],
  )
  for (const n of Object.keys(notes))
    if (covers[n]) assert.ok(readFileSync('public/objects/' + n + '.jpg').length > 1000)
  assert.deepEqual(
    [...new Set(niarchosPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    niarchos.map((w) => w.id),
  )
  for (const [file, title, credit, url] of niarchosPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})
