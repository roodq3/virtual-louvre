import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { schlichting, schlichtingZone, schlichtingOrigin, schlichtingPhotos } from '../src/rooms/schlichting/schlichting.js'
import { schlichtingRoom, schlichtingObject } from '../src/rooms/schlichting/schlichtingScene.js'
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
schlichtingRoom(scene, cuts, tex)
for (const w of schlichting) schlichtingObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 816 || x > 875) || [b, d].some((z) => z < 137 || z > 171)) continue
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
test('623. Glass cases are solid and the cross passage is clear', () => {
  const [x, z] = arrival(schlichtingZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), schlichtingZone)
  const [u, v] = schlichtingOrigin
  for (const [a, b] of [
    [0, 3.55],
    [-1.88, 3.55],
    [1.88, 3.55],
    [0, 11.32],
    [0.5, 12.5],
  ])
    assert.ok(nav.pass(u + a, v + b), [a, b].join(','))
  for (const [a, b] of [
    [-1.45, 5.44],
    [1.5, 8.22],
    [-1.65, 1.98],
    [0, 0.109],
  ])
    assert.ok(!nav.pass(u + a, v + b))
  const pins = new Set(schlichtingPhotos.flatMap((r) => r[4].map((v) => v[0])))
  assert.equal(pins.size, 8)
  assert.ok(schlichting.every((w) => pins.has(w.id)))
})
test('623. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of schlichting) {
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
test('623. Four visible plate faces open the Rohan group without individual accession numbers', () => {
  const hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 4)
  for (const w of refs) {
    assert.equal(w.ref, 'rohan623')
    assert.equal(w.ark, undefined)
    const [x, z] = w.view
    const p = { x, z, zone: w.zone, floor: 1, sight: (a) => nav.sight({ x, z, zone: w.zone }, a) }
    assert.ok(nav.pass(x, z) && visible(p, w) && inReach(p, w))
    const origin = new T.Vector3(x, 1.65, z)
    const ray = new T.Raycaster(origin, new T.Vector3(w.x, w.y, w.z).sub(origin).normalize())
    const first = ray.intersectObject(scene).find((t) => !t.object.material.transparent)
    assert.equal(first.object.userData.roomCase, w)
  }
})
