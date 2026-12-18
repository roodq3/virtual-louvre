import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { curve, bead, turn, rosette, candle, crop } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { contact, relief } from '../../shared/cabinetRelief.js'
import { finish613 } from './cabinet613Finish.js'
import contours from './cabinet613Contours.json' with { type: 'json' }
const sides = [-1, 1],
  q = Math.PI / 2
const plate = (g, paint, x, y, z, w, h, points) => mapped(g, paint, x, y, z, w, h, points, 270, 240)

function hanging(g, w, paint) {
  const mesh = new T.PlaneGeometry(w.width, w.height, 88, 12),
    p = mesh.attributes.position,
    tones = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    const d = Math.min(w.width / 2 - Math.abs(x), w.height / 2 - Math.abs(y))
    const k =
      0.85 + 0.054 * Math.cos(x * 16) - 0.2 * Math.exp(-d * 15) + 0.11 * Math.exp(-0.3 * (y - 0.345) ** 2)
    p.setZ(i, 0.007 * Math.sin(x * 16) * (0.92 - 0.32 * y))
    tones.push(k, k * 0.961, k * 0.925)
  }
  if (w.id === 2325) crop(mesh, 0.01, 0.012, 0.98, 0.977)
  else crop(mesh, 0.04, 0.06, 0.906, 0.917)
  mesh.computeVertexNormals()
  mesh.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  paint.vertexColors = true
  add(g, mesh, paint, 0, w.height / 2, 0)
}

