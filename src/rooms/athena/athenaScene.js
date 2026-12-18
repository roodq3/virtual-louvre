import * as T from 'three'
import { group, add, plane, box, mat, batch } from '../../core/scene.js'
import { caption } from '../monuments/monumentScene.js'
import { athena, athenaOrigin, podia344 } from './athena.js'
import { athenaFinish } from './athenaFinish.js'

const pi = Math.PI,
  spring = 4.47,
  half = 5.07,
  pitch = 3.525
const east = 7.41,
  west = -34.32
const stone = (g, m, x, y, z, w, h, d) => add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
function moulding(g, m, x, z, w, d) {
  for (const [y, h, over, c] of [
    [3.918, 0.062, 0.052, 0x796047],
    [4.078, 0.26, 0.087, 0xc2a481],
    [4.224, 0.05, 0.117, 0x9f825b],
    [4.285, 0.062, 0.165, 0xf0d7ad],
    [4.34, 0.056, 0.167, 0x8d7357],
    [4.397, 0.062, 0.209, 0xc8ae8d],
    [4.45, 0.05, 0.249, 0xddc8a7],
  ])
    box(g, x, y, z, w + over * 2, h, d + over * 2, c)
  for (const sign of [-1, 1]) {
    add(g, plane(w + 0.176, 0.25), m.frieze, x, 4.079, z + sign * (d / 2 + 0.089))
    add(g, plane(d + 0.169, 0.25), m.frieze, x + sign * (w / 2 + 0.09), 4.079, z, pi / 2)
  }
}
function crown(g, m, r) {
  const arch = new T.Shape()
  arch.moveTo(-r, 0)
  arch.absarc(0, 0, r, pi, 0, true)
  arch.lineTo(r, 5.2)
  arch.lineTo(-r, 5.2)
  arch.closePath()
  add(g, new T.ShapeGeometry(arch, 42), m.VAULT, 0, spring, 0)
  for (const [inset, w, c] of [
    [0, 0.066, m.gold],
    [0.066, 0.025, m.shade],
    [0.091, 0.037, m.gold],
    [0.128, 0.015, m.shade],
  ]) {
    add(g, new T.RingGeometry(r + inset, r + inset + w, 60, 1, 0, pi), c, 0, spring, 0.04 + inset * 0.2)
  }
}
function passage(g, m, x, z, r, depth) {
  const node = group(g, x, 0, z, pi / 2)
  for (const sign of [-1, 1]) crown(group(node, 0, 0, (sign * depth) / 2, sign === 1 ? 0 : pi), m, r)
  add(node, new T.CylinderGeometry(r, r, depth, 64, 1, true, -pi / 2, pi), m.VAULT, 0, spring, 0).rotation.x =
    -pi / 2
}
// The two transverse arches have offset piers on the museum plan. Recess
// the window bays rather than extending the deeper north piers along both walls.
function crossing(g, m, x, w, innerN, innerS) {
  for (const [lo, hi] of [
    [-half, innerN],
    [innerS, half],
  ]) {
    const mid = (lo + hi) * 0.5
    stone(g, m.RED, x, 1.964, mid, w + 0.084, 3.928, hi - lo + 0.086)
    stone(g, m.VAULT, x, 6.96, mid, w + 0.054, 5, hi - lo + 0.058)
    moulding(g, m, x, mid, w + 0.08, hi - lo + 0.085)
  }
  passage(g, m, x, (innerN + innerS) / 2, (innerS - innerN) / 2, w + 0.063)
}
function sideBay(g, m, x, side, span = pitch) {
  const node = group(g, x, 0, side * (half - 0.069), side === 1 ? pi : 0)
  const r = Math.min(1.286, span / 2 - 0.265)
  stone(node, m.RED, 0, 1.964, 0.024, span + 0.014, 3.928, 0.066)
  if (side === 1) {
    add(node, plane(r * 2, 5.82), m.sky, 0, 3.268, 0.081)
    for (let i = -2; i <= 2; i++) box(node, i * 0.515, 3.239, 0.096, 0.043, 5.84, 0.051, 0xd3c8b2)
    for (let j = 0; j <= 6; j++) box(node, 0, 0.345 + j * 0.876, 0.096, r * 2, 0.043, 0.054, 0xe4d8c5)
    stone(node, m.PALE, 0, 0.174, 0.097, r * 2, 0.347, 0.131)
  } else {
    stone(node, m.RED, 0, 2.646, 0.062, r * 2, 5.292, 0.02)
    box(node, 0, 0.836, 0.111, r * 2, 0.051, 0.112, 0x5e4937)
  }
  for (const s of [-1, 1]) {
    const w = (span - 2 * r) * 0.5
    const cx = s * (r + w * 0.5)
    stone(node, m.RED, cx, 1.973, 0.138, w, 3.946, 0.218)
    add(node, plane(w - 0.041, 3.881), m.PALE, cx, 1.944, 0.25)
    stone(node, m.VAULT, cx, 6.862, 0.116, w, 4.813, 0.151)
  }
  // At each bay the half arch meets a deep reveal under the main vault.
  const shell = group(node, 0, 0, 0.197)
  crown(shell, m, r)
  add(
    node,
    new T.CylinderGeometry(r, r, 0.297, 48, 1, true, -pi / 2, pi),
    m.VAULT,
    0,
    spring,
    0.058,
  ).rotation.x = -pi / 2
  if (side < 0) add(node, new T.CircleGeometry(r, 48, 0, pi), m.RED, 0, spring, 0.076)
}
// Intersect a barrel vault with the smaller side arches before sampling
// the mesh. Its axis runs the length of the gallery.
function ceiling(g, m) {
  const len = east - west
  const roof = new T.PlaneGeometry(len, pi, 228, 76)
  const p = roof.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (west + east) / 2
    const z = half * Math.sin(p.getY(i))
    const dist = x - (Math.floor(x / pitch) + 0.5) * pitch
    const side = Math.sqrt(Math.max(0, 1.455 ** 2 - dist ** 2))
    const y = Math.sqrt(Math.max(0, half * half - z * z)) * 0.923
    p.setXYZ(i, x, spring + Math.max(side, y), z)
  }
  roof.computeVertexNormals()
  add(g, roof, m.VAULT)
  for (const sign of [-1, 1]) {
    for (const [lo, hi] of [
      [-33.91, -21.96],
      [-20.36, -0.78],
      [0.78, 7.18],
    ]) {
      const z = sign * 2.56
      box(g, (lo + hi) / 2, 7.191, z, hi - lo, 0.073, 0.242, 0xb5a898)
      for (let x = lo + 0.39; x < hi - 0.18; x += 1.386) {
        for (const a of [-0.051, 0.051]) {
          add(g, new T.CylinderGeometry(0.044, 0.047, 0.026, 10), m.shade, x + a, 7.146, z)
          add(g, new T.CircleGeometry(0.034, 14), m.bulb, x + a, 7.131, z).rotation.x = pi / 2
        }
      }
      for (const x of [lo + 0.3, hi - 0.3]) box(g, x, 7.919, z, 0.012, 1.446, 0.012, 0x8c816f)
    }
  }
}
function envelope(g, m) {
  const len = east - west
  add(g, plane(len, 2 * half), m.PAVING, (west + east) / 2, 0.026, 0).rotation.x = -pi / 2
  add(g, plane(1.352, 5.83), m.PAVING, west - 0.676, 0.026, 0.062).rotation.x = -pi / 2
  add(g, new T.CircleGeometry(2.922, 62, -pi / 2, pi), m.PAVING, east, 0.026, 0).rotation.x = -pi / 2
  for (let i = -10; i < 2; i++) {
    const x = (i + 0.5) * pitch
    if (i === -10) sideBay(g, m, (west - 9 * pitch) / 2, 1, -9 * pitch - west)
    else sideBay(g, m, x, 1)
    if (i >= -9 && i < 0) sideBay(g, m, i === -9 ? x + 0.195 : x, -1, i === -9 ? pitch - 0.39 : pitch)
  }
  for (const side of [-1, 1]) {
    for (let i = -9; i <= 1; i++) {
      if (i === 0 || i === -6 || (side < 0 && i >= 0)) continue
      const x = i * pitch
      moulding(g, m, x, side * 4.873, 0.932, 0.338)
    }
  }
  crossing(g, m, 0, 1.19, -2.88, 3.916)
  crossing(g, m, -21.15, 1.204, -2.884, 3.914)
  crossing(g, m, west - 0.64, 1.232, -2.86, 2.99)
  // 339 already supplies the two curved soffits. Keep the openings and
  // continue the finish of the central pier on this side only.
  stone(g, m.RED, 3.91, 1.967, -5.033, 2.306, 3.934, 0.11)
  moulding(g, m, 3.91, -5.058, 2.28, 0.135)
  stone(g, m.VAULT, 3.91, 6.902, -5.071, 2.33, 4.88, 0.101)
  // The eastern hemicycle and the floor above it follow the polygon on
  // niveau0.svg. Its apex is slightly inset to clear the raster boundary.
  for (const side of [-1, 1]) {
    stone(g, m.RED, east - 0.089, 1.956, side * 4.002, 0.15, 3.912, 2.137)
    stone(g, m.VAULT, east - 0.08, 6.97, side * 4.002, 0.14, 5, 2.137)
    moulding(g, m, east - 0.07, side * 4.002, 0.142, 2.09)
  }
  add(g, new T.CylinderGeometry(2.896, 2.896, spring, 72, 1, true, 0, pi), m.RED, east - 0.072, spring / 2, 0)
  add(g, new T.SphereGeometry(2.896, 72, 30, pi / 2, pi, 0, pi / 2), m.VAULT, east - 0.072, spring, 0)
  crown(group(g, east - 0.115, 0, 0, -pi / 2), m, 2.883)
  ceiling(g, m)
}
function barrier(g, x, z, y, span, angle) {
  const r = group(g, x, y, z, angle)
  box(r, 0, 0.097, 0, span, 0.013, 0.014, 0x35291e)
  for (const s of [-1, 1]) box(r, s * (span / 2 - 0.009), 0.05, 0, 0.011, 0.1, 0.011, 0x42382b)
}
function furniture(g, m, cuts) {
  for (const [x, z, w, d, h] of podia344) {
    stone(g, m.DECK, x, 0.099, z, w - 0.25, 0.155, d - 0.212)
    stone(g, m.DECK, x, h - 0.073, z, w, 0.146, d)
    cuts.push([athenaOrigin[0] + x, athenaOrigin[1] + z, w / 2, d / 2])
    for (const s of [-1, 1]) {
      const count = d > 2 ? 3 : 1
      for (let j = 0; j < count; j++)
        barrier(
          g,
          x + s * (w / 2 - 0.103),
          z + ((j - (count - 1) * 0.5) * (d - 0.221)) / count,
          h,
          (d - 0.221) / count - 0.018,
          pi / 2,
        )
      if (d > 2) for (const k of [-1, 1]) barrier(g, x + 0.74 * k, z + s * (d / 2 - 0.122), h, 1.427, 0)
    }
  }
  for (const item of athena) {
    const { s, t, bay, base, angle, width, depth } = item
    const h = base - (bay === 5 ? 0.32 : 0.321)
    const b = group(g, s, base - h / 2, t, angle)
    if (bay === 2) {
      stone(b, m.DECK, 0, 0, 0, 0.238, h, 0.241)
      box(b, 0, h / 2 - 0.006, 0, 0.224, 0.012, 0.224, 0x312e28)
    } else if (bay === 4) {
      add(b, new T.CylinderGeometry(0.43, 0.435, h, 52), m.DECK).scale.z = 0.91
    } else {
      box(b, 0, 0, 0, width + 0.076, h, depth + 0.079, bay === 3 || bay === 1 ? 0x4d463a : 0xcebda0)
    }
  }
  caption(g, -7.274, 0.599, 0.376, pi / 2, [1728, 1729, 1727], 1.29, athena)
  caption(g, -8.42, -2.012, 0.406, -pi / 2, [1730, 1731], 0.822, athena)
  caption(g, -16.13, -3.991, 0.391, 0, [1732], 0.561, athena)
}
export function athenaRoom(scene, cuts, shared, tex) {
  const g = group(scene, athenaOrigin[0], 0, athenaOrigin[1])
  const m = Object.fromEntries(
    ['DECK', 'PAVING', 'RED', 'PALE', 'VAULT'].map((key) => [key, athenaFinish(tex, key)]),
  )
  m.sky = mat({ color: 0xfff8e4 })
  m.gold = mat({ color: 0xc7ad88, side: T.DoubleSide })
  m.shade = mat({ color: 0x60462d, side: T.DoubleSide })
  m.bulb = mat({ color: 0xfff5cd })
  envelope(g, { ...m, frieze: shared.frieze })
  furniture(g, m, cuts)
  batch(scene, Object.values(m), 24)
}
