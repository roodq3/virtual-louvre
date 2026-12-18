import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import * as T from 'three'
import { works, exhibits } from '../src/catalog/gallery.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { salons } from '../src/rooms/cabinet/cabinetGallery.js'
import { portraitBust } from '../src/rooms/cabinet/cabinetScene.js'
import { findRoom } from '../src/core/palace.js'
import { arrival } from '../src/core/visit.js'
import { inReach, visible } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
const group = exhibits.filter((w) => w.portraitBay)
test('The three Denon cabinets retain 47 records, 174 archived photographs and the additional Pandemonium view', () => {
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { rows, places } = load('archive')
  const cache = new Map()
  let archived = 0,
    local = 0
  for (const [n, size, placed] of [
    [713, 24, 16],
    [714, 21, 13],
    [715, 2, 2],
  ]) {
    const z = findRoom(n)
    const selection = works.filter((w) => w.zone === z)
    assert.equal(selection.length, size)
    assert.equal(group.filter((w) => w.zone === z).length, placed)
    const expected = rows.filter((r) => places[r.ref].key === z.key).map((r) => r.ark)
    assert.deepEqual(new Set(selection.map((w) => w.ark)), new Set(expected))
    for (const w of selection) {
      const key = w.ark.slice(0, -3)
      if (!cache.has(key)) cache.set(key, load('catalog/' + key))
      const views = [w, ...(caseViews[w.ark] || [])]
      assert.equal(new Set(views.map((v) => v.source)).size, views.length)
      for (const v of cache.get(key)[w.ark].image) {
        archived++
        const found = views.find((im) => im.source === v.urlImage)
        assert.equal(found?.credit, v.copyright, w.ark)
      }
      for (const v of views) {
        assert.ok(v.source && v.credit)
        if (v.source.startsWith('https://collections.louvre.fr/')) local++
        const file = v === w ? 'art/' + w.id : 'views/' + v.file
        assert.ok(statSync('public/' + file + '.jpg').size > 1000)
      }
    }
  }
  assert.equal(archived, 174)
  assert.equal(local, 175)
})
test('Passage, shared jambs, furniture and all 31 viewpoints in rooms 713–715', () => {
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[4 * i])
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  for (const w of group.filter((w) => w.bust)) cuts.push([w.x, w.z, 0.287, 0.287])
  const map = navigation(1, raster, cuts)
  const path = [
    [436.81, 421],
    [436.81, 410],
    [436.69, 401],
    [436.69, 395],
    [436.69, 384],
    [436.15, 379.5],
    [436.15, 367.9],
    [436.88, 367],
    [436.88, 363],
  ]
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    for (let j = 0; j <= 140; j++) {
      const a = x + ((u - x) * j) / 140,
        b = z + ((v - z) * j) / 140
      assert.ok(map.pass(a * 0.65, b * 0.65), 'passage blocked ' + a + ' ' + b)
    }
  }
  for (const [n, r] of Object.entries(salons)) {
    const z = findRoom(n)
    const [sx, sz] = arrival(z, map)
    assert.ok(map.pass(sx, sz) && map.at(sx, sz) === z)
    if (r.table) assert.ok(!map.pass(r.x + r.table[0], r.z + r.table[1]))
    for (const w of group.filter((a) => a.zone === z)) {
      const [x, z0] = w.view,
        pose = { x, z: z0, floor: 1, zone: z }
      assert.ok(
        map.pass(x, z0) && map.at(x, z0) === z && map.sight(pose, w) && inReach(pose, w) && visible(pose, w),
        w.ark,
      )
      assert.ok(w.y > w.fh / 2 && w.y + w.fh / 2 < r.h - 0.42)
      assert.ok(
        wallViews[n].some((v) => v[4].some((p) => p[0] === w.id)),
        w.ark,
      )
      for (const v of group)
        if (v.id !== w.id && v.zone === z && v.portraitBay === w.portraitBay) {
          assert.ok(
            Math.abs(w.y - v.y) > (w.fh + v.fh) / 2 + 0.12 ||
              Math.hypot(w.x - v.x, w.z - v.z) > (w.fw + v.fw) / 2 + 0.04,
            w.id + ' ' + v.id,
          )
        }
    }
  }
})

test('Two marble portraits have independent front, back and profile photographs at museum scale', () => {
  const scene = new T.Scene()
  for (const w of group.filter((w) => w.bust)) {
    const files = []
    const mesh = portraitBust(scene, w, (file) => {
      files.push(file)
      return new T.Texture()
    })
    assert.equal(files.filter((file) => file.startsWith('/views/') || file.startsWith('/art/')).length, 4)
    assert.ok(files.every((file) => statSync('public' + file).size))
    const g = mesh.geometry
    g.computeBoundingBox()
    const size = g.boundingBox.getSize(new T.Vector3())
    assert.ok(size.distanceTo(new T.Vector3(w.width, w.height, w.depth)) < 0.001)
    assert.equal(mesh.userData.art, w.id)
  }
})
