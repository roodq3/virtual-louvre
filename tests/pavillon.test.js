import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import {
  pavillon,
  chapelZone,
  landingZone,
  chapelPhotos,
  landingPhotos,
  columnSet,
  threshold,
  mid,
  axis,
  northColumns,
  columnLine,
  pavillonOrigin,
} from '../src/rooms/pavillon/pavillon.js'
import { pavillonRoom } from '../src/rooms/pavillon/pavillonScene.js'
import { pavillonObject } from '../src/rooms/pavillon/pavillonObjects.js'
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
pavillonRoom(scene, cuts, tex)
const targets = pavillon.flatMap((w) => pavillonObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = pavillonOrigin
test('600 and Sully. Both connecting corridors lead to the chapel and all inspection points', () => {
  const pass = (x, z) => nav.pass(X + x, Z + z)
  const valid = new Set()
  const queue = [[184, 61]]
  const key = (i, j) => i * 1000 + j
  for (let n = 0; n < queue.length; n++) {
    const [i, j] = queue[n]
    if (valid.has(key(i, j)) || i < 0 || i > 235 || j < -10 || j > 132 || !pass(i * 0.1, j * 0.1)) continue
    valid.add(key(i, j))
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  for (const [x, z] of [
    [axis, -0.71],
    [axis, 12.8],
    [threshold, mid],
    [1.1, 3],
    [1.1, 9],
    [13.9, 9],
    [13.9, 3],
    ...[...pavillon.map((w) => w.view), arrival(chapelZone, nav), arrival(landingZone, nav)].map(([x, z]) => [
      x - X,
      z - Z,
    ]),
  ]) {
    assert.ok(pass(x, z), 'blocked ' + [x, z])
    assert.ok(valid.has(key(Math.round(x * 10), Math.round(z * 10))), 'disconnected ' + [x, z])
  }
  for (const [x, z] of [
    [threshold - 0.4, mid - 0.95],
    [threshold - 0.4, mid + 0.95],
    ...northColumns.map((x) => [x, columnLine]),
  ])
    assert.ok(!pass(x, z), [x, z].join())
})
test('600 and Sully. Gate on both sides and both visible shafts are reachable, with a shared column picker', () => {
  const faults = []
  for (const w of pavillon) {
    const fromEast = [X + 18.93, Z + mid, Math.PI / 2, Math.atan2(3.778 - 1.65, 18.93 - threshold)]
    const onRight = [
      X + 19,
      Z + 3.365,
      Math.atan2(19 - northColumns[1], 3.365 - columnLine),
      Math.atan2(1.184 - 1.65, Math.hypot(19 - northColumns[1], 3.365 - columnLine)),
    ]
    for (const view of [w.view, w.grille ? fromEast : onRight]) {
      const [x, z, yaw, pitch] = view
      const zone = w.grille && view === w.view ? chapelZone : landingZone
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
      if (first?.object.userData.art !== (w.columnSet?.[0] || w.id))
        faults.push([
          w.id,
          first?.object.userData.art,
          first?.point
            .clone()
            .sub(new T.Vector3(X, 0, Z))
            .toArray(),
        ])
    }
  }
  assert.deepEqual(faults, [])
  assert.deepEqual([...new Set(targets.map((o) => o.userData.art))], [2052, 2053])
  const blocked = { x: X + 17.2, z: Z + mid + 2, zone: landingZone }
  assert.ok(!nav.sight(blocked, pavillon[0]))
})
test('600 and Sully. Five separate inventories, nine plates, four room photographs and no invented bases', () => {
  const views = JSON.parse(readFileSync('src/rooms/pavillon/pavillonViews.json'))
  assert.equal(pavillon.length, 5)
  assert.equal(new Set(pavillon.map((w) => w.ark)).size, 5)
  assert.equal(pavillon.length + Object.values(views).flat().length, 9)
  for (const w of pavillon) {
    for (const [i, desc] of w.description.entries())
      assert.ok(desc.length > 65 && (i ? /[a-z]/ : /[一-龥]/).test(desc))
    assert.ok(w.grille ? w.width === 2.53 && w.height === 4.5 : w.height === 2.07 && w.diameter === 0.26)
  }
  assert.deepEqual(columnSet, [2053, 2054, 2055, 2056])
  assert.deepEqual(
    landingPhotos[0][4].map((p) => p[0]),
    [2053, 2053],
  )
  assert.deepEqual(
    chapelPhotos.flatMap((v) => v[4].map((p) => p[0])),
    [2052, 2052],
  )
  for (const [file, title, credit, url] of [...chapelPhotos, ...landingPhotos]) {
    assert.ok(title.every(Boolean) && credit && url.startsWith('https://'))
    assert.ok(readFileSync('public/rooms/' + file + '.jpg').length > 50000)
  }
})
