import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  legSpacing,
  marie632Groups,
  marie632,
  marie632Zone,
  marie632Origin,
  marie632Photos,
  marie632Sets,
} from '../src/rooms/marie632/marie632.js'
import { marie632Room, marie632Object } from '../src/rooms/marie632/marie632Scene.js'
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
marie632Room(scene, cuts, tex)
for (const w of marie632) marie632Object(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 905 || x > 914) || [b, d].some((z) => z < 153 || z > 168)) continue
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

test('632. Sightlines and relative case spacing are referenced to the room entrance', () => {
  const [x, z] = arrival(marie632Zone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), marie632Zone)
  for (const dx of [-0.3, 0, 0.3]) {
    for (let step = 0; step <= 36; step++) assert.ok(nav.pass(x + dx, z - step / 20))
    assert.equal(nav.pass(x + dx, z - 2.52), false)
  }
  const [u, v] = marie632Origin
  for (let i = 0; i <= 80; i++) assert.ok(nav.pass(u - 1.56 + 0.039 * i, v + 7.18))
  assert.equal(marie632.length, 11)
  assert.equal(new Set(marie632Photos.flatMap((v) => v[4].map((k) => k[0]))).size, 11)
  assert.equal(marie632Sets.length, 19)
  for (const w of marie632) assert.equal(nav.pass(w.x, w.z), false)
  assert.ok(Math.abs(marie632[4].foot - marie632[3].foot - marie632[3].height) < 1e-6)
  assert.equal(marie632[0].foot, marie632[2].foot)
  const [desk, , rug] = marie632
  for (const [j, x, z] of [
    [-1, 0.249, 1.205],
    [1, 0.504, 1.662],
  ]) {
    const vec = new T.Vector3(-legSpacing[0], 0, j * legSpacing[1]).applyAxisAngle(
      new T.Vector3(0, 1, 0),
      desk.angle,
    )
    assert.ok(Math.abs(desk.u + vec.x + 1.6 - x) < 0.0001)
    assert.ok(Math.abs(desk.d + vec.z - rug.d + 1.43 - z) < 0.0001)
  }
  const mirrors = []
  scene.traverse((o) => {
    if (o.isReflector) mirrors.push(o)
  })
  assert.equal(mirrors.length, 3)
  for (const mirror of mirrors) {
    assert.ok(!mirror.userData.art && !mirror.userData.roomCase)
    const hits = []
    mirror.raycast(null, hits)
    assert.deepEqual(hits, [])
  }
})
test('632. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of marie632) {
    assert.equal(byId(w.id), w)
    const [x, z, yaw, pitch] = w.view,
      zone = w.zone
    const p = { x, z, zone, floor: 1, sight: (a) => nav.sight({ x, z, zone }, a) }
    assert.equal(nav.at(x, z), zone, String(w.id))
    assert.ok(nav.pass(x, z) && visible(p, w) && inReach(p, w), String(w.id))
    const camera = new T.PerspectiveCamera(58, 1.67, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObject(scene).find((t) => !t.object.material.transparent)
    if (hit?.object.userData.art !== w.id) faults.push([w.id, hit?.object.userData.art, hit?.point.toArray()])
  }
  assert.deepEqual(faults, [])
})
test('632. Each vitrine group is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 19)
  for (const w of refs) {
    assert.ok(marie632Groups[w.ref])
    assert.equal(w.ark, undefined)
    const [x, z] = w.view
    const p = { x, z, zone: w.zone, floor: 1, sight: (a) => nav.sight({ x, z, zone: w.zone }, a) }
    assert.ok(nav.pass(x, z) && visible(p, w) && inReach(p, w))
    const origin = new T.Vector3(x, 1.65, z)
    const ray = new T.Raycaster(origin, new T.Vector3(w.x, w.y, w.z).sub(origin).normalize())
    const first = ray.intersectObject(scene).find((t) => !t.object.material.transparent)
    if (first?.object.userData.roomCase !== w)
      faults.push([
        w.ref,
        w.x,
        w.z,
        first?.object.userData.art,
        first?.object.userData.roomCase?.ref,
        first?.point.toArray(),
      ])
  }
  assert.deepEqual(faults, [])
})

test('632. The shared transverse passage links the neighbouring galleries', () => {
  const rooms = new Set()
  const [X, Z] = marie632Origin
  for (let j = 0; j <= 160; j++) {
    const x = X - 4 + 0.034 * j,
      z = Z + 7.195
    assert.ok(nav.pass(x, z), String(j))
    rooms.add(nav.at(x, z)?.n)
  }
  assert.deepEqual([...rooms].filter(Boolean), ['627', '632'])
})
test('632. Each installation photograph has a local file, and each model has a source and two readings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/marie632/marie632Notes.json'))
  const selection = new Map(marie632.map((w) => [w.ark, w]))
  for (const [ark, note] of Object.entries(notes)) selection.set(ark, note)
  assert.equal(selection.size, 33)
  for (const [ark, w] of selection) {
    assert.equal(w.description.length, 2)
    assert.ok(
      w.description.every(
        (v) => v.length >= 20 && !/推算|误差|待核|坐标|estimated offset|model position/i.test(v),
      ),
    )

    assert.ok(readFileSync('public/' + (w.id ? 'art/' + w.id : 'objects/' + ark) + '.jpg').length > 4000)
  }
  for (const [key, , credit, url, marks] of marie632Photos) {
    assert.ok(readFileSync('public/rooms/' + key + '.jpg').length > 4000)
    assert.ok(credit && url.startsWith('https://'))
    for (const [id, x, y] of marks) {
      assert.equal(byId(id).zone, marie632Zone)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
test('632. Each reflected camera fits the glass, independent of yaw and frame size', () => {
  const [x, z] = marie632Origin
  const eye = new T.PerspectiveCamera(58, 1.67, 0.08, 80)
  const prior = new T.WebGLRenderTarget(16, 16)
  let target = prior
  const mirrors = scene.children.filter((o) => o.isReflector)
  for (const glass of mirrors) {
    let draws = 0
    const renderer = {
      getRenderTarget: () => target,
      setRenderTarget: (t) => {
        target = t
      },
      render: (copy, virtual) => {
        draws++
        assert.notEqual(copy, scene)
        assert.notEqual(target, prior)
        copy.traverse((o) => assert.ok(!o.isReflector && !o.userData.art && !o.userData.roomCase))
        virtual.updateMatrixWorld()
        const { position, uv } = glass.geometry.attributes
        for (let j = 0; j < position.count; j++) {
          const p = glass.localToWorld(new T.Vector3().fromBufferAttribute(position, j)).project(virtual)
          assert.ok(Math.abs(p.z + 1) < 1e-5)
          assert.ok(Math.abs(p.x - (1 - uv.getX(j) * 2)) < 1e-5)
          assert.ok(Math.abs(p.y - (uv.getY(j) * 2 - 1)) < 1e-5)
        }
      },
    }
    for (const offset of [-1.7, 0, 1.7]) {
      eye.position.set(x + offset, 1.65, z + 6.47)
      for (const yaw of [0, 0.35, -0.75]) {
        eye.rotation.y = yaw
        glass.onBeforeRender(renderer, scene, eye)
        assert.equal(target, prior)
      }
    }
    assert.equal(draws, 3)
    eye.position.z = z + 9
    glass.onBeforeRender(renderer, scene, eye)
    assert.equal(draws, 3)
  }
  prior.dispose()
})
