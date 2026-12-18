import * as T from 'three'
import { add, group } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { curve, turn, rosette, crop, bead, candle, pendant } from '../rocaille/rocaille.js'
import { relief } from '../../shared/cabinetRelief.js'

const signs = [-1, 1],
  pi = Math.PI,
  q = pi / 2
const plate = (m, k) => m.picture('/objects/cl010' + k + '.jpg')
function patch(g, mat, x, y, z, w, h, u, v, a, b) {
  const face = panel(g, mat, x, y, z, w, h)
  crop(face.geometry, u, v, a, b)
  return face
}
function roundel(g, m, site) {
  const lower = site.id === 2644 || site.ref === 'painted630'
  const mat =
    site.id === 2644 || site.id === 2643
      ? m.work(site.id)
      : plate(
          m,
          site.ref === 'roundels630' ? (site.side < 0 ? 116196 : 116197) : site.side < 0 ? 116195 : 116784,
        )
  const h = lower ? 0.77 : 0.87
  panel(g, mat, 0, h / 2, 0.005, 0.66, h)
  frame(g, m.light, 0, h / 2, 0.004, 0.66, h, 0.008, 0.011)
}
function shadow(g, m, x, z, w, d) {
  panel(g, m.shade, x, 0.002, z, w, d).rotation.x = -q
}
function consoleTable(g, m) {
  const a = m.work(2636)
  block(g, m.lapis, 0, 0.848, 0, 1.4, 0.036, 0.627)
  block(g, m.light, 0, 0.823, 0, 1.384, 0.016, 0.602)
  for (const s of signs) {
    block(g, m.gilt, 0, 0.776, s * 0.276, 1.341, 0.097, 0.035)
    block(g, m.gilt, s * 0.648, 0.776, 0, 0.034, 0.1, 0.562)
    block(g, m.goldSilk, 0, 0.771, s * 0.299, 0.671, 0.067, 0.016)
    frame(g, m.light, 0, 0.771, s * 0.308, 0.644, 0.051, 0.008, 0.012)
    for (const t of signs) {
      const foot = group(g, 0.523 * s, 0, 0.226 * t)
      shadow(foot, m, 0, 0, 0.251, 0.19)
      turn(
        foot,
        m.gilt,
        [
          [0.019, 0],
          [0.032, 0.015],
          [0.024, 0.046],
          [0.017, 0.064],
          [0.03, 0.097],
          [0.017, 0.119],
          [0.02, 0.469],
          [0.029, 0.503],
          [0.04, 0.597],
          [0.062, 0.608],
          [0.038, 0.641],
        ],
        0,
        0,
        0,
        12,
      )
      turn(foot, m.lapis, [
        [0.022, 0.428],
        [0.042, 0.574],
        [0.024, 0.6],
      ])
      for (const r of signs) {
        curve(
          foot,
          m.giltWood,
          [
            [0, 0.55, 0],
            [r * 0.031, 0.621, 0.022],
            [r * 0.062, 0.68, 0.019],
            [r * 0.074, 0.738, 0],
          ],
          0.017,
        )
        bead(foot, m.light, r * 0.038, 0.654, 0.014, 0.025, 0.038, 0.029)
        bead(foot, m.gilt, r * 0.049, 0.69, 0.018, 0.022)
      }
      block(foot, m.giltWood, 0, 0.775, 0, 0.12, 0.105, 0.129)
      rosette(foot, m.bronze, 0, 0.785, t * 0.082, 0.036)
      if (t > 0) patch(foot, a, 0, 0.684, 0.065, 0.141, 0.184, s < 0 ? 0.12 : 0.632, 0.324, 0.134, 0.206)
    }
    curve(
      g,
      m.light,
      [
        [0, 0.109, 0],
        [s * 0.42, 0.118, 0],
        [s * 0.523, 0.115, 0.226],
      ],
      0.014,
    )
    curve(
      g,
      m.gilt,
      [
        [s * 0.523, 0.115, -0.226],
        [s * 0.428, 0.12, 0],
        [s * 0.523, 0.115, 0.226],
      ],
      0.015,
    )
  }
  turn(g, m.light, [
    [0, 0.035],
    [0.035, 0.086],
    [0.054, 0.131],
    [0, 0.139],
  ])
}
function bureau(g, m) {
  shadow(g, m, 0, 0, 1.305, 0.841)
  const a = m.work(2638)
  block(g, m.wood, 0, 0.679, 0, 0.836, 0.107, 0.473)
  block(g, m.rose, 0, 0.731, 0, 0.84, 0.025, 0.49)
  for (let k = -6; k <= 6; k++)
    for (let j = -3; j <= 3; j++) {
      const t = block(g, (k + j) % 2 ? m.dark : m.wood, k * 0.059, 0.744, j * 0.059, 0.039, 0.001, 0.039)
      t.rotation.y = 0.785
    }
  for (const s of signs) {
    for (const t of signs) {
      shadow(g, m, s * 0.381, t * 0.212, 0.178, 0.151)
      const x = s * 0.381,
        z = t * 0.212
      turn(
        g,
        m.dark,
        [
          [0.011, 0],
          [0.011, 0.04],
          [0.023, 0.599],
          [0.026, 0.65],
        ],
        x,
        0,
        z,
        8,
      )
      turn(
        g,
        m.gilt,
        [
          [0.013, 0],
          [0.013, 0.037],
          [0.008, 0.073],
        ],
        x,
        0,
        z,
        9,
      )
      turn(
        g,
        m.light,
        [
          [0.022, 0.552],
          [0.035, 0.588],
          [0.028, 0.61],
          [0.035, 0.634],
          [0.026, 0.715],
        ],
        x,
        0,
        z,
        10,
      )
      for (const r of signs) block(g, m.gilt, x + r * 0.013, 0.332, z + t * 0.012, 0.003, 0.54, 0.003)
    }
    const side = group(g, 0, 0, s * 0.24, s === 1 ? 0 : pi)
    patch(side, a, 0, 0.677, 0.003, 0.785, 0.084, 0.2, 0.307, 0.437, 0.058)
    for (const h of [0.627, 0.722, 0.747]) block(side, m.gilt, 0, h, 0, 0.838, 0.006, 0.01)
    const end = group(g, s * 0.419, 0, 0, s * q)
    frame(end, m.gilt, 0, 0.677, 0, 0.442, 0.086, 0.009, 0.009)
    patch(end, a, 0, 0.678, 0.004, 0.439, 0.082, 0.305, 0.327, 0.197, 0.053)
    rosette(end, m.bronze, 0, 0.687, 0.012, 0.021)
    add(end, new T.TorusGeometry(0.021, 0.0032, 5, 16), m.light, 0, 0.669, 0.022)
    block(end, m.gilt, 0, 0.751, 0, 0.489, 0.014, 0.006)
  }
}
function hearth(g, m) {
  const a = m.work(2639)
  block(g, m.black, 0, 0.441, 0.007, 1.13, 0.882, 0.028)
  const back = plate(m, 489801)
  panel(g, back, 0, 0.446, 0.027, 0.961, 0.785)
  block(g, m.white, 0, 0.012, 0.264, 1.509, 0.024, 0.544)
  block(g, m.white, 0, 1.015, 0.185, 1.4, 0.052, 0.37)
  block(g, m.cream, 0, 0.9, 0.176, 1.37, 0.175, 0.336)
  patch(g, a, 0, 0.917, 0.348, 1.352, 0.153, 0.175, 0.497, 0.716, 0.061)
  for (const s of signs) {
    block(g, m.white, 0.59 * s, 0.438, 0.185, 0.162, 0.876, 0.341)
    block(g, m.cream, 0.59 * s, 0.076, 0.201, 0.176, 0.152, 0.332)
    frame(g, m.gilt, 0.59 * s, 0.44, 0.358, 0.136, 0.749, 0.008, 0.011)
    patch(g, a, s * 0.59, 0.44, 0.359, 0.127, 0.74, s < 0 ? 0.201 : 0.797, 0.577, 0.059, 0.226)
    rosette(g, m.gilt, 0.59 * s, 0.916, 0.35, 0.042)
    curve(
      g,
      m.gilt,
      [
        [0.048 * s, 0.834, 0.283],
        [0.293 * s, 0.781, 0.282],
        [0.494 * s, 0.834, 0.263],
      ],
      0.013,
    )
  }
  for (const h of [0.833, 0.997]) block(g, m.gilt, 0, h, 0.346, 1.38, 0.011, 0.012)
}
function fireScreen(g, m) {
  const a = m.work(2641)
  const edge = [
    65, 204, 67, 168, 61, 132, 64, 94, 78, 71, 99, 57, 119, 50, 143, 54, 163, 63, 176, 81, 184, 112, 178, 167,
    181, 203, 163, 218, 143, 227, 116, 229, 85, 219,
  ]
  relief(group(g, 0, 0.215, 0), { width: 0.73, height: 0.855 }, a, [240, 300, edge], 0.042, m.trim)
  const rim = []
  for (let i = 0; i < edge.length; i += 2)
    rim.push([(edge[i] - 122.5) * 0.00594, 1.07 - (edge[i + 1] - 50) * 0.00478, 0.022])
  curve(g, m.cream, [...rim, rim[0]], 0.017, 36)
  for (const s of signs) {
    for (const t of signs) {
      curve(
        g,
        m.cream,
        [
          [s * 0.316, 0.32, 0],
          [s * 0.319, 0.132, t * 0.067],
          [s * 0.334, 0.049, t * 0.151],
          [s * 0.351, 0.031, t * 0.215],
        ],
        0.024,
      )
      shadow(g, m, s * 0.345, t * 0.206, 0.202, 0.28)
      rosette(g, m.trim, s * 0.35, 0.043, t * 0.201, 0.031)
    }
  }
}
function sidechair(g, m, arms) {
  shadow(g, m, 0, 0, arms ? 1.118 : 0.971, 0.914)
  const full = m.picture('/rooms/turkish47725890.jpg', true)
  const width = arms ? 0.67 : 0.56,
    h = arms ? 0.963 : 0.96
  const back = group(g, 0, 0.414, -0.214)
  back.rotation.x = -0.128
  block(back, m.goldSilk, 0, 0.263, 0, width - 0.098, h - 0.435, 0.061)
  patch(back, full, 0, 0.284, 0.032, width - 0.104, 0.487, 0.304, 0.111, 0.424, 0.382)
  frame(back, m.giltWood, 0, 0.284, 0.022, width - 0.117, 0.481, 0.017, 0.021)
  block(g, m.goldSilk, 0, 0.426, 0.022, width, 0.104, 0.533)
  const seat = patch(g, full, 0, 0.481, 0.037, width - 0.017, 0.482, 0.174, 0.488, 0.436, 0.179)
  seat.rotation.x = -q
  for (const s of signs) {
    const end = width * 0.5 - 0.029
    turn(
      back,
      m.light,
      [
        [0.015, 0.015],
        [0.013, 0.383],
        [0.02, 0.475],
        [0.018, 0.525],
        [0, 0.54],
      ],
      s * (end - 0.029),
      0,
      0.016,
      10,
    )
    for (const t of signs) {
      shadow(g, m, s * end, t * 0.288, 0.239, 0.222)
      const x = end * s,
        z = t * 0.221
      curve(
        g,
        m.gilt,
        [
          [x, 0.005, z + t * 0.067],
          [x, 0.084, z + t * 0.021],
          [x * 0.913, 0.227, z],
          [x, 0.407, z],
        ],
        0.017,
      )
      bead(g, m.giltWood, x, 0.379, z, 0.026, 0.044, 0.027)
      bead(g, m.light, x, 0.021, z + t * 0.065, 0.029, 0.019, 0.028)
      rosette(g, m.bronze, x, 0.438, z + t * 0.049, 0.018)
    }
    curve(
      g,
      m.light,
      [
        [end * s, 0.396, -0.238],
        [end * s, 0.382, 0.078],
        [end * s, 0.398, 0.294],
      ],
      0.008,
    )
    if (arms) {
      curve(
        g,
        m.giltWood,
        [
          [end * s, 0.413, 0.231],
          [end * s, 0.545, 0.118],
          [end * s, 0.617, 0.24],
          [end * s, 0.66, 0.09],
          [end * s, 0.704, -0.241],
        ],
        0.019,
      )
      block(g, m.goldSilk, s * end, 0.667, 0.023, 0.082, 0.047, 0.269)
    }
    const swag = group(g, s * end * 0.5, 0, 0.294)
    for (let j = 0; j < 12; j++) {
      const u = j / 11 - 0.5,
        y = 0.207 + 0.38 * u * u
      block(
        swag,
        j % 2 ? m.goldSilk : m.giltWood,
        u * end,
        (0.397 + y) / 2,
        0.007 * Math.cos(j),
        end / 10,
        0.397 - y,
        0.017,
      )
    }
    curve(
      swag,
      m.light,
      [
        [-end / 2, 0.374, 0.022],
        [0, 0.249, 0.036],
        [end / 2, 0.367, 0.022],
      ],
      0.012,
    )
  }
}

