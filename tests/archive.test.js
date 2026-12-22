import test from 'node:test'
import assert from 'node:assert/strict'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import index from '../src/catalog/archiveIndex.json' with { type: 'json' }
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }
import { prepare, searchEntries, archiveCount } from '../src/catalog/archive.js'
import { introduction, bay } from '../src/ui/terms.js'
import { findRoom, zones } from '../src/core/palace.js'
import { objects } from '../src/shared/cabinets.js'
import { works, byId } from '../src/catalog/gallery.js'
import { evidence } from '../scripts/evidence.mjs'
const data = prepare(JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))))
const { rows, places } = data
test('645. Octagonal case filter keeps all eight dated compartments and no other displays', () => {
  const cases = searchEntries(data, '1_133', 'octagon', '', '', false, 'local')
  assert.equal(cases.length, 209)
  assert.equal(new Set(cases.map((w) => w.ref)).size, 8)
  assert.ok(cases.every((w) => w.place.location.includes('Vitrine octogonale')))
})
const zh = (a, b) => a,
  en = (a, b) => b
test('Historical records preserve ARKs, cabinet locations, attributions and ambiguous rooms', () => {
  assert.equal(rows.length, 31152)
  assert.equal(new Set(rows.map((w) => w.ark)).size, 31152)
  assert.equal(rows.filter((w) => w.place.zone).length, 30841)
  assert.equal(rows.filter((w) => w.images.length).length, 31001)
  assert.equal(rows.filter((w) => /^(central|table|wall)?case(ge)?\d/.test(w.place.caseName)).length, 22701)
  assert.equal(rows.filter((w) => w.type).length, 13679)
  assert.equal(rows.filter((w) => w.mat).length, 25947)
  const counts = {}
  for (const w of rows) {
    assert.match(w.ark, /^cl\d{9}$/)
    assert.ok(w.place === places[w.ref] && w.place.room)
    if (w.place.key) {
      const z = w.place.zone
      assert.ok(z && w.place.room.includes(z.wing))
      if (w.place.method === 'number') {
        assert.ok(w.place.room.startsWith('Salle ' + z.n))
        assert.ok(w.place.room.endsWith('Niveau ' + z.level))
      }
      counts[z.key] = (counts[z.key] || 0) + 1
    } else assert.equal(w.place.method, 'unmapped')
    for (const [path, credit] of w.images) {
      assert.match(path, /^(?:large|original)\/\d+\/\d+\/\d+_OG\.JPG$/)
      assert.equal(typeof credit, 'string')
    }
  }
  assert.deepEqual(counts, index.counts)
  assert.equal(zones.filter(archiveCount).length, 380)
  assert.equal(archiveCount(findRoom(711)), 44)
  assert.equal(archiveCount(findRoom(707)), 5)
  assert.equal(rows.filter((w) => w.selection).length, 2144)
  assert.equal(rows.filter((w) => w.selection && w.place.room !== catalogue[w.ark].room).length, 177)
})
test('French and bilingual location searches distinguish inventory numbers, rooms, cases and ARKs', () => {
  const search = (q, k = '') => searchEntries(data, k, '', q)
  for (const q of [
    'INV 779',
    'inv779',
    '蒙娜丽莎',
    'cl010062370',
    'https://collections.louvre.fr/en/ark:/53355/cl010062370.json',
  ]) {
    const results = search(q)
    assert.equal(results.length, 1, q)
    assert.equal(results[0].selection.id, 0)
  }
  assert.equal(search('萨塔姆祈祷像')[0].ark, 'cl010121503')
  assert.equal(search('双人小像', '0_63', '')[0].ref, 1256)
  for (const [q, num] of [
    ['Room 227 case 1', 13],
    ['Room 227 bis case 1', 10],
    ['227厅 展柜8a', 59],
    ['227 bis 厅', 49],
    ['Salle 227 vitrine 8b', 3],
  ]) {
    assert.equal(search(q).length, num, q)
  }
  assert.equal(search('235厅 展柜8').length, 20)
  assert.equal(search('', '?').length, 311)
  assert.equal(search('vitrine 10').length, 788)
  assert.ok(search('Case 10').every((w) => w.place.caseName === 'case10'))
  assert.equal(bay('Hors vitrine', en), 'Outside cases')
  for (const q of ['635厅 展柜10', 'Gallery 635 case 10', 'Salle 635 vitrine 10']) {
    const result = search(q)
    assert.equal(result.length, 1)
    assert.equal(result[0].selection.id, 117)
    assert.equal(searchEntries(data, findRoom(635).key, String(result[0].ref), '').length, 1)
  }
  assert.equal(search('Room 707').length, 5)
  assert.equal(search('INV 779', findRoom(707).key).length, 0)
})
test('The overhead canvas uses the revised dimensions and a clear footprint in room 707', () => {
  const w = byId(534)
  assert.ok(w.ceiling)
  assert.equal(w.width, 3.48)
  assert.equal(w.height, 8.05)
  assert.equal(w.zone, findRoom(707))
  assert.ok(Math.abs(w.view[3]) < 1.47)
  const [x, z, a, b] = w.zone.bounds
  for (const side of [-1, 1]) {
    const l = w.x + (side * w.width) / 2,
      d = w.z + (side * w.height) / 2
    assert.ok(x * 0.65 < l && l < (x + a) * 0.65 && z * 0.65 < d && d < (z + b) * 0.65)
  }
  assert.ok(byId(532).x > byId(533).x && byId(532).nz < 0 && byId(533).nz < 0)
})
test('Visitor introductions stay independent of maintenance notes in both languages', () => {
  const internal =
    /±|误差|估算|建模|未核实|挂位|模型位置|快照|陈列依据|estimated position|allow ±|placement evidence|display reference|approximate plan|historical snapshot|revision date/i
  for (const w of works) {
    for (const text of w.description) assert.doesNotMatch(text, internal)
    if (w.wall) assert.ok(evidence(w, zh)[1])
  }
  for (const w of rows) {
    for (const [t, i] of [
      [zh, 0],
      [en, 1],
    ]) {
      const text = introduction(w, t, (p) => p[i])
      assert.ok(text.length > 5)
      assert.doesNotMatch(text, internal)
    }
  }
  for (const file of ['src/catalog/archive.js', 'src/ui/guide.js', 'src/ui/ui.js', 'src/catalog/hanging.js', 'src/ui/trails.js']) {
    const code = readFileSync(file, 'utf8')
    assert.doesNotMatch(code, internal)
    assert.ok(!code.includes('evidence.mjs'))
  }
})

