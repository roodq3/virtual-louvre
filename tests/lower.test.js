import { readPublic } from '../scripts/studioViews.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { exhibits } from '../src/catalog/gallery.js'
import { navigation } from '../src/core/architecture.js'
import { batch, colored } from '../src/core/scene.js'
import { arrival } from '../src/core/visit.js'
import { caseViews } from '../src/catalog/caseViews.js'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import { inReach, visible } from '../src/core/walk.js'
import { findRoom } from '../src/core/palace.js'
import { wallViews } from '../src/ui/guide.js'

import { lower, lowerRise } from '../src/rooms/lower/lower.js'
import { lowerRooms, lowerObject } from '../src/rooms/lower/lowerScene.js'
import { unit } from '../src/core/palace.js'
const img = PNG.sync.read(readFileSync('public/maps/-1.png'))
const raster = Uint8Array.from(img.data.filter((v, k) => k % 4 === 0))
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
lowerRooms(scene, cuts, tex)
const pics = lower.flatMap((w) => lowerObject(scene, w, tex))
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(-1, raster, cuts)
test('All 126 positions on the lower Denon level have a clear sightline and a photographic source', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(lower.length, 126)
  for (const w of lower) {
    const [x, z, a, p] = w.view
    assert.equal(nav.at(x, z), w.zone)
    assert.ok(nav.pass(x, z), w.inv + ' viewpoint inside collision')
    const visitor = { x, z, zone: w.zone, floor: -1, sight: (target) => nav.sight({ x, z }, target) }
    assert.ok(inReach(visitor, w) && visible(visitor, w), w.inv)
    camera.position.set(x, 1.65 + lowerRise(-1, x, z), z)
    camera.rotation.set(p, a, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObjects(pics, false)[0]
    const visibleObject = ray.intersectObject(scene).find(({ object: o }) => !o.material.transparent)
    assert.equal(hit?.object.userData.art, w.id, w.inv)
    assert.equal(visibleObject?.object.userData.art, w.id, w.inv)
    assert.ok(
      (wallViews[w.zone.id] || wallViews[w.n]).some((photo) => photo[4].some((row) => row[0] === w.id)),
      w.inv,
    )
  }
})
test('Walk from 163 around the piers, through 164 and 165 into both wings of 166 and 168, and from 170 to the landing and the flight', () => {
  const zones = [163, 164, 165, 166, 168, 172].map((n) => findRoom(n, -1))
  for (const [origin, group, rect] of [
    [
      [446, 350],
      [...zones.slice(0, 5), ...[160, 161, 162, 167, 169].map((n) => findRoom(n, -1))],
      [410, 332, 516, 418],
    ],
    [
      [564, 345],
      [findRoom(171, -1), findRoom(170, -1), findRoom(172, -1)],
      [546, 333, 644, 367],
    ],
    [
      [564, 417],
      [findRoom(292043), findRoom(292042)],
      [553, 395, 610, 423],
    ],
  ]) {
    const step = unit / 5
    const key = (x, z) => Math.round(z / step) * 4750 + Math.round(x / step)
    const start = key(...origin.map((a) => a * unit))
    const todo = [start],
      seen = new Set(todo)
    for (let j = 0; j < todo.length; j++) {
      for (const k of [todo[j] + 1, todo[j] - 1, todo[j] - 4750, todo[j] + 4750]) {
        if (seen.has(k)) continue
        const x = (k % 4750) * step,
          z = Math.floor(k / 4750) * step
        if (
          x < rect[0] * unit ||
          z < rect[1] * unit ||
          x > rect[2] * unit ||
          z > rect[3] * unit ||
          !nav.pass(x, z)
        )
          continue
        todo.push(k)
        seen.add(k)
      }
    }
    for (const zone of group) {
      assert.ok(seen.has(key(...arrival(zone, nav))), zone.n + ' arrival')
      for (const w of lower.filter((w) => w.zone === zone)) assert.ok(seen.has(key(...w.view)), w.inv)
    }
    if (group.includes(zones[5])) assert.ok(seen.has(key(638 * unit, 351.7 * unit)))
  }
  let last = 0
  for (let x = 628; x <= 637; x += 0.1) {
    assert.ok(nav.pass(x * unit, 351.7 * unit))
    const y = lowerRise(-1, x * unit, 351.7 * unit)
    assert.ok(y >= last && y - last < 0.05)
    last = y
  }
  assert.equal(last, 2.36)
  assert.equal(lowerRise(-1, 433 * unit, 345 * unit), 0.58)
  assert.equal(lowerRise(-1, 433 * unit, 350 * unit), 0)
})
test('All sixteen spaces preserve bilingual texts and a primary photo where available without duplicating the compound record', async () => {
  const { default: notes } = await import('../src/rooms/lower/lowerNotes.json', { with: { type: 'json' } })
  const data = (f) => JSON.parse(gunzipSync(readFileSync('public/' + f + '.json.gz')))
  const { places, rows } = data('archive')
  const group = rows.filter(
    (w) =>
      ['-1_27', '-1_30'].includes(places[w.ref].key) || lower.some((t) => t.zone.key === places[w.ref].key),
  )
  const cache = new Map()
  let total = 0
  assert.equal(group.length, 1258)
  for (const row of group) {
    const a = row.ark,
      t = notes[a],
      prefix = a.slice(0, -3)
    assert.ok(
      t.title.every(Boolean) &&
        t.description.every((v) => v.length > 20 && !/误差|偏差|展位|坐标|待核|±|calibration/i.test(v)),
    )
    if (!cache.has(prefix)) cache.set(prefix, data('catalog/' + prefix))
    const old = cache.get(prefix)[a]
    const featured = lower.find((v) => v.ark === a)
    if (a === 'cl010212234') {
      assert.equal(old.image.length, 0)
      assert.equal(featured, undefined)
      continue
    }
    const main = featured || { source: old.image[0].urlImage, pixels: roomImages[a] }
    const photos = [main, ...(caseViews[a] || [])]
    assert.equal(photos.length, new Set(photos.map((p) => p.source)).size)
    if (places[row.ref].key === '-1_29') {
      assert.equal(photos[0].source, old.image[0].urlImage)
      if (featured) for (const img of old.image) assert.ok(photos.some((p) => p.source === img.urlImage))
    } else for (const img of old.image) assert.ok(photos.some((p) => p.source === img.urlImage))
    for (const photo of photos) {
      assert.ok(photo.pixels.every((v) => v > 0))
      const path = photo === main ? (featured ? 'art/' + featured.id : 'objects/' + a) : 'views/' + photo.file
      assert.equal(readPublic('/' + path + '.jpg').readUInt16BE(0), 0xffd8)
      total++
    }
  }
  assert.equal(total, 4287)
})

