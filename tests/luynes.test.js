import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { luynes, luynesZone, luynesOrigin, luynesPhotos } from '../src/rooms/luynes/luynes.js'
import { luynesRoom, luynesObject } from '../src/rooms/luynes/luynesScene.js'
import { teaWorks, teaOrigin, teaPhoto, teaPins } from '../src/rooms/tea/tea.js'
import { teaObject } from '../src/rooms/tea/teaScene.js'
import { porcelain } from '../src/rooms/porcelain/porcelain.js'
import { piranesiCuts, piranesiOrigin } from '../src/rooms/piranesi/piranesi.js'
import { porcelainRoom } from '../src/rooms/porcelain/porcelainScene.js'
import { porcelainObject } from '../src/rooms/porcelain/porcelainObjects.js'
import { breteuilOrigin, breteuilCuts } from '../src/rooms/breteuil/breteuil.js'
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
porcelainRoom(scene, cuts, tex)
luynesRoom(scene, cuts, tex)
for (const w of luynes) luynesObject(scene, w, tex)
for (const w of teaWorks) teaObject(scene, w, tex)
for (const w of porcelain) porcelainObject(scene, w, tex)
for (const [x, z, h, k] of piranesiCuts) cuts.push([piranesiOrigin[0] + x, piranesiOrigin[1] + z, h, k])

// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 816 || x > 863) || [b, d].some((z) => z < 137 || z > 171)) continue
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
for (const [s, t, a, b] of breteuilCuts) cuts.push([breteuilOrigin[0] + s, breteuilOrigin[1] + t, a, b])
const nav = navigation(1, raster, cuts)

test('621. The two doorways stay open and offset between 616 and 622', () => {
  const points = [
    [838.6, 149.78],
    [841.1, 149.78],
    [842.6, 150.88],
    [846.5, 150.88],
    [846.5, 145],
    [850.46, 145],
  ]
  const seen = new Set()
  for (let i = 1; i < points.length; i++) {
    let [x, z] = points[i - 1],
      [u, v] = points[i]
    for (let j = 0; j <= 70; j++) {
      const a = (x + ((u - x) * j) / 70) * unit,
        b = (z + ((v - z) * j) / 70) * unit
      assert.ok(nav.pass(a, b), [a / unit, b / unit].join(','))
      seen.add(nav.at(a, b)?.n)
    }
  }
  assert.deepEqual([...seen].filter(Boolean), ['616', '621', '622'])
  const [x, z] = arrival(luynesZone, nav)
  assert.equal(nav.at(x, z), luynesZone)
  assert.ok(nav.pass(x, z))
  assert.equal(nav.pass(luynesOrigin[0] + 0.14, luynesOrigin[1] + 1), false)
  assert.equal(nav.pass(teaOrigin[0] + 0.24, teaOrigin[1]), false)
})
test('621 and 620. Every artwork has a reachable view with first hit on the correct object', () => {
  const faults = []
  for (const w of [...luynes, ...teaWorks]) {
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
test('Only uniquely matched services have pins, and the two frames keep their measured separation', () => {
  for (const pins of [teaPins, teaPhoto[4]]) {
    assert.deepEqual(
      pins.map((p) => p[0]),
      teaWorks.map((w) => w.id),
    )
    assert.ok(pins.length === 26 && pins.every(([, x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100))
  }
  assert.ok(Math.abs(luynes[1].z - luynes[0].z - 1.54) < 1e-6)
  assert.equal(luynesPhotos.length, 3)
  assert.equal(luynes[1].thickness, 0.021)
})