test('The Apollo archive distinguishes table, central and wall cases and historical groups', () => {
  const z = findRoom(705)
  assert.equal(archiveCount(z), 376)
  const inRoom = rows.filter((w) => w.place.zone === z)
  assert.equal(inRoom.filter((w) => w.selection).length, 40)
  assert.equal(new Set(inRoom.map((w) => bay(w.place.location, zh))).size, 18)
  const ids = (q) => searchEntries(data, '', '', q).map((w) => w.ark)
  for (const q of ['桑西钻石', 'The Sancy diamond']) assert.deepEqual(ids(q), ['cl010100996'])
  for (const [n, queries] of [
    [61, ['705厅 中央柜1', '705厅 1号中央柜', 'Room 705 central case 1', 'Salle 705 vitrine centrale 1']],
    [8, ['705厅 壁柜4', '705厅 壁柜 4 号', 'Room 705 wall case 4', 'Salle 705 vitrine murale 4']],
    [5, ['705厅 桌柜3', '705厅 第3号桌柜', 'Room 705 table case 3', 'Salle 705 vitrine table 3']],
    [16, ['705厅 帝国时期', 'Room 705 Crown jewels Empire']],
  ]) {
    const list = ids(queries[0])
    assert.equal(list.length, n)
    for (const q of queries.slice(1)) assert.deepEqual(ids(q), list, q)
  }
})