test('Continuous eye height through the three study-gallery openings, with solid piers and showcases', () => {
  for (const [ax, az, bx, bz, rise] of [
    [493.2, 345, 493.2, 337, 0],
    [493, 337, 487, 337, 0.45],
    [462.75, 345, 462.75, 337, 0.45],
    [420.9, 386.3, 414.4, 386.3, 0],
  ]) {
    let old = 0
    for (let i = 0; i <= 144; i++) {
      const x = unit * (ax + ((bx - ax) * i) / 144),
        z = unit * (az + ((bz - az) * i) / 144)
      assert.ok(nav.pass(x, z), 'blocked ' + [x / unit, z / unit])
      const y = lowerRise(-1, x, z)
      assert.ok(y >= old && y - old < 0.03)
      old = y
    }
    assert.equal(old, rise)
  }
  for (const x of [458.5, 466.8, 475, 483.4, 491.6, 499.85, 508.1])
    for (const z of [347.9, 355.4]) assert.ok(!nav.pass(x * unit, z * unit))
  for (const [x, z] of [
    [480, 339.5],
    [416.96, 397.11],
    [414.9, 383],
    [458, 339.45],
  ])
    assert.ok(!nav.pass(x * unit, z * unit))
})

test('The knight slab lies horizontally between benches. The wellhead has four sides and an open mouth', () => {
  const slab = pics.find((m) => m.userData.art === 1502)
  const size = new T.Box3().setFromObject(slab).getSize(new T.Vector3())
  assert.ok(size.distanceTo(new T.Vector3(0.92, 0.085, 2.375)) < 0.0001)
  const shaft = pics.filter((m) => m.userData.art === 1501)
  const head = lower.find((w) => w.id === 1501)
  assert.equal(shaft.length, 4)
  const ray = new T.Raycaster(new T.Vector3(head.x, 2, head.z), new T.Vector3(0, -1, 0))
  assert.equal(ray.intersectObjects(shaft, false).length, 0)
})

