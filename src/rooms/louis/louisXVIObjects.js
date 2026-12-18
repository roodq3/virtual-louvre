import * as T from 'three'
import { group, add } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, turn, curve, rosette, candle, pendant, crop } from '../rocaille/rocaille.js'
import { relief } from '../../shared/cabinetRelief.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const plate = (m, num) => m.picture('/objects/cl010' + num + '.jpg', true)
function patch(g, mat, x, y, z, w, h, u, v, a, b) {
  const face = panel(g, mat, x, y, z, w, h)
  crop(face.geometry, u, v, a, b)
  return face
}
function shadow(g, m, w, d, y = 0.002) {
  panel(g, m.shade, 0, y, 0, w, d).rotation.x = -q
}
function feet(g, m, x, z, h, metal = false) {
  for (const a of signs)
    for (const b of signs) {
      const leg = group(g, a * x, 0, b * z)
      shadow(leg, m, 0.236, 0.176, 0.01)
      block(leg, metal ? m.gilt : m.dark, 0, h - 0.034, 0, 0.078, 0.077, 0.078)
      turn(
        leg,
        metal ? m.light : m.wood,
        [
          [0.021, 0.034],
          [0.018, 0.068],
          [0.038, h - 0.104],
          [0.035, h - 0.077],
          [0.039, h - 0.071],
        ],
        0,
        0,
        0,
        12,
      )
      turn(
        leg,
        m.light,
        [
          [0.009, 0],
          [0.023, 0.017],
          [0.019, 0.04],
          [0.026, 0.051],
          [0.021, 0.064],
        ],
        0,
        0,
        0,
        12,
      )
      for (let j = 0; j < 8; j++) {
        const rib = group(leg, 0, 0, 0, (j * pi) / 4)
        block(rib, m.gilt, 0, (h - 0.024) / 2, 0.028, 0.004, h - 0.17, 0.005).rotation.x = 0.036
        bead(rib, m.bronze, 0, h - 0.132, 0.034, 0.009, 0.047, 0.009)
      }
    }
}
function desk(g, m) {
  feet(g, m, 0.822, 0.359, 0.568)
  block(g, m.wood, 0, 0.748, 0, 1.795, 0.054, 0.873)
  block(g, m.gilt, 0, 0.737, 0, 1.797, 0.014, 0.877)
  block(g, m.leather, 0, 0.775, 0, 1.724, 0.004, 0.799)
  frame(group(g, 0, 0.776, 0).rotateX(-q), m.light, 0, 0, 0, 1.664, 0.742, 0.007, 0.004)
  for (const a of signs) {
    const rail = group(g, 0, 0, a * 0.364, a === 1 ? 0 : pi)
    block(rail, m.wood, 0, 0.646, 0, 1.726, 0.162, 0.092)
    frame(rail, m.gilt, 0, 0.661, 0.05, 0.718, 0.097, 0.012, 0.012)
    for (let i = -7; i <= 7; i++) {
      const rim = add(rail, new T.TorusGeometry(0.021, 0.004, 5, 12), m.light, i * 0.045, 0.663, 0.056)
      rim.scale.x = 0.875
      bead(rail, m.bronze, i * 0.045, 0.663, 0.054, 0.009)
    }
    for (const b of signs) {
      const x = b * 0.578
      block(rail, m.dark, x, 0.637, 0.013, 0.36, 0.174, 0.089)
      frame(rail, m.light, x, 0.637, 0.06, 0.329, 0.134, 0.011, 0.014)
      rosette(rail, m.gilt, x, 0.637, 0.077, 0.031)
      for (const s of signs)
        bead(rail, m.gilt, x + s * 0.062, 0.628, 0.064, 0.035, 0.017, 0.014).rotation.z = -s * 0.548
    }
    const end = group(g, 0.822 * a, 0, 0, a * q)
    block(end, m.wood, 0, 0.644, 0, 0.713, 0.158, 0.084)
    frame(end, m.gilt, 0, 0.644, 0.049, 0.592, 0.111, 0.009, 0.011)
  }
}
function cylinder(g, m) {
  feet(g, m, 0.646, 0.294, 0.552)
  block(g, m.dark, 0, 0.657, 0, 1.389, 0.207, 0.739)
  block(g, m.wood, 0, 0.766, 0, 1.401, 0.029, 0.763)
  block(g, m.light, 0, 0.778, 0, 1.408, 0.009, 0.764)
  block(g, m.dark, 0, 0.986, -0.32, 1.325, 0.425, 0.076)
  block(g, m.umber, 0, 1.137, -0.097, 1.26, 0.023, 0.398)
  block(g, m.wood, 0, 0.783, 0.355, 1.223, 0.034, 0.709)
  block(g, m.leather, 0, 0.802, 0.372, 1.151, 0.006, 0.643)
  block(g, m.light, 0, 0.981, -0.098, 1.36, 0.016, 0.357)
  for (const s of signs) {
    const x = s * 0.451
    frame(g, m.light, x, 0.662, 0.375, 0.378, 0.138, 0.011, 0.012)
    rosette(g, m.gilt, x, 0.659, 0.392, 0.031)
    for (let j = 0; j < 3; j++) {
      const y = 0.871 + j * 0.091
      block(g, m.rose, x, y, -0.094, 0.308, 0.086, 0.362)
      for (let i = -1; i <= 1; i++) bead(g, m.black, x + i * 0.092, y, 0.092, 0.018, 0.019, 0.012)
    }
    const side = group(g, s * 0.646, 0, 0, s * q)
    // The writing slide is open in the Sander panorama. Circular cheeks
    // surround the banks of drawers visible in the 2016 detail.
    const face = new T.Shape()
    face.absarc(0, 0, 0.376, 0, pi)
    face.closePath()
    const cheek = new T.ExtrudeGeometry(face, { depth: 0.043, bevelEnabled: false, curveSegments: 18 })
    cheek.setIndex(Array.from({ length: cheek.attributes.position.count }, (_, i) => i))
    add(side, cheek, m.wood, 0, 0.784, 0.003)
    for (const r of [0.321, 0.367])
      add(side, new T.TorusGeometry(r, 0.005, 6, 32, pi), m.light, 0, 0.784, 0.05)
    for (let i = 1; i <= 9; i++) {
      const a = (i * pi) / 10
      curve(
        side,
        m.gilt,
        [
          [0, 0.868, 0.054],
          [Math.cos(a) * 0.217, 0.858 + Math.sin(a) * 0.176, 0.053],
        ],
        0.005,
        3,
      )
    }
    rosette(side, m.gilt, 0, 0.867, 0.058, 0.063)
    frame(side, m.light, 0, 0.658, 0.054, 0.619, 0.143, 0.011, 0.014)
    rosette(side, m.light, 0, 0.658, 0.061, 0.033)
  }
  block(g, m.dark, 0, 1.205, -0.13, 1.356, 0.126, 0.493)
  for (const y of [1.155, 1.272]) block(g, m.light, 0, y, -0.13, 1.38, 0.012, 0.505)
  block(g, m.wood, 0, 1.278, -0.13, 1.338, 0.004, 0.475)
  for (let i = -4; i <= 4; i++) {
    frame(g, m.gilt, i * 0.144, 1.209, 0.123, 0.128, 0.061, 0.006, 0.007)
    rosette(g, m.light, i * 0.144, 1.209, 0.131, 0.026)
  }
}
function commode(g, m) {
  feet(g, m, 0.748, 0.284, 0.213)
  block(g, m.wood, 0, 0.559, 0, 1.59, 0.716, 0.627)
  for (const s of signs) {
    const side = group(g, 0.791 * s, 0, 0, q * s)
    frame(side, m.light, 0, 0.514, 0.012, 0.524, 0.476, 0.013, 0.019)
    const pillar = group(g, s * 0.767, 0, 0.301)
    turn(
      pillar,
      m.black,
      [
        [0.03, 0.214],
        [0.054, 0.691],
        [0.019, 0.726],
        [0.028, 0.79],
      ],
      0,
      0,
      0,
      12,
    )
    bead(pillar, m.black, 0, 0.756, 0.018, 0.041, 0.061, 0.044)
    for (const y of [0.231, 0.798, 0.841, 0.902]) block(pillar, m.gilt, 0, y, 0, 0.091, 0.026, 0.091)
  }
  for (const [x, w] of [
    [-0.518, 0.334],
    [0, 0.588],
    [0.518, 0.334],
  ]) {
    block(g, m.dark, x, 0.508, 0.315, w, 0.478, 0.012)
    patch(g, m.work(2657), x, 0.508, 0.323, w, 0.478, 0.5 + x * 0.481, 0.393, w * 0.486, 0.267)
    for (const k of [0, 0.038]) frame(g, m.light, x, 0.508, 0.326, w - k, 0.48 - k, 0.009, 0.012)
    frame(g, m.light, x, 0.851, 0.321, w + 0.035, 0.087, 0.009, 0.015)
  }
  for (let j = -24; j <= 24; j++) bead(g, m.light, j * 0.029, 0.849, 0.332, 0.009, 0.046, 0.006)
  block(g, m.gilt, 0, 0.211, 0, 1.62, 0.029, 0.642)
  block(g, m.lapis, 0, 0.953, 0, 1.655, 0.074, 0.68)
  block(g, m.white, 0, 0.943, 0, 1.658, 0.009, 0.682)
}
function secretary(g, m) {
  block(g, m.dark, 0, 0.704, 0, 0.806, 1.319, 0.365)
  for (const y of [0.089, 0.605, 1.21, 1.34]) block(g, m.gilt, 0, y, 0, 0.826, 0.015, 0.382)
  block(g, m.white, 0, 1.359, 0, 0.84, 0.038, 0.4)
  for (const s of signs) {
    block(g, m.wood, s * 0.38, 0.68, 0.179, 0.047, 1.358, 0.036)
    frame(g, m.light, s * 0.174, 0.347, 0.19, 0.306, 0.434, 0.009, 0.01)
  }
  frame(g, m.light, 0, 0.903, 0.189, 0.681, 0.549, 0.011, 0.016)
  frame(g, m.bronze, 0, 1.273, 0.189, 0.67, 0.089, 0.007, 0.015)
  for (let j = -12; j <= 12; j++) bead(g, m.gilt, j * 0.025, 1.277, 0.199, 0.008, 0.031, 0.007)
}
function chair(g, m, w) {
  const floral = w.ref === 'floral631',
    berg = w.ref === 'bergere631',
    stripe = w.ref === 'stripes631'
  const joint = floral ? m.gilt : m.trim
  const back = floral ? plate(m, 103107) : plate(m, 115472)
  const width = floral ? 0.682 : berg ? 0.607 : 0.494
  const half = width / 2
  const d = floral ? 0.286 : berg ? 0.249 : 0.221
  const h = floral ? 0.995 : berg ? 0.96 : 0.91
  shadow(g, m, width * 1.38, 0.821, 0.011)
  block(g, joint, 0, 0.38, 0, width, 0.069, d * 2 + 0.071)
  block(g, m.cream, 0, 0.458, 0, width, 0.091, d * 2 + 0.078)
  const skin = floral ? [0.254, 0.245, 0.196, 0.162] : [0.245, 0.232, 0.179, 0.14]
  const cloth = (node, x, y, z, a, b) => patch(node, back, x, y, z, a, b, ...skin)
  cloth(g, 0, 0.505, 0, width - 0.019, d * 2 + 0.042).rotation.x = -q
  cloth(g, 0, 0.456, d + 0.041, width - 0.01, 0.078)
  const rail = group(g, 0, 0.487, -d)
  rail.rotation.x = -0.118
  const mid = (h - 0.487) / 2
  block(rail, joint, 0, mid, 0, width, mid * 2, 0.043)
  frame(rail, m.light, 0, mid, 0.023, width - 0.073, mid * 2 - 0.071, 0.011, 0.01)
  cloth(rail, 0, mid, 0.03, width - 0.076, mid * 2 - 0.073)
  for (const s of signs) {
    for (const t of signs) {
      const leg = group(g, s * (half - 0.034), 0, t * d)
      turn(
        leg,
        joint,
        [
          [0.014, 0],
          [0.021, 0.029],
          [0.015, 0.054],
          [0.024, 0.289],
          [0.032, 0.312],
          [0.024, 0.371],
        ],
        0,
        0,
        0,
        10,
      )
      bead(leg, m.gilt, 0, 0.046, 0, 0.019, 0.009, 0.019)
      bead(leg, m.gilt, 0, 0.368, 0, 0.029)
    }
    if (stripe) continue
    const arm = group(g, s * half, 0, 0)
    curve(
      arm,
      joint,
      [
        [0, 0.413, d],
        [0, 0.619, d + 0.016],
        [0, 0.663, d],
        [0, 0.626, -0.062],
        [0, 0.743, -d],
      ],
      0.022,
    )
    bead(arm, m.light, 0, 0.654, d + 0.015, 0.027)
    if (berg) {
      block(arm, m.trim, 0, 0.535, 0, 0.034, 0.168, d * 2)
      cloth(arm, 0, 0.538, 0, d * 1.79, 0.159).rotation.y = q
    }
  }
}

