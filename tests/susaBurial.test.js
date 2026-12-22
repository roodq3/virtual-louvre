import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as T from 'three'
import { panels, pick } from '../src/shared/cabinets.js'
import { burialShelves } from '../src/rooms/susa/susaBurial.js'
import { burialCase } from '../src/rooms/susa/susaCase.js'
import latest from '../scripts/caseLocations.json' with { type: 'json' }
import { sameCase } from '../scripts/caseEvidence.mjs'
const sides = panels.filter((c) => c.ref === 1272)
const all = sides.flatMap((c) => c.items)
function scene() {
  const s = new T.Scene()
  const hits = []
  for (const c of sides)
    burialCase(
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
test('Burial goods from Susa distinguishes the mounted works from the rest of the 63 records', () => {
  const catalogue = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
    (r) => r.ref === 1272,
  )
  assert.equal(catalogue.length, 63)
  assert.equal(sides.length, 2)
  assert.deepEqual(
    sides.map((c) => [c.id, c.items.length, c.nz]),
    [
      ['231-3', 29, -1],
      ['231-3-south', 31, 1],
    ],
  )
  assert.ok(Math.abs(sides[1].z - sides[0].z - sides[0].depth) < 1e-6)
  assert.ok(sides[0].source.includes('P5280659'))
  assert.ok(sides[1].source.endsWith('(1168).jpg'))
  assert.deepEqual(
    catalogue
      .filter((o) => !all.some((w) => w.ark === o.ark))
      .map((o) => o.ark)
      .sort(),
    ['cl010120432', 'cl010174470', 'cl010176939'],
  )
  assert.equal(new Set(all.map((w) => w.ark)).size, 60)
  assert.deepEqual(
    all.filter((w) => !sameCase(w.cabinet, latest[w.ark])).map((w) => w.ark),
    [],
  )
  const rejected =
    /坐标|误差|复原|建模|校准|实景|柜位|开发|snapshot|projection matrix|mesh|estimate|reconstruction/i
  for (const w of all) {
    const row = catalogue.find((r) => r.ark === w.ark)
    assert.ok(row)
    const dims = row.dims.map(([_, x]) => parseFloat(x.replace(',', '.'))).sort((a, b) => a - b)
    const [h, width, depth] = w.shape.size
    const n = w.shape.form.no

    assert.equal(row.inv.split(' /')[0], 'SB ' + n)
    if (n === 6626 || n === 14264 || n === 11382 || n === 15557) {
      // Pendant, necklace, folded pin and wheel studs have separate display extents.
      const known = {
        6626: [3.1, 3.3],
        14264: [18.5, 42],
        11382: [0.9, 13.3],
        15557: [3, 3.1],
      }
      assert.deepEqual(dims, known[n])
    } else {
      assert.equal(Math.max(h, width, depth), Math.max(...dims), w.ark)
    }
    for (const line of w.description) assert.ok(line.length > 20 && !rejected.test(line), line)
    const { photo, source, year, imageWidth, imageHeight } = w.detail
    assert.equal(year, [13827, 5885, 13832, 369].includes(n) ? 2017 : 2016)
    assert.ok(source.includes('case_3_'))
    assert.equal(readFileSync('public' + photo).readUInt16BE(), 0xffd8)
    assert.ok(imageWidth >= 860)
    const [x, y] = w.mark
    assert.ok(x > 0 && x < 1100 && y > 0 && y < imageHeight)
  }
  for (const c of sides) assert.equal(new Set(c.items.map((w) => w.detail)).size, c.back ? 8 : 7)
  assert.equal(new Set(all.map((w) => w.detail.photo)).size, 9)
  assert.equal(all.filter((w) => w.shape.form.vessel).length, 24)
})
test('Burial goods from Susa mounts are to scale, wholly inside the glass, supported and separate', () => {
  const { meshes } = scene()
  assert.equal(meshes.length, 60)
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

    assert.ok(inset > 0.015 && side.nz * (side.z - back) < side.depth - 0.03, w.ark + ' outside glass')
    if (Math.abs(at[0]) < 0.425)
      assert.ok(side.nz * (side.z - back) < side.depth / 2 - 0.0175, w.ark + ' in divider')
    assert.ok(Math.abs(b.min.y - at[1]) < 1e-5, w.id)
    assert.ok(Math.abs(at[1] - burialShelves[Number(side.back)][tier] - (form.lift || 0)) < 1e-6)
    assert.ok(b.min.x > side.x - 1 && b.max.x < side.x + 1 && b.max.y < 2, w.id)
    for (const prev of bounds) {
      if (!b.intersectsBox(prev.box)) continue
      assert.equal(intersects(obj, prev.mesh, prev.box.clone().intersect(b)), false, w.ark + ' / ' + prev.id)
    }
    bounds.push({ box: b, id: w.id, mesh: obj })
  }
})
test('The same solid is hit by both the visitor ray and the opaque scene ray at all 62 stops', () => {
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

// A jar can taper between two neighbours even where its bounding box overlaps both.
// Test the mesh edges against triangles only inside the shared volume.
function intersects(a, b, volume) {
  const edge = new T.Ray(),
    point = new T.Vector3()
  const crosses = (u, v, [i, j, k]) => {
    edge.origin.copy(u)
    edge.direction.subVectors(v, u)
    const len = edge.direction.length()
    if (len < 1e-9) return false
    edge.direction.multiplyScalar(1 / len)
    return edge.intersectTriangle(i, j, k, false, point) && point.distanceTo(u) < len
  }
  function faces(mesh) {
    const g = mesh.geometry
    const points = Array.from({ length: g.attributes.position.count }, (_, i) =>
      new T.Vector3().fromBufferAttribute(g.attributes.position, i).applyMatrix4(mesh.matrixWorld),
    )
    const indices = g.index?.array || points.map((_, i) => i)
    const fs = []
    for (let t = 0; t < indices.length; t += 3) {
      const verts = [points[indices[t]], points[indices[t + 1]], points[indices[t + 2]]]
      const box = new T.Box3().setFromPoints(verts)
      if (box.intersectsBox(volume)) fs.push({ verts, box })
    }
    return fs
  }
  const right = faces(b)
  for (const left of faces(a))
    for (const other of right) {
      if (!left.box.intersectsBox(other.box)) continue
      const p = left.verts,
        q = other.verts
      for (let i = 0; i < 3; i++)
        if (crosses(p[i], p[(i + 1) % 3], q) || crosses(q[i], q[(i + 1) % 3], p)) return true
    }
  return false
}

test('The two dated photographs of the jars use opposite faces and the copper vessels retain their order', () => {
  const { meshes } = scene()
  const byNo = (n) => meshes.find((m) => m.userData.item.shape.form.no === n)
  for (const n of [13827, 5885]) {
    const m = byNo(n)
    assert.equal(m.material.uniforms.interior.value.name, sides[1].photo)
    assert.ok(m.geometry.attributes.coverage.array.some((v) => v < -0.5))
  }
  for (const order of [
    [11213, 12687, 12649],
    [14353, 14319, 14355, 14347, 14373],
    [13992, 9388, 13111, 15061, 13993, 13994, 13110, 14212],
  ]) {
    const group = order.map((n) => byNo(n).userData.item)
    for (let i = 1; i < group.length; i++) {
      assert.ok(group[i].shape.at[0] > group[i - 1].shape.at[0])
      assert.ok(group[i].mark[0] > group[i - 1].mark[0])
    }
  }
})
