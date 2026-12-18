import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { label } from '../egypt/egyptLabel.js'
import { amarnaOrigin, amarnaBounds } from './amarna.js'
import { amarnaFinish } from './amarnaFinish.js'

const [X, Z] = amarnaOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1],
  H = 5.42

// Bilinear reprojection of a carved panel from the left return in AD100321.
// Coordinates on the half-size room photograph, clockwise from upper left.
function carved(g, m, x, y, z, w, h, [a, b, c, d]) {
  const geo = new T.PlaneGeometry(w, h, 10, 6)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    const at = (k) => (a[k] * (1 - u) + b[k] * u) * v + (d[k] * (1 - u) + c[k] * u) * (1 - v)
    uv.setXY(i, at(0) / 1100, 1 - at(1) / 742.5)
  }
  return add(g, geo, m.plate, x, y, z)
}
function panels(g, m, w) {
  block(g, m.wall, 0, H / 2, -0.058, w, H, 0.116)
  block(g, m.oak, 0, 0.593, 0.033, w, 1.186, 0.066)
  for (const [y, h, d, mat] of [
    [0.077, 0.154, 0.117, m.dark],
    [0.153, 0.025, 0.125, m.oak],
    [0.194, 0.019, 0.124, m.gold],
    [0.936, 0.052, 0.103, m.dark],
    [0.984, 0.016, 0.125, m.gold],
    [1.137, 0.031, 0.109, m.gold],
    [1.18, 0.062, 0.128, m.dark],
    [1.222, 0.022, 0.134, m.oak],
  ]) {
    block(g, mat, 0, y, d / 2, w, h, d)
  }
  const n = Math.max(1, Math.round(w / 1.08)),
    span = w / n
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * span - w / 2
    const size = span - 0.215
    block(g, m.dark, t, 0.553, 0.079, size, 0.566, 0.038)
    frame(g, m.oak, t, 0.553, 0.103, size, 0.566, 0.036, 0.047)
    frame(g, m.gold, t, 0.553, 0.122, size - 0.074, 0.492, 0.014, 0.018)
    carved(g, m, t, 1.06, 0.076, span, 0.129, [
      [1, 386],
      [92, 387],
      [92, 413],
      [1, 414],
    ])
    for (const s of sides) block(g, m.gold, t + s * (span * 0.5 - 0.055), 0.552, 0.088, 0.014, 0.62, 0.017)
  }
}
function cornice(g, m, w) {
  for (const [y, h, d, mat] of [
    [5.02, 0.125, 0.126, m.dark],
    [5.09, 0.041, 0.14, m.gold],
    [5.139, 0.063, 0.155, m.oak],
    [5.224, 0.118, 0.202, m.dark],
    [5.3, 0.035, 0.238, m.gold],
    [5.37, 0.11, 0.274, m.oak],
  ])
    block(g, mat, 0, y, d / 2, w, h, d)
  const num = Math.floor(w / 0.146)
  for (let i = 0; i < num; i++) block(g, m.gold, (i - (num - 1) / 2) * 0.146, 5.218, 0.216, 0.062, 0.078, 0.042)
}
function doorway(g, m, north) {
  const height = 3.58,
    length = north ? 0.842 : 1.25
  block(g, m.oak, 0, (H + height) / 2, -0.063, 1.692, H - height, 0.124)
  block(g, m.dark, 0, height + 0.042, -length / 2, 1.69, 0.084, length)
  for (const s of sides) {
    block(g, m.oak, s * 0.926, height / 2, -length / 2, 0.162, height, length)
    for (const [x, w, d, mat] of [
      [0.897, 0.107, 0.136, m.dark],
      [0.965, 0.037, 0.159, m.gold],
      [1.066, 0.167, 0.131, m.oak],
      [1.166, 0.045, 0.15, m.dark],
    ]) {
      block(g, mat, s * x, height / 2, d * 0.5, w, height, d)
    }
    for (let j = -1; j <= 1; j++) block(g, m.gold, s * 1.058 + j * 0.037, 1.85, 0.14, 0.013, 3.2, 0.023)
    for (const [y, h, w, d, mat] of [
      [0.155, 0.31, 0.342, 0.183, m.dark],
      [0.32, 0.036, 0.361, 0.202, m.gold],
      [3.45, 0.117, 0.292, 0.196, m.gold],
      [3.542, 0.075, 0.37, 0.223, m.oak],
    ])
      block(g, mat, s * 1.025, y, d * 0.5, w, h, d)
    const side = group(g, s * 0.841, 0, -length / 2, -s * q)
    for (let j = 0; j < 3; j++) {
      frame(side, m.gold, 0, 0.64 + j * 1.137, 0.003, length - 0.209, 0.91, 0.024, 0.018)
      frame(side, m.dark, 0, 0.64 + j * 1.137, 0.011, length - 0.276, 0.838, 0.031, 0.017)
    }
  }
  panel(g, m.floor, 0, 0.012, -length / 2, 1.692, length).rotation.x = -q
  block(g, m.dark, 0, 4.31, 0.059, 2.376, 1.472, 0.125)
  carved(g, m, 0, 4.383, 0.128, 2.046, 1.113, [
    [304, 39],
    [430, 86],
    [428, 187],
    [302, 157],
  ])
  frame(g, m.gold, 0, 4.383, 0.138, 2.046, 1.113, 0.031, 0.049)
  frame(g, m.oak, 0, 4.383, 0.133, 2.156, 1.224, 0.059, 0.084)
  for (const [y, h, w, d, mat] of [
    [3.606, 0.048, 2.341, 0.186, m.gold],
    [3.68, 0.103, 2.382, 0.21, m.oak],
    [3.753, 0.045, 2.431, 0.253, m.gold],
  ])
    block(g, mat, 0, y, d / 2, w, h, d)
  label(group(g, -1.355, 1.621, 0.022, pi), m, north ? '637' : '639', 0, 0, 0, 0.281, 0.176, true)
}
function shell(g, m) {
  panel(g, m.floor, 0, 0.012, 0, 10.79, 8.71).rotation.x = -q
  panel(g, m.ceiling, 0, H, 0, 10.79, 8.71).rotation.x = q
  for (const s of sides) {
    const long = group(g, 5.283 * s, 0, 0, -s * q)
    panels(long, m, 8.52)
    cornice(long, m, 8.52)
    frame(long, m.dark, 0, 3.071, 0.05, 7.69, 3.556, 0.112, 0.098)
    frame(long, m.gold, 0, 3.071, 0.109, 7.72, 3.586, 0.039, 0.042)
    frame(long, m.oak, 0, 3.071, 0.034, 7.991, 3.857, 0.073, 0.069)
    const end = group(g, 0, 0, s * 4.247, s > 0 ? pi : 0)
    panels(end, m, 5.72)
    cornice(end, m, 10.581)
    for (const dir of sides) {
      panels(group(end, dir * 4.921, 0, 0), m, 0.742)
      doorway(group(end, dir * 3.705, 0, 0), m, s < 0)
      block(end, m.dark, dir * 5.146, H / 2, 0.077, 0.247, H, 0.187)
      block(end, m.gold, dir * 5.059, H / 2, 0.178, 0.033, H, 0.03)
    }
  }
}

