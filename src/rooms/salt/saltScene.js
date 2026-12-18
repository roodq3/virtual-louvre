import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { label } from '../egypt/egyptLabel.js'
import { saltOrigin, saltBounds, saltSets } from './salt.js'
import { saltFinish } from './saltFinish.js'

const [X, Z] = saltOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1],
  H = 5.12

// Bilinear reprojection of a carved panel from _MG_9949.
// Coordinates on the half-size room photograph, clockwise from upper left.
function carved(g, m, x, y, z, w, h, [a, b, c, d], material = m.plate) {
  const geo = new T.PlaneGeometry(w, h, 10, 6)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    const at = (k) => (a[k] * (1 - u) + b[k] * u) * v + (d[k] * (1 - u) + c[k] * u) * (1 - v)
    uv.setXY(i, at(0) / 1100, 1 - at(1) / 733)
  }
  return add(g, geo, material, x, y, z)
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
      [498, 582],
      [654, 580],
      [654, 600],
      [498, 602],
    ])
    if (size > 0.27)
      carved(
        g,
        m,
        t,
        0.553,
        0.102,
        size - 0.103,
        0.44,
        [
          [503, 611],
          [578, 610],
          [579, 656],
          [503, 656],
        ],
        m.actual,
      )
    for (const s of sides) block(g, m.gold, t + s * (span * 0.5 - 0.055), 0.552, 0.088, 0.014, 0.62, 0.017)
  }
}
function cornice(g, m, w) {
  for (const [y, h, d, mat] of [
    [4.72, 0.125, 0.126, m.dark],
    [4.79, 0.041, 0.14, m.gold],
    [4.839, 0.063, 0.155, m.oak],
    [4.924, 0.118, 0.202, m.dark],
    [5, 0.035, 0.238, m.gold],
    [5.07, 0.11, 0.274, m.oak],
  ])
    block(g, mat, 0, y, d / 2, w, h, d)
  const num = Math.floor(w / 0.146)
  for (let i = 0; i < num; i++) block(g, m.gold, (i - (num - 1) / 2) * 0.146, 4.918, 0.216, 0.062, 0.078, 0.042)
}
function doorway(g, m, north, w = 1.69) {
  const height = 3.58,
    length = north ? 0.643 : 1.082
  block(g, m.oak, 0, (H + height) / 2, -0.063, w, H - height, 0.124)
  block(g, m.dark, 0, height + 0.042, -length / 2, w, 0.084, length)
  for (const s of sides) {
    block(g, m.oak, s * (w / 2 + 0.081), height / 2, -length / 2, 0.162, height, length)
    for (const [x, w, d, mat] of [
      [0.897, 0.107, 0.136, m.dark],
      [0.965, 0.037, 0.159, m.gold],
      [1.066, 0.167, 0.131, m.oak],
      [1.166, 0.045, 0.15, m.dark],
    ]) {
      block(g, mat, s * (x + w / 2 - 0.845), height / 2, d * 0.5, w, height, d)
    }
    for (let j = -1; j <= 1; j++)
      block(g, m.gold, s * (w / 2 + 0.213) + j * 0.037, 1.85, 0.14, 0.013, 3.2, 0.023)
    for (const [y, h, w, d, mat] of [
      [0.155, 0.31, 0.342, 0.183, m.dark],
      [0.32, 0.036, 0.361, 0.202, m.gold],
      [3.45, 0.117, 0.292, 0.196, m.gold],
      [3.542, 0.075, 0.37, 0.223, m.oak],
    ])
      block(g, mat, s * (w / 2 + 0.18), y, d * 0.5, w, h, d)
    const side = group(g, s * (w / 2 - 0.004), 0, -length / 2, -s * q)
    for (let j = 0; j < 3; j++) {
      frame(side, m.gold, 0, 0.64 + j * 1.137, 0.003, length - 0.209, 0.91, 0.024, 0.018)
      frame(side, m.dark, 0, 0.64 + j * 1.137, 0.011, length - 0.276, 0.838, 0.031, 0.017)
    }
  }
  panel(g, m.floor, 0, 0.012, -length / 2, w, length).rotation.x = -q
  block(g, m.dark, 0, 4.158, 0.059, 2.376, 1.184, 0.125)
  carved(g, m, 0, 4.165, 0.128, 1.954, 0.978, [
    [178, 315],
    [330, 315],
    [327, 406],
    [174, 406],
  ])
  frame(g, m.oak, 0, 4.165, 0.13, 1.954, 0.978, 0.058, 0.066)
  frame(g, m.gold, 0, 4.165, 0.164, 1.954, 0.978, 0.013, 0.008)
  for (const [y, h, d, mat] of [
    [3.604, 0.048, 0.19, m.trim],
    [3.663, 0.075, 0.24, m.wood],
    [3.717, 0.033, 0.27, m.dark],
  ])
    block(g, mat, 0, y, d / 2, 2.368, h, d)
  label(group(g, -1.315, 1.621, 0.137, pi), m, north ? '638' : '640', 0, 0, 0, 0.281, 0.176, true)
}
function sash(g, m) {
  // West opening and panelled interior shutters in the left margin.
  panel(g, m.window, 0, 2.174, 0.017, 2.32, 3.84)
  block(g, m.oak, 0, 0.13, 0.047, 2.32, 0.26, 0.106)
  block(g, m.wood, 0, 4.604, 0.046, 2.32, 1.032, 0.1)
  frame(g, m.dark, 0, 2.174, 0.117, 2.32, 3.84, 0.112, 0.168)
  frame(g, m.trim, 0, 2.174, 0.21, 2.54, 4.06, 0.038, 0.038)
  block(g, m.wood, 0, 2.174, 0.064, 0.072, 3.84, 0.086)
  block(g, m.wood, 0, 2.93, 0.064, 2.32, 0.081, 0.086)
  for (const s of sides) {
    const t = group(g, s * 1.037, 0, 0.182, -s * 0.617)
    block(t, m.oak, 0, 2.174, 0, 0.312, 3.84, 0.065)
    for (let i = 0; i < 7; i++) {
      const y = 0.536 + i * 0.546
      block(t, m.wood, 0, y, 0.036, 0.222, 0.426, 0.022)
      frame(t, m.trim, 0, y, 0.051, 0.221, 0.427, 0.012, 0.016)
      frame(t, m.oak, 0, y, 0.054, 0.166, 0.372, 0.023, 0.027)
    }
  }
}
function ceiling(g, m) {
  panel(g, m.wood, 0, H, 0, 10.79, 8.97).rotation.x = q
  const top = group(g, 0, H - 0.04, 0)
  top.rotation.x = q
  // Visible heraldic frieze in the north half. Mirror across the
  // transverse axis to continue the cut-off ornament.
  for (const s of sides) {
    const half = group(top, 0, 0, 0)
    if (s > 0) half.rotation.z = pi
    carved(half, m, 0, -1.12, 0.018, 6.44, 2.24, [
      [207, 1],
      [872, 1],
      [793, 162],
      [284, 162],
    ])
    for (const [a, b, rot, num, span] of [
      [0, -2.732, 0, 9, 0.721],
      [-3.713, 0, -q, 9, 0.707],
    ]) {
      const row = group(top, a * s, b * s, 0)
      row.rotation.z = rot + (s < 0 ? pi : 0)
      for (let i = -(num - 1) / 2; i <= (num - 1) / 2; i++) {
        const x = i * span
        block(row, m.oak, x, 0, 0.034, span, 0.807, 0.076)
        frame(row, m.dark, x, 0, 0.096, 0.572, 0.589, 0.048, 0.062)
        frame(row, m.trim, x, 0, 0.11, 0.497, 0.514, 0.021, 0.032)
        carved(row, m, x, 0, 0.079, 0.497, 0.514, [
          [456, 185],
          [514, 184],
          [514, 209],
          [459, 209],
        ])
      }
    }
    for (const [x, y, rot, n] of [
      [0, 3.46, 0, 32],
      [4.49, 0, q, 25],
    ]) {
      const border = group(top, x * s, y * s, 0)
      border.rotation.z = rot
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * 0.268
        block(border, m.dark, u, 0, 0.082, 0.245, 0.276, 0.106)
        carved(border, m, u, 0, 0.14, 0.217, 0.238, [
          [421, 243],
          [436, 243],
          [436, 255],
          [421, 255],
        ])
      }
    }
  }
  for (const [w, d, t, h, mat] of [
    [6.44, 4.48, 0.07, 0.088, m.gold],
    [6.58, 4.62, 0.087, 0.117, m.dark],
    [8.29, 6.36, 0.093, 0.174, m.oak],
    [8.49, 6.56, 0.021, 0.185, m.trim],
    [9.18, 7.22, 0.17, 0.114, m.dark],
    [9.53, 7.57, 0.044, 0.163, m.trim],
  ])
    frame(top, mat, 0, 0, h / 2, w, d, t, h)
  // Relief of the oval lip, visible along the upper edge of the room plate.
  for (const [radius, thickness, mat] of [
    [1.71, 0.067, m.gold],
    [1.796, 0.024, m.bright],
    [1.842, 0.04, m.trim],
  ]) {
    const ring = add(top, new T.TorusGeometry(radius, thickness, 8, 116), mat, 0, 0, 0.072)
    ring.scale.x = 1.324
  }
}
function shell(g, m) {
  panel(g, m.floor, 0, 0.012, 0, 10.79, 8.97).rotation.x = -q
  ceiling(g, m)
  for (const s of sides) {
    const side = group(g, s * 5.283, 0, 0, -s * q)
    cornice(side, m, 8.808)
    if (s < 0) {
      // Local x increases to the north on the west wall.
      panels(group(side, -2.363, 0, 0), m, 4.046)
      panels(group(side, 3.183, 0, 0), m, 2.406)
      sash(group(side, 0.82, 0, 0), m)
    } else {
      panels(side, m, 8.794)
      frame(side, m.oak, 0, 2.961, 0.055, 7.981, 3.154, 0.125, 0.098)
      frame(side, m.trim, 0, 2.961, 0.107, 8.069, 3.242, 0.026, 0.031)
    }
    const end = group(g, 0, 0, 4.38 * s, s > 0 ? pi : 0)
    cornice(end, m, 10.61)
    if (s < 0) panels(end, m, 5.72)
    else doorway(group(end, 0.13, 0, 0), m, false, 1.56)
    for (const d of sides) {
      panels(group(end, d * 4.927, 0, 0), m, 0.754)
      if (s > 0) {
        const edge = 0.78 + d * 0.13
        panels(group(end, d * (edge + 2.86) * 0.5, 0, 0), m, 2.86 - edge)
      }
      doorway(group(end, d * 3.705, 0, 0), m, s < 0)
      block(end, m.dark, d * 5.143, H / 2, 0.084, 0.246, H, 0.196)
      block(end, m.trim, d * 5.056, H / 2, 0.185, 0.03, H, 0.026)
    }
  }
}
// Sample the lower silhouette of the carved drapery. Keeping the
// opening between the folds clear lets the alcove move in parallax.
const outline = [
  [337, 422],
  [380, 419],
  [404, 399],
  [435, 406],
  [465, 398],
  [490, 383],
  [515, 369],
  [539, 363],
  [562, 367],
  [596, 386],
  [623, 401],
  [650, 405],
  [676, 402],
  [694, 420],
  [741, 422],
]
function lambrequin(g, m) {
  const geometry = new T.PlaneGeometry(4.51, 1.426, 100, 22)
  const { position: p, uv } = geometry.attributes
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = 1 - uv.getY(i),
      edge = 337 + 404 * u
    const k = Math.max(
      1,
      outline.findIndex(([a]) => a >= edge),
    )
    const [a, b] = outline[k - 1],
      [c, d] = outline[k]
    const end = b + ((d - b) * (edge - a)) / (c - a)
    const y = 291 + v * (end - 291),
      x = (343 + 392 * u) * (1 - v) + edge * v
    const radius = Math.hypot(x - 539, y - 318)
    const medallion = 0.122 * Math.exp(-((radius / 36) ** 4))
    const ripple = 0.021 * Math.sin(14 * v + 6 * Math.sin(u * 11)) * (0.1 + 0.9 * v)
    uv.setXY(i, x / 1100, 1 - y / 733)
    p.setXYZ(i, p.getX(i), 4.326 - (y - 291) * 0.01068, medallion + ripple + 0.042 * Math.sin(v * pi))
  }
  geometry.computeVertexNormals()
  add(g, geometry, m.plate, 0, 0, 0.152)
  add(g, new T.TorusGeometry(0.316, 0.019, 10, 64), m.bright, 0, 4.04, 0.258)
}
function alcove(g, m) {
  const t = group(g, -0.06, 0, -2.758)
  block(t, m.red, 0, 2.725, -1.575, 3.616, 2.942, 0.058)
  frame(t, m.trim, 0, 2.725, -1.537, 3.616, 2.942, 0.041, 0.026)
  block(t, m.wood, 0, 0.146, -0.812, 3.696, 0.292, 1.6)
  block(t, m.oak, 0, 0.306, -0.879, 3.66, 0.048, 1.461)
  block(t, m.dark, 0, 0.34, -0.966, 3.652, 0.031, 1.286)
  const back = group(t, 0, 0.298, -1.598)
  block(back, m.wood, 0, 0.492, 0.018, 3.64, 0.984, 0.046)
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.728
    carved(back, m, x, 0.418, 0.05, 0.693, 0.655, [
      [434, 609],
      [493, 608],
      [494, 662],
      [434, 662],
    ])
    frame(back, m.trim, x, 0.418, 0.061, 0.648, 0.613, 0.025, 0.035)
    carved(back, m, x, 0.883, 0.054, 0.728, 0.201, [
      [438, 582],
      [499, 581],
      [498, 601],
      [438, 602],
    ])
  }
  for (const s of sides) {
    const a = s < 0 ? 1.831 : 1.83,
      width = s < 0 ? 0.901 : 1.022
    block(t, m.wood, s * (a + width / 2), H / 2, -0.808, width, H, 1.617)
    block(t, m.dark, s * 2.017, 1.592, 0.026, 0.444, 3.185, 0.061)
    block(t, m.dark, s * 1.802, 2.008, -0.784, 0.102, 3.998, 1.562)
    const facing = group(t, s * 2.516, 0, 0.01)
    for (const [x, w, mat] of [
      [-0.197, 0.078, m.trim],
      [0.194, 0.052, m.dark],
      [-0.12, 0.022, m.gold],
    ]) {
      block(facing, mat, x * s, 2.356, 0.036, w, 4.708, 0.07)
    }
    for (const y of [1.228, 3.46]) {
      frame(facing, m.oak, 0, y, 0.033, 0.212, 2.066, 0.05, 0.062)
      frame(facing, m.trim, 0, y, 0.062, 0.151, 1.955, 0.016, 0.014)
    }
    for (const h of [0, 1]) {
      const upright = group(t, s * 1.742, 0, -0.768, -s * q)
      const y = 0.969 + 1.843 * h
      frame(upright, m.trim, 0, y, 0, 1.273, 1.638, 0.048, 0.046)
      frame(upright, m.oak, 0, y, 0.013, 1.091, 1.451, 0.094, 0.041)
    }
    block(t, m.wood, s * 2.033, 0.104, 0.059, 0.526, 0.208, 0.149)
    carved(
      t,
      m,
      s * 2.025,
      1.596,
      0.1,
      0.461,
      2.814,
      s < 0
        ? [
            [342, 416],
            [379, 418],
            [368, 694],
            [334, 694],
          ]
        : [
            [699, 416],
            [736, 417],
            [745, 690],
            [717, 690],
          ],
    )
    for (const dx of [-0.219, -0.137, 0.199])
      block(t, m.gold, s * (2.025 + dx), 1.589, 0.099, 0.017, 2.791, 0.046)
    block(t, m.chrome, 0.914 * s, 0.192, 0.014, 0.021, 0.384, 0.021)
  }
  block(t, m.chrome, 0, 0.386, 0.01, 3.621, 0.011, 0.012)
  block(t, m.wood, 0, 4.448, -0.81, 4.476, 1.34, 1.616)
  block(t, m.dark, 0, 3.782, -0.839, 3.591, 0.058, 1.451)
  lambrequin(t, m)
  for (const [y, h, w, d, mat] of [
    [4.349, 0.046, 4.56, 0.113, m.bright],
    [4.417, 0.096, 4.678, 0.121, m.gold],
    [4.479, 0.031, 4.73, 0.176, m.dark],
    [4.528, 0.071, 4.788, 0.23, m.gold],
    [4.591, 0.055, 4.84, 0.268, m.bright],
  ]) {
    block(t, mat, 0, y, d / 2, w, h, d)
  }
  carved(t, m, 0, 4.426, 0.125, 4.663, 0.092, [
    [333, 278],
    [742, 277],
    [737, 288],
    [339, 289],
  ])
  carved(t, m, 0, 4.526, 0.233, 4.782, 0.069, [
    [329, 268],
    [748, 267],
    [746, 274],
    [331, 275],
  ])
}
function vitrine(g, m, index, shelf, top) {
  const [a, b, c, d] = saltBounds[index]
  const rear = index === 1
  const t = group(g, (a + b) / 2, 0, (c + d) / 2, rear ? q : 0)
  const w = rear ? d - c : b - a,
    depth = rear ? b - a : d - c
  const glassH = top - shelf,
    y = (top + shelf) / 2
  if (rear) {
    block(t, m.metal, 0, shelf / 2, 0, w, shelf, depth)
    block(t, m.screen, 0, y, -0.052, w - 0.024, glassH, 0.042)
    block(t, m.screen, 0, y, 0.134, w - 0.024, glassH, 0.412)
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
    {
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
  vitrine(g, m, 0, 1.015, 2.245)
  vitrine(g, m, 1, 0.59, 2.266)
  vitrine(g, m, 2, 1.012, 2.234)
  vitrine(g, m, 3, 1.007, 2.291)
  block(g, m.stone, -2.232, 1.073, 0.632, 0.176, 0.132, 0.164)
  block(g, m.chrome, -2.232, 1.169, 0.627, 0.009, 0.06, 0.009)
  block(g, m.screen, 3.247, 1.618, 0.792, 1.754, 1.212, 0.051)
  block(g, m.glass, 3.247, 1.085, 0.911, 1.743, 0.015, 0.216)
  block(g, m.edge, 3.247, 1.078, 1.02, 1.743, 0.015, 0.011)
  for (const s of sides) {
    block(g, m.metal, -2.237, 1.065, -1.93 + s * 0.065, 0.016, 0.11, 0.013)
    block(g, m.chrome, 2.134, 0.808, -2.105 + s * 0.122, 0.013, 0.44, 0.014)
  }
  block(g, m.edge, 2.135, 1.011, -2.105, 0.163, 0.016, 0.295)
  for (const [z, y, width] of [
    [-1.153, 1.064, 0.66],
    [-0.547, 1.344, 0.385],
    [0.081, 0.688, 0.73],
  ])
    for (const s of sides) block(g, m.chrome, 2.18, y - 0.009, z + s * 0.302 * width, 0.116, 0.018, 0.025)
}
// Unidentified foreground pieces stay together in the room photograph.
function ensembles(scene, m) {
  const sets = group(scene, X, 0, Z)
  for (const [i, w] of saltSets.entries()) {
    const region =
      i === 0
        ? [
            [1002, 581],
            [1079, 580],
            [1079, 609],
            [1002, 611],
          ]
        : [
            [49, 656],
            [78, 656],
            [78, 693],
            [49, 693],
          ]
    const art = carved(
      sets,
      m,
      w.u,
      i === 0 ? 1.211 : 1.325,
      w.d,
      i === 0 ? 1.3 : 0.232,
      i === 0 ? 0.369 : 0.382,
      region,
      m.ensemble,
    )
    art.userData.roomCase = w
  }
}
export function saltRoom(scene, cuts, tex) {
  for (const [a, b, c, d] of saltBounds) cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!tex) return
  const g = new T.Group(),
    m = saltFinish(tex)
  shell(g, m)
  alcove(g, m)
  cases(g, m)
  ensembles(scene, m)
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
