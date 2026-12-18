import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { scribes, writingOrigin, writingCases } from '../src/rooms/scribes/scribes.js'
import { writingObject } from '../src/rooms/scribes/scribeObjects.js'
import { writingRoom, writingTargets } from '../src/rooms/scribes/scribeScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import { catalogueCase, showcase } from '../src/shared/cabinets.js'
import { wallViews } from '../src/ui/guide.js'

import images from '../src/catalog/roomImages.json' with { type: 'json' }

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
writingRoom(scene, cuts, tex)
const art = scribes.map((w) => writingObject(scene, w, tex))
const targets = writingTargets(scene)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts),
  room = findRoom(335),
  [x, z] = writingOrigin

test('335. All fourteen object viewpoints select the intended silhouette, unobstructed by a case or a neighbour', () => {
  for (const [i, w] of scribes.entries()) {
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
    if (w.number) assert.equal(hit?.object.userData.art, w.id, w.inv)
    const g = art[i].geometry
    g.computeBoundingBox()
    const size = g.boundingBox.getSize(new T.Vector3())
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    for (const [axis, d] of [
      ['x', w.width],
      ['y', w.height],
      ['z', w.depth],
    ]) {
      if (d) assert.ok(Math.abs(size[axis] - d) < 0.002, w.inv + ' ' + axis + ' ' + size[axis])
    }
    assert.ok(wallViews[335].some((v) => v[4].some(([id]) => id === w.id)))
  }
})
test('335. West doors to the Nile, east arch to 334, southern passage and all four sides of the long case are accessible', () => {
  assert.ok(nav.pass(...arrival(room, nav)))
  const path = (a, b, c, d) => {
    for (let i = 0; i <= 120; i++) {
      const s = x + a + ((c - a) * i) / 120,
        t = z + b + ((d - b) * i) / 120
      assert.ok(nav.pass(s, t), 'Blocked at ' + [s / unit, t / unit])
    }
  }
  path(-3.72, -6.32, -1, -6.32)
  path(-1, -6.32, -1, 2.65)
  path(-3.72, 2.65, 4.2, 2.65)
  path(4.2, 4.9, 4.2, -0.28)
  path(2.73, -0.28, 8.86, -0.28)
  path(2.73, -1.58, 2.73, 0.92)
  path(-1, -1.58, 2.73, -1.58)
  path(-1, 0.92, 2.73, 0.92)
  assert.equal(nav.at(x + 8.86, z - 0.28).n, '334')
  assert.equal(nav.at(x - 3.72, z + 2.65).n, '336')
  assert.equal(nav.at(x + 4.2, z + 4.9).n, '332')
  for (const c of writingCases) {
    assert.equal(catalogueCase(c.id), c)
    if (!c.view) continue
    assert.equal(showcase(c.id), c)
    assert.ok(nav.pass(...c.view), c.id)
    assert.equal(nav.pass(c.x, c.z), false)
  }
})
test('335. All nine original vitrine references, 112 bilingual entries, 252 local photographs and two moves', () => {
  const { places, rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((v) => places[v.ref].key === '0_49')
  assert.equal(new Set(records.map((v) => v.ark)).size, 112)
  let total = 0
  for (const c of writingCases) {
    assert.ok(places[c.ref].location.endsWith('Vitrine ' + c.number))
    assert.equal(records.filter((r) => r.ref === c.ref).length, c.count)
  }
  for (const row of records) {
    const a = row.ark,
      w = scribes.find((v) => v.ark === a)
    assert.ok(w || images[a])
    const t = w?.title || caseTitle(a),
      d = w?.description || caseNote(row)
    assert.ok(t.every(Boolean) && d.every((s) => s && !/误差|±|模型图区|复核/.test(s)))
    const views = caseViews[a] || []
    assert.ok(views.every((v) => v.credit && v.source))
    total += 1 + views.length
  }
  assert.equal(total, 252)
  assert.equal(scribes.length, 14)
  assert.ok(scribes.every((w) => !['cl010003250', 'cl010004408'].includes(w.ark)))
  assert.equal(wallViews[335][0][4].length, 14)
  assert.equal(wallViews[335][0][5].length, 3)
})
