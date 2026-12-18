import { readPublic } from '../scripts/studioViews.mjs'
import { unplaced } from '../src/rooms/carthage/carthage.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { unplacedCases } from '../src/shared/cabinets.js'
import { cabinets, panels, objects, pick } from '../src/shared/cabinets.js'
import { buildCases } from '../src/shared/caseScene.js'
import images from '../src/catalog/caseImages.json' with { type: 'json' }
import { rooms, navigation } from '../src/core/architecture.js'
import { unit, findRoom } from '../src/core/palace.js'
import { visible, inReach } from '../src/core/walk.js'
import { works, exhibits, byId } from '../src/catalog/gallery.js'

test('Cases match the gallery, original vitrine number, object ARKs and credited views', () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const ids = []
  for (const c of [...cabinets, ...unplacedCases]) {
    const p = places[c.ref],
      group = rows.filter((w) => w.ref === c.ref)
    assert.equal(p.key, c.zone.key)
    assert.match(p.location, new RegExp('Vitrine ' + c.number + '(?: |$)'))
    assert.equal(group.length, c.count)
    for (const o of group) {
      const [w, h, i = 0] = images[o.ark]
      assert.ok(o.images[i]?.[0])
      const small = {
        cl010171505: [640, 436, 1],
        cl010153424: [611, 489, 1],
        cl010187029: [447, 557, 1],
        cl010188675: [558, 480, 1],
        cl010143531: [768, 325, 1],
        cl010123642: [758, 534, 2],
        cl010120574: [660, 918, 6],
        cl010132423: [668, 913, 6],
        cl010132424: [519, 607, 6],
        cl010132483: [839, 943, 2],
        cl010132484: [791, 719, 2],
        cl010132486: [855, 767, 2],
        cl010132487: [823, 959, 2],
        cl010132490: [983, 975, 2],
        cl010132504: [935, 800, 2],
        cl010150358: [871, 703, 2],
        cl010174051: [920, 864, 2],
        cl010174052: [823, 783, 2],
        cl010174064: [888, 880, 2],
        cl010174070: [728, 847, 2],
        cl010174078: [839, 943, 2],
        cl010174079: [951, 800, 2],
        cl010120582: [263, 341, 4],
        cl010120583: [234, 299, 4],
        cl010211581: [373, 616, 13],
        cl010211582: [277, 506, 13],
        cl010211921: [303, 374, 16],
        cl010211922: [178, 283, 16],
        cl010211923: [624, 889, 13],
        cl010211941: [262, 374, 13],
        cl010211961: [333, 436, 13],
        cl010211982: [289, 601, 13],
        cl010212001: [582, 594, 13],
        cl010212029: [346, 604, 13],
        cl010212030: [533, 524, 12],
        cl010212031: [535, 422, 16],
        cl010212032: [532, 350, 11],
        cl010212033: [447, 343, 11],
        cl010212034: [349, 363, 12],
        cl010212035: [298, 346, 13],
        cl010212042: [319, 523, 13],
        cl010212044: [337, 569, 13],
        cl010212061: [241, 422, 13],
        cl010212105: [426, 385, 14],
      }
      if (small[o.ark]) {
        const [cw, ch, photos] = small[o.ark]
        // The fast search index contains the first four URLs. The shard tests check all images.
        assert.deepEqual([w, h, o.images.length], [cw, ch, Math.min(4, photos)], o.ark)
      } else assert.ok(Math.max(w, h) >= 1000, o.ark)
      assert.ok(statSync('public/objects/' + o.ark + '.jpg').size > 1000)
      const item = objects.get(o.ark)
      assert.ok((item?.title || caseTitle(o.ark)).every((s) => s.length > 0))
      assert.ok(
        (item?.description || caseNote(o)).every(
          (s) => s.length > 20 && !/误差|复原|校准|坐标|estimate|reconstruction/i.test(s),
        ),
      )
      ids.push(o.ark)
    }
    if (c.unplaced) continue
    assert.ok(statSync('public' + c.photo).size > 100000)
    for (const item of c.items) {
      assert.ok(group.some((w) => w.ark === item.ark))
      assert.ok(
        item.description.every(
          (s) => s.length > 20 && !/误差|复原|校准|来源|坐标|estimate|reconstruction/i.test(s),
        ),
      )
      assert.ok(!exhibits.some((o) => o.ark === item.ark))
    }
  }
  assert.deepEqual(ids.sort(), Object.keys(images).sort())
  assert.equal(ids.length, 2504)
  assert.equal(objects.size, 851)
  assert.equal(cabinets.length, 40)
  assert.equal(panels.length, 49)
})

