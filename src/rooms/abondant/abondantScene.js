import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { mapped } from '../dange/dangeScene.js'
import { bead, curve, rosette } from '../rocaille/rocaille.js'
import {
  abondantOrigin,
  abondantCuts,
  half615 as W,
  length615 as L,
  ceiling615 as H,
  floor615,
} from './abondant.js'
import { abondantFinish } from './abondantFinish.js'
const q = Math.PI / 2,
  sides = [-1, 1]

function cornice(g, m, w) {
  block(g, m.wall, 0, 4.409, 0, w, 0.45, 0.065)
  block(g, m.shadow, 0, 4.212, 0.027, w, 0.025, 0.054)
  for (let i = 0; i < 9; i++) {
    const u = i / 8
    block(
      g,
      i === 2 || i === 6 ? m.green : m.cream,
      0,
      4.237 + 0.049 * i,
      0.054 + 0.21 * u * u,
      w,
      0.057,
      0.079,
    )
  }
  const n = Math.floor(w / 0.106)
  for (let j = 0; j < n; j++) block(g, m.cream, ((j + 0.5) / n - 0.5) * w, 4.298, 0.107, 0.051, 0.053, 0.046)
  const a = group(g, 0, 4.435, 0.229)
  for (const s of sides)
    curve(
      a,
      m.cream,
      [
        [0, 0.15, 0.081],
        [0.15 * s, 0.073, 0.054],
        [0.42 * s, 0.018, 0.032],
        [0.784 * s, 0.02, 0],
      ],
      0.033,
    )
  rosette(a, m.cream, 0, 0.106, 0.107, 0.098)
}
function lining(g, m, w) {
  block(g, m.wall, 0, 2.1, -0.019, w, 4.2, 0.052)
  block(g, m.shadow, 0, 0.071, 0.021, w, 0.142, 0.031)
  block(g, m.green, 0, 0.132, 0.031, w, 0.021, 0.039)
  block(g, m.cream, 0, 0.828, 0.02, w, 0.052, 0.056)
  block(g, m.green, 0, 0.87, 0.024, w, 0.024, 0.029)
}
function panelled(g, m, x, w) {
  const base = group(g, x, 0, 0)
  frame(base, m.green, 0, 0.491, 0.013, w - 0.111, 0.557, 0.019, 0.035)
  frame(base, m.cream, 0, 0.491, 0.036, w - 0.145, 0.52, 0.017, 0.012)
  frame(base, m.green, 0, 2.503, 0.014, w - 0.102, 3.126, 0.018, 0.03)
  frame(base, m.cream, 0, 2.503, 0.024, w - 0.149, 3.054, 0.017, 0.027)
  for (const s of sides) {
    const a = (w / 2 - 0.11) * s
    const stroke = [
      [a, 1.209, 0.038],
      [a, 3.465, 0.038],
      [a * 0.92, 3.668, 0.038],
      [0.73 * a, 3.759, 0.038],
      [0.38 * a, 3.84, 0.038],
      [0.2 * a, 3.824, 0.038],
      [0, 3.896, 0.038],
    ]
    curve(base, m.green, stroke, 0.016)
    curve(
      base,
      m.cream,
      stroke.map(([u, v, t]) => [u * 0.965, v - 0.009, t + 0.011]),
      0.009,
    )
    curve(
      base,
      m.green,
      [
        [a, 1.209, 0.038],
        [a * 0.77, 1.151, 0.038],
        [a * 0.56, 1.14, 0.038],
        [a * 0.21, 1.076, 0.038],
        [0, 1.059, 0.038],
      ],
      0.012,
    )
  }
  for (const h of [1.074, 3.912]) rosette(base, m.cream, 0, h, 0.07, 0.053)
}
function silk(g, m, x, w, h = 4.128, side = 1) {
  const geo = new T.PlaneGeometry(w, h, 64, 18)
  const pt = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pt.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    const a = u * 31.416 + Math.cos(5 * v + u * 9) * 0.44
    const r = Math.cos(a) * 0.062 + 0.012 * Math.sin(a * 2.1)
    pt.setXYZ(
      i,
      pt.getX(i) * (1.064 - 0.134 * v + 0.055 * Math.cos(v * 4.9)),
      pt.getY(i) + r * (1 - v) * 0.284,
      r + 0.019 * Math.sin(4.92 * v),
    )
    uv.setX(i, side > 0 ? u : 1 - u)
  }
  geo.computeVertexNormals()
  add(g, geo, m.curtain, x, h / 2 + 0.019, 0.159)
}
function window(g, m, x) {
  const branch = group(g, x, 0, 0)
  block(branch, m.green, 0, 2.1, 0.014, 1.64, 4.2, 0.038)
  panel(branch, m.window, 0, 2.126, 0.048, 1.53, 3.95)
  for (const s of sides) {
    block(branch, m.cream, s * 0.038, 2.1, 0.067, 0.034, 4.1, 0.034)
    silk(branch, m, s * 0.584, 0.704, 4.128, s)
  }
  block(branch, m.green, 0, 0.24, 0.071, 1.38, 0.36, 0.037)
  block(branch, m.cream, 0, 0.45, 0.096, 1.439, 0.068, 0.107)
  for (const y of [1.55, 2.74, 3.98]) block(branch, m.cream, 0, y, 0.065, 1.46, 0.022, 0.026)
  block(branch, m.shadow, 0, 4.165, 0.165, 1.982, 0.036, 0.057)
}
function doorway(g, m, x, width, open, plate) {
  const d = group(g, x, 0, 0)
  block(d, m.green, 0, 3.68, 0.002, width, 1.06, 0.065)
  for (const s of sides) {
    block(d, m.cream, s * (width / 2 + 0.036), 1.586, 0.01, 0.092, 3.178, 0.124)
    block(d, m.green, s * (width / 2 + 0.016), 1.58, 0.073, 0.025, 3.16, 0.028)
    if (!open) {
      const leaf = group(d, s * width * 0.25, 0, 0.026)
      block(leaf, m.wall, 0, 1.574, 0, width / 2 - 0.005, 3.148, 0.026)
      for (const [y, h] of [
        [0.546, 0.68],
        [1.122, 0.286],
        [2.159, 1.577],
      ]) {
        frame(leaf, m.cream, 0, y, 0.022, width / 2 - 0.126, h, 0.031, 0.026)
        frame(leaf, m.green, 0, y, 0.016, width / 2 - 0.196, h - 0.068, 0.013, 0.033)
      }
    }
    silk(d, m, s * (width / 2 + 0.132), 0.247, 4.2, s)
  }
  // Grisailles directly above the three doors on OA 11234, plates 1 and 2.
  const source = plate === 'middle' ? m.middle : m.east
  const [u, v] = plate === 'left' ? [100, 190] : plate === 'right' ? [557, 644] : [316, 438]
  mapped(d, source, 0, 3.625, 0.052, width, 0.71, [u, 114, v, 114, v, 169, u, 169], 750, 500)
  frame(d, m.cream, 0, 3.625, 0.065, width, 0.71, 0.027, 0.043)
  rosette(d, m.cream, 0, 3.218, 0.107, 0.101)
}
function mirror(g, m, x, w, y, h) {
  const k = group(g, x, y, 0)
  panel(k, m.mirror, 0, 0, 0.045, w, h)
  frame(k, m.green, 0, 0, 0.049, w, h, 0.055, 0.051)
  frame(k, m.cream, 0, 0, 0.074, w - 0.027, h - 0.024, 0.017, 0.041)
  for (const s of sides) {
    curve(
      k,
      m.cream,
      [
        [s * w * 0.5, h * 0.31, 0.092],
        [s * w * 0.463, h * 0.379, 0.092],
        [s * w * 0.314, h * 0.422, 0.092],
        [s * w * 0.237, h * 0.482, 0.092],
        [0, h * 0.492, 0.092],
      ],
      0.022,
    )
    rosette(k, m.cream, s * w * 0.403, h * 0.403, 0.11, 0.064)
  }
  rosette(k, m.cream, 0, h * 0.48, 0.115, 0.115)
  block(k, m.shadow, 0, h * 0.079, 0.047, w, 0.004, 0.005)
}
export function abondantRoom(scene, cuts, texture) {
  const [x, z] = abondantOrigin
  for (const [a, b, c, d] of abondantCuts) cuts.push([x + a, z + b, c, d])
  if (!texture) return
  const m = abondantFinish(texture),
    g = new T.Group()
  m.east = mat({ map: texture('/rooms/fire615.jpg', 1500) })
  m.middle = mat({ map: texture('/rooms/mirror615.jpg', 1500) })
  panel(g, m.floor, 0, 0, L / 2, 2 * W, L).rotation.x = -q
  panel(g, m.cream, 0, H, L / 2, 2 * W, L).rotation.x = q
  const north = group(g, 0, 0, 0.003)
  lining(north, m, 2 * W)
  for (const x of [-2.936, 0, 2.936]) window(north, m, x)
  panelled(north, m, -1.49, 1.07)
  // The other window pier is the pickable example of OA 11234.
  const west = group(g, -W, 0, 4.25, q)
  lining(group(west, -1.24 - 0.99, 0, 0), m, 2.94)
  lining(group(west, 2.52, 0, 0), m, 3.44)
  doorway(west, m, 0, 1.6, true, 'middle')
  for (const s of sides) {
    mirror(west, m, s * 2.466, 1.688, 2.398, 2.91)
    panelled(west, m, s * 1.274, 0.729)
  }
  const east = group(g, W, 0, 3.72, -q)
  lining(group(east, -0.839, 0, 0), m, 5.778)
  lining(group(east, 3.833, 0, 0), m, 0.754)
  mirror(east, m, 0, 1.582, 2.595, 2.699)
  for (const s of sides) panelled(east, m, s * 1.512, 0.91)
  doorway(east, m, -2.862, 1.4, false, 'left')
  doorway(east, m, 2.757, 1.4, true, 'right')
  const south = group(g, 0, 0, L - 0.008, Math.PI)
  lining(south, m, W * 2)
  for (let j = -3; j <= 3; j++) panelled(south, m, j * 1.025, 1.007)
  for (const s of sides) {
    cornice(group(g, s * W, 0, L / 2, -s * q), m, L)
    cornice(group(g, 0, 0, s > 0 ? L : 0, s > 0 ? Math.PI : 0), m, W * 2)
    for (const t of sides) {
      const corner = group(g, s * (W - 0.202), 0, t < 0 ? 0.202 : L - 0.202, -s * (t < 0 ? 0.7854 : 2.3562))
      lining(corner, m, 0.706)
      panelled(corner, m, 0, 0.69)
    }
  }
  const top = group(g, 0, H - 0.027, L / 2)
  top.rotation.x = q
  frame(top, m.green, 0, 0, 0, W * 2 - 0.987, L - 0.987, 0.032, 0.047)
  frame(top, m.cream, 0, 0, 0, W * 2 - 1.132, L - 1.132, 0.062, 0.037)
  rosette(top, m.cream, 0, 0, 0.023, 0.325)
  curve(
    g,
    m.gilt,
    [
      [0, 4.658, 3.94],
      [0, 4.32, 3.94],
    ],
    0.012,
  )
  // The side passage retains the opening onto the adjoining room.
  panel(g, m.floor, 4.88, 0, 4, 1.71, 7.824).rotation.x = -q
  panel(g, m.cream, 4.88, H, 4, 1.71, 7.824).rotation.x = q
  for (const [a, w] of [
    [2.884, 5.77],
    [7.551, 0.758],
  ]) {
    const returnWall = group(g, 4.142, 0, a, q)
    lining(returnWall, m, w)
  }
  block(g, m.cream, 4.872, 2.27, L - 0.044, 1.802, 4.54, 0.08)
  batch(g, Object.values(m))
  g.position.set(x, floor615, z)
  scene.add(g)
}
