import test from 'node:test'
import assert from 'node:assert/strict'
import { readPublic } from '../scripts/studioViews.mjs'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import * as T from 'three'
import { works, exhibits } from '../src/catalog/gallery.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { redRooms, centre } from '../src/rooms/redGallery/redGallery.js'
import { findRoom } from '../src/core/palace.js'
import { arrival } from '../src/core/visit.js'
import { inReach, visible } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
const group = exhibits.filter((w) => w.redWall)
test('Mollien and Daru retain 72 historical records, Récamier and all 461 museum photographs', () => {
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { rows, places } = load('archive')
  const cache = new Map()
  let archived = 0,
    local = 0
  for (const [n, size, placed] of [
    [700, 31, 23],
    [702, 42, 20],
  ]) {
    const z = findRoom(n)
    const selection = works.filter((w) => w.zone === z)
    assert.equal(selection.length, size)
    assert.equal(group.filter((w) => w.zone === z).length, placed)
    const expected = rows.filter((r) => places[r.ref].key === z.key).map((r) => r.ark)
    if (n === 702) expected.push('cl010059215')
    assert.deepEqual(new Set(selection.map((w) => w.ark)), new Set(expected))
    for (const w of selection) {
      const key = w.ark.slice(0, -3)
      if (!cache.has(key)) cache.set(key, load('catalog/' + key))
      const views = [w, ...(caseViews[w.ark] || [])]
      assert.equal(new Set(views.map((v) => v.source)).size, views.length)
      for (const v of cache.get(key)[w.ark].image) {
        if (w.id !== 514) archived++
        const found = views.find((im) => im.source === v.urlImage)
        assert.equal(found?.credit, v.copyright, w.ark)
      }
      for (const v of views) {
        assert.ok(v.source && v.credit)
        if (v.source.startsWith('https://collections.louvre.fr/')) local++
        const file = v === w ? 'art/' + w.id : 'views/' + v.file
        assert.ok(readPublic('/' + file + '.jpg').length > 1000)
      }
    }
  }
  assert.equal(archived, 449)
  assert.equal(local, 461)
})
test('Red galleries allow direct approaches and a continuous walk along either side of the benches', () => {
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[4 * i])
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  const map = navigation(1, raster, cuts)
  for (const { lo, hi, n, seats } of redRooms) {
    const z = findRoom(n)
    const [x, pz, yaw] = arrival(z, map)
    for (let i = 0; i < 360; i++) {
      assert.ok(
        map.pass(x - Math.sin(yaw) * i * 0.1, pz - Math.cos(yaw) * i * 0.1),
        'blocked on entry ' + n + ' ' + i,
      )
    }
    for (const dx of seats) assert.ok(!map.pass((lo + hi) / 2 + dx, centre))
    for (const side of [-1, 1])
      for (let x = lo + 0.65; x < hi - 0.65; x += 0.1) assert.ok(map.pass(x, centre + side * 1.75))
    for (const w of group.filter((a) => a.zone === z)) {
      const [x, z0] = w.view,
        pose = { x, z: z0, floor: 1, zone: z }
      assert.ok(
        map.pass(x, z0) && map.at(x, z0) === z && map.sight(pose, w) && inReach(pose, w) && visible(pose, w),
        w.ark,
      )
      assert.ok(w.y > w.fh / 2 && w.y + w.fh / 2 < 8.4)
      assert.ok(
        wallViews[n].some((v) => v[4].some((p) => p[0] === w.id)),
        w.ark,
      )
      for (const v of group)
        if (v.id !== w.id && v.zone === z && v.redWall === w.redWall) {
          assert.ok(
            Math.abs(w.y - v.y) > (w.fh + v.fh) / 2 + 0.12 ||
              Math.hypot(w.x - v.x, w.z - v.z) > (w.fw + v.fw) / 2 + 0.04,
            w.id + ' ' + v.id,
          )
        }
    }
  }
})
