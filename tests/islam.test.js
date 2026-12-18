import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import * as T from 'three'
import {
  studies,
  studyFixtures,
  roomStudyView,
  addStudyCuts,
  floors,
  studyById,
} from '../src/rooms/islam/islamStudies.js'
import { buildStudyGalleries } from '../src/rooms/islam/islamScene.js'
import { navigation } from '../src/core/architecture.js'
import { inReach, visible } from '../src/core/walk.js'
import { arrival } from '../src/core/visit.js'
import { unit } from '../src/core/palace.js'
const map = PNG.sync.read(readFileSync('public/maps/-1.png'))
const raster = new Uint8Array(map.width * map.height)
for (let i = 0; i < raster.length; i++) raster[i] = map.data[4 * i]
const scene = new T.Scene(),
  cuts = []
const pictures = buildStudyGalleries(scene, () => new T.Texture())
scene.updateMatrixWorld()
addStudyCuts(cuts)
const nav = navigation(-1, raster, cuts)
test('Photographed objects remain distinct from numbered collection records', () => {
  assert.equal(pictures.length, 57)
  assert.equal(new Set(studies.map((w) => w.id)).size, 57)
  for (const w of studies) {
    assert.equal(studyById(w.id), w)
    assert.equal(w.ark, undefined)
    assert.equal(w.description.length, 2)
    assert.ok(w.description.every((s) => s.length >= 19))
    assert.doesNotMatch(w.description.join(''), /±|定位|还原|推算|档案|image position|undefined|NaN/i)
    const [cx, cy, rx, ry] = w.point,
      [mw, mh] = w.room.pixels
    assert.ok(cx > rx && cy > ry && cx + rx < mw && cy + ry < mh, w.id)
  }
})
test('Every inspection ray hits its own object and no closer opaque mount', () => {
  for (const w of studies) {
    const [x, z, yaw, pitch] = w.view
    assert.equal(nav.at(x, z), w.zone, w.id)
    assert.ok(nav.pass(x, z), w.id)
    const p = { x, z, zone: w.zone, floor: -1 }
    p.sight = (w) => nav.sight(p, w)
    assert.ok(inReach(p, w) && visible(p, w), w.id)
    const v = new T.Vector3(0, 0, -1).applyEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
    const ray = new T.Raycaster(new T.Vector3(x, 1.65, z), v)
    const hit = ray.intersectObject(scene).find((m) => !m.object.material.transparent)
    assert.equal(hit?.object.userData.study?.id, w.id)
    assert.equal(ray.intersectObjects(pictures, false)[0]?.object.userData.study?.id, w.id)
    if (w.k < 2) assert.ok(!nav.sight({ zone: w.zone, x: w.x - w.nx, z: w.z - w.nz }, w))
  }
})
for (const r of floors)
  test('Walk around all cases in ' + r.zone.id + ' and reach every view without crossing a fixture', () => {
    const start = arrival(r.zone, nav)
    assert.deepEqual(start, roomStudyView(r))
    const [x, z, a] = start
    for (let i = 0; i <= 20; i++)
      assert.ok(nav.pass(x - (Math.sin(a) * i) / 20, z - (Math.cos(a) * i) / 20), 'forward ' + i)
    const [ox, oz] = r.origin
    for (const [x, z] of studyFixtures(r.zone)) assert.ok(!nav.pass(ox + x, oz + z))
    const step = unit / 5
    const key = (x, z) => Math.round((x - ox) / step) + 512 * Math.round((z - oz) / step)
    const seen = new Set([key(x, z)])
    const blocked = new Set()
    for (const i of seen)
      for (const k of [i - 1, i + 1, i + 512, i - 512]) {
        if (seen.has(k) || blocked.has(k)) continue
        const x = ox + (k % 512) * step,
          z = oz + Math.floor(k / 512) * step
        if (nav.at(x, z) === r.zone && nav.pass(x, z)) seen.add(k)
        else blocked.add(k)
      }
    for (const w of studies.filter((w) => w.zone === r.zone)) {
      const n = key(...w.view)
      assert.ok(
        [0, 1, -1, 512, -512].some((i) => seen.has(n + i)),
        w.id,
      )
    }
  })