test('All detail views and both sides of the Susa I case have walkable approaches and accurate ray picks', () => {
  const raster = PNG.sync.read(readFileSync('public/maps/0.png'))
  const labels = new Uint8Array(raster.width * raster.height)
  for (let i = 0; i < labels.length; i++) labels[i] = raster.data[4 * i]
  const scene = new T.Scene(),
    cuts = []
  rooms(scene, 0, cuts)
  const targets = buildCases(scene, () => new T.Texture())
  const statue = byId(304)
  cuts.push([statue.x, statue.z, 0.316, 0.316])
  const block = new T.Mesh(new T.BoxGeometry(0.55, 1.83, 0.5), new T.MeshBasicMaterial())
  block.position.set(statue.x, 0.915, statue.z)
  scene.add(block)
  scene.updateMatrixWorld()
  const nav = navigation(0, labels, cuts)
  const failures = []
  for (const c of panels) {
    assert.ok(!nav.pass(c.x, c.z))
    for (const w of [c, ...c.items]) {
      const [x, z, yaw, pitch] = w.view
      const player = { floor: 0, zone: c.zone, x, z, sight: (t) => nav.sight({ x, z }, t) }
      if (!nav.pass(x, z) || nav.at(x, z) !== c.zone || !visible(player, w) || !inReach(player, w))
        failures.push('pose ' + w.id)
      const camera = new T.PerspectiveCamera(55, 1.6, 0.08, 80)
      camera.position.set(x, 1.65, z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: 0, y: 0 }, camera)
      const hit = ray.intersectObject(scene).find((i) => !i.object.material.transparent)
      const real = hit?.object.userData.cabinet
      if (real !== c)
        failures.push('case ' + w.id + ' blocked by ' + (hit?.object === block ? '304' : real?.id))
      else if (pick(c, hit.uv, hit.object) !== w)
        failures.push('pick ' + w.id + ' was ' + pick(c, hit.uv, hit.object)?.id)
    }
  }
  assert.equal(new Set(targets.map((x) => x.userData.cabinet)).size, panels.length)
  // The doorway is shown open both from inside 232 and from 233. Check the
  // floor, both wall planes at eye level and the two lanes around the case.
  for (const z of [158.3, 158.7, 159.1]) {
    for (let x = 647; x < 659; x += 0.1) assert.ok(nav.pass(x * unit, z * unit), String([x, z]))
    const ray = new T.Raycaster(new T.Vector3(647 * unit, 1.65, z * unit), new T.Vector3(1, 0, 0), 0, 12 * unit)
    assert.equal(ray.intersectObject(scene).filter((i) => !i.object.material.transparent).length, 0)
  }
  for (const z of [156.1, 160.62])
    for (let x = 657; x < 668; x += 0.1) assert.ok(nav.pass(x * unit, z * unit), String([x, z]))
  // The 2023 island can be circled on all four sides. The cladding of
  // the temporary walls must block the visitor before reaching the masonry.
  for (const z of [157.8, 163.54])
    for (let x = 629.6; x <= 639; x += 0.1) assert.ok(nav.pass(x * unit, z * unit), String([x, z]))
  for (const x of [629.67, 638.34])
    for (let z = 157.8; z < 163.54; z += 0.1) assert.ok(nav.pass(x * unit, z * unit), String([x, z]))
  assert.equal(nav.pass(627.91 * unit, 160.6 * unit), false)
  assert.equal(nav.pass(632.3 * unit, 155.85 * unit), false)
  const sides = panels.filter((c) => c.ref === 1297)
  assert.deepEqual(
    sides.map((c) => c.items.length),
    [23, 19],
  )
  assert.equal(sides[0].zone, findRoom(232))
  assert.equal(sides[0].nz, -sides[1].nz)
  assert.ok(Math.abs(sides[0].z - sides[1].z - sides[0].depth) < 0.001)
  assert.deepEqual(failures, [])
})

