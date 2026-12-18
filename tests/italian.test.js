import { placement } from '../scripts/evidence.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import * as T from 'three'
import { works, exhibits } from '../src/catalog/gallery.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom } from '../src/core/palace.js'
import { arrival } from '../src/core/visit.js'
import { inReach, visible } from '../src/core/walk.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { wallViews } from '../src/ui/guide.js'
import { rosaHorizon, italianRooms, italianPainting, italianObservations } from '../src/rooms/italian/italianScene.js'
import { italianPoint, italianBenches, westernFloor, drop, flights } from '../src/rooms/italian/italian.js'
import { identifiedPanels, rosaWindows, rosaCornice, east } from '../src/rooms/italian/italian.js'
import { installationSamples, italianDetails, studies } from '../src/rooms/italian/italianDetails.js'

const selected = works.filter((w) => w.id >= 1584 && w.id <= 1624)
const mounted = exhibits.filter((w) => w.italian)
test('Two sides of the stair pier use measured frames and preserve all catalogued images separately', () => {
  assert.deepEqual(
    mounted.map((w) => w.id),
    [
      1584, 1585, 1586, 1587, 1588, 1589, 1590, 1591, 1594, 1595, 1596, 1600, 1601, 1602, 1604, 1605, 1607,
      1608, 1609, 1610, 1611, 1612, 1613, 1614, 1615, 1618, 1623,
    ],
  )
  const images = new Set()
  let matched = 0
  for (const w of selected) {
    const page = JSON.parse(gunzipSync(readFileSync('public/catalog/' + w.ark.slice(0, -3) + '.json.gz')))[
      w.ark
    ]
    const files = [w, ...(caseViews[w.ark] || [])]
    for (const im of files) {
      assert.ok(im.source && im.credit)
      images.add(im.source)
      assert.ok(
        statSync('public/' + (im === w ? 'art/' + w.id : 'views/' + im.file) + '.jpg').size > 12000,
        w.ark,
      )
    }
    for (const im of page.image) {
      assert.ok(
        files.some((v) => v.source === im.urlImage && v.credit === im.copyright),
        w.ark,
      )
      matched++
    }
    if (w.italian) {
      assert.deepEqual([w.fw, w.fh], w.frame)
      if (w.id === 1608) assert.equal(w.frameImage, null)
      else assert.ok(caseViews[w.ark].some((im) => im.file === w.ark + '-' + w.frameImage))
    }
  }
  assert.equal(images.size, 166)
  assert.equal(matched, 151)
  assert.equal(selected.length, 41)
})
test('Wall studies retain their photograph, distinct identifiers and independent bilingual text', () => {
  assert.equal(studies.length, new Set(studies.map((w) => w.id)).size)
  for (const n of [717, 718]) {
    const details = italianDetails.filter((w) => w.zone.n === String(n))
    assert.equal(details.length, n === 717 ? 1 : 0)
    assert.deepEqual(
      wallViews[n]
        .flatMap((entry) => entry[4])
        .map(([id]) => id)
        .sort(),
      mounted
        .filter((w) => w.n === String(n))
        .map((w) => w.id)
        .sort(),
    )
    for (const w of details) {
      assert.ok(w.quad.every((a, i) => a >= 0 && a < w.room.pixels[i % 2]))
      assert.match(w.description[0], /\p{Script=Han}/u)
      assert.ok(w.description[1].length > 45)
      assert.equal(w.room.file, 'denon' + (w.italian === 'east' ? 718 : n))
      if (['left', 'right'].includes(w.italian)) assert.ok(w.station + w.width / 2 < -6.205)
    }
  }
})
const img = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[i * 4])
const scene = new T.Scene(),
  cuts = []
