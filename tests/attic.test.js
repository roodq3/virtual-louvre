import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { melos, melosOrigin, surrounds } from '../src/rooms/melos/melos.js'
import { athena, athenaOrigin, podia344 } from '../src/rooms/athena/athena.js'
import { sculptureMesh } from '../src/shared/sculptureMesh.js'
import { lagide, lagideOrigin, cases339 } from '../src/rooms/lagide/lagide.js'
import { lagideObject } from '../src/rooms/lagide/lagideObjects.js'
import { pergamon, pergamonOrigin, railRadius } from '../src/rooms/pergamon/pergamon.js'
import { pergamonObject } from '../src/rooms/pergamon/pergamonObjects.js'
import { aigai, aigaiOrigin, stands } from '../src/rooms/aigai/aigai.js'
import { aigaiObject } from '../src/rooms/aigai/aigaiObjects.js'
import { apulia, southItaly, displayRun } from '../src/rooms/apulia/apulia.js'
import { apuliaObject } from '../src/rooms/apulia/apuliaScene.js'
import { monuments, anchor, fixtures } from '../src/rooms/monuments/monuments.js'
import { monumentObject } from '../src/rooms/monuments/monumentScene.js'
import { attic, obstacles, origin } from '../src/rooms/attic/attic.js'
import { atticRoom, atticObject } from '../src/rooms/attic/atticScene.js'
import { navigation } from '../src/core/architecture.js'
import { batch, colored } from '../src/core/scene.js'
import { arrival } from '../src/core/visit.js'
import { caseViews } from '../src/catalog/caseViews.js'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import { byId } from '../src/catalog/gallery.js'
import { inReach, visible, elevation } from '../src/core/walk.js'
import { findRoom } from '../src/core/palace.js'
import { wallViews } from '../src/ui/guide.js'

const img = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = Uint8Array.from(img.data.filter((v, k) => k % 4 === 0))
const scene = new T.Scene(),
  cuts = [],
  tex = () => new T.Texture()
