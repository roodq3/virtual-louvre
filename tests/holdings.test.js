import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { stats, extraRecords, enrich, historicalText } from '../src/catalog/holdings.js'
import { prepare, searchEntries } from '../src/catalog/archive.js'
import { works } from '../src/catalog/gallery.js'
import { introduction } from '../src/ui/terms.js'

const read = (k) => JSON.parse(gunzipSync(readFileSync('public/' + k + '.json.gz')))
test('Every ARK in the full index resolves to exactly one original local record', async () => {
  const data = prepare(read('archive'))
  const payload = read('catalog/search')
  assert.equal(payload.sourceSHA256, data.sourceSHA256)
  data.extra = await extraRecords(payload, new Map(works.map((w) => [w.ark, w])), () => {})
  const search = (scope = '', q = '', d = '') => searchEntries(data, scope, '', q, d)
  const all = search()
  assert.equal(all.length, 250769)
  const filtered = (access, scope = '') => searchEntries(data, scope, '', '', '', false, access)
  const walk = filtered('walk')
  assert.equal(walk.length, 2357)
  assert.equal(new Set(walk.map((w) => w.ark)).size, 2357)
  const local = filtered('local')
  assert.equal(local.length, 13908)
  const withImages = searchEntries(data, '', '', '', '', true)
  assert.equal(withImages.length, 243163)
  assert.deepEqual(
    searchEntries(data, '', '', '', '', true, 'local').map((w) => w.ark),
    local.map((w) => w.ark),
  )
  const recovered = withImages.filter((w) => !w.imageCount && !w.images?.length)
  assert.equal(recovered.length, 5)
  assert.ok(recovered.some((w) => w.ark === 'cl010009291'))
  assert.equal(filtered('walk', '1_142').length, 34)
  assert.equal(filtered('local', '1_142').length, 44)
  assert.equal(filtered('walk', '@').length, 2311)
  assert.ok(walk.every((w) => w.selection?.wall || w.item))
  assert.equal(search('@').length, 31152)
  assert.equal(search('?').length, 311)
  assert.equal(search('-').length, 200851)
  assert.equal(search('+').length, 18766)
  assert.equal(search('', '', 'Département des Peintures').length, 10584)
  assert.equal(search('', 'cl010000006')[0].inv, 'E 11589')
  assert.ok(search('-', 'E11589').some((w) => w.ark === 'cl010000006'))
  assert.ok(search('+', 'Champollion').some((w) => w.ark === 'cl010000738'))
  assert.equal(search('', '711厅').length, 44)
  assert.equal(search('', '705厅 中央柜1').length, 61)
  assert.equal(search('', 'cl010533481').length, 1)
  const byArk = new Map(all.map((w) => [w.ark, w]))
  assert.equal(byArk.size, all.length)
  const parts = readdirSync('public/catalog').filter((f) => f.startsWith('cl'))
  assert.equal(parts.length, stats.partitions)
  let linked = 0,
    photos = 0
  for (const f of parts) {
    const source = read('catalog/' + f.split('.')[0])
    for (const [ark, j] of Object.entries(source)) {
      assert.ok(f.startsWith(ark.slice(0, -3)))
      assert.equal(ark, j.arkId)
      assert.equal(Object.keys(j).length, 44, ark)
      const row = byArk.get(ark)
      assert.equal(row.place.room, j.room)
      assert.equal(
        row.place.location,
        row.place.room ? j.currentLocation : j.currentLocation.trim().replace(/\s+/g, ' '),
      )
      const w = enrich(row, j)
      assert.equal(w.images.length, j.image.length, ark)
      linked += +!!w.images.length
      photos += w.images.length
      const t = (cn) => cn
      assert.ok(introduction(w, t, (a) => a[0]).length)
      assert.equal(typeof historicalText(j, t, (s) => String(s)), 'string')
      byArk.delete(ark)
    }
  }
  assert.equal(byArk.size, 0)
  assert.equal(linked, 243158)
  assert.equal(photos, 542022)
})
