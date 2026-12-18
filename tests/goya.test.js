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
import { goyaPoint, goyaAngle, goyaRails, goyaChair } from '../src/rooms/goya/goya.js'
import { goyaRoom, goyaPainting } from '../src/rooms/goya/goyaScene.js'
import { matchGalleryOutput } from '../src/core/galleryLight.js'

const room = findRoom(719, 1)
const art = works.filter((w) => w.zone === room)
const portraits = exhibits.filter((w) => w.zone === room)
test('Goya room shows the four portraits in the photograph, with a complete six-work catalogue', () => {
  assert.deepEqual(
    art.map((w) => w.id),
    [1578, 1579, 1580, 1581, 1582, 1583],
  )
  const ids = portraits.map((w) => w.id)
  assert.deepEqual(ids, [1578, 1579, 1580, 1581])
  assert.deepEqual(
    wallViews[719][0][4].map((m) => m[0]),
    ids,
  )
  let total = 0
  for (const w of art) {
    const page = JSON.parse(gunzipSync(readFileSync('public/catalog/' + w.ark.slice(0, -3) + '.json.gz')))[
      w.ark
    ]
    const images = [w, ...caseViews[w.ark]]
    assert.deepEqual(
      images.map((im) => im.source),
      page.image.map((im) => im.urlImage),
    )
    assert.deepEqual(
      images.map((im) => im.credit),
      page.image.map((im) => im.copyright),
    )
    for (const im of images)
      assert.ok(statSync('public/' + (im === w ? 'art/' + w.id : 'views/' + im.file) + '.jpg').size > 35000)
    total += images.length
  }
  assert.equal(total, 20)
})
test('Goya framed works match the observed corners and use separate uncropped originals for inspection', () => {
  const marks = [
    [
      [140, 230],
      [212, 234],
      [211, 329],
      [139, 331],
    ],
    [
      [328, 246],
      [352, 240],
      [352, 326],
      [329, 320],
    ],
    [
      [477, 220],
      [534, 209],
      [544, 343],
      [483, 336],
    ],
    [
      [596, 189],
      [745, 153],
      [750, 375],
      [595, 352],
    ],
  ]
  const camera = new T.PerspectiveCamera((2 * Math.atan(291 / 500.079) * 180) / Math.PI, 770 / 582, 0.01, 80)
  const [x, z] = goyaPoint(11.7445, 3.2056)
  camera.position.set(x, 1.6139, z)
  camera.rotation.y = Math.PI / 2 + goyaAngle - 0.4551
  camera.updateMatrixWorld()
  const scene = new T.Scene()
  for (const [i, w] of portraits.entries()) {
    const face = goyaPainting(scene, w, new T.Texture(), () => new T.Texture())
    assert.equal(face.userData.art, w.id)
    assert.ok(face.geometry.attributes.uv.array.every((n) => n > 0 && n < 1))
    for (const [j, [u, v]] of [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ].entries()) {
      const p = face.parent.localToWorld(new T.Vector3((u * w.fw) / 2, (v * w.fh) / 2, 0.073)).project(camera)
      const [a, b] = marks[i][j]
      assert.ok(Math.abs((p.x + 1) * 385 - a) < 6.2 && Math.abs((1 - p.y) * 291 - b) < 6.2, [w.id, j])
    }
  }
})
test('The east door opens to 718 and the rail, chair and partition leave four clear approaches', () => {
  const img = PNG.sync.read(readFileSync('public/maps/1.png'))
  const raster = Uint8Array.from({ length: img.width * img.height }, (_, i) => img.data[i * 4])
  const cuts = []
  goyaRoom(new T.Scene(), cuts)
  const nav = navigation(1, raster, cuts)
  assert.equal(nav.at(...arrival(room, nav)), room)
  for (const w of portraits) {
    const [x, z] = w.view,
      p = { zone: room, floor: 1, x, z }
    assert.equal(nav.at(x, z), room)
    assert.ok(nav.pass(x, z) && nav.sight(p, w) && visible(p, w) && inReach(p, w), w.id)
  }
  for (const [x, z] of [...goyaRails, goyaChair, [7.12, 4.52]]) assert.ok(!nav.pass(...goyaPoint(x, z)))
  for (let i = 19; i <= 218; i++) assert.ok(nav.pass(...goyaPoint(i / 10, 2.99)), i)
  assert.equal(nav.at(...goyaPoint(21.8, 2.99)).n, '718')
})
test('Motion and still output apply one display transform, leaving stock shaders alone', () => {
  const scene = new T.Scene()
  goyaRoom(scene, [])
  const stock = new T.MeshBasicMaterial()
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), stock)
  scene.add(mesh)
  const old = stock.version
  matchGalleryOutput(scene)
  scene.traverse(({ material: m }) => {
    if (m?.isShaderMaterial) assert.equal(m.fragmentShader.match(/colorspace_fragment/g)?.length, 1)
  })
  matchGalleryOutput(scene)
  assert.equal(stock.version, old)
})
