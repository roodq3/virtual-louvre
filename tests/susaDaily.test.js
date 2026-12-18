import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, pick } from '../src/shared/cabinets.js'
import { dailyShelves } from '../src/rooms/susa/susaDaily.js'
import { dailyCase } from '../src/rooms/susa/susaCase.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1296)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    dailyCase(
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
test('Susa daily life distinguishes the mounted works from the rest of the 161 records', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1296,
  )
  assert.equal(catalogue.length, 161)
  assert.equal(sides.length, 1)
  assert.ok(sides[0].source.endsWith('P7160403.JPG'))
  assert.equal(new Set(all.map((w) => w.ark)).size, 65)
  assert.deepEqual(
    all.filter((w) => !sameCase(w.cabinet, latest[w.ark])).map((w) => w.ark),
    ['cl010122992'],
  )
  const rejected = /坐标|误差|复原|建模|校准|实景|柜位|开发|snapshot|projection|mesh|estimate|reconstruction/i
  for (const w of all) {
    const row = catalogue.find((r) => r.ark === w.ark)
    assert.ok(row)
    const dims = row.dims.map(([_, x]) => parseFloat(x.replace(',', '.'))).sort((a, b) => a - b)
    const [h, width, depth] = w.shape.size
    const measured = {
      177052: [h, width, 12.4],
      178763: [h],
      178752: [2.35, 2.2, 3.3],
      122992: [h, width, depth, 2.3],
      122993: [h, width, 0.4],
      178758: [60, 10.5],
      181820: [62, 21.5],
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
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, 20)
})
test('Susa daily life mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 65)
  const bounds = []
  for (const obj of meshes) {
    const w = obj.userData.item
    const { size, radians, tier, at, form } = w.shape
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
    assert.ok(
      inset > (tier ? 0.218 : 0.067) &&
        side.nz * (side.z - back) < (at[0] < -0.42 ? side.depth - 0.025 : 0.646),
      w.ark + ' beyond glass',
    )
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.ark)
    assert.ok(Math.abs(at[1] - dailyShelves[tier] - (form.lift || 0)) < 1e-6, w.ark)
    const x = b.min.x - side.x
    assert.ok(x > (tier ? -0.418 : -1.352) && b.max.x - side.x < (tier ? 1.3 : 1.352), w.id + ' ledge')
    if (x > -0.418) assert.ok(b.max.y < (dailyShelves[tier + 1] ?? 2.05) - 0.008, w.id + ' tier')
    // The high bottle behind the basin and the bird inside the necklace
    // overlap only in their bounding boxes. Intersect the actual triangles.
    for (const other of bounds) {
      if (!b.intersectsBox(other.b)) continue
      const pair = [w.ark, other.ark].sort().join()
      assert.ok(['cl010189973,cl010191275', 'cl010177921,cl010178758'].includes(pair), pair)
      const clipped = b.clone().intersect(other.b)
      for (const [source, target] of [
        [obj, other.obj],
        [other.obj, obj],
      ]) {
        const geom = source.geometry,
          pos = geom.attributes.position
        const n = geom.index?.count ?? pos.count
        const atVertex = (k) =>
          new T.Vector3()
            .fromBufferAttribute(pos, geom.index ? geom.index.getX(k) : k)
            .applyMatrix4(source.matrixWorld)
        const ray = new T.Raycaster()
        for (let i = 0; i < n; i += 3) {
          const t = new T.Triangle(atVertex(i), atVertex(i + 1), atVertex(i + 2))
          if (!clipped.intersectsTriangle(t)) continue
          for (const [a, b] of [
            [t.a, t.b],
            [t.b, t.c],
            [t.c, t.a],
          ]) {
            ray.set(a, b.clone().sub(a).normalize())
            ray.far = a.distanceTo(b)
            assert.equal(ray.intersectObject(target).length, 0, pair)
          }
        }
      }
    }
    bounds.push({ ark: w.ark, b, obj })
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

test('Uruk shelf and plinth landmarks retain their photographic order', () => {
  const one = (id) => all.find((w) => w.ark === 'cl010' + id).shape
  for (const order of [
    [122968, 122964, 122960],
    [122961, 122963, 122970],
    [177051, 122983, 174799],
    [177921, 177081],
    [174493, 174539],
    [177030, 177090],
    [177079, 176941],
  ])
    for (let i = 1; i < order.length; i++) {
      assert.ok(one(order[i - 1]).at[2] < one(order[i]).at[2])
      assert.equal(one(order[i - 1]).tier, one(order[i]).tier)
    }
  assert.deepEqual(
    [0, 1, 2].map((tier) => all.filter((w) => w.shape.tier === tier).length),
    [19, 32, 14],
  )
  assert.equal(one(177078).size[1], 9.7)
  assert.equal(one(177078).size[0], 5.7)
  assert.equal(one(122992).form.lift, one(122993).form.lift)
  assert.equal(one(178752).form.uruk, 'crosses')
  assert.equal(one(178758).form.uruk, 'chain')
  assert.equal(one(181820).form.uruk, 'chain10')
})
