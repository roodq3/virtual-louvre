import * as T from 'three'
import { add, group } from '../../core/scene.js'
import profiles from './naqadaProfiles.json' with { type: 'json' }
import { naqadaOrigin } from './naqada.js'
import { finish633 } from './naqadaFinish.js'

const [X, Z] = naqadaOrigin
const pi = Math.PI
function profile(w, seq) {
  return profiles.find((p) => p.ark === w.ark && (!seq || p.seq === seq))
}
function plate(w, seq, tex) {
  return tex(seq === 1 ? '/art/' + w.id + 's.jpg' : '/views/' + w.ark + '-' + (seq - 1) + '.jpg', 1024)
}
// Intersect a scan line with the recorded contour. Keep the left and right
// limits in image coordinates so the reverse photograph can be fitted
// independently even when the camera elevation or background differs.
function span(p, v) {
  const [, y, , h] = p.bounds
  const row = y + Math.max(0.002, Math.min(0.997, v)) * h
  const c = p.curves[0]
  let l = Infinity,
    r = -Infinity
  for (let k = 0; k < c.length; k++) {
    const [a, b] = c[k],
      [u, t] = c[(k + 1) % c.length]
    if (b > row === t > row) continue
    const x = a + ((row - b) * (u - a)) / (t - b)
    l = Math.min(l, x)
    r = Math.max(r, x)
  }
  if (l > r) return [p.bounds[0], p.bounds[0] + p.bounds[2]]
  return [l, r]
}
function palette(g, w, m, tex) {
  const p = profile(w),
    [x, y, width, height] = p.bounds
  const reverse = { 2673: 2, 2674: 2, 2676: 1, 2677: 1, 2678: 1, 2681: 2, 2682: 3 }[w.id]
  const back = reverse && profile(w, reverse)
  const [outer, ...holes] = p.curves.map((c) =>
    c.map(([i, j]) => new T.Vector2(((i - x) / width - 0.5) * w.fw, (0.5 - (j - y) / height) * w.fh)),
  )
  const shape = new T.Shape(outer)
  for (const path of holes) shape.holes.push(new T.Path(path))
  const geo = new T.ExtrudeGeometry(shape, { depth: w.meshDepth, bevelEnabled: false })
  const { position, uv } = geo.attributes
  const caps = geo.groups[0].count,
    half = caps / 2
  geo.clearGroups()
  geo.addGroup(0, half, back ? 2 : 1)
  geo.addGroup(half, half, 0)
  geo.addGroup(caps, position.count - caps, 1)
  const ivory = w.id === 2682
  const side = ivory ? profile(w, 2) : null
  for (let j = 0; j < position.count; j++) {
    const u = 0.5 + position.getX(j) / w.fw,
      v = 0.5 - position.getY(j) / w.fh
    const a = x + u * width
    if (j < half && back) {
      const [left, right] = span(p, v),
        [l, r] = span(back, v)
      const f = T.MathUtils.clamp((a - left) / Math.max(1, right - left), 0, 1)
      uv.setXY(j, (r - (r - l) * f) / back.size[0], 1 - (back.bounds[1] + v * back.bounds[3]) / back.size[1])
    } else uv.setXY(j, a / p.size[0], 1 - (y + v * height) / p.size[1])
    let z = position.getZ(j) - w.meshDepth / 2
    if (side) {
      const [l, r] = span(side, v)
      z *= Math.min(1, (r - l) / side.bounds[2])
      z += (((l + r) * 0.5 - side.bounds[0] - side.bounds[2] / 2) * w.height) / side.bounds[3]
    }
    position.setZ(j, z)
  }
  const materials = [m.surface(plate(w, p.seq, tex)), m.body(ivory ? 0xc9b992 : 0x655e51)]
  if (back) materials.push(m.surface(plate(w, reverse, tex)))
  geo.computeVertexNormals()
  add(g, geo, materials, 0, w.fh * 0.5, 0)
}
// The curved envelope of the knife includes a lateral offset between the
// haft and the tip. The listed 45 mm width is the transverse dimension.
function knife(g, w, m, tex) {
  const front = profile(w, 11),
    back = profile(w, 6),
    side = profile(w, 14)
  const nx = 26,
    ny = 110
  const positions = [],
    uv = [],
    indices = []
  const halfWidth = (w.height * front.bounds[2]) / front.bounds[3] / 2
  const split = 0.383
  function face(p, sign) {
    const start = positions.length / 3
    for (let i = 0; i <= ny; i++) {
      const v = i / ny
      const [l, r] = span(front, v)
      const f = sign > 0 ? v : v < split ? (v * 0.373) / split : 0.373 + ((v - split) * 0.627) / (1 - split)
      const [a, b] = span(p, f)
      const [sl, sr] = span(side, v / split)
      const grip = Math.min(0.015, ((sr - sl) * w.height * split) / side.bounds[3])
      for (let j = 0; j <= nx; j++) {
        const u = j / nx
        const x = ((l + (r - l) * u - front.bounds[0]) * w.height) / front.bounds[3] - halfWidth
        const edge = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))
        const h = v < split ? 0.5 * grip * edge ** 0.58 : 0.0063 * edge ** 0.66 * (1 - 0.62 * (v - split))
        const k = positions.length / 3
        positions.push(x, w.height * (1 - v), sign * h)
        uv.push(
          (a + (b - a) * (sign > 0 ? u : 1 - u)) / p.size[0],
          1 - (p.bounds[1] + f * p.bounds[3]) / p.size[1],
        )
        if (i && j) {
          const t = k - nx - 1
          if (sign > 0) indices.push(t - 1, k - 1, k, k, t, t - 1)
          else indices.push(t - 1, t, k, k, k - 1, t - 1)
        }
      }
    }
    return start
  }
  face(front, 1)
  const count = indices.length,
    offset = face(back, -1)
  const last = indices.length
  for (let j = 0; j < nx; j++)
    for (const row of [0, ny]) {
      const a = row * (nx + 1) + j,
        b = a + offset
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.addGroup(0, count, 0)
  geo.addGroup(count, last - count, 1)
  geo.addGroup(last, indices.length - last, 2)
  geo.computeVertexNormals()
  const ivory = m.body(0xd4c39c)
  add(g, geo, [m.surface(plate(w, 11, tex)), m.surface(plate(w, 6, tex)), ivory])
  // The pierced boss is visible in the side plates. Its aperture runs
  // across the handle. Use the measured vertical fraction of the haft.
  const boss = new T.Shape()
  boss.moveTo(-0.004, -0.011)
  boss.bezierCurveTo(-0.023, -0.01, -0.023, 0.009, -0.004, 0.01)
  boss.lineTo(-0.004, -0.011)
  const hole = new T.Path()
  hole.absellipse(-0.0104, 0, 0.0031, 0.0029, 0, 2 * pi, false)
  boss.holes.push(hole)
  const knot = add(
    g,
    new T.ExtrudeGeometry(boss, {
      depth: 0.01,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelThickness: 0.001,
      bevelSize: 0.001,
    }),
    ivory,
    0.002,
    0.209,
    0,
  )
  knot.rotation.y = -pi / 2
}
function vessel(g, w, m, tex) {
  const p = profile(w)
  const rows = []
  const radial = 72,
    height = 70
  const radius = w.width / 2
  for (let i = 0; i <= height; i++) {
    const [a, b] = span(p, 1 - i / height)
    rows.push(new T.Vector2(Math.min(radius, (radius * (b - a)) / p.bounds[2]), (i * w.height) / height))
  }
  const geo = new T.LatheGeometry(rows, radial)
  const { position, uv } = geo.attributes
  for (let j = 0; j < position.count; j++) {
    const t = 1 - position.getY(j) / w.height
    const [a, b] = span(p, t)
    const idx = j % (height + 1)
    const u = 0.5 + (0.484 * position.getX(j)) / Math.max(0.001, rows[idx].x)
    uv.setXY(j, (a + u * (b - a)) / p.size[0], 1 - (p.bounds[1] + t * p.bounds[3]) / p.size[1])
  }
  add(g, geo, m.surface(plate(w, 1, tex)))
  const lip = rows[height - 1].x,
    clay = m.body(0x9c6c51)
  const rim = add(g, new T.TorusGeometry(lip, 0.003, 10, 64), clay, 0, w.height - 0.003)
  rim.rotation.x = pi / 2
  const interior = add(g, new T.CircleGeometry(lip, 64), m.body(0x473629), 0, w.height - 0.006)
  interior.rotation.x = -pi / 2
}
export function naqadaObject(scene, w, tex) {
  const m = finish633(tex)
  const root = group(scene, X + w.u, w.foot, Z + w.d, pi)
  if (w.id === 2672) knife(root, w, m, tex)
  else if (w.id === 2683) vessel(root, w, m, tex)
  else palette(root, w, m, tex)
  const targets = []
  root.traverse((o) => {
    if (!o.isMesh) return
    o.userData.art = w.id
    targets.push(o)
  })
  return targets
}
