import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PNG } from 'pngjs'
import { navigation } from '../src/core/architecture.js'
import { findRoom, label, unit } from '../src/core/palace.js'
import { arrival, nearest } from '../src/core/visit.js'
import { caseNote, caseTitle } from '../src/catalog/caseNotes.js'
import { campanaRooms, readerAt } from '../src/rooms/campana/campanaScene.js'
import {
  campanaTransfers,
  campanaPlan,
  campanaEntry,
  campanaPhotos,
  campanaBays,
  campanaBay,
  campanaSelection,
} from '../src/rooms/campana/campana.js'
import { prepare, searchEntries } from '../src/catalog/archive.js'
import works from '../src/rooms/campana/campanaNotes.json' with { type: 'json' }
import updates from '../src/rooms/campana/campanaUpdates.json' with { type: 'json' }
import rooms from '../src/catalog/roomImages.json' with { type: 'json' }

const map = PNG.sync.read(readFileSync('public/maps/1.png'))
const raster = new Uint8Array(map.width * map.height)
for (let i = 0; i < raster.length; i++) raster[i] = map.data[i * 4]
const scene = new T.Scene(),
  cuts = []
campanaRooms(scene, cuts, () => new T.Texture())
const nav = navigation(1, raster, cuts)
const range = Object.keys(campanaPlan)

test('Campana has nine clear landings, one continuous enfilade, three marked transfers and solid dividing walls', () => {
  for (const n of range) {
    const zone = findRoom(n)
    assert.match(label(zone)[1], /^Campana Gallery /)
    const [x, z, yaw, pitch] = arrival(zone, nav)
    const [a, b] = campanaEntry(n)
    assert.deepEqual([x, z], [a * unit, b * unit])
    assert.equal(nav.at(x, z), zone)
    for (let y = z; y < 366.1 * unit; y += 0.055) assert.ok(nav.pass(x, y), n + ' ' + y / unit)
    const view = new T.Vector3(0, 0, -1).applyEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
    const r = readerAt(scene, zone, new T.Raycaster(new T.Vector3(x, 1.65, z), view))
    assert.ok(r, n)
    if (n === '651') assert.equal(r.id, 'cl010274654')
    else if (n === '652') assert.equal(r.id, 'cl010269688')
    else if (n === '653') assert.equal(r.id, 'cl010281933')
    else if (n === '654') assert.equal(r.id, 'cl010261519')
    else if (n === '655') assert.equal(r.id, 'cl010255530')
    else assert.match(r.id, /^(index|bay)\d+$/)
  }
  const order = new Set()
  for (let x = 748; x <= 908; x += 0.075) {
    assert.ok(nav.pass(x * unit, 366.1 * unit), x)
    order.add(nav.at(x * unit, 366.1 * unit).n)
  }
  assert.deepEqual([...order], range.slice().reverse())
  for (const [south, north, x, a, b, far] of campanaTransfers) {
    const edge = campanaPlan[south][2]
    for (let z = edge + 0.39; z <= 366.1; z += 0.087)
      assert.ok(nav.pass(x * unit, z * unit), [x, z].join('/'))
    for (let z = far; z <= edge; z += 0.1) assert.equal(nav.pass(x * unit, z * unit), false)
    for (const [from, to, y] of [
      [south, north, a],
      [north, south, b],
    ]) {
      const zone = nav.at(x * unit, y * unit)
      assert.equal(zone.n, String(from))
      assert.ok(nav.pass(x * unit, y * unit))
      const p = { zone, x: x * unit, z: y * unit, floor: 1 }
      assert.equal(nearest(p)?.zone.n, String(to))
      assert.equal(nearest({ ...p, zone: findRoom(to, 1) }), undefined)
    }
  }
  for (const x of [767, 786.4, 800, 816, 844, 860.5, 875.2, 893.6])
    assert.equal(nav.pass(x * unit, 359.8 * unit), false)
})