atticRoom(scene, cuts, tex)
const placed = attic.filter((w) => w.wall)
const pics = [
  ...placed.flatMap((w) => atticObject(scene, w, tex)),
  ...melos.map((w) => sculptureMesh(scene, w, tex)),
  ...athena.map((w) => sculptureMesh(scene, w, tex)),
  ...lagide.map((w) => lagideObject(scene, w, tex)),
  ...pergamon.map((w) => pergamonObject(scene, w, tex)),
  ...aigai.map((w) => aigaiObject(scene, w, tex)),
  ...apulia.map((w) => apuliaObject(scene, w, tex)),
  ...monuments.map((w) => monumentObject(scene, w, tex)),
]
batch(scene, [colored], 32)
scene.updateMatrixWorld()
const nav = navigation(0, raster, cuts)
test('The 71 gallery viewpoints select the correct surfaces through the glazing and around the podium', () => {
  const camera = new T.PerspectiveCamera(55, 1.65, 0.05, 250),
    ray = new T.Raycaster()
  assert.equal(placed.length, 10)
  assert.equal(monuments.length, 13)
  assert.equal(apulia.length, 5)
  assert.equal(aigai.length, 18)
  assert.equal(pergamon.length, 10)
  assert.equal(lagide.length, 4)
  assert.equal(athena.length, 6)
  for (const w of [
    ...placed,
    ...monuments,
    ...apulia,
    ...aigai,
    ...pergamon,
    ...lagide,
    ...melos,
    ...athena,
  ]) {
    assert.equal(elevation(w), w.y, w.inv)
    const [x, z, a, p] = w.view
    assert.equal(nav.at(x, z)?.key, w.zone.key, w.inv)
    assert.ok(nav.pass(x, z), w.inv + ' viewpoint inside collision')
    const visitor = {
      x,
      z,
      zone: w.zone,
      floor: 0,
      sight: (target) => nav.sight({ x, z }, target),
    }
    assert.ok(inReach(visitor, w) && visible(visitor, w), w.inv)
    camera.position.set(x, 1.65, z)
    camera.rotation.set(p, a, 0, 'YXZ')
    camera.updateMatrixWorld()
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    const hit = ray.intersectObjects(pics, false)[0]
    const visibleObject = ray.intersectObject(scene).find(({ object: o }) => !o.material.transparent)
    assert.equal(hit?.object.userData.art, w.id, w.inv)
    assert.equal(visibleObject?.object.userData.art, w.id, w.inv)
    assert.ok(
      wallViews[w.n].some((photo) => photo[4].some((row) => row[0] === w.id)),
      w.inv,
    )
  }
})
test('Room 346 preserves all 47 Louvre views and original credits, including the returned relief', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const old = rows.filter((r) => places[r.ref].key === '0_7')
  const retained = new Set(attic.map((w) => w.ark))
  assert.equal(old.length, 19)
  const moved = old.filter((r) => !retained.has(r.ark))
  assert.deepEqual(moved.map((w) => w.ark).sort(), ['cl010252497', 'cl010262273'])
  for (const r of moved)
    assert.ok(roomImages[r.ark] && readFileSync('public/objects/' + r.ark + '.jpg').length)
  assert.equal(attic.length, 18)
  assert.deepEqual(
    attic.filter((w) => !old.some((r) => r.ark === w.ark)).map((w) => w.inv),
    ['LP 2647'],
  )
  let total = 0
  for (const w of attic) {
    assert.equal(byId(w.id), w)
    const archived = JSON.parse(
      gunzipSync(readFileSync('public/catalog/' + w.ark.slice(0, -3) + '.json.gz')),
    )[w.ark]
    const views = [w, ...(caseViews[w.ark] || [])]
    assert.deepEqual(
      new Map(views.map((v) => [v.source, v.credit])),
      new Map(archived.image.map((v) => [v.urlImage, v.copyright])),
    )
    assert.equal(views.length, archived.image.length)
    for (const v of views)
      assert.ok(readFileSync('public/' + (v === w ? 'art/' + w.id : 'views/' + v.file) + '.jpg').length)
    total += views.length
  }
  assert.equal(total, 47)
})
test('The cabinets do not obstruct the long axis or any of the five side passages of 0_7', () => {
  const [x, z] = origin
  const zone = findRoom(346, 0)
  assert.equal(nav.at(...arrival(zone, nav)), zone)
  for (const [a, b] of obstacles) assert.ok(!nav.pass(x + a, z + b))
  for (const [a, b, c, d, n] of [
    [11, 2.6, -0.85, 2.6, 347],
    [11, 2.6, 23, 2.6, 343],
    [7.58, 2.6, 7.58, -2.12, 348],
    [2.78, 2.6, 2.78, 6.9, 345],
    [8.16, 2.6, 8.16, 6.9, 345],
    [13.58, 2.6, 13.58, 6.9, 345],
    [20.13, 2.6, 20.13, 8.01, 344],
  ]) {
    for (let i = 0; i <= 160; i++)
      assert.ok(
        nav.pass(x + a + (i * (c - a)) / 160, z + b + (i * (d - b)) / 160),
        'obstruction towards ' + n + ' at ' + i,
      )
    assert.equal(nav.at(x + c, z + d)?.n, String(n))
  }
})
test('Vault and passage are continuous across all six bays, including each transverse arch', () => {
  const [x, z] = origin
  const vertical = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0))
  for (const center of [753.1, 763.9, 765.5, 774.7, 776.3, 785.7, 787.1, 799.3, 800.9]) {
    for (const step of [-0.18, 0.18]) {
      vertical.ray.origin.set(center * 0.65 + step, 1.65, 344 * 0.65)
      const hit = vertical.intersectObject(scene)[0]
      assert.ok(hit.point.y > 6.4, 'vault occludes the top of arch ' + center)
    }
  }
  const rooms = new Set()
  for (let i = 0; i < 234; i++) {
    const a = x + 0.05 + 0.25 * i,
      b =
        z +
        (a > anchor[0] - 0.54 && a < anchor[0] + 7.25
          ? 1.54
          : a > aigaiOrigin[0] + 0.62 && a < aigaiOrigin[0] + 4.94
            ? 1.37
            : Math.abs(a - pergamonOrigin[0]) < 1.98
              ? 1.33
              : Math.abs(a - lagideOrigin[0]) < 1.25
                ? 2.03
                : 3.03)
    assert.ok(nav.pass(a, b), 'blocked at ' + i)
    rooms.add(nav.at(a, b).n)
    vertical.ray.origin.set(a, 1.65, b)
    const roof = vertical.intersectObject(scene).find(({ object: o }) => !o.material.transparent)
    assert.ok(roof && roof.point.y > 4.4 && roof.point.y < 8.62, 'missing soffit at ' + i)
  }
  assert.deepEqual([...rooms], ['346', '343', '342', '341', '340', '339'])
})

