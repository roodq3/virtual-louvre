import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { piranesi, piranesiZone, piranesiPhotos, piranesiCuts, piranesiOrigin } from '../src/rooms/piranesi/piranesi.js'
import { piranesiRoom } from '../src/rooms/piranesi/piranesiScene.js'
import { piranesiObject } from '../src/rooms/piranesi/piranesiObjects.js'
import { physicalWalls } from '../src/rooms/apollo/apollo.js'
import { unit } from '../src/core/palace.js'
import { navigation } from '../src/core/architecture.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { placement } from '../scripts/evidence.mjs'

test('Room 616 exports a location for every work in both languages', () => {
  for (const index of [0, 1]) {
    const labels = new Map()
    for (const work of piranesi) {
      const label = placement(work, (...pair) => pair[index])
      assert.ok(label, work.ark)
      if (labels.has(work.wall)) assert.equal(labels.get(work.wall), label)
      labels.set(work.wall, label)
    }
    assert.equal(new Set(labels.values()).size, 5)
  }
})
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  tex = () => new T.Texture(),
  cuts = []
piranesiRoom(scene, cuts, tex)
const targets = piranesi.flatMap((w) => piranesiObject(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 816 || x > 845) || [b, d].some((z) => z < 138 || z > 154)) continue
    const wall = new T.Mesh(
      new T.PlaneGeometry(unit * Math.hypot(a - c, b - d), 5),
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    )
    wall.rotation.y = Math.atan2(b - d, c - a)
    wall.position.set((unit * (a + c)) / 2, 2.5, (unit * (b + d)) / 2)
    scene.add(wall)
    count++
  }
}
assert.ok(count >= 3)
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = piranesiOrigin
test('616. A single walk connects all three doors with all works in the salon', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 65]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -93 || i > 99 || j < 0 || j > 94 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-7.51, 4.1],
    [-7.91, 6.34],
    [7.71, 6.73],
    [0.13, 8.49],
    ...[...piranesi.map((w) => w.view), arrival(piranesiZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of piranesiCuts) assert.ok(!pass(x, z))
})
test('616. The first surface under the reticle is the requested work in the salon', () => {
  const faults = []
  scene.traverse((o) => {
    if (o.isMesh) {
      assert.equal(typeof o.material.onBeforeRender, 'function')
      assert.ok(o.matrixWorld.elements.every(Number.isFinite), 'Invalid transform on ' + o.userData.art)
      assert.ok(
        o.geometry.attributes.position.array.every(Number.isFinite),
        'Invalid vertices on ' + o.userData.art,
      )
    }
  })
  for (const w of piranesi) {
    const [x, z, yaw, pitch] = w.view
    const zone = piranesiZone
    assert.equal(nav.at(x, z), zone, w.id + ' room')
    assert.ok(nav.pass(x, z), w.id + ' eye')

    assert.equal(byId(w.id), w)
    const p = {
      x,
      z,
      floor: 1,
      zone,
      sight: (t) => nav.sight({ x, z, zone }, t),
    }
    assert.ok(visible(p, w) && inReach(p, w), w.id + ' sight')
    const camera = new T.PerspectiveCamera(58, 1.67, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const first = ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)
    if (first?.object.userData.art !== w.id)
      faults.push([
        w.id,
        first?.object.userData.art,
        first?.point
          .clone()
          .sub(new T.Vector3(X, 0, Z))
          .toArray(),
      ])
  }
  assert.deepEqual(faults, [])
  assert.deepEqual(
    [...new Set(targets.map((o) => o.userData.art))],
    piranesi.map((w) => w.id),
  )
})
test('616. All 164 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/piranesi/piranesiNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/piranesi/piranesiViews.json'))
  const all = [...piranesi, ...Object.values(notes)]
  assert.equal(all.length, 164)
  assert.equal(piranesi.length, 43)
  assert.equal(new Set([...piranesi.map((w) => w.ark), ...Object.keys(notes)]).size, 164)
  assert.equal(all.length + Object.values(views).flat().length, 164)
  for (const w of all)
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length >= 35 && (i ? /[a-z]/ : /[一-龥]/).test(desc), w.title.join())
  const covers = JSON.parse(readFileSync('src/catalog/roomImages.json'))
  assert.deepEqual(
    Object.keys(notes)
      .filter((n) => !covers[n])
      .sort(),
    [],
  )
  for (const n of Object.keys(notes))
    if (covers[n]) assert.ok(readFileSync('public/objects/' + n + '.jpg').length > 1000)
  assert.deepEqual(
    [...new Set(piranesiPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    piranesi.map((w) => w.id),
  )
  for (const [file, title, credit, url] of piranesiPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 12000)
  }
})

test('616. All 164 local records are distinct. Bowls, vases and Apollo rest on their own supports', async () => {
  const { searchEntries, prepare } = await import('../src/catalog/archive.js')
  const data = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const arks = new Set([
    ...piranesi.map((w) => w.ark),
    ...Object.keys(JSON.parse(readFileSync('src/rooms/piranesi/piranesiNotes.json'))),
  ])
  const rows = searchEntries(data, '1_82', '', '', '', false, 'local')
  assert.equal(rows.length, 164)
  for (const row of rows) assert.ok(arks.has(row.ark))
  const minerva = byId(2379)
  assert.ok(Math.abs(minerva.foot - minerva.mountHeight - 1.403 - 0.024) < 1e-6)
  assert.ok(Math.abs(minerva.height + minerva.mountHeight - 1.445) < 1e-6)
  for (const [base, id] of [
    [2380, 2382],
    [2380, 2383],
    [2380, 2385],
    [2385, 2384],
    [2411, 2418],
    [2411, 2419],
    [2412, 2415],
    [2412, 2416],
    [2412, 2417],
  ]) {
    const support = byId(base),
      w = byId(id)
    assert.ok(Math.abs(support.foot + support.height - w.foot) < 1e-6)
    assert.ok(
      Math.abs(w.x - support.x) < (support.angle ? support.depth || support.width : support.width) / 2,
    )
    assert.ok(
      Math.abs(w.z - support.z) < (support.angle ? support.width : support.depth || support.width) / 2,
    )
  }
})

test('616. All three doorways remain visible. Hidden rooms keep their picking layers.', async () => {
  const { piranesiVisible, salonPortals } = await import('../src/rooms/abondant/abondantPortals.js')
  const point = (x, z) => piranesiVisible(0, 4.1, x, x, z, z)
  assert.ok(point(-9, 4.1) && point(8, 6.95) && point(0.13, 12))
  assert.ok(!point(8, 2) && !point(-8, 7) && !point(5, 9))
  const filter = salonPortals(scene)
  const cam = new T.PerspectiveCamera()
  for (const w of piranesi) {
    const [x, z] = w.view
    cam.position.set(x, 1.65, z)
    filter(cam, '616')
    assert.equal(cam.layers.mask, 2)
    for (const t of targets) {
      assert.ok(t.layers.isEnabled(0))
      assert.ok(t.layers.test(cam.layers), 'hidden ' + t.userData.art + ' from ' + w.id)
    }
  }
  filter(cam, '614')
  assert.equal(cam.layers.mask, 1)
  cam.position.set(X + 7.55, 1.65, Z + 6.3)
  filter(cam, '616')
  assert.equal(cam.layers.mask, 1)
})
