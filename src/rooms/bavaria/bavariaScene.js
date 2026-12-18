import * as T from 'three'
import { group, batch, mat, add } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { rosette, curve, bead } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { bavariaOrigin, bavariaCuts, floor603 } from './bavaria.js'
import { wall, rope } from '../cressent/cressentScene.js'
import { finish } from '../cressent/cressentFinish.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
export function surfaces(texture, origin = bavariaOrigin, floor = floor603, royal = false) {
  const cache = {},
    start = new T.Vector3(origin[0], floor, origin[1])
  const m = new Proxy(cache, { get: (o, name) => (o[name] ??= finish(texture, name, start, royal)) })
  return { cache, m }
}
// Scale-free coordinates on the 2018 photograph at 1000 × 750.
// Preserve the winged cartouches and pale reliefs of the cornice.
const ornaments = [
  [296, 132, 388, 77, 451, 126, 351, 170],
  [410, 63, 576, 2, 601, 55, 477, 107],
]
export function cornice(g, m, length, count, depth, other, motifs = ornaments, iw = 1000, ih = 750) {
  const run = length - 2 * 0.31,
    inner = length - 2 * other
  const slope = depth - 0.31,
    h = Math.hypot(slope, 0.881),
    tilt = Math.atan2(slope, 0.881)
  for (let i = 0; i < count; i++) {
    const fraction = (i + 0.5) / count
    const face = mapped(g, m.frieze, 0, 6.641, 0.31 + slope / 2, 1, h, motifs[i % motifs.length], iw, ih)
    const pos = face.geometry.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const v = pos.getY(j) / h + 0.5
      pos.setX(j, length / 2 + (fraction - 0.5 + pos.getX(j) / count) * (run * (1 - v) + inner * v))
    }
    face.rotation.x = tilt
  }
  for (let i = 0; i <= count; i++) {
    const a = i / count - 0.5
    const stem = [
      [length / 2 + a * run, 6.188, 0.334],
      [length / 2 + a * inner, 7.053, depth + 0.016],
    ]
    curve(g, m.paint, stem, 0.047, 4)
    for (const s of sign)
      curve(
        g,
        m.gilt,
        stem.map(([x, y, z]) => [x + s * 0.046, y, z]),
        0.013,
        4,
      )
    rosette(g, m.gilt, stem[0][0], 6.19, 0.38, 0.064)
    bead(g, m.gilt, stem[1][0], 7.042, depth + 0.018, 0.072, 0.052, 0.065)
  }
}
// Western window with folded crimson curtain. The pleats alter both the
// silhouette and the amount of transmitted light at the bottom of the valance.
export function windowBay(g, m, royal = false) {
  block(g, m.slate, 0, 2.804, 0, 2.59, 5.24, 0.048)
  panel(g, m.glow, 0, 2.82, 0.034, 2.426, 5.08)
  frame(g, m.paint, 0, 2.82, 0.119, 2.437, 5.09, 0.131, 0.198)
  for (const s of sign) {
    block(g, m.paint, s * 0.621, 2.85, 0.096, 0.036, 5.07, 0.051)
    for (const y of [1.4, 2.124, 2.848]) block(g, m.paint, s * 0.604, y, 0.092, 1.207, 0.036, 0.046)
  }
  block(g, m.paint, 0, 2.82, 0.111, 0.08, 5.08, 0.113)
  block(g, m.paint, 0, 0.28, 0.156, 2.63, 0.108, 0.354)
  const geo = new T.PlaneGeometry(2.77, 2.5, 105, 18)
  const { position: p, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i),
      k = Math.sin(pi * 4 * u)
    p.setY(i, p.getY(i) + (0.183 * k * k + 0.042 * Math.cos(u * 20 * pi)) * (1 - v))
    p.setZ(i, 0.073 * Math.cos(44 * pi * u) + 0.065 * k * k + 0.117 * v)
    if (royal === 'histoire')
      uv.setXY(i, 0.003 + 0.061 * u, 1 - (0.569 - 0.196 * v - 0.025 * k * k * (1 - v)))
    else if (royal) uv.setXY(i, 0.116 + 0.106 * u, 1 - (0.383 - 0.158 * v - 0.03 * k * k * (1 - v)))
    else uv.setXY(i, 0.005 + 0.071 * Math.abs(2 * u - 1), 1 - (0.524 - 0.196 * v - 0.042 * k * k * (1 - v)))
  }
  geo.computeVertexNormals()
  add(g, geo, m.velvet, 0, 4.258, 0.296)
}
function platform(g, m) {
  block(g, m.deck, 7.56, 0.059, 5.61, 9.144, 0.118, 5.144)
  for (const s of sign) {
    const z = 5.61 + s * 2.543,
      x = 7.56 + s * 4.542
    rope(group(g, 3.018, 0.118, z), m, 9.084, 10)
    rope(group(g, x, 0.118, 3.067, -q), m, 5.086, 6)
    block(g, m.book, 7.56, 0.027, 5.61 + s * 2.573, 9.148, 0.042, 0.014)
    block(g, m.book, 7.56 + s * 4.573, 0.027, 5.61, 0.014, 0.042, 5.14)
  }
}
export function bavariaRoom(scene, cuts, texture) {
  const [x, z] = bavariaOrigin
  for (const [a, b, w, d] of bavariaCuts) cuts.push([x + a, z + b, w, d])
  if (!texture) return
  const g = group(scene, x, floor603, z),
    { cache, m } = surfaces(texture)
  const photograph = texture('/rooms/bavaria603.jpg', 1280)
  cache.frieze = mat({ map: photograph, side: T.DoubleSide, color: 0xe4d6bd })
  cache.velvet = mat({ map: photograph, side: T.DoubleSide })
  cache.glow = mat({ color: 0xe2f1fc })
  panel(g, m.oak, 7.54, 0, 4.94, 15.08, 8.73).rotation.x = -q
  for (const s of sign) {
    const north = s === 1
    const long = group(g, north ? 0.045 : 15.035, 0, north ? 0.704 : 9.167, north ? 0 : pi)
    wall(
      long,
      m,
      14.99,
      north
        ? [
            [1.39, 2.78],
            [13.8, 2.38],
          ]
        : [
            [1.19, 2.38],
            [13.605, 2.77],
          ],
      [1.365, 4.505, 7.645, 10.785, 13.925].map((i) => (north ? i - 0.045 : 15.035 - i)),
      true,
    )
    cornice(long, m, 14.99, 9, 1.41, 1.91)
    const end = group(g, north ? 0.045 : 15.035, 0, north ? 9.167 : 0.704, q * s)
    wall(end, m, 8.463, [], [1.116, 4.23, 7.385], true)
    cornice(end, m, 8.463, 5, 1.91, 1.41)
    if (north) windowBay(group(end, 4.231, 0, 0.032), m)
  }
  const roof = group(g, 7.54, 7.1, 4.94)
  roof.rotation.x = q
  panel(roof, m.cove, 0, 0, -0.009, 15.055, 8.516)
  for (const [a, b, w, h, f] of [
    [10.93, 5.471, 0.049, 0.065, m.gilt],
    [11.028, 5.568, 0.061, 0.089, m.book],
    [11.15, 5.69, 0.095, 0.101, m.gilt],
    [11.34, 5.88, 0.025, 0.079, m.paint],
  ])
    frame(roof, f, 0, 0, 0.053, a, b, w, h)
  platform(g, m)
  batch(scene, Object.values(cache), 9)
}