test('The two side aisles avoid the central exhibition table and connect both ends of the room', () => {
  const [x, z] = anchor
  const room = findRoom(343, 0)
  const [ax, az] = arrival(room, nav)
  assert.equal(nav.at(ax, az), room)
  assert.ok(nav.pass(ax, az))
  for (const [cx, cz] of fixtures) assert.ok(!nav.pass(x + cx, z + cz))
  for (const k of [-1, 1]) {
    const route = [
      [-0.36, 0],
      [0.41, 0],
      [0.41, 1.61 * k],
      [6.49, 1.61 * k],
      [6.49, 0],
      [8.31, 0],
    ]
    for (let j = 1; j < route.length; j++) {
      const [a, b] = route[j - 1],
        [c, d] = route[j]
      for (let i = 0; i <= 90; i++) {
        const t = i / 90
        assert.ok(
          nav.pass(x + a + t * (c - a), z + b + t * (d - b)),
          'aisle ' + k + ' segment ' + j + ' sample ' + i,
        )
      }
    }
    assert.equal(nav.at(x + 8.31, z)?.n, '342')
  }
})
test('343 retains all 41 historical records with offline photographs, including the four exceptional records', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_6')
  const installed = new Map(monuments.map((w) => [w.ark, w]))
  assert.equal(records.length, 41)
  assert.equal(installed.size, 13)
  let count = 0
  for (const r of records) {
    const w = installed.get(r.ark)
    if (!w) {
      assert.ok(roomImages[r.ark] && readFileSync('public/objects/' + r.ark + '.jpg').length)
      continue
    }
    const catalog = JSON.parse(gunzipSync(readFileSync('public/catalog/' + r.ark.slice(0, -3) + '.json.gz')))[
      r.ark
    ]
    const images = [w, ...(caseViews[w.ark] || [])]
    assert.deepEqual(
      new Map(images.map((v) => [v.source, v.credit])),
      new Map(catalog.image.map((v) => [v.urlImage, v.copyright])),
    )
    for (const v of images)
      assert.ok(readFileSync('public/' + (v === w ? 'art/' + w.id : 'views/' + v.file) + '.jpg').length)
    count += images.length
  }
  assert.equal(count, 56)
  for (const a of ['cl010266753', 'cl010279103', 'cl010437597', 'cl010437598'])
    assert.ok(!installed.has(a) && roomImages[a])
})
test('The 27 South Italian records preserve all 100 photographs including multi-part vessels', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_5')
  const installed = new Map(apulia.map((w) => [w.ark, w]))
  assert.equal(records.length, 27)
  let count = 0
  const catalogs = {}
  for (const r of records) {
    const chunk = r.ark.slice(0, -3)
    const d = (catalogs[chunk] ??= JSON.parse(
      gunzipSync(readFileSync('public/catalog/' + chunk + '.json.gz')),
    ))[r.ark]
    const w = installed.get(r.ark)
    const cover = w || d.image[roomImages[r.ark][2] || 0]
    const shots = [w || { source: cover.urlImage, credit: cover.copyright }, ...(caseViews[r.ark] || [])]
    assert.deepEqual(
      new Map(shots.map((v) => [v.source, v.credit])),
      new Map(d.image.map((i) => [i.urlImage, i.copyright])),
      r.ark,
    )
    for (const image of shots)
      assert.ok(
        readFileSync(
          'public/' + (image.file ? 'views/' + image.file : w ? 'art/' + w.id : 'objects/' + r.ark) + '.jpg',
        ).length,
      )
    if (w) assert.ok(d.currentLocation.endsWith('Vitrine 4'))
    count += shots.length
  }
  assert.equal(count, 100)
})
test('Visitors can follow the run of cases without penetrating the glass or sign', () => {
  const [x, z] = southItaly
  for (const [s, t] of displayRun) assert.ok(!nav.pass(x + s, z + t))
  for (let i = -20; i <= 20; i++) assert.ok(nav.pass(x + i / 10, z + 3.29))
  for (const w of apulia) {
    assert.ok(w.t + w.depth / 2 < 4.78 && w.t - w.depth / 2 > 4.05)
    assert.ok(Math.abs(w.s) + w.width / 2 < 0.74)
    assert.ok(w.base + w.height < (w.shelf ? 2.15 : 1.55))
  }
})
test('The two rim diameters, heights and spans across both handles agree with the catalogue', () => {
  for (const w of apulia.filter((w) => w.shelf)) {
    const sculpture = pics.find((o) => o.userData.art === w.id)
    const g = sculpture.geometry
    g.computeBoundingBox()
    const size = g.boundingBox.getSize(new T.Vector3())
    assert.ok(Math.abs(w.width - size.x) < 0.005, w.inv + ' handle span ' + size.x)
    assert.ok(Math.abs(w.depth - size.z) < 0.001, w.inv + ' diameter ' + size.z)
    assert.ok(Math.abs(w.height - size.y) < 0.002, w.inv + ' height ' + size.y)
  }
})

