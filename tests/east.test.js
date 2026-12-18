import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readPublic } from '../scripts/studioViews.mjs'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import * as T from 'three'
import { works, exhibits, byId } from '../src/catalog/gallery.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { arrival } from '../src/core/visit.js'
import { inReach, visible } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
import { eastLocal, eastPoint } from '../src/rooms/east/east.js'
import { insetPicture } from '../src/core/scene.js'
const room = findRoom(710, 1)
const group = exhibits.filter((w) => w.zone === room)
test('All room 710 records retain every archived photo and its attribution, with 47 additional pictures', () => {
  const entries = works.filter((w) => w.zone === room)
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { places, rows } = load('archive')
  const expected = rows.filter((r) => places[r.ref].key === room.key)
  assert.equal(entries.length, 113)
  assert.equal(group.length, 31)
  assert.deepEqual(
    new Set([...entries.map((w) => w.ark), 'cl010103561']),
    new Set(expected.map((r) => r.ark)),
  )
  let old = 0,
    now = 0
  for (const w of entries) {
    const views = [w, ...(w.reverse ? [w.reverse] : []), ...(caseViews[w.ark] || [])]
    assert.equal(new Set(views.map((v) => v.source)).size, views.length)
    const r = load('catalog/' + w.ark.slice(0, -3))[w.ark]
    for (const im of r.image) {
      old++
      assert.equal(views.find((v) => v.source === im.urlImage)?.credit, im.copyright, w.ark)
    }
    for (const v of views) {
      if (v.source.startsWith('https://collections.louvre.fr/')) now++
      const f = v === w ? 'art/' + w.id : v === w.reverse ? 'art/' + w.id + 'r' : 'views/' + v.file
      assert.ok(readPublic('/' + f + '.jpg').length > 1000)
      assert.ok(v.credit && v.pixels.every((x) => x > 0))
    }
  }
  assert.equal(old, 685)
  assert.equal(now, 732)
  const column = expected.find((row) => row.ark === 'cl010103561')
  assert.ok(column && !column.images.length)
  assert.deepEqual(caseTitle(column.ark), ['大理石圆柱', 'Marble Column'])
  assert.ok(caseNote(column).every((t) => t.length > 25))
})
test('The grouped hangings in 710 fit their wall, and each has a photographic reference', () => {
  const marked = new Set(wallViews[710].flatMap((row) => row[4].map(([id]) => id)))
  assert.deepEqual(marked, new Set(group.map((w) => w.id)))
  for (const w of group) {
    const [x, z] = eastLocal(w)
    assert.ok((w.east === 'N' ? z < 0 : z > 0) && x > -21 && x < 35)
    assert.ok(w.y - w.fh / 2 > 0.71 && w.y + w.fh / 2 < 5.31, w.id)
    for (const v of group) {
      if (w === v || v.east !== w.east) continue
      assert.ok(
        Math.abs(x - eastLocal(v)[0]) > (w.fw + v.fw) / 2 || Math.abs(w.y - v.y) > (w.fh + v.fh) / 2,
        w.id + ' overlaps ' + v.id,
      )
    }
  }
})
test('710 has clear approaches to both rows, its two recesses and adjoining rooms', () => {
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[4 * i])
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  const nav = navigation(1, raster, cuts)
  const start = arrival(room, nav)
  assert.equal(nav.at(...start), room)
  assert.ok(nav.pass(...start))
  for (const w of group) {
    const [x, z] = w.view,
      p = { floor: 1, zone: room, x, z }
    assert.ok(
      nav.at(x, z) === room && nav.pass(x, z) && nav.sight(p, w) && visible(p, w) && inReach(p, w),
      w.id,
    )
  }
  for (const k of [-1, 1]) {
    for (let i = -324; i <= 307; i++) assert.ok(nav.pass(...eastPoint(i / 10, k * 2.12)), [k, i].join())
    for (const x of [0.26, 4.74]) assert.ok(!nav.pass(...eastPoint(x, k * 3.47)))
  }
  for (let j = 22; j < 68; j++) assert.ok(nav.pass(...eastPoint(27.36, -j / 10)), 'door to 709 at ' + j)
  assert.equal(nav.at(...eastPoint(27.36, -6.7)).n, '709')
  for (const x of [-19.9, 11.28]) assert.ok(!nav.pass(...eastPoint(x, 0)))
})
test('The tondo above the procession has an opening at the measured diameter', () => {
  for (const id of [1146]) {
    const w = byId(id)
    const face = insetPicture(new T.Scene(), w, new T.Texture(), new T.MeshBasicMaterial())
    const geometry = face.geometry
    geometry.computeBoundingBox()
    const dims = geometry.boundingBox.getSize(new T.Vector3())
    assert.ok(Math.abs(dims.x - w.width) < 1e-5 && Math.abs(dims.y - w.height) < 1e-5)
    assert.equal(face.userData.art, id)
    assert.ok(geometry.attributes.uv.array.every((n) => n > 0 && n < 1))
  }
})
