import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  boudoirGroups,
  boudoir,
  boudoirZone,
  boudoirOrigin,
  boudoirPhotos,
  boudoirSets,
} from '../src/rooms/boudoir/boudoir.js'
import { boudoirRoom, boudoirObject } from '../src/rooms/boudoir/boudoirScene.js'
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
boudoirRoom(scene, cuts, tex)
for (const w of boudoir) boudoirObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 900 || x > 920) || [b, d].some((z) => z < 140 || z > 158)) continue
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

test('628. Sightlines and relative case spacing are referenced to the room entrance', () => {
  const [x, z] = arrival(boudoirZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), boudoirZone)
  const [u, v] = boudoirOrigin
  for (let i = 0; i <= 40; i++) assert.ok(nav.pass(u - 1.98 + i * 0.076, v + 1.484))
  assert.equal(boudoir.length, 21)
  assert.equal(new Set(boudoirPhotos.flatMap((v) => v[4].map((k) => k[0]))).size, 21)
  assert.equal(boudoirSets.length, 12)
  assert.ok(Math.abs(boudoir[1].foot - boudoir[0].foot - 0.065) < 1e-7)
  assert.equal(boudoir[6].foot, boudoir[19].foot + 0.04)
  for (const w of boudoir.slice(0, 12)) assert.equal(nav.pass(w.x, w.z), false)
})
test('628. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of boudoir) {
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
test('628. Each vitrine group is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 12)
  for (const w of refs) {
    assert.ok(boudoirGroups[w.ref])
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

test('628. The entrance from 627 opens onto the main aisle', async () => {
  const { antoinetteRoom } = await import('../src/rooms/antoinette/antoinetteScene.js')
  const all = [...cuts]
  antoinetteRoom(null, all, null)
  const route = navigation(1, raster, all),
    [x, z] = boudoirOrigin
  const rooms = new Set()
  for (let i = 0; i <= 112; i++) {
    const u = x - 4.2 + i * 0.047
    assert.ok(route.pass(u, z + 1.484), String(i))
    rooms.add(route.at(u, z + 1.484)?.n)
  }
  assert.deepEqual([...rooms].filter(Boolean), ['627', '628'])
})
test('628. Each installation photograph has a local file, and each model has a source and two readings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/boudoir/boudoirNotes.json'))
  const selection = new Map(boudoir.map((w) => [w.ark, w]))
  for (const [ark, note] of Object.entries(notes)) selection.set(ark, note)
  assert.equal(selection.size, 93)
  for (const [ark, w] of selection) {
    assert.equal(w.description.length, 2)
    assert.ok(
      w.description.every(
        (v) => v.length >= 20 && !/推算|误差|待核|坐标|estimated offset|model position/i.test(v),
      ),
    )

    assert.ok(readFileSync('public/' + (w.id ? 'art/' + w.id : 'objects/' + ark) + '.jpg').length > 4000)
  }
  for (const [key, , credit, url, marks] of boudoirPhotos) {
    assert.ok(readFileSync('public/rooms/' + key + '.jpg').length > 4000)
    assert.ok(credit && url.startsWith('https://'))
    for (const [id, x, y] of marks) {
      assert.equal(byId(id).zone, boudoirZone)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
