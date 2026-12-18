import * as T from 'three'
import { add, group } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, candle, crop, curve, pendant, rosette, turn } from '../rocaille/rocaille.js'
import { legSpacing } from './marie632.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const plate = (m, id) => m.picture('/objects/cl010' + id + '.jpg', true)
function patch(g, mat, x, y, z, w, h, u, v, a, b) {
  const face = panel(g, mat, x, y, z, w, h)
  crop(face.geometry, u, v, a, b)
  return face
}
function shade(g, m, x, z, w, d, y = 0.003) {
  panel(g, m.shade, x, y, z, w, d).rotation.x = -q
}
function legs(g, m, w, d, h, r, paint = m.dark, casters = false) {
  shade(g, m, 0, 0, w * 2.95, d * 3.21)
  for (const i of signs)
    for (const j of signs) {
      const x = i * w,
        z = j * d
      shade(g, m, x, z, 0.18, 0.176, 0.006)
      const base = casters ? 0.034 : 0.006
      if (casters) bead(g, m.bronze, x, 0.02, z, 0.02, 0.02, 0.01)
      turn(
        g,
        paint,
        [
          [r * 0.59, base],
          [r * 0.65, 0.05],
          [r * 0.96, h - 0.06],
          [r, h],
        ],
        x,
        0,
        z,
        12,
      )
      for (const y of [
        base + 0.009,
        h - 0.052,
        h - 0.033,
        h - 0.013,
        ...(casters ? [0.171, 0.321, 0.473] : []),
      ])
        turn(
          g,
          m.gilt,
          [
            [r * 0.81, y - 0.006],
            [r * 1.12, y - 0.004],
            [r * 1.1, y + 0.005],
            [r * 0.81, y + 0.008],
          ],
          x,
          0,
          z,
          12,
        )
    }
}
function desk(g, m) {
  const image = m.work(2661)
  legs(g, m, ...legSpacing, 0.556, 0.026)
  block(g, m.dark, 0, 0.617, 0, 1.127, 0.161, 0.622)
  block(g, m.rose, 0, 0.709, 0, 1.14, 0.029, 0.645)
  for (const s of signs) {
    const x = s * 0.406
    frame(g, m.gilt, x, 0.615, 0.313, 0.257, 0.124, 0.008, 0.014)
    patch(g, image, x, 0.613, 0.323, 0.243, 0.111, s < 0 ? 0.253 : 0.649, 0.474, 0.105, 0.082)
    const flank = group(g, s * 0.564, 0, 0, s * q)
    frame(flank, m.light, 0, 0.619, 0, 0.528, 0.123, 0.008, 0.012)
    patch(flank, image, 0, 0.62, 0.007, 0.515, 0.112, 0.252, 0.467, 0.114, 0.094)
  }
  patch(g, image, 0, 0.633, 0.317, 0.487, 0.091, 0.41, 0.485, 0.166, 0.042)
  block(g, m.wood, 0, 0.854, -0.158, 1.108, 0.298, 0.314)
  // The slatted roll follows a quarter circle. Parameterise by height so
  // that the painted medallion reads correctly in the frontal plate.
  const face = new T.PlaneGeometry(1.084, 1, 28, 32)
  const { position, uv } = face.attributes
  for (let i = 0; i < position.count; i++) {
    const angle = uv.getY(i) * q
    position.setY(i, 0.718 + 0.292 * Math.sin(angle))
    position.setZ(i, 0.302 * Math.cos(angle))
    uv.setXY(i, 0.245 + uv.getX(i) * 0.533, 1 - (0.441 - 0.208 * Math.sin(angle)))
  }
  face.computeVertexNormals()
  add(g, face, image)
  for (const s of signs) {
    for (const step of [0, 0.024]) {
      const rim = Array.from({ length: 19 }, (_, j) => [
        s * (0.552 - step),
        0.718 + 0.294 * Math.sin((q * j) / 18),
        0.304 * Math.cos((q * j) / 18),
      ])
      curve(g, step ? m.light : m.gilt, rim, step ? 0.004 : 0.009, 24)
    }
    const arc = new T.CircleGeometry(0.297, 28, 0, q)
    add(g, arc, m.dark, s * 0.552, 0.718, 0, -q)
    bead(g, m.light, s * 0.402, 0.762, 0.309, 0.013)
  }
  block(g, m.gilt, 0, 1.009, -0.141, 1.12, 0.018, 0.341)
  block(g, m.wood, 0, 1.021, -0.141, 1.086, 0.012, 0.31)
  frame(group(g, 0, 1.035, -0.141), m.gilt, 0, 0, 0, 1.091, 0.001, 0.005, 0.296)
  block(g, m.gilt, 0, 1.035, -0.296, 1.09, 0.014, 0.009)
}
function workTable(g, m) {
  legs(g, m, 0.263, 0.185, 0.587, 0.024, m.wood, true)
  block(g, m.wood, 0, 0.647, 0, 0.577, 0.143, 0.414)
  block(g, m.rose, 0, 0.714, 0, 0.59, 0.015, 0.435)
  block(g, m.wood, 0, 0.174, 0, 0.54, 0.017, 0.386)
  for (const s of signs) {
    const edge = group(g, s * 0.288, 0, 0, s * q)
    frame(edge, m.gilt, 0, 0.642, 0, 0.359, 0.106, 0.009, 0.012)
    rosette(edge, m.gilt, 0, 0.644, 0.012, 0.033)
    block(g, m.light, 0, 0.735, s * 0.213, 0.59, 0.03, 0.008)
    block(g, m.light, s * 0.291, 0.735, 0, 0.008, 0.03, 0.428)
    block(g, m.gilt, 0, 0.176, s * 0.19, 0.535, 0.012, 0.011)
    for (let j = 0; j < 23; j++) block(g, m.bronze, (j - 11) * 0.024, 0.735, s * 0.218, 0.013, 0.017, 0.002)
  }
  frame(g, m.light, 0, 0.643, 0.213, 0.507, 0.103, 0.008, 0.009)
  patch(g, m.work(2671), 0, 0.647, 0.22, 0.463, 0.09, 0.39, 0.222, 0.376, 0.07)
}
function consoleTable(g, m) {
  shade(g, m, 0, 0, 2, 0.84)
  for (const s of signs)
    for (const [a, b] of [
      [0.821, -0.194],
      [0.716, 0.126],
      [0.513, 0.209],
    ]) {
      const x = a * s
      shade(g, m, x, b, 0.144, 0.143, 0.007)
      turn(
        g,
        m.gilt,
        [
          [0.016, 0],
          [0.023, 0.054],
          [0.022, 0.094],
          [0.033, 0.513],
          [0.05, 0.612],
          [0.039, 0.66],
          [0.047, 0.728],
          [0.034, 0.784],
        ],
        x,
        0,
        b,
        16,
      )
      for (let i = 0; i < 7; i++) bead(g, m.light, x, 0.146 + 0.061 * i, b, 0.031, 0.025, 0.031)
      rosette(g, m.light, x, 0.699, b + 0.031, 0.049)
    }
  for (const [mat, r, h, y] of [
    [m.red, 0.8935, 0.045, 0.8335],
    [m.gilt, 0.876, 0.019, 0.801],
    [m.bronze, 0.842, 0.098, 0.746],
  ]) {
    add(g, new T.CylinderGeometry(r, r, h, 60).scale(1, 1, 0.318), mat, 0, y, 0)
  }
  for (let j = 0; j < 14; j++) {
    const a = (j / 13 - 0.5) * 2.791
    rosette(g, m.light, Math.sin(a) * 0.841, 0.746, Math.cos(a) * 0.268, 0.034)
  }
  for (const i of [-1, 0, 1]) {
    curve(
      g,
      m.gilt,
      [
        [i * 0.454 - 0.222, 0.701, 0.157],
        [i * 0.454, 0.612, 0.211],
        [i * 0.454 + 0.222, 0.701, 0.157],
      ],
      0.014,
    )
    rosette(g, m.light, i * 0.454, 0.604, 0.216, 0.044)
  }
}
function chest(g, m) {
  shade(g, m, 0, 0, 1.493, 0.794)
  for (const s of signs)
    for (const j of signs)
      turn(
        g,
        m.gilt,
        [
          [0.02, 0.001],
          [0.046, 0.078],
          [0.055, 0.151],
          [0.035, 0.179],
        ],
        s * 0.509,
        0,
        j * 0.194,
      )
  block(g, m.wood, 0, 0.49, 0, 1.166, 0.706, 0.493)
  block(g, m.red, 0, 0.858, 0, 1.213, 0.048, 0.52)
  patch(g, m.work(2669), 0, 0.489, 0.249, 1.156, 0.699, 0.093, 0.116, 0.817, 0.655)
  for (const s of signs) {
    const side = group(g, s * 0.584, 0, 0, q * s)
    patch(side, m.work(2669), 0, 0.456, 0, 0.426, 0.569, 0.144, 0.258, 0.139, 0.428)
    frame(side, m.light, 0, 0.459, 0.006, 0.434, 0.575, 0.009, 0.014)
    for (const j of [0.281, 0.55]) block(g, m.gilt, s * j, 0.462, 0.258, 0.011, 0.537, 0.013)
    rosette(g, m.gilt, s * 0.547, 0.757, 0.257, 0.031)
  }
  for (const y of [0.155, 0.693, 0.821]) block(g, m.gilt, 0, y, 0.252, 1.155, 0.011, 0.012)
  add(g, new T.TorusGeometry(0.127, 0.008, 6, 32).scale(1, 1.248, 1), m.light, 0, 0.435, 0.258)
}
function corner(g, m, w) {
  shade(g, m, 0, 0, 0.857, 0.684)
  // The footprint tapers into the corner behind the diagonal front.
  const plan = new T.Shape()
  plan.moveTo(-0.411, 0.203)
  plan.lineTo(0, -0.282)
  plan.lineTo(0.411, 0.203)
  plan.closePath()
  for (const [mat, y, h] of [
    [m.black, 0.041, 0.864],
    [m.white, 0.9, 0.045],
  ]) {
    const top = new T.ExtrudeGeometry(plan, { depth: h, bevelEnabled: false })
    top.setIndex(Array.from({ length: top.attributes.position.count }, (_, i) => i))
    add(g, top.rotateX(q), mat, 0, y + h, 0)
  }
  patch(g, plate(m, w.side < 0 ? 112643 : 117142), 0, 0.471, 0.205, 0.76, 0.857, 0.169, 0.243, 0.666, 0.651)
  frame(g, m.gilt, 0, 0.484, 0.211, 0.474, 0.571, 0.009, 0.009)
  for (const s of signs)
    turn(
      g,
      m.gilt,
      [
        [0.035, 0],
        [0.032, 0.01],
        [0.016, 0.172],
        [0.025, 0.737],
        [0.037, 0.811],
        [0.025, 0.9],
      ],
      s * 0.352,
      0,
      0.195,
    )
}
function carpet(g, m) {
  const rug = panel(g, m.work(2663, true), 0, 0, 0, 3.2, 2.86)
  rug.rotation.x = -q
  const uv = rug.geometry.attributes.uv
  const corners = [
    [11, 13],
    [666, 3],
    [1, 592],
    [675, 581],
  ]
  for (let i = 0; i < 4; i++) uv.setXY(i, corners[i][0] / 679, 1 - corners[i][1] / 594)
  block(g, m.wood, 0, -0.006, 0, 3.198, 0.011, 2.858)
}
function chair(g, m, w) {
  const white = w.id === 2670,
    flowers = w.ref === 'garlands632',
    arms = flowers || w.ref === 'arms632'
  const frameMat = white ? m.cream : m.giltWood
  const W = white ? 0.49 : arms ? 0.622 : 0.54
  const depth = arms ? 0.597 : white ? 0.46 : 0.51
  const H = white ? 0.92 : flowers ? 1.05 : 0.95
  const silk = white
    ? m.picture('/rooms/marie63278945272.jpg', true)
    : flowers
      ? plate(m, '099328')
      : m.picture('/rooms/marie63246805417.jpg', true)
  const z = depth * -0.418
  legs(g, m, W * 0.411, depth * 0.391, 0.387, 0.021, frameMat)
  const seat = group(g, 0, 0.37, 0)
  for (const [radius, at, height, material] of [
    [1, 0, 0.061, frameMat],
    [0.981, 0.044, 0.046, white || flowers ? m.cream : m.blue],
    [0.997, 0.062, 0.009, white ? m.trim : m.paleBlue],
    [0.98, 0.089, 0.051, white || flowers ? m.wall : m.paleBlue],
  ]) {
    const geo = new T.CylinderGeometry(radius, radius * 0.982, height, 36)
    if (white) {
      const pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        for (const k of [0, 2]) {
          const a = pos.getComponent(i, k)
          pos.setComponent(i, k, Math.sign(a) * Math.sqrt(Math.abs(a)))
        }
      }
      geo.computeVertexNormals()
    }
    add(seat, geo.scale(W / 2, 1, depth / 2), material, 0, at, 0)
  }
  {
    const face = add(seat, new T.CircleGeometry(1, 32).scale(W * 0.47, depth * 0.458, 1), silk, 0, 0.115, 0)
    face.rotation.x = -q
    crop(
      face.geometry,
      ...(white
        ? [0.195, 0.46, 0.455, 0.159]
        : flowers
          ? [0.226, 0.677, 0.537, 0.07]
          : [0.203, 0.541, 0.212, 0.132]),
    )
  }
  const back = group(g, 0, 0.404, z)
  back.rotation.x = -0.106
  const h = H - 0.473,
    wd = W * 0.743
  block(back, frameMat, 0, h / 2 + 0.058, -0.017, wd + 0.041, h + 0.033, 0.042)
  frame(back, frameMat, 0, h / 2 + 0.058, 0.01, wd, h, 0.016, 0.022)
  frame(back, white ? m.trim : m.light, 0, h / 2 + 0.058, 0.019, wd + 0.022, h + 0.02, 0.005, 0.01)
  if (white || flowers)
    patch(
      back,
      silk,
      0,
      h / 2 + 0.058,
      0.012,
      wd,
      h,
      ...(white ? [0.426, 0.069, 0.308, 0.294] : [0.334, 0.194, 0.352, 0.261]),
    )
  else {
    block(back, m.blue, 0, h / 2 + 0.058, 0.014, wd, h, 0.031)
    patch(back, silk, 0, h / 2 + 0.058, 0.03, wd - 0.02, h - 0.021, 0.19, 0.249, 0.138, 0.246)
    for (const k of signs) {
      rosette(back, m.gilt, k * (wd * 0.5 + 0.019), h + 0.061, 0.033, 0.022)
      for (let i = 0; i < 15; i++)
        bead(back, m.light, k * (wd * 0.5 + 0.019), 0.078 + 0.029 * i, 0.019, 0.0042)
    }
    frame(back, m.paleBlue, 0, h / 2 + 0.058, 0.031, wd - 0.035, h - 0.035, 0.005, 0.007)
  }
  if (flowers) {
    curve(
      back,
      m.gilt,
      [
        [-wd * 0.5, h + 0.048, 0],
        [0, h + 0.102, 0.014],
        [wd * 0.5, h + 0.048, 0],
      ],
      0.016,
    )
    rosette(back, m.light, 0, h + 0.09, 0.019, 0.034)
  }
  for (const s of signs) {
    const a = s * (wd / 2 + 0.02)
    turn(
      back,
      frameMat,
      [
        [0.013, -0.021],
        [0.019, 0.021],
        [0.013, h + 0.06],
        [0.025, h + 0.069],
        [0.009, h + 0.091],
        [0, h + 0.115],
      ],
      a,
      0,
      0,
      10,
    )
    rosette(g, frameMat, s * W * 0.407, 0.37, depth * 0.403, 0.021)
    if (!arms) continue
    const x = s * (W * 0.5 - 0.025)
    curve(
      g,
      frameMat,
      [
        [a, 0.711, z],
        [x, 0.622, -0.078],
        [x, 0.622, 0.154],
        [x, 0.559, 0.194],
        [x, 0.48, 0.187],
        [x, 0.383, 0.228],
      ],
      0.016,
    )
    bead(g, flowers ? m.cream : m.blue, x, 0.632, 0.032, 0.031, 0.029, 0.13)
    rosette(g, m.gilt, x, 0.611, 0.18, 0.027)
  }
}
function bath(g, m) {
  block(g, m.gilt, 0, 0.018, 0, 0.305, 0.036, 0.18)
  block(g, m.black, 0, 0.044, 0, 0.259, 0.019, 0.132)
  for (const s of signs) for (const j of signs) bead(g, m.bronze, s * 0.084, 0.054, j * 0.047, 0.014)
  turn(g, m.black, [
    [0.003, 0.066],
    [0.108, 0.065],
    [0.14, 0.151],
    [0.145, 0.159],
    [0.131, 0.16],
    [0.107, 0.084],
    [0, 0.081],
  ]).scale.z = 0.534
  for (const s of signs) add(g, new T.TorusGeometry(0.017, 0.0036, 5, 14), m.gilt, s * 0.057, 0.115, 0.069)
}
function vase(g, m) {
  const blue = m.material(0x10265f, 9)
  block(g, m.gilt, 0, 0.016, 0, 0.163, 0.032, 0.163)
  turn(
    g,
    blue,
    [
      [0.08, 0.032],
      [0.08, 0.047],
      [0.044, 0.078],
      [0.032, 0.125],
      [0.104, 0.167],
      [0.13, 0.219],
      [0.119, 0.277],
      [0.116, 0.357],
      [0.142, 0.434],
      [0.168, 0.473],
      [0.165, 0.483],
      [0.152, 0.476],
      [0.113, 0.394],
      [0, 0.354],
    ],
    0,
    0,
    0,
    48,
  )
  for (const [r, y] of [
    [0.08, 0.042],
    [0.053, 0.073],
    [0.051, 0.133],
    [0.126, 0.219],
    [0.119, 0.264],
    [0.166, 0.473],
    [0.17, 0.487],
  ])
    add(g, new T.TorusGeometry(r, 0.004, 6, 38), m.light, 0, y, 0).rotation.x = q
  for (const s of signs) {
    const med = group(g, 0, 0.353, s * 0.129, s === 1 ? 0 : pi)
    const face = add(med, new T.CircleGeometry(1, 32).scale(0.065, 0.087, 1), m.work(2665))
    crop(face.geometry, 0.409, 0.242, 0.195, 0.241)
    add(med, new T.TorusGeometry(0.066, 0.005, 6, 28).scale(1, 1.31, 1), m.gilt)
    curve(
      g,
      m.gilt,
      [
        [s * 0.15, 0.47, 0],
        [s * 0.127, 0.33, 0.045],
        [s * 0.174, 0.303, 0.021],
        [s * 0.16, 0.257, 0.026],
        [s * 0.121, 0.218, 0.022],
      ],
      0.012,
    )
    bead(g, m.light, s * 0.161, 0.291, 0.037, 0.024, 0.033, 0.018)
  }
}
function clock(g, m) {
  block(g, m.white, 0, 0.071, 0, 0.511, 0.071, 0.165)
  block(g, m.white, 0, 0.165, 0, 0.388, 0.112, 0.113)
  for (const x of [-0.194, 0, 0.194]) bead(g, m.gilt, x, 0.02, 0, 0.026, 0.021, 0.042)
  for (const s of signs) {
    turn(
      g,
      m.gilt,
      [
        [0.042, 0.225],
        [0.017, 0.248],
        [0.032, 0.271],
        [0.021, 0.293],
        [0, 0.336],
      ],
      s * 0.137,
    )
  }
  for (const i of [-1, 0, 1]) {
    const p = group(g, 0.136 * i, i ? 0.181 : 0.247, 0.05)
    const r = i ? 0.047 : 0.074
    add(p, new T.CylinderGeometry(r, r, 0.068, 29), m.gilt).rotation.x = q
    const disk = add(p, new T.CircleGeometry(r * 0.889, 36), m.work(2666), 0, 0, 0.035)
    crop(disk.geometry, ...(i ? [i < 0 ? 0.265 : 0.612, 0.585, 0.115, 0.124] : [0.427, 0.432, 0.128, 0.176]))
    add(p, new T.TorusGeometry(r, 0.004, 6, 32), m.light, 0, 0, 0.033)
  }
  patch(g, m.work(2666), 0, 0.074, 0.085, 0.495, 0.071, 0.171, 0.773, 0.655, 0.104)
  bead(g, m.gilt, 0, 0.369, 0, 0.058, 0.058, 0.046)
  bead(g, m.light, 0, 0.447, 0, 0.031, 0.042, 0.033)
  for (const s of signs)
    curve(
      g,
      m.gilt,
      [
        [s * 0.025, 0.39, 0],
        [s * 0.053, 0.349, 0.036],
        [s * 0.081, 0.296, 0],
      ],
      0.015,
    )
}
function dial(g, m, id) {
  const face = m.work(id)
  block(g, m.gilt, 0, 0.709, 0, 0.102, 0.695, 0.061)
  patch(g, face, 0, 0.725, 0.033, 0.082, 0.469, 0.391, 0.376, 0.22, 0.212)
  for (const [y, r] of [
    [0.19, 0.115],
    [0.43, 0.081],
    [0.87, 0.075],
    [1.09, 0.051],
  ]) {
    const body = group(g, 0, y, 0.012)
    add(body, new T.CylinderGeometry(r, r, 0.081, 36), m.bronze).rotation.x = q
    add(body, new T.TorusGeometry(r, 0.009, 7, 28), m.gilt, 0, 0, 0.046)
    const circle = add(body, new T.CircleGeometry(r * 0.97, 36), face, 0, 0, 0.057)
    crop(
      circle.geometry,
      ...(y === 0.19
        ? id === 2667
          ? [0.306, 0.728, 0.411, 0.155]
          : [0.307, 0.716, 0.395, 0.147]
        : y === 0.43
          ? [0.323, 0.603, 0.339, 0.09]
          : y === 0.87
            ? [0.391, 0.292, 0.178, 0.087]
            : [0.384, 0.063, 0.21, 0.081]),
    )
    if (y < 1) for (const s of signs) rosette(body, m.gilt, s * r, 0.008, 0.046, 0.018)
  }
  for (const s of signs)
    curve(
      g,
      m.gilt,
      [
        [0, 1.017, 0],
        [0.06 * s, 0.859, 0],
        [0.06 * s, 0.466, 0],
        [s * 0.075, 0.371, 0],
        [0, 0.297, 0],
      ],
      0.009,
    )
  rosette(g, m.gilt, 0, 0.038, 0, 0.036)
  rosette(g, m.gilt, 0, 1.141, 0, 0.034)
}
function chandelier(g, m) {
  turn(g, m.crystal, [
    [0, 0.009],
    [0.072, 0.086],
    [0.026, 0.175],
    [0.078, 0.25],
    [0.04, 0.309],
    [0.082, 0.374],
    [0.034, 0.455],
    [0.054, 0.57],
    [0.027, 0.754],
    [0.038, 0.922],
    [0.021, 1.049],
    [0.051, 1.231],
    [0.03, 1.375],
    [0.081, 1.437],
    [0, 1.521],
  ])
  bead(g, m.crystal, 0, 0.08, 0, 0.08)
  for (const y of [0.181, 0.312, 0.48, 0.686, 1.156, 1.433, 1.49])
    bead(g, m.gilt, 0, y, 0, y > 1.4 ? 0.132 : 0.068, 0.019, y > 1.4 ? 0.132 : 0.068)
  // Ten outer branches alternate with five higher branches.
  for (let i = 0; i < 15; i++) {
    const inner = i >= 10
    const p = group(g, 0, 0, 0, (i * pi) / (inner ? 2.5 : 5) + (inner ? 0.294 : 0))
    const r = inner ? 0.279 : 0.408,
      y = inner ? 0.804 : 0.571
    curve(
      p,
      m.gilt,
      [
        [0.032, 0.344, 0],
        [0.135, 0.292, -0.025],
        [r * 0.8, 0.318, -0.046],
        [r, 0.409, 0.011],
        [r - 0.051, y - 0.105, 0.036],
        [r, y, 0],
      ],
      0.009,
    )
    candle(p, m, r, y, 0, 1)
    pendant(p, m, r, y - 0.081, 0, 1.087)
    pendant(p, m, r * 0.673, 0.264, 0, 0.912)
    curve(
      p,
      m.gilt,
      [
        [0.063, 1.447, 0],
        [r * 0.35, 0.846, 0],
        [r * 0.8, 0.436, 0],
      ],
      0.0027,
      12,
    )
    if (inner)
      for (let j = 0; j < 9; j++) {
        const k = j / 9
        bead(p, m.crystal, 0.052 + 0.145 * k, 1.281 - 0.777 * k, 0, 0.019, 0.038, 0.019)
      }
  }
}
function branches(g, m, w) {
  const wall = w.ref === 'light632',
    seven = w.ref === 'seven632'
  const n = seven ? 7 : 3,
    stem = wall ? 0.262 : seven ? 0.433 : 0.414
  if (wall) {
    rosette(g, m.gilt, 0, 0.316, 0.036, 0.069)
    curve(
      g,
      m.gilt,
      [
        [0, 0.05, 0],
        [0, 0.194, 0.078],
        [0, 0.296, 0.074],
        [0, 0.482, 0.011],
      ],
      0.017,
    )
    bead(g, m.light, 0, 0.094, 0.022, 0.03, 0.091, 0.032)
  } else {
    turn(g, seven ? m.bronze : m.white, [
      [0.071, 0],
      [0.072, 0.025],
      [0.052, 0.038],
      [0.021, 0.107],
      [0.022, 0.253],
      [0.053, 0.281],
      [0.054, 0.342],
      [0.042, 0.381],
      [0.023, stem],
    ])
    for (const y of [0.031, 0.093, 0.269, 0.37]) bead(g, m.gilt, 0, y, 0, 0.052, 0.011, 0.052)
    if (seven)
      for (let j = 0; j < 3; j++) {
        const arm = group(g, 0, 0, 0, (j * pi * 2) / 3)
        curve(
          arm,
          m.gilt,
          [
            [0.099, 0.024, 0],
            [0.047, 0.113, 0],
            [0.067, 0.299, 0],
            [0.042, 0.387, 0],
          ],
          0.012,
        )
        bead(arm, m.light, 0.067, 0.329, 0, 0.024, 0.032, 0.018)
      }
  }
  for (let i = 0; i < n; i++) {
    const p = group(g, 0, 0, wall ? 0.097 : 0, wall ? i * pi : (i * pi * 2) / (n - 1))
    const r = i === n - 1 ? 0 : seven ? 0.165 : wall ? 0.16 : 0.122
    const h = (seven ? 0.6 : 0.512) - (r ? 0.054 : 0)
    if (!r)
      turn(p, m.gilt, [
        [0.025, stem - 0.05],
        [0.014, h - 0.041],
        [0.022, h],
      ])
    else
      curve(
        p,
        m.gilt,
        [
          [0, stem - 0.045, 0],
          [0.074, stem - 0.019, 0.012],
          [r + 0.009, h - 0.098, 0.036],
          [r, h, 0.031],
        ],
        0.011,
      )
    candle(p, m, r, h, r ? 0.03 : 0, seven ? 0.919 : wall ? 0.991 : 0.951)
    if (r) rosette(p, m.light, r * 0.59, h - 0.093, 0.047, 0.029)
  }
}
function dog(g, m, w) {
  const flank = group(g, 0, 0, 0, -w.side * q)
  block(flank, m.bronze, 0, 0.044, 0, 0.482, 0.081, 0.137)
  for (let i = -1; i < 2; i++) rosette(flank, m.light, i * 0.113, 0.059, 0.069, 0.036)
  const end = 0.161 * w.side
  turn(
    flank,
    m.gilt,
    [
      [0.063, 0.08],
      [0.034, 0.152],
      [0.064, 0.196],
      [0.058, 0.26],
      [0.017, 0.284],
      [0.04, 0.302],
      [0.014, 0.321],
      [0, 0.394],
    ],
    end,
  )
  bead(flank, m.gilt, -end, 0.123, 0, 0.062, 0.089, 0.053)
  bead(flank, m.light, -end, 0.196, 0.02, 0.042)
  curve(
    flank,
    m.gilt,
    [
      [-end, 0.178, 0],
      [0, 0.098, 0],
      [end, 0.173, 0],
    ],
    0.018,
  )
}
export function furnish(g, m, w) {
  switch (w.ref || w.id) {
    case 2661:
      return desk(g, m)
    case 2662:
      return chandelier(g, m)
    case 2663:
      return carpet(g, m)
    case 2664:
      return consoleTable(g, m)
    case 2665:
      return vase(g, m)
    case 2666:
      return clock(g, m)
    case 2667:
    case 2668:
      return dial(g, m, w.id)
    case 2669:
      return chest(g, m)
    case 2671:
      return workTable(g, m)
    case 2670:
    case 'garlands632':
    case 'sides632':
    case 'arms632':
      return chair(g, m, w)
    case 'baths632':
      return bath(g, m)
    case 'cabinets632':
      return corner(g, m, w)
    case 'lamps632':
    case 'light632':
    case 'seven632':
      return branches(g, m, w)
    case 'dogs632':
      return dog(g, m, w)
    default:
      throw Error('Unknown 632 item')
  }
}
