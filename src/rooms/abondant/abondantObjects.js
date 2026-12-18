import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { curve, bead, turn, rosette, candle, pendant, crop } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { contact, relief } from '../../shared/cabinetRelief.js'
import { seat613, cabriole } from '../cabinet613/cabinet613Objects.js'
import { abondantFinish } from './abondantFinish.js'

const sides = [-1, 1],
  q = Math.PI / 2
function pier(g, m, paint) {
  mapped(g, paint, 0, 1.675, 0, 0.987, 3.35, [440, 113, 526, 113, 526, 353, 440, 353], 750, 506)
  frame(g, m.green, 0, 1.684, 0.014, 0.858, 3.131, 0.018, 0.022)
  frame(g, m.cream, 0, 1.684, 0.025, 0.807, 3.089, 0.016, 0.024)
  for (const s of sides)
    curve(
      g,
      m.cream,
      [
        [s * 0.384, 2.84, 0.042],
        [s * 0.35, 2.933, 0.04],
        [s * 0.18, 3.006, 0.038],
        [0, 3.109, 0.042],
      ],
      0.018,
    )
  rosette(g, m.cream, 0, 3.111, 0.052, 0.074)
}
// Rock crystal arms on the hanging chandelier and the two five-light
// girandoles. The candle cups remain unlit, as in the 2020 photograph.
function lights(g, m, hanging) {
  const core = hanging ? m.crystal : m.gold
  const a = group(g, 0, 0, 0)
  if (!hanging) {
    a.scale.set(0.44, 0.652, 0.44)
    turn(
      g,
      m.gilt,
      [
        [0.097, 0],
        [0.092, 0.021],
        [0.06, 0.028],
        [0.081, 0.046],
        [0.068, 0.066],
        [0.044, 0.076],
        [0.018, 0.155],
      ],
      0,
      0,
      0,
    )
    candle(g, m, 0, 0.675, 0, 0.67)
  }
  const profile = [
    [0.024, 0.115],
    [0.051, 0.181],
    [0.073, 0.234],
    [0.162, 0.279],
    [0.167, 0.303],
    [0.109, 0.348],
    [0.049, 0.358],
    [0.048, 0.486],
    [0.103, 0.553],
    [0.117, 0.608],
    [0.051, 0.683],
    [0.034, 0.747],
    [0.074, 0.819],
    [0.043, 0.897],
    [0.033, 0.97],
    [0.021, 1.122],
  ]
  if (hanging) {
    bead(a, m.crystal, 0, 0.085, 0, 0.087)
    profile.push([0.106, 1.205], [0.126, 1.271], [0.047, 1.295], [0.028, 1.398])
  }
  turn(a, m.crystal, profile)
  for (const [y, r] of [
    [0.263, 0.153],
    [0.35, 0.099],
    [0.54, 0.089],
    [0.733, 0.07],
    [0.947, 0.065],
  ]) {
    turn(
      a,
      core,
      [
        [0.024, 0],
        [r, 0.023],
        [r, 0.039],
        [0.045, 0.052],
      ],
      0,
      y,
      0,
    )
  }
  for (const [count, y, d] of hanging
    ? [
        [10, 0.506, 0.375],
        [6, 0.807, 0.255],
      ]
    : [[4, 0.699, 0.386]]) {
    for (let j = 0; j < count; j++) {
      const b = group(a, 0, y, 0, (Math.PI * 2 * j) / count + y)
      curve(
        b,
        core,
        [
          [0, -0.17, 0],
          [0.087, -0.124, 0],
          [0.201, -0.172, 0.023],
          [d - 0.025, -0.148, 0.026],
          [d, -0.037, 0],
        ],
        0.015,
      )
      curve(
        b,
        core,
        [
          [0.079, -0.139, 0],
          [0.162, 0.013, 0],
          [0.212, 0.042, 0.018],
          [0.239, -0.024, 0],
          [0.194, -0.053, 0],
        ],
        0.009,
      )
      candle(b, m, d, 0, 0, hanging ? 0.976 : 0.91)
      pendant(b, m, d - 0.033, -0.228, 0.026, 0.946)
      pendant(b, m, 0.196, -0.119, 0.02, 0.73)
      pendant(b, m, 0.115, -0.216, 0, 0.87)
      for (let i = 1; i < 5; i++)
        bead(b, m.crystal, 0.044 + i * 0.046, -0.17 - 0.032 * Math.sin(i * 0.6), 0.023, 0.02, 0.028, 0.019)
    }
  }
  if (hanging)
    for (let j = 0; j < 6; j++) {
      const d = group(a, 0, 0, 0, (j * Math.PI) / 3)
      curve(
        d,
        m.crystal,
        [
          [0, 1.119, 0],
          [0.161, 1.081, 0],
          [0.24, 0.922, 0],
          [0.327, 0.845, 0],
        ],
        0.012,
      )
      pendant(d, m, 0.325, 0.768, 0, 1.05)
    }
}
function fireplace(g, m, paint) {
  const marble = mat({ color: 0x776254 })
  const inside = mat({ color: 0x2c2320 })
  block(g, inside, 0, 0.518, -0.164, 1.831, 1.033, 0.01)
  block(g, inside, 0, 0.979, 0.009, 1.831, 0.049, 0.291)
  for (const s of sides) block(g, inside, s * 0.843, 0.508, 0.01, 0.024, 0.981, 0.276)
  const face = (x, y, z, a, b, u, v, r, t) =>
    mapped(g, paint, x, y, z, a, b, [u, v, r, v, r, t, u, t], 240, 240)
  block(g, marble, 0, 1.08, 0, 2.026, 0.188, 0.291)
  face(0, 1.084, 0.147, 2.026, 0.194, 46, 82, 194, 100)
  block(g, marble, 0, 1.186, 0, 2.175, 0.038, 0.33)
  face(0, 1.185, 0.166, 2.175, 0.04, 40, 76, 199, 81)
  for (const s of sides) {
    const x = 0.931 * s
    block(g, marble, x, 0.514, 0, 0.167, 1.028, 0.29)
    const u = s < 0 ? 44 : 183
    face(x, 0.51, 0.151, 0.182, 1.02, u, 84, u + 12, 207)
    block(g, marble, x, 0.843, 0.123, 0.2, 0.084, 0.068)
    face(x, 0.848, 0.16, 0.207, 0.101, u, 108, u + 13, 124)
    curve(
      g,
      m.shadow,
      [
        [s * 0.842, 0.007, 0.148],
        [s * 0.842, 0.794, 0.148],
        [s * 0.797, 0.917, 0.15],
        [s * 0.638, 0.98, 0.151],
        [s * 0.214, 0.962, 0.15],
        [0, 0.956, 0.15],
      ],
      0.017,
    )
  }
  face(0, 1.062, 0.15, 0.301, 0.194, 108, 82, 132, 99)
  const slab = face(0, 1.206, 0, 2.17, 0.33, 46, 82, 194, 95)
  slab.rotation.x = -q
  block(g, marble, 0, 0.008, 0.269, 2.435, 0.016, 0.882)
  mapped(
    g,
    paint,
    0,
    0.017,
    0.293,
    2.362,
    0.739,
    [54, 211, 186, 211, 198, 219, 42, 219],
    240,
    240,
  ).rotation.x = -q
}
function fireback(g, m, paint) {
  block(g, m.shadow, 0, 0.48, -0.019, 1.77, 0.96, 0.034)
  mapped(g, paint, 0, 0.48, 0.001, 1.77, 0.96, [42, 25, 220, 23, 220, 159, 42, 159], 260, 177)
  for (const s of sides) {
    const a = group(g, s * 0.84, 0.481, 0.128, -s * q)
    panel(a, paint, 0, 0, 0.005, 0.268, 0.96)
  }
}
// Contours use a 240 by 240 coordinate system on each original plate.
const outlines = {
  2355: [
    36, 229, 58, 212, 75, 204, 42, 205, 61, 189, 78, 166, 66, 147, 47, 127, 57, 110, 44, 93, 57, 72, 73, 79,
    97, 69, 89, 57, 115, 27, 127, 45, 147, 29, 142, 14, 166, 20, 173, 34, 151, 31, 138, 50, 143, 81, 170, 68,
    161, 92, 177, 120, 149, 150, 150, 165, 185, 204, 164, 204, 201, 229, 170, 229, 149, 216, 103, 216, 68,
    226,
  ],
  2360: [
    34, 191, 51, 173, 72, 160, 76, 142, 54, 125, 60, 102, 83, 104, 62, 75, 55, 47, 62, 51, 71, 78, 96, 84,
    100, 68, 117, 71, 110, 85, 118, 105, 130, 120, 148, 127, 159, 116, 173, 123, 170, 134, 199, 158, 194, 174,
    206, 194, 169, 193, 155, 171, 99, 169, 96, 189, 105, 196, 84, 198, 78, 175, 50, 183, 55, 193,
  ],
  2361: [
    24, 201, 40, 187, 37, 154, 54, 138, 79, 119, 74, 113, 91, 110, 95, 127, 121, 119, 137, 83, 137, 65, 150,
    60, 155, 79, 174, 75, 187, 57, 191, 63, 174, 86, 189, 103, 186, 128, 165, 143, 178, 164, 209, 176, 213,
    190, 193, 190, 189, 179, 171, 176, 170, 193, 144, 201, 144, 194, 150, 178, 137, 168, 102, 167, 83, 178,
    75, 193,
  ],
}
function ewer(g, m, paint, sign) {
  const profile = [
    [0.091, 0],
    [0.103, 0.024],
    [0.075, 0.054],
    [0.067, 0.103],
    [0.126, 0.265],
    [0.121, 0.319],
    [0.074, 0.361],
    [0.059, 0.432],
    [0.081, 0.465],
  ]
  const geo = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    32,
  )
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    uv.setXY(i, (sign < 0 ? 0.294 : 0.707) + x * 0.926, 1 - (0.817 - 1.07 * y))
  }
  add(g, geo, paint)
  turn(g, m.gilt, [
    [0.098, 0],
    [0.109, 0.017],
    [0.107, 0.024],
    [0.071, 0.032],
  ])
  turn(g, m.gold, [
    [0.065, 0.431],
    [0.089, 0.464],
    [0.063, 0.466],
    [0.066, 0.428],
  ])
  curve(
    g,
    m.gilt,
    [
      [sign * 0.07, 0.09, 0],
      [sign * 0.128, 0.219, 0],
      [sign * 0.133, 0.441, 0],
      [sign * 0.148, 0.56, 0],
      [sign * 0.088, 0.577, 0],
      [sign * 0.061, 0.512, 0],
      [sign * 0.095, 0.491, 0],
    ],
    0.013,
  )
  curve(
    g,
    m.gold,
    [
      [-sign * 0.063, 0.46, 0],
      [-sign * 0.113, 0.492, 0],
      [-sign * 0.158, 0.476, 0],
    ],
    0.009,
  )
  rosette(g, m.gold, sign * 0.115, 0.548, 0, 0.037)
}
function sconce(g, m, s) {
  const base = group(g, 0, 0, -0.068)
  curve(
    base,
    m.gilt,
    [
      [0, 0.016, 0],
      [0.018, 0.178, 0.037],
      [0, 0.335, 0],
    ],
    0.018,
  )
  for (const y of [0.036, 0.083, 0.133, 0.186, 0.234, 0.29])
    rosette(base, m.gold, 0, y, 0.039, y * 0.1 + 0.01)
  for (const [x, y, d] of [
    [s * 0.208, 0.273, 0.15],
    [-s * 0.053, 0.36, 0.119],
  ]) {
    curve(
      base,
      m.gilt,
      [
        [0, 0.184, 0],
        [x * 0.446, 0.129, d * 0.55],
        [x * 0.909, 0.154, d],
        [x, y - 0.025, d],
      ],
      0.013,
    )
    curve(
      base,
      m.gold,
      [
        [0, 0.223, 0.036],
        [x * 0.38, 0.218, 0.056],
        [x * 0.48, 0.166, 0.084],
      ],
      0.006,
    )
    candle(base, m, x, y, d, 0.65)
    rosette(base, m.gold, x, y - 0.04, d, 0.037)
  }
}

