import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { abondant, abondantZone, abondantPhotos, abondantCuts, abondantOrigin } from '../src/rooms/abondant/abondant.js'
import { abondantRoom } from '../src/rooms/abondant/abondantScene.js'
import { abondantObject } from '../src/rooms/abondant/abondantObjects.js'
import { physicalWalls } from '../src/rooms/apollo/apollo.js'
import { unit } from '../src/core/palace.js'
import { navigation } from '../src/core/architecture.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  tex = () => new T.Texture(),
  cuts = []
abondantRoom(scene, cuts, tex)
const targets = abondant.flatMap((w) => abondantObject(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 800 || x > 820) || [b, d].some((z) => z < 143 || z > 156)) continue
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
const [X, Z] = abondantOrigin
test('615. A single walk connects both doors with all works in the salon', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 65]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -52 || i > 70 || j < 0 || j > 79 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-4.6, 4.6],
    [6.4, 5],
    [4.74, 6.41],
    ...[...abondant.map((w) => w.view), arrival(abondantZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of abondantCuts) assert.ok(!pass(x, z))
})
test('615. The first surface under the reticle is the requested work in the salon', () => {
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
  for (const w of abondant) {
    const [x, z, yaw, pitch] = w.view
    const zone = abondantZone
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
    abondant.map((w) => w.id),
  )
})
test('615. All 32 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/abondant/abondantNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/abondant/abondantViews.json'))
  const all = [...abondant, ...Object.values(notes)]
  assert.equal(all.length, 32)
  assert.equal(abondant.length, 26)
  assert.equal(new Set([...abondant.map((w) => w.ark), ...Object.keys(notes)]).size, 32)
  assert.equal(all.length + Object.values(views).flat().length, 39)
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
    [...new Set(abondantPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    abondant.map((w) => w.id),
  )
  for (const [file, title, credit, url] of abondantPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 12000)
  }
})

test('615. All 32 local records are distinct. Clock, ewers and girandoles rest on their own supports', async () => {
  const { searchEntries, prepare } = await import('../src/catalog/archive.js')
  const data = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const arks = new Set([
    ...abondant.map((w) => w.ark),
    ...Object.keys(JSON.parse(readFileSync('src/rooms/abondant/abondantNotes.json'))),
  ])
  const rows = searchEntries(data, '1_79', '', '', '', false, 'local')
  assert.equal(rows.length, 32)
  for (const row of rows) assert.ok(arks.has(row.ark))
  for (const [base, id] of [
    [2353, 2355],
    [2353, 2356],
    [2353, 2357],
    [2362, 2364],
    [2363, 2365],
  ]) {
    const support = byId(base),
      w = byId(id)
    assert.equal(support.foot + support.height, w.foot)
    assert.ok(Math.abs(w.x - support.x) < (support.angle ? support.depth : support.width) / 2)
    assert.ok(Math.abs(w.z - support.z) < (support.angle ? support.width : support.depth) / 2)
  }
})

test('615. Both doorways remain visible. Hidden rooms keep their original picking layers.', async () => {
  const { salonVisible, salonPortals } = await import('../src/rooms/abondant/abondantPortals.js')
  const point = (x, z, u, v) => salonVisible(x, z, u, u, v, v)
  assert.ok(point(0, 4.61, -6.5, 4.61))
  assert.ok(point(0, 4.61, -19, 4.61))
  assert.ok(!point(-0.88, 6.621, -16, 5))
  assert.ok(!point(0, 2.45, -7.72, 0.55))
  assert.ok(point(0, 6.4, 9, 6.4))
  assert.ok(!point(0, 6.4, 9, 3.2))
  const filter = salonPortals(scene)
  const cam = new T.PerspectiveCamera()
  for (const w of abondant) {
    const [x, z] = w.view
    cam.position.set(x, 1.65, z)
    filter(cam, '615')
    assert.equal(cam.layers.mask, 2)
    for (const t of targets) {
      assert.ok(t.layers.isEnabled(0))
      assert.ok(t.layers.test(cam.layers), 'hidden ' + t.userData.art + ' from ' + w.id)
    }
  }
  filter(cam, '614')
  assert.equal(cam.layers.mask, 1)
  cam.position.set(X + 4.55, 1.65, Z + 6.3)
  filter(cam, '615')
  assert.equal(cam.layers.mask, 1)
})

test('615. The matching mirrors stand in front of both sections of the west wall', () => {
  for (const z of [1.784, 6.716]) {
    const ray = new T.Raycaster(new T.Vector3(X, 2.36, Z + z), new T.Vector3(-1, 0, 0))
    const hit = ray.intersectObject(scene).find((t) => !t.object.material.transparent)
    assert.equal(hit.object.material.defines?.PASS, 3, 'covered mirror at ' + z)
  }
})
