import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { label } from '../egypt/egyptLabel.js'
import { amunOrigin, amunBounds } from './amun.js'
import { amunFinish } from './amunFinish.js'

const [X, Z] = amunOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1],
  H = 5.36

// Bilinear reprojection of a carved panel from CD201327.
// Coordinates on the 740 × 494 room photograph, clockwise from upper left.
function carved(g, m, x, y, z, w, h, [a, b, c, d], material = m.plate) {
  const geo = new T.PlaneGeometry(w, h, 10, 6)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    const at = (k) => (a[k] * (1 - u) + b[k] * u) * v + (d[k] * (1 - u) + c[k] * u) * (1 - v)
    uv.setXY(i, at(0) / 740, 1 - at(1) / 494)
  }
  return add(g, geo, material, x, y, z)
}
// Repeated architectural mouldings. Only the visible carved surfaces of
// CD201327 are sampled here. No object images are baked into the wall.
const leaf = [
  [481, 166],
  [516, 164],
  [516, 249],
  [481, 250],
]
const capital = [
  [568, 58],
  [601, 52],
  [594, 85],
  [572, 88],
]
const crown = [
  [626, 78],
  [729, 67],
  [729, 100],
  [627, 107],
]
const royal = [
  [432, 92],
  [521, 82],
  [521, 102],
  [432, 111],
]
const vault = [
  [343, 4],
  [420, 2],
  [425, 37],
  [350, 45],
]
function pilaster(g, m, x) {
  const t = group(g, x, 0, 0)
  block(t, m.wood, 0, 2.432, 0.076, 0.474, 4.864, 0.152)
  for (const [y, h, w, d, f] of [
    [0.147, 0.294, 0.606, 0.234, m.dark],
    [0.306, 0.04, 0.608, 0.252, m.oak],
    [0.725, 0.79, 0.522, 0.196, m.wood],
    [1.157, 0.119, 0.588, 0.239, m.dark],
    [1.238, 0.04, 0.6, 0.254, m.oak],
    [4.333, 0.075, 0.51, 0.197, m.trim],
    [4.585, 0.437, 0.558, 0.214, m.wood],
    [4.824, 0.07, 0.696, 0.27, m.trim],
  ]) {
    block(t, f, 0, y, d / 2, w, h, d)
  }
  for (let j = -4; j <= 4; j++) block(t, j % 2 ? m.oak : m.wood, j * 0.049, 2.774, 0.169, 0.028, 3.021, 0.03)
  carved(t, m, 0, 4.587, 0.223, 0.603, 0.429, capital)
  frame(t, m.oak, 0, 0.728, 0.117, 0.401, 0.614, 0.021, 0.024)
}
function dado(g, m, w) {
  const n = Math.max(1, Math.round(w / 1.28))
  block(g, m.wall, 0, H / 2, -0.031, w, H, 0.084)
  for (let i = 0; i < n; i++) {
    const t = group(g, ((i + 0.5 - n / 2) * w) / n, 0, 0)
    frame(t, m.wood, 0, 0.697, 0.048, w / n - 0.143, 0.74, 0.053, 0.07)
    frame(t, m.oak, 0, 0.697, 0.056, w / n - 0.213, 0.661, 0.016, 0.034)
    if (w / n > 0.64) {
      frame(t, m.wood, 0, 2.939, 0.049, w / n - 0.173, 2.968, 0.057, 0.069)
      frame(t, m.oak, 0, 2.939, 0.062, w / n - 0.272, 2.872, 0.022, 0.039)
    }
  }
  for (const [y, h, d, f] of [
    [0.107, 0.214, 0.12, m.dark],
    [0.229, 0.03, 0.127, m.oak],
    [1.135, 0.064, 0.112, m.wood],
    [1.209, 0.084, 0.139, m.dark],
    [1.273, 0.028, 0.141, m.oak],
  ]) {
    block(g, f, 0, y, d / 2, w, h, d)
  }
}
function door(g, m, width, open, center = false) {
  const h = center ? 3.87 : 3.48
  if (!open) {
    block(g, m.dark, 0, h / 2, 0.025, width, h, 0.058)
    for (const dir of sides) {
      const t = group(g, dir * width * 0.244, 0, 0.061)
      block(t, m.wood, 0, h / 2, 0, width * 0.481, h, 0.069)
      for (const [y, hh] of [
        [0.531, 0.669],
        [1.76, 1.447],
        [2.975, 0.689],
      ]) {
        frame(t, m.dark, 0, y, 0.043, width * 0.388, hh, 0.038, 0.041)
        frame(t, m.oak, 0, y, 0.06, width * 0.359, hh - 0.052, 0.024, 0.024)
        carved(t, m, 0, y, 0.04, width * 0.35, hh - 0.067, y === 1.76 ? leaf : royal)
      }
    }
  } else {
    const len = center ? 2.59 : 0.61
    block(g, m.wood, 0, h + 0.042, -len / 2, width, 0.093, len)
    panel(g, m.floor, 0, 0.012, -len / 2, width, len).rotation.x = -q
    for (const dir of sides) {
      const reveal = group(g, dir * (width / 2 - 0.024), 0, -len / 2, -dir * q)
      block(reveal, m.wood, 0, h / 2, -0.057, len, h, 0.116)
      if (center) {
        for (const a of sides) {
          const section = group(reveal, a * 0.615, 0, 0)
          frame(section, m.oak, 0, 1.886, 0.012, 1.084, 3.474, 0.036, 0.036)
          carved(section, m, 0, 1.899, 0.019, 0.939, 2.329, leaf)
          frame(section, m.dark, 0, 1.899, 0.027, 0.993, 2.38, 0.044, 0.035)
        }
      }
    }
  }
  for (const dir of sides) {
    for (const [x, w, d, mat] of [
      [0.05, 0.113, 0.171, m.wood],
      [0.107, 0.036, 0.205, m.oak],
      [0.172, 0.089, 0.153, m.wood],
      [0.222, 0.027, 0.167, m.dark],
    ]) {
      block(g, mat, dir * (width / 2 + x), h / 2, d / 2, w, h, d)
    }
  }
  block(g, m.wood, 0, (H + h) / 2, 0.026, width + 0.456, H - h, 0.14)
  for (const [dy, hh, d, mat] of [
    [0.039, 0.11, 0.198, m.dark],
    [0.123, 0.07, 0.227, m.oak],
    [0.18, 0.048, 0.25, m.wood],
  ]) {
    block(g, mat, 0, h + dy, d / 2, width + 0.557, hh, d)
  }
  const mid = (h + 4.995) / 2
  const dh = 4.492 - h
  frame(g, m.dark, 0, mid, 0.141, width - 0.054, dh, 0.086, 0.098)
  frame(g, m.oak, 0, mid, 0.151, width - 0.161, dh - 0.117, 0.035, 0.084)
  carved(g, m, 0, mid, 0.119, width - 0.197, dh - 0.158, center ? royal : crown)
}
function cornice(g, m, w) {
  for (const [y, h, d, f] of [
    [4.777, 0.064, 0.17, m.wood],
    [4.837, 0.06, 0.231, m.dark],
    [4.879, 0.029, 0.254, m.trim],
    [5.018, 0.235, 0.182, m.trim],
    [5.155, 0.041, 0.237, m.gold],
    [5.219, 0.115, 0.296, m.wood],
    [5.298, 0.048, 0.334, m.oak],
    [5.35, 0.075, 0.369, m.dark],
  ]) {
    block(g, f, 0, y, d / 2, w, h, d)
  }
  const n = Math.round(w / 0.138)
  for (let i = 0; i < n; i++) block(g, m.wood, ((i + 0.5 - n / 2) * w) / n, 5.033, 0.197, 0.053, 0.19, 0.047)
  // Coved perimeter leading up to the painted ceiling.
  const meridian = group(g, 0, 5.737, 0.759)
  meridian.rotation.x = 0.741
  const cols = Math.round(w / 1.69)
  for (let i = 0; i < cols; i++) {
    const t = group(meridian, ((i + 0.5 - cols / 2) * w) / cols, 0, 0)
    block(t, m.trim, 0, 0, -0.033, w / cols, 1.227, 0.066)
    frame(t, m.dark, 0, 0, 0.029, w / cols - 0.12, 1.066, 0.046, 0.074)
    carved(t, m, 0, 0, 0.012, w / cols - 0.168, 1.013, vault)
  }
}
function windowBay(g, m) {
  const w = 2.092
  panel(g, m.window, 0, 2.538, 0.071, w, 4.061)
  frame(g, m.dark, 0, 2.538, 0.127, w, 4.061, 0.124, 0.177)
  frame(g, m.oak, 0, 2.538, 0.219, w + 0.187, 4.258, 0.042, 0.031)
  block(g, m.wood, 0, 2.538, 0.142, 0.113, 4.086, 0.156)
  block(g, m.wood, 0, 3.749, 0.146, w, 0.137, 0.173)
  for (let j = 1; j <= 4; j++) block(g, m.wood, 0, 0.508 + j * 0.648, 0.097, w, 0.034, 0.044)
  for (const dir of sides) {
    const t = group(g, dir * 0.554, 0.381, 0.183)
    block(t, m.wood, 0, 0, 0, 1.108, 0.66, 0.131)
    frame(t, m.oak, 0, 0, 0.062, 0.87, 0.462, 0.033, 0.041)
  }
}
function shell(g, m) {
  panel(g, m.floor, 0, 0.012, 0, 10.79, 10.27).rotation.x = -q
  const lid = group(g, 0, 6.141, 0, q)
  panel(lid, m.trim, 0, 0, 0, 9.13, 9.38).rotation.x = q
  for (const d of sides) {
    const t = group(g, d * 5.33, 0, 0, -d * q)
    dado(t, m, 10.269)
    if (d > 0) windowBay(group(t, 1.696, 0, 0.091), m)
    for (const x of [-4.786, 0.264, 3.124, 4.778]) pilaster(t, m, x)
    cornice(t, m, 10.457)
    const end = group(g, 0, 0, d * 5.135, d < 0 ? 0 : pi)
    const south = d > 0
    // Keep every opening of the floor-plan mask free. Closed leaves stand
    // against the two solid returns on the south side.
    const bays = south
      ? [
          [-3.65, 1.598, false],
          [-0.195, 3.07, true],
          [3.74, 1.657, false],
        ]
      : [
          [-3.705, 1.69, true],
          [-0.067, 1.55, true],
          [3.705, 1.69, true],
        ]
    let x = -5.397
    for (const [u, w, open] of bays) {
      const span = u - w / 2 - x
      dado(group(end, x + span / 2, 0, 0), m, span)
      door(group(end, u, 0, 0), m, w, open, south && open)
      x = u + w / 2
    }
    dado(group(end, (5.397 + x) / 2, 0, 0), m, 5.397 - x)
    for (const k of [-4.963, -2.327, 2.023, 4.988]) pilaster(end, m, k)
    cornice(end, m, 10.79)
    if (!south) label(group(end, 1.427, 1.62, 0.125, pi), m, '639', 0, 0, 0, 0.284, 0.174, true)
  }
}