function consoleTable(g, m, paint, table) {
  block(g, m.cream, 0, 0.784, 0, 1.152, 0.066, 0.657)
  block(g, m.shadow, 0, 0.829, 0, 1.197, 0.042, 0.71)
  const edge = table ? paint : m.left
  mapped(
    g,
    edge,
    0,
    0.85,
    0,
    1.193,
    0.707,
    table ? [23, 32, 214, 34, 220, 155, 21, 152] : [27, 116, 205, 116, 208, 128, 22, 128],
    table ? 272 : 240,
    table ? 131 : 240,
  ).rotation.x = -q
  mapped(g, m.left, 0, 0.826, 0.357, 1.197, 0.048, [27, 124, 214, 124, 214, 131, 27, 131], 240, 240)
  for (const s of sides) {
    const leg = [
      [s * 0.266, 0.016, 0.171],
      [s * 0.231, 0.116, 0.141],
      [s * 0.302, 0.31, 0.095],
      [s * 0.503, 0.541, 0.198],
      [s * 0.532, 0.716, 0.302],
      [s * 0.514, 0.768, 0.295],
    ]
    curve(g, m.green, leg, 0.045)
    curve(
      g,
      m.cream,
      leg.map(([x, y, z]) => [x, y, z + 0.036]),
      0.016,
    )
    curve(
      g,
      m.cream,
      [
        [0, 0.604, 0.315],
        [s * 0.117, 0.642, 0.335],
        [s * 0.318, 0.705, 0.327],
        [s * 0.524, 0.664, 0.313],
      ],
      0.027,
    )
    curve(
      g,
      m.green,
      [
        [0, 0.267, 0.091],
        [s * 0.119, 0.257, 0.11],
        [s * 0.235, 0.167, 0.141],
      ],
      0.026,
    )
    for (const [x, y, z, r] of [
      [0.244, 0.127, 0.162, 0.069],
      [0.507, 0.674, 0.312, 0.078],
      [0.356, 0.436, 0.196, 0.063],
      [0.125, 0.663, 0.33, 0.044],
    ])
      rosette(g, m.cream, s * x, y, z, r)
  }
  rosette(g, m.green, 0, 0.704, 0.328, 0.117)
  rosette(g, m.cream, 0, 0.687, 0.349, 0.077)
  rosette(g, m.cream, 0, 0.264, 0.111, 0.073)
}
function bureau(g, m, w, paint) {
  const a = w.width / 2,
    b = w.depth / 2
  cabriole(g, m, a - 0.04, b - 0.026, 0.621, m.wood, 0.025)
  block(g, m.wood, 0, 0.604, 0, 0.948, 0.155, 0.506)
  block(g, m.wood, 0, 0.768, -0.174, 0.948, 0.264, 0.184)
  block(g, m.wood, 0, 0.896, -0.171, 0.957, 0.028, 0.197)
  const lid = group(g, 0, 0.783, 0.081)
  lid.rotation.x = -0.996
  block(lid, m.wood, 0, 0, 0, 0.964, 0.394, 0.038)
  mapped(lid, paint, 0, 0, 0.021, 0.94, 0.384, [68, 48, 178, 49, 154, 82, 37, 74], 240, 240)
  frame(lid, m.gold, 0, 0, 0.023, 0.939, 0.379, 0.006, 0.008)
  rosette(lid, m.gold, 0, 0.119, 0.031, 0.025)
  mapped(g, paint, 0, 0.604, 0.256, 0.937, 0.154, [40, 81, 149, 88, 149, 111, 40, 100], 240, 240)
  for (const s of sides) {
    const side = group(g, s * 0.469, 0, 0, q * s)
    const tri = new T.Shape()
    tri.moveTo(-0.259, 0.643)
    tri.lineTo(0.142, 0.903)
    tri.lineTo(0.142, 0.643)
    tri.closePath()
    const geo = new T.ShapeGeometry(tri)
    geo.rotateY(s < 0 ? Math.PI : 0)
    add(side, geo, m.wood)
    mapped(side, paint, 0, 0.617, 0.01, 0.51, 0.181, [155, 84, 199, 52, 201, 96, 155, 115], 240, 240)
    curve(
      g,
      m.gold,
      [
        [s * 0.448, 0.435, 0.243],
        [s * 0.47, 0.562, 0.25],
        [s * 0.467, 0.674, 0.257],
        [s * 0.466, 0.896, -0.085],
        [s * 0.448, 0.897, -0.245],
      ],
      0.009,
    )
    rosette(g, m.gold, s * 0.211, 0.617, 0.264, 0.016)
  }
}
function chair(g, m, w, paint) {
  const wide = w.width > 1
  const centre = w.id > 2373
  const swatch = centre
    ? [0.439, 0.64, 0.035, 0.063]
    : wide
      ? [0.218, 0.315, 0.567, 0.155]
      : w.id === 2366
        ? [0.216, 0.217, 0.262, 0.176]
        : [0.239, 0.392, 0.21, 0.138]
  const fabric = centre ? m.room : paint
  if (centre) fabric.color.multiplyScalar(1.79)
  else if (!wide && w.id !== 2366) fabric.color.multiplyScalar(0.757)
  seat613(
    g,
    { ...m, wood: centre ? m.wood : m.cream, gold: centre ? m.gilt : m.green, silk: fabric },
    { ...w, swatch },
    paint,
  )
  if (wide) cabriole(g, { gold: m.green }, 0.319, 0.321, 0.376, m.cream, 0.024)
  for (const s of sides) {
    const pad = bead(g, fabric, s * w.width * 0.448, w.height * 0.617, 0, 0.038, 0.027, w.depth * 0.283)
    crop(pad.geometry, ...swatch)
  }
}
export function abondantObject(scene, w, texture) {
  const g = new T.Group(),
    m = abondantFinish(texture),
    n = w.id
  const photo = (id) => mat({ map: texture('/art/' + id + '.jpg', 1500) })
  // Only the models with a photographic surface need a decoded plate.
  // The archive loads the full image independently on selection.
  const modeled = n === 2352 || n === 2358 || n === 2359 || n === 2364 || n === 2365 || n >= 2374
  const paint = modeled ? null : photo(n)
  if (n === 2351) pier(g, m, paint)
  else if (n === 2352 || n === 2364 || n === 2365) lights(g, m, n === 2352)
  else if (n === 2353) fireplace(g, m, paint)
  else if (n === 2354) fireback(g, m, paint)
  else if (outlines[n]) {
    const clock = n === 2355
    const front = group(g, 0, 0, clock ? 0.067 : 0.074)
    relief(front, w, paint, [240, 240, outlines[n]], clock ? 0.044 : 0.024)
    if (clock) {
      // The dial is carried on a drum, with a gilt bezel proud of the glass.
      add(g, new T.CylinderGeometry(0.104, 0.104, 0.209, 40), m.gilt, -0.016, 0.293, -0.018).rotation.x = q
      add(g, new T.TorusGeometry(0.094, 0.006, 9, 40), m.gold, -0.016, 0.293, 0.091)
      for (const s of sides) {
        curve(
          g,
          m.gilt,
          [
            [s * 0.126, 0.014, -0.084],
            [s * 0.078, 0.045, -0.061],
            [s * 0.056, 0.123, -0.042],
            [0, 0.134, 0.013],
          ],
          0.021,
        )
        bead(g, m.gilt, s * 0.126, 0.009, -0.082, 0.035, 0.009, 0.024)
      }
    } else {
      // Model the return of each fire dog independently from the figurative
      // front. The billet bar and the rear support extend into the hearth.
      const sign = n === 2360 ? -1 : 1
      const iron = mat({ color: 0x292526 })
      block(g, iron, 0, 0.119, -0.044, 0.057, 0.051, w.depth - 0.094)
      block(g, iron, 0, 0.061, -w.depth * 0.49, 0.043, 0.121, 0.021)
      for (const s of sides) {
        const scroll = group(g, s * 0.139, 0, 0.036)
        curve(
          scroll,
          m.gilt,
          [
            [s * 0.046, 0.017, 0],
            [s * 0.012, 0.067, -0.014],
            [0, 0.096, -0.041],
            [-s * 0.074, 0.117, -0.014],
            [-s * 0.149, 0.089, -0.028],
          ],
          0.029,
        )
        bead(g, m.gilt, s * 0.175, 0.015, 0.041, 0.047, 0.013, 0.048)
      }
      bead(g, iron, -0.122 * sign, 0.214, 0.009, 0.049, 0.045, 0.047)
      bead(g, m.gilt, 0.051 * sign, w.height * 0.56, 0.044, 0.057, 0.099, 0.05)
      bead(g, m.gilt, 0.057 * sign, w.height * 0.809, 0.049, 0.034, 0.039, 0.031)
      curve(
        g,
        m.gold,
        [
          [sign * 0.147, 0.113, 0.041],
          [sign * 0.148, 0.221, 0.036],
          [sign * 0.113, 0.253, 0.039],
          [sign * 0.076, 0.217, 0.039],
        ],
        0.015,
      )
    }
  } else if (n <= 2357) ewer(g, m, paint, n === 2356 ? -1 : 1)
  else if (n <= 2359) sconce(g, m, n === 2358 ? -1 : 1)
  else if (n <= 2363) {
    m.left = photo(2362)
    consoleTable(g, m, paint, n === 2363)
  } else if (n === 2373) bureau(g, m, w, paint)
  else {
    if (n > 2373) m.room = mat({ map: texture('/rooms/291803.jpg', 950) })
    chair(g, m, w, paint)
  }
  if (n >= 2355 && n !== 2358 && n !== 2359) contact(g, w.fw * 0.548, (w.depth ?? w.diameter ?? 0.3) * 0.537)
  batch(g, Object.values(m))
  g.position.set(w.x, w.foot, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = n
      hits.push(o)
    }
  })
  return hits
}
