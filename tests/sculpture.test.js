import { readPublic } from '../scripts/studioViews.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { sculptures, barriers } from '../src/rooms/thorvaldsen/thorvaldsen.js'
import { sculptureRooms } from '../src/shared/sculptureRooms.js'
import { sculptureMesh } from '../src/shared/sculptureMesh.js'
import { navigation } from '../src/core/architecture.js'
import { batch, colored } from '../src/core/scene.js'
import { arrival } from '../src/core/visit.js'
import { caseViews } from '../src/catalog/caseViews.js'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import { inReach, visible } from '../src/core/walk.js'
import { findRoom } from '../src/core/palace.js'
import { wallViews } from '../src/ui/guide.js'

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = Uint8Array.from(img.data.filter((v, k) => k % 4 === 0))
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
sculptureRooms(scene, cuts, tex)
const pics = sculptures.flatMap((w) => sculptureMesh(scene, w, tex))
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('All 19 sculpture gallery viewpoints select the intended mesh through the glass, including shared photographs', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(sculptures.length, 19)
  for (const w of sculptures) {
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
})
test('All viewing points reachable on foot through the two doors from 400 without crossing a pedestal or showcase', () => {
  const step = 0.066
  const pending = [[0, 0]],
    seen = new Set(['0,0'])
  const point = (i, j) => [282.965 + i * step, 239.873 + j * step]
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
      if (!nav.pass(...pos) || !['400', '401', '402'].includes(nav.at(...pos)?.n)) continue
      pending.push([i + dx, j + dz])
      seen.add(k)
    }
  }
  for (const [x, z] of barriers) assert.ok(!nav.pass(x, z))
  for (const pose of [
    ...sculptures.map((w) => w.view),
    ...[400, 401, 402].map((n) => arrival(findRoom(n, 0), nav)),
  ]) {
    const [x, z] = pose
    assert.ok(nav.pass(x, z))
    assert.ok(
      seen.has(key(Math.round((x - 282.965) / step), Math.round((z - 239.873) / step))),
      pose.join(','),
    )
  }
})
test('All 29 records retain all 239 original photographs, labels and copyrights without duplicate local and remote views', () => {
  const load = (f) => JSON.parse(gunzipSync(readFileSync('public/' + f + '.json.gz')))
  const { rows, places } = load('archive')
  const cache = new Map()
  for (const [n, total, installed, images] of [
    [400, 7, 5, 58],
    [401, 19, 13, 148],
    [402, 3, 1, 33],
  ]) {
    const key = findRoom(n, 0).key
    const entries = rows.filter((r) => places[r.ref].key === key)
    assert.equal(entries.length, total)
    assert.equal(sculptures.filter((w) => w.zone.key === key).length, installed)
    let count = 0
    for (const { ark } of entries) {
      const shard = ark.slice(0, -3)
      if (!cache.has(shard)) cache.set(shard, load('catalog/' + shard))
      const original = cache.get(shard)[ark].image
      const w = sculptures.find((v) => v.ark === ark)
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
