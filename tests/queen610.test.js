import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { queen610, queen610Zone, queen610Photos, queen610Cuts, queen610Origin } from '../src/rooms/queen610/queen610.js'
import { queen610Room } from '../src/rooms/queen610/queen610Scene.js'
import { queen610Object } from '../src/rooms/queen610/queen610Objects.js'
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
queen610Room(scene, cuts, tex)
const targets = queen610.flatMap((w) => queen610Object(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = queen610Origin
test('610. A single walk connects both doorways and every observation point around the furniture', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[31, 22]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -6 || i > 66 || j < -8 || j > 64 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-0.3, 1.87],
    [6.36, 1.87],
    ...[...queen610.map((w) => w.view), arrival(queen610Zone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of queen610Cuts) assert.ok(!pass(x, z))
})
test('610. The first surface under the reticle is the requested work for all 28 arrivals', () => {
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
  for (const w of queen610) {
    const [x, z, yaw, pitch] = w.view
    const zone = queen610Zone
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
    queen610.map((w) => w.id),
  )
})
test('610. All 46 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/queen610/queen610Notes.json')),
    views = JSON.parse(readFileSync('src/rooms/queen610/queen610Views.json'))
  const all = [...queen610, ...Object.values(notes)]
  assert.equal(all.length, 46)
  assert.equal(queen610.length, 28)
  assert.equal(new Set([...queen610.map((w) => w.ark), ...Object.keys(notes)]).size, 46)
  assert.equal(all.length + Object.values(views).flat().length, 46)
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
    [...new Set(queen610Photos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    queen610.map((w) => w.id),
  )
  for (const [file, title, credit, url] of queen610Photos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 42000)
  }
})

test('610. Objects clear adjacent solids and the eight tabletop pieces have a supporting surface', () => {
  // A whole cabinet box encloses air between the legs. Compare the
  // individual solid parts instead, excluding projected contact shadows.
  const solids = targets.map((o) => ({ id: o.userData.art, box: new T.Box3().setFromObject(o, true) }))
  const common = new T.Box3()
  const overlaps = new Set()
  for (const a of solids)
    for (const b of solids) {
      if (a.id >= b.id) continue
      const size = common.copy(a.box).intersect(b.box).getSize(new T.Vector3())
      if (Math.min(size.x, size.y, size.z) > 0.003) overlaps.add(a.id + ' / ' + b.id)
    }
  assert.deepEqual([...overlaps], [])
  for (const [base, pieces] of [
    [2244, [2245, 2246, 2247]],
    [2260, [2266, 2267, 2268, 2269, 2270]],
  ]) {
    const surface = byId(base)
    for (const id of pieces) {
      const w = byId(id)
      assert.ok(Math.abs(surface.foot + surface.height - w.foot) < 0.001, w.inv)
      const dx = w.x - surface.x,
        dz = w.z - surface.z
      assert.ok(Math.abs(dx * surface.nz - dz * surface.nx) + w.width / 2 <= surface.width / 2 + 0.002, w.inv)
      assert.ok(Math.abs(dx * surface.nx + dz * surface.nz) + w.depth / 2 <= surface.depth / 2 + 0.002, w.inv)
    }
  }
})