function foliate(g, m, x, y, z, k) {
  const leaf = group(g, x, y, z)
  leaf.scale.setScalar(k)
  for (let i = -2; i <= 2; i++)
    bead(leaf, m, Math.sin(i * 0.48) * 0.038, Math.cos(i * 0.48) * 0.044, 0, 0.014, 0.051, 0.015).rotation.z =
      -i * 0.48
  bead(leaf, m, 0, 0, 0.01, 0.028, 0.024, 0.016)
}
function cabriole(g, m, a, b, h, body, r) {
  for (const k of sides)
    for (const j of sides) {
      const leg = [
        [0.95, 0.014],
        [0.899, h * 0.21],
        [0.91, h * 0.52],
        [1, h * 0.815],
        [0.967, h],
      ].map(([p, y]) => [a * k * p, y, b * j * p])
      curve(g, body, leg, r)
      curve(
        g,
        m.gold,
        leg.map(([x, y, z]) => [x + k * 0.57 * r, y, z + j * 0.759 * r]),
        r * 0.225,
      )
      bead(g, m.gold, k * a * 0.949, 0.019, b * j * 0.949, r * 1.045, 0.017, r * 1.056)
      foliate(g, m.gold, k * a, h * 0.84, b * j + j * r, 10 * r)
    }
}
function desk(g, m, w, paint) {
  const red = w.id === 2327,
    large = w.id === 2342
  const a = w.width / 2,
    b = w.depth / 2,
    h = w.height,
    body = red ? m.red : m.black
  const apron = red ? 0.443 : large ? 0.155 : 0.185
  cabriole(g, m, a - 0.044, b - 0.037, h - 0.043, body, red ? 0.036 : 0.027)
  block(g, body, 0, h - 0.053 - apron / 2, 0, 2 * a - 0.076, apron, 2 * b - 0.066)
  block(g, red ? m.black : body, 0, h - 0.025, 0, 2 * a, 0.049, 2 * b)
  for (const k of sides) {
    const side = group(g, 0, 0, 0, k < 0 ? Math.PI : 0)
    const band = h - 0.052 - apron / 2
    const front = red
      ? [52, 53, 226, 53, 230, 147, 46, 147]
      : large
        ? [21, 61, 166, 73, 162, 100, 22, 83]
        : [39, 32, 157, 56, 156, 87, 39, 59]
    plate(side, paint, 0, band, b - 0.032, 2 * a - 0.078, apron, front)
    const edge = group(g, 0, band, 0, q * k)
    if (!red)
      plate(
        edge,
        paint,
        0,
        0,
        a - 0.037,
        2 * b - 0.067,
        apron,
        large ? [179, 72, 248, 61, 245, 85, 180, 101] : [168, 54, 209, 43, 209, 72, 168, 87],
      )
    for (const [p, l, d] of [
      [side, a, b],
      [edge, b, a],
    ]) {
      const y = p === side ? band : 0
      curve(
        p,
        m.gold,
        [
          [-l + 0.026, y + apron / 2, d - 0.021],
          [0, y + apron / 2, d - 0.009],
          [l - 0.026, y + apron / 2, d - 0.021],
        ],
        0.008,
      )
      curve(
        p,
        m.gold,
        [
          [-l + 0.036, y - apron / 2, d - 0.026],
          [-0.72 * l, y - apron * 0.55, d - 0.006],
          [0, y - apron * 0.57, d - 0.011],
          [0.72 * l, y - apron * 0.55, d - 0.006],
          [l - 0.036, y - apron / 2, d - 0.026],
        ],
        0.008,
      )
      if (p === side || large) {
        rosette(p, m.gold, 0, y - apron * 0.45, d - 0.013, red ? 0.05 : 0.026)
        for (const j of sides) {
          const t = 0.245 * l * j
          curve(
            p,
            m.gold,
            [
              [t * 0.23, y - apron * 0.532, d - 0.013],
              [t, y - apron * 0.4, d - 0.007],
              [t * 1.245, y - apron * 0.14, d - 0.006],
              [t * 1.08, y - apron * 0.04, d - 0.01],
            ],
            0.006,
          )
        }
      }
    }
    if (red)
      for (const j of sides) {
        curve(
          side,
          m.gold,
          [
            [j * 0.29, h - 0.05, b - 0.021],
            [j * 0.248, 0.654, b - 0.01],
            [j * 0.311, 0.481, b - 0.016],
            [j * 0.16, 0.362, b - 0.023],
          ],
          0.012,
        )
        rosette(side, m.gold, j * 0.29, 0.69, b - 0.012, 0.031)
      }
  }
  if (!red) {
    const top = group(g, 0, h, 0)
    top.rotation.x = -q
    panel(top, m.leather, 0, 0, 0, 2 * a - 0.038, 2 * b - 0.038)
    for (const d of [0.012, 0.051, 0.064])
      frame(top, m.gold, 0, 0, 0.0003, 2 * (a - d), 2 * (b - d), d === 0.012 ? 0.015 : 0.0025, 0.001)
  }
}
function consoleTable(g, m, paint) {
  block(g, m.stone, 0, 0.789, 0, 1.222, 0.052, 0.611)
  block(g, m.gold, 0, 0.751, 0, 1.195, 0.024, 0.59)
  plate(g, paint, 0, 0.711, 0.294, 1.166, 0.09, [23, 69, 243, 69, 235, 83, 32, 84])
  for (const k of sides) {
    const pts = [
      [0.14, 0.012, 0.161],
      [0.174, 0.102, 0.169],
      [0.151, 0.249, 0.18],
      [0.246, 0.371, 0.197],
      [0.313, 0.352, 0.219],
      [0.333, 0.302, 0.231],
      [0.344, 0.398, 0.234],
      [0.508, 0.503, 0.23],
      [0.543, 0.647, 0.235],
      [0.487, 0.742, 0.226],
    ]
    curve(
      g,
      m.bronze,
      pts.map(([x, y, z]) => [x * k, y, z]),
      0.032,
      30,
    )
    curve(
      g,
      m.gold,
      pts.map(([x, y, z]) => [x * k, y, z + 0.028]),
      0.012,
      30,
    )
    curve(
      g,
      m.gold,
      [
        [0, 0.521, 0.286],
        [k * 0.14, 0.609, 0.287],
        [k * 0.243, 0.697, 0.277],
        [k * 0.411, 0.669, 0.262],
        [k * 0.47, 0.743, 0.252],
      ],
      0.016,
    )
    curve(
      g,
      m.gold,
      [
        [0, 0.204, 0.166],
        [k * 0.087, 0.244, 0.166],
        [k * 0.155, 0.172, 0.166],
      ],
      0.014,
    )
    for (const [x, y] of [
      [0.315, 0.352],
      [0.501, 0.619],
      [0.137, 0.013],
      [0.148, 0.624],
    ])
      foliate(g, m.gold, x * k, y, 0.265, 0.653)
  }
  rosette(g, m.gold, 0, 0.612, 0.291, 0.077)
  rosette(g, m.gold, 0, 0.223, 0.172, 0.048)
}
function hearth(g, m) {
  block(g, m.black, 0, 0.518, -0.201, 1.46, 1.031, 0.033)
  block(g, m.stone, 0, 1.181, 0, 1.75, 0.058, 0.435)
  block(g, m.stone, 0, 1.048, 0, 1.662, 0.208, 0.39)
  for (const k of sides) {
    const x = k * 0.753
    block(g, m.stone, x, 0.513, 0, 0.154, 1.026, 0.388)
    block(g, m.stone, x, 0.068, 0, 0.189, 0.136, 0.416)
    block(g, m.stone, x, 0.861, 0.031, 0.189, 0.095, 0.353)
    for (const r of [0, 0.041]) {
      curve(
        g,
        m.stone,
        [
          [k * (0.661 + r), 0.02, 0.184],
          [k * (0.661 + r), 0.633, 0.184],
          [k * (0.622 + r), 0.83, 0.189],
          [k * 0.469, 0.914 + r, 0.199],
          [k * 0.27, 0.915 + r, 0.2],
          [0, 0.861 + r, 0.197],
        ],
        0.022,
        26,
      )
    }
    for (const j of sides)
      curve(
        g,
        m.stone,
        [
          [x + 0.05 * j, 0.14, 0.187],
          [x + 0.043 * j, 0.597, 0.192],
          [x + 0.056 * j, 0.89, 0.197],
          [x + 0.026 * j, 1.123, 0.209],
        ],
        0.011,
      )
  }
  foliate(g, m.stone, 0, 0.88, 0.209, 1.876)
}
function mirror(g, m, paint) {
  panel(g, m.mirror, 0, 1.347, 0, 1.386, 2.686)
  frame(g, m.gold, 0, 1.368, 0.002, 1.436, 2.67, 0.032, 0.042)
  frame(g, m.bronze, 0, 1.376, 0.004, 1.489, 2.728, 0.011, 0.021)
  mapped(g, paint, 0, 2.993, 0.022, 1.615, 0.954, [307, 160, 664, 160, 664, 402, 307, 402], 1000, 1500)
  for (const k of sides) {
    for (const y of [0.049, 1.409, 2.31]) foliate(g, m.gold, 0.709 * k, y, 0.03, 1.422)
    curve(
      g,
      m.gold,
      [
        [k * 0.696, 2.21, 0.037],
        [k * 0.609, 2.514, 0.033],
        [k * 0.391, 2.703, 0.032],
        [k * 0.218, 2.73, 0.035],
        [0, 2.649, 0.042],
      ],
      0.028,
    )
  }
  rosette(g, m.gold, 0, 2.698, 0.05, 0.071)
}
function light(g, m) {
  turn(g, m.gold, [
    [0.09, 0.002],
    [0.096, 0.021],
    [0.061, 0.035],
    [0.039, 0.08],
    [0.038, 0.132],
    [0.064, 0.168],
    [0, 0.183],
  ])
  for (let j = 0; j < 3; j++) {
    const a = (j * 4 * q) / 3,
      s = Math.sin(a),
      c = Math.cos(a)
    curve(
      g,
      m.gold,
      [
        [0, 0.185, 0],
        [0.057 * s, 0.211, 0.04 * c],
        [0.119 * s, 0.251, 0.068 * c],
        [0.112 * s, 0.303, 0.064 * c],
      ],
      0.011,
    )
    foliate(g, m.gold, 0.114 * s, 0.246, 0.065 * c, 0.438)
    candle(
      g,
      { gilt: m.gold, porcelain: m.china, flame: mat({ color: 0xfff5d4 }) },
      0.112 * s,
      0.36,
      0.064 * c,
      1.08,
    )
  }
}

