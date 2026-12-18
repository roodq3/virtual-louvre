import { readPublic } from '../scripts/studioViews.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { greek, barriers } from '../src/rooms/greek/greek.js'
import { greekRoom } from '../src/rooms/greek/greekScene.js'
import { greekObject } from '../src/rooms/greek/greekObjects.js'
import { navigation } from '../src/core/architecture.js'
import { batch, colored } from '../src/core/scene.js'
import { arrival } from '../src/core/visit.js'
import { caseViews } from '../src/catalog/caseViews.js'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import { byId } from '../src/catalog/gallery.js'
import { inReach, visible } from '../src/core/walk.js'
import { findRoom } from '../src/core/palace.js'
import { wallViews } from '../src/ui/guide.js'

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = Uint8Array.from(img.data.filter((v, k) => k % 4 === 0))
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
greekRoom(scene, cuts, tex)
const pics = greek.flatMap((w) => greekObject(scene, w, tex))
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('All 26 Greek gallery viewpoints select the intended mesh through the glass, including shared photographs', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(greek.length, 26)
  for (const w of greek) {
    const [x, z, a, p] = w.view
    assert.equal(nav.at(x, z), w.zone)
    assert.ok(nav.pass(x, z), w.inv + ' viewpoint inside collision')
    const visitor = { x, z, zone: w.zone, floor: 0, sight: (target) => nav.sight({ x, z }, target) }
    assert.ok(inReach(visitor, w) && visible(visitor, w), w.inv)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(p, a, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObjects(pics, false)[0]
    const visibleObject = ray.intersectObject(scene).find(({ object: o }) => !o.material.transparent)
    assert.equal(hit?.object.userData.art, w.id, w.inv)
    assert.equal(visibleObject?.object.userData.art, w.id, w.inv)
    assert.ok(
      wallViews[w.n].some((photo) => photo[4].some((row) => row[0] === w.id)),
      w.inv,
    )
  }
  assert.ok(byId(1402).fw > byId(1402).width * 10)
  assert.deepEqual(
    greek.filter((w) => w.lunette).map((w) => w.fw),
    [8.597, 8.597],
  )
})
test('All viewing points reachable on foot from the rotunda without crossing the temple, bases or guard rails', () => {
  const step = 0.134
  const pending = [[0, 0]],
    seen = new Set(['0,0'])
  const point = (i, j) => [442.325 + i * step, 221.6175 + j * step]
  const key = (i, j) => i + ',' + j
  for (const [i, j] of pending) {
    for (const [dx, dz] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const k = key(i + dx, j + dz)
      if (seen.has(k)) continue
      const pos = point(i + dx, j + dz)
      if (!nav.pass(...pos) || !['407', '347', '408'].includes(nav.at(...pos)?.n)) continue
      pending.push([i + dx, j + dz])
      seen.add(k)
    }
  }
  for (const [x, z] of barriers) assert.ok(!nav.pass(x, z))
  for (const pose of [...greek.map((w) => w.view), ...[407, 347].map((n) => arrival(findRoom(n, 0), nav))]) {
    const [x, z] = pose
    assert.ok(nav.pass(x, z))
    assert.ok(
      seen.has(key(Math.round((x - 442.325) / step), Math.round((z - 221.6175) / step))),
      pose.join(','),
    )
  }
})
test('All 53 records retain all 207 original photographs, labels and copyrights without duplicate local and remote views', () => {
  const load = (f) => JSON.parse(gunzipSync(readFileSync('public/' + f + '.json.gz')))
  const { rows, places } = load('archive')
  const cache = new Map()
  for (const [n, total, installed, images] of [
    [407, 38, 18, 93],
    [347, 15, 8, 114],
  ]) {
    const key = findRoom(n, 0).key
    const entries = rows.filter((r) => places[r.ref].key === key)
    assert.equal(entries.length, total)
    assert.equal(greek.filter((w) => w.zone.key === key).length, installed)
    let count = 0
    for (const { ark } of entries) {
      const shard = ark.slice(0, -3)
      if (!cache.has(shard)) cache.set(shard, load('catalog/' + shard))
      const original = cache.get(shard)[ark].image
      const w = greek.find((v) => v.ark === ark)
      assert.equal(!!w, !roomImages[ark], ark)
      const views = caseViews[ark] || []
      assert.equal(views.length + 1, original.length, ark)
      const jpeg = (path) => assert.equal(readPublic('/' + path + '.jpg').readUInt16BE(0), 0xffd8)
      jpeg(w ? 'art/' + w.id : 'objects/' + ark)
      for (const [i, v] of [w, ...views].entries()) {
        if (v) {
          assert.equal(v.source, original[i].urlImage)
          assert.equal(v.credit, original[i].copyright)
          if (i) jpeg('views/' + v.file)
        }
        count++
      }
    }
    assert.equal(count, images)
  }
})
