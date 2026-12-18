import { readPublic } from '../scripts/studioViews.mjs'
import newViews from './manegeAdditions.json' with { type: 'json' }
import test from 'node:test'
import { calibrate } from '../src/core/calibration.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { center, hitsMars, mars, ports, radius } from '../src/rooms/mars/mars.js'
import { marsRoom, marsCanvas } from '../src/rooms/mars/marsScene.js'
import { exhibits } from '../src/catalog/gallery.js'
import { findRoom, zoneAt } from '../src/core/palace.js'
import { batch, colored } from '../src/core/scene.js'
import { navigation } from '../src/core/architecture.js'
import notes from '../src/rooms/denon/denonGroundNotes.json' with { type: 'json' }
import extra from '../src/rooms/denon/denonGroundViews.json' with { type: 'json' }

test('The three rotunda passages connect rooms 407, 347 and 409 without crossing the benches', () => {
  const file = PNG.sync.read(readFileSync('public/maps/0.png'))
  const mask = new Uint8Array(file.width * file.height)
  for (let i = 0; i < mask.length; i++) mask[i] = file.data[4 * i]
  calibrate(0, mask)
  const nav = navigation(0, mask, [])
  const [x, z] = center
  assert.equal(zoneAt(0, mask, x, z), findRoom(408, 0))
  for (const [p, sign, end, room] of [
    [0, 1, 17.5, 409],
    [2, -1, 10, 407],
    [6, 1, 11, 347],
  ]) {
    const point = (t) => (p === 0 ? [x + ports[p][0], z + t] : [x + sign * t, z + ports[p][0]])
    for (let i = 0; i <= end * 20; i++) assert.ok(nav.pass(...point(i / 20)), room + ' at ' + i / 20)
    assert.equal(zoneAt(0, mask, ...point(end))?.key, findRoom(room, 0)?.key)
  }
  for (const sign of [-1, 1]) {
    const a = 5 / Math.sqrt(2)
    assert.ok(hitsMars(x + sign * a, z + a))
    assert.ok(!nav.pass(x + sign * a, z + a))
  }
  assert.ok(!nav.pass(x, z - radius))
  assert.ok(nav.pass(mars.view[0], mars.view[1]))
})

test('The 6.35 by 4.35 m ceiling artwork is unobstructed from its viewing point', () => {
  assert.deepEqual([mars.width, mars.height, mars.inv], [6.35, 4.35, 'INV 20043'])
  const scene = new T.Scene()
  const texture = () => new T.Texture()
  marsRoom(scene, texture)
  const face = marsCanvas(scene, texture)
  batch(scene, [colored], 32)
  scene.updateMatrixWorld()
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250)
  const ray = new T.Raycaster()
  const [x, z, yaw, pitch] = mars.view
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  for (const [u, v] of [
    [0, 0],
    [0.39, 0],
    [-0.39, 0],
    [0, 0.47],
    [0, -0.47],
  ]) {
    ray.setFromCamera({ x: u, y: v }, camera)
    const visible = ray.intersectObject(scene)[0]
    assert.equal(visible?.object.userData.art, 1377)
    assert.ok(visible.object === face)
  }
})

test('All 239 ground floor Denon records open locally with bilingual readings and matching primary photographs', async () => {
  const { gunzipSync } = await import('node:zlib')
  const { caseTitle, caseNote } = await import('../src/catalog/caseNotes.js')
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { rows, places } = load('archive')
  const current = JSON.parse(readFileSync('src/catalog/roomImages.json'))
  const zones = new Set(['0_9', '0_117', '0_116', '0_118', '0_115', '0_29', '0_13', '0_11', '0_23', '0_114'])
  const group = rows.filter((w) => zones.has(places[w.ref].key))
  assert.equal(Object.keys(notes).length, 235)
  assert.equal(new Set(Object.values(notes).map((t) => t.description[0])).size, 235)
  assert.equal(group.length, 239)
  let local = 0,
    old = 0,
    small = 0
  const shards = new Map()
  for (const row of group) {
    const ark = row.ark
    const w = exhibits.find((a) => a.ark === ark)
    const title = w?.title ?? caseTitle(ark)
    const copy = w?.description ?? caseNote(row)
    for (const text of [title, copy]) {
      assert.ok(text && text.length === 2 && text.every((s) => s.trim()), ark)
      assert.doesNotMatch(
        text.join(' '),
        /待核|建模|估算位置|误差|开发|校准|坐标|±|calibration|developer notes/i,
      )
    }
    const shard = ark.slice(0, -3)
    if (!shards.has(shard)) shards.set(shard, load('catalog/' + shard))
    const photos = shards.get(shard)[ark].image
    old += photos.length
    if (!w) {
      assert.ok(
        notes[ark] && current[ark] && photos[0].copyright && photos[0].urlImage.endsWith(row.images[0][0]),
        ark,
      )
      if (Math.max(...current[ark]) < 1000) small++
    }
    const names = [w ? 'art/' + w.id : 'objects/' + ark]
    for (const image of caseViews[ark] || []) {
      assert.ok(extra[ark].find((v) => v.source === image.source && v.credit === image.credit))
      if (!image.file.endsWith('cl010065941-6'))
        assert.ok(
          photos.some((p) => p.urlImage === image.source && p.copyright === image.credit) ||
            newViews[ark]?.some((p) => p.source === image.source && p.credit === image.credit),
          ark + ' ' + image.file,
        )
      names.push('views/' + image.file)
    }
    for (const f of names) {
      const file = readPublic('/' + f + '.jpg')
      assert.ok(file.length > 1000 && file.readUInt16BE(0) === 0xffd8, ark)
      local++
    }
  }
  assert.deepEqual([old, local, small], [1454, 1486, 14])
})
