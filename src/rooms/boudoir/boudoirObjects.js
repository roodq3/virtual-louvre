import { boudoirOrigin } from './boudoir.js'
import { group } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { turn, bead, curve, rosette, crop } from '../rocaille/rocaille.js'
import { relief, contact } from '../../shared/cabinetRelief.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const plate = (m, id) => m.picture('/art/' + id + 's.jpg')
const pos = (ang, r) => [Math.sin(ang) * r, Math.cos(ang) * r]
function rim(g, m, r, h, t = 0.002, x = 0, z = 0) {
  return turn(
    g,
    m,
    [
      [r - t, h - t],
      [r, h - t],
      [r + t, h],
      [r, h + t],
      [r - t, h + t],
      [r - t, h - t],
    ],
    x,
    0,
    z,
  )
}
function fillet(g, m, x, z, y, r, h) {
  turn(
    g,
    m,
    [
      [0, y],
      [r, y],
      [r * 1.12, y + h * 0.29],
      [r * 0.77, y + h * 0.6],
      [r, y + h],
      [0, y + h],
    ],
    x,
    0,
    z,
    14,
  )
}
function fins(g, m, y, r, h, count = 12) {
  for (let k = 0; k < count; k++) {
    const a = (k * 2 * pi) / count,
      [x, z] = pos(a, r)
    bead(g, m, x, y, z, 0.003, h, 0.002).rotation.y = a
  }
}
function pavilion(g, m) {
  const gold = m.pale
  turn(g, m.mahogany, [
    [0, 0.039],
    [0.056, 0.039],
    [0.063, 0.05],
    [0.067, 0.063],
    [0, 0.064],
  ])
  rim(g, gold, 0.066, 0.065, 0.003)
  turn(g, m.gold, [
    [0, 0.226],
    [0.063, 0.226],
    [0.069, 0.25],
    [0.061, 0.263],
    [0.033, 0.274],
    [0.01, 0.278],
    [0, 0.28],
  ])
  rim(g, gold, 0.066, 0.247, 0.003)
  for (let k = 0; k < 12; k++) {
    const a = (k * pi) / 6
    const [x, z] = pos(a, 0.064)
    bead(g, gold, x, 0.234, z, 0.011, 0.013, 0.005).rotation.y = a
    bead(g, m.bronze, x, 0.218, z, 0.002, 0.008, 0.002)
  }
  for (let k = 0; k < 4; k++) {
    const a = pi * 0.25 + q * k
    const b = group(g, 0, 0, 0, a)
    curve(
      b,
      gold,
      [
        [0.064, 0.002, 0],
        [0.068, 0.024, 0],
        [0.058, 0.044, 0],
        [0.066, 0.071, 0],
        [0.066, 0.235, 0],
        [0.072, 0.252, 0],
      ],
      0.002,
      20,
    )
    bead(b, gold, 0.064, 0.003, 0, 0.009, 0.003, 0.006)
    bead(b, gold, 0.067, 0.024, 0, 0.005)
  }
}
function incense(g, m) {
  turn(g, m.gold, [
    [0.027, 0],
    [0.037, 0.006],
    [0.043, 0.027],
    [0.049, 0.086],
    [0.044, 0.098],
    [0.022, 0.099],
    [0.022, 0.131],
    [0.018, 0.136],
    [0, 0.136],
  ]).scale.z = 0.727
  for (const [y, r] of [
    [0.006, 0.037],
    [0.035, 0.044],
    [0.065, 0.047],
    [0.089, 0.049],
    [0.098, 0.044],
    [0.132, 0.021],
  ]) {
    rim(g, m.bronze, r, y, 0.0016).scale.z = 0.72
  }
  for (const s of signs)
    curve(
      g,
      m.pale,
      [
        [s * 0.043, 0.028, 0],
        [s * 0.051, 0.059, 0],
        [s * 0.054, 0.086, 0],
        [s * 0.041, 0.08, 0],
      ],
      0.002,
    )
  rosette(g, m.pale, 0, 0.065, 0.035, 0.009)
}
function cup(g, m, r, h, glass) {
  const c = glass ? m.crystal : m.onyx
  turn(g, m.gold, [
    [0, 0],
    [r * 0.72, 0],
    [r * 0.72, 0.005],
    [0.009, h * 0.12],
    [0.005, h * 0.4],
    [r * 0.52, h * 0.49],
    [0, h * 0.5],
  ])
  turn(
    g,
    c,
    [
      [0, h * 0.48],
      [r * 0.75, h * 0.51],
      [r, h * 0.68],
      [r, h * 0.823],
      [r * 0.87, h * 0.832],
      [r * 0.71, h * 0.61],
      [0, h * 0.55],
    ],
    0,
    0,
    0,
    16,
  )
  rim(g, m.gold, r, h * 0.81, 0.002)
  if (glass) {
    turn(
      g,
      m.crystal,
      [
        [0, h * 0.826],
        [r, h * 0.826],
        [r * 0.74, h * 0.916],
        [0.006, h * 0.959],
        [0, h * 0.97],
      ],
      0,
      0,
      0,
      16,
    )
    bead(g, m.gold, 0, h - 0.004, 0, 0.006)
  } else {
    fins(g, m.gold, h * 0.268, r * 0.22, 0.013, 6)
    rim(g, m.pale, r * 0.8, h * 0.56, 0.002)
    turn(g, m.onyx, [
      [0.02, h * 0.74],
      [r, h * 0.8],
      [r * 0.963, h],
      [r * 0.91, h],
      [0.03, h * 0.741],
    ])
    rim(g, m.gold, r, h * 0.96, 0.002)
  }
}
function ewer(g, m, crystal) {
  const k = crystal ? 1 : 1.31
  const b = group(g, 0, 0, 0)
  b.scale.setScalar(k)
  const c = crystal ? m.crystal : m.onyx
  turn(
    b,
    c,
    [
      [0, 0],
      [0.033, 0.002],
      [0.03, 0.011],
      [0.042, 0.019],
      [0.051, 0.036],
      [0.052, 0.06],
      [0.047, 0.082],
      [0.024, 0.117],
      [0.017, 0.146],
      [0.016, 0.193],
      [0.021, 0.206],
      [0.016, 0.21],
      [0.012, 0.2],
      [0.01, 0.146],
      [0, 0.143],
    ],
    0,
    0,
    0,
    crystal ? 14 : 30,
  )
  for (const [y, r] of [
    [0.004, 0.033],
    [0.012, 0.03],
    [0.19, 0.017],
    [0.207, 0.021],
  ])
    rim(b, m.pale, r, y, 0.002)
  curve(
    b,
    m.gold,
    [
      [0.032, 0.11, 0],
      [0.055, 0.125, 0],
      [0.062, 0.18, 0],
      [0.05, 0.192, 0],
      [0.017, 0.18, 0],
    ],
    0.004,
  )
  curve(
    b,
    crystal ? m.crystal : m.gold,
    crystal
      ? [
          [-0.01, 0.18, 0],
          [-0.022, 0.204, 0],
          [-0.039, 0.209, 0],
        ]
      : [
          [-0.044, 0.069, 0],
          [-0.055, 0.103, 0],
          [-0.059, 0.155, 0],
          [-0.065, 0.176, 0],
        ],
    crystal ? 0.008 : 0.003,
  )
  if (!crystal) {
    for (const y of [0.025, 0.046, 0.087]) rim(b, m.gold, y === 0.025 ? 0.046 : 0.051, y, 0.0014)
    curve(
      b,
      m.pale,
      [
        [-0.065, 0.177, 0],
        [-0.04, 0.151, 0],
        [-0.016, 0.187, 0],
      ],
      0.001,
    )
    rosette(b, m.gold, 0, 0.058, 0.052, 0.021)
    fins(b, m.gold, 0.113, 0.029, 0.015)
  }
}
function basin(g, m) {
  const b = group(g, 0, 0, 0)
  b.scale.z = 0.803
  turn(
    b,
    m.crystal,
    [
      [0, 0],
      [0.065, 0.001],
      [0.087, 0.013],
      [0.111, 0.041],
      [0.12, 0.056],
      [0.116, 0.057],
      [0.106, 0.046],
      [0.072, 0.019],
      [0, 0.016],
    ],
    0,
    0,
    0,
    24,
  )
  for (let k = 0; k < 12; k++) {
    const a = (k * pi) / 6,
      [x, z] = pos(a, 0.104)
    bead(b, m.crystal, x, 0.043, z, 0.029, 0.014, 0.018).rotation.y = a
  }
  rim(b, m.gold, 0.12, 0.056, 0.0015)
  rim(b, m.pale, 0.071, 0.005, 0.002)
}
function tray(g, m) {
  const b = group(g, 0, 0.053, 0)
  b.rotation.x = 1.424
  b.scale.z = 0.732
  turn(
    b,
    m.crystal,
    [
      [0, -0.013],
      [0.052, -0.013],
      [0.073, 0.012],
      [0.066, 0.013],
      [0.051, -0.004],
      [0, -0.004],
    ],
    0,
    0,
    0,
    16,
  )
  rim(b, m.pale, 0.071, 0.012)
  rim(b, m.gold, 0.05, -0.005, 0.001)
  fins(b, m.milk, 0.003, 0.061, 0.006, 20)
}
function pedlar(g, m) {
  const silhouette = [
    141,
    211,
    [
      47, 19, 60, 14, 78, 15, 83, 19, 114, 18, 129, 85, 109, 98, 102, 98, 110, 129, 101, 135, 109, 178, 113,
      193, 34, 196, 37, 182, 56, 173, 54, 135, 46, 130, 56, 99, 46, 96, 47, 86, 56, 81, 48, 52, 54, 33, 55,
      28,
    ],
    [70, 136, 83, 136, 94, 176, 77, 175],
  ]
  relief(g, { height: 0.084, width: 0.043 }, plate(m, 2610), silhouette, 0.025, m.ivory)
}
function mounted(g, m, id) {
  if (id === 2611) {
    block(g, m.onyx, 0, 0.06, 0, 0.081, 0.118, 0.074)
    for (const y of [0.008, 0.111]) block(g, m.gold, 0, y, 0, 0.091, 0.012, 0.085)
    for (const s of signs) block(g, m.gold, s * 0.037, 0.055, 0.037, 0.006, 0.092, 0.006)
    bead(g, m.gold, 0, 0.063, 0.041, 0.025, 0.031, 0.007)
    bead(g, m.ivory, 0, 0.063, 0.046, 0.019, 0.025, 0.007)
    turn(g, m.gold, [
      [0, 0.108],
      [0.037, 0.119],
      [0.012, 0.133],
      [0.024, 0.142],
      [0.032, 0.15],
      [0, 0.15],
    ])
    turn(g, m.stone, [
      [0, 0.142],
      [0.037, 0.157],
      [0.049, 0.196],
      [0.047, 0.219],
      [0.033, 0.24],
      [0.01, 0.245],
      [0, 0.25],
    ])
    rim(g, m.gold, 0.048, 0.204, 0.005)
    fillet(g, m.gold, 0, 0, 0.245, 0.01, 0.024)
    for (const s of signs)
      curve(
        g,
        m.gold,
        [
          [s * 0.039, 0.186, 0],
          [s * 0.06, 0.202, 0],
          [s * 0.049, 0.214, 0],
        ],
        0.004,
      )
    return
  }
  if (id === 2612) {
    block(g, m.onyx, 0, 0.02, 0, 0.145, 0.04, 0.08)
    for (const y of [0.005, 0.04]) block(g, m.gold, 0, y, 0, 0.15, 0.007, 0.08)
    for (const s of signs) {
      for (const v of signs) fillet(g, m.gold, s * 0.059, v * 0.032, 0.024, 0.006, 0.068)
      curve(
        g,
        m.gold,
        [
          [0, 0.059, 0.021],
          [s * 0.052, 0.09, 0.047],
          [s * 0.097, 0.136, 0.013],
          [s * 0.104, 0.204, 0],
          [s * 0.086, 0.185, 0],
        ],
        0.006,
      )
      bead(g, m.pale, s * 0.098, 0.2, 0, 0.01, 0.013, 0.008)
    }
    turn(g, m.onyx, [
      [0, 0.071],
      [0.083, 0.105],
      [0.107, 0.176],
      [0.1, 0.183],
      [0.073, 0.121],
      [0, 0.092],
    ]).scale.z = 0.435
    for (const [y, r] of [
      [0.095, 0.069],
      [0.156, 0.101],
      [0.18, 0.106],
    ])
      rim(g, m.gold, r, y, 0.003).scale.z = 0.44
    rosette(g, m.gold, 0, 0.123, 0.047, 0.024)
    return
  }
  const box = id === 2613
  const W = box ? 0.27 : 0.215
  block(g, m.jade, 0, 0.014, 0, W, 0.028, 0.212)
  block(g, box ? m.ruby : m.onyx, 0, 0.048, 0, W * 0.84, 0.017, 0.183)
  for (const x of signs)
    for (const z of signs) {
      const a = x * W * 0.36,
        b = z * 0.074
      fillet(g, m.gold, a, b, 0.027, 0.011, 0.018)
      bead(g, m.pale, a, 0.093, b, 0.013, 0.043, 0.011)
      bead(g, m.gold, a, 0.135, b, 0.012)
    }
  if (box) {
    block(g, m.stone, 0, 0.177, 0, 0.212, 0.106, 0.151)
    panel(g, m.onyx, 0, 0.18, 0.0765, 0.198, 0.095)
    const pic = panel(g, plate(m, id), 0, 0.18, 0.078, 0.162, 0.083)
    crop(pic.geometry, 0.35, 0.353, 0.29, 0.207)
    frame(g, m.gold, 0, 0.18, 0.077, 0.166, 0.085, 0.007, 0.011)
    for (const y of [0.123, 0.225]) block(g, m.pale, 0, y, 0, 0.22, 0.009, 0.157)
    for (const x of signs) for (const z of signs) fillet(g, m.gold, x * 0.1, z * 0.074, 0.132, 0.008, 0.095)
    bead(g, m.gold, 0, 0.184, 0.081, 0.006)
  } else {
    block(g, m.ruby, 0, 0.142, 0, 0.135, 0.154, 0.131)
    for (const s of signs) {
      fillet(g, m.pale, s * 0.062, 0.066, 0.066, 0.008, 0.15)
      rosette(g, m.gold, s * 0.061, 0.203, 0.075, 0.011)
    }
    for (const y of [0.065, 0.217]) block(g, m.gold, 0, y, 0, 0.148, 0.012, 0.14)
    fillet(g, m.onyx, 0, 0, 0.221, 0.046, 0.034)
    rim(g, m.gold, 0.043, 0.256)
  }
}

