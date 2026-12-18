import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { louis614, louis614Zone, louis614Photos, louis614Cuts, louis614Origin } from '../src/rooms/louis614/louis614.js'
import { louis614Room } from '../src/rooms/louis614/louis614Scene.js'
import { louis614Object } from '../src/rooms/louis614/louis614Scene.js'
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
louis614Room(scene, cuts, tex)
const targets = louis614.flatMap((w) => louis614Object(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 793 || x > 802) || [b, d].some((z) => z < 143 || z > 167)) continue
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
const [X, Z] = louis614Origin
test('614. A single walk connects five openings and the portrait between two showcases', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[0, 53]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < -40 || i > 40 || j < 0 || j > 154 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [-2.48, 5],
    [2.4, 5],
    [-2.42, 9.3],
    [-2.5, 14.2],
    [2.36, 14.2],
    [0, 1.3],
    [-1.19, 3.98],
    [1.19, 3.98],
    ...[...louis614.map((w) => w.view), arrival(louis614Zone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }

  for (const [x, z] of louis614Cuts) assert.ok(!pass(x, z))
})
test('614. The first surface under the reticle is the requested work at the Dauphin portrait', () => {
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
  for (const w of louis614) {
    const [x, z, yaw, pitch] = w.view
    const zone = louis614Zone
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
    louis614.map((w) => w.id),
  )
})
test('614. All 189 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/louis614/louis614Notes.json')),
    views = JSON.parse(readFileSync('src/rooms/louis614/louis614Views.json'))
  const all = [...louis614, ...Object.values(notes)]
  assert.equal(all.length, 189)
  assert.equal(louis614.length, 1)
  assert.equal(new Set([...louis614.map((w) => w.ark), ...Object.keys(notes)]).size, 189)
  assert.equal(all.length + Object.values(views).flat().length, 189)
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
    [...new Set(louis614Photos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    louis614.map((w) => w.id),
  )
  for (const [file, title, credit, url] of louis614Photos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 12000)
  }
})

test('614. Keep disjoint display groups and respect individual vitrine assignments in the snapshot', async () => {
  const { searchEntries, prepare } = await import('../src/catalog/archive.js')
  const data = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const arks = new Set([louis614[0].ark, ...Object.keys(JSON.parse(readFileSync('src/rooms/louis614/louis614Notes.json')))])
  const rows = searchEntries(data, '1_80', '', '', '', false, 'local')
  assert.equal(rows.length, 189)
  const cases = new Set(),
    refs = new Set(rows.map((w) => w.ref))
  assert.equal(refs.size, 19)
  for (const ref of refs) {
    const group = searchEntries(data, '1_80', String(ref), '', '', false, 'local')
    assert.ok(group.length > 0)
    const cabinet = /Vitrine (\d+)/.exec(group[0].place.location)
    if (cabinet) cases.add(Number(cabinet[1]))
    else assert.equal(group.length, 5)
    for (const item of group) {
      assert.equal(item.ref, ref)
      assert.ok(arks.delete(item.ark), item.ark)
    }
  }
  assert.equal(arks.size, 0)
  assert.deepEqual(
    [...cases].sort((a, b) => a - b),
    [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
  )
  assert.ok(!rows.some((w) => w.ark === 'cl010114450'))
  assert.equal(louis614Photos[1][4].length, 0)
  assert.equal(louis614[0].fw, 1.86)
  assert.equal(louis614[0].fh, 2.335)
})
