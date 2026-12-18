import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { PNG } from 'pngjs'
import { findRoom } from '../src/core/palace.js'
import { navigation } from '../src/core/architecture.js'
import { vestibuleRoom, vestibuleOrigin } from '../src/rooms/vestibule/vestibuleScene.js'
import { claracRoom } from '../src/rooms/clarac/claracScene.js'
const image = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(image.width * image.height)
for (let i = 0; i < raster.length; i++) raster[i] = image.data[i * 4]
const cuts = [],
  scene = new T.Scene(),
  [X, Z] = vestibuleOrigin
vestibuleRoom(scene, cuts, () => new T.Texture())
claracRoom(scene, cuts, null)
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
test('650. The two doors share the axis between Clarac and the Seven Fireplaces', () => {
  for (const [x, n] of [
    [-1.7, 660],
    [2.84, 650],
    [7.49, 649],
  ])
    assert.equal(nav.at(X + x, Z + 2.6975), findRoom(n, 1))
  for (let i = -17; i <= 75; i++)
    for (const j of [-0.52, 0, 0.52]) assert.ok(nav.pass(X + i / 10, Z + 2.6975 + j), [i, j].join(','))
  for (const y of [0.32, 1.65, 2.43, 3.94]) {
    const ray = new T.Raycaster(new T.Vector3(X - 1.5, y, Z + 2.6975), new T.Vector3(1, 0, 0), 0, 9)
    assert.equal(ray.intersectObjects(scene.children, true).length, 0)
  }
})
test('650. Wall panels, side doors and the south bench stay out of the main passage', () => {
  for (const [x, z] of [
    [2.65, 5.11],
    [0.18, 1.41],
    [5.72, 1.35],
    [2.93, 5.79],
    [1.12, 0.175],
  ])
    assert.ok(!nav.pass(X + x, Z + z), [x, z].join(','))
  for (const [x, z] of [
    [2.65, 4.42],
    [2.65, 0.57],
    [1.12, 0.51],
    [1.12, 4.77],
    [4.67, 4.76],
  ])
    assert.ok(nav.pass(X + x, Z + z), [x, z].join(','))
  for (const [i, j] of [
    [1.1, 0.72],
    [4.7, 0.79],
    [2.7, 4.56],
  ])
    assert.equal(nav.at(X + i, Z + j), findRoom(650, 1))
})