test('341 has clear north and south routes all the way between 342 and 340, without targeting through the island', () => {
  const [x, z] = aigaiOrigin,
    zone = findRoom(341, 0)
  const [ax, az] = arrival(zone, nav)
  assert.equal(nav.at(ax, az), zone)
  assert.ok(nav.pass(ax, az))
  for (const [u, v] of stands) assert.ok(!nav.pass(x + u, z + v))
  for (const sign of [-1, 1]) {
    const path = [
      [-1.56, 0],
      [0.81, 0],
      [0.81, 1.864 * sign],
      [4.927, 1.864 * sign],
      [4.927, 0],
      [7.72, 0],
    ]
    for (let k = 1; k < path.length; k++) {
      const [u, v] = path[k - 1],
        [a, b] = path[k]
      for (let j = 0; j <= 80; j++)
        assert.ok(
          nav.pass(x + u + ((a - u) * j) / 80, z + v + ((b - v) * j) / 80),
          'route ' + sign + ' at ' + k + ' step ' + j,
        )
    }
  }
  assert.equal(nav.at(x - 1.56, z)?.n, '342')
  assert.equal(nav.at(x + 7.72, z)?.n, '340')
  assert.equal(
    nav.sight(
      { x: x + 2.72, z: z - 2.1 },
      aigai.find((w) => w.id === 1705),
    ),
    false,
  )
})
test('341 preserves all 98 records and 232 locally attributed views under the revised catalogue numbers', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_4')
  assert.equal(records.length, 98)
  const tagged = new Map(aigai.map((w) => [w.ark, w]))
  let count = 0
  for (const r of records) {
    const w = tagged.get(r.ark)
    const list = caseViews[r.ark] || []
    const key = w ? 'art/' + w.id : 'objects/' + r.ark
    assert.ok(readFileSync('public/' + key + '.jpg').length)
    if (!w) assert.ok(roomImages[r.ark])
    for (const v of list) {
      assert.ok(v.credit && v.source.startsWith('https://collections.louvre.fr/'))
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length)
    }
    count += 1 + list.length
  }
  assert.equal(count, 232)
  assert.ok(caseViews.cl010258501[0].source.endsWith('0001354466_OG.JPG'))
  assert.ok(caseViews.cl010258502[0].source.endsWith('0000824845_OG.JPG'))
  assert.equal(caseViews.cl010264062.length, 9)
  assert.ok(tagged.has('cl010253942') && !tagged.has('cl010292579'))
})