test('All dated photo readers and digital case labels can be selected from walkable space', () => {
  const photographed = new Set(),
    bays = new Set()
  for (const n of range) {
    const zone = findRoom(n)
    for (const face of scene.userData.campana[n]) {
      const center = face.getWorldPosition(new T.Vector3()),
        dir = face.getWorldDirection(new T.Vector3())
      // In the two narrow bays the side-wall prints face a central
      // case across an aisle about 1.4 m wide, measured glass to glass.
      const distance = (n === '653' || n === '654') && Math.abs(dir.x) > 0.99 ? 1.15 : 1.8
      const eye = center.clone().addScaledVector(dir, distance)
      eye.y = 1.65
      assert.ok(nav.pass(eye.x, eye.z), n + ' ' + eye.toArray())
      assert.equal(nav.at(eye.x, eye.z), zone)
      const at = (point) => readerAt(scene, zone, new T.Raycaster(eye, point.clone().sub(eye).normalize()))
      const { reader, entries, grid } = face.userData
      assert.equal(reader.zone, zone)
      if (reader.ceiling) {
        assert.equal(nav.pass(center.x, center.z), true)
        eye.z += 0.98
        assert.equal(at(center), reader)
        continue
      }
      assert.equal(nav.pass(center.x, center.z), false)
      if (reader.model) continue
      if (!grid) {
        assert.equal(at(center), reader)
        if (reader.id.startsWith('cl')) photographed.add(reader.id)
        continue
      }
      for (const [i, entry] of entries.entries()) {
        const x = (12 + (1000 * ((i % grid.columns) + 0.5)) / grid.columns) / 1024
        const y =
          (134 + ((grid.height - 152) * (Math.floor(i / grid.columns) + 0.5)) / grid.rows) / grid.height
        const { width, height } = face.geometry.parameters
        const point = face.localToWorld(new T.Vector3((x - 0.5) * width, (0.5 - y) * height, 0))
        assert.equal(at(point), entry)
        bays.add(entry.id)
      }
    }
  }
  assert.equal(photographed.size, 46)
  assert.equal(bays.size, 18 + 23 + 24 + 21 + 21 + campanaBays[652].length)
  for (const [n, photos] of Object.entries(campanaPhotos))
    for (const photo of photos) {
      assert.ok(readFileSync('public/rooms/' + photo.file + '.jpg').length > 1000000)
      for (const [ark, x, y] of photo.marks) {
        assert.ok(photographed.delete(ark))
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
        assert.ok(rooms[ark] && readFileSync('public/objects/' + ark + '.jpg').length > 1000)
      }
    }
  assert.equal(photographed.size, 17)
  for (const ark of photographed) assert.ok(works[ark] && rooms[ark])
})

test('The 196 Campana display groups keep 2,796 distinct records, including the two passage cases', () => {
  const archive = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const arks = new Set(),
    counts = []
  for (const n of range) {
    const zone = findRoom(n)
    const labels = new Set()
    let total = 0
    for (const [ref, place, count] of campanaBays[n]) {
      const tag = campanaBay(place, (_, en) => en)
      assert.notEqual(tag, place)
      assert.notEqual(
        campanaBay(place, (cn) => cn),
        place,
      )
      assert.ok(!labels.has(tag), n + ' ' + tag)
      labels.add(tag)
      const which = campanaSelection('campana' + n + '_' + ref)
      assert.deepEqual(which, { n, ref: String(ref) })
      const result = searchEntries(archive, zone.key, which.ref, '')
      assert.equal(result.length, count)
      for (const w of result) {
        assert.ok(w.place.location.endsWith(place))
        arks.add(w.ark)
        assert.equal(w.current, updates[w.ark])
        assert.notEqual(w.current.location, w.place.location)
        if (works[w.ark]) {
          assert.deepEqual(caseTitle(w.ark), works[w.ark].title)
          assert.deepEqual(caseNote(w), works[w.ark].description)
        }
      }
      total += count
    }
    counts.push(total)
  }
  assert.deepEqual(counts, [222, 216, 178, 169, 228, 442, 452, 563, 326])
  assert.equal(arks.size, 2796)
  assert.equal(Object.values(campanaBays).flat().length, 196)
  assert.equal(Object.values(updates).filter((r) => r.location === 'non exposé').length, 2784)
  assert.equal(Object.keys(updates).length, 2796)
  assert.equal(Object.keys(works).length, 153)
  // An empty inventory in the newer notice must not erase the historical number.
  const cup = searchEntries(archive, '1_124', '', 'CA 4722').find((w) => w.ark === 'cl010251753')
  assert.equal(cup.current.location, 'non exposé')
  assert.equal(cup.current.inv, undefined)
  for (const inv of ['CA 3363', 'CA 3401', 'A 526']) {
    assert.ok(searchEntries(archive, '1_124', '', inv).some((w) => w.ark === 'cl010261032'))
  }
  assert.match(updates.cl010283731.location, /Henri Prades/)
  for (const inv of ['NIII 1680', 'NIII 1572', 'A 433']) {
    assert.ok(searchEntries(archive, '1_125', '', inv).some((w) => w.ark === 'cl010250303'))
  }
  assert.equal(campanaSelection('campana655_1641'), undefined)
  for (const name of ['Case 26', '展柜 26']) assert.equal(searchEntries(archive, '1_119', '', name).length, 2)
})

