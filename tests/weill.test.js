import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { weillGroups, weill, weillZone, weillOrigin, weillPhotos, weillPairs } from '../src/rooms/weill/weill.js'
import { weillRoom, weillObject } from '../src/rooms/weill/weillScene.js'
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
weillRoom(scene, cuts, tex)
for (const w of weill) weillObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 886 || x > 904) || [b, d].some((z) => z < 137 || z > 171)) continue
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

test('626. Nine documented positions, three distinct pairs and a clear east-west route', () => {
  const [x, z] = arrival(weillZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), weillZone)
  const [u, v] = weillOrigin
  for (let i = 0; i < 34; i++) assert.ok(nav.pass(u - 1.9 - i * 0.09, v - 0.18))
  for (const x of [0.1, 0.2, 1.23, 2.22]) assert.ok(!nav.pass(u - x, v + 1.866))
  for (const pos of [-0.59, 0, 0.32, 1.11, 2]) assert.ok(nav.pass(u - pos, v - 2.162))
  const pins = new Set(weillPhotos.flatMap((r) => r[4].map((v) => v[0])))
  assert.equal(pins.size, 9)
  assert.ok(weill.every((w) => pins.has(w.id)))
  const arks = Object.values(weillGroups).flatMap((s) => [...s.members])
  assert.equal(new Set([...arks, ...weill.map((w) => w.ark)]).size, 15)
  assert.equal(weillPairs.length, 6)
})
test('626. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of weill) {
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
test('626. Each paired object is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 6)
  for (const w of refs) {
    assert.ok(weillGroups[w.ref])
    assert.equal(w.ark, undefined)
    const [x, z] = w.view
    const p = { x, z, zone: w.zone, floor: 1, sight: (a) => nav.sight({ x, z, zone: w.zone }, a) }
    assert.ok(nav.pass(x, z) && visible(p, w) && inReach(p, w))
    const origin = new T.Vector3(x, 1.65, z)
    const ray = new T.Raycaster(origin, new T.Vector3(w.x, w.y, w.z).sub(origin).normalize())
    const first = ray.intersectObject(scene).find((t) => !t.object.material.transparent)
    if (first?.object.userData.roomCase !== w)
      faults.push([w.ref, w.x, w.z, first?.object.userData.roomCase?.ref, first?.point.toArray()])
  }
  assert.deepEqual(faults, [])
})

test('626. Walk from 625 around the display into 627 and back with FPS motion', async () => {
  const { Visitor } = await import('../src/core/walk.js')
  const { guerrandRoom } = await import('../src/rooms/guerrand/guerrandScene.js')
  const { guerrandOrigin } = await import('../src/rooms/guerrand/guerrand.js')
  const allCuts = [...cuts]
  guerrandRoom(scene, allCuts, null)
  const route = navigation(1, raster, allCuts)
  const [x, z] = weillOrigin
  const start = [guerrandOrigin[0] + 2, guerrandOrigin[1] - 3.75]
  const visitor = new Visitor()
  visitor.clear = route.pass
  visitor.go([...start, -Math.PI / 2, 0])
  const rooms = []
  function walk(a, b) {
    const len = Math.hypot(a - visitor.x, b - visitor.z)
    visitor.yaw = Math.atan2(visitor.x - a, visitor.z - b)
    visitor.keys.add('KeyW')
    const steps = Math.ceil(len / 0.032)
    for (let i = 0; i < steps; i++) {
      const code = route.at(visitor.x, visitor.z)?.n
      if (code && rooms.at(-1) !== code) rooms.push(code)
      visitor.move(len / (steps * 2.52), 1)
    }
    visitor.stop()
    assert.ok(Math.hypot(visitor.x - a, visitor.z - b) < 0.015, JSON.stringify([a, b, visitor.x, visitor.z]))
  }
  const corner = [x - 2.12, z - 0.185],
    turn = [x - 2.12, z - 2.162]
  for (const point of [corner, turn, [x + 1.66, z - 2.162], turn, corner, start]) walk(...point)
  assert.deepEqual(rooms, ['625', '626', '627', '626', '625'])
})
test('626. Each installation photograph has a local file, and each model has a source and two readings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/weill/weillNotes.json'))
  const selection = new Map(weill.map((w) => [w.ark, w]))
  for (const [ark, note] of Object.entries(notes)) selection.set(ark, note)
  assert.equal(selection.size, 26)
  for (const [ark, w] of selection) {
    assert.equal(w.description.length, 2)
    assert.ok(
      w.description.every(
        (v) => v.length >= 30 && !/推算|误差|待核|坐标|estimated offset|model position/i.test(v),
      ),
    )
    if (ark === 'cl010114787') continue
    assert.ok(readFileSync('public/' + (w.id ? 'art/' + w.id : 'objects/' + ark) + '.jpg').length > 4000)
  }
  for (const [key, , credit, url, marks] of weillPhotos) {
    assert.ok(readFileSync('public/rooms/' + key + '.jpg').length > 4000)
    assert.ok(credit && url.startsWith('https://'))
    for (const [id, x, y] of marks) {
      assert.equal(byId(id).zone, weillZone)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