test('The maintenance register reconciles historical and installed works by both room and ARK', async () => {
  const { audit } = await import('../scripts/audit.mjs')
  const { pending, counts } = audit(data)
  const installed = new Map(works.filter((w) => w.wall).map((w) => [w.ark, (w.zone || findRoom(711)).key]))
  const pendingArks = new Set(pending.map((row) => row[6]))
  assert.equal(pendingArks.size, pending.length)
  for (const w of rows)
    assert.equal(
      pendingArks.has(w.ark),
      (!installed.has(w.ark) || installed.get(w.ark) !== w.place.key) && !objects.has(w.ark),
    )
  for (const z of zones) {
    const info = counts(z.key)
    assert.equal(info.remaining + info.matched, archiveCount(z))
  }
  assert.equal(counts(undefined).remaining, 311)
  assert.equal(counts(findRoom(705).key).remaining, 336)
  assert.equal(counts(findRoom(914).key).remaining, 2)
  assert.equal(counts(findRoom(707).key).remaining, 0)
  assert.equal(counts(findRoom(710).key).matched, 31)
  assert.equal(counts(findRoom(711).key).matched, 34)
  assert.equal(counts(findRoom(231).key).matched, 207)
  assert.equal(counts(findRoom(232).key).matched, 252)
  assert.equal(counts(findRoom(233).key).matched, 30)
  assert.equal(counts(findRoom(235).key).matched, 48)
  assert.equal(counts(findRoom(236).key).matched, 65)
  assert.equal(counts(findRoom(230).key).matched, 132)
  assert.equal(counts(findRoom(229).key).matched, 70)
  assert.equal(counts(findRoom(228).key).matched, 103)
  assert.equal(counts(findRoom(227).key).matched, 84)
  assert.equal(counts(findRoom(169).key).matched, 9)
  assert.equal(counts(findRoom(160).key).matched, 16)
  assert.equal(counts(findRoom(170).key).matched, 13)
  assert.equal(counts(findRoom(185).key).matched, 2)
  assert.equal(counts('1_166').matched, 1)
  assert.equal(counts('1_167').matched, 4)
  assert.equal(counts('1_83').hasGuide, 45)
  assert.equal(counts('1_84').hasGuide, 64)
  assert.equal(counts('1_83').matched, 18)
  assert.equal(counts('1_84').matched, 47)
  assert.equal(counts('1_86').matched, 1)
  assert.equal(counts('1_88').matched, 14)
  assert.equal(counts('1_87').matched, 8)
  assert.equal(counts('1_89').matched, 1)
  assert.equal(counts('1_90').matched, 6)
  assert.equal(counts('1_91').matched, 9)
  assert.equal(counts('1_92').matched, 22)
  assert.equal(counts('1_93').matched, 21)
  assert.equal(counts('1_94').matched, 12)
  assert.equal(counts('1_95').matched, 9)
  assert.equal(counts('1_96').matched, 16)
  assert.equal(counts('1_97').matched, 11)
  assert.equal(counts('1_100').matched, 12)
  assert.equal(counts('1_102').matched, 2)
  assert.equal(counts('1_101').matched, 7)
  assert.equal(counts('1_103').matched, 13)
  assert.equal(counts('1_104').matched, 19)
  assert.equal(counts('1_105').matched, 7)
  assert.equal(counts('1_108').matched, 5)
  assert.equal(counts('1_107').matched, 10)
  assert.equal(counts('1_85').matched, 4)
  assert.equal(counts('1_81').matched, 50)
  assert.equal(counts('1_82').matched, 43)
  assert.equal(counts('1_79').matched, 26)
  assert.equal(counts('1_80').matched, 1)
  assert.equal(counts('1_78').matched, 25)
  assert.equal(counts('1_77').matched, 23)
  assert.equal(counts('1_76').matched, 26)
  assert.equal(counts('1_75').matched, 27)
  assert.equal(counts('1_74').matched, 31)
  assert.equal(counts('1_71').matched, 19)
  assert.equal(counts('1_72').matched, 19)
  assert.equal(counts('1_70').matched, 13)
  assert.equal(counts('1_69').matched, 16)
  assert.equal(counts('1_68').matched, 16)
  assert.equal(counts('1_66').matched, 28)
  assert.equal(counts('1_73').matched, 20)
  assert.equal(counts('1_67').matched, 25)
  assert.equal(counts('1_130').matched, 17)
  assert.equal(counts('1_129').matched, 6)
  assert.equal(counts('1_117').matched, 12)
  assert.equal(counts('1_116').matched, 3)
  assert.equal(counts('1_115').matched, 7)
  assert.equal(counts('1_114').matched, 8)
  assert.equal(counts('1_113').matched, 21)
  assert.equal(counts('1_133').matched, 4)
  assert.equal(counts('1_112').matched, 14)
  assert.equal(counts('1_111').matched, 31)
  assert.equal(counts('1_110').matched, 27)
  assert.equal(counts('1_109').matched, 17)
  assert.equal(counts('1_106').matched, 3)
  assert.equal(counts(findRoom(327).key).matched, 4)
  assert.equal(counts(findRoom(327).key).hasGuide, 161)
  assert.equal(counts(findRoom(327).key).review, 2)
  assert.equal(counts(findRoom(325).key).hasGuide, 2)
  assert.equal(counts(findRoom(333).key).matched, 7)
  assert.equal(counts(findRoom(334).key).matched, 100)
  assert.equal(counts(findRoom(335).key).matched, 14)
  assert.equal(counts(findRoom(336).key).matched, 13)
  assert.equal(counts(findRoom(337).key).matched, 1)
  assert.equal(counts(findRoom(338, -1).key).matched, 3)
  assert.equal(counts(findRoom(345).key).matched, 5)
  assert.equal(counts(findRoom(344).key).matched, 6)
  assert.equal(counts(findRoom(339).key).matched, 4)
  assert.equal(counts(findRoom(340).key).matched, 10)
  assert.equal(counts(findRoom(341).key).matched, 18)
  assert.equal(counts(findRoom(342).key).matched, 5)
  assert.equal(counts(findRoom(343).key).matched, 13)
  assert.equal(counts(findRoom(346).key).matched, 9)
  assert.equal(counts(findRoom(348).key).matched, 14)
  assert.equal(pending.length, 28499)
})

