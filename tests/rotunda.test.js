import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { buildRotunda } from '../src/rooms/rotunda/rotundaScene.js'
import { exhibits, works } from '../src/catalog/gallery.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { findRoom } from '../src/core/palace.js'
import { pins, wallViews } from '../src/ui/guide.js'

test('Rotunda and Percier views hit the correct single mesh, including ceiling sectors and niches', () => {
  const scene = new T.Scene()
  const meshes = buildRotunda(scene, (path) => {
    assert.ok(statSync('public' + path).size > 1000)
    return new T.Texture()
  })
  const expected = exhibits.filter((w) => ['704', '706'].includes(w.zone?.n))
  assert.equal(expected.length, 19)
  assert.equal(meshes.size, expected.length)
  scene.updateMatrixWorld()
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 100)
  const ray = new T.Raycaster()
  const posX = new T.Vector2(0, 0)
  for (const w of expected) {
    const [x, z, yaw, pitch] = w.view
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera(posX, camera)
    const hits = ray.intersectObjects([...meshes.values()], false)
    assert.equal(hits[0]?.object.userData.art, w.id, w.title[1])
    const photographed = [...(pins[w.zone.id] || []), ...wallViews[w.zone.n].flatMap((v) => v[4])]
    assert.ok(photographed.some((v) => v[0] === w.id))
  }
})
test('47 Denon records include the complete museum photograph lists with per-image attribution', () => {
  const load = (key) => JSON.parse(gunzipSync(readFileSync('public/' + key + '.json.gz')))
  const { rows, places } = load('archive')
  const shards = new Map(),
    files = new Set()
  let total = 0,
    original = 0
  for (const [n, size, count] of [
    [701, 16, 14],
    [703, 4, 1],
    [704, 12, 12],
    [706, 10, 7],
    [707, 5, 5],
  ]) {
    const zone = findRoom(n)
    const records = rows.filter((w) => places[w.ref].key === zone.key)
    assert.equal(records.length, size)
    let placed = 0
    for (const r of records) {
      const w = works.find((w) => w.ark === r.ark)
      assert.equal(w?.zone, zone)
      if (w.wall) placed++
      const shard = r.ark.slice(0, -3)
      if (!shards.has(shard)) shards.set(shard, load('catalog/' + shard))
      const list = shards.get(shard)[r.ark].image
      const views = [w, ...(caseViews[r.ark] || [])]
      total += views.length
      for (const im of list) {
        const local = views.find((v) => v.source === im.urlImage)
        assert.equal(local?.credit, im.copyright, r.ark + ' ' + im.urlImage)
        files.add(im.urlImage)
        original++
      }
      for (const im of views) {
        const path = im === w ? 'art/' + w.id : 'views/' + im.file
        assert.ok(statSync('public/' + path + '.jpg').size > 1000)
        assert.ok(im.credit && im.source)
      }
    }
    assert.equal(placed, count)
  }
  assert.equal(files.size, 256)
  assert.equal(original, 256)
  assert.equal(total, 263)
})
test('The two centre aisles connect to rooms 705 and 707 without jumping over collisions', async () => {
  const { PNG } = await import('pngjs')
  const { navigation, rooms } = await import('../src/core/architecture.js')
  const { centres } = await import('../src/rooms/rotunda/rotunda.js')
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = new Uint8Array(img.width * img.height)
  for (let i = 0; i < raster.length; i++) raster[i] = img.data[i * 4]
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  const m = navigation(1, raster, cuts)
  for (let n of [704, 706]) {
    const [x, z, a] = centres[n]
    for (let i = -30; i <= 80; i++) {
      const px = x + i * 0.13 * Math.sin(a),
        pz = z + i * 0.13 * Math.cos(a)
      assert.ok(m.pass(px, pz), 'Blocked route ' + n + ' at ' + i)
      if (i === 80) assert.equal(m.at(px, pz).n, String(n + 1))
    }
  }
})
