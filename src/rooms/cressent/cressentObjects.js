import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, turn, curve, rosette, crop } from '../rocaille/rocaille.js'
import { mapped, printed } from '../dange/dangeScene.js'
import { relief } from '../chagoury/chagouryObjects.js'
import { finish } from './cressentFinish.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
function shade(g, m, y, w, d) {
  panel(g, m.shadow, 0, y, 0, w, d).rotation.x = -q
}
function immovable(g, m, p, w) {
  if (w.ceiling) {
    const h = group(g, 0, 0, 0, -q)
    mapped(h, p, 0, 0, 0, w.height, w.width, [16, 34, 363, 121, 361, 294, 16, 353], 386, 377).rotation.x = q
  } else if (w.pavement) {
    // Edge binding only. A second full plane immediately under the wool
    // competes for depth on the low-angle view from the east entrance.
    for (const side of sign) {
      block(g, m.cord, 0, -0.006, (side * w.width) / 2, w.length, 0.011, 0.004)
      block(g, m.cord, (side * w.length) / 2, -0.006, 0, 0.004, 0.011, w.width)
    }
    panel(g, p, 0, 0, 0, w.length, w.width).rotation.x = -q
  } else {
    const { length: a, height: b } = w
    block(g, m.book, 0, 0, -0.023, a, b, 0.042)
    mapped(g, p, 0, 0, 0.003, a, b, [6, 4, 368, 8, 363, 208, 10, 213], 370, 215)
    for (let j = -3; j <= 3; j++) block(g, m.black, j * 1.1, b / 2 + 0.185, -0.055, 0.005, 0.426, 0.006)
  }
}
function urn(g, m, p, w) {
  const profile = [
    [0, 0],
    [0.102, 0],
    [0.102, 0.019],
    [0.085, 0.026],
    [0.096, 0.041],
    [0.071, 0.056],
    [0.053, 0.088],
    [0.043, 0.127],
    [0.068, 0.14],
    [0.067, 0.15],
    [0.032, 0.158],
    [0.057, 0.18],
    [0.096, 0.198],
    [0.123, 0.225],
    [0.127, 0.249],
    [0.095, 0.281],
    [0.083, 0.326],
    [0.088, 0.381],
    [0.114, 0.419],
    [0.153, 0.432],
    [0.19, 0.441],
    [0.19, 0.457],
    [0.144, 0.472],
    [0.074, 0.477],
    [0, 0.478],
  ]
  turn(g, m.bronze, profile, 0, -0.239, 0, 40)
  for (const s of sign) {
    curve(
      g,
      m.bronze,
      [
        [s * 0.116, 0.001, 0],
        [s * 0.148, 0.034, 0],
        [s * 0.151, 0.072, 0],
        [s * 0.124, 0.069, 0],
      ],
      0.012,
    )
    rosette(g, m.bronze, s * 0.126, 0.065, 0, 0.026)
  }
  for (let j = 0; j < 20; j++) {
    const h = group(g, 0, 0, 0, (pi * j) / 10)
    bead(h, m.bronze, 0, 0.002, 0.12, 0.012, 0.023, 0.014)
    curve(
      h,
      m.bronze,
      [
        [0, -0.202, 0.086],
        [0, -0.176, 0.065],
        [0, -0.143, 0.054],
      ],
      0.005,
      4,
    )
  }
  // A single forward arc, without mirroring the accession on the opposite side.
  const face = new T.CylinderGeometry(0.11, 0.104, 0.169, 22, 6, true, -1.33, 2.66)
  crop(face, 0.269, 0.157, 0.46, 0.292)
  add(g, face, p, 0, 0.117, 0.006)
  shade(g, m, -0.237, 0.624, 0.51)
}
// Frontal vertices on the original studio plates, expressed on a square grid.
// Preserve oblique perspective in the source by rectifying each drawer bank.
const fronts = {
  2149: [20, 41, 130, 41, 126, 90, 24, 90],
  2150: [26, 36, 128, 36, 124, 95, 28, 95],
  2154: [16, 51, 135, 51, 135, 64, 16, 64],
  2155: [15, 47, 104, 56, 104, 72, 16, 59],
  2157: [17, 17, 126, 17, 126, 79, 16, 79],
  2158: [12, 75, 136, 75, 136, 89, 12, 89],
  2160: [16, 75, 131, 75, 130, 135, 17, 135],
  2161: [292, 509, 429, 509, 426, 536, 294, 536],
}
export function leg(g, m, width, depth, height, clearance, s, t, gold) {
  const x = s * (width / 2 - 0.102),
    z = t * (depth / 2 - 0.079),
    y = -height / 2
  const path = [
    [x + s * 0.031, y + 0.016, z + t * 0.038],
    [x + s * 0.012, y + clearance * 0.213, z + t * 0.02],
    [x + s * 0.025, y + clearance * 0.626, z + t * 0.028],
    [x + s * 0.051, y + clearance * 0.968, z + t * 0.028],
    [x + s * 0.033, y + clearance + 0.079, z + t * 0.024],
  ]
  curve(g, gold ? m.gilt : m.book, path, 0.031)
  curve(
    g,
    m.gilt,
    path.map(([a, b, c]) => [a + 0.017 * s, b, c + t * 0.023]),
    0.007,
  )
  curve(g, m.gilt, path.slice(0, 2), 0.027, 6)
  bead(g, m.gilt, x + s * 0.039, y + 0.018, z + t * 0.046, 0.042, 0.017, 0.039)
  bead(g, gold ? m.gilt : m.book, x + s * 0.051, y + clearance + 0.035, z + t * 0.03, 0.061, 0.117, 0.057)
  rosette(g, m.gilt, x + s * 0.053, y + clearance + 0.023, z + t * 0.081, 0.043)
  panel(g, m.shadow, x + s * 0.021, y + 0.003, z, 0.285, 0.21).rotation.x = -q
}
function cabinet(g, m, p, w, texture) {
  const id = w.id,
    desk = [2154, 2155, 2158].includes(id),
    table = id === 2161,
    base = id === 2160
  const { width: a, height: b, depth: d } = w
  const h = desk ? 0.196 : table ? 0.153 : base ? 0.693 : id === 2157 ? 0.484 : 0.557
  const top = b / 2 - 0.052,
    y = top - h / 2,
    legH = b - 0.052 - h
  const body = table ? m.gilt : m.book
  block(g, body, 0, y, 0, a - 0.078, h, d - 0.098)
  for (const s of sign) {
    const side = group(g, s * (a / 2 - 0.037), y, 0, q * s)
    frame(side, m.gilt, 0, 0, 0.003, d - 0.192, h - 0.092, 0.013, 0.016)
    block(side, m.book, 0, 0, 0.004, d - 0.203, h - 0.096, 0.01)
    if (!base) rosette(side, m.gilt, 0, 0, 0.014, Math.min(0.067, h * 0.221))
    for (const t of sign) {
      if (!base) leg(g, m, a, d, b, legH, s, t, table)
      else block(g, m.book, s * (a / 2 - 0.078), -b / 2 + legH / 2, t * (d / 2 - 0.081), 0.092, legH, 0.085)
    }
  }
  const d0 = d / 2 - 0.038
  for (const s of sign) block(g, m.gilt, 0, y + (s * h) / 2, 0, a - 0.066, 0.012, d - 0.066)
  const front = table ? mat({ map: texture('/rooms/wall604.jpg', 1500), side: T.DoubleSide }) : p
  const surface = mapped(g, front, 0, y, d0, a - 0.071, h, fronts[id], table ? 705 : 150, table ? 709 : 150)
  if (!desk && !base && !table) {
    const pos = surface.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / a
      pos.setZ(i, 0.023 + 0.022 * Math.cos(3 * pi * x))
    }
  }
  if (desk) {
    block(g, m.book, 0, y - h * 0.27, -d0, a - 0.074, h * 0.46, 0.029)
    for (const s of sign) {
      const move = s * a * 0.313
      block(g, m.book, move, top - h - 0.027, 0, 0.216 * a, 0.071, d - 0.099)
      curve(
        g,
        m.gilt,
        [
          [move - a * 0.123, top - h - 0.008, d0],
          [move, top - h - 0.073, d0 + 0.018],
          [move + a * 0.12, top - h - 0.008, d0],
        ],
        0.009,
      )
      frame(g, m.gilt, move, y, -d0, 0.23 * a, h * 0.73, 0.012, 0.02)
    }
  } else if (!base) {
    const r = table ? 0.14 : 0.198
    curve(
      g,
      m.gilt,
      [
        [-a * 0.447, top - h + 0.009, d0],
        [-a * 0.239, top - h - 0.006, d0 + 0.013],
        [0, top - h - r * 0.54, d0 + 0.046],
        [a * 0.239, top - h - 0.006, d0 + 0.013],
        [a * 0.447, top - h + 0.009, d0],
      ],
      0.011,
    )
    bead(g, body, 0, top - h, d0 - 0.014, a * 0.244, r * 0.524, 0.053)
    rosette(g, m.gilt, 0, top - h - 0.019, d0 + 0.046, r * 0.31)
  }
  if (!base && !table) {
    for (const s of sign)
      for (const row of desk ? [0] : [-1, 1]) {
        const x = s * a * (desk ? 0.309 : 0.224),
          z = d0 + (desk ? 0.014 : 0.041),
          v = y + h * 0.239 * row
        curve(
          g,
          m.gilt,
          [
            [x - 0.066, v, z],
            [x - 0.053, v - 0.029, z + 0.018],
            [x, v - 0.039, z + 0.033],
            [x + 0.053, v - 0.029, z + 0.018],
            [x + 0.066, v, z],
          ],
          0.008,
          9,
        )
        for (const j of sign) bead(g, m.gilt, x + 0.065 * j, v, z, 0.013)
      }
  }
  block(g, m.gilt, 0, top + 0.006, 0, a - 0.026, 0.011, d - 0.029)
  block(g, desk ? m.book : base ? m.book : m.slate, 0, top + 0.031, 0, a, 0.042, d)
  if (desk) {
    block(g, m.gilt, 0, b / 2 + 0.001, 0, a - 0.076, 0.002, d - 0.076)
    block(g, m.hide, 0, b / 2 + 0.002, 0, a - 0.086, 0.003, d - 0.086)
  } else if (table) {
    mapped(g, p, 0, b / 2 + 0.001, 0, a, d, [122, 42, 358, 19, 354, 161, 126, 237], 377, 277).rotation.x = -q
  }
  shade(g, m, -b / 2 + 0.002, a * 1.73, d * 1.84)
}