function chandelier(g, m) {
  turn(g, m.crystal, [
    [0, 0.02],
    [0.083, 0.095],
    [0.04, 0.18],
    [0.135, 0.34],
    [0.064, 0.468],
    [0.027, 0.661],
    [0.062, 0.756],
    [0.023, 1.094],
    [0.087, 1.25],
    [0.044, 1.387],
    [0, 1.4],
  ])
  bead(g, m.crystal, 0, 0.091, 0, 0.083)
  for (const y of [0.185, 0.314, 0.389, 0.64, 0.975, 1.241, 1.382])
    bead(g, m.gilt, 0, y, 0, 0.076, 0.02, 0.076)
  for (let j = 0; j < 12; j++) {
    const arm = group(g, 0, 0, 0, (j * pi) / 6)
    const h = j % 2 ? 0.53 : 0.77,
      r = j % 2 ? 0.353 : 0.305
    curve(
      arm,
      m.gilt,
      [
        [0, 0.33, 0],
        [0.151, 0.278, 0],
        [r, 0.319, 0],
        [r, h - 0.024, 0],
      ],
      0.009,
    )
    curve(
      arm,
      m.crystal,
      [
        [0.034, 1.268, 0],
        [0.205, 1.05, 0],
        [r - 0.082, 0.748, 0],
        [r, 0.414, 0],
      ],
      0.008,
    )
    candle(arm, m, r, h, 0, 0.92)
    pendant(arm, m, r, h - 0.122, 0, 0.837)
    pendant(arm, m, 0.204, 0.25, 0, 0.752)
    for (let k = 0; k < 10; k++) {
      const t = k / 10
      bead(arm, m.crystal, 0.063 + 0.21 * Math.sin(1.364 * t), 1.261 - 0.824 * t, 0, 0.018, 0.036, 0.019)
    }
    if (j % 2 === 0) {
      curve(
        arm,
        m.gilt,
        [
          [0.024, 1.026, 0],
          [0.206, 1.109, 0],
          [0.232, 1.069, 0],
        ],
        0.006,
      )
      pendant(arm, m, 0.232, 1.004, 0, 0.872)
    }
  }
}
function branches(g, m, green) {
  if (green) {
    block(g, m.wood, 0, 0.033, 0, 0.243, 0.066, 0.231)
    block(g, m.light, 0, 0.066, 0, 0.242, 0.016, 0.231)
    turn(g, m.gilt, [
      [0.106, 0.061],
      [0.093, 0.102],
      [0.061, 0.146],
      [0.088, 0.193],
      [0.014, 0.234],
    ])
    turn(g, m.material(0x85b246, 9), [
      [0.053, 0.17],
      [0.098, 0.209],
      [0.128, 0.307],
      [0.13, 0.404],
      [0.094, 0.503],
      [0.059, 0.531],
      [0.058, 0.609],
    ])
    turn(g, m.crystal, [
      [0.135, 0.31],
      [0.136, 0.412],
    ])
    for (let i = 0; i < 16; i++) {
      const arm = group(g, 0, 0, 0, (i * pi) / 8)
      bead(arm, m.rose, 0, 0.356, 0.136, 0.008, 0.027, 0.005)
    }
    for (const y of [0.311, 0.412, 0.572])
      bead(g, m.gilt, 0, y, 0, y > 0.5 ? 0.086 : 0.139, 0.017, y > 0.5 ? 0.086 : 0.139)
    for (const s of signs) {
      curve(
        g,
        m.gilt,
        [
          [s * 0.079, 0.199, 0],
          [s * 0.158, 0.263, 0],
          [s * 0.166, 0.488, 0],
          [s * 0.063, 0.547, 0],
        ],
        0.014,
      )
      bead(g, m.light, s * 0.152, 0.506, 0, 0.026, 0.041, 0.024)
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const part = group(g, 0, 0, 0, (i * pi * 2) / 3)
      curve(
        part,
        m.light,
        [
          [0.152, 0.026, 0],
          [0.058, 0.151, 0],
          [0.047, 0.453, 0],
          [0.018, 0.561, 0],
        ],
        0.009,
      )
      bead(part, m.gilt, 0.149, 0.026, 0, 0.036, 0.024, 0.019)
    }
    bead(g, m.black, 0, 0.49, 0, 0.061, 0.083, 0.047)
    for (const s of signs) bead(g, m.gilt, s * 0.068, 0.542, 0.023, 0.018, 0.09, 0.044).rotation.z = -s * 0.64
    bead(g, m.light, 0, 0.569, 0.042, 0.025, 0.034, 0.041)
  }
  const count = green ? 6 : 10
  const top = green ? 1.23 : 0.93
  turn(g, m.light, [
    [0.026, 0.478],
    [0.031, 0.632],
    [0.018, top - 0.23],
    [0.035, top - 0.189],
    [0, top - 0.096],
  ])
  for (let j = 0; j < count; j++) {
    const arm = group(g, 0, 0, 0, (j * pi * 2) / count)
    const k = green ? 0.914 : 0.657,
      y = top - k * 0.215 - (j % 2 ? 0.098 : 0),
      r = j % 2 ? 0.178 : 0.124
    curve(
      arm,
      m.gilt,
      [
        [0.013, 0.617, 0],
        [r * 0.75, y - 0.148, 0],
        [r, y - 0.082, 0],
        [r, y - 0.025, 0],
      ],
      0.009,
    )
    candle(arm, m, r, y, 0, k)
  }
}
function vase(g, m) {
  block(g, m.lapis, 0, 0.033, 0, 0.267, 0.066, 0.256)
  turn(g, m.gilt, [
    [0.152, 0.065],
    [0.123, 0.092],
    [0.063, 0.154],
    [0.056, 0.199],
    [0.104, 0.245],
  ])
  turn(g, m.material(0x171858, 9), [
    [0.068, 0.201],
    [0.148, 0.272],
    [0.166, 0.394],
    [0.156, 0.563],
    [0.193, 0.634],
    [0.137, 0.65],
    [0.116, 0.534],
    [0, 0.461],
  ])
  for (const [y, r] of [
    [0.229, 0.097],
    [0.326, 0.171],
    [0.372, 0.174],
    [0.598, 0.186],
    [0.652, 0.203],
  ])
    turn(g, m.light, [
      [r - 0.025, y - 0.012],
      [r, y - 0.009],
      [r, y + 0.011],
      [r - 0.025, y + 0.017],
    ])
  for (const s of signs) {
    curve(
      g,
      m.light,
      [
        [s * 0.139, 0.311, 0],
        [s * 0.199, 0.383, 0],
        [s * 0.201, 0.534, 0],
        [s * 0.153, 0.556, 0],
      ],
      0.019,
    )
    bead(g, m.gilt, s * 0.192, 0.537, 0, 0.032, 0.041, 0.028)
  }
  curve(
    g,
    m.gilt,
    [
      [-0.18, 0.499, 0.031],
      [-0.113, 0.444, 0.137],
      [0, 0.422, 0.169],
      [0.113, 0.444, 0.137],
      [0.18, 0.499, 0.031],
    ],
    0.009,
  )
}
function firedog(g, m, w) {
  // Long side of each dog runs into the hearth.
  const part = group(g, 0, 0, 0, -w.side * q)
  block(part, m.bronze, 0, 0.041, 0, 0.547, 0.079, 0.186)
  turn(
    part,
    m.gilt,
    [
      [0.094, 0.057],
      [0.089, 0.224],
      [0.062, 0.246],
      [0.084, 0.271],
      [0.032, 0.344],
      [0.09, 0.397],
      [0.071, 0.498],
      [0.088, 0.527],
      [0.019, 0.551],
      [0.028, 0.584],
      [0, 0.629],
    ],
    0.154,
  )
  rosette(part, m.light, 0.154, 0.402, 0.084, 0.054)
  bead(part, m.gilt, -0.16, 0.12, 0, 0.085, 0.094, 0.078)
  bead(part, m.light, -0.198, 0.245, 0, 0.052)
  curve(
    part,
    m.gilt,
    [
      [-0.191, 0.201, 0],
      [-0.076, 0.093, 0],
      [0.056, 0.143, 0],
    ],
    0.024,
  )
}
function crest(g, m) {
  for (const s of signs) {
    block(g, m.wall, s * 0.813, 1.355, -0.016, 0.129, 2.71, 0.059)
    for (const [x, a, mat] of [
      [0.745, 0.021, m.gilt],
      [0.81, 0.081, m.cream],
      [0.868, 0.014, m.light],
    ]) {
      block(g, mat, s * x, 1.355, 0.018, a, 2.71, 0.034)
    }
    for (let j = 0; j < 48; j++)
      bead(g, m.light, s * 0.857, 0.033 + j * 0.056, 0.041, 0.009, 0.016, 0.008).rotation.z = s * 0.33
  }
  block(g, m.cream, 0, 2.352, 0, 1.55, 0.709, 0.046)
  block(g, m.light, 0, 0.024, 0.023, 1.532, 0.048, 0.038)
  patch(g, m.work(2650), 0, 2.352, 0.03, 1.465, 0.647, 0.298, 0.151, 0.39, 0.15)
  frame(g, m.gilt, 0, 2.352, 0.032, 1.47, 0.649, 0.022, 0.023)
}
function fireScreen(g, m) {
  const y = 0.597
  block(g, m.cream, 0, y, 0, 0.694, 0.855, 0.045)
  patch(g, m.picture('/rooms/louisXVI291818.jpg'), 0, y, 0.024, 0.65, 0.82, 0.465, 0.558, 0.056, 0.109)
  frame(g, m.gilt, 0, y, 0.004, 0.663, 0.826, 0.043, 0.074)
  frame(g, m.light, 0, y, 0.035, 0.686, 0.855, 0.01, 0.018)
  rosette(g, m.gilt, 0, 1.031, 0.016, 0.039)
  for (const s of signs) {
    curve(
      g,
      m.wood,
      [
        [s * 0.346, 0.011, -0.19],
        [s * 0.346, 0.158, 0],
        [s * 0.346, 0.011, 0.19],
      ],
      0.024,
    )
    curve(
      g,
      m.gilt,
      [
        [0, 1.04, 0],
        [s * 0.097, 1.054, 0],
        [s * 0.23, 1.029, 0],
      ],
      0.012,
    )
    rosette(g, m.light, s * 0.36, 0.579, 0.053, 0.028)
  }
}
// Silhouettes measured on the primary photographs. Preserve the outline
// of the plan in Vauban's hand and the pillar under Turenne's arm.
const contours = {
  2653: [
    227,
    307,
    [
      104, 54, 113, 42, 123, 47, 129, 74, 124, 77, 139, 87, 144, 111, 161, 149, 170, 155, 181, 152, 170, 185,
      153, 201, 143, 206, 152, 237, 164, 253, 162, 263, 154, 265, 154, 281, 74, 281, 75, 251, 89, 240, 84,
      201, 67, 193, 75, 161, 83, 153, 78, 145, 90, 115, 85, 94, 89, 82, 101, 72,
    ],
  ],
  2654: [
    227,
    302,
    [
      94, 38, 98, 23, 112, 21, 122, 37, 121, 56, 139, 84, 156, 101, 158, 108, 176, 120, 176, 139, 170, 144,
      168, 236, 175, 271, 57, 271, 61, 241, 81, 221, 67, 174, 57, 171, 69, 132, 55, 104, 67, 67, 80, 53, 91,
      47,
    ],
  ],
  2655: [
    155,
    205,
    [
      5, 175, 14, 149, 29, 148, 23, 90, 43, 103, 56, 50, 48, 44, 74, 34, 84, 9, 95, 17, 114, 65, 105, 68, 117,
      106, 133, 101, 123, 146, 142, 151, 146, 176, 131, 192, 15, 191,
    ],
  ],
}
// The fluted shaft needs a round section. From the entrance the viewer
// sees the end of the curved socle, with the figures almost in profile.
function monument(g, m) {
  const plinth = group(g, 0, 0, 0)
  plinth.scale.z = 0.67
  turn(plinth, m.bronze, [
    [0, 0],
    [0.26, 0],
    [0.26, 0.012],
    [0.249, 0.018],
    [0.243, 0.034],
    [0, 0.034],
  ])
  turn(plinth, m.light, [
    [0.244, 0.028],
    [0.248, 0.034],
    [0.243, 0.039],
    [0, 0.039],
  ])
  turn(g, m.gilt, [
    [0.067, 0.034],
    [0.065, 0.113],
    [0.04, 0.152],
    [0.039, 0.174],
    [0.028, 0.187],
    [0.021, 0.499],
    [0.033, 0.504],
    [0.034, 0.517],
    [0.017, 0.536],
    [0.012, 0.559],
  ])
  for (let j = 0; j < 10; j++) {
    const rib = group(g, 0, 0, 0, (j * pi) / 5)
    block(rib, m.light, 0, 0.336, 0.025, 0.003, 0.33, 0.004).rotation.x = -0.022
  }
  for (const y of [0.18, 0.493, 0.515]) bead(g, m.light, 0, y, 0, 0.035, 0.008, 0.035)
  bead(g, m.light, 0, 0.587, 0, 0.019, 0.033, 0.018)
  for (const a of signs) bead(g, m.gilt, a * 0.017, 0.576, 0.004, 0.014, 0.018, 0.018)
  const paint = m.work(2648)
  relief(
    group(g, -0.11, 0.039, 0.031, -0.156),
    { width: 0.169, height: 0.23 },
    paint,
    [
      227,
      340,
      [
        49, 231, 53, 201, 36, 215, 47, 183, 53, 166, 62, 164, 76, 173, 94, 177, 90, 191, 73, 197, 84, 236, 51,
        241,
      ],
    ],
    0.048,
    m.gilt,
  )
  relief(
    group(g, 0.092, 0.039, 0.044, 0.174),
    { width: 0.135, height: 0.299 },
    paint,
    [
      227,
      340,
      [
        108, 132, 125, 152, 134, 146, 143, 135, 149, 140, 145, 151, 139, 171, 147, 221, 158, 229, 114, 232,
        115, 199, 106, 181, 119, 161,
      ],
    ],
    0.052,
    m.gilt,
  )
  bead(g, m.bronze, 0, 0.082, 0.124, 0.097, 0.042, 0.039)
  for (const a of signs)
    curve(
      g,
      m.gilt,
      [
        [0, 0.093, 0.134],
        [a * 0.071, 0.064, 0.119],
        [a * 0.144, 0.051, 0.112],
      ],
      0.009,
    )
}
function pyramid(g, m) {
  block(g, m.gilt, 0, 0.061, 0, 0.33, 0.086, 0.229)
  block(g, m.lapis, 0, 0.084, 0, 0.32, 0.048, 0.234)
  for (const s of signs)
    for (const t of signs) bead(g, m.light, s * 0.135, 0.024, t * 0.092, 0.021, 0.032, 0.021)
  const part = new T.BoxGeometry(0.276, 0.531, 0.182)
  const v = part.attributes.position
  for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) * (0.642 - v.getY(i) * 1.389))
  part.computeVertexNormals()
  add(g, part, m.lapis, 0, 0.362, 0)
  for (const s of signs)
    curve(
      g,
      m.light,
      [
        [s * 0.145, 0.108, 0.094],
        [s * 0.038, 0.628, 0.094],
      ],
      0.009,
    )
  patch(g, m.work(2652), 0, 0.264, 0.097, 0.175, 0.193, 0.389, 0.49, 0.227, 0.19)
  const dial = add(g, new T.CircleGeometry(0.075, 36), m.work(2652), 0, 0.279, 0.113)
  crop(dial.geometry, 0.377, 0.502, 0.234, 0.177)
  add(g, new T.TorusGeometry(0.078, 0.009, 7, 32), m.light, 0, 0.279, 0.11)
  rosette(g, m.light, 0, 0.456, 0.094, 0.038)
  bead(g, m.gilt, 0, 0.664, 0, 0.036, 0.055, 0.024)
}
export function furnish(g, m, w) {
  const { id, ref } = w
  if (id === 2648) return monument(g, m)
  if (ref) {
    switch (ref) {
      case 'green631':
        return branches(g, m, true)
      case 'eagles631':
        return branches(g, m, false)
      case 'dogs631':
        return firedog(g, m, w)
      case 'garlands631':
        return panel(g, plate(m, w.side < 0 ? 102857 : 114017), 0, 1.41, 0.009, 0.35, 2.82)
      case 'vases631':
        return panel(g, plate(m, w.side < 0 ? '099074' : '099854'), 0, 1.36, 0.049, 0.763, 2.72)
      default:
        return chair(g, m, w)
    }
  }
  if (contours[id]) {
    const white = id === 2653 || id === 2654
    return relief(g, w, m.work(id), contours[id], white ? 0.123 : 0.136, white ? m.white : m.bronze)
  }
  switch (id) {
    case 2645:
      return desk(g, m)
    case 2646:
      return cylinder(g, m)
    case 2647:
    case 2658: {
      const a = id === 2647 ? [0.05, 0.035, 0.884, 0.921] : [0.052, 0.041, 0.894, 0.919]
      return patch(g, m.work(id, true), 0, w.height / 2, 0.002, w.width, w.height, ...a)
    }
    case 2649:
      return chandelier(g, m)
    case 2650:
      return crest(g, m)
    case 2651:
      return fireScreen(g, m)
    case 2652:
      return pyramid(g, m)
    case 2656:
      return secretary(g, m)
    case 2657:
      return commode(g, m)
    case 2659:
      return vase(g, m)
    case 2660: {
      const rug = patch(g, m.work(id, true), 0, 0, 0, w.width, w.height, 0.109, 0.168, 0.812, 0.717)
      rug.rotation.order = 'YXZ'
      rug.rotation.y = q
      rug.rotation.x = -q
      return rug
    }
    default:
      throw Error('Unknown work in 631: ' + id)
  }
}
