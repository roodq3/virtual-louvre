import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import * as T from 'three'
import { denonGallery } from '../src/rooms/denon/denon.js'
import { walnutPanel } from '../src/rooms/earlyFrench/earlyFrench.js'
import { rooms, navigation } from '../src/core/architecture.js'
import { exhibits, byId } from '../src/catalog/gallery.js'
import { visible, inReach } from '../src/core/walk.js'
import { unit } from '../src/core/palace.js'
const texture = () => new T.Texture()
function rayAt(scene, [x, z, yaw, pitch]) {
  const camera = new T.PerspectiveCamera(55, 1.6, 0.08, 80)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  scene.updateMatrixWorld()
  const ray = new T.Raycaster()
  ray.setFromCamera({ x: 0, y: 0 }, camera)
  return ray.intersectObject(scene).find((h) => !h.object.material.transparent)
}
function map(floor) {
  const file = PNG.sync.read(readFileSync('public/maps/' + floor + '.png'))
  const labels = new Uint8Array(file.width * file.height)
  for (let i = 0; i < labels.length; i++) labels[i] = file.data[i * 4]
  const cuts = [],
    scene = new T.Scene()
  rooms(scene, floor, cuts)
  return { scene, ...navigation(floor, labels, cuts) }
}
test('The four Denon coves face their viewing points, with five clear thresholds', () => {
  const { scene, pass } = map(1)
  const art = denonGallery(scene, texture)
  assert.equal(art.size, 4)
  for (const [id, panel] of art) {
    const w = byId(id)
    assert.ok(w.denonVault && pass(...w.view))
    assert.equal(rayAt(scene, w.view)?.object === panel, true, w.title[1])
  }
  for (const [x, z] of [
    [533.1, 363.3],
    [519.6, 350.5],
    [546.5, 350.5],
    [519.6, 359.1],
    [546.5, 359.1],
  ]) {
    assert.ok(pass(x * unit, z * unit), 'Door ' + x + ', ' + z)
  }
  assert.ok(!byId(558).wall)
})
test('Both sides of both walnut panels are reachable, readable and face the right way', () => {
  const { scene, pass, sight, at } = map(2)
  const panels = exhibits.filter((w) => w.reverse && w.zone?.level === 2)
  assert.equal(panels.length, 2)
  for (const w of panels) walnutPanel(scene, w, texture)
  for (const w of panels) {
    assert.ok(!pass(w.x, w.z))
    assert.equal(w.reverse.pixels[0], 1500)
    assert.ok(w.source !== w.reverse.source)
    assert.ok(readFileSync('public/art/' + w.id + 'r.jpg').length > 50000)
    for (const back of [false, true]) {
      const [x, z, yaw, pitch] = w.view
      const position = [back ? 2 * w.x - x : x, z, back ? -yaw : yaw, pitch]
      const p = { x: position[0], z, floor: 2 }
      assert.ok(pass(...position) && sight(p, w) && visible(p, w) && inReach(p, w))
      assert.equal(at(p.x, z).id, w.zone.id)
      const target = rayAt(scene, position)
      assert.equal(target.object.userData.art, w.id)
      assert.equal(target.object.userData.verso, back)
    }
  }
})
test('The two faces of AO 50 are approachable from opposite sides of the 236 partition', async () => {
  const { girsuStele } = await import('../src/rooms/girsu/girsuScene.js')
  const { scene, pass, sight, at } = map(0),
    w = byId(660)
  girsuStele(scene, w, texture)
  assert.ok(!pass(w.x, w.z))
  assert.deepEqual([w.height, w.width, w.depth], [1.8, 1.3, 0.11])
  for (const back of [false, true]) {
    const [x, z, yaw, pitch] = w.view,
      pos = [back ? 2 * w.x - x : x, z, back ? -yaw : yaw, pitch]
    const p = { x: pos[0], z, floor: 0, sight: (t) => sight(p, t) }
    assert.ok(pass(...pos) && visible(p, w) && inReach(p, w))
    assert.equal(at(pos[0], z), w.zone)
    const hit = rayAt(scene, pos)
    assert.equal(hit?.object.userData.art, 660)
    assert.equal(hit?.object.userData.verso, back)
  }
})

test('Both temple bulls, steles, stacked Nineveh reliefs and threshold are individually reachable', async () => {
  const { assyria } = await import('../src/rooms/assyria/assyria.js')
  const { assyriaObject } = await import('../src/rooms/assyria/assyriaScene.js')
  const { buildCases } = await import('../src/shared/caseScene.js')
  const { panels, pick } = await import('../src/shared/cabinets.js')
  const { scene, pass, at, sight } = map(0)
  buildCases(scene, texture)
  const failures = []
  for (const w of assyria) assyriaObject(scene, w, texture)
  for (const w of assyria) {
    const [x, z] = w.view
    const visitor = { x, z, floor: 0, sight: (t) => sight({ x, z }, t) }
    if (!pass(x, z) || at(x, z) !== w.zone || !visible(visitor, w) || !inReach(visitor, w))
      failures.push('approach ' + w.id)
    const hit = rayAt(scene, w.view)?.object.userData
    if (hit?.art !== w.id) failures.push(w.id + ' -> ' + (hit?.art || hit?.cabinet?.id || 'wall'))
  }
  for (const c of panels.filter((c) => c.zone.n === '230')) {
    for (const t of [c, ...c.items]) {
      const hit = rayAt(scene, t.view)
      if (hit?.object.userData.cabinet !== c || pick(c, hit.uv, hit.object) !== t)
        failures.push(t.id + ' -> ' + hit?.object.userData.art)
    }
  }
  assert.deepEqual(failures, [])
  for (let x = 677; x < 689; x += 0.17) assert.ok(pass(x * unit, 103.55 * unit), String(x))
})