test('341 projects the whole photograph within its native aspect, including both edges of each narrow door', () => {
  for (const w of aigai) {
    if (w.id === 1709) {
      assert.equal(w.width, w.diameter)
      assert.ok(Math.abs(w.diameter - 0.357) < 1e-10)
      continue
    }
    const mesh = pics.find((o) => o.userData.art === w.id)
    const { uv } = mesh.geometry.attributes
    const bounds = new T.Box2()
    for (let i = 0; i < uv.count; i++) bounds.expandByPoint(new T.Vector2().fromBufferAttribute(uv, i))
    const size = bounds.getSize(new T.Vector2())
    assert.ok(bounds.min.x >= 0 && bounds.max.x <= 1 && bounds.min.y >= 0 && bounds.max.y <= 1, w.inv)
    if (w.id === 1705 || w.id === 1706) assert.ok(size.x > 0.77 && size.y > 0.91, w.inv)
    if (w.id === 1703) assert.ok(size.x > 0.92 && size.y > 0.68, w.inv)
  }
})

test('340 has all 144 credited plates for its 46 records', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_3')
  assert.equal(records.length, 46)
  const tagged = new Map(pergamon.map((w) => [w.ark, w]))
  let count = 0
  for (const r of records) {
    const w = tagged.get(r.ark)
    const list = caseViews[r.ark] || []
    const key = w ? 'art/' + w.id : 'objects/' + r.ark
    assert.ok(readFileSync('public/' + key + '.jpg').length)
    if (!w) assert.ok(roomImages[r.ark])
    for (const v of list) {
      assert.ok(v.credit && v.source.startsWith('https://collections.louvre.fr/'))
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length)
    }
    count += 1 + list.length
  }
  assert.equal(count, 144)
  assert.equal(
    pergamon.reduce((n, w) => n + 1 + (caseViews[w.ark] || []).length, 0),
    39,
  )
})
test('Both passages around LP 1739 stay open and all directions can select the vase', () => {
  const [x, z] = pergamonOrigin
  const zone = findRoom(340, 0)
  const vase = pergamon[0],
    mesh = pics.find((o) => o.userData.art === vase.id)
  const size = new T.Box3().setFromObject(mesh).getSize(new T.Vector3())
  assert.ok(
    Math.abs(size.x - 1.67) < 0.001 && Math.abs(size.y - 0.975) < 0.001 && Math.abs(size.z - 1.67) < 0.001,
  )
  assert.ok(nav.pass(...arrival(zone, nav)))
  for (let i = 0; i < 144; i++) {
    const a = (i * Math.PI) / 72,
      dx = Math.cos(a),
      dz = Math.sin(a)
    assert.ok(!nav.pass(x + railRadius * dx, z + railRadius * dz))
    const p = { x: x + 2.04 * dx, z: z + 2.04 * dz, floor: 0, zone }
    assert.ok(nav.pass(p.x, p.z) && nav.at(p.x, p.z) === zone)
    assert.ok(visible(p, vase) && inReach(p, vase) && nav.sight(p, vase))
  }
  assert.ok(!nav.sight({ x: x + 0.658, z: z - 2.132 }, pergamon[4]))
  for (const k of [-1, 1]) {
    for (let i = -90; i <= 90; i++) assert.ok(nav.pass(x + 0.05 * i, z + k * 1.83))
  }
})

