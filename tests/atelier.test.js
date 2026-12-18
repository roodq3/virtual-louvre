import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { atelierWorks, atelierPhotos } from '../src/rooms/crafts/atelier.js'
import { dimensionsLabel } from '../src/core/dimensions.js'
import { crafts, craftCases, craftOrigin } from '../src/rooms/crafts/crafts.js'
import { woodWorks } from '../src/rooms/crafts/wood.js'
import { craftRoom, craftTargets } from '../src/rooms/crafts/craftScene.js'
import { craftObject } from '../src/rooms/crafts/craftObjects.js'
import { navigation } from '../src/core/architecture.js'
import { visible, inReach } from '../src/core/walk.js'
import { wallViews } from '../src/ui/guide.js'
import { findRoom } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[i * 4]
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
craftRoom(scene, cuts, tex)
const nav = navigation(0, raster, cuts),
  room = findRoom(334)
const all = [...atelierWorks, ...crafts, ...woodWorks],
  targets = craftTargets(scene)
const art = all.map((w) => craftObject(scene, w, tex))
scene.updateMatrixWorld()
const [ox, oz] = craftOrigin
test('334. Opposing case glass is separated by a walkable aisle and cannot be selected through either back', () => {
  assert.equal(atelierWorks.length, 40)
  for (const w of [...all, ...craftCases]) {
    if (w.number === 7 || w.number === 8) {
      const p = { x: ox + (w.number === 7 ? 1.3 : 6.9), z: w.z, zone: room }
      assert.ok(nav.pass(p.x, p.z))
      assert.equal(nav.sight(p, w), false, w.id)
      assert.ok(nav.sight({ x: ox + 4.1, z: w.z }, w), w.id)
      assert.equal(nav.sight({ x: ox + (w.number === 7 ? 6.9 : 1.3), z: oz + 7.97 }, w), false, w.id)
    }
  }
})
test('334. Every case 7 mesh fits its shelf, and every viewpoint clears all other shelves and returns', () => {
  const errors = []
  for (const [i, w] of all.entries()) {
    const [x, z, yaw, pitch] = w.view
    const p = { x, z, zone: room, floor: 0, sight: (t) => nav.sight({ x, z }, t) }
    if (!nav.pass(x, z) || nav.at(x, z) !== room || !visible(p, w) || !inReach(p, w))
      errors.push([w.id, 'access', x - ox, z - oz, nav.pass(x, z), p.sight(w)])
    const camera = new T.PerspectiveCamera(55, 1.65, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObjects([...targets, ...art], true)[0]?.object.userData.art
    if (hit !== w.id) errors.push([w.id, 'pick', hit])
    if (!w.atelier) continue
    const real = ray.intersectObject(scene).find(({ object }) => !object.material.transparent)
    if (real?.object.userData.art !== w.id)
      errors.push([
        w.id,
        'opaque',
        real?.object.userData.art,
        real?.point.toArray().map((v, j) => v - [ox, 0, oz][j]),
      ])
    const b = new T.Box3().setFromObject(art[i], true)
    if (
      b.min.x < ox + 2.25 ||
      b.max.x > ox + 2.94 ||
      b.min.y < w.base - 0.002 ||
      b.max.y > 2.43 ||
      b.min.z < oz + 6.15 ||
      b.max.z > oz + 9.75
    )
      errors.push([w.id, 'bounds', b.min.toArray(), b.max.toArray()])
    assert.equal(byId(w.id).ark, w.ark)
    assert.ok(atelierPhotos.includes(w.plate))
    assert.ok(wallViews[334].find((v) => v[0] === 'atelier' + w.plate)[4].some(([id]) => id === w.id))
    art[i].traverse((m) => {
      if (m.isMesh)
        for (const att of Object.values(m.geometry.attributes)) assert.ok(att.array.every(Number.isFinite))
    })
  }
  assert.deepEqual(errors, [])
})

test('334. Empty catalogue measurements never display scene estimates or a bare unit', () => {
  const cores = atelierWorks.find((w) => w.id === 1871)
  assert.ok(cores)
  for (const t of [(zh) => zh, (_, en) => en]) {
    assert.equal(dimensionsLabel(cores, t), '')
    assert.equal(dimensionsLabel({ ...cores, height: 0.047, width: 0.15 }, t), '')
    const group = { measuredCm: [{}, { height: 6.1 }, {}, { width: 8.2 }, null] }
    assert.equal(dimensionsLabel(group, t), '6.1 cm / 8.2 cm')
  }
})