test('Khorsabad sculptures and all 39 case details can be selected from unobstructed positions', async () => {
  const court = exhibits.filter((w) => w.court)
  const { courtObject } = await import('../src/rooms/khorsabad/khorsabadScene.js')
  const { buildCases } = await import('../src/shared/caseScene.js')
  const { panels, pick } = await import('../src/shared/cabinets.js')
  const { scene, pass, at, sight } = map(0)
  buildCases(scene, texture)
  const failures = []
  for (const w of court) courtObject(scene, w, texture)
  for (const w of court) {
    const [x, z] = w.view
    const visitor = { x, z, floor: 0, sight: (t) => sight({ x, z }, t) }
    if (!pass(x, z) || at(x, z) !== w.zone || !visible(visitor, w) || !inReach(visitor, w))
      failures.push('approach ' + w.id)
    const hit = rayAt(scene, w.view)?.object.userData
    if (hit?.art !== w.id) failures.push(w.id + ' -> ' + (hit?.art || hit?.cabinet?.id || 'wall'))
  }
  for (const c of panels.filter((c) => c.zone.n === '229')) {
    for (const t of [c, ...c.items]) {
      const hit = rayAt(scene, t.view)
      if (hit?.object.userData.cabinet !== c || pick(c, hit.uv, hit.object) !== t)
        failures.push(t.id + ' -> ' + hit?.object.userData.art)
    }
  }
  assert.deepEqual(failures, [])
  for (let x = 652; x < 670; x += 0.11) assert.ok(pass(x * unit, 112.94 * unit), String(x))
  for (let z = 102; z < 136; z += 0.15) assert.ok(pass(651 * unit, z * unit), String(z))
})

test('Lagash and Akkad sculpture and all 87 case details can be selected from unobstructed positions', async () => {
  const gallery = exhibits.filter((w) => w.akkad)
  const { akkadObject } = await import('../src/rooms/akkad/akkadScene.js')
  const { buildCases } = await import('../src/shared/caseScene.js')
  const { panels, pick } = await import('../src/shared/cabinets.js')
  const { scene, pass, at, sight } = map(0)
  buildCases(scene, texture)
  const failures = []
  for (const w of gallery) akkadObject(scene, w, texture)
  for (const w of gallery) {
    const [x, z] = w.view
    const visitor = { x, z, floor: 0, sight: (t) => sight({ x, z }, t) }
    if (!pass(x, z) || at(x, z) !== w.zone || !visible(visitor, w) || !inReach(visitor, w))
      failures.push('approach ' + w.id)
    const hit = rayAt(scene, w.view)?.object.userData
    if (hit?.art !== w.id) failures.push(w.id + ' -> ' + (hit?.art || hit?.cabinet?.id || 'wall'))
  }
  for (const c of panels.filter((c) => c.zone.n === '228')) {
    for (const t of [c, ...c.items]) {
      const hit = rayAt(scene, t.view)
      if (hit?.object.userData.cabinet !== c || pick(c, hit.uv, hit.object) !== t)
        failures.push(t.id + ' -> ' + hit?.object.userData.art)
    }
  }
  assert.deepEqual(failures, [])
  for (let z = 102; z < 136; z += 0.1) assert.ok(pass(640.88 * unit, z * unit), 'east aisle ' + z)
})

test('All five installations in the Hammurabi gallery and all 79 case details can be selected from unobstructed positions', async () => {
  const gallery = exhibits.filter((w) => w.babylon)
  const { babylonObject } = await import('../src/rooms/babylon/babylonScene.js')
  const { buildCases } = await import('../src/shared/caseScene.js')
  const { panels, pick } = await import('../src/shared/cabinets.js')
  const { scene, pass, at, sight } = map(0)
  buildCases(scene, texture)
  assert.equal(gallery.length, 5)
  const failures = []
  for (const w of gallery) babylonObject(scene, w, texture)
  for (const w of gallery) {
    const [x, z] = w.view
    const visitor = { x, z, floor: 0, sight: (t) => sight({ x, z }, t) }
    if (!pass(x, z) || at(x, z) !== w.zone || !visible(visitor, w) || !inReach(visitor, w))
      failures.push('approach ' + w.id)
    const hit = rayAt(scene, w.view)?.object.userData
    if (hit?.art !== w.id) failures.push(w.id + ' -> ' + (hit?.art || hit?.cabinet?.id || 'wall'))
  }
  for (const c of panels.filter((c) => c.zone === gallery[0].zone)) {
    for (const t of [c, ...c.items]) {
      const hit = rayAt(scene, t.view)
      if (hit?.object.userData.cabinet !== c || pick(c, hit.uv, hit.object) !== t)
        failures.push(t.id + ' -> ' + hit?.object.userData.art)
    }
  }
  assert.deepEqual(failures, [])
})
