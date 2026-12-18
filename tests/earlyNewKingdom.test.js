import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  earlyNewBounds,
  earlyNewSight,
  earlyNewGroups,
  earlyNew,
  earlyNewZone,
  earlyNewOrigin,
  earlyNewPhotos,
  earlyNewSets,
} from '../src/rooms/earlyNewKingdom/earlyNewKingdom.js'
import { earlyNewObject } from '../src/rooms/earlyNewKingdom/earlyNewSculpture.js'
import { earlyNewRoom } from '../src/rooms/earlyNewKingdom/earlyNewScene.js'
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
earlyNewRoom(scene, cuts, tex)
for (const w of earlyNew) earlyNewObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 910 || x > 935) || [b, d].some((z) => z < 261 || z > 291)) continue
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

const [X, Z] = earlyNewOrigin
function surface([x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
}
test('637. Glass and supports allow a direct view of each recorded object and each case group', () => {
  const failures = []
  for (const w of [...earlyNew, ...earlyNewSets]) {
    const [x, z] = w.view
    const player = {
      x,
      z,
      zone: nav.at(x, z),
      floor: 1,
      sight: (target) => earlyNewSight({ x, z, zone: nav.at(x, z) }, target),
    }
    const hit = surface(w.view)
    if (!w.ref) assert.equal(byId(w.id), w)
    if (
      !nav.pass(x, z) ||
      player.zone !== earlyNewZone ||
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
test('637. Both connections to 636 and both approaches to 638 are accessible', () => {
  const [x, z] = arrival(earlyNewZone, nav)
  assert.equal(nav.at(x, z), earlyNewZone)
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

  for (const dir of [-1, 1]) {
    const door = dir * 3.705,
      aisle = dir < 0 ? -2.35 : 4.33
    walk([
      [door, -9.2],
      [door, -5.41],
      [aisle, -5.41],
      [aisle, 4.98],
      [door, 4.98],
      [door, 8.18],
    ])
    assert.equal(nav.at(X + door, Z - 9.2).n, '636')
    assert.equal(nav.at(X + door, Z + 8.18).n, '638')
  }
  walk([
    [-2.35, -1.72],
    [2.35, -1.72],
    [2.35, 0],
  ])
  walk([
    [-2.35, 2.49],
    [4.33, 2.49],
  ])
  for (const w of earlyNew) assert.ok(!nav.pass(w.x, w.z), w.inv)
  for (const w of earlyNew.filter((w) => w.number === 8)) assert.ok(!earlyNewSight({ x: X + 2, z: Z + 2 }, w))
})
test('637. All photographed pins have unique identities and measured lengths', () => {
  assert.equal(earlyNew.length, 19)
  assert.deepEqual(
    earlyNewPhotos[0][4].map((p) => p[0]),
    earlyNew.map((w) => w.id),
  )
  for (const item of earlyNewSets) assert.equal(earlyNewGroups[item.id].zone, earlyNewZone.key)
  for (const w of earlyNew) {
    const row = w.measuredCm[0],
      bounds = new T.Box3()
    const group = new T.Scene()
    const objects = earlyNewObject(group, w, tex)
    for (const item of objects) assert.equal(item.userData.art, w.id)
    group.children[0].rotation.y = 0
    if ([2706, 2707].includes(w.id)) {
      const mesh = objects[0]
      assert.ok(mesh.rotation.x > 0.5)
      mesh.rotation.x = 0
      bounds.setFromObject(group, true)
      const { x, y, z } = bounds.getSize(new T.Vector3())
      if (w.id === 2706) {
        assert.ok(Math.abs(x - w.width) < 0.001 && Math.abs(y - w.height) < 0.001)
      } else {
        assert.ok(Math.abs(x - w.width) < 0.009 && Math.abs(z - w.height) < 0.01)
      }
      continue
    }
    bounds.setFromObject(group, true)
    const size = bounds.getSize(new T.Vector3())
    assert.ok(
      Math.abs(size.x * 100 - (row.width || row.diameter || row.length || 7.6)) < 0.05,
      w.inv + ' width ' + size.x,
    )
    if (row.height) assert.ok(Math.abs(size.y * 100 - row.height) < 0.05, w.inv + ' height ' + size.y)
    if (row.depth || w.id === 2719)
      assert.ok(Math.abs(size.z * 100 - (row.depth || row.length)) < 0.05, w.inv + ' depth')
    assert.ok(Math.abs(bounds.min.y - w.base) < 0.001, w.inv)
  }
})