test('The nine measured vessels fit their 2019 cabinets and can each be picked from the aisle', async () => {
  const { vessels652, kraters651, case26 } = await import('../src/rooms/attic652/attic652.js')
  for (const [n, pottery] of [
    [651, kraters651],
    [652, vessels652],
  ]) {
    const zone = findRoom(n)
    const faces = scene.userData.campana[n].filter((face) => face.userData.reader.model)
    const pins = new Set(campanaPhotos[n].flatMap((photo) => photo.marks.map(([ark]) => ark)))
    assert.equal(faces.length, pins.size)
    for (const { ark, inv, cm, bay: no } of pottery) {
      assert.ok(pins.delete(ark))
      const file = 'public/catalog/' + ark.slice(0, -3) + '.json.gz'
      const record = JSON.parse(gunzipSync(readFileSync(file)))[ark]
      assert.equal(record.objectNumber[0].value, inv)
      assert.ok(record.currentLocation.endsWith('Vitrine ' + no + (n === 651 ? ' centrale' : ' murale')))
      const values = ['Hauteur', 'Diamètre', 'Largeur'].map((name) =>
        record.dimension.find((d) => d.type === name),
      )
      assert.deepEqual(
        values.filter(Boolean).map((d) => {
          assert.equal(d.unit, 'cm')
          return Number(d.value.replace(',', '.'))
        }),
        cm,
      )
      const model = faces.find((face) => face.userData.reader.id === ark)
      const box = new T.Box3().setFromObject(model)
      const center = box.getCenter(new T.Vector3())
      const size = box.getSize(new T.Vector3())
      assert.ok(Math.abs(100 * size.y - cm[0]) < 0.001, inv)
      if (cm[2]) assert.ok(Math.abs(100 * size.x - cm[2]) < 0.01, inv)
      const front = n === 651 ? case26.z * unit + case26.depth / 2 : campanaPlan[n][2] * unit + 0.914
      assert.ok(box.max.z < front && box.min.y > 0.85)
      assert.ok(model.geometry.attributes.position.count > 1000)
      const eye = new T.Vector3(center.x, 1.65, front + 1.035)
      assert.ok(nav.pass(eye.x, eye.z))
      assert.equal(nav.at(eye.x, eye.z), zone)
      const ray = new T.Raycaster(eye, center.clone().sub(eye).normalize())
      assert.equal(readerAt(scene, zone, ray)?.action, 'archive:spot-' + ark, inv)
      assert.ok(campanaBays[n].some(([, label]) => label.startsWith('Vitrine ' + no + ' ')))
      assert.deepEqual(
        model.userData.reader.title,
        works[ark].title.map((t) => t + ' · 2019'),
      )
    }
    assert.equal(pins.size, 0)
  }
  const [x, z] = [case26.x * unit, case26.z * unit]
  assert.equal(nav.pass(x, z), false)
  for (let k = 0; k < 128; k++) {
    const a = (k * Math.PI) / 64
    assert.ok(nav.pass(x + Math.cos(a) * 1.635, z + Math.sin(a) * 1.3), 'case 26 aisle ' + k)
  }
})

