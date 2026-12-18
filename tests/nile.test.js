import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { nile, nileOrigin, nileCases } from '../src/rooms/nile/nile.js'
import { nileObject } from '../src/rooms/nile/nileObjects.js'
import { nileRoom, nileTargets } from '../src/rooms/nile/nileScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import { catalogueCase, showcase } from '../src/shared/cabinets.js'
import { wallViews } from '../src/ui/guide.js'
import covers from '../src/catalog/updatedCovers.json' with { type: 'json' }
import images from '../src/catalog/roomImages.json' with { type: 'json' }

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
nileRoom(scene, cuts, tex)
const art = nile.map((w) => nileObject(scene, w, tex))
const targets = nileTargets(scene)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts),
  room = findRoom(336),
  [x, z] = nileOrigin

test('336. All boat and relief viewpoints select the intended silhouette, unobstructed by a case or a neighbour', () => {
  for (const [i, w] of nile.entries()) {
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
      ['x', w.width],
      ['y', w.height],
      ['z', w.depth],
    ]) {
      if (d) assert.ok(Math.abs(size[axis] - d) < 0.002, w.inv + ' ' + axis + ' ' + size[axis])
    }
    assert.ok(wallViews[336].some((v) => v[4].some(([id]) => id === w.id)))
  }
})
test('336. The central display is solid with four passable sides and the west, east and south doors remain open', () => {
  assert.ok(nav.pass(...arrival(room, nav)))
  const run = (a, b, c, d) => {
    for (let i = 0; i <= 120; i++) {
      const u = x + a + ((c - a) * i) / 120,
        v = z + b + ((d - b) * i) / 120
      assert.ok(nav.pass(u, v), 'Blocked at ' + [u / unit, v / unit])
    }
  }
  for (const s of [-4, 4]) run(s, 0.37, s, 2.81)
  for (const t of [0.37, 2.81]) run(-4, t, 4, t)
  for (const t of [-4.21, 4.21]) run(-6.9, t, 6.95, t)
  run(-4.93, 4, -4.93, 6.28)
  assert.equal(nav.pass(x + 0.22, z + 1.48), false)
  for (const c of nileCases) {
    assert.equal(catalogueCase(c.id), c)
    if (!c.view) continue
    assert.ok(nav.pass(...c.view), c.id)
    assert.equal(showcase(c.id), c)
  }
})
test('336. Seven cases link to 138 distinct bilingual records, 442 credited views and the historical plate of N 1536 E', () => {
  const { places, rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((v) => places[v.ref].key === '0_50')
  assert.equal(new Set(records.map((v) => v.ark)).size, 138)
  let total = 0
  for (const c of nileCases) {
    assert.ok(places[c.ref].location.endsWith('Vitrine ' + c.number))
    assert.equal(records.filter((r) => r.ref === c.ref).length, c.count)
  }
  for (const row of records) {
    const a = row.ark,
      w = nile.find((v) => v.ark === a)
    assert.ok(w || images[a])
    const t = w?.title || caseTitle(a),
      d = w?.description || caseNote(row)
    assert.ok(t.every(Boolean) && d.every((s) => s && !/误差|±|模型图区|复核/.test(s)))
    const views = caseViews[a] || []
    assert.ok(views.every((v) => v.credit && v.source))
    total += 1 + views.length
  }
  assert.equal(total, 442)
  assert.ok(covers.cl010372584[0].endsWith('1320428_OG.JPG'))
  assert.ok(caseViews.cl010372584.some((v) => v.source.endsWith('0589806_OG.JPG')))
})
