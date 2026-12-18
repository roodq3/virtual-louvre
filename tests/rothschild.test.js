import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  rothschild,
  rothschildZone,
  rothschildPhotos,
  rothschildCuts,
  rothschildOrigin,
} from '../src/rooms/rothschild/rothschild.js'
import { rothschildRoom } from '../src/rooms/rothschild/rothschildScene.js'
import { rothschildObject } from '../src/rooms/rothschild/rothschildObjects.js'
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
rothschildRoom(scene, cuts, tex)
const targets = rothschild.flatMap((w) => rothschildObject(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 816 || x > 845) || [b, d].some((z) => z < 152 || z > 159)) continue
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
const [X, Z] = rothschildOrigin
test('617. A single walk connects both doors and the two viewing windows with all works in the salon', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set(),
    queue = [[0, 0]],
    key = (i, j) => i * 1000 + j
  for (let i = 0; i < queue.length; i++) {
    const [a, b] = queue[i]
    if (valid.has(key(a, b)) || Math.abs(a) > 50 || Math.abs(b) > 26 || !pass(a * 0.1, b * 0.1)) continue
    valid.add(key(a, b))
    queue.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1])
  }
  for (const [x, z] of [
    [0.18, -2.23],
    [0, 2.2],
    [3.947, 0],
    [-3.79, 0],
    ...[...rothschild.map((w) => w.view), arrival(rothschildZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'stranded ' + [x, z])
  }
  for (const [x, z] of rothschildCuts) assert.ok(!pass(x, z))
  for (const [x, z] of [
    [4.3, 0],
    [-4.25, 0],
    [-2.2, 1.21],
    [2.2, 1.4],
    [2.2, -1.54],
  ])
    assert.ok(!pass(x, z))
})
test('617. The first surface under the reticle is the requested work in the salon', () => {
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
  for (const w of rothschild) {
    const [x, z, yaw, pitch] = w.view
    const zone = rothschildZone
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
    rothschild.map((w) => w.id),
  )
})
test('617. All 66 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/rothschild/rothschildNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/rothschild/rothschildViews.json'))
  const all = [...rothschild, ...Object.values(notes)]
  assert.equal(all.length, 66)
  assert.equal(rothschild.length, 51)
  assert.equal(new Set([...rothschild.map((w) => w.ark), ...Object.keys(notes)]).size, 66)
  assert.equal(all.length + Object.values(views).flat().length, 66)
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
    [...new Set(rothschildPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    rothschild.map((w) => w.id),
  )
  for (const [file, title, credit, url] of rothschildPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 12000)
  }
})

test('617. Current and historical displays remain distinct in the archive', async () => {
  const { searchEntries, prepare } = await import('../src/catalog/archive.js')
  const data = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const rows = searchEntries(data, '1_81', '', '', '', false, 'local')
  assert.equal(rows.length, 65)
  assert.equal(rows.filter((r) => r.selection).length, 50)
  assert.equal(
    rows.some((w) => w.ark === 'cl010104992'),
    false,
  )
  assert.equal(byId(2420).ark, 'cl010104992')
  for (const [base, ids] of [
    [2420, [2424, 2425, 2426]],
    [2427, [2431, 2432]],
    [2434, [2435, 2436]],
    [2437, [2438]],
    [2441, [2442]],
    [2444, [2445]],
    [2448, [2446]],
    [2449, [2447]],
    [2460, [2464, 2465, 2466]],
    [2461, [2467, 2468]],
  ]) {
    const table = byId(base)
    for (const id of ids) {
      const item = byId(id)
      assert.ok(Math.abs(table.foot + table.height - item.foot) < 0.0001, id + ' height')
      const s = item.x - table.x,
        t = item.z - table.z
      assert.ok(Math.abs(s * table.nz - t * table.nx) < table.fw / 2)
      assert.ok(Math.abs(s * table.nx + t * table.nz) < table.depth / 2)
    }
  }
})
test('617. Opaque returns mask distant objects outside the window', () => {
  const p = (s, t) => ({ x: X + s, z: Z + t, zone: rothschildZone })
  assert.ok(!nav.sight(p(3.22, -1.14), byId(2444)))
  assert.ok(!nav.sight(p(-3.31, -1.14), byId(2460)))
  assert.ok(nav.sight(p(3.65, 0), byId(2433)))
  assert.ok(nav.sight(p(-3.65, 0), byId(2456)))
})
