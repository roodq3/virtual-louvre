import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, pick } from '../src/shared/cabinets.js'
import { sialkEnds, sialkShelves } from '../src/rooms/susa-region/sialk.js'
import { sialkCase } from '../src/rooms/susa/susaCase.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1394)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    sialkCase(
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
test('Sialk distinguishes the mounted works from the rest of the 128 records', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1394,
  )
  assert.equal(catalogue.length, 128)
  assert.equal(sides.length, 1)
  assert.ok(sides[0].source.endsWith('P7160410.JPG'))
  assert.equal(new Set(all.map((w) => w.ark)).size, 41)
  assert.deepEqual(
    all.filter((w) => !sameCase(w.cabinet, latest[w.ark])).map((w) => w.ark),
    [],
  )
  const rejected = /坐标|误差|复原|建模|校准|实景|柜位|开发|snapshot|projection|mesh|estimate|reconstruction/i
  for (const w of all) {
    const row = catalogue.find((r) => r.ark === w.ark)
    assert.ok(row)
    const dims = row.dims.map(([_, x]) => parseFloat(x.replace(',', '.'))).sort((a, b) => a - b)
    const [h, width, depth] = w.shape.size
    const measured = {
      144223: [27.5, h],
      144214: [7.5, h, width],
      144252: [3.7, width, h],
      142547: [8.5, h],
      144232: [10.5, h],
      142322: [depth, h],
      142883: [width],
      154450: [h, depth],
    }
    const expected = measured[w.ark.slice(-6)] || [h, width, ...(dims.length === 3 ? [depth] : [])]
    assert.deepEqual(
      expected.sort((a, b) => a - b),
      dims,
      w.id,
    )
    for (const line of w.description) assert.ok(line.length > 20 && !rejected.test(line), line)
    assert.equal(w.detail.photo, w.cabinet.photo)
  }
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, 11)
})
test('Sialk mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 41)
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
      inset > 0.027 && side.nz * (side.z - back) < (at[0] > 0.56 ? side.depth - 0.025 : 0.631),
      w.ark + ' beyond glass',
    )
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.ark)
    assert.ok(Math.abs(at[1] - sialkShelves[tier] - (form.lift || 0)) < 1e-6, w.ark)
    const x = b.min.x - side.x
    assert.ok(x > (tier ? -1.329 : -1.356) && b.max.x - side.x < sialkEnds[tier], w.id + ' ledge')
    for (let k = tier + 1; k < sialkEnds.length; k++)
      if (x < sialkEnds[k]) assert.ok(b.max.y < sialkShelves[k] - 0.008, w.id + ' level ' + k)
    for (const [ark, prior] of bounds) assert.ok(!b.intersectsBox(prior), w.ark + ' touches ' + ark)
    bounds.push([w.ark, b])
  }
})
test('The same solid is hit by both the visitor ray and the opaque scene ray at all 42 stops', () => {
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
