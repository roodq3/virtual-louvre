import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block } from '../ramesside/ramessideScene.js'
import { curve, bead, turn, candle, pendant, rosette, crop } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { contact, relief } from '../../shared/cabinetRelief.js'
import { greenFinish } from './green612Finish.js'
import contours from './green612Contours.json' with { type: 'json' }
const sides = [-1, 1],
  q = Math.PI / 2
// Plate coordinates on 210 x 280 proofs. The back and seat are two
// different regions of each chair's own photograph.
const upholstery = [
  [
    [119, 20, 202, 31, 171, 120, 101, 106],
    [18, 124, 96, 116, 163, 142, 107, 179],
  ],
  [
    [31, 26, 125, 27, 121, 109, 35, 109],
    [34, 138, 125, 133, 191, 165, 40, 179],
  ],
  [
    [22, 35, 102, 25, 109, 109, 29, 112],
    [29, 153, 115, 129, 175, 149, 54, 180],
  ],
  [
    [102, 56, 150, 51, 154, 116, 99, 110],
    [45, 153, 98, 144, 145, 157, 99, 172],
  ],
  [
    [24, 28, 111, 22, 115, 107, 31, 111],
    [33, 139, 123, 133, 197, 160, 49, 181],
  ],
  [
    [95, 32, 180, 27, 172, 111, 91, 108],
    [84, 135, 167, 141, 171, 177, 31, 154],
  ],
]
function legs(g, m, a, b, h, r, metal) {
  for (const s of sides)
    for (const k of sides) {
      const points = [
        [s * a * 0.96, 0.011, k * b * 0.955],
        [s * a * 0.917, h * 0.18, k * b * 0.918],
        [s * a * 0.89, h * 0.48, k * b * 0.89],
        [s * a, h * 0.86, k * b],
        [s * a * 0.942, h, k * b * 0.942],
      ]
      curve(g, metal ? m.gilt : m.wood, points, r, 10)
      curve(
        g,
        metal ? m.bronze : m.gilt,
        points.map(([x, y, z]) => [x, y, z + k * r * 0.97]),
        0.003,
        10,
      )
      bead(g, m.gilt, ...points[0], r * 1.18, 0.011, r * 1.18)
      bead(g, m.gilt, ...points[3], r * 1.2, r * 2, r * 1.2)
    }
}
// Curved upholstery bounded by a gilt moulding. A superellipse keeps
// rounded shoulders while preserving the wider lower part of the panel.
function cushion(g, m, paint, points, a, b, seat) {
  const geo = new T.CircleGeometry(1, 40)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  const loop = []
  for (let j = 0; j < pos.count; j++) {
    const sp = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.6)
    const x = sp(pos.getX(j)),
      y = sp(pos.getY(j))
    const xx = x * a * (seat ? 1 - y * 0.117 : 1 + 0.043 * y),
      yy = y * b
    const z = j === 0 ? 0.054 : 0.019
    pos.setXYZ(j, xx, yy, z)
    if (j > 0) loop.push([xx, yy, 0.016])
    const v = 0.5 - y * 0.5,
      u = 0.5 + x * 0.5
    const mix = (i) =>
      (1 - v) * ((1 - u) * points[i] + u * points[i + 2]) + v * ((1 - u) * points[i + 6] + u * points[i + 4])
    uv.setXY(j, mix(0) / 210, 1 - mix(1) / 280)
  }
  geo.computeVertexNormals()
  add(g, geo, paint)
  const back = geo.clone()
  back.attributes.position.setXYZ(0, 0, 0, -0.034)
  add(g, back, mat({ color: seat ? 0x765d3b : 0x91835a, side: T.BackSide }))
  curve(g, m.gilt, loop, 0.014, 40)
  curve(
    g,
    m.bronze,
    loop.map(([x, y]) => [x * 1.021, y * 1.021, 0]),
    0.009,
    40,
  )
}
function seat(g, m, w, paint) {
  const arm = w.id < 2318
  const a = w.width * 0.425,
    b = w.depth * 0.432
  const h = arm ? 0.39 : 0.413,
    top = w.height - 0.029,
    low = h + 0.072
  const [back, pillow] = arm
    ? [
        [56, 68, 150, 68, 146, 146, 61, 146],
        [53, 158, 157, 159, 167, 183, 40, 182],
      ]
    : upholstery[w.id - 2318]
  const width = w.width * (arm ? 0.333 : 0.377)
  legs(g, m, a, b * 0.88, h, 0.016, true)
  const place = group(g, 0, h + 0.017, 0.014)
  place.rotation.x = -q
  cushion(place, m, paint, pillow, a, b, true)
  for (const s of sides) {
    curve(
      g,
      m.gilt,
      [
        [s * a * 0.92, h - 0.024, -b * 0.84],
        [s * a * 0.77, h + 0.04, -b * 0.87],
        [s * width * 0.84, low + 0.063, -b * 0.94],
      ],
      0.016,
    )
    if (arm) {
      curve(
        g,
        m.gilt,
        [
          [s * a, h - 0.025, b * 0.84],
          [s * a * 0.98, h + 0.08, b * 0.82],
          [s * a * 1.037, h + 0.22, b * 0.71],
          [s * a, h + 0.244, b * 0.3],
          [s * a * 0.76, h + 0.237, -b * 0.84],
        ],
        0.016,
      )
      bead(g, m.cream, s * a, h + 0.242, -0.02, 0.034, 0.027, b * 0.58)
      rosette(g, m.gilt, s * a * 1.028, h + 0.219, b * 0.71, 0.024)
    }
    curve(
      g,
      m.gilt,
      [
        [s * a * 0.94, h - 0.031, b * 0.853],
        [s * a * 0.61, h - 0.027, b * 1.004],
        [0, h - 0.044, b * 1.027],
      ],
      0.012,
    )
  }
  const upright = group(g, 0, (top + low) / 2, -b * 0.962)
  upright.rotation.x = -0.108
  cushion(upright, m, paint, back, width, (top - low) / 2, false)
  rosette(upright, m.gilt, 0, (top - low) / 2, 0.024, 0.026)
  rosette(g, m.gilt, 0, h - 0.044, b * 1.037, 0.026)
}
function cabinet(g, m, w, paint) {
  const desk = w.id === 2312,
    a = w.width / 2,
    b = w.depth / 2,
    h = w.height
  const base = desk ? 0.506 : 0.18,
    top = h - 0.046
  legs(g, m, a - 0.039, b - 0.039, desk ? 0.624 : 0.32, 0.019, false)
  block(g, m.wood, 0, (top + base) / 2, 0, 2 * a - 0.087, top - base, 2 * b - 0.085)
  const panel = (x, y, z, W, H, p) => mapped(g, paint, x, y, z, W, H, p, 210, 280)
  for (const s of sides) {
    const z = b - 0.041
    const edge = panel(
      s * (a - 0.041),
      (top + base) / 2,
      0,
      z * 2,
      top - base,
      desk ? [163, 89, 173, 89, 175, 106, 162, 111] : [164, 69, 182, 61, 182, 185, 163, 201],
    )
    edge.rotation.y = s * q
    curve(
      g,
      m.gilt,
      [
        [s * (a - 0.061), base - 0.039, z],
        [s * (a - 0.048), base + 0.024, z + 0.012],
        [s * (a - 0.052), top - 0.052, z + 0.017],
        [s * (a - 0.081), top, z],
      ],
      0.012,
    )
    rosette(g, m.gilt, s * (a - 0.073), top - 0.047, z + 0.019, 0.029)
  }
  const front = panel(
    0,
    (top + base) / 2,
    b - 0.039,
    a * 2 - 0.087,
    top - base,
    desk ? [36, 72, 148, 83, 149, 113, 40, 95] : [32, 57, 149, 67, 149, 202, 35, 178],
  )
  const pos = front.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / a
    pos.setZ(i, 0.008 + 0.024 * (1 - x * x) + 0.005 * Math.cos(x * 8))
    pos.setY(i, pos.getY(i) - 0.014 * (1 - (pos.getY(i) / (top - base)) * 2) * Math.cos(7 * x))
  }
  rosette(g, m.gilt, 0, base - 0.016, b - 0.002, 0.039)
  block(g, m.gilt, 0, top + 0.002, 0, a * 2 - 0.03, 0.02, b * 2 - 0.031)
  block(g, desk ? m.black : m.cream, 0, h - 0.016, 0, 2 * a, 0.032, 2 * b)
  panel(
    0,
    h + 0.0006,
    0,
    2 * a,
    2 * b,
    desk ? [62, 41, 160, 51, 148, 71, 35, 61] : [54, 38, 174, 47, 148, 54, 30, 47],
  ).rotation.x = -q
}
function consoleTable(g, m) {
  for (const s of sides) {
    const pad = [s * 0.305, 0.016, 0.036]
    curve(
      g,
      m.gilt,
      [
        pad,
        [s * 0.27, 0.187, 0.064],
        [s * 0.463, 0.48, 0.147],
        [s * 0.577, 0.666, 0.19],
        [s * 0.555, 0.759, 0.148],
      ],
      0.034,
    )
    curve(g, m.gilt, [pad, [s * 0.19, 0.22, 0.072], [0, 0.392, 0.135]], 0.016)
    curve(
      g,
      m.gilt,
      [
        [0, 0.657, 0.206],
        [s * 0.245, 0.704, 0.204],
        [s * 0.483, 0.663, 0.208],
        [s * 0.58, 0.758, 0.172],
      ],
      0.022,
    )
    for (let j = 0; j < 6; j++)
      bead(g, m.gilt, s * (0.318 + j * 0.038), 0.346 + 0.058 * j, 0.168, 0.019, 0.076, 0.026).rotation.z =
        -s * 0.55
    rosette(g, m.gilt, s * 0.549, 0.717, 0.2, 0.058)
    bead(g, m.gilt, ...pad, 0.042, 0.016, 0.035)
  }
  curve(
    g,
    m.gilt,
    [
      [0, 0.162, 0.126],
      [0.087, 0.24, 0.145],
      [-0.081, 0.336, 0.152],
      [-0.034, 0.438, 0.142],
      [0.078, 0.391, 0.176],
    ],
    0.028,
  )
  rosette(g, m.gilt, 0, 0.65, 0.208, 0.074)
  block(g, m.gilt, 0, 0.759, 0, 1.29, 0.058, 0.496)
  block(g, m.marble, 0, 0.811, 0, 1.36, 0.048, 0.56)
}

