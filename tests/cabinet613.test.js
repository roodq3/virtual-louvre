import { OBB } from 'three/addons/math/OBB.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  cabinet613,
  cabinet613Zone,
  cabinet613Photos,
  cabinet613Cuts,
  cabinet613Origin,
  dress613,
} from '../src/rooms/cabinet613/cabinet613.js'
import { cabinet613Room } from '../src/rooms/cabinet613/cabinet613Scene.js'
import { cabinet613Object } from '../src/rooms/cabinet613/cabinet613Objects.js'
import { physicalWalls } from '../src/rooms/apollo/apollo.js'
import { unit } from '../src/core/palace.js'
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
cabinet613Room(scene, cuts, tex)
const targets = cabinet613.flatMap((w) => cabinet613Object(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1).map(dress613)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 784.7 || x > 793.8) || [b, d].some((z) => z < 156 || z > 163.2)) continue
    const wall = new T.Mesh(
      new T.PlaneGeometry(unit * Math.hypot(a - c, b - d), 5),
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    )
    wall.rotation.y = Math.atan2(b - d, c - a)
    wall.position.set((unit * (a + c)) / 2, 2.5, (unit * (b + d)) / 2)
    scene.add(wall)
    count++
  }
}
assert.ok(count >= 3)
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = cabinet613Origin
test('613. A single walk connects both doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 53]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -40 || i > 40 || j < 0 || j > 66 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-3.26, 5.5],
    [2.99, 5.5],
    ...[...cabinet613.map((w) => w.view), arrival(cabinet613Zone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of cabinet613Cuts) assert.ok(!pass(x, z))
})
test('613. The first surface under the reticle is the requested work for all 26 arrivals', () => {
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
  for (const w of cabinet613) {
    const [x, z, yaw, pitch] = w.view
    const zone = cabinet613Zone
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
    cabinet613.map((w) => w.id),
  )
})
test('613. All 31 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/cabinet613/cabinet613Notes.json')),
    views = JSON.parse(readFileSync('src/rooms/cabinet613/cabinet613Views.json'))
  const all = [...cabinet613, ...Object.values(notes)]
  assert.equal(all.length, 31)
  assert.equal(cabinet613.length, 26)
  assert.equal(new Set([...cabinet613.map((w) => w.ark), ...Object.keys(notes)]).size, 31)
  assert.equal(all.length + Object.values(views).flat().length, 31)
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
    [...new Set(cabinet613Photos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    cabinet613.map((w) => w.id),
  )
  for (const [file, title, credit, url] of cabinet613Photos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})

test('613. Objects clear adjacent solids and the seven supported pieces have a supporting surface', () => {
  // A whole cabinet box encloses air between the legs. Compare the
  // individual solid parts instead, excluding projected contact shadows.
  // Opposite corners of neighbouring diagonal desks can occupy the
  // same axis-aligned box even though the occupied volumes are disjoint.
  const raw = new T.Scene()
  const parts = cabinet613.flatMap((w) => cabinet613Object(raw, w, tex, false))
  raw.updateMatrixWorld()
  const solids = parts.map((o) => {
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
    [2327, [2328, 2329]],
    [2330, [2331]],
    [2332, [2334, 2335, 2336]],
    [2342, [2343]],
  ]) {
    const surface = byId(base)
    for (const id of pieces) {
      const w = byId(id)
      assert.ok(Math.abs(surface.foot + surface.height - w.foot) < 0.001, w.inv)
      const dx = w.x - surface.x,
        dz = w.z - surface.z
      assert.ok(Math.abs(dx * surface.nz - dz * surface.nx) + w.width / 2 <= surface.width / 2 + 0.002, w.inv)
      assert.ok(
        Math.abs(dx * surface.nx + dz * surface.nz) + (w.depth || w.diameter || w.width) / 2 <=
          surface.depth / 2 + 0.002,
        w.inv,
      )
    }
  }
})
