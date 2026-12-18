import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, objects, pick } from '../src/shared/cabinets.js'
import { susaShelves } from '../src/rooms/susa/susaIsland.js'
import { susaCase } from '../src/rooms/susa/susaCase.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1297)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    susaCase(
      s,
      c,
      (path) => {
        const map = new T.Texture()
        map.name = path
        return map
      },
      hits,
      (w, h) => new T.PlaneGeometry(w, h),
    )
  s.updateMatrixWorld()
  return { s, hits, meshes: hits.filter((m) => m.userData.item) }
}
test('Susa I separates two dated faces and keeps the displaced and unresolved beakers searchable', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1297,
  )
  assert.equal(catalogue.length, 93)
  assert.equal(sides[0].source.includes('782'), true)
  assert.ok(sides[1].source.endsWith('P7160406.JPG'))
  assert.equal(new Set(all.map((w) => w.ark)).size, 42)
  assert.deepEqual(
    all.filter((w) => !sameCase(w.cabinet, latest[w.ark])).map((w) => w.ark),
    ['cl010122774'],
  )
  assert.ok(!objects.has('cl010122790'))
  const sb3190 = catalogue.find((w) => w.ark === 'cl010122790')
  assert.match(caseTitle(sb3190.ark)[1], /zigzags/)
  assert.match(caseNote(sb3190)[0], /四条并行折线/)
  const rejected = /坐标|误差|复原|建模|校准|实景|柜位|开发|snapshot|projection|mesh|estimate|reconstruction/i
  for (const w of all) {
    const row = catalogue.find((r) => r.ark === w.ark)
    assert.ok(row)
    const dims = row.dims.map(([_, x]) => parseFloat(x.replace(',', '.'))).sort((a, b) => a - b)
    assert.deepEqual(
      w.shape.size.slice(0, 2).sort((a, b) => a - b),
      dims,
      w.ark,
    )
    for (const line of w.description) assert.ok(line.length > 20 && !rejected.test(line), line)
    assert.equal(w.detail.photo, w.cabinet.photo)
  }
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, 5)
})
test('Susa Island mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 42)
  const bounds = []
  for (const obj of meshes) {
    const w = obj.userData.item
    const { size, radians, tier, at, form } = w.shape
    const geometry = obj.geometry.clone().rotateX(-radians)
    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    const actual = box.getSize(new T.Vector3())
    for (const [i, v] of [actual.y, actual.x, actual.z].entries())
      assert.ok(Math.abs(v - size[i] / 100) < 1e-6, w.ark + ' ' + v)
    geometry.dispose()
    assert.equal(obj.material.uniforms.plate.value.name, '/objects/' + w.ark + '.jpg')
    const uv = obj.geometry.attributes.uv
    assert.ok(
      uv.array.every((n) => Number.isFinite(n) && n >= 0 && n <= 1),
      w.ark,
    )
    assert.ok(
      obj.geometry.attributes.coverage.array.some((n) => n > 0.7),
      w.ark,
    )
    const b = new T.Box3().setFromObject(obj, true)
    const side = w.cabinet
    const front = side.nz > 0 ? b.max.z : b.min.z
    const back = side.nz > 0 ? b.min.z : b.max.z
    const inset = side.nz * (side.z - front)
    assert.ok(
      inset > 0.027 &&
        side.nz * (side.z - back) < (Math.abs(at[0]) > 0.95 ? side.depth - 0.025 : side.depth / 2),
      w.ark + ' beyond glass',
    )
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.ark)
    assert.ok(Math.abs(at[1] - susaShelves[tier] - (form.lift || 0)) < 1e-6, w.ark)
    // The two end bays have no shelf above the pedestal. SB 3181
    // straddles the centre line there, beside the end of the divider.
    const end = Math.min(Math.abs(b.min.x - side.x), Math.abs(b.max.x - side.x)) > 0.943
    assert.ok(b.max.y < (end ? 2.049 : susaShelves[tier + 1] || 2.049) - 0.008, w.ark + ' shelf above')
    assert.ok(
      Math.max(Math.abs(b.min.x - side.x), Math.abs(b.max.x - side.x)) < (tier ? 0.941 : 1.379),
      w.ark + ' shelf span',
    )
    assert.ok(Math.abs(at[0]) < (tier ? 0.941 : 1.247))
    for (const [ark, prior] of bounds) assert.ok(!b.intersectsBox(prior), w.ark + ' touches ' + ark)
    bounds.push([w.ark, b])
  }
})
test('The same solid is hit by both the visitor ray and the opaque scene ray at all 44 stops', () => {
  const { s, hits } = scene()
  for (const c of sides)
    for (const w of [c, ...c.items]) {
      const [x, z, yaw, pitch] = w.view
      const direction = new T.Vector3(0, 0, -1).applyEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
      const ray = new T.Raycaster(new T.Vector3(x, 1.65, z), direction)
      const first = ray.intersectObject(s).find((h) => !h.object.material.transparent)
      const hit = ray.intersectObjects(hits, false)[0]
      assert.ok(first.object === hit.object, w.id)
      assert.ok(hit.object.userData.cabinet === c, w.id)
      assert.ok(pick(c, hit.uv, hit.object) === w, w.id)
    }
})
