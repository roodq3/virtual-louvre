import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { breteuil, breteuilZone, breteuilPhotos, breteuilCuts, breteuilOrigin } from '../src/rooms/breteuil/breteuil.js'
import { breteuilRoom } from '../src/rooms/breteuil/breteuilScene.js'
import { breteuilObject } from '../src/rooms/breteuil/breteuilObjects.js'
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
breteuilRoom(scene, cuts, tex)
const targets = breteuil.flatMap((w) => breteuilObject(scene, w, tex))
// Include the opaque plaster that makeWalls draws, even where the room
// raster and the detailed plan differ by only a few centimetres.
let count = 0
for (const path of physicalWalls(1)) {
  for (let i = 0; i < path.length; i += 2) {
    const a = path[i],
      b = path[i + 1],
      c = path[(i + 2) % path.length],
      d = path[(i + 3) % path.length]
    if ([a, c].some((x) => x < 816 || x > 845) || [b, d].some((z) => z < 157 || z > 171)) continue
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
const [X, Z] = breteuilOrigin
test('618. A single walk connects three doors with all works in the rotunda', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set(),
    queue = [[0, 0]],
    key = (i, j) => i * 1000 + j
  for (let i = 0; i < queue.length; i++) {
    const [a, b] = queue[i]
    if (valid.has(key(a, b)) || Math.abs(a) > 50 || Math.abs(b) > 48 || !pass(a * 0.1, b * 0.1)) continue
    valid.add(key(a, b))
    queue.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1])
  }
  for (const [x, z] of [
    [0, -4.47],
    [-3.85, 0],
    [3.98, 0],
    ...[...breteuil.map((w) => w.view), arrival(breteuilZone, nav)].map(([x, z]) => [x - X, z - Z]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'stranded ' + [x, z])
  }
  for (const [x, z] of breteuilCuts) assert.ok(!pass(x, z))
  for (const [x, z] of [
    [0, 2.68],
    [2.31, 1.2],
    [2.31, 2.24],
    [-2.1, -2.32],
    [0.84, -3.51],
    [2.88, 0.707],
    [-2.88, 0.707],
  ])
    assert.ok(!pass(x, z))
})
test('618. The first surface under the reticle is the requested work in the rotunda', () => {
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
  for (const w of breteuil) {
    const [x, z, yaw, pitch] = w.view
    const zone = breteuilZone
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
    breteuil.map((w) => w.id),
  )
})
test('618. All 10 accessions have two introductions and local images. Only located pieces have room pins', () => {
  const notes = JSON.parse(readFileSync('src/rooms/breteuil/breteuilNotes.json')),
    views = JSON.parse(readFileSync('src/rooms/breteuil/breteuilViews.json'))
  const all = [...breteuil, ...Object.values(notes)]
  assert.equal(all.length, 10)
  assert.equal(breteuil.length, 5)
  assert.equal(new Set([...breteuil.map((w) => w.ark), ...Object.keys(notes)]).size, 10)
  assert.equal(all.length + Object.values(views).flat().length, 25)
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
    [...new Set(breteuilPhotos.flatMap((v) => v[4].map((p) => p[0])))].sort(),
    breteuil.map((w) => w.id),
  )
  for (const [file, title, credit, url] of breteuilPhotos) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 12000)
  }
})

test('618. The four mirrors reflect the rotunda without recursion or phantom targets', () => {
  const glass = []
  scene.traverse((o) => {
    if (o.isReflector) glass.push(o)
  })
  assert.equal(glass.length, 4)
  for (const m of glass) {
    for (const s of glass) assert.ok(!s.layers.test(m.camera.layers))
    for (const o of targets) assert.ok(o.layers.test(m.camera.layers))
    assert.equal(m.userData.art, undefined)
  }
})
test('618. The snapshot excludes OA 5242. Its group image must stay distinct from all three individual portraits', async () => {
  const { searchEntries, prepare } = await import('../src/catalog/archive.js')
  const data = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const list = searchEntries(data, '1_85', '', '', '')
  assert.equal(list.length, 9)
  assert.equal(list.filter((r) => r.selection).length, 4)
  const extra = byId(2472)
  assert.equal(extra.inv, 'OA 5242')
  assert.match(extra.credit, /ensemble/)
  assert.ok(list.every((w) => w.ark !== extra.ark))
  assert.equal(new Set(breteuil.map((w) => w.source)).size, 5)
})