function deskLeg(g, m, x, z, height) {
  const leg = group(g, x, 0, z)
  turn(leg, m.wood, [
    [0, 0],
    [0.019, 0.012],
    [0.022, 0.057],
    [0.029, height - 0.047],
    [0.035, height],
    [0, height],
  ])
  fillet(leg, m.gold, 0, 0, 0.006, 0.023, 0.048)
  fillet(leg, m.gold, 0, 0, height - 0.065, 0.031, 0.065)
  for (const s of signs) block(leg, m.gold, 0.015 * s, height * 0.51, 0.016, 0.003, height * 0.872, 0.004)
}
function drawer(g, m, x, y, z, w, h) {
  block(g, m.wood, x, y, z, w, h, 0.015)
  frame(g, m.gold, x, y, z + 0.011, w - 0.04, h - 0.038, 0.005, 0.006)
  bead(g, m.bronze, x, y, z + 0.023, 0.023, 0.023, 0.008)
  rim(g, m.pale, 0.025, 0, 0.004).position.set(x, y - 0.009, z + 0.035)
  const ring = g.children.at(-1)
  ring.rotation.x = q
}
export function consoleStand(g, m) {
  // The perfume fountain and parrots stand on the same marquetry table.
  const t = group(g, 0.746, 0.014, 3.397, pi - 0.106)
  for (const s of signs) for (const v of signs) deskLeg(t, m, s * 0.577, v * 0.31, 0.625)
  block(t, m.mahogany, 0, 0.667, 0, 1.223, 0.107, 0.686)
  block(t, m.gold, 0, 0.733, 0, 1.238, 0.022, 0.704)
  block(t, m.lattice, 0, 0.754, 0, 1.244, 0.022, 0.713)
  for (const s of [-1, 0, 1]) drawer(t, m, s * 0.402, 0.666, 0.346, 0.394, 0.104)
  contact(t, 0.84, 0.51)
}
function sideTable(g, m) {
  const top = 0.888
  for (const s of signs) for (const v of signs) deskLeg(g, m, s * 0.239, v * 0.145, 0.455)
  block(g, m.wood, 0, 0.656, -0.15, 0.52, 0.403, 0.035)
  block(g, m.stone, 0, 0.44, 0, 0.535, 0.023, 0.316)
  for (const s of signs) {
    const side = group(g, s * 0.248, 0.665, 0, s * q)
    block(side, m.lattice, 0, 0, 0, 0.328, 0.408, 0.036)
    frame(side, m.gold, 0, 0, 0.019, 0.273, 0.351, 0.006, 0.006)
    block(g, m.gold, s * 0.245, 0.65, 0.156, 0.009, 0.421, 0.011)
  }
  block(g, m.gold, 0, 0.851, 0, 0.534, 0.012, 0.342)
  block(g, m.stone, 0, 0.866, 0, 0.538, 0.018, 0.343)
  for (const z of signs) {
    for (let i = -13; i <= 13; i++) fillet(g, m.gold, i * 0.019, z * 0.166, 0.87, 0.003, 0.016)
    block(g, m.gold, 0, top - 0.002, z * 0.166, 0.531, 0.004, 0.004)
  }
}
function commode(g, m) {
  block(g, m.wood, 0, 0.467, 0, 1.224, 0.732, 0.528)
  block(g, m.ruby, 0, 0.843, 0, 1.255, 0.044, 0.575)
  for (const y of [0.132, 0.686, 0.81]) block(g, m.gold, 0, y, 0, 1.237, 0.013, 0.536)
  for (const s of [-1, 0, 1]) drawer(g, m, s * 0.391, 0.751, 0.274, 0.369, 0.11)
  for (const s of signs) {
    for (const v of signs) fillet(g, m.bronze, s * 0.552, v * 0.23, 0, 0.031, 0.166)
    block(g, m.gold, s * 0.585, 0.461, 0.268, 0.011, 0.696, 0.014)
  }
  for (let i = -1; i < 2; i++)
    for (const s of signs) drawer(g, m, i * 0.374, 0.409 + s * 0.132, 0.271, 0.366, 0.256)
  bead(g, m.mahogany, 0, 0.411, 0.293, 0.165, 0.207, 0.01)
  bead(g, m.lattice, 0, 0.411, 0.299, 0.153, 0.197, 0.01)
  rosette(g, m.bronze, 0, 0.421, 0.315, 0.046)
}
function fountain(g, m) {
  for (const s of signs) for (const v of signs) fillet(g, m.gold, s * 0.076, v * 0.043, 0.0, 0.009, 0.022)
  turn(g, m.blue, [
    [0, 0.017],
    [0.097, 0.022],
    [0.12, 0.044],
    [0.107, 0.047],
    [0, 0.028],
  ]).scale.z = 0.758
  rim(g, m.gold, 0.118, 0.044).scale.z = 0.76
  const vase = group(g, 0, 0.026, -0.031)
  turn(vase, m.azure, [
    [0, 0],
    [0.031, 0.021],
    [0.022, 0.092],
    [0.044, 0.184],
    [0.041, 0.222],
    [0.018, 0.237],
    [0.015, 0.248],
    [0, 0.251],
  ])
  fillet(vase, m.gold, 0, 0, 0.248, 0.012, 0.016)
  for (const s of signs) {
    const lion = group(g, s * 0.072, 0.034, 0.013, -s * 0.197)
    bead(lion, m.blue, 0, 0.044, 0, 0.023, 0.036, 0.024)
    bead(lion, m.azure, 0, 0.076, 0, 0.025, 0.021, 0.024)
    bead(lion, m.blue, 0, 0.07, 0.021, 0.017, 0.012, 0.012)
    for (const a of signs) {
      bead(lion, m.gold, 0.01 * a, 0.083, 0.022, 0.0035)
      bead(lion, m.blue, 0.015 * a, 0.021, 0.016, 0.009, 0.022, 0.009)
    }
    for (let i = 0; i < 7; i++)
      bead(lion, m.azure, 0.023 * Math.cos(i * 0.52), 0.079 + 0.02 * Math.sin(i * 0.52), 0.006, 0.008)
    fillet(g, m.gold, 0.028 * s, 0.054, 0.033, 0.003, 0.043)
  }
  const bowl = group(g, 0, 0.074, 0.047)
  turn(bowl, m.azure, [
    [0.01, 0],
    [0.03, 0.007],
    [0.04, 0.026],
    [0.036, 0.026],
    [0.03, 0.015],
    [0, 0.002],
  ])
  rim(bowl, m.gold, 0.039, 0.025)
  curve(
    g,
    m.gold,
    [
      [0, 0.144, 0.001],
      [0, 0.152, 0.043],
      [0, 0.134, 0.052],
    ],
    0.004,
  )
}
function footBath(g, m) {
  turn(
    g,
    m.navy,
    [
      [0, 0.013],
      [0.189, 0.015],
      [0.21, 0.04],
      [0.222, 0.337],
      [0.213, 0.341],
      [0.198, 0.059],
      [0, 0.034],
    ],
    0,
    0,
    0,
    40,
  )
  turn(
    g,
    m.milk,
    [
      [0, 0.05],
      [0.193, 0.054],
      [0.212, 0.366],
      [0.221, 0.364],
      [0.22, 0.317],
    ],
    0,
    0,
    0,
    40,
  )
  for (const [y, r] of [
    [0.017, 0.193],
    [0.035, 0.21],
    [0.247, 0.221],
    [0.359, 0.225],
  ])
    rim(g, m.gold, r, y, 0.008)
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16,
      o = group(g, 0, 0.303, 0, a)
    curve(
      o,
      m.gold,
      [
        [-0.022, -0.032, 0.223],
        [0.009, -0.024, 0.223],
        [0.019, 0.012, 0.222],
        [-0.006, 0.034, 0.224],
      ],
      0.005,
      9,
    )
  }
  for (const s of signs) {
    bead(g, m.gold, 0, 0.299, s * 0.222, 0.028)
    const handle = rim(g, m.gold, 0.039, 0, 0.006)
    handle.rotation.x = q
    handle.position.set(0, 0.271, s * 0.246)
  }
}
function slope(g, m) {
  for (const s of signs) for (const v of signs) deskLeg(g, m, s * 0.355, v * 0.174, 0.611)
  block(g, m.onyx, 0, 0.66, 0, 0.778, 0.109, 0.418)
  for (const y of [0.609, 0.715]) block(g, m.gold, 0, y, 0, 0.794, 0.018, 0.425)
  block(g, m.onyx, 0, 0.731, 0, 0.815, 0.028, 0.45)
  panel(g, m.gold, 0, 0.669, 0.213, 0.756, 0.064)
  const pic = panel(g, plate(m, 2620), 0, 0.665, 0.218, 0.736, 0.072)
  crop(pic.geometry, 0.221, 0.249, 0.558, 0.106)
  block(g, m.gold, 0, 0.177, 0, 0.707, 0.017, 0.029)
  fillet(g, m.onyx, 0, 0, 0.173, 0.108, 0.022)
  rim(g, m.gold, 0.108, 0.196, 0.005)
  const rest = group(g, 0, 0.751, 0.118)
  rest.rotation.x = -0.39
  block(rest, m.lattice, 0, 0.16, 0, 0.389, 0.321, 0.023)
  frame(rest, m.pale, 0, 0.16, 0.016, 0.36, 0.295, 0.014, 0.008)
  const image = panel(rest, m.picture('/rooms/boudoir45743865.jpg'), 0, 0.165, 0.018, 0.348, 0.291)
  crop(image.geometry, 0.304, 0.185, 0.415, 0.226)
}
export function piece(g, m, w) {
  const id = w.id
  if (id === 2603) pavilion(g, m)
  if (id === 2604) incense(g, m)
  if (id === 2605 || id === 2607) cup(g, m, 0.04, w.height, id === 2605)
  if (id === 2606) tray(g, m)
  if (id === 2608) ewer(g, m, true)
  if (id === 2609) basin(g, m)
  if (id === 2610) pedlar(g, m)
  if (id >= 2611 && id <= 2614) mounted(g, m, id)
  if (id === 2615) {
    const y = w.height / 2
    panel(g, plate(m, id), 0, y, 0.006, w.width, w.height)
    frame(g, m.bronze, 0, y, 0.005, w.width, w.height, 0.06, 0.056)
    for (const delta of [0, 0.036, 0.059])
      frame(g, m.pale, 0, y, 0.033, w.width + 2 * delta, w.height + 1.68 * delta, 0.01, 0.024)
    return
  }
  if (id === 2616) sideTable(g, m)
  if (id === 2617) fountain(g, m)
  if (id === 2618) commode(g, m)
  if (id === 2619) footBath(g, m)
  if (id === 2620) slope(g, m)
  if (id >= 2621) {
    block(g, m.jade, 0, 0.019, 0, 0.7, 0.038, 0.42)
    const grain = plate(m, id)
    panel(g, grain, 0, 0.04, 0, 0.7, 0.42).rotation.x = -q
    const lip = panel(g, grain, 0, 0.02, 0.211, 0.699, 0.039)
    crop(lip.geometry, 0.013, 0.47, 0.97, 0.086)
    return
  }
  if (id !== 2608 && id !== 2606) contact(g, w.fw * 0.58, (w.depth || w.fw * 0.69) * 0.57)
}
function writingBox(g, m) {
  // Dimensions include the gilt mount. The inner lid is photographed open
  // on Commons, file 46469662. Keep the painted ornament only on the panel.
  for (const sx of signs)
    for (const sz of signs) {
      const x = sx * 0.102,
        z = sz * 0.113
      fillet(g, m.bronze, x, z, 0, 0.013, 0.013)
      bead(g, m.gold, x, 0.022, z, 0.011, 0.019, 0.011)
      rosette(g, m.pale, x, 0.036, z + sz * 0.008, 0.009)
    }
  block(g, m.gold, 0, 0.039, 0, 0.23, 0.012, 0.257)
  block(g, m.black, 0, 0.054, 0, 0.221, 0.021, 0.247)
  block(g, m.bronze, 0, 0.067, 0, 0.215, 0.008, 0.24)
  for (const s of signs) {
    block(g, m.wood, s * 0.107, 0.071, 0, 0.007, 0.021, 0.247)
    block(g, m.pale, s * 0.107, 0.082, 0, 0.007, 0.002, 0.247)
    block(g, m.wood, 0, 0.071, s * 0.121, 0.215, 0.021, 0.006)
  }
  block(g, m.gold, 0, 0.075, 0.124, 0.214, 0.003, 0.003)
  block(g, m.wood, 0, 0.075, 0.046, 0.214, 0.01, 0.005)
  block(g, m.onyx, -0.021, 0.074, -0.032, 0.137, 0.007, 0.101)
  fillet(g, m.gold, 0.079, -0.023, 0.072, 0.017, 0.018)
  bead(g, m.pale, 0.079, 0.09, -0.023, 0.015, 0.003, 0.015)
  const lid = group(g, 0, 0.082, -0.116)
  lid.rotation.x = -0.16
  block(lid, m.black, 0, 0.119, 0, 0.221, 0.238, 0.012)
  const pic = panel(lid, m.picture('/rooms/boudoir46469662.jpg'), 0, 0.119, 0.0065, 0.206, 0.222)
  crop(pic.geometry, 0.227, 0.164, 0.529, 0.341)
  frame(lid, m.gold, 0, 0.119, 0.007, 0.206, 0.222, 0.003, 0.003)
  rosette(g, m.gold, 0, 0.056, 0.125, 0.009)
}
export function paired(g, m, w) {
  if (w.ref === 'writing628') writingBox(g, m)
  const k = w.ref
  if (k === 'ewers628') ewer(g, m, false)
  if (k === 'serpents628') {
    turn(
      g,
      m.crystal,
      [
        [0, 0.005],
        [0.038, 0.043],
        [0.037, 0.107],
        [0.032, 0.107],
        [0.025, 0.044],
        [0, 0.017],
      ],
      0,
      0,
      0,
      16,
    )
    for (const s of signs) {
      curve(
        g,
        m.gold,
        [
          [s * 0.027, 0.079, 0],
          [s * 0.05, 0.105, 0],
          [s * 0.051, 0.066, 0],
          [s * 0.017, 0.028, 0],
          [s * 0.021, 0.007, 0],
        ],
        0.003,
      )
      fillet(g, m.gold, s * 0.019, 0, 0, 0.007, 0.021)
    }
  }
  if (k === 'vases628') {
    turn(
      g,
      m.azure,
      [
        [0, 0.012],
        [0.041, 0.018],
        [0.055, 0.106],
        [0.033, 0.147],
        [0.017, 0.181],
        [0.018, 0.272],
        [0.032, 0.287],
        [0, 0.291],
      ],
      0,
      0,
      0,
      6,
    )
    for (const y of [0.012, 0.287]) fillet(g, m.gold, 0, 0, y - 0.008, 0.042, 0.012)
    for (const s of signs)
      curve(
        g,
        m.gold,
        [
          [0.029 * s, 0.158, 0],
          [0.072 * s, 0.228, 0],
          [0.07 * s, 0.283, 0],
          [0.024 * s, 0.285, 0],
        ],
        0.006,
      )
  }
  if (k === 'birds628') {
    const other = w.x < boudoirOrigin[0]
    const b = group(g, 0, 0, 0, 0)
    const outline = [
      182,
      211,
      [
        14, 185, 17, 159, 27, 135, 34, 104, 48, 77, 57, 42, 61, 33, 78, 31, 89, 41, 87, 48, 81, 51, 78, 67,
        85, 87, 84, 109, 73, 130, 79, 132, 86, 154, 95, 171, 95, 187, 75, 192, 30, 190,
      ],
    ]
    relief(b, { height: 0.24, width: 0.14 }, m.picture('/objects/cl010117390.jpg'), outline, 0.054, m.blue)
    if (other) b.scale.x = -1
  }
  if (k === 'ruby628' || k === 'jade628') {
    const red = k === 'ruby628',
      h = red ? 0.27 : 0.235,
      r = red ? 0.09 : 0.072
    block(g, m.gold, 0, 0.005, 0, r * 1.48, 0.01, 0.092)
    turn(g, red ? m.ruby : m.ivory, [
      [0, h - 0.046],
      [r * 0.84, h - 0.033],
      [r, h],
      [r * 0.925, h],
      [0.033, h - 0.028],
      [0, h - 0.03],
    ]).scale.z = red ? 1 : 0.717
    for (const s of signs)
      for (const v of signs) {
        curve(
          g,
          m.gold,
          [
            [s * 0.052, 0.011, v * 0.034],
            [s * 0.032, 0.088, v * 0.026],
            [s * 0.047, h - 0.035, v * 0.033],
            [s * 0.065, h - 0.012, v * 0.032],
          ],
          0.004,
        )
      }
    fillet(g, m.gold, 0, 0, 0.012, 0.007, h - 0.054)
    rim(g, m.gold, r, h - 0.004).scale.z = red ? 1 : 0.72
  }
}
