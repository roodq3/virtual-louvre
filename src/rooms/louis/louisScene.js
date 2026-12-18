import * as T from 'three'
import { group, batch, mat, add } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { rosette, bead } from '../rocaille/rocaille.js'
import { louisOrigin, louisCuts, floor602, dais } from './louis.js'
import { wall, rope } from '../cressent/cressentScene.js'
import { windowBay, cornice, surfaces } from '../bavaria/bavariaScene.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
export const finishes602 = (texture) => surfaces(texture, louisOrigin, floor602, true)
// The curved coving is unwrapped in alternating painted and grisaille bays.
// Corners on Tangopaso's January 2019 photograph scaled to 972 by 729.
const ornaments = [
  [660, 96, 771, 65, 799, 125, 669, 143],
  [283, 61, 407, 104, 376, 146, 265, 117],
  [95, 1, 278, 57, 258, 113, 78, 65],
  [552, 119, 646, 99, 663, 140, 555, 158],
]
export function octagon(r) {
  const d = r * (Math.SQRT2 - 1)
  return [
    [-d, r],
    [d, r],
    [r, d],
    [r, -d],
    [d, -r],
    [-d, -r],
    [-r, -d],
    [-r, d],
  ]
}
function surround(g, m) {
  panel(g, m.cove, 0, 0, -0.009, 15.055, 13.118)
  block(g, m.green, 0, 0, 0.016, 11.832, 10.646, 0.028)
  for (const [l, b, t, h, f] of [
    [11.62, 10.36, 0.104, 0.101, m.gilt],
    [11.52, 10.26, 0.04, 0.079, m.book],
    [11.41, 10.16, 0.043, 0.065, m.gilt],
    [10.159, 10.159, 0.076, 0.081, m.gilt],
    [9.98, 9.98, 0.031, 0.049, m.gilt],
  ])
    frame(g, f, 0, 0, 0.067, l, b, t, h)
  for (const s of sign) {
    for (const t of sign) {
      const x = 5.423 * s,
        y = 2.532 * t
      block(g, m.slate, x, y, 0.038, 0.572, 4.889, 0.017)
      frame(g, m.gilt, x, y, 0.058, 0.561, 4.883, 0.037, 0.044)
      const corner = group(g, 3.928 * s, 3.928 * t, 0.043)
      const vertices = [
        [-1.508, 0.845],
        [0.845, 0.845],
        [0.845, -1.508],
      ].map(([a, b]) => new T.Vector2(a * s, b * t))
      const geo = new T.ShapeGeometry(new T.Shape(vertices))
      add(corner, geo, m.slate)
      for (let i = 0; i < 3; i++) {
        const p = vertices[i],
          next = vertices[(i + 1) % 3]
        block(
          corner,
          m.gilt,
          (p.x + next.x) / 2,
          (p.y + next.y) / 2,
          0.03,
          p.distanceTo(next),
          0.055,
          0.048,
        ).rotation.z = Math.atan2(next.y - p.y, next.x - p.x)
      }
      rosette(corner, m.gilt, 0.191 * s, 0.191 * t, 0.054, 0.22)
      for (const [a, b] of [
        [-0.73, 0.49],
        [0.49, -0.73],
        [0.57, 0.57],
      ])
        bead(corner, m.gilt, a * s, b * t, 0.055, 0.058, 0.058, 0.033)
    }
    rosette(g, m.gilt, 5.424 * s, 0, 0.07, 0.131)
  }
  // Nested rails and scalloped studs are seen in Soster's upward view.
  for (const [r, width, z, h, finish] of [
    [4.631, 0.178, 0.069, 0.072, m.gilt],
    [4.558, 0.049, 0.093, 0.051, m.paint],
    [4.697, 0.041, 0.107, 0.095, m.book],
    [4.744, 0.066, 0.116, 0.078, m.gilt],
    [4.941, 0.037, 0.071, 0.082, m.gilt],
  ]) {
    const v = octagon(r)
    for (let i = 0; i < v.length; i++) {
      const [x, y] = v[i],
        [a, b] = v[(i + 1) % 8]
      const len = Math.hypot(a - x, b - y)
      block(g, finish, (x + a) / 2, (y + b) / 2, z, len + width * 0.41, width, h).rotation.z = Math.atan2(
        b - y,
        a - x,
      )
      if (r === 4.941)
        for (let j = 0; j < 10; j++) {
          const u = j / 10
          bead(g, m.gilt, 0.979 * (x + (a - x) * u), 0.979 * (y + (b - y) * u), 0.063, 0.052, 0.052, 0.028)
        }
    }
  }
}
// The central carpet differs from GMT 2026. It remains a floor finish.
// Inverse projective map from deck coordinates to the oblique photograph.
// The low view in east602 clears the protective rail. Reflect only along
// the centre of the medallion where the photograph cuts off. The coefficients
// below map the northern half of the rug onto the four corners in royalReturn602.
// Texture from Cheng-en Cheng, 2019 (CC BY-SA 2.0, see THIRD-PARTY.txt).
function rug(g, material) {
  const [x, z, a, b] = dais,
    geo = new T.PlaneGeometry(2 * a - 0.167, 2 * b - 0.179, 88, 96),
    uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = 1 - Math.abs(2 * uv.getY(i) - 1)
    const f = 1 + 0.312076319 * u - 0.563232323 * v
    const s = (48 + 529.31358 * u - 5.196768 * v) / f,
      t = (52 - 27.07055 * u + 43.215354 * v) / f
    uv.setXY(i, (190 + s) / 960, 1 - (370 + t) / 640)
  }
  add(g, geo, material, x, 0.124, z).rotation.x = -q
}
function platforms(g, m) {
  const [x, z, a, b] = dais
  block(g, m.deck, x, 0.059, z, 2 * a, 0.118, 2 * b)
  rug(g, m.rug)
  for (const s of sign) {
    rope(group(g, x - a, 0, z + b * s), m, 2 * a, 6)
    rope(group(g, x + a * s, 0, z - b, -q), m, 2 * b, 8)
    block(g, m.book, x, 0.036, z + s * b, 2 * a, 0.041, 0.01)
    block(g, m.book, x + s * a, 0.036, z, 0.011, 0.041, 2 * b)
  }
  block(g, m.deck, 7.54, 0.018, 2.06, 9.156, 0.036, 2.682)
  rope(group(g, 2.962, 0, 3.389), m, 9.156, 11)
  rope(group(g, 3.394, 0, 12.942), m, 8.292, 10)
  rope(group(g, 1.301, 0, 4.129, -q), m, 8.202, 10)
  for (const s of sign) {
    rope(group(g, 7.54 + s * 4.571, 0, 0.857, -q), m, 2.53, 3)
    rope(group(g, 7.54 + s * 4.146, 0, 12.943, -q), m, 0.635, 1)
  }
}
export function louisRoom(scene, cuts, texture) {
  const [x, z] = louisOrigin
  for (const [a, b, w, d] of louisCuts) cuts.push([x + a, z + b, w, d])
  if (!texture) return
  const g = group(scene, x, floor602, z),
    { cache, m } = finishes602(texture)
  const photo = texture('/rooms/royal602.jpg', 2048)
  cache.frieze = mat({ map: photo, side: T.DoubleSide, color: 0xfff5dc })
  cache.velvet = mat({ map: photo, side: T.DoubleSide, color: 0xffdadd })
  cache.rug = mat({ map: texture('/rooms/east602.jpg', 960), color: 0xf7f4fa })
  cache.glow = mat({ color: 0xecf5fd })
  cache.green = mat({ color: 0x243331 })
  panel(g, m.oak, 7.54, 0, 7.235, 15.08, 13.225).rotation.x = -q
  for (const s of sign) {
    const north = s === 1
    const side = group(g, north ? 0.045 : 15.035, 0, north ? 0.69 : 13.779, north ? 0 : pi)
    const local = (i) => (north ? i - 0.045 : 15.035 - i)
    wall(
      side,
      m,
      14.99,
      [1.365, 13.91].map((t) => [local(t), 1.49]).sort((a, b) => a[0] - b[0]),
      [1.365, 4.505, 7.645, 10.785, 13.925].map(local),
      true,
      2.808,
    )
    cornice(side, m, 14.99, 9, 1.28, 1.592, ornaments, 972, 729)
    const end = group(g, north ? 0.045 : 15.035, 0, north ? 13.779 : 0.69, q * s)
    const depth = (i) => (north ? 13.779 - i : i - 0.69)
    wall(end, m, 13.089, [], [1.35, 5.17, 8.99, 12.81].map(depth), true)
    cornice(end, m, 13.089, 7, 1.592, 1.28, ornaments, 972, 729)
    for (const w of [2.81, north ? 9.539 : 11.4]) windowBay(group(end, depth(w), 0, 0.032), m, true)
    for (const [root, length] of [
      [side, 14.99],
      [end, 13.089],
    ]) {
      for (let j = 0.086; j < length; j += 0.143) block(root, m.paint, j, 6.039, 0.275, 0.069, 0.089, 0.066)
    }
  }
  const roof = group(g, 7.54, 7.1, 7.235)
  roof.rotation.x = q
  surround(roof, m)
  platforms(g, m)
  batch(scene, Object.values(cache), 9)
}