// The two wider freestanding cases are open below the tray, with dark
// slab legs. The two wall cases have continuous bases and lower glazing.
function vitrine(g, m, index, shelf, top) {
  const [a, b, c, d] = amarnaBounds[index]
  const rear = index === 2 || index === 5
  const t = group(g, (a + b) / 2, 0, (c + d) / 2, rear ? q : 0)
  const w = rear ? d - c : b - a,
    depth = rear ? b - a : d - c
  const glassH = top - shelf,
    y = (top + shelf) / 2
  if (rear) {
    block(t, m.metal, 0, shelf / 2, 0, w, shelf, depth)
    block(t, m.back, 0, shelf + 0.371, -0.049, w - 0.094, 0.736, 0.023)
  } else {
    for (const s of sides) {
      block(t, m.metal, s * (w / 2 - 0.061), shelf / 2 - 0.027, 0, 0.122, shelf - 0.08, depth - 0.012)
      block(t, m.edge, s * (w / 2 - 0.061), 0.026, 0, 0.106, 0.052, depth - 0.035)
    }
    block(t, m.metal, 0, shelf - 0.062, 0, w, 0.118, depth)
    block(t, m.stone, 0, shelf - 0.008, 0, w - 0.018, 0.016, depth - 0.018)
  }
  for (const s of sides) {
    panel(t, m.glass, 0, y, (s * depth) / 2, w, glassH)
    panel(t, m.glass, (s * w) / 2, y, 0, depth, glassH).rotation.y = q
    for (const edge of sides) block(t, m.edge, (s * w) / 2, y, (edge * depth) / 2, 0.009, glassH, 0.009)
    block(t, m.edge, 0, top, (s * depth) / 2, w, 0.009, 0.014)
    block(t, m.edge, (s * w) / 2, top, 0, 0.014, 0.009, depth)
    if (!rear) {
      const z = s * (depth / 2 - 0.084)
      block(t, m.metal, 0, top + 0.039, z, w, 0.073, 0.136)
      block(t, m.chrome, 0, top - 0.002, z, w - 0.08, 0.007, 0.106)
      const count = Math.round(w / 0.239)
      for (let i = 0; i < count; i++)
        block(t, m.lamp, ((i + 0.5) / count - 0.5) * w, top - 0.01, z, w / count - 0.025, 0.013, 0.073)
    }
  }
  panel(t, m.glass, 0, top, 0, w, depth).rotation.x = q
}
function cases(g, m) {
  vitrine(g, m, 0, 1.03, 2.273)
  vitrine(g, m, 1, 1.017, 2.232)
  vitrine(g, m, 2, 1.073, 2.191)
  vitrine(g, m, 4, 1.017, 2.213)
  vitrine(g, m, 5, 1.116, 2.185)
  block(g, m.stone, 1.86, 1.11, 0.06, 0.414, 0.16, 0.357)
  block(g, m.stone, -2.253, 1.2025, 2.397, 1.12, 0.371, 0.408)
  block(g, m.metal, -4.52, 1.1535, 0, 0.684, 2.307, 0.658)
  block(g, m.card, -4.173, 1.064, 0.215, 0.013, 0.079, 0.189)
  block(g, m.stone, -1.174, 1.06, -2.162, 0.145, 0.086, 0.128)
}
export function amarnaRoom(scene, cuts, tex) {
  for (const [a, b, c, d] of amarnaBounds)
    cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!tex) return
  const g = new T.Group(),
    m = amarnaFinish(tex)
  shell(g, m)
  cases(g, m)
  batch(g, Object.values(m))
  g.traverse((o) => {
    if (o.material === m.glass) {
      o.renderOrder = 4
      o.raycast = () => {}
    }
  })
  g.position.set(X, 0, Z)
  scene.add(g)
}
