import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { susa, blocks, centre } from '../src/rooms/susa/susa.js'
import { susaObject, susaRoom } from '../src/rooms/susa/susaScene.js'
import { cabinets, objects } from '../src/shared/cabinets.js'
import { caseFootprints, buildCases } from '../src/shared/caseScene.js'
import { navigation } from '../src/core/architecture.js'
import { arrival } from '../src/core/visit.js'
import { audit } from '../scripts/audit.mjs'
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }
const room = susa[0].zone
const cases = cabinets.filter((c) => c.zone === room)
const local = (path) => {
  assert.ok(statSync('public' + path).size > 1000)
  return new T.Texture()
}

test('Susa reconciles eight free-standing records and four vitrines against the 266 distinct ARKs', () => {
  const archive = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const all = archive.rows.filter((r) => archive.places[r.ref].key === room.key)
  assert.equal(all.length, 266)
  assert.equal(room.n, '231')
  assert.deepEqual(
    new Set(all.filter((r) => r.ref === 1313).map((r) => r.ark)),
    new Set(susa.map((w) => w.ark)),
  )
  assert.equal(cases.length, 4)
  for (const o of all) assert.ok(susa.some((w) => w.ark === o.ark) || cases.some((c) => c.ref === o.ref))
  assert.equal(all.filter((r) => objects.has(r.ark)).length, 37)
  const count = audit(archive).counts(room.key)
  assert.equal(count.matched, 45)
  assert.equal(count.remaining, 221)
  assert.equal(count.review, 1)
  assert.equal(objects.has('cl010204226'), false)
  const files = new Set()
  for (const w of susa) {
    assert.match(catalogue[w.ark].location, /Salle 231 .*Hors vitrine$/)
    assert.ok(w.other.length >= 2)
    for (const v of [w, ...w.other]) {
      assert.ok(!files.has(v.source))
      files.add(v.source)
      for (const suffix of ['', 's']) local('/art/' + v.file + suffix + '.jpg')
      assert.ok(Math.max(...v.pixels) >= 1400 && v.credit && v.label.every(Boolean))
    }
    for (const [dim, value] of [
      ['Hauteur', w.height],
      ['Largeur', w.width],
      [w.id === 650 ? 'Epaisseur' : w.id === 657 ? 'Longueur' : 'Profondeur', w.depth],
    ])
      assert.ok(
        catalogue[w.ark].dimensions.some(
          ([k, v, u]) => k === dim && u === 'cm' && Number(v.replace(',', '.')) / 100 === value,
        ),
        w.inv + ' ' + dim,
      )
  }
  assert.equal(files.size, 30)
})

test('Susa walkable views select their own sculpture or case first, including the low table between the lions', () => {
  const tex = new Map()
  const texture = (path) => {
    if (!tex.has(path)) tex.set(path, local(path))
    return tex.get(path)
  }
  const img = PNG.sync.read(readFileSync('public/maps/0.png'))
  const labels = new Uint8Array(img.width * img.height)
  for (let i = 0; i < labels.length; i++) labels[i] = img.data[4 * i]
  const scene = new T.Scene(),
    cuts = []
  susaRoom(scene, cuts, texture)
  caseFootprints(cuts)
  buildCases(scene, texture)
  for (const w of susa) {
    const pieces = [susaObject(scene, w, texture)].flat()
    scene.updateMatrixWorld(true)
    const bounds = new T.Box3()
    for (const p of pieces) {
      assert.equal(p.userData.art, w.id)
      bounds.expandByObject(p)
    }
    assert.ok(Math.abs(bounds.min.y - (w.y - w.height / 2)) < 0.001, w.inv)
    assert.ok(Math.abs(bounds.max.y - (w.y + w.height / 2)) < 0.003, w.inv)
  }
  scene.updateMatrixWorld(true)
  const nav = navigation(0, labels, cuts)
  const start = arrival(room, nav)
  assert.ok(nav.pass(...start))
  for (const [x, z] of blocks) assert.ok(!nav.pass(centre[0] - x, centre[1] - z))
  for (const w of [...susa, ...cases, ...cases.flatMap((c) => c.items)]) {
    const [x, z, yaw, pitch] = w.view
    assert.ok(nav.pass(x, z) && nav.at(x, z) === room, w.id)
    const camera = new T.PerspectiveCamera(55, 1.6, 0.05, 90)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObject(scene).find((i) => !i.object.material.transparent)
    assert.equal(
      hit?.object.userData.art ?? hit?.object.userData.cabinet?.id,
      w.cabinet?.id ?? w.id,
      w.title[0],
    )
  }
})