function hearth(g, m) {
  block(g, m.black, 0, 0.48, -0.105, 1.45, 0.96, 0.06)
  for (const s of sides) {
    block(g, m.marble, s * 0.7, 0.5, 0.005, 0.167, 1, 0.262)
    block(g, m.marble, s * 0.695, 0.04, 0.005, 0.185, 0.08, 0.3)
    for (const r of [0.612, 0.682, 0.732]) {
      curve(
        g,
        m.marble,
        [
          [s * r, 0.048, 0.136],
          [s * r, 0.604, 0.139],
          [s * (r + 0.018), 0.834, 0.14],
          [s * (r - 0.031), 0.973, 0.144],
        ],
        0.017,
      )
    }
  }
  block(g, m.marble, 0, 0.955, 0.006, 1.548, 0.16, 0.252)
  for (let j = 0; j < 4; j++)
    curve(
      g,
      m.marble,
      [
        [-0.677, 0.821 + j * 0.04, 0.132],
        [-0.52, 0.889 + j * 0.034, 0.13],
        [0, 0.876 + j * 0.038, 0.131],
        [0.52, 0.889 + j * 0.034, 0.13],
        [0.677, 0.821 + j * 0.04, 0.132],
      ],
      0.029,
    )
  block(g, m.marble, 0, 1.06, 0, 1.6, 0.06, 0.325)
}
function wallClock(g, m, paint) {
  bead(g, m.bronze, 0, 0.392, 0, 0.177, 0.23, 0.048)
  const geo = new T.CircleGeometry(0.104, 36)
  crop(geo, 89 / 210, 122 / 280, 59 / 210, 54 / 280)
  add(g, geo, paint, 0, 0.395, 0.063)
  add(g, new T.TorusGeometry(0.109, 0.011, 7, 40), m.gilt, 0, 0.395, 0.062)
  for (const s of sides) {
    curve(
      g,
      m.gilt,
      [
        [0, 0.017, 0.032],
        [s * 0.092, 0.094, 0.046],
        [s * 0.064, 0.165, 0.035],
        [s * 0.182, 0.342, 0.032],
        [s * 0.151, 0.515, 0.014],
        [s * 0.084, 0.532, 0.049],
        [s * 0.034, 0.621, 0.048],
        [s * 0.071, 0.658, 0.029],
      ],
      0.017,
    )
    for (let j = 0; j < 9; j++) {
      const a = (j - 4) * 0.287
      bead(
        g,
        m.gilt,
        s * 0.172 * Math.cos(a),
        0.38 + Math.sin(a) * 0.265,
        0.039,
        0.021,
        0.05,
        0.016,
      ).rotation.z = s * (a - 0.71)
    }
    rosette(g, m.gilt, s * 0.126, 0.263, 0.054, 0.037)
  }
  curve(
    g,
    m.gilt,
    [
      [-0.085, 0.55, 0.04],
      [-0.062, 0.66, 0.013],
      [0.076, 0.72, 0.02],
      [0.12, 0.639, 0.02],
      [0, 0.59, 0.04],
    ],
    0.017,
  )
  rosette(g, m.gilt, 0, 0.097, 0.04, 0.051)
}
function chandelier(g, m) {
  turn(g, m.crystal, [
    [0, 0.009],
    [0.048, 0.06],
    [0.02, 0.115],
    [0.061, 0.168],
    [0.102, 0.193],
    [0.067, 0.24],
    [0.029, 0.26],
    [0.065, 0.39],
    [0.024, 0.506],
    [0.093, 0.582],
    [0.084, 0.625],
    [0.03, 0.712],
    [0.059, 0.9],
    [0.025, 1.15],
    [0.063, 1.207],
    [0.039, 1.268],
    [0, 1.344],
  ])
  for (const [y, r] of [
    [0.182, 0.11],
    [0.25, 0.08],
    [0.6, 0.096],
    [0.926, 0.084],
    [1.22, 0.125],
  ]) {
    add(g, new T.TorusGeometry(r, 0.009, 6, 30), m.gilt, 0, y, 0).rotation.x = q
  }
  for (let j = 0; j < 12; j++) {
    const trunk = group(g, 0, 0, 0, (j * Math.PI) / 6),
      upper = j % 3 === 0
    const a = upper ? 0.249 : 0.332,
      b = upper ? 0.704 : 0.349,
      t = upper ? 0.608 : 0.209
    curve(
      trunk,
      m.gilt,
      [
        [0, t, 0],
        [a * 0.5, t + 0.055, 0],
        [a * 0.83, b - 0.129, 0],
        [a, b - 0.097, 0],
        [a, b - 0.032, 0],
      ],
      0.008,
    )
    candle(trunk, m, a, b, 0, 0.846)
    for (const [r, h, k] of [
      [a * 0.82, b - 0.174, 0.819],
      [0.124, 1.145, 0.807],
      [0.12, 0.853, 1],
      [0.1, 0.54, 0.77],
    ])
      pendant(trunk, m, r, h, 0, k)
    curve(
      trunk,
      m.gilt,
      [
        [0.025, 0.823, 0],
        [0.144, 0.954, 0],
        [0.168, 1.042, 0],
        [0.114, 1.221, 0],
      ],
      0.004,
    )
    curve(
      trunk,
      m.gilt,
      [
        [0.052, 0.575, 0],
        [0.146, 0.692, 0],
        [0.061, 0.78, 0],
      ],
      0.005,
    )
    const string = []
    for (let k = 0; k <= 12; k++) {
      const u = k / 12,
        pt = [a * (1 - u) + 0.047 * u, b - 0.067 + (1.147 - b) * u - 0.134 * Math.sin(u * Math.PI), 0]
      string.push(pt)
      bead(trunk, m.crystal, ...pt, 0.01, 0.016, 0.01)
    }
    curve(trunk, m.bronze, string, 0.002, 14)
  }
}
function ornament(g, m, w, paint) {
  const screen = w.id === 2310,
    firedog = [2308, 2309].includes(w.id)
  const depth = screen ? 0.047 : firedog ? 0.065 : w.id === 2307 ? 0.055 : 0.087
  relief(g, w, paint, contours[w.id], depth, screen ? m.gilt : null)
  if (screen) {
    for (const s of sides)
      curve(
        g,
        m.gilt,
        [
          [s * 0.287, 0.022, -0.19],
          [s * 0.287, 0.14, 0],
          [s * 0.287, 0.022, 0.19],
        ],
        0.018,
      )
  } else if (firedog) block(g, m.black, 0, 0.062, -0.113, 0.043, 0.06, 0.199)
  else if (w.id === 2307) add(g, new T.TorusGeometry(0.096, 0.006, 6, 40), m.gilt, -0.017, 0.586, 0.028)
  else {
    // Both catalogue views show the handle on the same side.
    // The installation shows the spouts facing one another.
    if (w.id === 2303) g.scale.x = -1
    bead(g, m.porcelain, 0.011, 0.204, -0.021, 0.096, 0.127, 0.062)
    turn(
      g,
      m.gilt,
      [
        [0, 0],
        [0.092, 0.002],
        [0.103, 0.021],
        [0.068, 0.047],
        [0, 0.057],
      ],
      0.009,
      0,
    )
  }
}
export function green612Object(scene, w, texture, combine = true) {
  const g = new T.Group(),
    m = greenFinish(texture, true)
  const paint = mat({ map: texture('/art/' + w.id + '.jpg', 1500) })
  if (w.id <= 2300) {
    const geo = new T.PlaneGeometry(w.width, w.height, Math.ceil(28 * w.width), 8)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.006 * Math.cos(p.getX(i) * 18) * (0.95 - 0.33 * p.getY(i)))
    geo.computeVertexNormals()
    const tones = []
    for (let j = 0; j < p.count; j++) {
      const d = Math.min(w.width / 2 - Math.abs(p.getX(j)), w.height / 2 - Math.abs(p.getY(j)))
      const k = 0.91 + 0.045 * Math.sin(p.getX(j) * 18) - 0.245 * Math.exp(-d * 12)
      tones.push(k, k * 0.98, k * 0.95)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
    paint.vertexColors = true
    add(g, geo, paint, 0, w.height / 2, 0)
  } else if (w.id === 2301 || w.id === 2312) cabinet(g, m, w, paint)
  else if (w.id === 2304) consoleTable(g, m)
  else if (w.id === 2305) wallClock(g, m, paint)
  else if (w.id === 2306) hearth(g, m)
  else if (w.id === 2311) chandelier(g, m)
  else if (w.id > 2312) seat(g, m, w, paint)
  else ornament(g, m, w, paint)
  if (w.depth && w.id !== 2305) contact(g, w.width * 0.59, w.depth * 0.593)
  // Reflect only the handle arrangement. Keep the archive image intact.
  const mirror = g.scale.x
  g.scale.x = 1
  if (combine) batch(g, Object.values(m))
  g.scale.x = mirror
  g.rotation.y = w.angle
  g.position.set(w.x, w.foot, w.z)
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