italianRooms(scene, cuts, null)
const nav = navigation(1, raster, cuts)
test('Both stairways are continuous in either direction and the route from 716 stays clear', () => {
  for (const n of [717, 718]) {
    const start = arrival(findRoom(n, 1), nav)
    assert.equal(nav.at(...start)?.n, String(n))
    assert.ok(nav.pass(...start))
  }
  for (const [x, z] of [...italianBenches, [-2.7, 0], [-0.68, 3.42]])
    assert.ok(!nav.pass(...italianPoint(x, z)), [x, z])
  for (const z of [-5.66, 5.66]) {
    let before = -drop
    for (let i = -200; i < 54; i++) {
      const point = italianPoint(i / 20, z)
      assert.ok(nav.pass(...point), [i, z])
      const current = westernFloor(1, ...point)
      assert.ok(current >= before - 1e-8 && current - before < 0.027)
      assert.equal(westernFloor(0, ...point), 0)
      before = current
    }
    assert.equal(before, 0)
    for (let j = 0; j <= flights.count; j++) {
      const p = italianPoint(flights.start + (j * flights.run) / flights.count, z)
      assert.ok(Math.abs(westernFloor(1, ...p) + drop * (1 - j / flights.count)) < 1e-6)
    }
  }
  for (let i = 80; i <= 110; i++) assert.ok(nav.pass(...italianPoint(i / 10, 7.94)), i)
})
test('Every photographed panel and painting has a reachable unobstructed view and can be picked by centre ray', () => {
  const texture = () => new T.Texture()
  const objects = [
    ...mounted.map((w) => italianPainting(scene, w, texture(), texture)),
    ...italianObservations(scene, texture),
  ]
  scene.updateMatrixWorld()
  for (const w of [...mounted, ...italianDetails]) {
    const [x, z, a, t] = w.view,
      zone = nav.at(x, z)
    const p = { zone, floor: 1, x, z, yaw: a, pitch: t }
    assert.equal(zone?.n, w.zone.n, w.id + ' zone')
    assert.ok(nav.pass(x, z), w.id + ' pass')
    assert.ok(nav.sight(p, w) && visible(p, w) && inReach(p, w), w.id + ' visibility')
    const ray = new T.Raycaster(
      new T.Vector3(x, 1.65 + westernFloor(1, x, z), z),
      new T.Vector3(-Math.sin(a) * Math.cos(t), Math.sin(t), -Math.cos(a) * Math.cos(t)),
    )
    const data = ray.intersectObjects(objects, false)[0]?.object.userData
    assert.equal(data?.art ?? data?.study?.id, w.id)
  }
})
test('Eighteen of nineteen photographic observations now resolve to unique paintings on their original walls', () => {
  assert.equal(installationSamples.length, 19)
  assert.equal(Object.keys(identifiedPanels).length, 18)
  assert.equal(new Set(Object.values(identifiedPanels)).size, 18)
  for (const [id, art] of Object.entries(identifiedPanels)) {
    const source = installationSamples.find((w) => w.id === id)
    const work = mounted.find((w) => w.id === art)
    assert.equal(source.italian, work.italian)
    assert.equal(source.zone.n, work.n)
    assert.equal(
      studies.some((w) => w.id === id),
      false,
    )
  }
  assert.deepEqual(
    italianDetails.filter((w) => w.zone.n === '718').map((w) => w.id),
    [],
  )
})
test('The side doors lead to rooms 721 and 728, with complete frames clear of the openings and each other', () => {
  for (const [sign, n] of [
    [-1, '721'],
    [1, '728'],
  ]) {
    for (let i = 52; i <= 96; i++)
      assert.ok(nav.pass(...italianPoint(-5.35, (sign * i) / 10)), String([sign, i]))
    assert.equal(nav.at(...italianPoint(-5.35, sign * 9.3))?.n, n)
  }
  const frames = [...mounted, ...italianDetails].filter((w) => w.zone.n === '718')
  const halfWidth = (w) => (w.fw || w.width) / 2
  const halfHeight = (w) => (w.fh || w.height) / 2
  for (const [i, w] of frames.entries()) {
    const [lo, hi] = w.italian === 'pier' ? [-4.33, 4.33] : [-14.69, -6.205]
    assert.ok(w.station - halfWidth(w) >= lo && w.station + halfWidth(w) <= hi, String(w.id))
    for (const v of frames.slice(i + 1)) {
      if (w.italian !== v.italian) continue
      assert.ok(
        Math.abs(w.station - v.station) >= halfWidth(w) + halfWidth(v) ||
          Math.abs(w.y - v.y) >= halfHeight(w) + halfHeight(v),
        String([w.id, v.id]),
      )
    }
  }
})
test('Juno uses a recessed oval opening within the outer frame and leaves its corners clear', () => {
  const w = mounted.find((w) => w.id === 1608)
  const room = new T.Scene()
  const face = italianPainting(room, w, new T.Texture(), () =>
    assert.fail('No framed photograph of this work'),
  )
  room.updateMatrixWorld()
  const { position, uv } = face.geometry.attributes
  assert.equal(position.count, 128)
  for (let i = 0; i < position.count; i++) {
    const radius = Math.hypot(position.getX(i) / (w.fw / 2), position.getY(i) / (w.fh / 2))
    assert.ok(radius < 0.95 && radius > 0.88)
    assert.ok(uv.getX(i) > 0 && uv.getX(i) < 1 && uv.getY(i) > 0 && uv.getY(i) < 1)
  }
  const pick = (x, y) =>
    new T.Raycaster(
      face.localToWorld(new T.Vector3(x, y, 1)),
      new T.Vector3(-w.nx, 0, -w.nz),
    ).intersectObject(face, false)
  assert.ok(pick(0, 0).length)
  assert.equal(pick(0.42 * w.fw, 0.42 * w.fh).length, 0)
})
test('The six framed paintings on the north wall clear the window casings and cornice', () => {
  const rows = mounted.filter((w) => w.italian === 'north')
  assert.equal(rows.length, 6)
  const spans = [
    [0, rosaWindows[0][0]],
    [rosaWindows[0][1], rosaWindows[1][0]],
    [rosaWindows[1][1], east],
  ]
  for (const [lo, hi] of spans) {
    const pair = rows.filter((w) => w.station >= lo && w.station <= hi).sort((a, b) => a.y - b.y)
    assert.equal(pair.length, 2)
    for (const w of pair) {
      assert.ok(w.station - w.fw / 2 >= lo + 0.04 && w.station + w.fw / 2 <= hi - 0.04, String(w.id))
      assert.ok(w.y + w.fh / 2 < rosaCornice - 0.06)
    }
    assert.ok(pair[0].y + pair[0].fh / 2 < pair[1].y - pair[1].fh / 2)
  }
})
test('The north stair view locates Romanelli and Mola on the opposite wall of 717', () => {
  const [file, , , , points, focus] = wallViews[717][1]
  assert.equal(file, 'denon718')
  assert.deepEqual(
    points.map(([id]) => id),
    [1618, 1623],
  )
  for (const [id, u, v] of points) {
    const w = mounted.find((w) => w.id === id)
    assert.equal(w.zone.n, '717')
    assert.equal(w.italian, 'east')
    assert.ok(u > focus[0] && u < focus[0] + focus[2] && v > focus[1] && v < focus[1] + focus[3])
    assert.ok(!wallViews[718].some((entry) => entry[4].some(([key]) => id === key)))
  }
})