test('Location updates remain separate from the dated cabinet reconstruction', async () => {
  const { default: latest } = await import('../scripts/caseLocations.json', { with: { type: 'json' } })
  const { sameCase } = await import('../scripts/caseEvidence.mjs')
  const { rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  assert.deepEqual(Object.keys(latest).sort(), Object.keys(images).sort())
  const different = rows.filter(
    (w) =>
      latest[w.ark] &&
      !sameCase(
        [...cabinets, ...unplacedCases].find((c) => c.ref === w.ref),
        latest[w.ark],
      ),
  )
  assert.equal(different.length, 127)
  const dated = different.filter((w) => objects.has(w.ark))
  assert.equal(dated.length, 34)
  assert.ok(dated.some((w) => w.ark === 'cl010122992' && w.ref === 1296))
  assert.equal(latest.cl010122992.location, 'non exposé')
  assert.equal(different.filter((w) => latest[w.ark].location === 'non exposé').length, 119)
  assert.equal(different.filter((w) => latest[w.ark].location.includes('Bayonne')).length, 6)
  assert.match(latest.cl010122774.location, /V4 MET/)
  assert.ok(different.every((w) => latest[w.ark].date > w.modified))
})

test('Carthage ties thirty independent meshes to dated photographs without inventing a fifth location', () => {
  const zone = findRoom(233)
  const room = panels.filter((c) => c.zone === zone)
  assert.deepEqual(
    room.map((c) => c.items.length),
    [4, 12, 3, 3, 8],
  )
  assert.equal(
    room.filter((c) => !c.back).reduce((n, c) => n + c.count, unplaced.count),
    83,
  )
  assert.equal(unplaced.zone, zone)
  assert.equal(unplaced.view, undefined)
  assert.ok(!room.some((c) => c.ref === unplaced.ref))
  assert.equal(room.flatMap((c) => c.items).filter((w) => w.detail).length, 4)
  assert.equal(objects.get('cl010148111').cabinet.id, '233-3-north')
  for (const [i, c] of room.entries()) {
    const [width, height] = [
      [640, 1024],
      [1024, 896],
      [1536, 768],
      [1536, 768],
      [1024, 768],
    ][i]
    assert.equal(c.imageWidth, width)
    assert.equal(Math.round((c.imageHeight * width) / 1100), height)
  }
  const boy = objects.get('cl010147807')
  assert.deepEqual(
    boy.mark.slice(0, 2).map((v) => Math.round((v * boy.cabinet.imageWidth) / 1100)),
    [225, 717],
  )
  for (const c of room)
    for (const w of c.items) {
      const [u, s, d] = w.shape.at,
        [height, width, thickness] = w.shape.size
      assert.ok(Math.abs(u) + width / 200 < c.width / 2)
      assert.ok(s >= c.sill && s + height / 100 < c.sill + c.height)
      assert.ok(d >= thickness / 200 && d + thickness / 200 < (c.number === 3 ? c.depth / 2 : c.depth))
      assert.ok(w.mark[0] > 0 && w.mark[0] < 1100 && w.mark[1] > 0 && w.mark[1] < (w.detail || c).imageHeight)
      assert.ok(
        w.description.every(
          (v) => !/开发|校正|实景|核对|模型|展柜|坐标|估计|误差|projection|mesh|development/i.test(v),
        ),
      )
    }
})

test('Photograph numbers fit tall crops and stay separated on all dated views', async () => {
  const { markerRadii } = await import('../src/ui/guide.js')
  for (const c of panels) {
    for (const view of new Set(c.items.map((w) => w.detail))) {
      const marks = c.items.filter((w) => w.detail === view).map((w) => w.mark)
      const span = (i) =>
        Math.max(...marks.map((m) => m[i] + m[i + 2])) - Math.min(...marks.map((m) => m[i] - m[i + 2])) + 24
      const width = span(0),
        height = span(1),
        radii = markerRadii(marks, width, height)
      for (const [i, [x, y]] of marks.entries()) {
        if (c.sculpted) assert.ok(radii[i] / Math.max(width / 365, height / 315) >= 8, c.id)
        for (let j = 0; j < i; j++)
          assert.ok(Math.hypot(x - marks[j][0], y - marks[j][1]) > radii[i] + radii[j], c.id)
      }
    }
  }
})

test('Room 235 local views match every URL and credit in the complete catalogue, including images beyond the first four', async () => {
  const { default: independent } = await import('../src/catalog/roomImages.json', { with: { type: 'json' } })
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const z = findRoom(235, 0)
  const all = rows.filter((r) => places[r.ref].key === z.key)
  const photos = new Set(),
    notes = new Set()
  let shard, key
  for (const r of all.sort((a, b) => a.ark.localeCompare(b.ark))) {
    const id = r.ark.slice(0, -3)
    if (id !== key) {
      key = id
      shard = JSON.parse(gunzipSync(readFileSync('public/catalog/' + id + '.json.gz')))
    }
    const catalogue = shard[r.ark].image
    const p = images[r.ark] || independent[r.ark]
    assert.ok(p, r.ark)
    const [url, credit] = r.images[p[2] || 0]
    const list = [
      ['https://collections.louvre.fr/media/cache/' + url, credit, 'public/objects/' + r.ark + '.jpg'],
    ]
    for (const v of caseViews[r.ark] || []) {
      const path = 'public/' + (v.roomPhoto ? 'rooms/' : 'views/') + v.file + '.jpg'
      assert.ok(readPublic(path.slice('public'.length)).length > 1000)
      if (v.source.startsWith('https://collections.louvre.fr/')) list.push([v.source, v.credit, path])
    }
    assert.equal(list.length, catalogue.length, r.ark)
    for (const [i, [src, by, path]] of list.entries()) {
      assert.equal(src, catalogue[i].urlImage)
      assert.equal(by.trim(), catalogue[i].copyright.trim())
      assert.equal(readPublic(path.slice('public'.length)).readUInt16BE(), 0xffd8)
      photos.add(src)
    }
    const item = objects.get(r.ark)
    const description = item?.description || caseNote(r)
    assert.ok((item?.title || caseTitle(r.ark)).every((s) => s.length > 1))
    assert.ok(
      description.every(
        (s) =>
          s.length > 20 && !/开发|推算|偏差|误差|展柜|模型|校准|reconstruction|modelled|coordinates/i.test(s),
      ),
    )
    notes.add(description[0])
    notes.add(description[1])
  }
  assert.equal(all.length, 63)
  assert.equal(photos.size, 218)
  assert.equal(notes.size, 126)
  assert.equal(all.filter((r) => objects.has(r.ark)).length, 48)
  assert.equal(all.filter((r) => images[r.ark]).length, 62)
  assert.equal(all.filter((r) => independent[r.ark]).length, 1)
  assert.ok(!objects.has('cl010121507'))
  assert.ok(!objects.has('cl010147025'))
  assert.equal(objects.get('cl010155636').cabinet.id, '235-9')
})

test('Room 236 retains all 887 distinct credited catalogue views offline, even when the lead photo changed', async () => {
  const { default: independent } = await import('../src/catalog/roomImages.json', { with: { type: 'json' } })
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const z = findRoom(236, 0)
  const all = rows.filter((r) => places[r.ref].key === z.key).sort((a, b) => a.ark.localeCompare(b.ark))
  assert.equal(all.length, 239)
  const seen = new Set()
  let last, part
  for (const r of all) {
    const id = r.ark.slice(0, -3)
    if (last !== id) {
      part = JSON.parse(gunzipSync(readFileSync('public/catalog/' + id + '.json.gz')))
      last = id
    }
    const original = part[r.ark].image
    let first = []
    const selected = byId(660),
      w = selected.ark === r.ark ? selected : objects.get(r.ark)
    if (w?.stele) {
      first = [w, w.reverse].map((d, i) => ({ ...d, path: 'public/art/660' + (i ? 'r' : '') + '.jpg' }))
    } else {
      const [, , index = 0] = images[r.ark] || independent[r.ark]
      const [url, credit] = r.images[index]
      first.push({
        source: 'https://collections.louvre.fr/media/cache/' + url,
        credit,
        path: 'public/objects/' + r.ark + '.jpg',
      })
    }
    const pictures = [
      ...first,
      ...(caseViews[r.ark] || []).map((d) => ({ ...d, path: 'public/views/' + d.file + '.jpg' })),
    ]
    assert.equal(pictures.length, original.length, r.ark)
    for (const photo of pictures) {
      const source = original.find((x) => x.urlImage === photo.source)
      assert.ok(source, photo.source)
      assert.equal(source.copyright.trim(), photo.credit.trim())
      assert.ok(!seen.has(photo.source), r.ark)
      seen.add(photo.source)
      assert.equal(readPublic(photo.path.slice('public'.length)).readUInt16BE(), 0xffd8)
    }
    assert.ok((w?.title || caseTitle(r.ark)).every((s) => s.length > 1))
    assert.ok(
      (w?.description || caseNote(r)).every(
        (s) => s.length > 20 && !/偏差|误差|校准|开发|推算|复原|坐标|reconstruction|calibration/i.test(s),
      ),
    )
  }
  assert.equal(seen.size, 887)
  const ordered = cabinets.filter((c) => c.zone === z).sort((a, b) => a.number - b.number)
  assert.deepEqual(
    ordered.map((c) => [c.count, c.items.length]),
    [
      [30, 8],
      [103, 3],
      [13, 12],
      [12, 11],
      [30, 10],
      [49, 20],
    ],
  )
  assert.ok(!objects.has('cl010171542'))
})

test('Room 230 retains every one of 1,021 views and 307 bilingual entries, including off-display and relocated pieces', async () => {
  const { default: independent } = await import('../src/catalog/roomImages.json', { with: { type: 'json' } })
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const z = findRoom(230, 0)
  const all = rows.filter((r) => places[r.ref].key === z.key).sort((a, b) => a.ark.localeCompare(b.ark))
  assert.equal(all.length, 307)
  const seen = new Set()
  let last, part
  for (const r of all) {
    const id = r.ark.slice(0, -3)
    if (last !== id) {
      part = JSON.parse(gunzipSync(readFileSync('public/catalog/' + id + '.json.gz')))
      last = id
    }
    const original = part[r.ark].image
    let first = []
    const w = exhibits.find((v) => v.ark === r.ark) || objects.get(r.ark)
    if (w?.assyria) first.push({ ...w, path: 'public/art/' + w.id + '.jpg' })
    else {
      const [, , index = 0] = images[r.ark] || independent[r.ark]
      const [url, credit] = r.images[index]
      first.push({
        source: 'https://collections.louvre.fr/media/cache/' + url,
        credit,
        path: 'public/objects/' + r.ark + '.jpg',
      })
    }
    const pictures = [
      ...first,
      ...(caseViews[r.ark] || []).map((d) => ({ ...d, path: 'public/views/' + d.file + '.jpg' })),
    ]
    assert.equal(pictures.length, original.length, r.ark)
    for (const photo of pictures) {
      const source = original.find((x) => x.urlImage === photo.source)
      assert.ok(source, photo.source)
      assert.equal(source.copyright.trim(), photo.credit.trim())
      assert.ok(!seen.has(photo.source), r.ark)
      seen.add(photo.source)
      assert.equal(readPublic(photo.path.slice('public'.length)).readUInt16BE(), 0xffd8)
    }
    assert.ok((w?.title || caseTitle(r.ark)).every((s) => s.length > 1))
    assert.ok(
      (w?.description || caseNote(r)).every(
        (s) => s.length > 20 && !/偏差|误差|校准|开发|推算|复原|坐标|reconstruction|calibration/i.test(s),
      ),
    )
  }
  assert.equal(seen.size, 1021)
  assert.deepEqual(
    cabinets.filter((c) => c.zone === z).map((c) => [c.count, c.items.length]),
    [
      [6, 4],
      [39, 39],
      [53, 1],
      [72, 16],
      [35, 5],
      [59, 42],
    ],
  )
  assert.equal(panels.find((c) => c.id === '230-3-north').items.length, 2)
  assert.equal(exhibits.filter((w) => w.zone === z).length, 23)
  assert.equal(all.filter((o) => independent[o.ark]).length, 20)
})

test('Khorsabad retains every one of 507 credited photographs and 126 bilingual entries', async () => {
  const { default: independent } = await import('../src/catalog/roomImages.json', { with: { type: 'json' } })
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const z = findRoom(229, 0)
  const all = rows.filter((r) => places[r.ref].key === z.key).sort((a, b) => a.ark.localeCompare(b.ark))
  assert.equal(all.length, 126)
  const seen = new Set()
  let last, part
  for (const r of all) {
    const id = r.ark.slice(0, -3)
    if (last !== id) {
      part = JSON.parse(gunzipSync(readFileSync('public/catalog/' + id + '.json.gz')))
      last = id
    }
    const original = part[r.ark].image
    let first = []
    const w = works.find((v) => v.ark === r.ark) || objects.get(r.ark)
    if (w?.n === '229') first.push({ ...w, path: 'public/art/' + w.id + '.jpg' })
    else {
      const [, , index = 0] = images[r.ark] || independent[r.ark]
      const [url, credit] = r.images[index]
      first.push({
        source: 'https://collections.louvre.fr/media/cache/' + url,
        credit,
        path: 'public/objects/' + r.ark + '.jpg',
      })
    }
    const pictures = [
      ...first,
      ...(caseViews[r.ark] || []).map((d) => ({ ...d, path: 'public/views/' + d.file + '.jpg' })),
    ]
    assert.equal(pictures.length, original.length, r.ark)
    for (const photo of pictures) {
      const source = original.find((x) => x.urlImage === photo.source)
      assert.ok(source, photo.source)
      assert.equal(source.copyright.trim(), photo.credit.trim())
      assert.ok(!seen.has(photo.source), r.ark)
      seen.add(photo.source)
      assert.equal(readPublic(photo.path.slice('public'.length)).readUInt16BE(), 0xffd8)
    }
    assert.ok((w?.title || caseTitle(r.ark)).every((s) => s.length > 1))
    assert.ok(
      (w?.description || caseNote(r)).every(
        (s) => s.length > 20 && !/偏差|误差|校准|开发|推算|复原|坐标|reconstruction|calibration/i.test(s),
      ),
    )
  }
  assert.equal(seen.size, 507)
  const installed = exhibits.filter((w) => w.zone === z)
  assert.equal(installed.length, 31)
  assert.equal(installed.filter((w) => w.title[0].includes('翼牛')).length, 5)
  assert.equal(panels.find((c) => c.id === '229-1').items.length, 39)
  assert.deepEqual(
    installed
      .filter((w) => [407, 438, 437, 406, 433].includes(w.id))
      .sort((a, b) => a.z - b.z)
      .map((w) => w.inv),
    ['AO 19882', 'AO 19884', 'AO 19883', 'AO 19878', 'AO 19879'],
  )
})

async function checkRoomCatalogue(z, records, views, roomOnly) {
  const { default: independent } = await import('../src/catalog/roomImages.json', { with: { type: 'json' } })
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const all = rows.filter((r) => places[r.ref].key === z.key).sort((a, b) => a.ark.localeCompare(b.ark))
  assert.equal(all.length, records)
  const seen = new Set()
  let last, part
  for (const r of all) {
    const id = r.ark.slice(0, -3)
    if (last !== id) {
      part = JSON.parse(gunzipSync(readFileSync('public/catalog/' + id + '.json.gz')))
      last = id
    }
    const original = part[r.ark].image
    let first = []
    const w = works.find((v) => v.ark === r.ark) || objects.get(r.ark)
    if (w?.zone === z && !w.cabinet) first.push({ ...w, path: 'public/art/' + w.id + '.jpg' })
    else {
      const [, , index = 0] = images[r.ark] || independent[r.ark]
      const [url, credit] = r.images[index]
      first.push({
        source: 'https://collections.louvre.fr/media/cache/' + url,
        credit,
        path: 'public/objects/' + r.ark + '.jpg',
      })
    }
    const pictures = [
      ...first,
      ...(caseViews[r.ark] || []).map((d) => ({ ...d, path: 'public/views/' + d.file + '.jpg' })),
    ]
    // The high-resolution Commons image of the Code accompanies the 105 Louvre photographs.
    if (w?.id === 116) {
      const hero = pictures.shift()
      assert.match(hero.source, /commons.wikimedia.org/)
      assert.equal(readFileSync(hero.path).readUInt16BE(), 0xffd8)
      assert.equal(pictures.length, 105)
    }
    assert.equal(pictures.length, original.length, r.ark)
    for (const photo of pictures) {
      const source = original.find((x) => x.urlImage === photo.source)
      assert.ok(source, photo.source)
      assert.equal(source.copyright.trim(), photo.credit.trim())
      assert.ok(!seen.has(photo.source), r.ark)
      seen.add(photo.source)
      assert.equal(readPublic(photo.path.slice('public'.length)).readUInt16BE(), 0xffd8)
    }
    assert.ok((w?.title || caseTitle(r.ark)).every((s) => s.length > 1))
    assert.ok(
      (w?.description || caseNote(r)).every(
        (s) => s.length > 20 && !/偏差|误差|校准|开发|推算|复原|坐标|reconstruction|calibration/i.test(s),
      ),
    )
  }
  assert.equal(seen.size, views)
  assert.equal(all.filter((o) => independent[o.ark]).length, roomOnly)
}

test('Room 227 bis has independent case filters, 96 views and no borrowed placement from room 227', async () => {
  const z = findRoom('227 bis')
  assert.equal(z, findRoom(296708))
  assert.equal(z, findRoom('227bis'))
  assert.notEqual(z, findRoom(227))
  assert.equal(exhibits.filter((w) => w.zone === z).length, 0)
  assert.equal(panels.filter((c) => c.zone === z).length, 0)
  assert.deepEqual(
    unplacedCases.filter((c) => c.zone === z).map((c) => c.count),
    [10, 6, 7, 18],
  )
  await checkRoomCatalogue(z, 49, 96, 8)
})

test('Room 228 retains every one of 987 credited photographs and 252 bilingual entries', async () => {
  const z = findRoom(228, 0)
  await checkRoomCatalogue(z, 252, 987, 64)
  const installed = exhibits.filter((w) => w.zone === z)
  assert.equal(installed.length, 16)
  const sides = panels.filter((c) => c.zone === z)
  assert.deepEqual(
    sides.map((c) => c.items.length),
    [15, 7, 11, 6, 16, 14, 13, 5],
  )
  for (const c of sides) {
    const { imageWidth, source, photo } = c
    assert.match(source, /Room_228_of_the_Louvre_display_case_/)
    assert.ok(imageWidth >= 2400 && statSync('public' + photo).size > 400000)
    const other = sides.find((t) => t.ref === c.ref && t !== c)
    assert.equal(c.nz, -other.nz)
    assert.ok(Math.abs(Math.abs(c.z - other.z) - c.depth) < 0.001)
  }
  assert.deepEqual(
    unplacedCases.filter((c) => c.zone === z).map((c) => c.count),
    [25, 18],
  )
})

test('227 keeps all 1,536 credited images and the three subcases of both 5 and 8 distinct', async () => {
  const z = findRoom(291726)
  await checkRoomCatalogue(z, 385, 1536, 7)
  const cases = [...unplacedCases, ...cabinets].filter((c) => c.zone === z)
  assert.equal(cases.length, 21)
  for (const [n, count] of [
    ['5a', 13],
    ['5b', 23],
    ['5c', 18],
    ['8a', 59],
    ['8b', 3],
    ['8c', 3],
  ]) {
    assert.equal(cases.find((c) => c.number === n).count, count)
  }
  assert.deepEqual(
    panels.filter((c) => c.zone === z).map((c) => c.items.length),
    [13, 32, 20, 6, 8],
  )
})

test('All 417 ARKs from Mari have a bilingual reading and a local image, with 809 newly archived museum views', async () => {
  const { rows, places } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { default: room } = await import('../src/catalog/roomImages.json', { with: { type: 'json' } })
  const zone = findRoom(291732),
    records = rows.filter((r) => places[r.ref].key === zone.key)
  assert.equal(records.length, 417)
  const seen = new Set()
  const shards = new Map()
  for (const row of records) {
    const a = row.ark
    const hero = works.find((w) => w.ark === a)
    const item = objects.get(a)
    const lead = images[a] || room[a]
    const mainPath = hero ? 'public/art/' + hero.id + '.jpg' : 'public/objects/' + a + '.jpg'
    assert.equal(readFileSync(mainPath).readUInt16BE(), 0xffd8)
    assert.ok((hero?.title || item?.title || caseTitle(a)).every(Boolean), a)
    assert.ok(
      (hero?.description || item?.description || caseNote(row)).every(
        (t) => t.length > 20 && !/校准|偏差|误差|开发|推算|calibration|reconstruction/i.test(t),
      ),
      a,
    )
    if (![1237, 1281, 1426, 1434, 1277].includes(row.ref)) continue
    const id = a.slice(0, -3)
    if (!shards.has(id))
      shards.set(id, JSON.parse(gunzipSync(readFileSync('public/catalog/' + id + '.json.gz'))))
    const source = shards.get(id)[a].image
    const extra = caseViews[a] || []
    assert.equal(extra.length, source.length - Number(!hero), a)
    for (const [i, img] of source.entries()) {
      const main = lead && i === (lead[2] || 0)
      const v = main
        ? {
            source: 'https://collections.louvre.fr/media/cache/' + row.images[i][0],
            credit: row.images[i][1],
          }
        : extra.find((v) => v.file === a + '-' + i)
      assert.equal(v?.source, img.urlImage, a)
      assert.equal(v.credit.trim(), img.copyright.trim(), a)
      if (!main) assert.equal(readPublic('/views/' + v.file + '.jpg').readUInt16BE(), 0xffd8)
      assert.ok(!seen.has(img.urlImage), a)
      seen.add(img.urlImage)
    }
  }
  assert.equal(seen.size, 809)
  assert.deepEqual(
    unplacedCases.filter((c) => c.zone === zone).map((c) => [c.number, c.count]),
    [
      [2, 54],
      [6, 2],
      [7, 89],
    ],
  )
})
