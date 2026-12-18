import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  kingdomBounds,
  kingdomSight,
  kingdomGroups,
  kingdom,
  kingdomZone,
  kingdomOrigin,
  kingdomPhotos,
  kingdomSets,
} from '../src/rooms/oldKingdom/oldKingdom.js'
import { kingdomObject } from '../src/rooms/oldKingdom/kingdomSculpture.js'
import { kingdomRoom } from '../src/rooms/oldKingdom/kingdomScene.js'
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
kingdomRoom(scene, cuts, tex)
for (const w of kingdom) kingdomObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 913 || x > 935) || [b, d].some((z) => z < 191 || z > 236)) continue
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

const [X, Z] = kingdomOrigin
function surface([x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
}
test('635. Glass and supports allow a direct view of each recorded object and each case group', () => {
  const failures = []
  for (const w of [...kingdom, ...kingdomSets]) {
    const [x, z] = w.view
    const player = {
      x,
      z,
      zone: nav.at(x, z),
      floor: 1,
      sight: (target) => kingdomSight({ x, z, zone: nav.at(x, z) }, target),
    }
    const hit = surface(w.view)
    if (!w.ref) assert.equal(byId(w.id), w)
    if (
      !nav.pass(x, z) ||
      player.zone !== kingdomZone ||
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
test('635. Walk from 634 through the main aisle, around the partition to the study gallery and into 636', () => {
  const [x, z] = arrival(kingdomZone, nav)
  assert.equal(nav.at(x, z), kingdomZone)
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
    [0, -14.5],
    [0, -7],
    [2.5, -7],
    [2.5, 11.12],
    [0, 11.3],
    [0, 16.19],
  ])
  walk([
    [0, -6],
    [-1.34, -6],
    [-1.34, 10.98],
    [0, 11.22],
  ])
  for (const [a, b, c, d] of kingdomBounds) assert.ok(!nav.pass(X + (a + b) / 2, Z + (c + d) / 2))
  for (const w of kingdom) assert.ok(!nav.pass(w.x, w.z))
  assert.equal(nav.at(X, Z - 14.5).n, '634')
  assert.equal(nav.at(X, Z + 16.19).n, '636')
  for (const w of kingdom) assert.ok(!kingdomSight({ x: X - 1, z: Z + 3.1 }, w))
})
test('635. Seven photographic matches, one Scribe and a shared study gallery', () => {
  assert.equal(kingdom.length, 7)
  assert.deepEqual(
    kingdomPhotos[0][4].map((p) => p[0]),
    kingdom.map((w) => w.id),
  )
  for (const item of kingdomSets) assert.equal(kingdomGroups[item.id].zone, kingdomZone.key)
  assert.deepEqual(
    kingdom
      .filter((w) => w.number === 8)
      .sort((a, b) => b.z - a.z)
      .map((w) => w.inv),
    ['E 6854', 'N 45', 'E 10776', 'E 3027'],
  )
  for (const w of kingdom) {
    const row = w.measuredCm[0],
      volume = new T.Box3()
    scene.traverse((m) => {
      if (m.userData.art === w.id) volume.expandByObject(m, true)
    })
    const size = volume.getSize(new T.Vector3())
    const dims = w.angle ? [size.z, size.y, size.x] : [size.x, size.y, size.z]
    for (const [i, v] of [row.width, row.height, row.depth || row.thickness].entries())
      assert.ok(Math.abs(dims[i] * 100 - v) < 0.01, w.inv + ' ' + i + ' ' + dims)
    assert.ok(Math.abs(volume.min.y - w.base) < 0.0001)
  }
})
test('635. Both sides of the foreground aisle and the scribe are visible from the entrance', () => {
  const [x, z] = arrival(kingdomZone, nav)
  for (const w of kingdom.filter((w) => [2686, 2687, 117, 2691].includes(w.id))) {
    const hit = surface([
      x,
      z,
      Math.atan2(x - w.x + (w.id === 117 ? 0.09 : 0), z - w.z),
      Math.atan2(w.y - 1.65, Math.hypot(x - w.x, z - w.z)),
    ])
    assert.equal(hit?.object.userData.art, w.id, JSON.stringify(hit?.point))
  }
})
