import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  cabinets,
  naqadaSight,
  naqadaGroups,
  naqada,
  naqadaZone,
  naqadaOrigin,
  naqadaPhotos,
  naqadaSets,
} from '../src/rooms/naqada/naqada.js'
import { naqadaObject } from '../src/rooms/naqada/naqadaObjects.js'
import { naqadaRoom } from '../src/rooms/naqada/naqadaScene.js'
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
naqadaRoom(scene, cuts, tex)
for (const w of naqada) naqadaObject(scene, w, tex)
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 913 || x > 935) || [b, d].some((z) => z < 162 || z > 182)) continue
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

const [X, Z] = naqadaOrigin
function surface([x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(68, 1.67, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
}
test('633. Glass and supports allow a direct view of each recorded object and each case group', () => {
  const failures = []
  for (const w of [...naqada, ...naqadaSets]) {
    const [x, z] = w.view
    const player = {
      x,
      z,
      zone: nav.at(x, z),
      floor: 1,
      sight: (target) => naqadaSight({ x, z, zone: nav.at(x, z) }, target),
    }
    const hit = surface(w.view)
    if (!w.ref) assert.equal(byId(w.id), w)
    if (
      !nav.pass(x, z) ||
      player.zone !== naqadaZone ||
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
test('633. Walk from the north landing and around either side of the central case to 634', () => {
  const [x, z] = arrival(naqadaZone, nav)
  assert.equal(nav.at(x, z), naqadaZone)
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
  for (const side of [-1, 1]) {
    const a = 1.244 * side
    walk([
      [1.06, -10.23],
      [1.06, -5.07],
      [0, -4.57],
      [a, -3.15],
      [a, -1.03],
      [0.62 * side, -0.479],
      [0.62 * side, 1.37],
    ])
  }
  for (const [, u, d] of cabinets) assert.ok(!nav.pass(X + u, Z + d))
  for (const o of naqada) assert.ok(!nav.pass(o.x, o.z))
  assert.equal(nav.at(X, Z + 1.37).n, '634')
  assert.equal(naqadaSight({ x: X + 3.1, z: Z - 2.6 }, naqada[7]), false)
  assert.equal(naqadaSight({ x: X, z: Z - 0.46 }, naqada[0]), true)
})
test('633. Installation photograph has exactly twelve independent matches', () => {
  assert.equal(naqada.length, 12)
  assert.deepEqual(new Set(naqadaPhotos[0][4].map((p) => p[0])), new Set(naqada.map((w) => w.id)))
  assert.equal(Object.keys(naqadaGroups).length, 3)
  for (const [ref, g] of Object.entries(naqadaGroups)) {
    assert.equal(g.zone, naqadaZone.key)
    assert.ok(g.pattern.test('Salle 633, Vitrine ' + ref.slice(-1)))
  }
})
test('633. Door reveals leave the entrance view to the three front cases clear', () => {
  const [x, z, yaw] = arrival(naqadaZone, nav)
  for (const w of naqada.slice(0, 11)) {
    const yawTo = Math.atan2(x - w.x, z - w.z)
    const pitchTo = Math.atan2(w.y - 1.65, Math.hypot(x - w.x, z - w.z))
    assert.ok(Math.abs(Math.tan(yawTo - yaw)) < 2.092)
    const hit = surface([x, z, yawTo, pitchTo])
    assert.ok(hit && hit.point.z > Z - 4, 'Wall in front of ' + w.inv)
  }
})