test('626. A related vase is searchable as a companion without enlarging the June 2025 snapshot', () => {
  const pair = searchEntries(data, '1_91', 'celadon626', '')
  assert.deepEqual(pair.map((p) => p.inv).sort(), ['OA 5497 1', 'OA 5497 2'])
  assert.equal(searchEntries(data, '1_91', '', '').length, 25)
  for (const term of ['cl010114787', 'OA 5497 2'])
    assert.equal(
      searchEntries(data, '', '', term).some((x) => x.ark === 'cl010114787'),
      true,
    )
  assert.ok(!data.rows.some((p) => p.ark === 'cl010114787'))
})

test('627. Separate vitrine and travel case groups without duplicating their parent', () => {
  const kits = searchEntries(data, '1_92', 'kit627', '')
  assert.equal(kits.length, 95)
  assert.equal(kits.filter((w) => w.inv === 'OA 9594').length, 1)
  assert.equal(new Set(kits.map((w) => w.ark)).size, 95)
  assert.deepEqual(
    searchEntries(data, '1_92', 'biscuit627', '')
      .map((w) => w.inv)
      .sort(),
    ['OA 10898', 'OA 11253'],
  )
  assert.equal(searchEntries(data, '1_92', '', '').length, 117)
})

test('628. One writing box links the historic arrangement and the updated case notice', () => {
  const room = (ref) => searchEntries(data, '1_93', ref, '')
  const [box] = room('writing628')
  assert.equal(room('writing628').length, 1)
  assert.equal(box.ark, 'cl010103113')
  assert.equal(room('mounts628').length, 7)
  assert.equal(room('mounts628').filter((w) => w === box).length, 1)
  assert.equal(room('').length, 92)
  assert.equal(room('gold628').length, 25)
  assert.equal(room('watches628').length, 23)
  for (const ref of ['ewers628', 'serpents628', 'vases628', 'birds628', 'ruby628', 'jade628']) {
    assert.equal(room(ref).length, 2, ref)
  }
})

