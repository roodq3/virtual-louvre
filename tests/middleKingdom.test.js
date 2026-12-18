import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  middleBounds,
  middleSight,
  middleGroups,
  middle,
  middleZone,
  middleOrigin,
  middlePhotos,
  middleSets,
} from '../src/rooms/middleKingdom/middleKingdom.js'
import { middleObject } from '../src/rooms/middleKingdom/middleSculpture.js'
import { middleRoom } from '../src/rooms/middleKingdom/middleScene.js'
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
middleRoom(scene, cuts, tex)
for (const w of middle) middleObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 910 || x > 935) || [b, d].some((z) => z < 232 || z > 267)) continue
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

const [X, Z] = middleOrigin
function surface([x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
}
test('636. Glass and supports allow a direct view of each recorded object and each case group', () => {
  const failures = []
  for (const w of [...middle, ...middleSets]) {
    const [x, z] = w.view
    const player = {
      x,
      z,
      zone: nav.at(x, z),
      floor: 1,
      sight: (target) => middleSight({ x, z, zone: nav.at(x, z) }, target),
    }
    const hit = surface(w.view)
    if (!w.ref) assert.equal(byId(w.id), w)
    if (
      !nav.pass(x, z) ||
      player.zone !== middleZone ||
      !visible(player, w) ||
      !inReach(player, w) ||
      (w.ref ? hit?.object.userData.roomCase !== w : hit?.object.userData.art !== w.id)
    )
      failures.push([
        w.id,
        nav.pass(x, z),
        player.zone?.n,
        hit?.object.userData.art || hit?.object.userData.roomCase?.id,
        hit?.point.toArray(),
      ])
  }
  assert.deepEqual(failures, [])
})
test('636. Both 637 doorways, the study aisle and the northern connection to 635 are accessible', () => {
  const [x, z] = arrival(middleZone, nav)
  assert.equal(nav.at(x, z), middleZone)
  assert.ok(nav.pass(x, z))
  const walk = (points) => {
    for (let i = 1; i < points.length; i++) {
      const [u, v] = points[i - 1],
        [p, q] = points[i]
      for (let j = 0; j <= 100; j++) {
        const px = u + ((p - u) * j) / 100,
          pz = v + ((q - v) * j) / 100
        assert.ok(nav.pass(X + px, Z + pz), 'pass ' + px + ' ' + pz)
      }
    }
  }

  walk([
    [1.04, -10.6],
    [1.04, 6.14],
    [-2.68, 6.14],
    [-2.68, 8.65],
  ])
  walk([
    [1.04, -2.1],
    [-4.8, -2.1],
    [-4.8, 5.67],
    [4.67, 5.67],
    [4.67, 8.65],
  ])
  assert.equal(nav.at(X + 1.04, Z - 10.6).n, '635')
  for (const u of [-2.68, 4.67]) assert.equal(nav.at(X + u, Z + 8.65).n, '637')
  for (const w of middle) assert.ok(!nav.pass(w.x, w.z), w.inv)
  for (const w of middle.filter((w) => w.number === 2)) assert.ok(!middleSight({ x: X - 1, z: Z - 2.1 }, w))
})
test('636. All photographed pins have unique identities and measured lengths', () => {
  assert.equal(middle.length, 13)
  assert.deepEqual(
    middlePhotos[0][4].map((p) => p[0]),
    middle.map((w) => w.id),
  )
  for (const item of middleSets) assert.equal(middleGroups[item.id].zone, middleZone.key)
  for (const w of middle) {
    const row = w.measuredCm[0],
      bounds = new T.Box3()
    const group = new T.Scene()
    const objects = middleObject(group, w, tex)
    for (const item of objects) assert.equal(item.userData.art, w.id)
    group.children[0].rotation.y = 0
    bounds.setFromObject(group, true)
    const size = bounds.getSize(new T.Vector3())
    assert.ok(
      Math.abs(size.x * 100 - (row.length || row.width || row.diameter)) < 0.05,
      w.inv + ' width ' + size.x,
    )
    if (row.height) assert.ok(Math.abs(size.y * 100 - row.height) < 0.05, w.inv + ' height ' + size.y)
    assert.ok(Math.abs(bounds.min.y - w.base) < 0.001, w.inv)
  }
})
