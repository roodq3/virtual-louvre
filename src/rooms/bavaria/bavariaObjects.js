import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { curve, turn, bead, crop, rosette } from '../rocaille/rocaille.js'
import { mapped, printed } from '../dange/dangeScene.js'
import { leg, trace } from '../cressent/cressentObjects.js'
import { surfaces } from './bavariaScene.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
function shade(g, m, y, w, d, x = 0, z = 0) {
  panel(g, m.shadow, x, y, z, w, d).rotation.x = -q
}
export function weft(g, m, p, w, trim) {
  if (w.ceiling) {
    panel(g, p, 0, 0, 0, w.fw, w.fh).rotation.x = q
    return
  }
  const a = w.length ?? w.width,
    b = w.fh
  if (w.pavement) {
    const rug = panel(g, p, 0, 0, 0, a, b)
    crop(rug.geometry, 0.045, 0.078, 0.898, 0.843)
    rug.rotation.x = -q
    for (const s of sign) {
      block(g, m.cord, 0, -0.006, (s * b) / 2, a, 0.011, 0.004)
      block(g, m.cord, (s * a) / 2, -0.006, 0, 0.004, 0.011, b)
    }
    return
  }
  // A few millimetres of slack at the lower edge. Bake the grazing light
  // and edge falloff on a subdivided textile, leaving the gallery plate intact.
  const geo = new T.PlaneGeometry(a, b, 86, 42)
  const { position: v, uv } = geo.attributes,
    colors = []
  for (let i = 0; i < v.count; i++) {
    const u = uv.getX(i),
      t = uv.getY(i),
      x = v.getX(i)
    // Project to the woven edge. The studio backgrounds vary from white to
    // dark red, and the left edge of OA 10444 is slightly oblique.
    if (w.histoire) uv.setXY(i, u, t)
    else if (w.id === 2163) {
      const left = 53 - 21 * t
      uv.setXY(i, (left + u * (1182 - left)) / 1215, 0.021 + t * 0.951)
    } else if (w.id === 2164) uv.setXY(i, 0.021 + 0.958 * u, 0.021 + 0.958 * t)
    else uv.setXY(i, 0.03 + 0.942 * u, 0.026 + 0.959 * t)
    const wave = Math.sin(x * 17) + 0.41 * Math.cos(x * 27 + t)
    v.setZ(i, 0.005 + (1 - t) * 0.006 * wave)
    const light =
      0.855 +
      0.082 * Math.cos(x * 2.61) +
      0.044 * wave * (1 - t) -
      0.173 * Math.pow(1 - t, 5) -
      0.131 * Math.pow(Math.abs(u * 2 - 1), 9)
    colors.push(light * 1.013, light, light * 0.961)
  }
  if (trim) crop(geo, ...trim)
  p.vertexColors = true
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  add(g, geo, p)
  block(g, m.book, 0, 0, -0.023, a, b, 0.032)
  for (const s of sign) block(g, m.bronze, 0, (s * b) / 2, -0.009, a + 0.011, 0.015, 0.023)
}
function bookcase(g, m, p, w) {
  const a = w.width,
    b = w.height,
    d = w.depth
  const l = w.id === 2167
  const front = l ? [45, 46, 263, 52, 263, 218, 45, 186] : [50, 58, 269, 61, 268, 225, 50, 195]
  block(g, m.book, 0, 0.035, 0, a - 0.063, 0.912, d - 0.076)
  for (const s of sign) {
    const end = group(g, s * 0.721, 0.063, 0, q * s)
    frame(end, m.gilt, 0, 0, 0.001, 0.221, 0.706, 0.012, 0.015)
    mapped(
      end,
      p,
      0,
      0,
      0.006,
      0.216,
      0.695,
      l ? [264, 51, 287, 47, 287, 167, 264, 178] : [270, 59, 290, 56, 290, 172, 270, 185],
      332,
      265,
    )
    block(g, m.book, 0, 0.48 * s - 0.003, 0, a - 0.045, 0.05, d - 0.042)
    for (const t of sign) {
      const x = s * 0.662,
        z = t * 0.134
      turn(
        g,
        m.book,
        [
          [0, 0],
          [0.037, 0],
          [0.052, 0.049],
          [0.036, 0.083],
          [0.042, 0.113],
          [0, 0.115],
        ],
        x,
        -b / 2,
        z,
        14,
      )
      bead(g, m.gilt, x, -0.49, z, 0.06, 0.012, 0.061)
      shade(g, m, -b / 2 + 0.004, 0.292, 0.27, x, z)
    }
  }
  block(g, m.slate, 0, b / 2 - 0.025, 0, a, 0.05, d)
  block(g, m.book, 0, b / 2 - 0.057, 0, a - 0.006, 0.032, d - 0.014)
  for (const y of [0.528, 0.476, -0.317, -0.447]) block(g, m.gilt, 0, y, 0, a - 0.036, 0.012, d - 0.017)
  mapped(g, p, 0, 0.021, 0.182, 1.431, 0.917, front, 332, 265)
  for (const x of [-0.707, -0.243, 0.243, 0.707]) block(g, m.gilt, x, 0.083, 0.188, 0.011, 0.768, 0.013)
  for (const s of sign) {
    for (const x of [0.297, 0.639]) rosette(g, m.gilt, s * x, 0.391, 0.193, 0.019)
    bead(g, m.gilt, s * 0.207, 0.094, 0.192, 0.012, 0.027, 0.019)
    block(g, m.book, s * 0.222, -0.5, 0.093, 0.14, 0.118, 0.194)
  }
  shade(g, m, -b / 2 + 0.002, 2.5, 0.831)
}
function desk(g, m, p, w) {
  const { width: a, depth: d, height: b } = w
  const h = 0.186,
    top = b / 2 - 0.046,
    y = top - h / 2
  block(g, m.book, 0, y, 0, a - 0.096, h, d - 0.103)
  block(g, m.book, 0, b / 2 - 0.025, 0, a, 0.039, d)
  block(g, m.gilt, 0, b / 2 - 0.016, 0, a + 0.001, 0.009, d + 0.001)
  block(g, m.hide, 0, b / 2 - 0.003, 0, a - 0.136, 0.006, d - 0.121)
  const plane = group(g, 0, b / 2 + 0.001, 0)
  plane.rotation.x = -q
  for (const offset of [0.151, 0.174]) frame(plane, m.gilt, 0, 0, 0, a - offset, d - offset, 0.003, 0.0016)
  const points =
    w.id === 2173 ? [32, 142, 299, 142, 295, 168, 32, 170] : [35, 121, 294, 122, 287, 150, 36, 150]
  for (const s of sign) {
    const end = group(g, s * (a / 2 - 0.04), y, 0, s * q)
    frame(end, m.gilt, 0, 0, 0.008, d - 0.25, 0.135, 0.009, 0.01)
    rosette(end, m.gilt, 0, 0, 0.019, 0.049)
    const front = group(g, 0, y, s * (d / 2 - 0.037), s === 1 ? 0 : pi)
    mapped(front, p, 0, 0, 0, a - 0.094, h, points, 332, 265)
    for (const t of sign) {
      leg(g, m, a, d, b, b - h - 0.046, s, t, false)
      const x = t * (a / 2 - 0.385)
      frame(front, m.gilt, x, 0, 0.003, 0.426, 0.133, 0.007, 0.008)
      rosette(front, m.gilt, x, 0.006, 0.015, 0.031)
      bead(front, m.gilt, t * 0.426, 0, 0.016, 0.027, 0.081, 0.032)
    }
    rosette(front, m.gilt, 0, -0.052, 0.012, 0.043)
  }
  shade(g, m, -b / 2 + 0.002, 2.988, 1.893)
}
function consoleTable(g, m, p) {
  block(g, m.slate, 0, 0.407, 0, 1.85, 0.066, 0.75)
  block(g, m.gilt, 0, 0.36, 0, 1.754, 0.041, 0.698)
  mapped(g, p, 0, 0.291, 0.353, 1.674, 0.129, [22, 51, 309, 51, 307, 77, 23, 77], 332, 265)
  block(g, m.gilt, 0, 0.29, 0, 1.641, 0.128, 0.68)
  const front = group(g, 0, 0.221, 0.343)
  trace(front, p, m.gilt, [332, 265, 104, 54, 226, 122], 0.667, 0.31, 0.01, 0.025, [
    [122, 164, 168],
    [110, 153, 181],
    [89, 129, 202],
    [75, 104, 226],
    [54, 105, 226],
  ])
  for (const s of sign) {
    const x = 0.683 * s
    for (const t of sign) {
      const z = t * 0.282
      turn(
        g,
        m.gilt,
        [
          [0.02, 0],
          [0.034, 0.057],
          [0.055, 0.092],
          [0.079, 0.13],
          [0.052, 0.199],
          [0.048, 0.314],
          [0.071, 0.461],
          [0.111, 0.641],
          [0.113, 0.717],
          [0, 0.735],
        ],
        x,
        -0.44,
        z,
      )
      rosette(g, m.gilt, x, 0.174, z + 0.094, 0.065)
      for (const k of sign)
        curve(
          g,
          m.gilt,
          [
            [x + k * 0.031, -0.351, z + 0.042],
            [x + k * 0.051, -0.114, z + 0.019],
            [x + k * 0.106, 0.133, z + 0.022],
            [x + k * 0.056, 0.206, z + 0.022],
          ],
          0.015,
        )
      shade(g, m, -0.437, 0.359, 0.3, x, z)
    }
    const leg = group(g, x, -0.088, 0.34)
    const u = s === 1 ? 256 : 26
    mapped(leg, p, 0, 0, 0.039, 0.219, 0.619, [u, 77, u + 50, 77, u + 43, 209, u + 8, 210], 332, 265)
    curve(
      g,
      m.gilt,
      [
        [x, -0.341, 0.291],
        [x * 0.723, -0.346, 0.155],
        [x * 0.27, -0.279, 0.028],
        [0, -0.285, 0.01],
      ],
      0.035,
    )
    curve(
      g,
      m.gilt,
      [
        [x, -0.34, 0.29],
        [x, -0.286, 0],
        [x, -0.34, -0.29],
      ],
      0.038,
    )
  }
  rosette(g, m.gilt, 0, -0.254, 0.054, 0.096)
  shade(g, m, -0.438, 2.65, 1.322)
}
function caracalla(g, m, texture) {
  // Use the installation close-up for the patina under the tapestry.
  const front = mat({ map: texture('/rooms/caracalla603.jpg', 667), side: T.DoubleSide })
  const fig = group(g, 0, 0.055, -0.016)
  trace(fig, front, m.bronze, [560, 747, 146, 100, 449, 563], 0.49, 0.535, 0.079, 0.096, [
    [563, 259, 302],
    [547, 201, 339],
    [513, 169, 373],
    [472, 155, 400],
    [414, 146, 421],
    [371, 150, 445],
    [349, 161, 449],
    [326, 173, 430],
    [307, 240, 363],
    [275, 207, 335],
    [245, 188, 338],
    [205, 167, 340],
    [173, 171, 329],
    [135, 190, 316],
    [109, 217, 287],
    [100, 246, 263],
  ])
  turn(
    g,
    m.bronze,
    [
      [0, 0],
      [0.104, 0],
      [0.107, 0.019],
      [0.084, 0.025],
      [0.081, 0.036],
      [0.047, 0.058],
      [0.057, 0.078],
      [0.063, 0.089],
      [0.038, 0.098],
      [0.049, 0.123],
      [0, 0.136],
    ],
    0,
    -0.3225,
    0,
    32,
  )
  shade(g, m, -0.321, 0.421, 0.351)
}
function seat(g, m, p, w) {
  const h = w.height
  const base = group(g, 0, -h / 2, 0)
  const back = group(base, 0, h - 0.251, -0.289)
  back.rotation.x = -0.204
  block(back, m.silk, 0, 0, 0, 0.55, 0.487, 0.094)
  frame(back, m.gilt, 0, 0, 0.012, 0.535, 0.469, 0.031, 0.109)
  const leather = mapped(back, p, 0, 0, 0.055, 0.536, 0.465, [64, 78, 176, 75, 196, 196, 85, 205], 332, 425)
  // The nearer arm cuts across the lower left of the leather on the
  // oblique studio view. Reconstruct the missing half from its counterpart.
  const uv = leather.geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const row = Math.floor(i / 21)
    const j = i % 21
    if (row >= 7 && j < 10) {
      const other = i + 20 - j * 2
      uv.setXY(i, uv.getX(other), uv.getY(other))
    }
  }
  curve(
    back,
    m.gilt,
    [
      [-0.294, 0.208, 0.012],
      [-0.129, 0.234, 0.012],
      [0, 0.259, 0.017],
      [0.129, 0.234, 0.012],
      [0.294, 0.208, 0.012],
    ],
    0.022,
  )
  rosette(back, m.gilt, 0, 0.241, 0.047, 0.039)
  block(base, m.silk, 0, 0.432, 0.02, 0.622, 0.112, 0.633)
  const cushion = mapped(
    base,
    p,
    0,
    0.486,
    0.021,
    0.608,
    0.628,
    [140, 225, 207, 215, 255, 237, 145, 251],
    332,
    425,
  )
  const vertices = cushion.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const a = vertices.getX(i) / 0.304,
      b = vertices.getY(i) / 0.314
    vertices.setZ(i, 0.055 * (1 - a * a) * (1 - b * b))
  }
  cushion.rotation.x = -q
  for (const s of sign) {
    const x = 0.292 * s
    block(base, m.gilt, x, 0.37, 0, 0.041, 0.054, 0.642)
    curve(
      base,
      m.gilt,
      [
        [x, 0.352, 0.25],
        [x, 0.565, 0.283],
        [x, 0.65, 0.288],
        [x, 0.694, 0.036],
        [x, 0.704, -0.28],
      ],
      0.022,
    )
    bead(base, m.silk, x, 0.686, 0.055, 0.039, 0.031, 0.173)
    if (s === 1)
      curve(
        base,
        m.gilt,
        [
          [0.292, 0.381, 0.336],
          [0, 0.33, 0.362],
          [-0.292, 0.381, 0.336],
        ],
        0.026,
      )
    rosette(base, m.gilt, x, 0.389, 0.332, 0.034)
    for (const t of sign) {
      const z = t * 0.282
      curve(
        base,
        m.gilt,
        [
          [x, 0.02, z * 1.119],
          [x * 0.944, 0.122, z * 0.921],
          [x * 0.997, 0.283, z * 1.127],
          [x, 0.384, z],
        ],
        0.024,
      )
      bead(base, m.gilt, x, 0.022, z * 1.119, 0.029, 0.024, 0.033)
      shade(base, m, 0.004, 0.206, 0.258, x, z * 1.114)
    }
  }
  shade(base, m, 0.002, 1.032, 1.284)
}
export function bavariaObject(scene, w, texture) {
  const root = new T.Group(),
    { cache, m } = surfaces(texture)
  if (w.wall === 'bust') caracalla(root, m, texture)
  else {
    const p = printed(texture, w.id)
    if (w.wall === 'case') bookcase(root, m, p, w)
    else if (w.wall === 'desk') desk(root, m, p, w)
    else if (w.wall === 'console') consoleTable(root, m, p)
    else if (w.wall === 'seat') seat(root, m, p, w)
    else weft(root, m, p, w)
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