test('629. Three pairs and the tapestry seats have separate room filters', () => {
  const all = searchEntries(data, '1_94', '', '')
  assert.equal(all.length, 23)
  const keys = new Set()
  for (const [ref, n] of [
    ['sofas629', 2],
    ['chairs629', 3],
    ['urns629', 2],
    ['corners629', 2],
  ]) {
    const records = searchEntries(data, '1_94', ref, '')
    assert.equal(records.length, n)
    for (const item of records) {
      assert.ok(all.includes(item))
      keys.add(item.ark)
    }
  }
  assert.equal(keys.size, 9)
})

test('634. Study-gallery updates preserve old references and distinguish letter suffixes', () => {
  const filter = (query, ref = '') => searchEntries(data, '1_102', ref, query, '', true, 'local')
  assert.equal(filter('').length, 691)
  assert.equal(filter('', 'vitrine634_off').length, 4)
  const moved = filter('cl010004397')[0]
  assert.match(moved.place.location, /ge 1$/)
  assert.equal(filter('', '' + moved.ref).length, 359)
  assert.equal(filter('Case ge 1').length, 352)
  assert.equal(filter('Case ge 2').length, 293)
  assert.equal(filter('N 1076').length, 4)
  for (const [k, a] of Object.entries({
    A: 'cl010013681',
    B: 'cl010014703',
    C: 'cl010028057',
    D: 'cl010028806',
  })) {
    for (const q of ['N1076' + k, 'N 1076 ' + k]) {
      assert.deepEqual(
        filter(q).map((w) => w.ark),
        [a],
        q,
      )
    }
  }
})

test('635. Study cases partition the historical records without duplicating merged inventory numbers', () => {
  const filter = (query, ref = '', access = '') => searchEntries(data, '1_101', ref, query, '', false, access)
  assert.equal(filter('').length, 250)
  assert.equal(filter('', '', 'local').length, 244)
  const byCase = (name) => filter('', 'vitrine635_' + name).map((w) => w.ark)
  const first = byCase('ge1')
  const second = byCase('ge2')
  assert.equal(first.length, 169)
  assert.equal(second.length, 18)
  assert.equal(new Set([...first, ...second]).size, 187)
  assert.deepEqual(byCase('study').sort(), [...first, ...second].sort())
  assert.deepEqual(
    filter('E 3023', '', 'local').map((w) => w.ark),
    ['cl010006582'],
  )
})

test('636. Research cases, regular cases and the three notices currently in 337 stay separate', () => {
  const room = (key, search = '') =>
    searchEntries(data, '1_103', key ? 'vitrine636_' + key : '', search, '', false, 'local')
  assert.equal(room('').length, 288)
  const moved = room('moved')
  assert.deepEqual(moved.map((w) => w.inv.split(' / ')[0]).sort(), ['E 3120', 'E 3142', 'E 3145'])
  assert.ok(
    moved.every((w) => /Vitrine ge 2$/.test(w.place.location) && /Salle 337/.test(w.current.location)),
  )
  assert.equal(room('study').length, 173)
  assert.equal(room('ge1').length, 81)
  assert.equal(room('ge2').length, 53)
  assert.equal(room('ge3').length, 38)
  assert.equal(room('1').length, 2)
  const subjects = room('2')
  assert.equal(subjects.length, 7)
  assert.equal(new Set(subjects.map((s) => s.ark)).size, 7)
  assert.equal(room('2', 'E10500')[0].ark, 'cl010011896')
})