function sculpture(g, m, p, w) {
  const { width: a, height: b } = w
  if (w.id === 2153) {
    // Mask the pale studio background between the legs of the bronze.
    // The image reader always shows the unchanged museum photograph.
    p.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
      if(min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))>.38)discard;`,
      )
    }
    relief(
      g,
      p,
      m.bronze,
      a,
      b,
      0.078,
      [0.201, 0.041, 0.879, 0.962],
      [
        [0, 0.303, 0.046, -0.063],
        [0.046, 0.401, 0.056, -0.06],
        [0.092, 0.356, 0.043, -0.039],
        [0.161, 0.346, 0.045, -0.062],
        [0.249, 0.39, 0.047, 0.051],
        [0.298, 0.328, 0.047, 0.048],
        [0.374, 0.206, 0.045, -0.183],
        [0.492, 0.202, 0.041, -0.201],
        [0.582, 0.18, 0.055, -0.218],
        [0.698, 0.302, 0.053, -0.194],
        [0.752, 0.309, 0.045, -0.144],
        [0.811, 0.23, 0.028, -0.157],
        [0.879, 0.085, 0.028, -0.17],
        [0.962, 0.046, 0.021, -0.125],
        [1, 0.048, 0.014, -0.062],
      ],
    )
    bead(g, m.bronze, -0.029, -0.344, 0, 0.214, 0.032, 0.139)
    curve(
      g,
      m.bronze,
      [
        [-0.242, 0.293, 0.057],
        [-0.153, 0.313, 0.061],
        [0, 0.356, 0.061],
      ],
      0.014,
    )
    shade(g, m, -b / 2 + 0.002, 0.671, 0.398)
  } else if (w.id === 2156) {
    // OA 10537. The narrow neck, the circular face and the open scrolls
    // below the dial are separate from the pendant below them.
    const draw = (points) => trace(g, p, m.gilt, [319, 425, 94, 38, 218, 402], a, b, 0.056, 0.01, points)
    draw([
      [244, 147, 166],
      [235, 126, 185],
      [211, 120, 190],
      [203, 124, 187],
      [189, 109, 201],
      [171, 102, 209],
      [151, 108, 203],
      [141, 122, 190],
      [136, 138, 172],
      [112, 127, 181],
      [96, 132, 177],
      [88, 140, 169],
      [69, 150, 172],
      [53, 149, 168],
      [40, 153, 165],
    ])
    draw([
      [400, 157, 160],
      [382, 149, 168],
      [367, 143, 179],
      [352, 134, 183],
      [333, 121, 195],
      [319, 115, 191],
      [295, 98, 212],
      [285, 103, 209],
      [278, 118, 194],
      [272, 145, 168],
    ])
    add(g, new T.TorusGeometry(0.117, 0.01, 9, 36), m.gilt, 0, 0.169, 0.07)
    for (const s of sign) {
      curve(
        g,
        m.gilt,
        [
          [s * 0.126, -0.184, 0.036],
          [s * 0.151, -0.151, 0.042],
          [s * 0.143, -0.085, 0.061],
          [s * 0.103, -0.047, 0.058],
          [s * 0.127, 0.059, 0.04],
        ],
        0.022,
      )
      curve(
        g,
        m.gilt,
        [
          [s * 0.145, -0.159, 0.059],
          [s * 0.167, -0.13, 0.066],
          [s * 0.159, -0.092, 0.07],
          [s * 0.129, -0.061, 0.07],
          [s * 0.118, -0.097, 0.07],
        ],
        0.008,
      )
      rosette(g, m.gilt, s * 0.112, -0.023, 0.057, 0.037)
    }
    rosette(g, m.gilt, 0, -0.073, 0.063, 0.033)
  } else {
    // OA 5522: deep paper slots, then much thinner gilt figures around
    // the round reserve. Use independent silhouettes for the three mounts.
    const paper = [495, 425, 33, 45, 452, 353]
    trace(g, p, m.book, paper, a, b, 0.139, 0.004, [
      [352, 46, 435],
      [346, 41, 443],
      [332, 37, 448],
      [307, 39, 445],
      [287, 55, 428],
      [274, 79, 401],
      [267, 104, 379],
      [242, 171, 309],
    ])
    const mounts = group(g, 0, 0, 0.036)
    const sculpt = (points) => trace(mounts, p, m.gilt, paper, a, b, 0.031, 0.009, points)
    sculpt([
      [243, 180, 302],
      [225, 177, 308],
      [203, 179, 305],
      [181, 192, 293],
      [166, 208, 277],
      [158, 228, 259],
    ])
    sculpt([
      [159, 188, 267],
      [147, 184, 264],
      [131, 194, 249],
      [120, 215, 249],
      [96, 224, 249],
      [82, 232, 248],
      [72, 239, 269],
      [65, 234, 255],
      [50, 235, 249],
    ])
    sculpt([
      [262, 102, 165],
      [247, 111, 169],
      [231, 143, 164],
      [208, 149, 161],
      [195, 152, 160],
    ])
    sculpt([
      [262, 323, 382],
      [243, 316, 369],
      [224, 340, 365],
      [215, 336, 350],
      [193, 333, 341],
    ])
    for (const side of sign) {
      const s = side * 0.29
      bead(g, m.gilt, s, -0.117, 0.041, 0.067, 0.027, 0.039)
      curve(
        g,
        m.gilt,
        [
          [s, -0.115, 0.061],
          [s - 0.067 * side, -0.086, 0.061],
          [s - 0.057 * side, -0.017, 0.044],
        ],
        0.017,
      )
    }
    add(g, new T.TorusGeometry(0.156, 0.011, 8, 40), m.book, 0, -0.036, 0.056)
    curve(
      g,
      m.gilt,
      [
        [-0.173, 0.033, 0.06],
        [-0.126, 0.112, 0.056],
        [-0.117, 0.198, 0.06],
        [-0.068, 0.251, 0.056],
      ],
      0.011,
    )
    curve(
      g,
      m.gilt,
      [
        [0.018, 0.22, 0.06],
        [0.073, 0.275, 0.056],
        [0.082, 0.313, 0.054],
        [0.065, 0.369, 0.05],
      ],
      0.006,
    )
    block(g, m.book, 0, -0.365, 0, 1.016, 0.02, 0.3)
    for (const y of [-0.363, -0.19]) block(g, m.gilt, 0, y, 0.145, 1.008, 0.01, 0.017)
  }
}
// Horizontal sections in pixels of the museum plate. The offsets allow
// the side figures to share one image without stretching the central motif.
export function trace(g, p, side, [iw, ih, l, t, r, b], w, h, z, bulge, points) {
  const profile = points.map(([y, u, v]) => [
    (b - y) / (b - t),
    (v - u) / (2 * (r - l)),
    bulge,
    ((v + u) / 2 - l) / (r - l) - 0.5,
  ])
  relief(g, p, side, w, h, z, [l / iw, t / ih, r / iw, b / ih], profile)
}
export function cressentObject(scene, w, texture) {
  const root = new T.Group(),
    cache = {},
    m = new Proxy(cache, { get: (o, k) => (o[k] ??= finish(texture, k)) })
  const p = printed(texture, w.id)
  if (w.id <= 2148) immovable(root, m, p, w)
  else if (w.id === 2151 || w.id === 2152) urn(root, m, p, w)
  else if (fronts[w.id]) cabinet(root, m, p, w, texture)
  else sculpture(root, m, p, w)
  batch(root, Object.values(cache))
  root.position.set(w.x, w.y, w.z)
  root.rotation.y = w.angle
  scene.add(root)
  const targets = []
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      targets.push(o)
    }
  })
  return targets
}