test('Both Campana catalogue editions point to one record for renumbered works and respect opt-in plates', async () => {
  const archive = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
  const { default: extra } = await import('../src/rooms/campana/campanaViews.json', { with: { type: 'json' } })
  for (const [room, ark, numbers] of [
    ['1_126', 'cl010252445', ['Cp 12298', 'Cp 12293', 'Cp 12293.1']],
    ['1_126', 'cl010269681', ['Cp Suppl 215', 'Cp Suppl 547', 'F 268']],
    ['1_126', 'cl010273838', ['Cp 3789', 'Cp 3587', 'H 189']],
    ['1_127', 'cl010270047', ['Cp FR 47', 'Cp FR 49', 'G 153.1']],
  ])
    for (const number of numbers)
      assert.equal(searchEntries(archive, room, '', number).filter((w) => w.ark === ark).length, 1, number)
  assert.equal(updates.cl010267972.location, 'Naples (Italie), Museo Archeologico Nazionale')
  const ark = 'cl010250603'
  assert.equal(extra[ark].length, 4)
  assert.equal(searchEntries(archive, '1_126', '', ark, '', true).length, 1)
  assert.equal(searchEntries(archive, '1_126', '', ark, '', false, 'local').length, 0)
  for (const [key, views] of Object.entries(extra)) {
    assert.ok(updates[key])
    assert.equal(new Set(views.map((v) => v.url.split('/').at(-1))).size, views.length)
    for (const v of views) {
      assert.ok(v.url.startsWith('https://collections.louvre.fr/media/'))
      assert.ok(v.credit.trim().length)
    }
  }
})

test('All 20 central case models match the inventory, shelves and photographed sightings in 653 to 655', async () => {
  const { islands } = await import('../src/rooms/campana/campanaCases.js')
  const expected = new Set()
  const loaded = new Map()
  for (const n of ['653', '654', '655']) {
    const marked = new Set(campanaPhotos[n].flatMap(({ marks }) => marks.map(([ark]) => ark)))
    const models = scene.userData.campana[n].filter((x) => x.userData.reader.model)
    assert.deepEqual(new Set(models.map((x) => x.userData.reader.id)), marked)
    assert.equal(models.length, marked.size)
    for (const k of marked) expected.add(k)
  }
  for (const { room, bay, x, z, width, depth, shelf, items } of islands) {
    const zone = findRoom(room),
      cx = x * unit,
      cz = z * unit
    assert.equal(nav.pass(cx, cz), false)
    for (const s of [-1, 1]) {
      for (let i = -20; i <= 20; i++) {
        assert.ok(
          nav.pass(cx + s * (width / 2 + 0.475), cz + (i * (depth / 2 + 0.568)) / 20),
          room + ' / ' + bay + ' side aisle',
        )
        assert.ok(
          nav.pass(cx + (i * (width / 2 + 0.475)) / 20, cz + s * (depth / 2 + 0.568)),
          room + ' / ' + bay + ' end aisle',
        )
      }
    }
    const occupied = []
    for (const { ark, inv, form, h, w, depth: thickness, d, upper, plaque } of items) {
      assert.ok(expected.delete(ark), ark)
      const file = 'public/catalog/' + ark.slice(0, -3) + '.json.gz'
      if (!loaded.has(file)) loaded.set(file, JSON.parse(gunzipSync(readFileSync(file))))
      const data = loaded.get(file)[ark]
      assert.equal(data.objectNumber[0].value, inv)
      assert.ok(
        data.currentLocation.endsWith(
          'Salle ' +
            room +
            ' - Galerie Campana ' +
            label(zone)[1].split(' ').at(-1) +
            ', Vitrine ' +
            bay +
            ' centrale',
        ),
        data.currentLocation,
      )
      const dims = Object.fromEntries(data.dimension.map((f) => [f.type, Number(f.value.replace(',', '.'))]))
      assert.deepEqual(
        [h, w, d, thickness],
        [dims.Hauteur, dims.Largeur, dims['Diamètre'], dims.Epaisseur ?? dims.Profondeur],
      )
      const model = scene.userData.campana[room].find(
        (m) => m.userData.reader.model && m.userData.reader.id === ark,
      )
      const bounds = new T.Box3().setFromObject(model)
      const center = bounds.getCenter(new T.Vector3())
      const size = bounds.getSize(new T.Vector3())
      const clean = model.geometry.clone()
      if (form === 'cup') clean.rotateX(-1.125)
      clean.computeBoundingBox()
      const measure = clean.boundingBox.getSize(new T.Vector3()).multiplyScalar(100)
      assert.ok(Math.abs(measure.y - h) < 0.001, inv + ' height ' + measure.y)
      if (w) assert.ok(Math.abs(measure.x - w) < 0.001, inv + ' width ' + measure.x)
      if (thickness) assert.ok(Math.abs(measure.z - thickness) < 0.001, inv + ' depth ' + measure.z)
      if (d) assert.ok(Math.abs(measure.z - d) < 0.001 || form === 'bearer', inv + ' diameter ' + measure.z)
      clean.dispose()
      assert.ok(bounds.min.x > cx - width / 2 + 0.035 && bounds.max.x < cx + width / 2 - 0.035, inv)
      assert.ok(bounds.min.z > cz - depth / 2 + 0.01 && bounds.max.z < cz + depth / 2 - 0.01, inv)
      if (!plaque) {
        assert.ok(bounds.min.y >= (upper ? shelf : 0.894) - 1e-5, inv)
        assert.ok(bounds.max.y < (upper ? 2.22 : shelf - 0.008), inv)
      }
      for (const other of occupied) assert.ok(!other.intersectsBox(bounds), inv + ' overlap')
      occupied.push(bounds)
      const eye = new T.Vector3(center.x, 1.65, cz + depth / 2 + 1.045)
      assert.equal(nav.pass(eye.x, eye.z), true, inv)
      assert.equal(nav.at(eye.x, eye.z), zone, inv)
      const ray = new T.Raycaster(eye, center.clone().sub(eye).normalize())
      const picked = readerAt(scene, zone, ray)
      assert.equal(picked?.action, 'archive:spot-' + ark, inv)
      assert.equal(picked.bay, bay)
      assert.deepEqual(
        picked.title,
        works[ark].title.map((t) => t + ' · 2019'),
      )
      assert.ok(size.x > 0 && size.y > 0 && size.z > 0)
    }
  }
  assert.equal(expected.size, 0)
})

