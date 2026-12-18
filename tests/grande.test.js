import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import * as T from 'three'
import { works, exhibits, byId } from '../src/catalog/gallery.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { arrival, nearest } from '../src/core/visit.js'
import { inReach, visible } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
import { axis, globalPoint, localPoint, behindSlate } from '../src/rooms/grande/grande.js'
import { david } from '../src/rooms/grande/grandeScene.js'
const room = findRoom(712, 1)
const group = exhibits.filter((w) => w.zone === room)
test('All room 712 records retain every archived photo and its attribution, with four newer pictures', () => {
  const entries = works.filter((w) => w.zone === room)
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { places, rows } = load('archive')
  const expected = rows.filter((r) => places[r.ref].key === room.key)
  assert.equal(entries.length, 57)
  assert.equal(group.length, 18)
  assert.deepEqual(new Set(entries.map((w) => w.ark)), new Set(expected.map((r) => r.ark)))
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
      assert.ok(statSync('public/' + f + '.jpg').size > 1000)
      assert.ok(v.credit && v.pixels.every((x) => x > 0))
    }
  }
  assert.equal(old, 227)
  assert.equal(now, 231)
  assert.equal(caseViews[byId(107).ark].length, 4)
  assert.equal(caseViews[byId(986).ark].length, 12)
})
test('The slate has independent recto and verso meshes linked to a single archive entry', () => {
  const w = byId(986)
  const g = new T.Scene()
  const maps = []
  const faces = david(g, w, (path) => {
    maps.push(path)
    return new T.Texture()
  })
  assert.deepEqual(maps, ['/art/986s.jpg', '/art/986rs.jpg'])
  assert.deepEqual(
    faces.map((f) => f.userData.verso),
    [false, true],
  )
  assert.deepEqual(
    faces.map((f) => f.userData.art),
    [986, 986],
  )
  g.updateMatrixWorld()
  const d = faces.map((f) => f.getWorldDirection(new T.Vector3()))
  assert.ok(d[0].x > 0.999 && d[0].dot(d[1]) < -0.999)
  for (const k of [-1, 1]) {
    const [x, z] = globalPoint(k * 3.47, 0)
    const origin = new T.Vector3(x, 1.65, z)
    const aim = new T.Vector3(w.x, w.y, w.z).sub(origin).normalize()
    const hit = new T.Raycaster(origin, aim).intersectObjects(faces, false)
    assert.equal(hit.length, 1)
    assert.equal(hit[0].object.userData.verso, k < 0)
  }
  assert.ok(behindSlate({ x: w.x - 3, z: w.z }, { ...w, x: w.x + 2, slate: false }))
  assert.ok(!behindSlate({ x: w.x - 3, z: w.z + 3 }, { ...w, x: w.x + 2, z: w.z + 3, slate: false }))
})
test('Plan, 18 viewpoints, both passing lanes and the transfers to 711 and 713 remain clear', () => {
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[4 * i])
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  const nav = navigation(1, raster, cuts)
  const [x, z] = arrival(room, nav)
  assert.equal(nav.at(x, z), room)
  assert.ok(nav.pass(x, z))
  assert.ok(!nav.pass(axis.x, axis.z))
  for (const k of [-1, 1]) {
    for (let i = -320; i <= 320; i++) {
      const [a, b] = globalPoint(i / 10, k * 2.52)
      assert.ok(nav.pass(a, b), 'obstruction at ' + [i, k])
    }
    const [a, b] = globalPoint(k * 3.47, 0)
    const pose = { floor: 1, zone: room, x: a, z: b }
    assert.ok(nav.pass(a, b) && nav.sight(pose, byId(986)) && visible(pose, byId(986)))
  }
  for (const w of group) {
    const [a, b] = w.view,
      pose = { floor: 1, zone: room, x: a, z: b }
    assert.ok(
      nav.at(a, b) === room && nav.pass(a, b) && nav.sight(pose, w) && visible(pose, w) && inReach(pose, w),
      w.ark,
    )
    assert.ok(wallViews[712].some((v) => v[4].some((m) => m[0] === w.id)))
    for (const other of group)
      if (other.id !== w.id && other.grande === w.grande) {
        assert.ok(
          Math.abs(localPoint(w)[0] - localPoint(other)[0]) > (w.fw + other.fw) * 0.5,
          'overlapping frames',
        )
      }
  }
  assert.equal(nearest({ floor: 1, x: 533.5 * 0.65, z: 421 * 0.65 }).zone.n, '711')
  for (let j = 0; j <= 220; j++) assert.ok(nav.pass(436.81 * 0.65, (428 - j * 0.08) * 0.65), '713 doorway ' + j)
})
