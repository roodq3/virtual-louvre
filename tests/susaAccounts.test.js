import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, pick } from '../src/shared/cabinets.js'
import { accountShelves } from '../src/rooms/susa/susaAccounts.js'
import { plainCase } from '../src/rooms/susa/susaCase.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1327)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    plainCase(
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
  return { s, hits, meshes: hits.filter((m) => m.userData.item && !m.userData.companion) }
}
test('Susa accounting cabinet distinguishes the mounted works from the rest of the 100 records', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1327,
  )
  assert.equal(catalogue.length, 100)
  assert.equal(sides.length, 1)
  assert.ok(sides[0].source.endsWith('P7160402.JPG'))
  assert.equal(new Set(all.map((w) => w.ark)).size, 65)
  assert.deepEqual(
    all.filter((w) => !sameCase(w.cabinet, latest[w.ark])).map((w) => w.ark),
    ['cl010176885'],
  )
  const rejected = /坐标|误差|复原|建模|校准|实景|柜位|开发|snapshot|projection|mesh|estimate|reconstruction/i
  for (const w of all) {
    const row = catalogue.find((r) => r.ark === w.ark)
    assert.ok(row)
    const dims = row.dims.map(([_, x]) => parseFloat(x.replace(',', '.'))).sort((a, b) => a - b)
    const [h, width, depth] = w.shape.size
    const id = w.ark.slice(-6)
    const sources = {
      176030: [2.4, 8.2, depth],
      176034: [3, width, depth],
      176193: [h, width, depth, 2.9, 2.2, 1.7],
      196096: [Math.round(h * 10), Math.round(width * 10)],
      177104: [h, Math.round(width * 10)],
      176014: [h, width, 7.6],
      179137: [h, width, depth, 2.5],
      180562: [h],
      175365: [width, depth],
      175536: [width, depth],
      178724: [width, depth],
    }
    const expected = sources[id] || [width, h, depth].slice(0, dims.length)
    assert.deepEqual(
      expected.sort((a, b) => a - b),
      dims,
      w.id,
    )
    for (const line of w.description) assert.ok(line.length > 20 && !rejected.test(line), line)
    assert.equal(w.detail.photo, w.cabinet.photo)
  }
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, 19)
})
test('Susa accounting cabinet mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 65)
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
    assert.ok(inset > 0.027 && side.nz * (side.z - back) < 0.516, w.ark + ' beyond glass')
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.ark)
    assert.ok(Math.abs(at[1] - accountShelves[tier] - (form.lift || 0)) < 1e-6, w.ark)
    const x0 = side.x - b.max.x,
      x1 = side.x - b.min.x
    assert.ok(x0 > -1.366 && x1 < 1.366, w.id + ' ledge')
    if (tier > 0) assert.ok(inset > 0.121, w.id + ' edge')
    assert.ok(b.max.y < (accountShelves[tier + 1] ?? 2.05) - 0.008, w.id + ' shelf')
    for (const [ark, prior] of bounds) assert.ok(!b.intersectsBox(prior), w.ark + ' touches ' + ark)
    bounds.push([w.ark, b])
  }
})
test('The same solid is hit by both the visitor ray and the opaque scene ray at all 66 stops', () => {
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

test('The five impressions and token groups link to their own accession and remain within the cabinet', () => {
  const { hits } = scene()
  const secondary = hits.filter((h) => h.userData.companion)
  assert.equal(secondary.length, 36)
  const c = sides[0],
    bounds = []
  for (const obj of hits.filter((h) => h.userData.item)) {
    const w = obj.userData.item
    const b = new T.Box3().setFromObject(obj, true)
    assert.ok(b.min.y >= accountShelves[w.shape.tier] - 0.00001, w.id)
    assert.ok(
      c.x - b.min.x < 1.366 && b.max.x - c.x < 1.366 && b.min.z - c.z > 0.121 && b.max.z - c.z < 0.518,
      w.id,
    )
    assert.equal(pick(c, {}, obj), w)
    for (const [id, prev] of bounds)
      if (id !== w.id) assert.ok(!b.intersectsBox(prev), w.id + ' touches ' + id)
    bounds.push([w.id, b])
  }
  for (const item of all.filter((w) => w.shape.form.kind === 'roll')) {
    const impression = secondary.find((m) => m.userData.item === item)
    const centre = impression.getWorldPosition(new T.Vector3())
    const origin = new T.Vector3(centre.x, 1.65, item.view[1])
    const ray = new T.Raycaster(origin, centre.sub(origin).normalize())
    assert.equal(ray.intersectObjects(hits, false)[0].object, impression)
  }
})

test('The three marks of SB 6369 are on the left. Only the left fragment of the joint SB 2141 photo is used', () => {
  const entry = (n) => all.find((w) => w.ark === 'cl010' + n)
  assert.ok(entry(180176).shape.at[0] < entry(176885).shape.at[0])
  assert.ok(entry(180176).mark[0] < entry(176885).mark[0])
  assert.ok(entry(178631).mark[0] > entry(122751).mark[0] && entry(178631).mark[0] < entry(177104).mark[0])
  assert.ok(
    entry(176209)
      .shape.form.trace.filter((_, i) => i % 2 === 0)
      .every((x) => x < 100),
  )
})