// Each outline follows its own Louvre plate in a normalised 240 x 300 grid.
function clock(g, m) {
  shadow(g, m, 0, 0, 0.612, 0.184)
  const a = m.work(2637)
  block(g, m.lapis, 0, 0.062, 0, 0.426, 0.071, 0.108)
  patch(g, a, 0, 0.062, 0.056, 0.422, 0.072, 0.166, 0.68, 0.698, 0.184)
  for (const s of signs)
    turn(
      g,
      m.gilt,
      [
        [0.012, 0],
        [0.018, 0.016],
        [0.014, 0.031],
      ],
      0.167 * s,
    )
  const edge = [
    45, 204, 61, 190, 61, 160, 68, 125, 81, 116, 93, 119, 96, 89, 84, 97, 85, 72, 101, 56, 112, 33, 131, 38,
    141, 66, 157, 86, 159, 121, 172, 117, 181, 130, 177, 170, 191, 202,
  ]
  relief(group(g, 0, 0.098, 0), { width: 0.365, height: 0.212 }, a, [240, 300, edge], 0.093, m.cream)
  // Separate bezels and the white dial give the clock a circular face from the front.
  add(g, new T.TorusGeometry(0.054, 0.006, 8, 32), m.gilt, 0, 0.182, 0.057)
  const face = add(g, new T.CircleGeometry(0.051, 32), a, 0, 0.182, 0.058)
  crop(face.geometry, 0.397, 0.316, 0.196, 0.246)
}
function incense(g, m) {
  shadow(g, m, 0, 0, 0.325, 0.32)
  const a = plate(m, '098668')
  turn(g, m.gilt, [
    [0.047, 0],
    [0.085, 0.004],
    [0.085, 0.021],
    [0.08, 0.041],
    [0.083, 0.067],
    [0.079, 0.081],
    [0.072, 0.09],
    [0.032, 0.096],
    [0.009, 0.144],
    [0.012, 0.231],
    [0.017, 0.264],
    [0.008, 0.31],
  ])
  turn(g, m.black, [
    [0.082, 0.058],
    [0.081, 0.083],
  ])
  turn(g, m.teal, [
    [0.018, 0.304],
    [0.063, 0.32],
    [0.091, 0.356],
    [0.088, 0.377],
    [0.078, 0.387],
    [0.084, 0.409],
    [0.02, 0.43],
  ])
  patch(g, a, 0, 0.368, 0.082, 0.112, 0.109, 0.206, 0.203, 0.177, 0.188)
  for (let j = 0; j < 3; j++) {
    const t = group(g, 0, 0, 0, (j * pi * 2) / 3)
    curve(
      t,
      m.gilt,
      [
        [0, 0.086, 0.051],
        [0, 0.157, 0.039],
        [0, 0.248, 0.039],
        [0, 0.33, 0.093],
        [0, 0.393, 0.107],
        [0, 0.433, 0.079],
      ],
      0.007,
    )
    bead(t, m.light, 0, 0.425, 0.081, 0.015, 0.021, 0.014)
  }
  turn(g, m.gilt, [
    [0.092, 0.388],
    [0.093, 0.397],
    [0.081, 0.406],
    [0.074, 0.423],
    [0.026, 0.438],
    [0.017, 0.443],
    [0.022, 0.454],
    [0, 0.47],
  ])
}
function vase(g, m) {
  turn(g, m.red, [
    [0.061, 0.195],
    [0.078, 0.229],
    [0.081, 0.315],
    [0.077, 0.409],
    [0.039, 0.431],
    [0.02, 0.459],
  ])
  const edge = [
    87, 285, 87, 272, 97, 265, 96, 206, 87, 201, 89, 186, 113, 177, 112, 163, 87, 129, 75, 93, 69, 102, 64,
    80, 80, 51, 75, 42, 81, 32, 96, 42, 99, 65, 99, 53, 110, 44, 108, 38, 119, 21, 132, 35, 129, 43, 147, 61,
    157, 35, 166, 38, 160, 58, 175, 84, 169, 103, 159, 92, 151, 122, 129, 165, 130, 178, 151, 184, 152, 202,
    145, 209, 146, 266, 154, 282,
  ]
  relief(g, { width: 0.19, height: 0.53 }, m.work(2640), [240, 300, edge], 0.123, m.bronze)
  for (const s of signs)
    curve(
      g,
      m.gilt,
      [
        [0.049 * s, 0.419, 0],
        [0.084 * s, 0.456, 0],
        [0.091 * s, 0.371, 0],
        [0.074 * s, 0.294, 0],
      ],
      0.009,
    )
}
function lights(g, m, fauns, s) {
  shadow(g, m, 0, 0, 0.354, 0.345)
  const scale = fauns ? 0.805 : 0.94
  turn(g, m.gilt, [
    [0.068, 0],
    [0.093, 0.018],
    [0.079, 0.048],
    [0.083, 0.094],
    [0.049, 0.111],
    [0.04, 0.13],
    [0.017, 0.158],
    [0.016, scale - 0.27],
    [0.021, scale - 0.23],
  ])
  if (fauns) {
    turn(g, m.white, [
      [0.084, 0.021],
      [0.102, 0.028],
      [0.095, 0.071],
      [0.084, 0.084],
    ])
    relief(
      group(g, 0, 0.061, 0),
      { width: 0.185, height: 0.386 },
      plate(m, 114225),
      [
        240,
        300,
        [
          82, 257, 90, 239, 90, 218, 102, 185, 94, 167, 96, 143, 145, 143, 147, 172, 134, 191, 141, 222, 153,
          254,
        ],
      ],
      0.09,
      m.bronze,
    )
  } else {
    turn(g, m.red, [
      [0.067, 0.042],
      [0.067, 0.15],
      [0.069, 0.154],
    ])
    const outline =
      s < 0
        ? [
            73, 234, 71, 209, 61, 180, 66, 162, 50, 145, 57, 129, 65, 153, 70, 149, 75, 127, 89, 127, 95, 145,
            91, 169, 103, 176, 93, 187, 91, 226, 98, 235,
          ]
        : [
            146, 234, 150, 209, 151, 181, 140, 172, 151, 149, 148, 131, 163, 125, 168, 139, 168, 149, 178,
            151, 184, 133, 189, 148, 173, 165, 171, 184, 166, 207, 173, 235,
          ]
    relief(
      group(g, 0, 0.151, 0),
      { width: 0.178, height: 0.406 },
      plate(m, '098598'),
      [240, 300, outline],
      0.094,
      m.black,
    )
  }
  const y = scale - 0.152
  for (let j = 0; j < (fauns ? 3 : 2); j++) {
    const arm = group(g, 0, 0, 0, (fauns ? (2 * pi) / 3 : pi) * j)
    curve(
      arm,
      m.gilt,
      [
        [0, y - 0.246, 0],
        [0.102, y - 0.176, 0],
        [0.121, y - 0.214, 0.006],
        [0.066, y - 0.201, 0],
        [0.129, y - 0.142, 0],
        [0.136, y - 0.042, 0],
      ],
      0.007,
    )
    rosette(arm, m.light, 0.128, y - 0.085, 0, 0.018)
    candle(arm, m, 0.136, y - 0.051, 0, 0.663)
  }
  candle(g, m, 0, y, 0, 0.71)
}
function chandelier(g, m) {
  turn(g, m.gilt, [
    [0, 0],
    [0.025, 0.051],
    [0.018, 0.078],
    [0.056, 0.108],
    [0.043, 0.215],
    [0.084, 0.253],
    [0.054, 0.299],
    [0.027, 0.431],
    [0.015, 0.575],
    [0.038, 0.61],
    [0.003, 0.721],
    [0.008, 1.155],
    [0.111, 1.192],
    [0.102, 1.22],
  ])
  turn(g, m.midnight, [
    [0.031, 0.18],
    [0.059, 0.216],
    [0.091, 0.308],
    [0.065, 0.363],
    [0.024, 0.384],
  ])
  for (let i = 0; i < 5; i++) {
    const arm = group(g, 0, 0, 0, i * pi * 0.4)
    for (const s of [-1, 0, 1]) {
      const a = group(arm, 0, 0, 0, s * 0.411)
      const h = s ? 0.479 : 0.555
      curve(
        a,
        m.gilt,
        [
          [0, 0.199, 0],
          [0, 0.237, 0.14],
          [0, 0.208, 0.223],
          [0, 0.269, 0.326],
          [0, h - 0.022, 0.374],
          [0, h, 0.37],
        ],
        0.011,
        19,
      )
      candle(a, m, 0, h, 0.37, 0.81)
      pendant(a, m, 0, 0.184, 0.264, 0.754)
      rosette(a, m.light, 0, 0.323, 0.346, 0.023)
    }
    curve(
      arm,
      m.light,
      [
        [0, 0.255, 0.103],
        [0, 0.606, 0.094],
        [0, 1.181, 0.077],
      ],
      0.004,
    )
    for (let j = 0; j < 19; j++) {
      bead(arm, m.crystal, 0, 0.408 + 0.039 * j, 0.145 - 0.0032 * j, 0.012, 0.021, 0.011)
      if (j % 3 === 0) add(arm, new T.TorusGeometry(0.016, 0.003, 4, 9), m.gilt, 0, 0.439 + j * 0.039, 0.097)
    }
    pendant(arm, m, 0, 0.222, 0.097, 1.14)
  }
}
export function furnish(g, m, w) {
  if (w.ref === 'sidechairs630' || w.ref === 'armchairs630') return sidechair(g, m, w.ref === 'armchairs630')
  if (w.ref === 'fauns630' || w.ref === 'nymphs630') return lights(g, m, w.ref === 'fauns630', w.side)
  if (w.ref === 'incense630') return incense(g, m)
  if (w.ref || w.id >= 2643) return roundel(g, m, w)
  const fn = [consoleTable, clock, bureau, hearth, vase, fireScreen, chandelier][w.id - 2636]
  fn(g, m)
}