test('339 includes 263 credited images for all 72 records', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_2')
  assert.equal(records.length, 72)
  const tagged = new Map(lagide.map((w) => [w.ark, w]))
  let count = 0
  for (const r of records) {
    const w = tagged.get(r.ark)
    const list = caseViews[r.ark] || []
    const key = w ? 'art/' + w.id : 'objects/' + r.ark
    assert.ok(readFileSync('public/' + key + '.jpg').length)
    if (!w) assert.ok(roomImages[r.ark])
    for (const v of list) {
      assert.ok(v.credit && v.source.startsWith('https://collections.louvre.fr/'))
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length)
    }
    count += 1 + list.length
  }
  assert.equal(count, 263)
  assert.equal(
    lagide.reduce((n, w) => n + 1 + (caseViews[w.ark] || []).length, 0),
    19,
  )
})
test('The central altar in 339 can be circled and the two entrances stay connected', () => {
  const [x, z] = lagideOrigin
  const zone = findRoom(339, 0)
  const altar = lagide[0],
    mesh = pics.find((o) => o.userData.art === altar.id)
  const size = new T.Box3().setFromObject(mesh, true).getSize(new T.Vector3())
  assert.ok(
    Math.abs(size.x - 0.6) < 0.001 && Math.abs(size.y - 0.685) < 0.001 && Math.abs(size.z - 0.6) < 0.001,
  )
  assert.ok(nav.pass(...arrival(zone, nav)))
  for (const [a, b] of cases339) assert.ok(!nav.pass(x + a, z + b))
  for (let i = 0; i < 144; i++) {
    const a = (i * Math.PI) / 72,
      dx = Math.cos(a),
      dz = Math.sin(a)
    assert.ok(!nav.pass(x + 0.34 * dx, z + 0.34 * dz))
    const p = { x: x + 1.78 * dx, z: z + 1.78 * dz, floor: 0, zone }
    assert.ok(nav.pass(p.x, p.z) && nav.at(p.x, p.z) === zone)
    assert.ok(visible(p, altar) && inReach(p, altar) && nav.sight(p, altar))
  }
  // Test the two corridors independently. The middle is a pier, confirmed
  // by both physicalWalls() and the room IDs in the ground floor map.
  assert.ok(!nav.pass(x - 0.13, z + 5.44))
  for (const side of [-1, 1])
    for (const door of [-1.94, 2.21]) {
      const path = [
        [-5.41, 0],
        [-2.88, 0],
        [-1.51, side * 1.38],
        [1.15, side * 1.38],
        [1.22, 2.43],
        [door, 3.51],
        [door, 6.891],
      ]
      assert.equal(nav.at(x + path[0][0], z)?.n, '340')
      assert.equal(nav.at(x + door, z + 6.891)?.n, '344')
      for (let i = 1; i < path.length; i++) {
        const [a, b] = path[i - 1],
          [c, d] = path[i]
        for (let j = 0; j <= 90; j++)
          assert.ok(nav.pass(x + a + ((c - a) * j) / 90, z + b + ((d - b) * j) / 90), [i, j, door].join('/'))
      }
      const ray = new T.Raycaster(new T.Vector3(x + door, 1.65, z + 3.58), new T.Vector3(0, 0, 1), 0, 2.93)
      assert.ok(!ray.intersectObject(scene).some(({ object }) => !object.material.transparent))
    }
})

test('344 includes 438 credited images for 48 independent records', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_1')
  assert.equal(records.length, 48)
  const tagged = new Map(athena.map((w) => [w.ark, w]))
  let count = 0
  for (const r of records) {
    const w = tagged.get(r.ark)
    const list = caseViews[r.ark] || []
    const key = w ? 'art/' + w.id : 'objects/' + r.ark
    assert.ok(readFileSync('public/' + key + '.jpg').length)
    if (!w) assert.ok(roomImages[r.ark])
    for (const v of list) {
      assert.ok(v.credit && v.source.startsWith('https://collections.louvre.fr/'))
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length)
    }
    count += 1 + list.length
  }
  assert.equal(count, 438)
  assert.equal(
    athena.reduce((n, w) => n + 1 + (caseViews[w.ark] || []).length, 0),
    52,
  )
})
test('Both 339 exits lead past the Athena podium to the openings of 345 and 346', () => {
  const [x, z] = athenaOrigin
  const zone = findRoom(344, 0)
  assert.ok(nav.pass(...arrival(zone, nav)))
  for (const [a, b] of podia344) assert.ok(!nav.pass(x + a, z + b))
  function path(points) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i]
      for (let j = 0; j <= 260; j++)
        assert.ok(
          nav.pass(x + a + ((c - a) * j) / 260, z + b + ((d - b) * j) / 260),
          [a, b, c, d, j].join('/'),
        )
    }
  }
  for (const gate of [2.09, 6.24]) {
    assert.equal(nav.at(x + gate, z - 6.64)?.n, '339')
    for (const sign of [-1, 1]) {
      path([
        [gate, -6.64],
        [gate, 0],
        [-2, 0],
        [-5, sign * 3.26],
        [-12.11, sign * 3.26],
        [-18, 0],
        [-33, 0],
        [-37.1, 0],
      ])
    }
  }
  assert.equal(nav.at(x - 37.1, z)?.n, '345')
  path([
    [-33, 0],
    [-33, -8.5],
  ])
  assert.equal(nav.at(x - 33, z - 8.5)?.n, '346')
  for (const w of athena) {
    const m = pics.find((o) => o.userData.art === w.id)
    m.geometry.computeBoundingBox()
    const dims = m.geometry.boundingBox.getSize(new T.Vector3())
    for (const [j, k] of [
      ['x', 'width'],
      ['y', 'height'],
    ])
      assert.ok(Math.abs(dims[j] - w[k]) < 0.044, w.inv)
    assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite))
  }
})