test('Maintenance labels distinguish each window bay and the rows on both sides of the landing', () => {
  const locate = (id) =>
    placement(
      mounted.find((w) => w.id === id),
      (zh) => zh,
    )
  assert.deepEqual([1611, 1612, 1613, 1591, 1614, 1615, 1618, 1623].map(locate), [
    '北墙，西窗左侧，上排',
    '北墙，西窗左侧，下排',
    '北窗之间，上排',
    '北窗之间，下排',
    '北墙，东窗右侧，上排',
    '北墙，东窗右侧，下排',
    '东墙，北楼梯对面，上排',
    '东墙，北楼梯对面，下排',
  ])
  assert.deepEqual([1607, 1608, 1609, 1610].map(locate), [
    '北侧墙，下排',
    '北侧墙，上排',
    '北侧墙，下排',
    '南侧墙，上排',
  ])
})

test('A solid east wall hides the distant paintings, while both stairs and the long gallery remain visible', () => {
  const camera = new T.PerspectiveCamera(55, 1220 / 730, 0.08, 245)
  function range([x, z, yaw, pitch]) {
    camera.position.set(x, 1.65, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const depth = rosaHorizon(camera)
    camera.far = depth
    camera.updateProjectionMatrix()
    return depth
  }
  for (const [fov, aspect] of [
    [55, 1220 / 730],
    [68, 16 / 9],
    [76, 0.75],
    [68, 21 / 9],
  ]) {
    camera.fov = fov
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    for (const id of [1618, 1623]) assert.equal(range(mounted.find((w) => w.id === id).view), 32)
    for (const z of [7.03, 7.96, 8.9]) {
      const [x0, z0] = italianPoint(5, 0)
      const [x1, z1] = italianPoint(east, z)
      const yaw = Math.atan2(x0 - x1, z0 - z1)
      assert.equal(range([x0, z0, yaw, 0]), 245)
      assert.equal(range([...italianPoint(east - 0.05, z), yaw, 0]), 245)
    }
    for (const z of [-5.3, 5.3]) assert.equal(range([...italianPoint(4, z), Math.PI / 2, 0]), 80)
  }
})
