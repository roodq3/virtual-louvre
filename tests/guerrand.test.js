import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  guerrandGroups,
  guerrand,
  guerrandZone,
  guerrandOrigin,
  guerrandPhotos,
  guerrandPairs,
} from '../src/rooms/guerrand/guerrand.js'
import { guerrandRoom, guerrandObject } from '../src/rooms/guerrand/guerrandScene.js'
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
guerrandRoom(scene, cuts, tex)
for (const w of guerrand) guerrandObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 875 || x > 896) || [b, d].some((z) => z < 137 || z > 171)) continue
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

test('625. Six documented positions, three distinct pairs and a clear east-west route', () => {
  const [x, z] = arrival(guerrandZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), guerrandZone)
  const [u, v] = guerrandOrigin
  for (let i = -33; i <= 33; i++) assert.ok(nav.pass(u + i / 10, v - 3.752), String(i))
  for (const t of [0, 0.7, 2.16, 2.91]) assert.ok(!nav.pass(u, v - t))
  const pins = new Set(guerrandPhotos.flatMap((r) => r[4].map((v) => v[0])))
  assert.equal(pins.size, 6)
  assert.ok(guerrand.every((w) => pins.has(w.id)))
  const arks = Object.values(guerrandGroups).flatMap((s) => [...s.members])
  assert.equal(new Set([...arks, ...guerrand.map((w) => w.ark)]).size, 12)
  assert.equal(guerrandPairs.length, 6)
})
test('625. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of guerrand) {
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
test('625. Each paired object is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 6)
  for (const w of refs) {
    assert.ok(guerrandGroups[w.ref])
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

test('625. Walk from 624 through the gallery to 626 and back without teleporting', async () => {
  const { Visitor } = await import('../src/core/walk.js')
  const { augusteRoom } = await import('../src/rooms/auguste/augusteScene.js')
  const allCuts = [...cuts]
  augusteRoom(scene, allCuts, null)
  const path = navigation(1, raster, allCuts)
  const [x, z] = guerrandOrigin
  const visitor = new Visitor()
  visitor.clear = path.pass
  visitor.go([x - 5.5, z - 3.75, -Math.PI / 2, 0])
  const rooms = []
  for (const dir of [-1, 1]) {
    visitor.yaw = (dir * Math.PI) / 2
    visitor.keys.add('KeyW')
    for (let i = 0; i < 260; i++) {
      const zone = path.at(visitor.x, visitor.z)
      if (zone?.n && rooms.at(-1) !== zone.n) rooms.push(zone.n)
      visitor.move(1 / 60, 1)
    }
    visitor.stop()
  }
  assert.deepEqual(rooms, ['624', '625', '626', '625', '624'])
  assert.ok(Math.abs(visitor.x - x + 5.5) < 0.01)
})
test('625. Each installation photograph has a local file, and each model has a source and two readings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/guerrand/guerrandNotes.json'))
  const selection = new Map(guerrand.map((w) => [w.ark, w]))
  for (const [ark, note] of Object.entries(notes)) selection.set(ark, note)
  assert.equal(selection.size, 14)
  for (const [ark, w] of selection) {
    assert.equal(w.description.length, 2)
    assert.ok(
      w.description.every(
        (v) => v.length > 30 && !/推算|误差|待核|坐标|estimated offset|model position/i.test(v),
      ),
    )
    assert.ok(readFileSync('public/' + (w.id ? 'art/' + w.id : 'objects/' + ark) + '.jpg').length > 4000)
  }
  for (const [key, , credit, url, marks] of guerrandPhotos) {
    assert.ok(readFileSync('public/rooms/' + key + '.jpg').length > 4000)
    assert.ok(credit && url.startsWith('https://'))
    for (const [id, x, y] of marks) {
      assert.equal(byId(id).zone, guerrandZone)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