test('345 keeps the original photograph and 99 museum images for 20 works', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const records = rows.filter((r) => places[r.ref].key === '0_8')
  assert.equal(records.length, 20)
  const tagged = new Map(melos.map((w) => [w.ark, w]))
  let count = 0
  for (const r of records) {
    const w = tagged.get(r.ark)
    const list = caseViews[r.ark] || []
    const key = w ? 'art/' + w.id : 'objects/' + r.ark
    assert.ok(readFileSync('public/' + key + '.jpg').length)
    if (!w) assert.ok(roomImages[r.ark])
    for (const v of list) {
      assert.ok(v.credit && v.source.startsWith('https://collections.louvre.fr/'))
      assert.ok(readFileSync('public/views/' + v.file + '.jpg').length)
    }
    count += 1 + list.length
  }
  assert.equal(count, 100)
  assert.equal(
    melos.reduce((n, w) => n + 1 + (caseViews[w.ark] || []).length, 0),
    47,
  )
})

test('The Venus enclosure is walkable on all four sides from 344 and the three entries from 346', () => {
  const [x, z] = melosOrigin,
    zone = findRoom(345, 0)
  const [a, b] = arrival(zone, nav)
  assert.equal(nav.at(a, b), zone)
  for (const [s, t] of surrounds) assert.ok(!nav.pass(x + s, z + t))
  function walk(...pts) {
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = pts[k - 1],
        [c, d] = pts[k]
      for (let j = 0; j <= 240; j++)
        assert.ok(
          nav.pass(x + a + ((c - a) * j) / 240, z + b + ((d - b) * j) / 240),
          [a, b, c, d, j].join('/'),
        )
    }
  }
  assert.equal(nav.at(x + 10.25, z)?.n, '344')
  walk([10.25, 0], [3.12, 0], [3.12, -2.34], [-3.16, -2.34], [-3.16, 2.34], [3.12, 2.34], [3.12, 0])
  for (const gate of [-5.215, 0.165, 5.585]) {
    assert.equal(nav.at(x + gate, z - 11.7)?.n, '346')
    walk([gate, -11.7], [gate, -2.89], [3.12, -2.89], [3.12, 0])
  }
  for (const w of melos) {
    assert.equal(w.zone, zone)
    const [v, u] = w.view
    if (w.id !== 114) walk([-3.16, -2.34], [-3.16, u - z], [v - x, u - z])
    const mesh = pics.find((p) => p.userData.art === w.id)
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite))
    mesh.geometry.computeBoundingBox()
    const size = mesh.geometry.boundingBox.getSize(new T.Vector3())
    assert.ok(Math.abs(size.y - w.height) < 0.01, w.inv)
  }
  const venus = byId(114)
  assert.equal(venus.fh, 2.04)
  assert.ok(venus.nx > 0.99)
  assert.equal(caseViews[venus.ark].length, 22)
})
