import { readPublic } from '../scripts/studioViews.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { manege, obstacles, origin } from '../src/rooms/manege/manege.js'
import { ridingHall, manegeObject } from '../src/rooms/manege/manegeScene.js'
import extra from './manegeAdditions.json' with { type: 'json' }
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
ridingHall(scene, cuts, tex)
const pics = manege.flatMap((w) => manegeObject(scene, w, tex))
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('All nine Manège records lead to a visible sculpture or the paired column picker', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(manege.length, 9)
  for (const w of manege) {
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
    assert.equal(hit?.object.userData.art, w.pair ? 1430 : w.id, w.inv)
    assert.equal(visibleObject?.object.userData.art, w.pair ? 1430 : w.id, w.inv)
    assert.ok(
      wallViews[w.n].some((photo) => photo[4].some((row) => row[0] === (w.pair ? 1430 : w.id))),
      w.inv,
    )
  }
})
test('All viewing points accessible from 404 through the north portal with both side aisles navigable', () => {
  const step = 0.139
  const pending = [[0, 0]],
    seen = new Set(['0,0'])
  const point = (i, j) => [origin[0] + i * step, origin[1] - 1.8 + j * step]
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
      if (
        !nav.pass(...pos) ||
        !(
          (['404', '405'].includes(nav.at(...pos)?.n) ||
            (Math.abs(pos[0] - origin[0]) < 2.26 && pos[1] < origin[1] && pos[1] > origin[1] - 1.9)) &&
          pos[1] > origin[1] - 2.32
        )
      )
        continue
      pending.push([i + dx, j + dz])
      seen.add(k)
    }
  }
  for (const [x, z] of obstacles) assert.ok(!nav.pass(x, z))
  for (const pose of [
    ...manege.map((w) => w.view),
    [origin[0] + 6, origin[1] + 28],
    [origin[0] - 6, origin[1] + 28],
    ...[405].map((n) => arrival(findRoom(n, 0), nav)),
  ]) {
    const [x, z] = pose
    assert.ok(nav.pass(x, z))
    assert.ok(
      seen.has(key(Math.round((x - origin[0]) / step), Math.round((z - (origin[1] - 1.8)) / step))),
      pose.join(','),
    )
  }
})
test('33 archived works have 215 deduplicated photographs, two further historic sculptures have 13', () => {
  const load = (f) => JSON.parse(gunzipSync(readFileSync('public/' + f + '.json.gz')))
  const { rows, places } = load('archive')
  const cache = new Map()
  for (const [n, total, installed, images] of [
    [405, 33, 7, 215],
    ['paired', 2, 2, 13],
  ]) {
    const paired = n === 'paired',
      key = findRoom(405, 0).key
    const entries = paired
      ? ['cl010091869', 'cl010091870'].map((ark) => ({ ark }))
      : rows.filter((r) => places[r.ref].key === key)
    assert.equal(entries.length, total)
    assert.equal(manege.filter((w) => entries.some((r) => r.ark === w.ark)).length, installed)
    let count = 0
    for (const { ark } of entries) {
      const shard = ark.slice(0, -3)
      if (!cache.has(shard)) cache.set(shard, load('catalog/' + shard))
      const original = [
        ...cache.get(shard)[ark].image,
        ...(extra[ark] || []).map((x) => ({ urlImage: x.source, copyright: x.credit })),
      ]
      assert.equal(new Set(original.map((v) => v.urlImage)).size, original.length)
      const w = manege.find((v) => v.ark === ark)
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

test('Neither the shared columns nor the statue can be selected through the screen', () => {
  for (const item of manege.filter((w) => w.id >= 1429))
    assert.equal(nav.sight({ x: origin[0], z: origin[1] + 19.5 }, item), false)
  const pair = manege.filter((w) => w.pair)
  assert.deepEqual(
    pair.map((w) => w.inv),
    ['MR 1092', 'MR 1093'],
  )
  assert.deepEqual(pair[0].view, pair[1].view)
  const posts = pics.filter((p) => p.userData.art === 1430)
  assert.equal(posts.length, 2)
  assert.ok(posts[0].position.x < origin[0] && posts[1].position.x > origin[0])
  for (const post of posts) {
    const ray = new T.Raycaster(
      new T.Vector3(post.position.x, post.position.y, post.position.z - 2.22),
      new T.Vector3(0, 0, 1),
    )
    assert.equal(ray.intersectObjects(pics, false)[0]?.object, post)
  }
})
