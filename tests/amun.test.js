import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { amunBounds, amunSight, amun, amunZone, amunOrigin, amunPhotos } from '../src/rooms/amun/amun.js'
import { amunObject } from '../src/rooms/amun/amunSculpture.js'
import { amunRoom } from '../src/rooms/amun/amunScene.js'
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
amunRoom(scene, cuts, tex)
for (const w of amun) amunObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 910 || x > 935) || [b, d].some((z) => z < 313 || z > 343)) continue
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

const [X, Z] = amunOrigin
function surface([x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
}
test('640. Glass and supports allow a direct view of each recorded object', () => {
  const failures = []
  for (const w of amun) {
    const [x, z] = w.view
    const player = {
      x,
      z,
      zone: nav.at(x, z),
      floor: 1,
      sight: (target) => amunSight({ x, z, zone: nav.at(x, z) }, target),
    }
    const hit = surface(w.view)
    assert.equal(byId(w.id), w)
    if (
      !nav.pass(x, z) ||
      player.zone !== amunZone ||
      !visible(player, w) ||
      !inReach(player, w) ||
      hit?.object.userData.art !== w.id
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
test('640. All three approaches from 639, the south passage and each aisle are accessible', () => {
  const [x, z] = arrival(amunZone, nav)
  assert.equal(nav.at(x, z), amunZone)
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

  for (const door of [-3.705, -0.13, 3.705]) {
    walk([
      [door, -6.05],
      [door, -4.29],
      [-1.24, -4.29],
    ])
    assert.equal(nav.at(X + door, Z - 6.05).n, '639')
  }
  const hub = [-1.24, -0.38],
    rear = [-1.24, 2.29]
  walk([[-1.24, -4.29], hub, rear, [0.14, 2.29], [0.14, 7.52]])
  for (const w of amun) {
    if (w.id !== 2737) assert.ok(!nav.pass(w.x, w.z), w.inv)
    const a = w.view[0] - X,
      b = w.view[1] - Z
    const approach =
      w.id === 2737
        ? [
            [-1.24, -4.29],
            [a, -4.29],
          ]
        : w.id === 2742 || w.id === 2745 || w.number === 8
          ? [rear, [a, 2.29]]
          : [hub, [a, -0.38]]
    walk([hub, ...approach, [a, b]])
    assert.equal(amunSight({ x: w.x - w.nx, z: w.z - w.nz }, w), false)
  }
  const empty = []
  amunRoom(null, empty, null)
  assert.deepEqual(empty, cuts)
  assert.equal(cuts.length, amunBounds.length)
})
test('640. All photographed pins have unique identities and measured lengths', () => {
  assert.equal(amun.length, 10)
  assert.deepEqual(
    amunPhotos[0][4].map((p) => p[0]),
    amun.map((w) => w.id),
  )
  for (const w of amun) {
    const row = w.measuredCm[0],
      bounds = new T.Box3()
    const group = new T.Scene()
    const objects = amunObject(group, w, tex)
    for (const item of objects) assert.equal(item.userData.art, w.id)
    group.children[0].rotation.y = 0
    bounds.setFromObject(group, true)
    const size = bounds.getSize(new T.Vector3())
    assert.ok(Math.abs(size.x * 100 - (row.width || row.length)) < 0.05, w.inv + ' width ' + size.x)
    if (row.height) assert.ok(Math.abs(size.y * 100 - row.height) < 0.05, w.inv + ' height ' + size.y)
    if (row.depth || row.thickness)
      assert.ok(Math.abs(size.z * 100 - (row.depth || row.thickness)) < 0.05, w.inv + ' depth')
    assert.ok(Math.abs(bounds.min.y - w.base) < 0.001, w.inv)
  }
})
