import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, rosette, turn, curve } from '../rocaille/rocaille.js'
import { mapped, printed } from '../dange/dangeScene.js'
import { leg, trace } from '../cressent/cressentObjects.js'
import { weft } from '../bavaria/bavariaObjects.js'
import { finishes602, octagon } from './louisScene.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
// Four corners measured on the corresponding 296 by 208 contact prints.
const face = (g, p, y, z, width, height, uv, x = 0) => mapped(g, p, x, y, z, width, height, uv, 296, 208)
function contact(g, m, x, z, width, depth) {
  panel(g, m.shadow, x, 0.002, z, width, depth).rotation.x = -q
}
function plafond(g, p, w) {
  const vertices = octagon(w.fw / 2).map(([x, y]) => new T.Vector2(x, y))
  const geo = new T.ShapeGeometry(new T.Shape(vertices)),
    { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, 0.5 + (0.919 * position.getX(i)) / w.fw, 0.5 + (0.921 * position.getY(i)) / w.fh)
  add(g, geo, p).rotation.x = q
}
function portrait(g, m, p, w) {
  const a = w.width,
    b = w.height
  panel(g, p, 0, 0, 0, a, b)
  block(g, m.book, 0, 0, -0.06, w.fw, w.fh, 0.09)
  for (const [d, z, t, k, moulding] of [
    [0.0, 0.009, 0.035, 0.043, m.gilt],
    [0.035, 0.016, 0.019, 0.075, m.bronze],
    [0.054, 0.03, 0.116, 0.094, m.gilt],
    [0.17, 0.074, 0.023, 0.075, m.book],
    [0.193, 0.078, 0.046, 0.099, m.gilt],
    [0.239, 0.059, 0.016, 0.077, m.gilt],
  ])
    frame(g, moulding, 0, 0, z, a + 2 * d, b + 2.45 * d, t, k)
  for (const s of sign) {
    for (const t of sign) {
      const x = s * 1.089,
        y = t * 1.523
      rosette(g, m.gilt, x, y, 0.127, 0.119)
      for (const j of [0, 1, 2, 3]) {
        bead(g, m.gilt, x - s * (0.112 + j * 0.049), y + t * 0.024, 0.098, 0.054, 0.026, 0.046).rotation.z =
          s * t * (j % 2 ? 0.57 : -0.57)
        bead(g, m.gilt, x + s * 0.023, y - t * (0.122 + j * 0.047), 0.101, 0.031, 0.056, 0.043).rotation.z =
          s * t * (j % 2 ? 0.44 : -0.44)
      }
    }
    for (let i = -23; i <= 23; i++) bead(g, m.gilt, s * 1.037, 0.061 * i, 0.085, 0.014, 0.021, 0.014)
    for (let i = -14; i <= 14; i++) bead(g, m.gilt, 0.061 * i, s * 1.468, 0.085, 0.023, 0.014, 0.014)
    curve(
      g,
      m.gilt,
      [
        [0, 1.51, 0.17],
        [s * 0.18, 1.56, 0.177],
        [s * 0.33, 1.72, 0.16],
        [s * 0.29, 1.82, 0.141],
        [s * 0.228, 1.79, 0.154],
      ],
      0.043,
    )
    curve(
      g,
      m.gilt,
      [
        [s * 0.166, 1.817, 0.164],
        [s * 0.205, 1.944, 0.16],
        [s * 0.102, 2.016, 0.149],
        [0, 2.034, 0.145],
      ],
      0.02,
    )
    rosette(g, m.gilt, s * 0.262, 1.76, 0.194, 0.056)
  }
  bead(g, m.gilt, 0, 1.695, 0.16, 0.239, 0.251, 0.08)
  bead(g, m.bronze, 0, 1.688, 0.229, 0.163, 0.179, 0.051)
  for (const [x, y] of [
    [-0.058, 1.736],
    [0.058, 1.736],
    [0, 1.625],
  ])
    rosette(g, m.gilt, x, y, 0.286, 0.042)
  bead(g, m.gilt, 0, 1.887, 0.14, 0.236, 0.053, 0.072)
  turn(
    g,
    m.gilt,
    [
      [0.019, 0],
      [0.04, 0.079],
      [0.015, 0.12],
      [0, 0.164],
    ],
    0,
    1.933,
    0.15,
  )
}
function seating(g, m, p, w) {
  const sofa = w.wall === 'sofa',
    a = w.width,
    b = w.height,
    d = w.depth
  const back = group(g, 0, (b + 0.48) / 2, -d * 0.333)
  back.rotation.x = -0.173
  const profile = sofa
    ? [
        [116, 43, 251],
        [55, 44, 251],
        [42, 52, 245],
        [38, 105, 188],
        [29, 117, 177],
        [24, 128, 164],
      ]
    : [
        [109, 72, 225],
        [40, 74, 223],
        [32, 81, 217],
        [29, 112, 186],
        [25, 134, 163],
      ]
  trace(
    back,
    p,
    m.silk,
    [296, 208, sofa ? 43 : 72, sofa ? 24 : 25, sofa ? 251 : 225, sofa ? 116 : 109],
    a - 0.074,
    b - 0.48,
    0.047,
    0.037,
    profile,
  )
  for (const s of sign) {
    const x = s * (a / 2 - 0.043)
    curve(
      back,
      m.gilt,
      [
        [x, 0.245, 0],
        [x, 0.01, 0.022],
        [x, -0.201, 0.013],
        [x, -0.385, 0.023],
      ],
      0.021,
    )
    const end = group(g, x, 0, 0)
    curve(
      end,
      m.gilt,
      [
        [0, 0.379, 0.244],
        [s * 0.009, 0.558, 0.232],
        [0, 0.681, 0.176],
        [0, 0.641, -0.243],
      ],
      0.024,
    )
    bead(end, m.silk, 0, 0.686, -0.029, 0.045, 0.041, 0.218).rotation.x = 0.097
    rosette(end, m.gilt, 0, 0.663, 0.224, 0.041)
    for (const t of sign) {
      leg(group(g, 0, b / 2, 0), m, a, d - 0.097, b, 0.371, s, t, true)
      if (sofa && s === 1) leg(group(g, -0.09, b / 2, 0), m, 0.288, d - 0.097, b, 0.371, 1, t, true)
    }
    curve(
      g,
      m.gilt,
      [
        [0, 0.323, 0.306],
        [s * a * 0.256, 0.359, 0.301],
        [x, 0.368, 0.297],
      ],
      0.041,
    )
  }
  block(g, m.silk, 0, 0.425, 0.029, a - 0.087, 0.123, d - 0.191)
  const seat = face(
    g,
    p,
    0.49,
    0.033,
    a - 0.085,
    d - 0.2,
    sofa ? [54, 113, 242, 113, 259, 142, 39, 142] : [86, 114, 210, 114, 226, 136, 74, 136],
  )
  seat.rotation.x = -q
  for (const s of sign) {
    block(g, m.gilt, 0, 0.376, 0.033 + (s * (d - 0.175)) / 2, a - 0.062, 0.031, 0.03)
    block(g, m.gilt, s * (a / 2 - 0.044), 0.391, 0.03, 0.027, 0.045, d - 0.162)
  }
  face(
    g,
    p,
    0.431,
    (d - 0.191) / 2 + 0.031,
    a - 0.087,
    0.093,
    sofa ? [40, 130, 254, 130, 254, 143, 40, 143] : [78, 125, 221, 125, 221, 135, 78, 135],
  )
  rosette(g, m.gilt, 0, 0.338, 0.34, 0.061)
}
function feet(g, m, a, d, h) {
  for (const s of sign)
    for (const t of sign) {
      const x = s * (a / 2 - 0.081),
        z = t * (d / 2 - 0.067)
      turn(
        g,
        m.book,
        [
          [0.037, 0],
          [0.055, 0.012],
          [0.041, h * 0.33],
          [0.056, h * 0.62],
          [0.062, h],
        ],
        x,
        0,
        z,
        10,
      )
      turn(
        g,
        m.gilt,
        [
          [0.044, 0.004],
          [0.053, 0.02],
          [0.053, 0.026],
          [0.046, 0.03],
        ],
        x,
        0,
        z,
        10,
      )
      contact(g, m, x, z, 0.37, 0.29)
    }
}
function low(g, m, p, w, texture) {
  const a = w.width,
    b = w.height,
    d = w.depth,
    isDrawer = w.wall === 'drawer',
    pair = w.id === 2179
  const h = 0.098
  feet(g, m, a, d, h)
  block(g, m.book, 0, (b + h) / 2, 0, a - 0.071, b - h, d - 0.042)
  for (const [y, size, t, material] of [
    [b - 0.023, a, 0.046, m.slate],
    [b - 0.066, a - 0.029, 0.03, m.gilt],
    [0.144, a - 0.018, 0.094, m.book],
    [0.123, a - 0.011, 0.012, m.gilt],
  ]) {
    block(g, material, 0, y, 0, size, t, d - (a - size) * 0.45)
  }
  // OA 5465 was photographed open. For its closed state use the matching
  // cabinet's profile, plus the actual reverse and slab from OA 5465.
  const panelMaterial = pair ? printed(texture, 2178) : p
  if (pair) {
    panelMaterial.color.set(0xb19f9d)
    const image = (n) => mat({ map: texture('/views/cl010118010-' + n + '.jpg', 480), side: T.DoubleSide })
    const back = group(g, 0, 0, 0, pi)
    face(back, image(8), 0.596, d / 2 - 0.017, a - 0.069, 0.918, [25, 33, 274, 33, 274, 161, 25, 161])
    const marble = face(g, image(10), b + 0.001, 0, a, d, [10, 36, 284, 36, 275, 187, 20, 187])
    marble.rotation.x = -q
  }
  face(
    g,
    panelMaterial,
    (b + 0.1) / 2,
    d / 2 - 0.003,
    a - 0.06,
    b - 0.177,
    isDrawer ? [85, 41, 236, 38, 236, 152, 87, 170] : [43, 40, 232, 44, 232, 177, 43, 151],
  )
  for (const s of sign) {
    const end = group(g, s * (a / 2 - 0.034), 0, 0, s * q)
    face(
      end,
      panelMaterial,
      (b + 0.119) / 2,
      0.002,
      d - 0.042,
      b - 0.197,
      isDrawer ? [62, 40, 84, 43, 84, 167, 65, 152] : [238, 44, 254, 41, 254, 132, 238, 142],
    )
    frame(end, m.gilt, 0, (b + 0.119) / 2, 0.007, d - 0.074, b - 0.24, 0.007, 0.009)
    for (const x of [a * 0.166, a / 2 - 0.038])
      block(g, m.gilt, x * s, (b + 0.125) / 2, d / 2, 0.009, b - 0.206, 0.012)
    if (isDrawer)
      for (let i = 0; i < 5; i++) rosette(g, m.gilt, s * 0.376, 0.261 + i * 0.144, d / 2 + 0.006, 0.024)
  }
  if (!isDrawer) rosette(g, m.gilt, 0, 0.135, d / 2 + 0.009, 0.052)
}
function wardrobe(g, m, p, w) {
  const a = w.width,
    b = w.height,
    d = w.depth
  block(g, m.book, 0, 0.988, 0, a - 0.051, 1.968, d - 0.041)
  face(g, p, 1.011, d / 2 - 0.002, a - 0.04, 1.91, [60, 43, 240, 43, 240, 194, 60, 194])
  for (const s of sign) {
    const end = group(g, s * (a / 2 - 0.024), 0, 0, q * s)
    frame(end, m.gilt, 0, 1.05, 0, 0.362, 1.47, 0.013, 0.009)
    frame(end, m.gilt, 0, 1.05, 0, 0.272, 1.31, 0.009, 0.009)
    rosette(end, m.gilt, 0, 1.04, 0.014, 0.127)
    block(g, m.gilt, s * 0.621, 1.026, 0.273, 0.012, 1.82, 0.014)
    bead(g, m.gilt, s * 0.464, 1.77, 0.274, 0.088, 0.106, 0.034)
  }
  for (const [h, t, size, material] of [
    [0.059, 0.102, 1, m.book],
    [0.177, 0.018, 0.996, m.gilt],
    [1.946, 0.114, 1, m.book],
    [1.985, 0.022, 1, m.gilt],
    [1.92, 0.026, 0.99, m.gilt],
  ]) {
    block(g, material, 0, h, 0, a * size, t, d)
  }
  const crest = group(g, 0, b - 0.148, 0)
  trace(crest, p, m.book, [296, 208, 82, 14, 216, 30], 1.021, 0.285, 0.252, 0.005, [
    [30, 82, 216],
    [22, 109, 190],
    [14, 115, 184],
  ])
  rosette(g, m.gilt, 0, 1.964, 0.29, 0.117)
}
function stand(g, m, p, w) {
  const a = w.width,
    b = w.height,
    d = w.depth,
    first = w.id === 2190
  const top = first ? 1.117 : 1.101
  const body = first ? 0.937 : a - 0.031,
    h = b - top
  block(g, m.book, 0, b - h / 2, 0, body, h, d - 0.065)
  face(
    g,
    p,
    b - h / 2,
    d / 2 - 0.022,
    body,
    h - 0.024,
    first ? [62, 31, 191, 25, 191, 91, 62, 90] : [65, 23, 231, 23, 231, 89, 65, 89],
  )
  for (const s of sign) {
    const end = group(g, s * (body / 2 + 0.001), 0, 0, s * q)
    if (first) face(end, p, b - h / 2, 0.001, d - 0.071, h - 0.054, [196, 25, 225, 28, 225, 92, 196, 91])
    else
      for (let j = 0; j < 4; j++)
        frame(end, m.gilt, 0, top + 0.113 + j * 0.165, 0.006, d - 0.152, 0.117, 0.009, 0.009)
    block(g, m.gilt, s * body * 0.174, b - h / 2, d / 2 - 0.018, 0.009, h - 0.07, 0.029)
  }
  for (const [y, t, frac, k] of [
    [0.153, 0.046, 0.89, m.book],
    [0.192, 0.029, 0.86, m.gilt],
    [top, 0.043, 1, m.gilt],
    [top - 0.067, 0.096, 0.946, m.book],
    [b - 0.036, 0.041, 0.975, m.gilt],
    [b - 0.009, 0.018, 0.994, m.book],
  ])
    block(g, k, 0, y, 0, frac * a, t, d)
  face(
    g,
    p,
    top - 0.081,
    d / 2 + 0.002,
    a * 0.92,
    0.115,
    first ? [59, 97, 191, 99, 191, 113, 59, 107] : [65, 95, 236, 95, 235, 108, 65, 108],
  )
  block(g, m.book, 0, 0.593, -d / 2 + 0.049, a - 0.177, 0.816, 0.065)
  face(
    g,
    p,
    0.59,
    -d / 2 + 0.084,
    a - 0.19,
    0.798,
    first ? [112, 114, 176, 119, 175, 159, 107, 154] : [93, 119, 203, 119, 203, 162, 93, 162],
  )
  for (const s of sign)
    for (const t of sign) {
      const x = s * (a / 2 - 0.092),
        z = t * (d / 2 - 0.087)
      turn(
        g,
        m.book,
        [
          [0.023, 0],
          [0.055, 0.043],
          [0.032, 0.142],
          [0.03, 0.238],
          [0.065, 0.808],
          [0.074, 0.882],
          [0.061, 1.08],
        ],
        x,
        0,
        z,
        8,
      )
      for (const y of [0.067, 0.215, 0.861, 0.943])
        turn(
          g,
          m.gilt,
          [
            [0.042, 0],
            [0.072, 0.016],
            [0.065, 0.037],
          ],
          x,
          y,
          z,
          10,
        )
      for (const j of sign)
        curve(
          g,
          m.gilt,
          [
            [x + j * 0.023, 0.24, z + 0.022],
            [x + j * 0.041, 0.567, z + 0.033],
            [x + j * 0.054, 0.862, z + 0.046],
          ],
          0.006,
          5,
        )
      rosette(g, m.gilt, x, 0.851, z + 0.052, 0.055)
      contact(g, m, x, z, 0.271, 0.204)
    }
  rosette(g, m.gilt, 0, top - 0.156, d / 2 + 0.016, 0.102)
}
function table(g, m, p, w) {
  const a = w.width,
    d = w.depth,
    b = w.height
  block(g, m.slate, 0, b - 0.029, 0, a, 0.058, d)
  block(g, m.gilt, 0, b - 0.12, 0, a - 0.079, 0.126, d - 0.06)
  p.color.set(0xeec26d)
  for (const s of sign) {
    const end = group(g, 0, 0, 0, s > 0 ? 0 : pi)
    face(end, p, b - 0.12, d / 2 - 0.026, a - 0.077, 0.119, [33, 54, 217, 53, 216, 64, 36, 66])
    rosette(end, m.gilt, 0, b - 0.148, d / 2, 0.058)
    curve(
      g,
      m.gilt,
      [
        [-0.459, 0.146, s * 0.221],
        [0, 0.177, 0],
        [0.459, 0.146, -s * 0.221],
      ],
      0.023,
    )
    for (const t of sign) {
      const x = s * 0.46,
        z = t * 0.231
      turn(
        g,
        m.gilt,
        [
          [0.051, 0],
          [0.043, 0.028],
          [0.061, 0.042],
          [0.045, 0.16],
          [0.026, 0.354],
          [0.061, 0.493],
          [0.052, 0.611],
          [0.078, 0.65],
        ],
        x,
        0,
        z,
        8,
      )
      const post = group(g, x, 0.375, z + t * 0.056, t > 0 ? 0 : pi)
      face(post, p, 0, 0, 0.115, 0.521, [31, 67, 48, 67, 50, 159, 34, 159])
      rosette(g, m.gilt, x, 0.579, z + 0.053, 0.048)
      contact(g, m, x, z, 0.294, 0.275)
    }
  }
  const flower = group(g, 0, 0.18, 0)
  flower.rotation.x = -q
  rosette(flower, m.gilt, 0, 0, 0, 0.081)
  contact(g, m, 0, 0, a * 1.45, d * 1.64)
}
function box(g, m, p, w) {
  const a = w.width,
    b = w.height,
    d = w.depth
  block(g, m.book, 0, b / 2, 0, a - 0.036, b, d - 0.019)
  for (const t of sign) {
    block(g, m.book, 0, b / 2 + t * (b / 2 - 0.014), 0, a, 0.028, d)
    block(g, m.gilt, 0, b / 2 + t * (b / 2 - 0.033), 0, a - 0.011, 0.006, d - 0.007)
    const end = group(g, t * (a / 2 - 0.017), 0, 0, t * q)
    face(end, p, b / 2, 0.001, d - 0.023, b - 0.069, [40, 34, 70, 43, 75, 174, 44, 153])
  }
  face(g, p, b / 2, d / 2 - 0.007, a - 0.033, b - 0.063, [75, 42, 254, 36, 250, 151, 79, 181])
  rosette(g, m.gilt, 0, b - 0.086, d / 2, 0.024)
  contact(g, m, 0, 0, a * 1.66, d * 1.72)
}
function commode(g, m, p, w) {
  const a = w.width,
    b = w.height,
    d = w.depth
  block(g, m.book, 0, b - 0.175, 0, a - 0.164, 0.311, d - 0.081)
  block(g, m.book, 0, b - 0.024, 0, a, 0.048, d)
  face(g, p, b - 0.184, d / 2 - 0.036, a - 0.149, 0.281, [30, 45, 264, 45, 264, 99, 30, 99])
  const slab = face(g, p, b + 0.001, 0, a, d, [37, 17, 254, 17, 276, 31, 19, 31])
  slab.rotation.x = -q
  for (const s of sign) {
    for (const t of sign) leg(group(g, 0, b / 2, 0), m, a, d, b, 0.482, s, t, true)
    curve(
      g,
      m.gilt,
      [
        [0, 0.481, 0.264],
        [s * 0.205, 0.538, 0.271],
        [s * 0.434, 0.477, 0.263],
        [s * 0.615, 0.418, 0.26],
      ],
      0.029,
    )
    frame(group(g, s * 0.643, b - 0.201, 0, q * s), m.gilt, 0, 0, 0.001, 0.442, 0.207, 0.012, 0.018)
  }
  bead(g, m.gilt, 0, 0.592, 0.267, 0.179, 0.169, 0.036)
  face(g, p, 0.594, 0.304, 0.246, 0.231, [122, 52, 173, 52, 173, 92, 122, 92])
}
export function louisObject(scene, w, texture) {
  const root = new T.Group(),
    { cache, m } = finishes602(texture),
    p = printed(w.depth && w.height < 1.3 ? (path) => texture(path, 1024) : texture, w.id)
  if (w.ceiling) plafond(root, p, w)
  else if (w.wall === 'hanging')
    weft(
      root,
      m,
      p,
      w,
      w.id === 2177
        ? [0.053, 0.057, 0.892, 0.875]
        : w.id === 2189
          ? [0.018, 0.036, 0.964, 0.91]
          : [0.018, 0.016, 0.964, 0.966],
    )
  else if (w.wall === 'portrait') portrait(root, m, p, w)
  else {
    const base = group(root, 0, -w.height / 2, 0)
    if (w.wall !== 'box') contact(base, m, 0, 0, w.width * 1.52, w.depth * 1.52)
    if (w.wall === 'seat' || w.wall === 'sofa') seating(base, m, p, w)
    else if (w.wall === 'stand') stand(base, m, p, w)
    else if (w.wall === 'wardrobe') wardrobe(base, m, p, w)
    else if (w.wall === 'case' || w.wall === 'drawer') low(base, m, p, w, texture)
    else if (w.wall === 'table') table(base, m, p, w)
    else if (w.wall === 'box') box(base, m, p, w)
    else if (w.wall === 'commode') commode(base, m, p, w)
  }
  batch(root, Object.values(cache))
  root.position.set(w.x, w.y, w.z)
  root.rotation.y = w.angle
  scene.add(root)
  const hits = []
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
