import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { byObject, pinGroups, hasAlbum } from '../src/ui/caseAlbum.js'
import albums from '../src/catalog/casePhotographs.json' with { type: 'json' }
import notes from '../src/rooms/crafts/craftReadings.json' with { type: 'json' }
import { catalogueCase, showcase } from '../src/shared/cabinets.js'

test('334. Dated installation views point to distinct, readable records in the photographed case', () => {
  const { rows } = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const refs = new Map(rows.map((r) => [r.ark, r.ref]))
  assert.equal(byObject.size, 165)
  assert.equal(hasAlbum('334-7'), false)
  for (const [id, { first, plates }] of Object.entries(albums)) {
    assert.equal(hasAlbum(id), true)
    assert.ok(!showcase(id))
    assert.equal(byObject.get(first), id)
    assert.deepEqual(
      plates.map((p) => p.points.length),
      { 2: [8], 3: [7], 4: [6], 6: [13], 11: [63, 32, 2, 3], 12: [13, 12, 6] }[id.split('-')[1]],
    )
    for (const {
      file,
      source,
      author,
      terms,
      size: [w, h],
      points,
    } of plates) {
      assert.equal(readFileSync('public' + file).readUInt16BE(), 0xffd8)
      assert.ok(author && new URL(source).hostname === 'commons.wikimedia.org')
      assert.equal(new URL(terms).hostname, 'creativecommons.org')
      for (const [ark, x, y, l, t, r, b] of points) {
        assert.equal(refs.get(ark), catalogueCase(id).ref)
        assert.equal(byObject.get(ark), id)
        assert.ok(notes[ark].description.every(Boolean))
        assert.ok(l >= 0 && l < x && x < r && r <= w && t >= 0 && t < y && y < b && b <= h)
        const groups = pinGroups(points, 0.3, ark)
        assert.equal(groups[0].members[0][0], ark)
        assert.deepEqual(new Set(groups.flatMap((g) => g.members)), new Set(points))
        assert.equal(pinGroups(points, 4, ark).length, points.length)
      }
    }
  }
})
