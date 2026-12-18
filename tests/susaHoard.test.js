import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, pick } from '../src/shared/cabinets.js'
import { hoardShelves } from '../src/rooms/susa/susaHoard.js'
import { hoardCase } from '../src/rooms/susa/susaCase.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1298)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    hoardCase(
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
test('Susa hoard distinguishes the mounted works from the rest of the 70 records', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1298,
  )
  assert.equal(catalogue.length, 70)
  assert.equal(sides.length, 2)
  assert.deepEqual(
    sides.map((c) => [c.id, c.items.length, c.nz]),
    [
      ['231-2', 46, -1],
      ['231-2-south', 22, 1],
    ],
  )
  assert.ok(Math.abs(sides[1].z - sides[0].z - sides[0].depth) < 1e-6)
  assert.ok(sides[0].source.includes('(1303).jpg'))
  assert.ok(sides[1].source.endsWith('(1305).jpg'))
  assert.deepEqual(
    catalogue
      .filter((o) => !all.some((w) => w.ark === o.ark))
      .map((o) => o.ark)
      .sort(),
    ['cl010176786', 'cl010176789'],
  )
  assert.equal(new Set(all.map((w) => w.ark)).size, 68)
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
    const n = w.shape.form.no
    if (n === 0) {
      assert.deepEqual(dims, [26, 51])
      assert.deepEqual([h, width], [40.5, 31.8])
      assert.equal(w.shape.at[1], 1.026)
    } else if (n === 63) assert.equal(dims.length, 0)
    else if (n === 61) assert.deepEqual(dims, [1.88, 1.9, 2, 2.3])
    else {
      // Some records also give weight, sheet thickness or additional handle dimensions.
      for (const dim of dims) {
        const exception =
          (n === 19 && dim === 0.3) ||
          (n === 42 && dim === 0.4) ||
          (n >= 65 && n <= 68 && dim < 3) ||
          ([25, 26, 28, 29, 33].includes(n) && dim < 0.3) ||
          (n === 64 && [1.5, 2].includes(dim))
        assert.ok(exception || w.shape.size.includes(dim), w.ark + ' ' + dim)
      }
    }
    for (const line of w.description) assert.ok(line.length > 20 && !rejected.test(line), line)
    const detail = w.shape.form.group >= 8 && w.shape.form.group <= 10
    assert.equal(w.detail.photo, detail ? '/rooms/susa-2-tools.jpg' : w.cabinet.photo)
    assert.equal(
      w.detail.source.endsWith('(' + (w.cabinet.back ? 1305 : detail ? 1304 : 1303) + ').jpg'),
      true,
    )
  }
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, c.back ? 7 : 12)
})
test('Susa hoard mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 74)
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
    assert.equal(
      obj.material.uniforms.plate.value.name,
      form.close ? '/views/' + w.ark + '-hoard.jpg' : '/objects/' + w.ark + '.jpg',
    )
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
    if (tier < 4) assert.ok(side.nz * (side.z - back) < 0.2946, w.ark + ' in divider')
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.id)
    assert.ok(Math.abs(at[1] - hoardShelves[Number(side.back)][tier] - (form.lift || 0)) < 1e-6)
    assert.ok(b.min.x > side.x - 1 && b.max.x < side.x + 1 && b.max.y < 2, w.id)
    for (const prev of bounds) {
      if (!b.intersectsBox(prev.box)) continue
      const ids = [w.ark, prev.id].sort().join('/')
      assert.ok(['cl010120874/cl010176827', 'cl010176781/cl010176782'].includes(ids), ids)
    }
    bounds.push({ box: b, id: w.id })
  }
})
test('The same solid is hit by both the visitor ray and the opaque scene ray at all 70 stops', () => {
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

test('Nested ceramic cover and shallow copper bowl clear the walls of their supporting vessels', () => {
  const { meshes } = scene()
  function part(n) {
    const obj = meshes.find((m) => m.userData.item.shape.form.no === n)
    obj.material.side = T.DoubleSide
    return obj
  }
  for (const [first, second] of [
    [0, 69],
    [32, 31],
  ]) {
    const inner = part(first),
      outer = part(second)
    const b = new T.Box3().setFromObject(inner, true).intersect(new T.Box3().setFromObject(outer, true))
    assert.ok(!b.isEmpty())
    const centre = b.getCenter(new T.Vector3())
    for (let j = 0; j < 48; j++) {
      centre.y = T.MathUtils.lerp(b.min.y, b.max.y, (j + 0.5) / 48)
      const ray = new T.Raycaster(centre, new T.Vector3(1, 0, 0))
      const inside = ray.intersectObject(inner)
      const outside = ray.intersectObject(outer)
      assert.ok(inside.length && outside.length)
      assert.ok(inside.at(-1).distance < outside[0].distance, first + ' ' + j + ' ' + centre.y)
    }
  }
})
test('Six cylinder seals share their entry with the corresponding impression, and three close views have local museum credits', async () => {
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { meshes } = scene()
  for (const w of all) {
    const group = meshes.filter((m) => m.userData.item === w)
    assert.equal(group.length, w.shape.form.kind === 'roll' ? 2 : 1)
    for (const m of group) {
      assert.equal(pick(w.cabinet, null, m), w)
      assert.ok(
        m.geometry.attributes.uv.array.every((t) => t >= 0 && t <= 1),
        w.ark,
      )
    }
    if (!w.shape.form.close) continue
    const v = caseViews[w.ark][0]
    assert.ok(v.lead)
    const shard = JSON.parse(gunzipSync(readFileSync('public/catalog/' + w.ark.slice(0, -3) + '.json.gz')))
    const photo = shard[w.ark].image[0]
    assert.equal(v.source, photo.urlImage)
    assert.equal(v.credit, photo.copyright)
    assert.equal(readFileSync('public/views/' + v.file + '.jpg').readUInt16BE(), 0xffd8)
  }
})
