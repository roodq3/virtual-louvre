import { OBB } from 'three/addons/math/OBB.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { oeben, oebenZone, oebenPhotos, oebenCuts, oebenOrigin } from '../src/rooms/oeben/oeben.js'
import { oebenRoom } from '../src/rooms/oeben/oebenScene.js'
import { oebenObject } from '../src/rooms/oeben/oebenObjects.js'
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
oebenRoom(scene, cuts, tex)
const targets = oeben.flatMap((w) => oebenObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = oebenOrigin
test('611. A single walk connects both doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[27, 22]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -6 || i > 57 || j < -8 || j > 64 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-0.3, 1.87],
    [5.56, 3.56],
    ...[...oeben.map((w) => w.view), arrival(oebenZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of oebenCuts) assert.ok(!pass(x, z))
})
test('611. The first surface under the reticle is the requested work for all 26 arrivals', () => {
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
  for (const w of oeben) {
    const [x, z, yaw, pitch] = w.view
    const zone = oebenZone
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
    oeben.map((w) => w.id),
  )
})
test('611. All 28 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/oeben/oebenNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/oeben/oebenViews.json'))
  const all = [...oeben, ...Object.values(notes)]
  assert.equal(all.length, 28)
  assert.equal(oeben.length, 26)
  assert.equal(new Set([...oeben.map((w) => w.ark), ...Object.keys(notes)]).size, 28)
  assert.equal(all.length + Object.values(views).flat().length, 28)
  for (const w of all)
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length >= 35 && (i ? /[a-z]/ : /[一-龥]/).test(desc), w.title.join())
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
    [...new Set(oebenPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    oeben.map((w) => w.id),
  )
  for (const [file, title, credit, url] of oebenPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})

test('611. Objects clear adjacent solids and the eleven mounted pieces have a supporting surface', () => {
  // A whole cabinet box encloses air between the legs. Compare the
  // individual solid parts instead, excluding projected contact shadows.
  // Opposite corners of neighbouring diagonal desks can occupy the
  // same axis-aligned box even though the occupied volumes are disjoint.
  const solids = targets.map((o) => {
    const p = o.geometry.attributes.position,
      v = new T.Vector3(),
      box = new T.Box3()
    const frame = new T.Matrix4().makeRotationY(byId(o.userData.art).angle)
    const toLocal = frame.clone().invert().multiply(o.matrixWorld)
    for (let k = 0; k < p.count; k++) box.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(toLocal))
    const volume = new OBB().fromBox3(box)
    volume.center.applyMatrix4(frame)
    volume.rotation.setFromMatrix4(frame)
    volume.halfSize.subScalar(0.0015).max(new T.Vector3())
    return { id: o.userData.art, volume }
  })
  const overlaps = new Set()
  for (const a of solids)
    for (const b of solids) {
      if (a.id < b.id && a.volume.intersectsOBB(b.volume)) overlaps.add(a.id + ' / ' + b.id)
    }
  assert.deepEqual([...overlaps], [])
  for (const [base, pieces] of [
    [2272, [2273, 2274, 2275]],
    [2277, [2279]],
    [2278, [2280]],
    [2283, [2284]],
    [2285, [2286]],
    [2290, [2291]],
    [2292, [2293, 2294]],
    [2295, [2296]],
  ]) {
    const surface = byId(base)
    for (const id of pieces) {
      const w = byId(id)
      assert.ok(Math.abs(surface.foot + surface.height - w.foot) < 0.001, w.inv)
      const dx = w.x - surface.x,
        dz = w.z - surface.z
      assert.ok(Math.abs(dx * surface.nz - dz * surface.nx) + w.width / 2 <= surface.width / 2 + 0.002, w.inv)
      assert.ok(
        Math.abs(dx * surface.nx + dz * surface.nz) + (w.depth || w.width) / 2 <= surface.depth / 2 + 0.002,
        w.inv,
      )
    }
  }
})

test('611. The lacquer image sits on the inclined reading stand', () => {
  const lectern = targets.find((o) => o.userData.art === 2287 && o.geometry.parameters?.width === 0.286)
  assert.ok(lectern)
  const table = byId(2287)
  assert.ok(lectern.getWorldPosition(new T.Vector3()).y > table.foot + table.height + 0.07)
  const normal = new T.Vector3(0, 0, 1).transformDirection(lectern.matrixWorld)
  assert.ok(normal.y > 0.65 && normal.y < 0.74)
})