function vitrine(g, m, index, shelf, top) {
  const [a, b, c, d] = amunBounds[index]
  const rear = index === 1 || index === 2
  const t = group(g, (a + b) / 2, 0, (c + d) / 2, rear ? q : 0)
  const w = rear ? d - c : b - a,
    depth = rear ? b - a : d - c
  const glassH = top - shelf,
    y = (top + shelf) / 2
  if (rear) {
    block(t, m.metal, 0, shelf / 2, 0, w, shelf, depth)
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
  block(g, m.metal, -0.06, 0.048, 1.3, 0.723, 0.087, 1.022)
  block(g, m.stone, -0.06, 0.387, 1.3, 0.768, 0.629, 1.076)
  vitrine(g, m, 1, 0.266, 2.139)
  vitrine(g, m, 2, 0.246, 2.062)
  vitrine(g, m, 3, 0.983, 2.023)
  vitrine(g, m, 4, 0.991, 2.058)
  block(g, m.stone, -3.27, 1.053, 3.06, 0.232, 0.14, 0.2)
  block(g, m.stone, -3.27, 1.156, 3.087, 0.137, 0.08, 0.119)
  block(g, m.screen, 1.829, 1.189, -2.29, 0.187, 1.846, 1.811)
  block(g, m.screen, 2.252, 1.136, 2.977, 0.172, 1.78, 2.562)
  block(g, m.screen, 2.073, 0.677, 2.18, 0.214, 0.888, 1.036)
  block(g, m.stone, 2.127, 0.349, 4.276, 0.227, 0.206, 0.473)
  for (const [x, y, z] of [
    [1.421, 0.268, -2.17],
    [1.778, 0.247, 2.18],
    [1.778, 0.247, 3.37],
    [1.778, 0.247, 4.276],
    [-3.27, 0.984, 2.798],
    [-2.829, 0.992, 0.613],
    [-2.829, 0.992, 0.863],
    [-2.397, 0.992, 1.155],
  ]) {
    block(g, m.stone, x, y, z, 0.074, 0.003, 0.142)
  }
}

export function amunRoom(scene, cuts, tex) {
  for (const [a, b, c, d] of amunBounds)
    cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!tex) return
  const g = new T.Group(),
    m = amunFinish(tex)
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