function chair(g, m, w, paint) {
  const a = w.width / 2,
    b = w.depth / 2,
    h = w.height,
    wide = w.abondant && w.width > 1,
    leather = w.id === 2344,
    enclosed = w.id === 2345
  const fabric = leather ? m.wood : enclosed ? m.olive : m.silk,
    wood = leather ? m.black : m.wood
  const crest = h * 0.966,
    seat = h * 0.39,
    back = -b * 0.744
  cabriole(g, m, a * 0.865, b * 0.841, seat, wood, 0.023)
  // Upholstered pad, piping, apron and the bowed lower rail.

  const cushion = new T.SphereGeometry(1, 32, 18)
  const pos = cushion.attributes.position,
    uv = cushion.attributes.uv
  for (let j = 0; j < pos.count; j++) {
    const x = pos.getX(j),
      y = pos.getY(j),
      z = pos.getZ(j)
    if (leather) uv.setXY(j, (137 + 39 * x) / 270, 1 - (127 + 4 * z + 2 * x) / 240)
    else if (enclosed) uv.setXY(j, (113 + 34 * x - 8 * z) / 270, 1 - (143 + 8 * z + 4 * x) / 240)
    else uv.setXY(j, 0.5 + 0.46 * x, 0.5 + 0.45 * z)
    const soften = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.68)
    pos.setXYZ(j, a * 0.964 * soften(x), (w.abondant ? 0.077 : 0.096) * soften(y), b * 0.968 * soften(z))
  }
  if (w.swatch) crop(cushion, ...w.swatch)
  cushion.computeVertexNormals()
  add(g, cushion, leather || enclosed ? paint : fabric, 0, seat, 0)
  const y = seat - 0.061
  for (const k of sides) {
    curve(
      g,
      wood,
      [
        [-a * 0.91, y + 0.024, b * 0.812 * k],
        [-a * 0.6, y - 0.019, b * 0.92 * k],
        [0, y - 0.026, b * 0.94 * k],
        [a * 0.6, y - 0.019, b * 0.92 * k],
        [a * 0.91, y + 0.024, b * 0.812 * k],
      ],
      0.029,
    )
    curve(
      g,
      m.gold,
      [
        [-a * 0.91, y + 0.024, b * 0.843 * k],
        [0, y - 0.025, b * k],
        [a * 0.91, y + 0.024, b * 0.843 * k],
      ],
      0.007,
    )
  }
  foliate(g, leather ? wood : m.gold, 0, y - 0.056, b * 0.968, 0.435)
  // Back fabric stretched over a shaped grid. Each row is wrapped forward at the edges.
  const geo = new T.PlaneGeometry(1, 1, 24, 18),
    p = geo.attributes.position
  const loc = (t, v) => [
    a * t * (wide ? 0.91 : 0.691 + 0.055 * Math.sin(v * 5)),
    seat - 0.011 + v * (crest - seat + 0.011) - (wide ? 0.081 * (1 - t * t) : 0.072 * t * t) * v,
    back + 0.044 - 0.059 * v + (wide ? 0.105 : 0.047) * t * t + 0.036 * Math.sin(v * Math.PI),
  ]
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...loc(p.getX(i) * 2, p.getY(i) + 0.5))
  geo.computeVertexNormals()
  if (leather || enclosed) crop(geo, ...(leather ? [0.307, 0.206, 0.342, 0.236] : [0.53, 0.247, 0.27, 0.268]))
  if (w.swatch) crop(geo, ...w.swatch)
  const cloth = leather || enclosed ? paint : fabric
  add(g, geo, cloth)
  const reverse = cloth.clone()
  reverse.side = T.BackSide
  add(g, geo.clone(), reverse, 0, 0, -0.01)
  const crown = Array.from({ length: 9 }, (_, i) => loc(i / 4 - 1, 1))
  curve(g, wood, crown, 0.024)
  curve(
    g,
    m.gold,
    crown.map(([x, y, z]) => [x, y - 0.012, z + 0.017]),
    0.006,
  )
  foliate(g, leather ? wood : m.gold, 0, crest - 0.018, back + 0.009, 0.546)
  for (const k of sides) {
    const edge = Array.from({ length: 7 }, (_, i) => loc(k, i / 6))
    curve(g, wood, edge, 0.026)
    curve(
      g,
      m.gold,
      edge.map(([x, y, z]) => [x, y, z + 0.023]),
      0.005,
    )
    const arm = [
      [k * (wide ? 0.904 : 0.72) * a, seat * 1.68, back],
      [k * 0.91 * a, seat * 1.544, -b * 0.24],
      [k * 0.919 * a, seat * 1.514, b * 0.59],
      [k * 0.905 * a, seat * 1.38, b * 0.69],
      [k * 0.867 * a, seat * 0.91, b * 0.712],
    ]
    if (w.abondant) {
      arm[0] = loc(k, 0.478)
      const x = k * a
      curve(
        g,
        wood,
        [
          [x * 0.863, y + 0.039, -b * 0.83],
          [x * 0.959, y - 0.031, 0],
          [x * 0.867, y + 0.022, b * 0.83],
        ],
        0.021,
      )
    }
    curve(g, wood, arm, 0.023)
    curve(
      g,
      m.gold,
      arm.map(([x, y, z]) => [x, y, z + 0.018]),
      0.006,
    )
    if (!w.swatch) bead(g, fabric, k * a * 0.895, seat * 1.577, 0, 0.044, 0.034, b * 0.624)
    if (leather || enclosed) bead(g, fabric, k * a * 0.837, seat * 1.336, -b * 0.106, 0.064, 0.134, b * 0.799)
  }
}
// Turn the bodies from the measured silhouettes. Lay the central portion of
// each plate around the curved surface, repeating it on the hidden side.
function vessel(g, m, w, paint) {
  const pot = w.id === 2331,
    vase = w.id === 2335,
    h = w.height
  const profile = pot
    ? [
        [0.068, 0.109],
        [0.154, 0.121],
        [0.23, 0.11],
        [0.78, 0.113],
        [0.845, 0.12],
        [0.883, 0.12],
      ]
    : vase
      ? [
          [0.113, 0.074],
          [0.22, 0.066],
          [0.28, 0.077],
          [0.41, 0.108],
          [0.51, 0.105],
          [0.651, 0.072],
          [0.792, 0.053],
          [0.856, 0.058],
          [0.887, 0.092],
        ]
      : [
          [0.142, 0.071],
          [0.21, 0.061],
          [0.284, 0.09],
          [0.43, 0.109],
          [0.632, 0.114],
          [0.684, 0.116],
          [0.707, 0.098],
          [0.751, 0.105],
          [0.807, 0.058],
          [0.822, 0],
        ]
  const [cx, cy, hx, hy] = pot
    ? [119, 164, 47, 139]
    : vase
      ? [119, 266, 46, 247]
      : w.id === 2328
        ? [103, 253, 51, 177]
        : [280, 266, 49, 185]
  const iw = pot || vase ? 240 : 398,
    ih = pot ? 180 : vase ? 276 : 299
  const body = turn(
    g,
    paint,
    profile.map(([y, r]) => [r, y * h]),
    0,
    0,
    0,
    40,
  )
  const { position: p, uv } = body.geometry.attributes
  for (let j = 0; j < p.count; j++) {
    const t = uv.getX(j)
    const u = 1 - Math.abs(((t * 4 + 1) % 4) - 2)
    uv.setXY(j, (cx + u * hx) / iw, 1 - (cy - (hy * p.getY(j)) / h) / ih)
  }
  const foot = profile[0],
    top = profile.at(-1)
  turn(g, m.gold, [
    [foot[1] * 1.18, 0.001],
    [foot[1] * 1.26, 0.017],
    [foot[1] * 0.927, foot[0] * h],
    [0, foot[0] * h],
  ])
  const base = pot ? 0.878 : vase ? 0.877 : 0.692,
    r = pot ? 0.12 : vase ? 0.093 : 0.109
  turn(g, m.gold, [
    [r * 0.978, h * base - 0.013],
    [r * 1.054, h * base - 0.006],
    [r * 1.064, h * base + 0.004],
    [r * 0.981, h * base + 0.012],
    [0, h * top[0]],
  ])
  for (const k of sides) {
    const handle = group(g, 0, 0, 0, pot || vase ? 0 : q)
    const x = (pot ? 0.146 : vase ? 0.171 : 0.162) * k
    curve(
      handle,
      m.gold,
      [
        [0.62 * x, 0.34 * h],
        [x * 0.77, 0.654 * h],
        [x, 0.901 * h],
        [x * 0.842, 0.967 * h],
        [0.723 * x, 0.914 * h],
        [0.787 * x, 0.869 * h],
      ].map(([s, y]) => [s, y, 0]),
      0.008,
    )
    rosette(handle, m.gold, x * 0.832, 0.956 * h, 0.006, 0.011)
    for (const j of sides) bead(g, m.gold, 0.073 * k, 0.012, 0.048 * j, 0.018, 0.012, 0.017)
  }
  if (!pot && !vase) {
    foliate(g, m.gold, 0, 0.817 * h, 0, 0.626)
    bead(g, m.gold, 0, 0.94 * h, 0, 0.031, 0.016, 0.019)
  }
  if (!vase) block(g, m.glass, 0, h * 0.55, 0, pot ? 0.358 : 0.302, h * 1.1, pot ? 0.279 : 0.373)
}

