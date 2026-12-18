import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  turkishGroups,
  turkish,
  turkishZone,
  turkishOrigin,
  turkish630Photos,
  turkishSets,
} from '../src/rooms/turkish/turkish.js'
import { turkishRoom, turkishObject } from '../src/rooms/turkish/turkishScene.js'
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
turkishRoom(scene, cuts, tex)
for (const w of turkish) turkishObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 878 || x > 891) || [b, d].some((z) => z < 157 || z > 168)) continue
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

test('630. Sightlines and relative case spacing are referenced to the room entrance', () => {
  const [x, z] = arrival(turkishZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), turkishZone)
  for (const dx of [-0.3, 0, 0.3]) {
    for (let step = 0; step <= 24; step++) assert.ok(nav.pass(x + dx, z - step / 20))
    assert.equal(nav.pass(x + dx, z - 1.6), false)
  }
  const [u, v] = turkishOrigin
  for (let i = 0; i <= 80; i++) assert.ok(nav.pass(u - 2.2 + 0.055 * i, v + 4.62))
  assert.equal(turkish.length, 9)
  assert.equal(new Set(turkish630Photos.flatMap((v) => v[4].map((k) => k[0]))).size, 9)
  assert.equal(turkishSets.length, 16)
  for (const w of turkish) assert.equal(nav.pass(w.x, w.z), false)
  assert.ok(Math.abs(turkish[1].foot - turkish[0].foot - turkish[0].height) < 1e-6)
  assert.ok(Math.abs(turkish[4].foot - turkish[3].foot - turkish[3].height) < 1e-6)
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
test('630. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of turkish) {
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
test('630. Each vitrine group is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 16)
  for (const w of refs) {
    assert.ok(turkishGroups[w.ref])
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

test('630. The shared transverse passage links the neighbouring galleries', () => {
  const rooms = new Set()
  const [X, Z] = turkishOrigin
  for (let j = 0; j <= 160; j++) {
    const x = X - 4 + 0.05 * j,
      z = Z + 4.71
    assert.ok(nav.pass(x, z), String(j))
    rooms.add(nav.at(x, z)?.n)
  }
  assert.deepEqual([...rooms].filter(Boolean), ['629', '630', '631'])
})
test('630. Each installation photograph has a local file, and each model has a source and two readings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/turkish/turkishNotes.json'))
  const selection = new Map(turkish.map((w) => [w.ark, w]))
  for (const [ark, note] of Object.entries(notes)) selection.set(ark, note)
  assert.equal(selection.size, 28)
  for (const [ark, w] of selection) {
    assert.equal(w.description.length, 2)
    assert.ok(
      w.description.every(
        (v) => v.length >= 20 && !/推算|误差|待核|坐标|estimated offset|model position/i.test(v),
      ),
    )

    if (
      ['cl010100710', 'cl010100711', 'cl010100712', 'cl010103615', 'cl010115562', 'cl010115563'].includes(ark)
    ) {
      assert.equal(w.id, undefined)
      continue
    }
    assert.ok(readFileSync('public/' + (w.id ? 'art/' + w.id : 'objects/' + ark) + '.jpg').length > 4000)
  }
  for (const [key, , credit, url, marks] of turkish630Photos) {
    assert.ok(readFileSync('public/rooms/' + key + '.jpg').length > 4000)
    assert.ok(credit && url.startsWith('https://'))
    for (const [id, x, y] of marks) {
      assert.equal(byId(id).zone, turkishZone)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
test('630. Each reflected camera fits the glass and transoms, independent of yaw and frame size', () => {
  const [x, z] = turkishOrigin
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
      eye.position.set(x + offset, 1.65, z + 4.47)
      for (const yaw of [0, 0.35, -0.75]) {
        eye.rotation.y = yaw
        glass.onBeforeRender(renderer, scene, eye)
        assert.equal(target, prior)
      }
    }
    assert.equal(draws, 3)
    eye.position.z = z + 7
    glass.onBeforeRender(renderer, scene, eye)
    assert.equal(draws, 3)
  }
  prior.dispose()
})