test('Visconti mezzanine, shared plate and cut-out panels keep their own location and label', () => {
  const mosaics = findRoom(292042, -2),
    other = findRoom(292043, -2)
  assert.equal(mosaics.key, '-1_28')
  assert.equal(other.key, '-1_27')
  assert.equal(wallViews[other.id], undefined)
  assert.equal(wallViews[186], undefined)
  assert.equal(wallViews[mosaics.id].flatMap((p) => p[4]).length, 17)
  const section = lower.filter((w) => w.zone === mosaics)
  assert.equal(section.length, 17)
  assert.equal(section.filter((w) => w.pavement).length, 8)
  for (const w of section) {
    assert.equal(nav.at(w.x, w.z), mosaics, w.inv)
    assert.ok(!nav.pass(w.x, w.z), w.inv)
  }
  const [upper, base] = section.filter((w) => [1540, 1541].includes(w.id))
  // The Louvre lists two URLs and embeds different metadata for the
  // same photograph. Keep both credits, with distinct regions of the plate.
  assert.notEqual(upper.source, base.source)
  assert.deepEqual(upper.pixels, base.pixels)
  const uvs = [upper, base].map((w) => pics.find((m) => m.userData.art === w.id).geometry.attributes.uv)
  assert.ok(uvs[0].getY(2) > uvs[1].getY(0))
  assert.ok(Math.abs(upper.y - upper.fh / 2 - (base.y + base.fh / 2)) < 0.001)
  for (const [id, n] of [
    [1545, 4],
    [1548, 4],
    [1549, 4],
  ]) {
    const faces = pics.filter((p) => p.userData.art === id)
    assert.equal(faces.length, n)
    for (const face of faces) {
      const c = new T.Box3().setFromObject(face).getCenter(new T.Vector3())
      const r = new T.Raycaster(c.clone().add(new T.Vector3(0, 1, 0)), new T.Vector3(0, -1, 0))
      assert.deepEqual([...new Set(r.intersectObjects(pics, false).map((h) => h.object.userData.art))], [id])
    }
  }
})

test('The cross vaults meet all five side portals above eye level, including the ramp', () => {
  const up = new T.Vector3(0, 1, 0)
  for (const [room, cx, cz, east] of [
    [161, 492.8, 340.46, false],
    [162, 462.7, 340.45, false],
    [167, 418.26, 386.39, true],
    [171, 565.96, 340.48, false],
    [171, 596.945, 340.48, false],
  ]) {
    for (const offset of [-0.55, 0, 0.55]) {
      for (const depth of [-0.49, -0.18, 0, 0.022, 0.36, 0.8]) {
        const x = cx * unit + (east ? depth : offset)
        const z = cz * unit + (east ? offset : depth)
        const floor = lowerRise(-1, x, z)
        const origin = new T.Vector3(x, floor + 0.8, z)
        const hit = new T.Raycaster(origin, up)
          .intersectObject(scene)
          .find(({ object }) => !object.material.transparent)
        const clearance = hit?.point.y - floor
        assert.ok(
          clearance > 2.1 && clearance < 3.4,
          room + ' passage at ' + x + ', ' + z + ' has clearance ' + clearance,
        )
      }
    }
  }
})

