import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  thiniteBounds,
  thiniteSight,
  thiniteGroups,
  thinite,
  thiniteZone,
  thiniteOrigin,
  thinitePhotos,
  thiniteSets,
} from '../src/rooms/thinite/thinite.js'
import { thiniteObject, thiniteRoom } from '../src/rooms/thinite/thiniteScene.js'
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
thiniteRoom(scene, cuts, tex)
for (const w of thinite) thiniteObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 913 || x > 935) || [b, d].some((z) => z < 176 || z > 192)) continue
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

const [X, Z] = thiniteOrigin
function surface([x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
}
test('634. Glass and supports allow a direct view of each recorded object and each case group', () => {
  const failures = []
  for (const w of [...thinite, ...thiniteSets]) {
    const [x, z] = w.view
    const player = {
      x,
      z,
      zone: nav.at(x, z),
      floor: 1,
      sight: (target) => thiniteSight({ x, z, zone: nav.at(x, z) }, target),
    }
    const hit = surface(w.view)
    if (!w.ref) assert.equal(byId(w.id), w)
    if (
      !nav.pass(x, z) ||
      player.zone !== thiniteZone ||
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
test('634. Walk from 633 through the main aisle, around the partition to the study gallery and into 635', () => {
  const [x, z] = arrival(thiniteZone, nav)
  assert.equal(nav.at(x, z), thiniteZone)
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
    [0, -8.51],
    [0, -1.03],
    [0, 1.24],
  ])
  walk([
    [0, -1.05],
    [2.93, -0.958],
    [3.2, -6.45],
  ])
  walk([
    [0, -5.8],
    [-2.57, -1.83],
    [-4.22, -2],
  ])
  for (const [a, b, c, d] of thiniteBounds) assert.ok(!nav.pass(X + (a + b) * 0.5, Z + (c + d) * 0.5))
  for (const o of thinite) assert.ok(!nav.pass(o.x, o.z))
  assert.equal(nav.at(X, Z - 8.51).n, '633')
  assert.equal(nav.at(X, Z + 1.24).n, '635')
  for (const w of thinite) assert.equal(thiniteSight({ x: X + 3.4, z: Z - 5.51 }, w), false)
  assert.equal(thiniteSight({ x: X - 1, z: Z - 4.2 }, thiniteSets[2]), false)
})
test('634. Two photographic matches and one shared entry for the study gallery', () => {
  assert.equal(thinite.length, 2)
  assert.deepEqual(new Set(thinitePhotos[0][4].map((p) => p[0])), new Set(thinite.map((w) => w.id)))
  assert.equal(Object.keys(thiniteGroups).length, 8)
  for (const item of thiniteSets) assert.equal(thiniteGroups[item.id].zone, thiniteZone.key)
})
test('634. Both stelae can be seen from the entrance', () => {
  const [x, z, yaw] = arrival(thiniteZone, nav)
  for (const w of thinite) {
    const yawTo = Math.atan2(x - w.x, z - w.z)
    const pitchTo = Math.atan2(w.y - 1.65, Math.hypot(x - w.x, z - w.z))
    assert.ok(Math.abs(Math.tan(yawTo - yaw)) < 1.24)
    const hit = surface([x, z, yawTo, pitchTo])
    assert.equal(hit?.object.userData.art, w.id, JSON.stringify(hit?.point))
  }
})
