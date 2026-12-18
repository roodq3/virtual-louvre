import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { fields, fieldOrigin, fieldCases } from '../src/rooms/fields/fields.js'
import { fieldObject } from '../src/rooms/fields/fieldsObjects.js'
import { fieldRoom, fieldTargets } from '../src/rooms/fields/fieldsScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import { catalogueCase, showcase } from '../src/shared/cabinets.js'
import { wallViews } from '../src/ui/guide.js'
import { entry, axis, rear } from '../src/rooms/fields/fields.js'
import images from '../src/catalog/roomImages.json' with { type: 'json' }

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
fieldRoom(scene, cuts, tex)
const art = fields.map((w) => fieldObject(scene, w, tex))
const targets = fieldTargets(scene)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts),
  room = findRoom(333),
  [x, z] = fieldOrigin

test('333. The couple, chapel and paper viewpoints select the intended silhouette, unobstructed by a case or a neighbour', () => {
  for (const [i, w] of fields.entries()) {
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
      if (d && (w.number === 2 || !w.number))
        assert.ok(Math.abs(size[axis] - d) < 0.002, w.inv + ' ' + axis + ' ' + size[axis])
    }
    assert.ok(wallViews[333].some((v) => v[4].some(([id]) => id === w.id)))
  }
})
test('333. Uninterrupted routes from the Nile via the arch to the two false doors and to 332', () => {
  assert.ok(nav.pass(...arrival(room, nav)))
  const run = (a, b, c, d) => {
    for (let i = 0; i <= 120; i++) {
      const u = x + a + ((c - a) * i) / 120,
        v = z + b + ((d - b) * i) / 120
      assert.ok(nav.pass(u, v), 'Blocked at ' + [u / unit, v / unit])
    }
  }
  run(-3.287, -6.3, -3.287, -0.44)
  run(-3.287, axis, rear + 0.51, axis)
  run(rear + 0.56, axis - 1.64, rear + 0.56, axis + 1.64)
  run(-3.287, -0.44, -3.287, 3.34)
  run(-3.287, 3.34, 5.16, 3.34)
  run(0, 4.46, 0, -1.39)
  run(3.14, 3.34, 3.14, -3.36)
  run(3.14, -3.36, -3.287, -3.36)
  assert.equal(nav.pass(x + entry, z + axis + 0.55), false)
  assert.equal(nav.pass(x + rear, z + axis), false)
  assert.equal(nav.pass(x + 1.63, z + 0.21), false)
  assert.equal(nav.sight({ x: x - 3.14, z }, fields[0]), false)
  assert.equal(nav.sight({ x: x + 3.14, z }, fields[1]), false)
  assert.equal(nav.sight({ x: x - 8.9, z: z + axis }, fields[6]), true)
  assert.equal(nav.at(x - 3.287, z - 6.44).n, '336')
  assert.equal(nav.at(x + 5.16, z + 3.34).n, '332')
  for (const c of fieldCases) {
    assert.equal(catalogueCase(c.id), c)
    if (!c.view) continue
    assert.ok(nav.pass(...c.view), c.id)
    assert.equal(showcase(c.id), c)
  }
})
test('333. The eight cases and two unglazed works have 30 bilingual records, 159 credited views, and one shared scroll', () => {
  const { places, rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((v) => places[v.ref].key === '0_47')
  assert.equal(new Set(records.map((v) => v.ark)).size, 30)
  let total = 0
  for (const c of fieldCases) {
    assert.ok(places[c.ref].location.endsWith('Vitrine ' + c.number))
    assert.equal(records.filter((r) => r.ref === c.ref).length, c.count)
  }
  for (const row of records) {
    const a = row.ark,
      w = fields.find((v) => v.ark === a)
    assert.ok(w || images[a])
    const t = w?.title || caseTitle(a),
      d = w?.description || caseNote(row)
    assert.ok(t.every(Boolean) && d.every((s) => s && !/误差|±|模型图区|复核/.test(s)))
    const views = caseViews[a] || []
    assert.ok(views.every((v) => v.credit && v.source))
    total += 1 + views.length
  }
  assert.equal(total, 159)
  assert.equal(fields.filter((w) => w.number === 4).length, 1)
  assert.equal(records.filter((r) => r.ref === 214).length, 2)
  assert.equal(caseViews.cl010077681.length, 65)
  assert.equal(caseViews.cl010008682.length, 4)
  const [salle, entrance] = wallViews[333]
  assert.equal(salle[4].length, 6)
  assert.ok(salle[5], 'Overview crop includes the four contracts, scroll and couple')
  assert.deepEqual(
    entrance[4].map(([id]) => id),
    [1759],
  )
  assert.equal(entrance[5], undefined, 'The chapel entrance is a full photograph')
  assert.deepEqual(
    caseViews.cl010077681.filter((v) => !/^View \d+$/.test(v.label[1])).map((v) => v.file),
    [39, 42, 45, 46].map((i) => 'cl010077681-' + i),
  )
})
