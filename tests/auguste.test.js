import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  augusteGroups,
  auguste,
  augusteZone,
  augusteOrigin,
  augustePhotos,
  serviceSites,
} from '../src/rooms/auguste/auguste.js'
import { augusteRoom, augusteObject } from '../src/rooms/auguste/augusteScene.js'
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
augusteRoom(scene, cuts, tex)
for (const w of auguste) augusteObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 860 || x > 890) || [b, d].some((z) => z < 137 || z > 171)) continue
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
test('624. Settings follow the measured image offsets, including the two cropped vessels', () => {
  const rows = (file) =>
    readFileSync('research/624-' + file + '.csv', 'utf8')
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.split(','))
  const positions = rows('table').map((r) => r.slice(6, 8).map(Number))
  const extra = rows('extensions')
  for (const [label, h] of [
    ['近处瓶塞中点', 28],
    ['近处松果钮', 35],
  ]) {
    positions.push(
      extra
        .find((r) => r[1] === label && Number(r[4]) === h)
        .slice(5, 7)
        .map(Number),
    )
  }
  const [first] = serviceSites
  assert.equal(positions.length, 19)
  for (const [i, [cross, along]] of positions.entries()) {
    const p = serviceSites[i]
    assert.ok(Math.abs(100 * (p.z - first.z) - cross) < 0.001)
    assert.ok(Math.abs(100 * (p.x - first.x) - along) < 0.001)
  }
  const mid = extra.find((r) => r[1] === '挂毯中下')
  assert.ok(Math.abs(100 * (auguste[0].z - first.z) - Number(mid[5])) < 1)
  assert.ok(Math.abs(100 * (auguste[0].x - first.x) - Number(mid[6])) < 1)
  assert.deepEqual(new Set(serviceSites.map((w) => w.ref)), new Set(Object.keys(augusteGroups)))
  const members = Object.values(augusteGroups).flatMap((g) => [...g.members])
  assert.equal(new Set(members).size, 17)
  assert.ok(members.every((id) => rows('audit').some((r) => r[0] === id)))
})
test('624. The silver service stays behind the visitor line and the cross passage is clear', () => {
  const [x, z] = arrival(augusteZone, nav)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.at(x, z), augusteZone)
  const [u, v] = augusteOrigin
  for (const [a, b] of [
    [0, 3.55],
    [-3.24, 3.55],
    [3.24, 3.55],
    [0, 4.47],
    [-1.77, 4.45],
  ])
    assert.ok(nav.pass(u + a, v + b), [a, b].join(','))
  for (const [a, b] of [
    [0, 5.45],
    [2, 6.28],
    [-2.38, 6.91],
    [0, 0.098],
  ])
    assert.ok(!nav.pass(u + a, v + b))
  const pins = new Set(augustePhotos.flatMap((r) => r[4].map((v) => v[0])))
  assert.equal(pins.size, 1)
  assert.ok(auguste.every((w) => pins.has(w.id)))
})
test('624. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of auguste) {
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
test('624. Each table setting is selectable from the aisle and no reflection has a target', () => {
  const faults = [],
    hits = []
  scene.traverse((o) => {
    if (o.userData.roomCase) hits.push(o)
  })
  const refs = new Set(hits.map((o) => o.userData.roomCase))
  assert.equal(refs.size, 20)
  for (const w of refs) {
    assert.ok(augusteGroups[w.ref])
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
