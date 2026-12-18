import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { buildCarre } from '../src/rooms/carre/carreScene.js'
import { exhibits, works } from '../src/catalog/gallery.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { findRoom } from '../src/core/palace.js'
import { carrePoint, hiddenByScreen } from '../src/rooms/carre/carre.js'
import { inReach, visible } from '../src/core/walk.js'
import { pins, wallViews } from '../src/ui/guide.js'

test('The Salon Carré views select the intended work, including the two rows and the screen', () => {
  const scene = new T.Scene()
  const meshes = buildCarre(
    scene,
    (path) => {
      assert.ok(statSync('public' + path).size > 1000)
      return new T.Texture()
    },
    new T.MeshBasicMaterial(),
  )
  const expected = exhibits.filter((w) => w.carre)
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
    const pose = { x, z, floor: 1, zone: w.zone }
    assert.ok(visible(pose, w) && inReach(pose, w) && !hiddenByScreen(pose, w), w.ark)
    if ([475, 494].includes(w.id)) {
      const other = expected.find((v) => v.id === 969 - w.id)
      assert.ok(hiddenByScreen(pose, other))
      assert.ok(!visible(pose, other))
    }
    const photographed = [...(pins[w.zone.id] || []), ...wallViews[w.zone.n].flatMap((v) => v[4])]
    assert.ok(photographed.some((v) => v[0] === w.id))
  }
})

test('All 26 works have local views, including the two updated museum locations', () => {
  const load = (key) => JSON.parse(gunzipSync(readFileSync('public/' + key + '.json.gz')))
  const { rows, places } = load('archive')
  const zone = findRoom(708)
  const group = works.filter((w) => w.zone === zone)
  assert.equal(group.length, 26)
  const updated = new Set(['cl010064459', 'cl010064463'])
  const old = rows.filter((w) => places[w.ref].key === zone.key)
  assert.equal(old.length, 24)
  assert.deepEqual(new Set(group.map((w) => w.ark)), new Set([...old.map((w) => w.ark), ...updated]))
  const files = new Set(),
    shards = new Map()
  let original = 0
  for (const w of group) {
    const part = w.ark.slice(0, -3)
    if (!shards.has(part)) shards.set(part, load('catalog/' + part))
    const views = [w, ...(caseViews[w.ark] || [])]
    for (const v of views) {
      assert.ok(v.credit && v.source)
      assert.ok(statSync('public/' + (v === w ? 'art/' + w.id : 'views/' + v.file) + '.jpg').size > 1000)
      files.add(v.source)
    }
    for (const v of shards.get(part)[w.ark].image) {
      assert.equal(views.find((im) => im.source === v.urlImage)?.credit, v.copyright, w.ark)
      if (!updated.has(w.ark)) original++
    }
  }
  assert.equal(original, 188)
  assert.equal(files.size, 246)
})
test('The two centre aisles connect to rooms 710 and 707 without jumping over collisions', async () => {
  const { PNG } = await import('pngjs')
  const { navigation, rooms } = await import('../src/core/architecture.js')
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = new Uint8Array(img.width * img.height)
  for (let i = 0; i < raster.length; i++) raster[i] = img.data[i * 4]
  const cuts = []
  rooms(new T.Scene(), 1, cuts)
  const m = navigation(1, raster, cuts)

  for (const w of exhibits.filter((w) => w.carre)) assert.ok(m.pass(...w.view), w.ark)
  for (let i = -110; i <= 63; i++) assert.ok(m.pass(...carrePoint(i * 0.1, 2.026)))
  for (let i = -90; i <= 60; i++) assert.ok(m.pass(...carrePoint(6.35, i * 0.1)))
  assert.equal(m.at(...carrePoint(-11, 2.026)).n, '710')
  assert.equal(m.at(...carrePoint(6.35, -9)).n, '707')
  assert.ok(!m.pass(...carrePoint(0, -2)))
})
