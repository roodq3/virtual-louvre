import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  crypt,
  cryptAxis,
  egyptOrigin,
  rise,
  cryptRise,
  crossCrypt,
  stairFoot,
  stairHead,
} from '../src/rooms/crypt/crypt.js'
import { cryptObject } from '../src/rooms/crypt/cryptObjects.js'
import { egyptHalls } from '../src/rooms/crypt/cryptScene.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival, nearest } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
import records from '../src/rooms/crypt/cryptArchive.json' with { type: 'json' }

const models = new Map()
for (const f of [-1, 0]) {
  const img = PNG.sync.read(readFileSync('public/maps/' + f + '.png'))
  const raster = new Uint8Array(img.width * img.height)
  for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
  const scene = new T.Scene(),
    cuts = [],
    tex = () => new T.Texture()
  egyptHalls(scene, f, cuts, tex)
  const art = crypt.filter((w) => w.zone.level === f).map((w) => cryptObject(scene, w, tex))
  scene.updateMatrixWorld()
  models.set(f, { scene, art, nav: navigation(f, raster, cuts) })
}
test('337 and 338 keep four unduplicated ARKs with real dimensions and select their stone through the glass', () => {
  assert.equal(findRoom(338).key, '-1_13')
  assert.equal(new Set(crypt.map((w) => w.ark)).size, 4)
  for (const w of crypt) {
    const { scene, art, nav } = models.get(w.zone.level)
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), w.zone)
    assert.equal(byId(w.id).zone, w.zone)
    assert.ok(nav.pass(x, z), w.inv)
    const v = { x, z, zone: w.zone, floor: w.zone.level, sight: (t) => nav.sight({ x, z }, t) }
    assert.ok(inReach(v, w) && visible(v, w))
    const c = new T.PerspectiveCamera(55, 1.65, 0.08, 80)
    c.position.set(x, 1.65 + cryptRise(v.floor, x, z), z)
    c.rotation.set(pitch, yaw, 0, 'YXZ')
    c.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, c)
    const mesh = ray.intersectObjects(art, false)[0]?.object
    assert.equal(mesh?.userData.art, w.id, w.inv)
    assert.equal(
      ray.intersectObject(scene).find(({ object }) => !object.material.transparent)?.object?.userData.art,
      w.id,
      w.inv,
    )
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite))
    mesh.geometry.computeBoundingBox()
    const size = mesh.geometry.boundingBox.getSize(new T.Vector3())
    for (const [axis, d] of [
      ['x', w.width],
      ['y', w.height],
      ['z', w.depth],
    ])
      assert.ok(Math.abs(size[axis] - d) < 0.002, w.inv)
    assert.ok(wallViews[w.n].some((v) => v[4].some(([id]) => id === w.id)))
  }
})
function path(nav, a, b) {
  for (let i = 0; i <= 100; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / 100,
      z = a[1] + ((b[1] - a[1]) * i) / 100
    assert.ok(nav.pass(x, z), 'blocked at ' + [x / unit, z / unit])
  }
}
test('Room 338 transfers on the same heading at the foot of the stairs, then allows both reliefs but stops at the rail', () => {
  const low = models.get(-1).nav,
    upper = models.get(0).nav
  const [x, z] = cryptAxis(-1),
    [a, b] = cryptAxis(0)
  const up = arrival(findRoom(338, 0), upper)
  assert.equal(upper.at(...up), findRoom(338, 0))
  path(upper, up, [a, b - 9.89])
  const after = crossCrypt({ floor: 0, x: a, z: b - 9.89, yaw: 0.716, pitch: -0.24 })
  assert.ok(Math.abs(after[0] - x) < 0.001 && Math.abs(after[1] - z + 9.89) < 0.001)
  assert.deepEqual(after.slice(2), [0.716, -0.24])
  assert.equal(low.at(...after), findRoom(338))
  assert.equal(cryptRise(-1, x, z + stairFoot), 0)
  assert.ok(Math.abs(cryptRise(-1, x, z + stairHead) - rise) < 1e-9)
  const down = arrival(findRoom(338, -1), low)
  path(low, after, down)
  for (const w of crypt.slice(0, 3)) path(low, down, w.view)
  for (let k = -2; k <= 2; k++) assert.ok(!low.pass(x + k, z - 3.565))
  assert.ok(!low.pass(x, z))
  assert.equal(nearest({ floor: -1, x, z: 341.25 * unit })?.zone, findRoom(338, 0))
})
test('337 stays accessible from both sides of the screen and has a single stela, independent of old exhibition labels', () => {
  const { nav } = models.get(0)
  const [x, z] = egyptOrigin
  const view = byId(1739).view
  path(nav, arrival(findRoom(337), nav), view)
  for (const a of [-4.42, 4.47]) {
    path(nav, view, [view[0], z + a])
    path(nav, [view[0], z + a], [x + 2.31, z + a])
    assert.equal(nav.at(x + 2.31, z + a).n, '336')
  }
  assert.ok(!nav.pass(x, z))
  const rows = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const images = [...crypt.map((w) => w.ark), ...Object.keys(records)]
  assert.equal(images.length, 11)
  assert.equal(
    images.reduce((n, a) => n + 1 + (caseViews[a]?.length ?? 0), 0),
    44,
  )
  for (const [id, n] of [
    [118, 12],
    [1737, 4],
    [1738, 5],
    [1739, 4],
  ])
    assert.equal(caseViews[byId(id).ark].length, n - 1)
  for (const a of images) {
    assert.ok(rows.rows.some((r) => r.ark === a))
    for (const v of caseViews[a] || []) {
      assert.ok(v.source && v.credit && v.pixels[0] > 0)
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length > 1024)
    }
  }
})