test('Eight front views stay on the correct side of the glass and select an object in their own case', async () => {
  const { cabinetViews, caseView, islands } = await import('../src/rooms/campana/campanaCases.js')
  const { kraters651, vessels652 } = await import('../src/rooms/attic652/attic652.js')
  assert.equal(cabinetViews.length, 8)
  assert.equal(caseView(654, 16, unit), undefined)
  assert.equal(caseView(655, '', unit), undefined)
  for (const [n, no] of cabinetViews) {
    const zone = findRoom(n)
    const view = caseView(zone.n, String(no), unit)
    assert.deepEqual(arrival(zone, nav, view), view)
    const [x, z, yaw, pitch] = view
    assert.ok(nav.pass(x, z))
    assert.equal(nav.at(x, z), zone)
    const dir = new T.Vector3(0, 0, -1).applyEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
    const seen = readerAt(scene, zone, new T.Raycaster(new T.Vector3(x, 1.65, z), dir))
    const items =
      n === 651
        ? kraters651
        : n === 652
          ? vessels652.filter((v) => v.bay === no)
          : islands.find((i) => i.room === n && i.bay === no).items
    assert.ok(seen?.model && items.some((o) => o.ark === seen.id), n + ' / ' + no + ' ' + seen?.id)
  }
})

test('The gallery layer encloses the nine landings and all doorways without neighbouring galleries', () => {
  const layer = new T.Raycaster()
  layer.layers.set(2)
  layer.far = 119
  const surfaces = []
  scene.traverse((m) => {
    if (!m.isMesh) return
    assert.equal(m.layers.isEnabled(0), true)
    assert.equal(m.layers.isEnabled(2), true)
    if (m.geometry.hasAttribute('finish')) surfaces.push(m)
  })
  assert.ok(surfaces.length > 0)
  const origins = range.flatMap((n) => {
    const [x, z] = campanaEntry(n)
    // 659 ends at the west wall. Stand inside the end bay.
    return [
      [x, z],
      [n === '659' ? 748 : campanaPlan[n][3] + 0.135, 366.1],
    ]
  })
  const leaks = []
  for (const [x, z] of origins) {
    assert.ok(nav.pass(x * unit, z * unit), [x, z].join(','))
    const eye = new T.Vector3(x * unit, 1.65, z * unit)
    for (const pitch of [-1.57, -0.31, 0, 0.28, 1.57]) {
      for (let i = 0; i < 24; i++) {
        const angle = (i * Math.PI) / 12 + 0.001
        layer.set(
          eye,
          new T.Vector3(
            Math.sin(angle) * Math.cos(pitch),
            Math.sin(pitch),
            Math.cos(angle) * Math.cos(pitch),
          ),
        )
        if (!layer.intersectObjects(surfaces, false).length) leaks.push([x, z, i, pitch])
      }
    }
  }
  assert.deepEqual(leaks, [])
})