test('637. Current case filters keep withdrawn works, the Turin loan and inventory aliases separate', () => {
  const room = (key, search = '') =>
    searchEntries(data, '1_104', key ? 'vitrine637_' + key : '', search, '', false, 'local')
  assert.equal(room('').length, 330)
  assert.equal(room('study').length, 235)
  assert.deepEqual(
    ['ge1', 'ge2', 'ge3'].map((k) => room(k).length),
    [103, 20, 112],
  )
  assert.deepEqual(
    room('off')
      .map((w) => w.current.inv)
      .sort(),
    ['E 1069', 'E 4877'],
  )
  assert.deepEqual(
    room('turin').map((w) => w.current.inv),
    ['E 13988'],
  )
  for (const query of ['E7659', 'E 7166'])
    assert.deepEqual(
      room('2', query).map((w) => w.ark),
      ['cl010009291'],
    )
  assert.equal(room('12', 'N 1147 A')[0].ark, 'cl010009028')
  const present = ['study', 'outside', ...Array.from({ length: 14 }, (_, i) => i + 1)].flatMap((k) => room(k))
  assert.equal(new Set(present.map((w) => w.ark)).size, 327)
})
test('638. Photographic cases, free-standing bust and both numbers for the joined stela', () => {
  const room = (key, query = '') =>
    searchEntries(data, '1_105', 'vitrine638_' + key, query, '', false, 'local')
  assert.equal(room('room').length, 22)
  const cases = ['outside', 1, 2, 3, 4, 5].map((key) => room(key))
  assert.deepEqual(
    cases.map((rows) => rows.length),
    [1, 1, 11, 7, 1, 1],
  )
  assert.equal(new Set(cases.flat().map((w) => w.ark)).size, 22)
  for (const query of ['E14322', 'E14323', 'E 14322 + E 14323'])
    assert.deepEqual(
      room('2', query).map((w) => w.ark),
      ['cl010012850'],
    )
})
test('639. The single-object case and ge 1 are distinct, and only one E 3028 belongs to this room', () => {
  const room = (key, query = '') =>
    searchEntries(data, '1_108', 'vitrine639_' + key, query, '', false, 'local')
  const cases = [1, 3, 'ge1'].map((key) => room(key))
  assert.equal(room('room').length, 61)
  assert.deepEqual(
    cases.map((rows) => rows.length),
    [1, 5, 55],
  )
  assert.equal(new Set(cases.flat().map((w) => w.ark)).size, 61)
  assert.deepEqual(
    room('room', 'E3028').map((w) => w.ark),
    ['cl010013444'],
  )
  assert.deepEqual(
    room('ge1', 'E 25481').map((w) => w.ark),
    ['cl010004194'],
  )
})

test('640. Separate the study gallery and preserve the original room for transfers', () => {
  const room = (key, query = '') =>
    searchEntries(data, '1_107', 'vitrine640_' + key, query, '', false, 'local')
  assert.equal(room('room').length, 108)
  assert.deepEqual(
    [4, 5, 6, 7, 8, 'ge2', 'ge3', 'ceiling', 'floor'].map((k) => room(k).length),
    [1, 3, 1, 3, 3, 12, 72, 6, 3],
  )
  assert.deepEqual(
    room('ge2', 'E 3028').map((w) => w.ark),
    ['cl010030295'],
  )
  const transfers = room('room').filter((w) => w.current && !w.current.location.includes('Salle 640'))
  assert.deepEqual(transfers.map((w) => w.current.location.match(/Salle (\d+)/)[1]).sort(), [
    '317',
    '644',
    '644',
  ])
})

