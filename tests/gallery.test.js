import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { statSync, readFileSync } from 'node:fs'
import { Visitor, visible, allowed, inReach } from '../src/core/walk.js'
import { works, exhibits, room, byId } from '../src/catalog/gallery.js'

test('Bilingual collection and local assets', () => {
  assert.equal(works.length, 2208)
  assert.equal(exhibits.length, 1787)
  assert.equal(new Set(works.map((w) => w.ark)).size, works.length)
  for (const w of works) {
    assert.ok(w.ark && w.source && w.inv && w.lic)
    for (const field of [w.artist, w.title, w.description, w.medium, w.date]) {
      assert.equal(field.length, 2)
      assert.ok(field.every((s) => s.length))
    }
    assert.ok(statSync('public/art/' + w.id + 's.jpg').size > 5000)
    // The museum's first Guimet portrait is a 631 × 650 JPEG. Confirm the
    // original bytes and the accompanying 1457 × 1500 view independently.
    if (
      (w.kingdom && w.id !== 117) ||
      w.amun ||
      w.salt ||
      w.amarna ||
      w.earlyNew ||
      w.middle ||
      w.thinite ||
      w.naqada ||
      w.marie632 ||
      w.louisXVI ||
      w.turkish ||
      w.grog ||
      w.boudoir ||
      w.antoinette ||
      w.weill ||
      w.guerrand ||
      w.auguste ||
      w.schlichting ||
      w.chevreuse ||
      w.luynes ||
      w.riahiTea ||
      w.porcelain ||
      w.breteuil ||
      w.rothschild ||
      w.piranesi ||
      w.abondant ||
      w.louis614 ||
      w.cabinet613 ||
      w.green612 ||
      w.oeben ||
      w.queen610 ||
      w.landau
    ) {
      const row = readFileSync(
        (w.kingdom && w.id !== 117) ||
          w.amun ||
          w.salt ||
          w.amarna ||
          w.earlyNew ||
          w.middle ||
          w.thinite ||
          w.naqada ||
          w.marie632 ||
          w.louisXVI ||
          w.turkish ||
          w.grog ||
          w.boudoir ||
          w.antoinette
          ? 'research/' + w.n + '-covers.csv'
          : 'research/' + (w.riahiTea ? '620-tea' : w.n) + '-plates.csv',
        'utf8',
      )
        .split(/\r?\n/)
        .find((line) => line.includes(',art/' + w.id + '.jpg,'))
      assert.ok(row.includes(',' + w.pixels.join(',') + ','))
      assert.equal(
        createHash('sha256')
          .update(readFileSync('public/art/' + w.id + '.jpg'))
          .digest('hex'),
        row.split(',').at(-1),
      )
      continue
    }
    if (w.id === 1724) {
      const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
      assert.equal(
        hash('public/art/1724.jpg'),
        '56d927594eb0178329b9d3688f58dc9fcba540edafb4127d89284fdab3e4274d',
      )
      assert.equal(
        hash('public/views/cl010277168-1.jpg'),
        '906ef578b7f54012456d54b64ca0bfcd996c2fd16bd1a14d99b2e9217daf9301',
      )
      continue
    }
    assert.ok(
      statSync('public/art/' + w.id + '.jpg').size >
        ([1384, 1393, 1394, 1408, 1560, 1561, 1562].includes(w.id) ? 35000 : 50000),
    )
  }
  assert.equal(byId(0).width, 0.534)
  assert.equal(byId(1).height, 6.77)
})
test('711. Every selected work has a legal unobstructed viewpoint in reach', () => {
  const p = new Visitor()
  // Wall names and along-wall coordinates are local to each gallery.
  const inStates = exhibits.filter((w) => !w.zone)
  assert.equal(inStates.length, 38)
  for (const w of inStates) {
    p.go(w.view)
    assert.ok(allowed(p.x, p.z), w.title[1])
    assert.ok(inReach(p, w) && visible(p, w), w.title[1])
    assert.ok(w.y - w.fh / 2 > 0 && w.y + w.fh / 2 < room.height)
    for (const v of inStates) {
      if (v === w || w.wall !== v.wall) continue
      assert.ok(
        Math.abs(w.s - v.s) > (w.fw + v.fw) / 2 || Math.abs(w.y - v.y) > (w.fh + v.fh) / 2,
        w.title[1] + ' overlaps ' + v.title[1],
      )
    }
  }
})
test('Central partition occludes works and blocks visitors on both sides', () => {
  const p = new Visitor()
  assert.ok(!visible(p, byId(64)))
  for (const w of [0, 13]) {
    p.go(byId(w).view)
    p.keys.add('KeyW')
    p.keys.add('ShiftLeft')
    for (let i = 0; i < 50; i++) p.move(0.1, 2)
    assert.ok(allowed(p.x, p.z))
    if (w === 0) assert.ok(p.z > 1.8 && p.z < 2)
    else assert.ok(p.z < -1.6 && p.z > -1.8)
  }
})
test('Both passages around the display are walkable', () => {
  for (const x of [-6.6, 6.6]) {
    const p = new Visitor()
    p.go([x, 5, 0, 0])
    p.keys.add('KeyW')
    for (let i = 0; i < 100; i++) p.move(0.05, 1)
    assert.ok(p.z < -6 && allowed(p.x, p.z))
  }
})

test('Room 711 covers all 44 ARKs and all 361 original photographs with correct credits', async () => {
  const { readFileSync } = await import('node:fs')
  const { gunzipSync } = await import('node:zlib')
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { wallViews } = await import('../src/ui/guide.js')
  const load = (name) => JSON.parse(gunzipSync(readFileSync('public/' + name + '.json.gz')))
  const { rows, places } = load('archive')
  const group = rows.filter((row) => places[row.ref].key === '1_142')
  assert.equal(group.length, 44)
  const files = new Set()
  const photographed = new Set(wallViews[711].flatMap((v) => v[4].map((p) => p[0])))
  assert.deepEqual(photographed, new Set(exhibits.filter((w) => !w.zone).map((w) => w.id)))
  let positioned = 0
  let total = 0
  const shards = new Map()
  for (const row of group) {
    const w = works.find((w) => w.ark === row.ark)
    assert.ok(w && !w.zone)
    if (w.wall) positioned++
    const shard = row.ark.slice(0, -3)
    if (!shards.has(shard)) shards.set(shard, load('catalog/' + shard))
    const record = shards.get(shard)[row.ark]
    const all = [w, ...caseViews[row.ark]]
    total += all.length
    assert.equal(new Set(all.map((v) => v.source)).size, all.length)
    for (const im of record.image) {
      const local = all.find((v) => v.source === im.urlImage)
      assert.equal(local?.credit, im.copyright, row.ark)
      assert.ok(Math.max(...local.pixels) > 0)
      const path = local === w ? 'public/art/' + w.id : 'public/views/' + local.file
      assert.ok(statSync(path + '.jpg').size > 1000)
      files.add(im.urlImage)
    }
  }
  assert.equal(positioned, 34)
  assert.equal(files.size, 361)
  assert.equal(total, 380)
  assert.equal(byId(2).wall, 'reverse')
  assert.equal(byId(73).wall, byId(9).wall)
  assert.equal(byId(73).s, byId(9).s)
  assert.ok(byId(73).y - byId(73).fh / 2 > byId(9).y + byId(9).fh / 2)
  assert.equal(byId(21).wall, 'right')
  assert.ok(byId(9).s < byId(21).s && byId(21).s < byId(60).s)
  assert.equal(byId(55).diameter, 1.09)
  assert.equal(byId(47).diameter, 1.21)
})