function ornament(g, m, w, paint) {
  const screen = w.id === 2340,
    tray = w.id === 2343
  const d = screen ? 0.042 : tray ? 0.065 : 0.081
  relief(g, w, paint, contours[w.id], d, screen || tray ? null : m.bronze)
  if (screen) {
    for (const k of sides) {
      curve(
        g,
        m.gold,
        [
          [k * 0.319, 0.019, -0.197],
          [k * 0.296, 0.101, 0],
          [k * 0.319, 0.019, 0.197],
        ],
        0.013,
      )
    }
  } else if (tray) {
    block(g, m.bronze, 0, 0.012, 0, 0.382, 0.019, 0.311)
    block(g, m.glass, 0, 0.117, 0, 0.452, 0.23, 0.356)
    for (let j = -1; j <= 1; j++)
      turn(
        g,
        m.china,
        [
          [0.039, 0.021],
          [0.045, 0.061],
          [0.043, 0.081],
          [0.032, 0.086],
          [0, 0.087],
        ],
        0.107 * j,
        0,
        -0.062,
      )
  } else if (w.id === 2338 || w.id === 2339) {
    for (const k of sides) bead(g, m.gold, k * 0.139, 0.022, 0, 0.037, 0.021, 0.088)
  }
}
export function cabinet613Object(scene, w, texture, combine = true) {
  const g = new T.Group(),
    m = finish613(texture, true)
  const paint = mat({ map: texture('/art/' + w.id + '.jpg', 1500) })
  if (w.id === 2324) {
    const painting = panel(group(g, 0, 0, 0, q), paint, 0, 0, 0, w.width, w.height)
    painting.rotation.x = q
    crop(painting.geometry, 0.009, 0.019, 0.982, 0.962)
  } else if (w.id <= 2326) hanging(g, w, paint)
  else if ([2327, 2341, 2342].includes(w.id)) desk(g, m, w, paint)
  else if ([2328, 2329, 2331, 2335].includes(w.id)) vessel(g, m, w, paint)
  else if (w.id === 2330) consoleTable(g, m, paint)
  else if (w.id === 2332) hearth(g, m)
  else if (w.id === 2333) mirror(g, m, paint)
  else if (w.id === 2334 || w.id === 2336) light(g, m)
  else if (w.id === 2337)
    mapped(
      g,
      mat({ map: texture('/rooms/mirror613.jpg', 1500) }),
      0,
      0.4075,
      0,
      w.width,
      w.height,
      [371, 1148, 600, 1148, 600, 1349, 371, 1349],
      1000,
      1500,
    )
  else if (w.id >= 2344) chair(g, m, w, paint)
  else ornament(g, m, w, paint)
  if (w.depth || contours[w.id] || w.id === 2336)
    contact(g, w.width * 0.576, (w.depth ?? w.diameter ?? w.width) * 0.606)
  if (combine) batch(g, Object.values(m))
  g.position.set(w.x, w.foot, w.z)
  g.rotation.y = w.angle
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

export { chair as seat613, cabriole }