test('231. Each of the 63 burial goods has searchable bilingual copy and an individual Louvre record', async () => {
  const { caseNote, caseTitle } = await import('../src/catalog/caseNotes.js')
  const { default: notes } = await import('../src/rooms/susa/susaBurialNotes.json', { with: { type: 'json' } })
  const { default: images } = await import('../src/catalog/caseImages.json', { with: { type: 'json' } })
  const key = findRoom(231).key
  const group = rows.filter((w) => w.ref === 1272)
  assert.equal(group.length, 63)
  assert.deepEqual(
    Object.keys(notes).sort(),
    group
      .filter((w) => !w.item)
      .map((w) => w.ark)
      .sort(),
  )
  const copies = new Set()
  for (const w of group) {
    assert.equal(w.place.key, key)
    const title = w.item?.title || caseTitle(w.ark)
    const desc = w.item?.description || caseNote(w)
    assert.ok(Math.max(...images[w.ark].slice(0, 2)) >= 1000)
    for (const [i, value] of desc.entries()) {
      assert.ok(
        value.length > 25 &&
          !/推算|定位|误差|还原|开发|坐标|coordinates|calibration|reconstruction/i.test(value),
        w.ark,
      )
      assert.ok(!copies.has(value), w.ark)
      copies.add(value)
      assert.doesNotMatch(title[i], /苏萨出土器物|Object from Susa/)
      assert.ok(
        searchEntries(data, key, '', title[i]).some((r) => r.ark === w.ark),
        title[i],
      )
    }
  }
  assert.equal(copies.size, 126)
  for (const [query, id] of [
    ['SB 13831', '186395'],
    ['羊首形雪花石膏杯', '178008'],
    ['Three-pronged copper object', '186918'],
  ]) {
    assert.ok(
      searchEntries(data, key, '', query).some((r) => r.ark === 'cl010' + id),
      query,
    )
  }
})

test('231. The imports case has 78 readings, with links only where an object is identifiable', async () => {
  const { caseNote, caseTitle } = await import('../src/catalog/caseNotes.js')
  const { default: notes } = await import('../src/rooms/susa/susaImportsNotes.json', { with: { type: 'json' } })
  const group = rows.filter((w) => w.ref === 1271)
  assert.equal(group.length, 78)
  const mounted = group.filter((w) => w.item)
  assert.equal(mounted.length, 27)
  assert.equal(new Set(mounted.map((w) => w.item.detail)).size, 8)
  assert.deepEqual(
    Object.keys(notes).sort(),
    group
      .filter((w) => !w.item)
      .map((w) => w.ark)
      .sort(),
  )
  const texts = new Set()
  for (const row of group) {
    const title = row.item?.title || caseTitle(row.ark)
    const body = row.item?.description || caseNote(row)
    assert.equal(body.length, 2)
    for (const [index, text] of body.entries()) {
      assert.ok(text.length > 20 && !texts.has(text), row.ark)
      assert.doesNotMatch(
        text,
        /开发|坐标|误差|重建|复原|模型|定位|展柜|档案显示|calibration|coordinates|reconstruction/i,
      )
      texts.add(text)
      assert.ok(
        searchEntries(data, findRoom(231).key, '', title[index]).some((r) => r.ark === row.ark),
        title[index],
      )
    }
  }
  assert.equal(texts.size, 156)
  assert.deepEqual(objects.get('cl010128459').mark.slice(0, 2), [620, 488])
  assert.equal(objects.get('cl010128459').title[1], 'Alabaster flask')
  assert.equal(objects.has('cl010479081'), false)
  assert.deepEqual(objects.get('cl010188652').mark.slice(0, 2), [525, 332])
  assert.match(caseTitle('cl010181900')[0], /蝎纹滑石器/)
})
