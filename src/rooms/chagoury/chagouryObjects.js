import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, turn, curve, rosette, candle, crop } from '../rocaille/rocaille.js'
import { mapped, printed } from '../dange/dangeScene.js'
import { finish } from './chagouryFinish.js'
const pi = Math.PI,
  sign = [-1, 1]
function rect(g, m, x, y, z, w, h, u, v, r, b) {
  const obj = panel(g, m, x, y, z, w, h)
  crop(obj.geometry, u, v, r - u, b - v)
  return obj
}
function rim(g, m, x, y, z, a, r = 0.009, arc = 2 * pi) {
  add(g, new T.TorusGeometry(a, r, 6, 36, arc), m, x, y, z)
}
// Variable cross sections carry the frontal photograph over a closed
// relief. The surface narrows at the waist of a clock and follows its crown.
export function relief(g, m, back, w, h, z, uv, sections) {
  const pos = [],
    tex = [],
    indices = [],
    shell = [],
    coords = [],
    sides = []
  const [u, v, r, b] = uv
  for (const [i, [y, a, depth = 0.016, c = 0]] of sections.entries()) {
    for (let j = 0; j <= 8; j++) {
      const t = j / 4 - 1,
        x = c + t * a
      pos.push(x * w, (y - 0.5) * h, z + depth * (1 - t * t))
      tex.push(u + (x + 0.5) * (r - u), 1 - b + y * (b - v))
      if (i && j) {
        const k = i * 9 + j
        indices.push(k - 10, k - 9, k, k - 10, k, k - 1)
      }
    }
    for (const s of [-1, 1]) {
      const x = (c + s * a) * w
      shell.push(x, (y - 0.5) * h, z, x, (y - 0.5) * h, -z)
      coords.push(0, y, 1, y)
    }
    if (i)
      for (const [l, k] of [
        [0, 1],
        [1, 3],
        [3, 2],
      ]) {
        const d = 4 * i
        sides.push(d + l, d + k, d + k - 4, d + k - 4, d + l - 4, d + l)
      }
  }
  for (const [p, t, f, material] of [
    [pos, tex, indices, m],
    [shell, coords, sides, back],
  ]) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
    geo.setIndex(f)
    geo.computeVertexNormals()
    add(g, geo, material)
  }
}
function bays(g, m, print) {
  const a = group(g, 0, -2.325, 0)
  block(a, m.ivory, 0, 2.331, -0.036, 4.835, 4.648, 0.132)
  mapped(a, print, 0, 3.892, 0.189, 4.835, 1.51, [24, 53, 427, 53, 427, 177, 24, 177], 450, 307)
  for (const s of sign) {
    const x = s * 1.406
    rim(a, m.ivory, x, 3.205, 0.208, 0.665, 0.028, pi)
    rim(a, m.gilt, x, 3.205, 0.232, 0.712, 0.019, pi)
    rim(a, m.brass, x, 3.205, 0.233, 0.742, 0.008, pi)
    rim(a, m.gilt, x, 3.43, 0.206, 0.235)
    block(a, m.gilt, x, 3.141, 0.191, 1.674, 0.045, 0.068)
    for (const [off, w] of [
      [0.704, 0.157],
      [2.285, 0.186],
    ]) {
      block(a, m.ivory, s * off, 1.564, 0.098, w, 3.135, 0.233)
      for (const line of sign)
        block(a, m.gilt, s * off + line * (w / 2 - 0.007), 1.612, 0.218, 0.013, 3.017, 0.026)
      block(a, m.marble, s * off, 0.092, 0.104, w + 0.046, 0.184, 0.245)
    }
    block(a, m.marble, s * 1.508, 0.125, -0.009, 1.34, 0.25, 0.166)
  }
  rim(a, m.gilt, 0, 3.942, 0.204, 0.616, 0.016)
  for (const s of [-1, 0, 1]) {
    const x = s * 1.488,
      y = s ? 1.621 : 2.056,
      w = s ? 1.179 : 1.1,
      h = s ? 2.875 : 2.025,
      d = s ? 0.04 : 0.17
    panel(a, m.mirror, x, y, d, w, h)
    frame(a, m.gilt, x, y, d + 0.011, w, h, 0.027, 0.029)
    frame(a, m.marble, x, y, d + 0.004, w + 0.058, h + 0.055, 0.052, 0.036)
    block(a, m.brass, x, 2.434, d + 0.006, w, 0.006, 0.008)
  }
}
function overmantel(g, m, texture) {
  const print = mat({ map: texture('/rooms/fire606.jpg', 1500), side: T.DoubleSide })
  block(g, m.ivory, 0, 0, -0.026, 1.67, 3.575, 0.094)
  mapped(g, print, 0, 1.042, 0.041, 1.665, 1.484, [95, 43, 240, 43, 240, 173, 95, 173], 340, 510)
  const outline = new T.Shape()
  outline.moveTo(-0.66, -1.76)
  outline.lineTo(0.66, -1.76)
  outline.absarc(0, 0.286, 0.66, 0, pi, false)
  outline.closePath()
  const glass = new T.ShapeGeometry(outline, 32)
  const uv = glass.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.34 + 0.5, uv.getY(i) / 2.75 + 0.64)
  add(g, glass, m.mirror, 0, 0, 0.057)
  for (const a of [0.66, 0.714]) rim(g, m.gilt, 0, 0.286, 0.077, a, 0.016, pi)
  block(g, m.brass, 0, 0.051, 0.062, 1.299, 0.009, 0.008)
  for (const s of sign) {
    block(g, m.marble, s * 0.747, -0.736, 0.048, 0.153, 2.048, 0.094)
    rect(g, print, s * 0.747, -0.734, 0.099, 0.13, 2.046, 0.283, 0.344, 0.319, 0.679)
    block(g, m.gilt, s * 0.663, -0.736, 0.091, 0.014, 2.045, 0.027)
    block(g, m.gilt, s * 0.746, 0.277, 0.071, 0.176, 0.043, 0.112)
  }
}
function cabinet(g, m, print, w) {
  const left = w.id === 2104,
    d = w.depth,
    h = w.fh,
    base = group(g, 0, -h / 2, 0)
  const [u, v, r, b] = left ? [0.26, 0.092, 0.762, 0.969] : [0.255, 0.069, 0.749, 0.952]
  const y = 1.097,
    H = h - y
  block(base, m.ebony, 0, y + H * 0.5, 0, 0.751, H, d - 0.049)
  for (const [a, t] of [
    [y, 0.047],
    [h - 0.024, 0.045],
    [0.139, 0.049],
  ]) {
    block(base, m.ebony, 0, a, 0, 0.815, t, d)
    block(base, m.gilt, 0, a + t * 0.438, 0, 0.82, 0.009, d + 0.004)
  }
  rect(base, print, 0, y + H * 0.5, d / 2 + 0.006, 0.793, H, u, v, r, v + 0.422 * (b - v))
  frame(base, m.gilt, 0, y + 0.372, d / 2 + 0.013, 0.349, 0.509, 0.017, 0.019)
  for (const s of sign) {
    const side = group(base, s * 0.38, y + H * 0.5, 0, (s * pi) / 2)
    rect(side, print, 0, 0, 0.003, d - 0.038, H - 0.059, u + 0.015, v + 0.043, u + 0.092, v + 0.342)
    frame(side, m.gilt, 0, 0, 0.009, d - 0.07, H - 0.08, 0.013, 0.016)
  }
  for (const x of [-0.342, 0, 0.342]) {
    for (const s of sign) {
      const z = s * (d / 2 - 0.048)
      block(base, m.ebony, x, 0.563, z, 0.089, 0.88, 0.08)
      rect(base, print, x, 0.568, z + 0.042, 0.085, 0.845, u + 0.041, 0.55, u + 0.092, 0.875)
      for (const a of sign) block(base, m.gilt, x + a * 0.035, 0.585, z + 0.043, 0.007, 0.888, 0.011)
      turn(
        base,
        m.brass,
        [
          [0.028, 0],
          [0.047, 0.04],
          [0.03, 0.056],
          [0.046, 0.118],
          [0.034, 0.18],
        ],
        x,
        0,
        z,
        12,
      )
      rosette(base, m.gilt, x, 0.969, z + 0.042, 0.039)
    }
  }
  for (const s of sign) {
    rect(
      base,
      print,
      s * 0.169,
      0.546,
      -d / 2 + 0.046,
      0.218,
      0.633,
      u + 0.109,
      v + 0.486 * (b - v),
      u + 0.228,
      v + 0.807 * (b - v),
    )
  }
  rect(base, print, 0, 1.013, d / 2 + 0.006, 0.76, 0.135, u, 0.469, r, 0.538)
  block(base, m.ebony, 0, 1.012, 0, 0.753, 0.134, d - 0.029)
  rosette(base, m.gilt, 0, 0.975, d / 2 + 0.017, 0.05)
}
function consoleTable(g, m, p) {
  block(g, m.griotte, 0, 0.417, 0, 1.57, 0.066, 0.625)
  block(g, m.gilt, 0, 0.376, 0, 1.53, 0.021, 0.597)
  rect(g, p, 0, 0.326, 0.316, 1.461, 0.121, 0.11, 0.488, 0.898, 0.54)
  for (const s of sign) {
    curve(
      g,
      m.gilt,
      [
        [0.094 * s, -0.438, 0.158],
        [0.155 * s, -0.34, 0.104],
        [0.139 * s, -0.214, 0.069],
        [0.23 * s, 0.019, 0.156],
        [0.593 * s, 0.103, 0.223],
        [0.695 * s, 0.228, 0.19],
        [0.577 * s, 0.26, 0.246],
        [0.584 * s, 0.169, 0.255],
      ],
      0.046,
    )
    curve(
      g,
      m.brass,
      [
        [0.084 * s, -0.412, 0.189],
        [0.163 * s, -0.241, 0.14],
        [0.249 * s, 0.014, 0.202],
        [0.59 * s, 0.079, 0.251],
        [0.714 * s, 0.222, 0.222],
      ],
      0.014,
    )
    rosette(g, m.gilt, 0.599 * s, 0.206, 0.26, 0.074)
    bead(g, m.brass, 0.111 * s, -0.413, 0.154, 0.08, 0.035, 0.082)
  }
  bead(g, m.brass, 0, -0.217, 0.082, 0.169, 0.096, 0.076)
  rosette(g, m.gilt, 0, -0.19, 0.176, 0.126)
  rosette(g, m.gilt, 0, 0.235, 0.312, 0.096)
}
function clock(g, m, p, tall) {
  if (tall) {
    relief(
      g,
      p,
      m.ebony,
      0.725,
      2.655,
      0.192,
      [0.271, 0.019, 0.742, 0.983],
      [
        [0, 0.49],
        [0.078, 0.42],
        [0.138, 0.29],
        [0.324, 0.292],
        [0.395, 0.42],
        [0.449, 0.367],
        [0.51, 0.235],
        [0.61, 0.2],
        [0.68, 0.271],
        [0.705, 0.333],
        [0.734, 0.21],
        [0.761, 0.165],
        [0.813, 0.279],
        [0.868, 0.296],
        [0.903, 0.218],
        [0.931, 0.128],
        [0.972, 0.141],
        [1, 0.013],
      ],
    )
    rim(g, m.gilt, 0, 0.858, 0.209, 0.182, 0.011)
    block(g, m.ebony, 0, -1.263, 0, 0.695, 0.116, 0.37)
    for (const a of sign) bead(g, m.gilt, 0.294 * a, -1.253, 0.164, 0.049, 0.056, 0.038)
  } else {
    relief(
      g,
      p,
      m.gilt,
      0.465,
      1.17,
      0.101,
      [0.17, 0.01, 0.884, 0.984],
      [
        [0, 0.008],
        [0.115, 0.191],
        [0.216, 0.49],
        [0.392, 0.446],
        [0.45, 0.38],
        [0.657, 0.36],
        [0.706, 0.403],
        [0.717, 0.324],
        [0.793, 0.25],
        [0.825, 0.112],
        [0.883, 0.088],
        [0.977, 0.055],
        [1, 0.008],
      ],
    )
    rim(g, m.gilt, 0, 0.206, 0.124, 0.138, 0.008)
    for (const a of sign) rim(g, m.gilt, a * 0.14, -0.212, 0.124, 0.047)
  }
}

