import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  antoinetteGroups,
  antoinette,
  antoinetteZone,
  antoinetteOrigin,
  antoinettePhotos,
  antoinetteSets,
} from '../src/rooms/antoinette/antoinette.js'
import { antoinetteRoom, antoinetteObject } from '../src/rooms/antoinette/antoinetteScene.js'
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
antoinetteRoom(scene, cuts, tex)
for (const w of antoinette) antoinetteObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 894 || x > 908) || [b, d].some((z) => z < 137 || z > 171)) continue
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

test('627. The measured hang, the three case openings and an unobstructed aisle', () => {
  const [x, z] = arrival(antoinetteZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), antoinetteZone)
  const [u, v] = antoinetteOrigin
  for (let i = 0; i <= 120; i++) assert.ok(nav.pass(u, v + 1.18 + 0.1 * i))
  for (let i = 0; i < 7; i++) {
    const a = antoinette[i]
    const next = antoinette[i + 1]
    if (i < 6) assert.ok(a.z - next.z > 0.245)
    assert.equal(a.fw, a.diameter)
    assert.ok(!nav.pass(u - 1.18, a.z))
  }
  assert.equal(antoinette.length, 22)
  assert.equal(new Set(antoinettePhotos.flatMap((v) => v[4].map((k) => k[0]))).size, 22)
  assert.equal(antoinetteSets.length, 4)
})
test('627. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of antoinette) {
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
test('627. Each vitrine group is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 4)
  for (const w of refs) {
    assert.ok(antoinetteGroups[w.ref])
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

test('627. Both ends allow traversal to the four adjoining salons', async () => {
  const { weillRoom } = await import('../src/rooms/weill/weillScene.js')
  const all = [...cuts]
  weillRoom(null, all, null)
  const route = navigation(1, raster, all)
  const [u, v] = antoinetteOrigin
  for (const [z, left, right] of [
    [1.478, '626', '628'],
    [12.31, '631', '632'],
  ]) {
    const roomCodes = new Set()
    for (let i = -72; i <= 72; i++) {
      const x = u + i * 0.05
      assert.ok(route.pass(x, v + z), [i, z].join())
      roomCodes.add(route.at(x, v + z)?.n)
    }
    assert.deepEqual([...roomCodes].filter(Boolean), [left, '627', right])
  }
})
test('627. Each installation photograph has a local file, and each model has a source and two readings', () => {
  const notes = JSON.parse(readFileSync('src/rooms/antoinette/antoinetteNotes.json'))
  const selection = new Map(antoinette.map((w) => [w.ark, w]))
  for (const [ark, note] of Object.entries(notes)) selection.set(ark, note)
  assert.equal(selection.size, 117)
  for (const [ark, w] of selection) {
    assert.equal(w.description.length, 2)
    assert.ok(
      w.description.every(
        (v) => v.length >= 20 && !/推算|误差|待核|坐标|estimated offset|model position/i.test(v),
      ),
    )

    assert.ok(readFileSync('public/' + (w.id ? 'art/' + w.id : 'objects/' + ark) + '.jpg').length > 4000)
  }
  for (const [key, , credit, url, marks] of antoinettePhotos) {
    assert.ok(readFileSync('public/rooms/' + key + '.jpg').length > 4000)
    assert.ok(credit && url.startsWith('https://'))
    for (const [id, x, y] of marks) {
      assert.equal(byId(id).zone, antoinetteZone)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
