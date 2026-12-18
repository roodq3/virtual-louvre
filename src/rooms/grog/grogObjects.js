import * as T from 'three'
import { add, group } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, turn, crop, curve, rosette, candle } from '../rocaille/rocaille.js'
import { relief } from '../../shared/cabinetRelief.js'
import { grogMetal } from './grogMetal.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const plate = (m, key) => m.picture('/objects/cl010' + key + '.jpg')
function applique(g, material, x, y, z, w, h, portion) {
  const screen = panel(g, material, x, y, z, w, h)
  crop(screen.geometry, ...portion)
  return screen
}
function tapestry(g, m, w) {
  // The borders on the first individual plates include mounting cloth,
  // hanging hooks and the studio floor. Use only the woven rectangle.
  const [x, y, a, b] = [
    [0.023, 0.034, 0.951, 0.918],
    [0.13, 0.054, 0.799, 0.906],
    [0.025, 0.03, 0.935, 0.92],
  ][w.id - 2624]
  const W = w.width,
    H = w.height
  const surface = new T.PlaneGeometry(W, H, 52, 8),
    p = surface.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      t = p.getY(i)
    p.setZ(i, 0.0039 * Math.sin(14 * u + t * 0.34) + 0.0027 * Math.cos(32 * u - t * 0.59))
  }
  surface.computeVertexNormals()
  crop(surface, x, y, a, b)
  add(g, surface, m.work(w.id, true, [0xe2d6c5, 0xefe3d2, 0xfff4e5][w.id - 2624]), 0, H / 2, 0)
  block(g, m.shadow, 0, H / 2, -0.038, W + 0.109, H + 0.109, 0.046)
  for (const [off, size, z, paint] of [
    [0.078, 0.016, -0.011, m.bronze],
    [0.012, 0.035, 0.006, m.gilt],
    [0, 0.008, 0.014, m.light],
    [0.099, 0.005, 0.019, m.light],
  ]) {
    frame(g, paint, 0, H / 2, z, W + off, H + off, size, 0.022)
  }
}
function foot(g, m, x, z, h, r) {
  turn(
    g,
    m.gilt,
    [
      [0, 0],
      [r * 0.66, 0.001],
      [r * 0.78, h * 0.079],
      [r * 0.61, h * 0.12],
      [r * 0.81, h * 0.528],
      [r, h * 0.58],
      [r, h * 0.641],
      [r * 0.86, h * 0.68],
      [r, h * 0.921],
      [r * 1.16, h * 0.944],
      [r * 1.1, h],
      [0, h],
    ],
    x,
    0,
    z,
    14,
  )
  for (let n = 0; n < 8; n++) {
    const a = (n * pi) / 4
    bead(
      g,
      m.bronze,
      x + Math.sin(a) * r * 0.707,
      h * 0.347,
      z + Math.cos(a) * r * 0.707,
      r * 0.063,
      h * 0.186,
      r * 0.063,
    )
  }
}
function commode(g, m, corner) {
  const w = corner ? 0.81 : 1.82,
    h = corner ? 0.97 : 0.955,
    d = corner ? 0.62 : 0.69
  const z = d * 0.5
  const paint = corner ? plate(m, '103622') : m.work(2628)
  // The straight section of the apron and each curved door receive their
  // own piece of the plate. Quarter cupboards taper towards the corner.
  for (const s of signs) {
    foot(g, m, s * (w / 2 - 0.087), z - 0.088, 0.18, 0.035)
    foot(g, m, s * (corner ? 0.154 : w / 2 - 0.087), -z + 0.105, 0.18, 0.035)
  }
  const strips = corner ? 12 : 1
  for (let j = 0; j < strips; j++) {
    const tx = (j + 0.5) / strips - 0.5
    const side = group(g, w * tx, 0, z - (corner ? 0.202 * tx * tx : 0), corner ? 0.51 * tx : 0)
    const dep = corner ? d - 0.492 * Math.abs(tx) : d
    const W = w / strips + 0.0015
    block(side, m.dark, 0, 0.531, -dep / 2 - 0.011, W, 0.72, dep - 0.022)
    block(side, m.marble, 0, h - 0.021, -dep / 2, W + 0.003, 0.042, dep + 0.013)
    const portion = corner
      ? [0.071 + (j * 0.356) / strips, 0.335, 0.356 / strips, 0.401]
      : [0.053, 0.215, 0.895, 0.594]
    applique(side, paint, 0, 0.542, 0.003, W, 0.748, portion)
    for (const [y, z1, k, c] of [
      [0.174, 0.003, 0.021, m.bronze],
      [0.191, 0.007, 0.009, m.light],
      [0.791, 0.007, 0.014, m.gilt],
      [0.893, 0.004, 0.015, m.bronze],
      [h - 0.047, 0.003, 0.009, m.light],
    ]) {
      block(side, c, 0, y, z1, W, k, 0.009)
    }
  }
  for (const s of signs) {
    const x = s * (w / 2 - 0.037),
      face = z - (corner ? 0.048 : 0)
    block(g, m.gilt, x, 0.543, face, 0.019, 0.724, 0.019)
    bead(g, m.gilt, x, 0.814, face + 0.009, 0.029, 0.072, 0.019)
    rosette(g, m.light, x, 0.871, face + 0.028, 0.027)
    if (!corner) {
      block(g, m.bronze, s * 0.321, 0.494, z + 0.009, 0.007, 0.59, 0.009)
      frame(group(g, (s * w) / 2, 0.481, 0, s * q), m.bronze, 0, 0, 0, d - 0.139, 0.485, 0.012, 0.011)
    }
  }
}
function desk(g, m) {
  // Curved cabriole legs and three shaped drawer fronts under the leather.
  const W = 1.84,
    D = 0.98
  block(g, m.wood, 0, 0.747, 0, W, 0.041, D)
  block(g, m.gilt, 0, 0.77, 0, W + 0.001, 0.012, D + 0.001)
  block(g, m.wood, 0, 0.779, 0, W - 0.026, 0.006, D - 0.031)
  block(g, m.leather, 0, 0.782, 0, W - 0.145, 0.003, D - 0.142)
  for (const s of signs) {
    block(g, m.bronze, 0, 0.783, s * 0.43, W - 0.116, 0.004, 0.003)
    block(g, m.gilt, 0, 0.784, s * 0.413, W - 0.162, 0.003, 0.002)
    block(g, m.gilt, s * 0.85, 0.784, 0, 0.004, 0.002, D - 0.135)
    const apron = group(g, 0, 0, s * 0.437, s === 1 ? 0 : pi)
    for (const sign of signs) {
      const leg = group(apron, 0.823 * sign, 0, -0.051)
      const knots = [
        [0.041 * sign, 0.007, 0.029],
        [0.011 * sign, 0.113, 0.015],
        [-0.019 * sign, 0.389, -0.012],
        [0.009 * sign, 0.614, 0.015],
        [0, 0.739, 0.012],
      ]
      curve(leg, m.wood, knots, 0.037)
      curve(
        leg,
        m.gilt,
        knots.map(([x, y, z]) => [x + sign * 0.023, y, z + 0.031]),
        0.006,
      )
      bead(leg, m.gilt, 0.036 * sign, 0.042, 0.029, 0.037, 0.047, 0.04)
      bead(leg, m.gilt, 0.016 * sign, 0.68, 0.051, 0.033, 0.059, 0.025)
      rosette(leg, m.light, 0.015 * sign, 0.696, 0.07, 0.024)
    }
    // The contemporary room picture shows the lozenges more clearly than
    // the sepia studio plate. Rebuild the repeating marquetry at drawer scale.
    for (const k of [-1, 0, 1]) {
      const tall = k !== 0,
        h = tall ? 0.217 : 0.126,
        w = tall ? 0.446 : 0.764
      const x = k * 0.622,
        y = 0.724 - h * 0.5
      block(apron, m.wood, x, y, -0.006, w, h, 0.055)
      const rings = tall ? 3 : 2
      for (let row = 0; row < rings; row++)
        for (let col = 0; col < (tall ? 6 : 11); col++) {
          const cx = x + (col - (tall ? 2.5 : 5)) * 0.067 + (row % 2 ? 0.012 : 0)
          const cy = y + (row - (rings - 1) / 2) * 0.055
          block(apron, (col + row) % 2 ? m.rose : m.dark, cx, cy, 0.023, 0.031, 0.031, 0.002).rotation.z =
            0.785
          bead(apron, m.bronze, cx, cy, 0.025, 0.004, 0.004, 0.002)
        }
      frame(apron, m.bronze, x, y, 0.025, w - 0.013, h - 0.015, 0.006, 0.005)
      for (const sign of signs) {
        const cx = x + sign * w * 0.29
        rosette(apron, m.gilt, cx, 0.665, 0.035, 0.022)
        const ring = add(apron, new T.TorusGeometry(0.021, 0.004, 6, 18), m.light, cx, 0.648, 0.052)
        ring.rotation.x = -0.3
      }
    }
    block(g, m.wood, s * 0.818, 0.629, 0, 0.097, 0.205, 0.864)
    frame(group(g, s * 0.869, 0.631, 0, s * q), m.gilt, 0, 0, 0, 0.765, 0.161, 0.007, 0.006)
  }
}
function seating(g, m, site) {
  const sofa = site.ref === 'sofas629'
  const w = sofa ? 1.87 : 0.759
  const sash = sofa ? plate(m, 111601) : site.d > 2 ? plate(m, 117115) : plate(m, 117112)
  const width = w - 0.098,
    h = sofa ? 0.449 : 0.496
  const back = group(g, 0, 0.476, -0.258)
  back.rotation.x = -0.11
  block(back, m.bronze, 0, h / 2, -0.025, width + 0.04, h + 0.046, 0.06)
  // Use the two room views for motifs without a unique chair identity.
  const carrying = !sofa && site.d < 2 && site.side === 1
  const canopy = !sofa && site.d > 2 && site.side === -1
  const weaving = carrying
    ? m.picture('/rooms/grog67416333.jpg')
    : canopy
      ? m.picture('/rooms/grog67267857.jpg')
      : sash
  const uv = carrying
    ? [0.722, 0.619, 0.073, 0.109]
    : canopy
      ? [0.064, 0.705, 0.077, 0.075]
      : sofa
        ? [0.133, 0.142, 0.7, 0.29]
        : [0.175, 0.145, 0.577, 0.297]
  applique(back, weaving, 0, h / 2, 0.014, width, h, uv)
  const arch = [
    [-width / 2, -0.026, 0.022],
    [-width * 0.512, h - 0.071, 0.022],
    [-width * 0.41, h + 0.013, 0.023],
    [0, h + 0.038, 0.023],
    [width * 0.41, h + 0.013, 0.023],
    [width * 0.512, h - 0.071, 0.023],
    [width / 2, -0.026, 0.022],
  ]
  curve(back, m.gilt, arch, 0.021, 32)
  curve(
    back,
    m.light,
    arch.map(([x, y, z]) => [x * 0.964, y - 0.016, z + 0.009]),
    0.007,
    32,
  )
  block(g, m.bronze, 0, 0.385, 0, w - 0.042, 0.069, 0.677)
  block(g, m.wall, 0, 0.45, 0.008, w - 0.056, 0.083, 0.66)
  applique(
    g,
    sash,
    0,
    0.496,
    0.006,
    w - 0.053,
    0.656,
    sofa ? [0.089, 0.456, 0.783, 0.18] : [0.152, 0.51, 0.687, 0.136],
  ).rotation.x = -q
  applique(
    g,
    sash,
    0,
    0.452,
    0.342,
    w - 0.05,
    0.081,
    sofa ? [0.065, 0.626, 0.837, 0.065] : [0.131, 0.638, 0.723, 0.043],
  )
  for (const s of signs) {
    const x = s * (w / 2 - 0.057)
    for (const z of [-0.286, 0.285]) foot(g, m, x, z, 0.371, 0.031)
    rosette(g, m.gilt, x, 0.392, 0.345, 0.029)
    curve(
      g,
      m.gilt,
      [
        [x, 0.391, 0.292],
        [x - s * 0.024, 0.606, 0.211],
        [x, 0.688, 0.27],
        [x, 0.712, 0.082],
        [x, 0.671, -0.106],
        [x, 0.727, -0.293],
      ],
      0.023,
    )
    bead(g, m.putty, x, 0.713, 0.023, 0.045, 0.029, 0.146)
    rosette(g, m.light, x, 0.667, 0.276, 0.026)
    if (sofa) {
      const wing = group(g, x, 0.59, -0.176, -s * q)
      wing.rotation.z = -s * 0.375
      block(wing, m.wall, 0, 0.08, 0, 0.299, 0.317, 0.035)
      applique(wing, sash, 0, 0.08, 0.021, 0.292, 0.311, [0.048, 0.216, 0.096, 0.29])
    }
  }
  if (sofa) for (const x of [-0.356, 0.356]) foot(g, m, x, 0.293, 0.376, 0.028)
  block(g, m.gilt, 0, 0.398, 0.342, w - 0.142, 0.011, 0.015)
}
export function furnishing(g, m, site) {
  switch (site.id) {
    case 2624:
    case 2625:
    case 2626:
      return tapestry(g, m, site)
    case 2628:
      return commode(g, m, false)
    case 2634:
      return desk(g, m)
    case 'corners629':
      return commode(g, m, true)
    case 'chairs629':
    case 'sofas629':
      return seating(g, m, site)
    default:
      return grogMetal(g, m, site)
  }
}
