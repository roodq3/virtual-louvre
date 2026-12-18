import test from 'node:test'
import { calibrate } from '../src/core/calibration.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { apollo, sides, world, local, mapPoint, physicalWalls } from '../src/rooms/apollo/apollo.js'
import { buildApollo } from '../src/rooms/apollo/apolloScene.js'
import { findRoom, clear, zoneAt, unit } from '../src/core/palace.js'
import { batch, colored } from '../src/core/scene.js'
test('Both ends of gallery 705 fit the guide plan while its walkable length is 60 m', () => {
  const file = PNG.sync.read(readFileSync('public/maps/1.png'))
  const mask = new Uint8Array(file.width * file.height)
  for (let i = 0; i < mask.length; i++) mask[i] = file.data[4 * i]
  calibrate(1, mask)
  const room = findRoom(705)
  assert.ok(physicalWalls(1).some((r) => r.includes(world(4.5, 60)[1] / unit)))
  for (let j = -10; j <= 596; j++) {
    const [x, z] = world(0, j / 10)
    assert.ok(clear(mask, x, z), 'Obstacle at ' + j / 10)
    if (j >= 0) {
      assert.equal(zoneAt(1, mask, x, z), room)
      const [u, v] = mapPoint(x, z)
      assert.ok(u > 674 && u < 691 && v > 353 && v < 434)
    }
  }
  assert.equal(zoneAt(1, mask, ...world(0, 59.92)), room)
  assert.ok(!clear(mask, ...world(0, 60.15)))
  for (const x of [-4.51, 4.51]) assert.ok(!clear(mask, ...world(x, 30)))
  for (const w of apollo) {
    const [a, b] = local(w.x, w.z)
    assert.ok(Math.abs(a) < 4.5 && b > 0 && b < 60)
    assert.equal(zoneAt(1, mask, ...w.view), room)
  }
})
test('The four portrait sequences, the monarchs and the 11 ceiling compartments stay distinct', () => {
  assert.equal(apollo.length, 40)
  assert.equal(apollo.filter((w) => w.ceiling).length, 11)
  assert.deepEqual(
    apollo.filter((w) => !w.ceiling && !w.gate && w.width > 2).map((w) => w.inv),
    ['SN 687', 'SN 694', 'SN 702', 'SN 698'],
  )
  assert.equal(new Set(Object.values(sides).flat()).size, 28)
  for (const wall of Object.values(sides)) {
    for (const [j, id] of wall.entries()) {
      const w = apollo[id]
      assert.ok(w.uv.length === 8 && w.uv.every((v) => v >= 0 && v <= 100))
      if (!j) continue
      const previous = apollo[wall[j - 1]]
      const dim = wall.length === 2 ? 0 : 1
      assert.ok(local(w.x, w.z)[dim] - local(previous.x, previous.z)[dim] > (previous.fw + w.fw) / 2)
    }
  }
})
test('At every viewing point the actual first surface under the crosshair is the intended work', () => {
  const scene = new T.Scene()
  const image = new T.Texture()
  const targets = buildApollo(scene, () => image)
  batch(scene, [colored], 32)
  scene.updateMatrixWorld()
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250)
  const ray = new T.Raycaster()
  for (const w of apollo) {
    const [x, z, yaw, pitch] = w.view
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const visible = ray.intersectObject(scene)[0]
    assert.equal(
      visible?.object.userData.art,
      w.id,
      'Occluded work ' + w.id + ' at ' + JSON.stringify(visible?.point),
    )
    assert.ok(visible.object === targets.get(w.id))
  }
})

test('The SN 358 leaves block side steps while the north portal remains open', async () => {
  const { navigation } = await import('../src/core/architecture.js')
  const { visible, inReach } = await import('../src/core/walk.js')
  const file = PNG.sync.read(readFileSync('public/maps/1.png'))
  const mask = new Uint8Array(file.width * file.height)
  for (let i = 0; i < mask.length; i++) mask[i] = file.data[4 * i]
  const nav = navigation(1, mask, [])
  const gate = apollo.find((w) => w.gate)
  assert.deepEqual([gate.inv, gate.width, gate.height], ['SN 358', 2.54, 4.82])
  for (let j = -15; j <= 49; j++) {
    const [x, z] = world(0, j / 10)
    assert.ok(nav.pass(x, z))
    const observer = { x, z, floor: 1, sight: (w) => nav.sight({ x, z }, w) }
    assert.ok(visible(observer, gate) && inReach(observer, gate))
  }
  for (const sign of [-1, 1]) {
    for (const z of [0.2, 0.6, 1.15]) assert.ok(!nav.pass(...world(sign * 0.97, z)))
    assert.ok(nav.pass(...world(sign * 0.97, 1.52)))
  }
})

test('All 376 Apollo records open locally with bilingual readings and matching primary photographs', async () => {
  const { gunzipSync } = await import('node:zlib')
  const { caseTitle, caseNote } = await import('../src/catalog/caseNotes.js')
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const load = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
  const { rows, places } = load('archive')
  const current = JSON.parse(readFileSync('src/catalog/roomImages.json'))
  const group = rows.filter((w) => places[w.ref].key === findRoom(705).key)
  assert.equal(group.length, 376)
  let local = 0,
    old = 0,
    small = 0
  const shards = new Map()
  for (const row of group) {
    const ark = row.ark
    const w = apollo.find((a) => a.ark === ark)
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
      assert.ok(current[ark] && photos[0].copyright && photos[0].urlImage.endsWith(row.images[0][0]), ark)
      if (Math.max(...current[ark]) < 1000) small++
    }
    const names = [w ? 'art/' + w.id : 'objects/' + ark]
    for (const image of caseViews[ark] || []) {
      assert.ok(photos.some((p) => p.urlImage === image.source && p.copyright === image.credit))
      names.push('views/' + image.file)
    }
    for (const f of names) {
      const file = readFileSync('public/' + f + '.jpg')
      assert.ok(file.length > 1000 && file.readUInt16BE(0) === 0xffd8, ark)
      local++
    }
  }
  assert.deepEqual([old, local, small], [1291, 377, 20])
})
