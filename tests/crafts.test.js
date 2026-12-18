import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { woodWorks } from '../src/rooms/crafts/wood.js'
import { atelierWorks } from '../src/rooms/crafts/atelier.js'
import { crafts, craftOrigin, craftCases, craftReadingCases } from '../src/rooms/crafts/crafts.js'
import readings from '../src/rooms/crafts/craftReadings.json' with { type: 'json' }
import { craftObject } from '../src/rooms/crafts/craftObjects.js'
import { craftRoom, craftTargets } from '../src/rooms/crafts/craftScene.js'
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
craftRoom(scene, cuts, tex)
const art = crafts.map((w) => craftObject(scene, w, tex))
const targets = craftTargets(scene)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts),
  room = findRoom(334),
  [x, z] = craftOrigin

test('334. All thirty object viewpoints select the intended silhouette, unobstructed by a case or a neighbour', () => {
  for (const [i, w] of crafts.entries()) {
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
    assert.equal(hit?.object.userData.art, w.id, w.inv)
    const g = art[i].geometry
    g.computeBoundingBox()
    const size = g.boundingBox.getSize(new T.Vector3())
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    for (const [axis, d] of [
      ['x', w.fw],
      ['y', w.height],
      ['z', w.modelDepth],
    ]) {
      if (d) assert.ok(Math.abs(size[axis] - d) < d * 0.025 + 0.001, w.inv + ' ' + axis + ' ' + size[axis])
    }
    assert.ok(wallViews[334].some((v) => v[4].some(([id]) => id === w.id)))
  }
})
test('334. All three thresholds and both sides of the projecting cases are reachable', () => {
  assert.ok(nav.pass(...arrival(room, nav)))
  const path = (a, b, c, d) => {
    for (let i = 0; i <= 120; i++) {
      const s = x + a + ((c - a) * i) / 120,
        t = z + b + ((d - b) * i) / 120
      assert.ok(nav.pass(s, t), 'Blocked at ' + [s / unit, t / unit])
    }
  }

  path(-0.9, 7.085, 1.25, 7.085)
  path(1.25, 5.55, 1.25, 10.4)
  path(4, 5.55, 4, 10.4)
  path(1.25, 5.55, 7.72, 5.55)
  path(7.72, 5.55, 7.72, 7.64)
  path(7.72, 7.64, 10.25, 7.64)
  path(10.25, 7.64, 10.25, 6.24)
  path(10.25, 6.24, 11.98, 6.24)
  path(1.25, 10.4, 4.875, 10.4)
  path(4.875, 10.4, 4.875, 11.85)
  assert.equal(nav.at(x - 0.9, z + 7.085).n, '335')
  assert.notEqual(nav.at(x + 11.98, z + 6.24)?.n, '334')
  assert.notEqual(nav.at(x + 4.875, z + 11.85)?.n, '334')
  for (const c of craftCases) {
    assert.equal(catalogueCase(c.id), c)
    if (!c.view) continue
    assert.equal(showcase(c.id), c)
    assert.ok(nav.pass(...c.view), c.id)
    assert.equal(nav.pass(c.x, c.z), false)
  }
})
test('334. Four cabinets, 206 bilingual entries and 505 local photographs', () => {
  const { places, rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((v) => places[v.ref].key === '0_48')
  assert.equal(new Set(records.map((v) => v.ark)).size, 623)
  let total = 0
  for (const c of craftCases) {
    assert.ok(places[c.ref].location.endsWith('Vitrine ' + c.number))
    assert.equal(records.filter((r) => r.ref === c.ref).length, c.count)
  }
  const selected = [...crafts, ...woodWorks, ...atelierWorks]
  const local = records.filter((v) => images[v.ark] || selected.some((w) => w.ark === v.ark))
  assert.equal(local.length, 206)
  for (const row of local) {
    const a = row.ark,
      w = selected.find((v) => v.ark === a)
    assert.ok(w || images[a])
    const t = w?.title || caseTitle(a),
      d = w?.description || caseNote(row)
    assert.ok(t.every(Boolean) && d.every((s) => s && !/误差|±|模型图区|复核/.test(s)))
    const views = caseViews[a] || []
    assert.ok(views.every((v) => v.credit && v.source))
    total += 1 + views.length
  }
  assert.equal(total, 505)
  const remote = records.filter((v) => readings[v.ark])
  assert.equal(remote.length, 405)
  assert.equal(Object.keys(readings).length, remote.length)
  assert.equal(new Set([...local, ...remote].map((r) => r.ark)).size, 611)
  assert.equal(remote.find((r) => r.ark === 'cl010013199').ref, 236)
  for (const c of craftReadingCases) {
    assert.equal(catalogueCase(c.id), c)
    assert.equal(c.zone, room)
    assert.ok(!showcase(c.id) && !c.view)
    assert.ok(places[c.ref].location.endsWith('Vitrine ' + c.number))
    assert.equal(records.filter((r) => r.ref === c.ref).length, c.count)
    assert.equal(remote.filter((r) => r.ref === c.ref).length, c.number === 12 ? 88 : c.count)
  }
  for (const row of remote) {
    const note = readings[row.ark]
    assert.deepEqual(caseTitle(row.ark), note.title)
    assert.deepEqual(caseNote(row), note.description)
    assert.ok(note.description.every((s) => s.length > 15 && !/误差|偏差|复核|取点|建模|±/.test(s)))
    for (const view of note.images || []) {
      assert.equal(new URL(view.url).hostname, 'collections.louvre.fr')
      assert.ok(view.credit && !view.local)
    }
  }
  assert.equal(remote.flatMap((r) => readings[r.ark].images || []).length, 87)
  assert.equal(crafts.length, 30)
  assert.ok(crafts.every((w) => !['cl010006380', 'cl010008789'].includes(w.ark)))
  assert.equal(wallViews[334][0][4].length, 12)
  assert.equal(wallViews[334][0][5].length, 2)
  assert.equal(wallViews[334][1][4].length, 18)
  assert.equal(wallViews[334][1][5].length, 3)
})
