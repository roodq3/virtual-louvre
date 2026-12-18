import { readPublic } from '../scripts/studioViews.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { exhibits } from '../src/catalog/gallery.js'
import { obstacles, origin, portal, length } from '../src/rooms/michel/michel.js'
import { michelRoom, michelObject } from '../src/rooms/michel/michelScene.js'

import { navigation } from '../src/core/architecture.js'
import { batch, colored } from '../src/core/scene.js'
import { arrival } from '../src/core/visit.js'
import { caseViews } from '../src/catalog/caseViews.js'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import { inReach, visible } from '../src/core/walk.js'
import { findRoom } from '../src/core/palace.js'
import { wallViews } from '../src/ui/guide.js'

const michel = exhibits.filter((w) => w.michel)
const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = Uint8Array.from(img.data.filter((v, k) => k % 4 === 0))
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
michelRoom(scene, cuts, tex)
const pics = michel.flatMap((w) => michelObject(scene, w, tex))
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('All 23 positions in the Galerie Michel-Ange have a clear sightline and a photographic source', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(michel.length, 23)
  for (const w of michel) {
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
test('All viewing points accessible from 404 through the east arch with both side aisles navigable', () => {
  const step = 0.139
  const pending = [[0, 0]],
    seen = new Set(['0,0'])
  const point = (i, j) => [origin[0] + length + 1.71 + i * step, origin[1] + j * step]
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
          (['404', '403'].includes(nav.at(...pos)?.n) ||
            (Math.abs(pos[1] - origin[1]) < 2.26 &&
              pos[0] > origin[0] + length - 0.5 &&
              pos[0] < origin[0] + length + 2.2)) &&
          pos[0] < origin[0] + length + 2.24
        )
      )
        continue
      pending.push([i + dx, j + dz])
      seen.add(k)
    }
  }
  for (const [x, z] of obstacles) assert.ok(!nav.pass(x, z))
  for (const pose of [
    ...michel.map((w) => w.view),
    [origin[0] + portal, origin[1]],
    [origin[0] + 0.8, origin[1]],
    ...[403].map((n) => arrival(findRoom(n, 0), nav)),
  ]) {
    const [x, z] = pose
    assert.ok(nav.pass(x, z))
    assert.ok(
      seen.has(key(Math.round((x - origin[0] - length - 1.71) / step), Math.round((z - origin[1]) / step))),
      pose.join(','),
    )
  }
})

test('All 736 museum photographs match the 112 catalogue records, plus 3 earlier display views', () => {
  const load = (f) => JSON.parse(gunzipSync(readFileSync('public/' + f + '.json.gz')))
  const { rows, places } = load('archive')
  const entries = rows.filter((w) => places[w.ref].key === findRoom(403, 0).key)
  assert.equal(entries.length, 112)
  const cache = new Map()
  const linked = new Set(
    wallViews[403].flatMap((r) => r[4].map(([id]) => id).filter((k) => typeof k === 'string')),
  )
  assert.equal(linked.size, 12)
  let count = 0
  for (const { ark } of entries) {
    const shard = ark.slice(0, -3)
    if (!cache.has(shard)) cache.set(shard, load('catalog/' + shard))
    const photos = cache.get(shard)[ark].image
    const w = michel.find((t) => t.ark === ark)
    if (linked.has(ark)) {
      assert.ok(!w && roomImages[ark])
      linked.delete(ark)
    }
    const official = !w || w.id >= 1432
    const views = caseViews[ark] || []
    assert.equal(views.length + Number(official), photos.length, ark)
    const names = [w ? 'art/' + w.id : 'objects/' + ark, ...views.map((v) => 'views/' + v.file)]
    const sources = official ? [w, ...views] : views
    for (const [i, m] of sources.entries())
      if (m) {
        assert.equal(m.source, photos[i].urlImage)
        assert.equal(m.credit, photos[i].copyright)
      }
    for (const name of names) {
      const jpeg = readPublic('/' + name + '.jpg')
      assert.equal(jpeg.readUInt16BE(0), 0xffd8)
      count++
    }
  }
  assert.equal(count, 739)
  assert.equal(linked.size, 0)
})
test('Stanga portal opens at the centre. The jambs and north table block through-wall selection', () => {
  const [x, z] = origin
  const door = michel.find((w) => w.id === 1432)
  assert.deepEqual([door.width, door.height, door.depth], [5.48, 7.1, 1.09])
  for (let q = 0.51; q < 4.1; q += 0.11) assert.ok(nav.pass(x + q, z))
  for (const a of [-1, 1]) assert.ok(!nav.pass(x + portal, z + a * 1.88))
  const relief = michel.find((w) => w.id === 1445)
  assert.equal(nav.sight({ x: relief.x, z: z - 3.7 }, relief), false)
  const discs = michel.filter((w) => w.id >= 1444 && w.id <= 1447).sort((a, b) => a.x - b.x)
  assert.deepEqual(
    discs.map((w) => w.inv),
    ['MR 2676', 'MR 2675', 'MR 2674', 'MR 2673'],
  )
  const clay = michel.filter((w) => w.id >= 1448 && w.id <= 1450).sort((a, b) => b.y - a.y)
  assert.deepEqual(
    clay.map((w) => w.inv),
    ['RF 4565', 'RF 4566', 'RF 4564'],
  )
})
test('The vault springs above the carved portal and five lower steps connect to the Mollien landing', async () => {
  const { stairOffset } = await import('../src/rooms/michel/michel.js')
  const [x, z] = origin
  for (let k = -4.46; k < portal + 1; k += 0.085) assert.ok(nav.pass(x + k, z), k)
  assert.equal(nav.at(x - 4.46, z).id, '197658')
  assert.equal(stairOffset(0, x - 1.75, z), 0.62)
  assert.equal(stairOffset(0, x + 0.05, z), 0)
  const ray = new T.Raycaster(new T.Vector3(x + 15, 1.65, z), new T.Vector3(0, 1, 0))
  const vault = ray.intersectObject(scene).find((h) => h.point.y > 4)
  assert.ok(vault.point.y > 8.4 && vault.point.y < 8.9)
})
