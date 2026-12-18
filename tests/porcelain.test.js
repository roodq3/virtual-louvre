import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { porcelain, cases, axis, glass, grogPhotos, riahiPhotos } from '../src/rooms/porcelain/porcelain.js'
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
const targets = porcelain.flatMap((w) => porcelainObject(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 816 || x > 845) || [b, d].some((z) => z < 157 || z > 171)) continue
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

test('619 and 620. Both north bays are reachable via the Breteuil doors, and glazing stops visitors', () => {
  const [X, Z] = breteuilOrigin
  for (let i = -80; i <= 80; i++) assert.ok(nav.pass(X + i * 0.1, Z), 'passage ' + i)
  for (const bay of Object.values(cases)) {
    const x = bay.centre * unit
    for (let j = 0; j < 31; j++) assert.ok(nav.pass(x, axis - j * 0.1), 'aisle ' + x + ' ' + j)
    assert.equal(nav.pass(x, axis + glass), false)
  }
  for (const w of porcelain) {
    const [x, z] = w.view
    const [a, b] = arrival(w.zone, nav)
    assert.ok(nav.pass(a, b))
    assert.equal(nav.at(a, b), w.zone)
    for (let j = 0; j <= 8; j++) assert.ok(nav.pass(x + ((cases[w.n].centre * unit - x) * j) / 8, z))
  }
})
test('619 and 620. Shot coordinates, mesh hits and bilingual notices distinguish all 40 positions', () => {
  const faults = []
  let count = 0
  for (const w of porcelain)
    for (const site of w.sites) {
      count++
      const [x, z, yaw, pitch] =
        site === w.sites[0] ? w.view : [site.x, site.z + 1.42, 0, Math.atan2(site.y - 1.65, 1.42)]
      const zone = w.zone
      assert.equal(nav.at(x, z), zone, w.id + ' room')
      assert.ok(nav.pass(x, z), w.id + ' eye')

      assert.equal(byId(w.id), w)
      const p = {
        x,
        z,
        floor: 1,
        zone,
        sight: (t) => nav.sight({ x, z, zone }, t),
      }
      assert.ok(visible(p, w) && inReach(p, w), w.id + ' sight')
      const camera = new T.PerspectiveCamera(58, 1.67, 0.08, 80)
      camera.position.set(x, 1.65, z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: 0, y: 0 }, camera)
      const first = ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
      if (first?.object.userData.art !== w.id)
        faults.push([w.id, first?.object.userData.art, first?.point?.toArray()])
    }
  assert.equal(count, 40)
  assert.deepEqual(faults, [])
  assert.equal(new Set(targets.map((t) => t.userData.art)).size, 39)
  for (const [n, photos] of [
    ['619', grogPhotos],
    ['620', riahiPhotos],
  ]) {
    const ref = photos[0][4]
    for (const w of porcelain.filter((w) => w.n === n)) {
      assert.equal(w.sites.length, ref.filter(([id]) => id === w.id).length)
      assert.ok(w.title.every(Boolean) && w.description.every(Boolean))
    }
  }
})