function putto(g, m, k, sgn = 1) {
  const a = group(g, 0, 0, 0)
  a.scale.setScalar(k)
  bead(a, m.gilt, 0, 0.061, 0, 0.026, 0.033, 0.028)
  bead(a, m.brass, 0, 0.079, -0.006, 0.028, 0.02, 0.029)
  bead(a, m.gilt, 0, -0.003, 0, 0.034, 0.051, 0.024)
  for (const s of sign) {
    curve(
      a,
      m.gilt,
      [
        [0.014 * s, -0.035, 0],
        [0.024 * s, -0.082, 0.012],
        [0.012 * s, -0.129, 0],
        [0.018 * s, -0.135, 0.014],
      ],
      0.012,
      7,
    )
    curve(
      a,
      m.gilt,
      [
        [0.018 * s, 0.019, 0],
        [0.048 * s, 0.032 * s * sgn, 0.004],
        [0.076 * s, 0.066 * s * sgn + 0.009, 0.009],
      ],
      0.01,
      7,
    )
  }
}
function lights(g, m, child, side) {
  const a = child ? 0.123 : 0.226
  if (child) putto(g, m, 1.45, side)
  else {
    curve(
      g,
      m.brass,
      [
        [0, -0.282, -0.082],
        [0, 0.26, -0.079],
        [0.036 * side, 0.299, -0.079],
      ],
      0.018,
    )
    for (let i = -4; i <= 4; i++)
      bead(g, m.gilt, 0.012 * (i % 2), i * 0.059, -0.058, 0.019, 0.053, 0.018).rotation.z =
        i % 2 ? 0.46 : -0.53
    rosette(g, m.gilt, 0, -0.027, -0.045, 0.056)
  }
  for (const s of sign) {
    const y = child ? 0.121 * s * side : 0.084
    curve(
      g,
      m.gilt,
      [
        [0, 0, -0.081],
        [s * a * 0.39, 0.024, -0.041],
        [s * a * 0.76, y - 0.084, 0.036],
        [s * a, y - 0.057, 0.071],
        [s * a, y, 0.071],
      ],
      0.014,
    )
    candle(g, m, s * a, y, 0.071, child ? 0.763 : 1)
    bead(g, m.brass, s * a * 0.906, y - 0.062, 0.071, 0.025)
  }
}
function chandelier(g, m) {
  turn(
    g,
    m.blue,
    [
      [0.02, 0.321],
      [0.034, 0.435],
      [0.028, 2.079],
    ],
    0,
    0,
    0,
    12,
  )
  turn(
    g,
    m.gilt,
    [
      [0, -0.406],
      [0.042, -0.352],
      [0.033, -0.304],
      [0.096, -0.284],
      [0.087, -0.2],
      [0.066, -0.178],
      [0.106, -0.142],
      [0.072, -0.114],
      [0.029, 0.167],
      [0.055, 0.183],
      [0.016, 0.205],
    ],
    0,
    0,
    0,
  )
  bead(g, m.gilt, 0, 0.022, 0, 0.136, 0.148, 0.136)
  putto(group(g, 0, 0.288, 0), m, 1.1)
  for (const s of sign) {
    bead(g, m.gilt, -0.058, 0.328, 0.026 * s, 0.03, 0.071, 0.012).rotation.z = 0.57
    curve(
      g,
      m.gilt,
      [
        [-0.035, 0.301, 0.027 * s],
        [-0.083, 0.344, 0.043 * s],
        [-0.099, 0.394, 0.052 * s],
      ],
      0.008,
    )
  }
  curve(
    g,
    m.gilt,
    [
      [0, 0.349, 0.03],
      [0.066, 0.354, 0.057],
      [0.151, 0.389, 0.061],
    ],
    0.009,
    7,
  )
  for (let i = 0; i < 8; i++) {
    const a = group(g, 0, 0, 0, (i * pi) / 4)
    curve(
      a,
      m.gilt,
      [
        [0, -0.184, 0.049],
        [0, -0.141, 0.158],
        [0, -0.211, 0.251],
        [0, -0.238, 0.324],
        [0, -0.21, 0.365],
        [0, -0.132, 0.376],
      ],
      0.019,
    )
    curve(
      a,
      m.brass,
      [
        [0, -0.18, 0.052],
        [0, -0.223, 0.151],
        [0, -0.272, 0.187],
        [0, -0.204, 0.222],
        [0, -0.162, 0.171],
      ],
      0.011,
    )
    rosette(a, m.gilt, 0, -0.255, 0.096, 0.041)
    candle(a, m, 0, -0.103, 0.375, 1.052)
    bead(a, m.blue, 0, 0.488, 0.029, 0.019, 0.067, 0.031).rotation.x = 0.316
  }
}
function vase(g, m, p, left) {
  const a = turn(
    g,
    p,
    [
      [0.075, -0.13],
      [0.101, -0.107],
      [0.121, -0.031],
      [0.118, 0.044],
      [0.107, 0.068],
      [0.103, 0.092],
      [0.065, 0.112],
      [0.026, 0.119],
    ],
    0,
    0,
    0,
    32,
  )
  // Each inventory plate depicts both jars. Reflect each half around
  // the reverse join rather than splitting the pair at a visible seam.
  const uv = a.geometry.attributes.uv
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      (left ? 0.075 : 0.55) + 0.371 * (1 - Math.abs(((uv.getX(i) * 2 + 0.5) % 2) - 1)),
      0.206 + 0.476 * uv.getY(i),
    )
  turn(
    g,
    m.gilt,
    [
      [0.093, -0.15],
      [0.097, -0.135],
      [0.071, -0.119],
      [0.093, -0.115],
    ],
    0,
    0,
    0,
  )
  turn(
    g,
    m.gilt,
    [
      [0.121, 0.042],
      [0.124, 0.05],
      [0.124, 0.063],
      [0.119, 0.07],
    ],
    0,
    0,
    0,
  )
  bead(g, m.brass, 0, 0.126, 0, 0.025, 0.022, 0.025)
  for (const s of sign) rosette(g, m.gilt, s * 0.117, 0.006, 0, 0.024)
}
function pluto(g, m, p) {
  // The silhouette of the bronze and the raised hand follow OA 12241.
  block(g, m.bronze, 0, -0.266, 0, 0.21, 0.032, 0.209)
  relief(
    g,
    p,
    m.bronze,
    0.25,
    0.554,
    0.047,
    [0.255, 0.078, 0.76, 0.94],
    [
      [0, 0.36],
      [0.11, 0.395],
      [0.201, 0.342],
      [0.32, 0.23, 0.046, -0.025],
      [0.451, 0.245, 0.06, -0.074],
      [0.521, 0.29, 0.067, -0.13],
      [0.622, 0.321, 0.059, -0.063],
      [0.729, 0.332],
      [0.795, 0.244, 0.038, 0.055],
      [0.84, 0.071, 0.035, -0.086],
      [0.889, 0.1, 0.03, -0.056],
      [0.934, 0.072, 0.025, -0.072],
      [0.917, 0.038, 0.022, -0.063],
    ],
  )
  const dark = m.bronze
  bead(g, dark, 0.054, 0.097, 0.006, 0.043, 0.045, 0.044)
  bead(g, dark, 0.014, -0.018, -0.013, 0.067, 0.096, 0.071)
  bead(g, dark, -0.094, -0.067, 0.043, 0.022, 0.028, 0.024)
  curve(
    g,
    dark,
    [
      [-0.072, -0.229, 0.05],
      [-0.098, -0.17, 0.031],
      [-0.09, -0.095, 0.035],
    ],
    0.016,
  )
  curve(
    g,
    dark,
    [
      [-0.049, 0.129, 0.039],
      [-0.014, 0.18, 0.05],
      [0.069, 0.209, 0.026],
      [0.11, 0.252, 0.013],
      [0.104, 0.286, 0.011],
    ],
    0.011,
  )
  curve(
    g,
    dark,
    [
      [0.065, 0.064, 0.006],
      [-0.013, 0.055, 0.066],
      [-0.048, 0.084, 0.077],
    ],
    0.017,
  )
}
function hearth(g, m, screen, p) {
  if (!screen) {
    for (const x of [0, 1.008]) {
      block(g, m.brass, x, 0.092, -0.125, 0.037, 0.046, 0.47)
      block(g, m.gilt, x, 0.115, 0, 0.138, 0.068, 0.17)
      for (const a of sign) bead(g, m.gilt, x + a * 0.046, 0.068, 0.051, 0.023, 0.037, 0.036)
      putto(group(g, x, 0.262, 0.024), m, 1.095)
    }
    return
  }
  rect(g, p, 0, 0.045, 0, 0.755, 0.924, 0.227, 0.215, 0.674, 0.743)
  block(g, m.blue, 0, 0.05, -0.017, 0.734, 0.914, 0.03)
  for (const s of sign) {
    block(g, m.gilt, s * 0.364, 0, 0, 0.04, 1.033, 0.059)
    curve(
      g,
      m.gilt,
      [
        [0.367 * s, -0.58, -0.18],
        [0.367 * s, -0.485, -0.11],
        [0.367 * s, -0.483, 0.101],
        [0.367 * s, -0.58, 0.18],
      ],
      0.022,
    )
    curve(
      g,
      m.gilt,
      [
        [0.375 * s, 0.41, 0],
        [0.27 * s, 0.517, 0],
        [0.114 * s, 0.533, 0],
        [0, 0.576, 0],
      ],
      0.022,
    )
  }
  rosette(g, m.gilt, 0, 0.568, 0, 0.035)
}
function seat(g, m, p, red) {
  const w = red ? 0.64 : 0.715,
    d = red ? 0.53 : 0.617,
    f = red ? m.chintz : m.brocade
  block(g, f, 0, 0.449, 0, w - 0.053, 0.133, d - 0.035)
  block(g, m.gilt, 0, 0.368, 0, w - 0.062, 0.046, d - 0.052)
  const back = group(g, 0, 0.756, -d / 2 + 0.035)
  back.rotation.x = -0.106
  block(back, f, 0, 0, 0, w - 0.153, 0.559, 0.059)
  mapped(
    back,
    p,
    0,
    0,
    0.034,
    w - 0.15,
    0.541,
    red ? [10, 29, 81, 31, 98, 109, 34, 117] : [24, 51, 102, 51, 113, 139, 37, 147],
    202,
    260,
  )
  bead(back, f, 0, 0.273, 0, (w - 0.16) / 2, 0.047, 0.033)
  for (const s of sign) {
    bead(back, m.gilt, s * (w / 2 - 0.072), 0, 0, 0.015, 0.283, 0.036)
    curve(
      g,
      m.gilt,
      [
        [s * (w / 2 - 0.087), 0.617, -0.21],
        [s * (w / 2 - 0.049), 0.688, 0.08],
        [s * (w / 2 - 0.029), 0.664, 0.205],
        [s * (w / 2 - 0.06), 0.604, 0.175],
        [s * (w / 2 - 0.047), 0.51, 0.182],
      ],
      0.021,
    )
    bead(g, f, s * (w / 2 - 0.043), 0.683, -0.041, 0.031, 0.026, 0.163).rotation.x = -0.138
    curve(
      g,
      m.brass,
      [
        [s * (w / 2 - 0.088), 0.117, -d * 0.4],
        [0, 0.139, 0],
        [-s * (w / 2 - 0.087), 0.118, d * 0.4],
      ],
      0.018,
    )
    for (const a of sign) {
      const x = s * (w / 2 - 0.072),
        z = a * (d / 2 - 0.06)
      curve(
        g,
        m.gilt,
        [
          [x, 0.012, z],
          [x * 0.934, 0.067, z * 0.937],
          [x, 0.227, z],
          [x * 1.066, 0.31, z * 1.056],
          [x, 0.385, z],
        ],
        0.026,
      )
      rosette(g, m.brass, x, 0.336, z, 0.039)
    }
  }
  rosette(g, m.gilt, 0, 0.14, 0, 0.065)
}
function desk(g, m, p, elector) {
  const w = elector ? 1.6 : 1.535,
    d = elector ? 0.8 : 1.04
  block(g, m.ebony, 0, 0.711, 0, w, 0.079, d)
  block(g, m.gilt, 0, 0.751, 0, w + 0.003, 0.02, d + 0.007)
  block(g, elector ? m.ebony : m.leather, 0, 0.762, 0, w - 0.05, 0.01, d - 0.051)
  const border = group(g, 0, 0.769, 0)
  border.rotation.x = -pi / 2
  frame(border, m.brass, 0, 0, 0, w - 0.121, d - 0.129, 0.005, 0.001)
  for (const s of sign) {
    const z = (d / 2 - 0.065) * s
    block(g, m.ebony, 0, 0.63, z, w - 0.114, 0.119, 0.051)
    curve(
      g,
      m.gilt,
      [
        [-0.665, 0.575, z],
        [-0.517, 0.611, z],
        [0, 0.552, z],
        [0.51, 0.615, z],
        [0.662, 0.576, z],
      ],
      0.009,
    )
    rosette(g, m.gilt, 0, 0.604, z + 0.046 * s, 0.083)
    for (const a of sign) {
      const x = a * (w / 2 - 0.084)
      const shape = [
        [x, 0.694, z],
        [x * 1.047, 0.585, z * 1.055],
        [x * 0.986, 0.384, z * 0.972],
        [x * 0.95, 0.069, z * 0.944],
        [x, 0.018, z],
      ]
      curve(g, m.ebony, shape, 0.033)
      curve(
        g,
        m.gilt,
        shape.map(([l, y, v]) => [l + 0.015 * a, y, v + 0.027 * s]),
        0.009,
      )
      rosette(g, m.gilt, x, 0.65, z * 1.1, 0.066)
      bead(g, m.gilt, x, 0.03, z, 0.045, 0.032, 0.039)
    }
  }
  if (!elector) return
  block(g, m.ebony, 0, 0.97, -0.158, 1.419, 0.405, 0.355)
  rect(g, p, 0, 0.974, 0.025, 1.424, 0.395, 0.146, 0.419, 0.879, 0.551)
  for (const a of sign) {
    for (let i = 0; i < 3; i++)
      frame(g, m.brass, 0.435 * a, 0.843 + i * 0.126, 0.03, 0.4, 0.113, 0.007, 0.018)
    block(g, m.gilt, a * 0.243, 0.981, 0.031, 0.018, 0.425, 0.037)
    curve(
      g,
      m.brass,
      [
        [a * 0.703, 0.099, 0.311],
        [a * 0.673, 0.103, -0.26],
        [0, 0.093, -0.318],
      ],
      0.029,
    )
  }
  const clock = group(g, 0, 1.589, -0.15)
  relief(
    clock,
    m.finial,
    m.brass,
    0.49,
    0.858,
    0.129,
    [0.392, 0.114, 0.626, 0.426],
    [
      [0, 0.49],
      [0.171, 0.396],
      [0.336, 0.36],
      [0.47, 0.431],
      [0.592, 0.366],
      [0.64, 0.231],
      [0.732, 0.135],
      [0.822, 0.17],
      [0.88, 0.068],
      [0.994, 0.032],
    ],
  )
  rim(clock, m.gilt, 0, -0.055, 0.145, 0.138)
}
function writingBox(g, m, p) {
  block(g, m.brass, 0, 0, 0, 0.45, 0.086, 0.33)
  mapped(g, p, 0, 0, 0.166, 0.446, 0.085, [61, 71, 180, 57, 180, 75, 61, 91], 202, 113)
  const lid = group(g, 0, 0.045, 0)
  lid.rotation.x = -pi / 2
  mapped(lid, p, 0, 0, 0.001, 0.442, 0.325, [24, 45, 142, 39, 178, 52, 62, 63], 202, 113)
  frame(lid, m.gilt, 0, 0, 0.004, 0.433, 0.314, 0.005, 0.005)
}
function smallTable(g, m, p, texture) {
  block(g, m.ebony, 0, 0.701, 0, 0.801, 0.076, 0.541)
  block(g, m.gilt, 0, 0.733, 0, 0.815, 0.018, 0.556)
  const lid = group(g, 0, 0.744, 0)
  lid.rotation.x = -pi / 2
  mapped(
    lid,
    mat({ map: texture('/rooms/bureau606.jpg', 1200) }),
    0,
    0,
    0,
    0.804,
    0.547,
    [298, 447, 389, 430, 484, 449, 381, 476],
    805,
    537,
  )
  for (const a of sign) {
    const z = a * 0.205
    block(g, m.lapis, 0, 0.623, z, 0.696, 0.096, 0.03)
    rect(g, p, 0, 0.614, z + 0.019 * a, 0.69, 0.104, 0.19, 0.166, 0.729, 0.279)
    for (const s of sign) {
      const x = s * 0.306
      turn(
        g,
        m.brass,
        [
          [0.057, 0],
          [0.076, 0.039],
          [0.042, 0.105],
          [0.064, 0.139],
          [0.038, 0.17],
          [0.027, 0.19],
          [0.043, 0.546],
          [0.055, 0.606],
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
          [0.032, 0.165],
          [0.067, 0.19],
          [0.04, 0.216],
          [0.029, 0.226],
          [0.041, 0.544],
          [0.055, 0.559],
        ],
        x,
        0,
        z,
        4,
      )
      curve(
        g,
        m.brass,
        [
          [x, 0.092, z],
          [x * 0.5, 0.116, z * 0.49],
          [0, 0.115, 0],
        ],
        0.035,
      )
    }
    rosette(g, m.gilt, 0, 0.558, z + 0.022, 0.07)
  }
}
export function chagouryObject(scene, w, texture) {
  const root = new T.Group(),
    g = group(root, 0, -w.fh * 0.5, 0),
    id = w.id,
    cache = {}
  const m = new Proxy(cache, { get: (o, k) => (o[k] ??= finish(texture, k)) })
  const p = id === 2115 ? m.patina : printed(texture, id)
  if (id === 2102) bays(root, m, p)
  else if (id === 2103) overmantel(root, m, texture)
  else if (id <= 2105) cabinet(root, m, p, w)
  else if (id === 2106 || id === 2124) clock(root, m, p, id === 2124)
  else if (id === 2107) consoleTable(root, m, p)
  else if (id <= 2111) lights(root, m, id >= 2110, id % 2 ? 1 : -1)
  else if (id === 2112) chandelier(root, m)
  else if (id <= 2114) vase(root, m, p, id === 2113)
  else if (id === 2115) pluto(root, m, p)
  else if (id <= 2117) hearth(id === 2116 ? g : root, m, id === 2117, p)
  else if (id <= 2119 || id === 2122) seat(g, m, p, id === 2122)
  else if (id === 2120 || id === 2125) desk(g, m, p, id === 2125)
  else if (id === 2121) writingBox(root, m, p)
  else if (id === 2123) smallTable(g, m, p, texture)
  else {
    block(root, m.brass, 0, 0, -0.014, w.fw + 0.025, w.fh + 0.025, 0.023)
    panel(root, p, 0, 0, 0.002, w.fw, w.fh)
  }
  batch(root, Object.values(cache))
  root.position.set(w.x, w.y, w.z)
  root.rotation.y = w.angle
  scene.add(root)
  const targets = []
  root.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = id
      targets.push(o)
    }
  })
  return targets
}