test('Late Gothic entrance has two through routes, a central recess and four solid piers', () => {
  for (const cx of [422.6, 428.1, 433.6]) {
    for (const dx of [-0.49, 0, 0.49]) {
      for (const dz of [-0.45, -0.22, 0, 0.22, 0.45]) {
        const x = cx * unit + dx,
          z = 401 * unit + dz
        // The circular obstruction immediately north of the middle
        // arch reaches 400.1. Preserve its edge in the movement mask.
        if (cx !== 428.1 || dz >= -0.22)
          assert.ok(nav.pass(x, z), '169 threshold ' + cx + ' · ' + dx + ' · ' + dz)
        const ray = new T.Raycaster(new T.Vector3(x, 1.65, z), new T.Vector3(0, 1, 0))
        const beam = ray.intersectObject(scene).find(({ object }) => !object.material.transparent)
        assert.ok(beam?.point.y > 2.7 && beam?.point.y < 3.39)
      }
    }
  }
  assert.ok(!nav.pass(428.1 * unit, 399.9 * unit))
  for (const cx of [422.6, 433.6])
    for (let z = 399.72; z < 402.45; z += 0.04) assert.ok(nav.pass(cx * unit, z * unit))
  for (const x of [425, 431.2])
    for (const z of [406.4, 412.6]) assert.equal(!!nav.pass(x * unit, z * unit), false)
  const virtues = lower.filter((w) => w.id >= 1559 && w.id <= 1562)
  assert.deepEqual(
    virtues.map((w) => w.inv),
    ['RF 618', 'RF 616', 'RF 617', 'RF 619'],
  )
  const camera = new T.PerspectiveCamera(55, 960 / 636, 0.05, 80)
  const [x, z, yaw, pitch] = arrival(findRoom(160, -1), nav)
  camera.position.set(x, 1.65, z)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const project = (w, y) => new T.Vector3(w.x, y, w.z).project(camera)
  const slab = lower.find((w) => w.id === 1496)
  const top = project(slab, slab.y + slab.fh / 2)
  let left = -1
  for (const w of virtues) {
    assert.equal(w.zone, findRoom(160, -1))
    const base = project(w, w.y - w.fh / 2)
    assert.ok(left < base.x && base.x < 1 && base.y > top.y, w.inv + ' behind the marble screen')
    left = base.x
  }
})

test('The front joints of case 14 stay clear of each displayed work', () => {
  for (const id of [1551, 1552, 1553]) {
    const work = lower.find((w) => w.id === id)
    const eye = new T.Vector3(work.view[0], 1.65, work.view[1])
    for (const dx of [-0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48]) {
      for (const dy of [-0.37, 0, 0.37]) {
        const aim = new T.Vector3(work.x, work.y + dy * work.fh, work.z + dx * work.fw)
        const direction = aim.sub(eye)
        const ray = new T.Raycaster(
          eye,
          direction.clone().normalize(),
          0,
          direction.length() - work.depth * 0.55,
        )
        const obstruction = ray
          .intersectObject(scene)
          .find(({ object }) => !object.material.transparent && object.userData.art !== id)
        assert.ok(!obstruction, work.inv + ' obscured by case at ' + dx + ',' + dy)
      }
    }
  }
})

test('Salle 170 keeps the glazed leaf shut and a clear path to the severe style landing', () => {
  assert.equal(nav.pass(618.61 * unit, 350.42 * unit), false)
  for (let x = 614; x <= 621.9; x += 0.1) assert.ok(nav.pass(x * unit, 352.93 * unit), 'East opening at ' + x)
  const works = lower.filter((w) => w.n === '170')
  assert.equal(works.length, 13)
  for (const ids of [
    [1565, 1566, 1567, 1568],
    [1569, 1570, 1571],
  ]) {
    const row = ids.map((i) => works.find((w) => w.id === i))
    for (const [i, w] of row.entries()) {
      assert.ok(Math.abs(w.y - w.fh / 2 - (ids[0] === 1565 ? 1.62 : 1)) < 1e-6)
      if (i > 0) {
        const prev = row[i - 1]
        assert.ok(Math.hypot(w.x - prev.x, w.z - prev.z) > (prev.fw + w.fw) / 2, w.inv)
        assert.ok(w.z > prev.z)
      }
    }
  }
})
