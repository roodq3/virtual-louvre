import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { PNG } from 'pngjs'
import { midi, midiZone, midiPhotos, midiOrigin, midiSight } from '../src/rooms/midi/midi.js'
import { midiRoom } from '../src/rooms/midi/midiScene.js'
import { midiObject } from '../src/rooms/midi/midiObjects.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { byId } from '../src/catalog/gallery.js'
import { arrival, nearest } from '../src/core/visit.js'
import { visible, inReach } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(img.width * img.height)
for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
const scene = new T.Scene(),
  tex = () => new T.Texture(),
  cuts = []
midiRoom(scene, cuts, tex)
const targets = midi.flatMap((w) => midiObject(scene, w, tex))
scene.updateMatrixWorld()
const nav = navigation(1, raster, cuts)
const [X, Z] = midiOrigin
test('South landing. Walk from 640 and 641 to the centre bridge and back to 327 without crossing the wells', () => {
  const path = (a, b, c, d) => {
    for (let i = 0; i <= 150; i++) {
      const x = a + ((c - a) * i) / 150,
        z = b + ((d - b) * i) / 150
      assert.ok(nav.pass(X + x, Z + z), 'blocked at ' + [x, z])
    }
  }
  assert.ok(nav.pass(...arrival(midiZone, nav)))
  path(-4.45, -1.35, -4.45, 5.42)
  path(-7.36, 3.25, 1.1, 3.25)
  path(0, 1.5, 0, 8.13)
  for (const side of [-1, 1]) {
    path(side * 0.879, 5.02, side * 0.879, 13.73)
    assert.ok(!nav.pass(X + side * 1.55, Z + 8))
  }
  assert.ok(!nav.pass(X, Z + 10.3))
  assert.ok(!nav.pass(X - 5.475, Z + 1.19))
  assert.equal(nav.at(X - 4.45, Z - 1.35), findRoom(640))
  assert.equal(nav.at(X - 7.36, Z + 3.25), findRoom(641))
  const trip = nearest({ x: X - 4.45, z: Z + 5.42, zone: midiZone, floor: 1 })
  assert.equal(trip.zone, findRoom(327))
  const back = nearest({ x: trip.dest[0], z: trip.dest[1], zone: trip.zone, floor: 0 })
  assert.equal(back?.zone, midiZone)
  assert.ok(nav.pass(...back.dest))
  assert.ok(!midiSight({ zone: findRoom(640) }, midi[2]))
})
test('South landing. Unobstructed sight lines to the three works, with the catalogue heights and length', () => {
  for (const w of midi) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(byId(w.id), w)
    assert.equal(nav.at(x, z), midiZone)
    assert.ok(nav.pass(x, z))
    const p = { x, z, floor: 1, zone: midiZone, sight: (t) => nav.sight({ x, z, zone: midiZone }, t) }
    assert.ok(visible(p, w) && inReach(p, w))
    const camera = new T.PerspectiveCamera(55, 1.67, 0.08, 80)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    const first = (offset) => {
      ray.setFromCamera({ x: 0, y: offset }, camera)
      return ray.intersectObject(scene).find((hit) => !hit.object.material.transparent)?.object.userData.art
    }
    // The central axis of the kinetic work passes through changing gaps.
    if (w.id === 1884) assert.ok([0, 0.007, -0.007, 0.014, -0.014].some((k) => first(k) === 1884))
    else {
      assert.equal(first(0), w.id)
      const box = new T.Box3()
      for (const m of targets.filter((t) => t.userData.art === w.id)) {
        const inv = new T.Matrix4().makeRotationY(-w.angle)
        const pos = m.geometry.attributes.position,
          vertex = new T.Vector3()
        for (let j = 0; j < pos.count; j++)
          box.expandByPoint(vertex.fromBufferAttribute(pos, j).applyMatrix4(m.matrixWorld).applyMatrix4(inv))
      }
      const size = box.getSize(new T.Vector3())
      assert.ok(Math.abs(size.y - w.height) < 0.003, w.id + ' ' + size.y)
      if (w.length) assert.ok(Math.abs(size.z - w.length) < 0.003)
      if (w.width) assert.ok(Math.abs(size.x - w.width) < 0.003)
    }
  }
})
test('South landing. 128 rigid tubes and 256 wires remain aligned at every sample', () => {
  const rods = targets.find((t) => t.userData.art === 1884),
    wires = rods.parent.children.find((m) => m !== rods)
  assert.equal(rods.count, 128)
  assert.equal(wires.count, 256)
  let low = Infinity,
    high = -Infinity
  for (const t of [0, 1, 3, 7, 12, 14, 19, 22, 33]) {
    scene.userData.midiWave(t)
    const m = new T.Matrix4(),
      wire = new T.Matrix4()
    for (let i = 0; i < 128; i++) {
      rods.getMatrixAt(i, m)
      const point = (y) => new T.Vector3(0, y, 0).applyMatrix4(m)
      assert.ok(Math.abs(point(-0.75).distanceTo(point(0.75)) - 1.5) < 1e-5)
      assert.ok(Math.abs(point(0).z) <= 4.753)
      low = Math.min(low, point(0).y)
      high = Math.max(high, point(0).y)
      for (let k = 0; k < 2; k++) {
        wires.getMatrixAt(i * 2 + k, wire)
        assert.ok(new T.Vector3(0, -0.5, 0).applyMatrix4(wire).distanceTo(point((k - 0.5) * 1.409)) < 1e-5)
        assert.ok(Math.abs(new T.Vector3(0, 0.5, 0).applyMatrix4(wire).y - 2.58) < 1e-5)
      }
    }
  }
  assert.ok(low < -0.25 && high > 0.25)
})
test('South landing. The three ARKs and all twenty-six photographs retain their source and attribution', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const history = rows.filter((r) => places[r.ref].key === '1_106')
  assert.equal(history.length, 3)
  for (const w of midi) {
    assert.ok(history.some((r) => r.ark === w.ark))
    const views = [w, ...caseViews[w.ark]]
    assert.equal(views.length, [11, 6, 9][w.id - 1882])
    assert.equal(new Set(views.map((v) => v.source)).size, views.length)
    assert.ok(views.every((v) => v.credit && v.pixels.length === 2))
    assert.ok(midiPhotos.some((v) => v[4].some(([id]) => id === w.id)))
  }
})
