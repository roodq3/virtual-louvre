import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { woodWorks } from '../src/rooms/crafts/wood.js'
import { crafts, craftCases } from '../src/rooms/crafts/crafts.js'
import { craftObject } from '../src/rooms/crafts/craftObjects.js'
import { craftRoom, craftTargets } from '../src/rooms/crafts/craftScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { woodFile } from '../src/rooms/crafts/wood.js'
import { visible, inReach } from '../src/core/walk.js'
const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  cuts = [],
  tex = (name) => Object.assign(new T.Texture(), { name })
craftRoom(scene, cuts, tex)
const art = [...crafts, ...woodWorks].map((w) => craftObject(scene, w, tex))
const targets = craftTargets(scene)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts),
  room = findRoom(334)

test('334. Case 9. Each ray selects one object and reaches its recorded photograph and pixel', () => {
  assert.equal(woodWorks.length, 30)
  for (const w of woodWorks) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), room, w.inv)
    assert.ok(nav.pass(x, z), w.inv)
    const p = { x, z, zone: room, floor: 0, sight: (t) => nav.sight({ x, z }, t) }
    assert.ok(visible(p, w) && inReach(p, w))
    assert.equal(byId(w.id).ark, w.ark)
    const camera = new T.PerspectiveCamera(55, 1.65, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    assert.equal(ray.intersectObjects([...targets, ...art], false)[0]?.object.userData.art, w.id, w.inv)
    const hit = ray.intersectObject(scene).find(({ object }) => !object.material.transparent)
    assert.equal(hit?.object.material.map?.name, '/rooms/' + woodFile(w.plate) + '.jpg', w.inv)
    assert.ok(
      Math.abs(hit.uv.x * 750 - w.mark[0]) < 0.01 && Math.abs((1 - hit.uv.y) * 1000 - w.mark[1]) < 0.01,
      w.inv,
    )
    assert.equal(ray.intersectObjects(art, false).length, 1, w.inv)
  }
})

test('334. Case 9. The cabinet overview is still reachable between items', () => {
  const [x, z, yaw, pitch] = craftCases.find((c) => c.number === 9).view
  const camera = new T.PerspectiveCamera(55, 1.65, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  assert.equal(ray.intersectObjects([...art, ...targets], false)[0]?.object.userData.cabinet?.id, '334-9')
})

test('334. The two inlays with inventory number E 22915 have distinct records and targets', () => {
  const faces = woodWorks.filter((w) => w.inv.startsWith('E 22915'))
  assert.equal(faces.length, 2)
  assert.notEqual(faces[0].ark, faces[1].ark)
  assert.notEqual(faces[0].x, faces[1].x)
  assert.equal(woodWorks.filter((w) => w.inv.startsWith('N 4595')).length, 1)
  assert.ok(!woodWorks.some((w) => w.ark === 'cl010028326'))
})
