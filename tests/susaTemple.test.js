import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, pick } from '../src/shared/cabinets.js'
import { templeShelves } from '../src/rooms/susa/susaTemple.js'
import { templeCase } from '../src/rooms/susa/susaCase.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1367)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    templeCase(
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
test('Susa temple distinguishes the mounted works from the rest of the 47 records', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1367,
  )
  assert.equal(catalogue.length, 47)
  assert.equal(sides.length, 2)
  assert.deepEqual(
    sides.map((c) => [c.id, c.items.length, c.nz]),
    [
      ['231-1', 27, -1],
      ['231-1-south', 17, 1],
    ],
  )
  assert.ok(Math.abs(sides[1].z - sides[0].z - sides[0].depth) < 1e-6)
  assert.ok(sides[0].source.includes('P5280658'))
  assert.ok(sides[1].source.endsWith('(1271).jpg'))
  assert.deepEqual(
    catalogue
      .filter((o) => !all.some((w) => w.ark === o.ark))
      .map((o) => o.ark)
      .sort(),
    ['cl010127976', 'cl010128002', 'cl010174498'],
  )
  assert.equal(new Set(all.map((w) => w.ark)).size, 44)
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
    const expected =
      w.ark === 'cl010180340' ? [h, width, depth, 4] : [h, width, ...(dims.length === 3 ? [depth] : [])]
    assert.deepEqual(
      expected.sort((a, b) => a - b),
      dims,
      w.id,
    )
    for (const line of w.description) assert.ok(line.length > 20 && !rejected.test(line), line)
    assert.equal(w.detail.photo, w.cabinet.photo)
  }
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, c.back ? 6 : 9)
})
test('Susa temple mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 54)
  const bounds = []
  for (const obj of meshes) {
    const w = obj.userData.item
    const { size, radians, tier, at, form } = w.shape
    if (obj.userData.companion) continue
    const geometry = obj.geometry.clone().rotateX(-radians)
    if (form.yaw) geometry.rotateY((-form.yaw * Math.PI) / 180)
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

    assert.ok(inset > 0.03 && side.nz * (side.z - back) < side.depth - 0.03, w.ark + ' outside glass')
    if (tier < 5) assert.ok(side.nz * (side.z - back) < 0.2645, w.ark + ' in divider')
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.id)
    assert.ok(Math.abs(at[1] - templeShelves[Number(side.back)][tier] - (form.lift || 0)) < 1e-6)
    assert.ok(b.min.x > side.x - 0.95 && b.max.x < side.x + 0.95 && b.max.y < 2, w.id)
    for (const prev of bounds) assert.ok(!b.intersectsBox(prev.box), w.id + ' over ' + prev.id)
    bounds.push({ box: b, id: w.id })
  }
})
test('The same solid is hit by both the visitor ray and the opaque scene ray at all 46 stops', () => {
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

test('Seven tapered stands, nine curls, two seal impressions and five openwork carvings', () => {
  const { meshes } = scene()
  const items = (k) => meshes.filter((m) => m.userData.item.ark === 'cl010' + k)
  const shelf = sides[1].items
    .filter((w) => w.shape.form.temple === 'stand')
    .sort((a, b) => a.shape.at[0] - b.shape.at[0])
  assert.deepEqual(
    shelf.map((w) => +w.ark.slice(-6)),
    [127993, 127994, 127721, 127997, 127996, 127998, 127992],
  )
  for (const [id, n] of [
    [188039, 9],
    [176516, 2],
    [176525, 2],
  ]) {
    const group = items(id)
    assert.equal(group.length, n)
    for (const mesh of group) {
      assert.equal(pick(sides[0], null, mesh), group[0].userData.item)
      assert.ok(mesh.geometry.attributes.uv.array.every((u) => u >= 0 && u <= 1))
    }
  }
  const open = meshes.filter((m) => m.userData.item.shape.form.holes)
  assert.equal(open.length, 5)
  for (const m of open) {
    const { holes, silhouette } = m.userData.item.shape.form
    const bounds = m.geometry.boundingBox
    const xs = silhouette.filter((_, i) => i % 2 === 0)
    const ys = silhouette.filter((_, i) => i % 2)
    for (const [x, y] of holes) {
      const u = T.MathUtils.mapLinear(x, Math.min(...xs), Math.max(...xs), bounds.min.x, bounds.max.x)
      const v = T.MathUtils.mapLinear(y, Math.min(...ys), Math.max(...ys), bounds.max.y, bounds.min.y)
      const ray = new T.Raycaster(
        m.localToWorld(new T.Vector3(u, v, 0.25)),
        m.getWorldDirection(new T.Vector3()).negate(),
      )
      assert.equal(ray.intersectObject(m).length, 0, m.userData.item.id)
    }
  }
})
