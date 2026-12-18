import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, curve, turn, crop, rosette } from '../rocaille/rocaille.js'
import { guerrandOrigin, guerrandPairs } from './guerrand.js'
import { guerrandFinish, ghost } from './guerrandFinish.js'

const [X, Z] = guerrandOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1],
  floor = 0.036
function install(scene, g, site, reflect = true) {
  const mats = new Set()
  g.traverse((o) => {
    if (o.isMesh) mats.add(o.material)
  })
  batch(g, mats)
  const meshes = g.children.filter((o) => o.isMesh)
  for (const o of meshes) {
    if (site?.ref) o.userData.roomCase = site
    else if (site) o.userData.art = site.id
    if (reflect) {
      const reflection = add(g, o.geometry, ghost(o.material))
      reflection.raycast = () => {}
    }
  }
  g.position.set(X, 0, Z)
  g.rotation.y = pi
  scene.add(g)
  return meshes
}

export function guerrandRoom(scene, cuts, texture) {
  // The front edge of the display is behind the transverse public passage.
  for (const [u, v, a, b] of [
    [0, 1.53, 2.775, 1.57],
    [0, 7.1, 3.14, 0.091],
    [-3.19, 5.74, 0.074, 1.31],
    [3.24, 5.74, 0.076, 1.31],
  ]) {
    cuts.push([X - u, Z - v, a, b])
  }
  if (!texture) return
  const g = new T.Group(),
    m = guerrandFinish(texture)
  panel(g, m.parquet, 0, 0.029, 4.94, 6.39, 4.318).rotation.x = -q
  panel(g, m.parquet, 0, 0.033, 1.54, 5.494, 3.085).rotation.x = -q
  panel(g, m.plaster, 0, 4.18, 3.56, 6.44, 7.14).rotation.x = q
  block(g, m.wall, 0, 2.1, 7.09, 6.36, 4.2, 0.12)
  block(g, m.wall, 0, 3.71, 3.04, 5.53, 0.94, 0.14)
  for (const s of sides) {
    const end = s < 0 ? -3.19 : 3.24
    block(g, m.wall, end, 2.09, 5.748, 0.103, 4.18, 2.7)
    block(g, m.wall, end, 3.85, 3.686, 0.118, 0.68, 1.51)
    block(g, m.wall, s * 2.017, 1.69, 3.04, 1.5, 3.374, 0.148)
    block(g, m.wall, s * 2.716, 1.99, 1.46, 0.15, 4, 3)
    block(g, m.deep, s * 2.008, 0.134, 3.126, 1.43, 0.187, 0.025)
    block(g, m.deep, s * 1.298, 1.692, 3.112, 0.08, 3.282, 0.061)
    block(g, m.blueDeep, s * 1.263, 1.692, 3.124, 0.023, 3.282, 0.067)
    block(g, m.deep, s * 1.05, 4.132, 4.93, 0.069, 0.096, 4.21)
    for (const z of [3.52, 4.88, 6.27]) {
      turn(
        g,
        m.deep,
        [
          [0.078, 0],
          [0.081, 0.185],
        ],
        s * 1.05,
        3.9,
        z,
      )
      turn(
        g,
        m.light,
        [
          [0, 0],
          [0.07, 0],
          [0.072, 0.01],
        ],
        s * 1.05,
        3.899,
        z,
      )
    }
  }
  block(g, m.deep, 0, 3.337, 3.119, 2.68, 0.115, 0.065)
  block(g, m.deep, 0, 0.074, 3.093, 2.59, 0.098, 0.078)
  // Polished top edge of the low protective pane, visible in the 2018 view.
  block(g, m.glass, 0, 0.535, 3.074, 2.54, 0.008, 0.013)
  block(g, m.deep, 0, 0.105, 7.016, 6.388, 0.15, 0.041)
  install(scene, g, null, false)
}

function plate(g, m, x, y, z, w, h, box) {
  const o = panel(g, m, x, y, z, w, h)
  crop(o.geometry, ...box)
  return o
}
function pilaster(g, m, x, z, details) {
  block(g, m.blue, x, 1.637, z, 0.247, 3.104, 0.052)
  frame(g, m.gold, x, 1.707, z + 0.03, 0.208, 2.835, 0.008, 0.014)
  plate(g, details, x, 1.738, z + 0.028, 0.21, 2.458, [0.196, 0.106, 0.034, 0.484])
  for (let i = 0; i < 8; i++) {
    const y = 0.504 + i * 0.306,
      s = i % 2 ? -1 : 1
    curve(
      g,
      m.gold,
      [
        [x, y, z + 0.039],
        [x + 0.062 * s, y + 0.084, z + 0.058],
        [x, y + 0.198, z + 0.04],
        [x, y + 0.306, z + 0.039],
      ],
      0.002,
    )
    for (const k of sides)
      bead(g, m.gold, x + 0.038 * k, y + 0.161, z + 0.047, 0.009, 0.047, 0.009).rotation.z = -k * 0.48
  }
  rosette(g, m.gold, x, 2.997, z + 0.053, 0.056)
  turn(
    g,
    m.gold,
    [
      [0.012, 0],
      [0.037, 0.061],
      [0.071, 0.106],
      [0.079, 0.17],
      [0.021, 0.212],
    ],
    x,
    0.33,
    z + 0.034,
  )
}
function roomSkin(g, m, texture) {
  const face = m.print('/rooms/guerrand68366071.jpg')
  const details = m.print('/art/2566s.jpg')
  block(g, m.blue, 0, 1.62, 0, 1.49, 3.23, 0.044)
  frame(g, m.gold, 0, 1.287, 0.036, 1.218, 2.498, 0.024, 0.028)
  for (const s of sides) {
    const a = 0.295 * s
    block(g, m.blue, a, 1.27, 0.036, 0.581, 2.457, 0.036)
    for (const [y, w, h] of [
      [1.728, 0.448, 1.393],
      [0.916, 0.445, 0.117],
      [0.474, 0.464, 0.569],
    ]) {
      frame(g, m.pearl, a, y, 0.062, w + 0.03, h + 0.03, 0.014, 0.015)
      frame(g, m.gold, a, y, 0.068, w, h, 0.014, 0.028)
    }
    plate(g, face, a, 1.728, 0.062, 0.448, 1.393, [s < 0 ? 0.113 : 0.542, 0.203, 0.287, 0.726])
    plate(g, details, a, 0.916, 0.062, 0.445, 0.117, [s < 0 ? 0.395 : 0.493, 0.583, 0.072, 0.02])
    plate(g, details, a, 0.474, 0.062, 0.464, 0.569, [s < 0 ? 0.393 : 0.492, 0.62, 0.076, 0.113])
    bead(g, m.gold, 0.034 * s, 0.972, 0.085, 0.01, 0.028, 0.013)
    const a1 = group(g, s * 1.009, 0, 0.249, -s * pi * 0.266)
    block(a1, m.blue, 0, 1.599, 0, 0.736, 3.188, 0.055)
    block(a1, m.damask, 0, 1.799, 0.031, 0.567, 2.29, 0.018)
    frame(a1, m.gold, 0, 1.799, 0.044, 0.567, 2.29, 0.011, 0.011)
    frame(a1, m.blueDeep, 0, 0.379, 0.039, 0.564, 0.451, 0.018, 0.022)
    const h = group(g, s * 1.307, 0, 1.79, -s * q)
    block(h, m.blue, 0, 1.64, 0, 2.62, 3.28, 0.05)
    for (const t of [-0.999, 0.946]) pilaster(h, m, t, 0.038, details)
    for (const y of [0.22, 0.28, 3.065, 3.142]) block(h, m.gold, 0, y, 0.042, 2.58, 0.015, 0.016)
    block(h, m.stone, 0, 0.093, 0.041, 2.61, 0.123, 0.053)
    if (s > 0) {
      block(h, m.glass, -0.22, 1.939, 0.057, 1.34, 1.893, 0.014)
      frame(h, m.gold, -0.22, 1.939, 0.071, 1.34, 1.895, 0.039, 0.038)
      frame(h, m.bronze, -0.22, 1.939, 0.075, 1.426, 1.981, 0.012, 0.025)
      for (const x of [-0.853, 0.408]) rosette(h, m.gold, x, 2.87, 0.112, 0.079)
      rosette(h, m.gold, -0.22, 2.933, 0.107, 0.112)
    } else {
      block(h, m.glass, 0, 1.55, 0.034, 1.606, 2.774, 0.016)
      for (let i = 0; i < 4; i++) {
        const grid = group(h, (i - 1.5) * 0.384, 1.566, 0.073, i === 0 ? -0.217 : i === 3 ? 0.217 : 0)
        frame(grid, m.gold, 0, 0, 0, 0.349, 2.73, 0.023, 0.024)
        for (let j = 0; j < 6; j++) {
          const y = (j - 2.5) * 0.45
          block(grid, m.glass, 0, y, 0, 0.343, 0.439, 0.006)
          block(grid, m.gold, 0, y + 0.221, 0.012, 0.341, 0.012, 0.019)
        }
      }
    }
  }
  // Leaf sprays flank the central crest above the doors.
  frame(g, m.gold, 0, 2.816, 0.039, 1.191, 0.442, 0.022, 0.022)
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const y = 2.675 + j * 0.056
      curve(
        g,
        m.gold,
        [
          [0, y, 0.055],
          [s * 0.243, y + 0.083, 0.074],
          [s * 0.38, y + 0.05, 0.068],
          [s * 0.541, y + 0.11, 0.053],
        ],
        0.006,
      )
      for (let k = 1; k < 6; k++)
        bead(g, m.gold, s * k * 0.082, y + 0.076, 0.073, 0.048, 0.016, 0.01).rotation.z = 0.62 * s
    }
  }
  bead(g, m.gold, 0, 2.84, 0.052, 0.164, 0.218, 0.038)
  bead(g, m.stone, 0, 2.84, 0.069, 0.147, 0.193, 0.032)
  for (const [y, d] of [
    [0.103, 0.112],
    [3.09, 0.042],
    [3.156, 0.023],
    [3.23, 0.042],
  ]) {
    const mat = y < 0.5 ? m.stone : m.gold
    block(g, mat, 0, y, 0.044, 1.5, d, 0.067)
    for (const s of sides) block(g, mat, s * 1.009, y, 0.285, 0.75, d, 0.074).rotation.y = -s * pi * 0.266
  }
  block(g, m.pearl, 0, 3.295, 1.546, 2.626, 0.051, 3.125)
}

function wallLight(g, m, s) {
  const p = group(g, 1.242, 1.963, s < 0 ? 0.77 : 2.36, -q)
  turn(p, m.gold, [
    [0.007, -0.318],
    [0.024, -0.263],
    [0.012, -0.221],
    [0.019, -0.021],
    [0.054, 0.023],
    [0.032, 0.112],
    [0.01, 0.161],
  ])
  for (const k of [-1, 0, 1]) {
    const x = k * 0.18,
      z = k ? 0.112 : 0.224,
      top = k ? 0.087 : 0.155
    curve(
      p,
      m.gold,
      [
        [0, -0.1, 0.013],
        [x * 0.6, 0.035, z * 0.38],
        [x, -0.025, z],
        [x, top, z],
      ],
      0.009,
    )
    turn(
      p,
      m.gold,
      [
        [0.016, -0.036],
        [0.05, -0.02],
        [0.05, -0.011],
        [0.027, 0.002],
        [0.022, 0.026],
      ],
      x,
      top,
      z,
    )
    turn(
      p,
      m.light,
      [
        [0.011, 0],
        [0.01, 0.178],
        [0, 0.181],
      ],
      x,
      top + 0.022,
      z,
      12,
    )
    rosette(p, m.gold, x * 0.65, 0.016, z * 0.68, 0.021)
  }
}
function chandelier(g, m) {
  const h = group(g, 0, 2.639, 1.245)
  rosette(h, m.gold, 0, 0.247, 0.006, 0.047)
  turn(h, m.blueDeep, [
    [0.019, 0.225],
    [0.025, 0.641],
    [0, 0.63],
  ])
  turn(h, m.gold, [
    [0, -0.254],
    [0.027, -0.227],
    [0.015, -0.201],
    [0.046, -0.184],
    [0.047, -0.154],
    [0.022, -0.139],
    [0.062, -0.097],
    [0.096, -0.016],
    [0.08, 0.029],
    [0.056, 0.069],
    [0.026, 0.076],
    [0.033, 0.123],
    [0.028, 0.134],
    [0.009, 0.224],
    [0.034, 0.238],
    [0, 0.269],
  ])
  turn(h, m.enamel, [
    [0.027, -0.206],
    [0.047, -0.171],
    [0.021, -0.127],
    [0.067, -0.099],
    [0.093, -0.013],
    [0.087, 0.032],
    [0.021, 0.088],
    [0.04, 0.117],
    [0.013, 0.168],
  ])
  for (let j = 0; j < 8; j++) {
    const p = group(h, 0, 0, 0, (j * pi) / 4)
    curve(
      p,
      m.gold,
      [
        [0, -0.119, 0.04],
        [0, -0.158, 0.125],
        [0, -0.127, 0.193],
        [0, -0.084, 0.203],
      ],
      0.007,
    )
    curve(
      p,
      m.gold,
      [
        [0, -0.11, 0.056],
        [0, -0.057, 0.112],
        [0, 0.016, 0.085],
        [0, 0.053, 0.046],
      ],
      0.006,
    )
    turn(
      p,
      m.gold,
      [
        [0.008, -0.11],
        [0.021, -0.089],
        [0.044, -0.081],
        [0.041, -0.072],
        [0.013, -0.069],
        [0.021, -0.024],
        [0.01, -0.018],
      ],
      0,
      0,
      0.203,
      16,
    )
    turn(
      p,
      m.enamel,
      [
        [0.014, -0.064],
        [0.019, -0.027],
      ],
      0,
      0,
      0.203,
      16,
    )
    rosette(p, m.gold, 0, -0.046, 0.094, 0.014)
  }
  for (const [y, r] of [
    [-0.142, 0.037],
    [-0.109, 0.069],
    [0.014, 0.093],
    [0.042, 0.078],
    [0.081, 0.03],
    [0.13, 0.04],
  ]) {
    add(h, new T.TorusGeometry(r, 0.006, 5, 32), m.gold, 0, y, 0).rotation.x = q
  }
}
function commode(g, m, low, far) {
  const w = low ? 0.605 : 0.84,
    d = low ? 0.38 : 0.4,
    h = low ? 0.95 : 0.875
  const p = low
    ? far
      ? group(g, -0.79, floor, 0.404, 0.22)
      : group(g, -0.905, floor, 2.569, 1.05)
    : group(g, 1.1, floor, 1.414, -q)
  const bottom = low ? 0.123 : 0.289
  block(p, m.ebony, 0, (h + bottom) / 2, 0, w - 0.039, h - bottom - 0.037, d - 0.026)
  block(p, m.stone, 0, h - 0.018, 0, w, 0.036, d)
  const z = d / 2 - 0.006
  const h1 = h - bottom - 0.156,
    w1 = w - 0.15
  const art = low ? m.print('/objects/cl010100936.jpg') : m.print('/art/2570s.jpg')
  plate(
    p,
    art,
    0,
    (bottom + h - 0.109) / 2,
    z,
    w1,
    h1,
    low ? [far ? 0.14 : 0.618, 0.29, 0.218, 0.387] : [0.226, 0.39, 0.555, 0.239],
  )
  frame(p, m.gold, 0, (bottom + h - 0.109) / 2, z + 0.003, w1, h1, 0.008, 0.01)
  for (const s of sides) {
    for (const t of sides) {
      const b = group(p, s * (w / 2 - 0.067), 0, t * (d / 2 - 0.045))
      turn(
        b,
        m.ebony,
        [
          [0.013, 0.009],
          [0.033, bottom + 0.017],
          [0.03, h - 0.051],
        ],
        0,
        0,
        0,
        8,
      )
      turn(b, m.gold, [
        [0.019, 0],
        [0.014, 0.025],
        [0.022, 0.032],
        [0.018, 0.039],
      ])
      turn(b, m.gold, [
        [0.028, bottom - 0.014],
        [0.037, bottom],
        [0.04, bottom + 0.024],
      ])
      if (t === 1) {
        turn(
          b,
          m.gold,
          [
            [0.008, h - 0.268],
            [0.042, h - 0.15],
            [0.042, h - 0.112],
          ],
          0,
          0,
          0.026,
          9,
        )
        bead(b, m.gold, 0, h - 0.173, 0.059, 0.015, 0.067, 0.012)
      }
    }
    const b = group(p, s * (w / 2 - 0.016), 0, 0, s * q)
    frame(b, m.gold, 0, (h + bottom - 0.105) / 2, 0, d - 0.127, h1, 0.008, 0.01)
    plate(
      b,
      art,
      0,
      (h + bottom - 0.105) / 2,
      0.001,
      d - 0.13,
      h1,
      low ? [0.138, 0.314, 0.204, 0.322] : [0.23, 0.413, 0.48, 0.22],
    )
  }
  for (const y of [bottom + 0.013, h - 0.108, h - 0.046]) {
    block(p, m.gold, 0, y, z, w - 0.037, 0.009, 0.01)
    for (const s of sides) block(p, m.gold, s * (w / 2 - 0.017), y, 0, 0.009, 0.009, d - 0.024)
  }
  const n = low ? 9 : 13
  for (let k = 0; k < n; k++)
    rosette(p, m.gold, ((k - (n - 1) / 2) * (w - 0.109)) / n, h - 0.077, z + 0.002, 0.023)
}
function clock(g, m) {
  const p = group(g, 1.073, 0.911, 1.413, -0.698)
  block(p, m.pearl, 0, 0.019, 0, 0.22, 0.038, 0.19)
  for (const [y, w, h, d] of [
    [0.047, 0.21, 0.017, 0.168],
    [0.116, 0.2, 0.014, 0.163],
    [0.213, 0.19, 0.011, 0.155],
    [0.229, 0.164, 0.021, 0.141],
  ])
    block(p, m.gold, 0, y, 0, w, h, d)
  block(p, m.bronze, 0, 0.082, 0, 0.183, 0.055, 0.148)
  block(p, m.gold, 0, 0.161, 0, 0.152, 0.089, 0.146)
  for (const k of [0, -q, q, pi]) {
    const b = group(p, 0, 0, 0, k)
    bead(b, m.ebony, 0, 0.166, 0.077, 0.031, 0.034, 0.003)
    add(b, new T.TorusGeometry(0.035, 0.0045, 6, 24), m.gold, 0, 0.166, 0.078)
    block(b, m.ebony, 0, 0.081, 0.079, 0.119, 0.034, 0.003)
    rosette(b, m.bronze, 0, 0.081, 0.083, 0.013)
  }
  turn(p, m.gold, [
    [0.036, 0.237],
    [0.037, 0.248],
    [0.016, 0.253],
    [0.017, 0.266],
    [0.039, 0.291],
    [0.043, 0.306],
    [0.046, 0.354],
    [0.038, 0.377],
    [0.013, 0.388],
    [0.009, 0.403],
    [0.014, 0.413],
    [0, 0.44],
  ])
  turn(p, m.pearl, [
    [0.044, 0.314],
    [0.047, 0.352],
  ])
  for (let i = 0; i < 24; i++) {
    const b = group(p, 0, 0, 0, (pi * i) / 12)
    block(b, m.ebony, 0, 0.334, 0.0465, 0.002, i % 2 ? 0.007 : 0.014, 0.001)
  }
  for (const s of sides)
    curve(
      p,
      m.gold,
      [
        [0, 0.241, 0],
        [s * 0.066, 0.266, 0],
        [s * 0.052, 0.368, 0],
        [s * 0.031, 0.374, 0],
      ],
      0.006,
    )
}

function table(g, m) {
  const p = group(g, -0.053, floor, 0.478)
  turn(p, m.veneer, [
    [0, 0.191],
    [0.201, 0.191],
    [0.201, 0.214],
    [0.033, 0.214],
    [0.018, 0.24],
    [0.018, 0.591],
    [0.195, 0.596],
    [0.2, 0.612],
    [0.208, 0.679],
    [0.211, 0.691],
    [0, 0.692],
  ])
  turn(p, m.gold, [
    [0.204, 0.604],
    [0.209, 0.623],
    [0.21, 0.625],
    [0.21, 0.679],
    [0.213, 0.683],
    [0.21, 0.693],
    [0.208, 0.694],
  ])
  turn(p, m.pearl, [
    [0.211, 0.625],
    [0.212, 0.679],
  ])
  const top = m.print('/rooms/guerrand50509371.jpg')
  const face = add(p, new T.CircleGeometry(0.205, 48), top, 0, 0.696, 0)
  face.rotation.x = -q
  crop(face.geometry, 0.157, 0.108, 0.609, 0.144)
  for (let j = 0; j < 3; j++) {
    const b = group(p, 0, 0, 0, (j * pi * 2) / 3)
    curve(
      b,
      m.veneer,
      [
        [0, 0.006, 0.222],
        [0, 0.109, 0.173],
        [0, 0.208, 0.177],
        [0, 0.38, 0.186],
        [0, 0.634, 0.196],
      ],
      0.016,
    )
    bead(b, m.gold, 0, 0.018, 0.22, 0.018, 0.021, 0.018)
    turn(
      b,
      m.gold,
      [
        [0.011, 0.526],
        [0.013, 0.58],
        [0.026, 0.603],
        [0.025, 0.675],
      ],
      0,
      0,
      0.192,
    )
  }
  for (let k = 0; k < 48; k++) {
    const b = group(p, 0, 0, 0, (k * pi) / 24)
    block(b, m.gold, 0, 0.712, 0.208, 0.007, 0.035, 0.007)
    if (k % 4 === 0) rosette(b, m.bronze, 0, 0.651, 0.213, 0.017)
  }
  add(p, new T.TorusGeometry(0.208, 0.005, 6, 48), m.gold, 0, 0.725, 0).rotation.x = q
}

function chair(g, m, far) {
  const b = far ? group(g, 0.661, floor, 0.513, -0.673) : group(g, 0.764, floor, 2.396, -2.002)
  const brocade = m.print('/objects/cl010117478.jpg', 0xc3dae2, 6)
  for (const s of sides)
    for (const t of sides) {
      const x = (t < 0 ? 0.256 : 0.309) * s,
        z = t * 0.257
      turn(
        b,
        m.gold,
        [
          [0.011, 0],
          [0.016, 0.026],
          [0.011, 0.03],
          [0.023, 0.199],
          [0.031, 0.214],
          [0.021, 0.224],
          [0.023, 0.281],
        ],
        x,
        0,
        z,
        12,
      )
    }
  function fabric(x, y, z, w, h, d, ax = 0, az = 0) {
    const geo = new T.SphereGeometry(1, 24, 16),
      p = geo.attributes.position,
      uv = geo.attributes.uv
    const soft = (t) => Math.sign(t) * Math.abs(t) ** 0.37
    for (let i = 0; i < p.count; i++) {
      const u = soft(p.getX(i)),
        v = soft(p.getY(i)),
        a = soft(p.getZ(i))
      // Insets of the jacquard on OA 11164/11165. The portrait photograph
      // has a red backdrop immediately above the top rail, outside these bounds.
      if (h > d) uv.setXY(i, 0.217 + 0.076 * u, 0.522 + 0.111 * v)
      else if (w < d * 0.6) uv.setXY(i, 0.775 + 0.076 * a, 0.512 + 0.1 * v)
      else if (Math.abs(a) > 0.91 && Math.abs(v) < 0.84) uv.setXY(i, 0.31 + 0.107 * u, 0.31 + 0.019 * v)
      else uv.setXY(i, 0.781 + 0.079 * u, 0.52 + 0.105 * a)
      p.setXYZ(i, w * u, h * v, d * a)
    }
    geo.computeVertexNormals()
    const o = add(b, geo, brocade, x, y, z)
    o.rotation.x = ax
    o.rotation.z = az
  }
  fabric(0, 0.313, 0.002, 0.345, 0.066, 0.329)
  fabric(0, 0.425, 0.024, 0.332, 0.069, 0.304)
  fabric(0, 0.692, -0.213, 0.302, 0.257, 0.065, -0.31)
  for (const s of sides) {
    const x = s * 0.306
    fabric(x, 0.53, 0, 0.039, 0.159, 0.259, 0.12)
    turn(
      b,
      m.gold,
      [
        [0.025, 0.305],
        [0.028, 0.361],
        [0.021, 0.389],
        [0.019, 0.564],
        [0.03, 0.6],
        [0.02, 0.646],
      ],
      x,
      0,
      0.259,
    )
    curve(
      b,
      m.gold,
      [
        [x, 0.611, 0.28],
        [x, 0.613, 0.01],
        [x, 0.714, -0.195],
        [x * 0.97, 0.958, -0.297],
      ],
      0.012,
    )
    fabric(x, 0.639, 0.088, 0.044, 0.026, 0.16, 0.088)
    curve(
      b,
      m.gold,
      [
        [x, 0.249, 0.266],
        [x, 0.253, -0.161],
        [x * 0.93, 0.497, -0.196],
        [x * 0.97, 0.958, -0.297],
      ],
      0.013,
    )
  }
  for (const [y, z, w] of [
    [0.25, 0.3, 0.312],
    [0.374, 0.31, 0.31],
    [0.956, -0.304, 0.302],
  ]) {
    curve(
      b,
      m.gold,
      [
        [-w, y, z],
        [0, y, z + 0.015],
        [w, y, z],
      ],
      0.012,
    )
    for (let i = -10; i <= 10; i++) bead(b, m.gold, (i * w) / 11, y + 0.011, z + 0.017, 0.006)
  }
}

function harp(g, m) {
  // Digitised neck from the profile in 625-harp.csv. Use the same vertical
  // projection for each pin, then run each string to the sloping soundboard.
  const p = group(g, -0.498, floor, 1.704, 0.827)
  const profile = [
    [329, 383],
    [332, 359],
    [355, 342],
    [401, 369],
    [420, 355],
    [456, 169],
    [499, 77],
    [556, 26],
    [602, 8],
    [647, 21],
    [682, 55],
    [696, 113],
    [673, 190],
    [668, 240],
    [637, 269],
    [634, 333],
    [597, 333],
    [596, 269],
    [585, 175],
    [557, 166],
    [535, 183],
    [501, 231],
    [469, 357],
    [447, 409],
    [405, 432],
    [340, 416],
  ]
  const row = ([x, y]) => [(x - 513) * 0.00188, ((1256 - y) * 1.74) / 1248]
  const neck = profile.map(row)
  const shape = new T.Shape(neck.map(([x, y]) => new T.Vector2(x, y)))
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.082,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2,
  })
  geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
  // Invert the neck tracing to keep the decorative relief and the pin
  // heads aligned to the thickness of the extruded profile.
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(
      i,
      (513 + position.getX(i) / 0.00188) / 960,
      1 - (1256 - (position.getY(i) * 1248) / 1.74) / 1280,
    )
  }
  add(p, geo, m.print('/art/2568s.jpg'), 0, 0, -0.041)
  for (const s of sides)
    curve(
      p,
      m.gold,
      neck.concat([neck[0]]).map(([x, y]) => [x, y, s * 0.045]),
      0.006,
      70,
    )
  const front = group(p, 0.125, 0.136, 0)
  front.rotation.z = -0.056
  turn(
    front,
    m.gold,
    [
      [0.043, 0],
      [0.046, 0.081],
      [0.03, 0.108],
      [0.027, 0.15],
      [0.022, 1.113],
      [0.043, 1.146],
      [0.047, 1.263],
      [0.021, 1.29],
    ],
    0,
    0,
    0,
    20,
  )
  for (let j = 0; j < 8; j++) {
    const t = group(front, 0, 0, 0, (j * pi) / 4)
    curve(
      t,
      m.bronze,
      [
        [0, 0.14, 0.031],
        [0, 1.112, 0.024],
      ],
      0.0026,
      3,
    )
    rosette(t, m.gold, 0, 1.192, 0.044, 0.021)
  }
  const body = group(p, -0.061, 0.11, 0)
  body.rotation.z = 0.271
  turn(
    body,
    m.veneer,
    [
      [0.139, 0],
      [0.144, 0.059],
      [0.125, 0.278],
      [0.086, 0.764],
      [0.046, 1.091],
      [0.035, 1.137],
      [0, 1.142],
    ],
    0,
    0,
    0,
    18,
  )
  for (const s of sides)
    curve(
      body,
      m.gold,
      [
        [0.015, 0.025, s * 0.14],
        [0.014, 0.65, s * 0.096],
        [0.01, 1.101, s * 0.041],
      ],
      0.005,
    )
  for (let j = 0; j < 7; j++) {
    const y = 0.12 + 0.13 * j,
      z = 0.14 - 0.081 * y
    rosette(body, m.bronze, 0.012, y, z, 0.022)
    for (const k of sides)
      bead(body, m.gold, 0.012 + k * 0.023, y + 0.033, z - 0.002, 0.007, 0.029, 0.005).rotation.z = -0.68 * k
  }
  const pins = new T.CatmullRomCurve3(
    neck
      .slice(18, 26)
      .reverse()
      .map(([x, y]) => new T.Vector3(x, y, 0)),
  )
  for (let j = 0; j < 40; j++) {
    const t = j / 39
    const pin = pins.getPointAt(0.038 + 0.909 * t)
    const a = [pin.x, pin.y + 0.032, 0]
    curve(
      p,
      j % 7 === 0 ? m.red : m.wire,
      [a, [-0.238 + 0.307 * t, 1.12 - 0.919 * t, 0]],
      j % 7 === 0 ? 0.0013 : 0.00081,
      1,
    )
    bead(p, m.gold, a[0], a[1], 0.048, 0.004, 0.004, 0.011)
  }
  for (const s of sides) {
    bead(p, m.gold, 0.237, 1.52, 0.062 * s, 0.068, 0.121, 0.046)
    bead(p, m.gold, 0.274, 1.489, 0.101 * s, 0.033, 0.047, 0.023)
    for (let i = 0; i < 6; i++)
      bead(p, m.bronze, 0.196 + i * 0.018, 1.565, 0.089 * s, 0.014, 0.065, 0.019).rotation.z = 0.32
  }
  turn(
    p,
    m.veneer,
    [
      [0, 0.03],
      [0.205, 0.032],
      [0.213, 0.095],
      [0.176, 0.148],
      [0, 0.163],
    ],
    0,
    0,
    0,
    12,
  )
  turn(p, m.gold, [
    [0.203, 0.032],
    [0.215, 0.045],
    [0.215, 0.064],
    [0.2, 0.071],
  ])
  for (let k = 0; k < 8; k++) {
    const j = group(p, 0, 0, 0, pi * (0.29 + k * 0.153))
    block(j, m.bronze, 0, 0.033, 0.197, 0.014, 0.012, 0.093)
    bead(j, m.gold, 0, 0.022, 0.243, 0.011, 0.017, 0.022)
  }
}
export function guerrandObject(scene, w, texture) {
  const g = new T.Group(),
    m = guerrandFinish(texture)
  if (w.id === 2566) {
    roomSkin(g, m, texture)
    for (const [i, site] of guerrandPairs.entries()) {
      const item = new T.Group(),
        first = i % 2 === 0
      if (i < 2) chair(item, m, first)
      else if (i < 4) commode(item, m, true, first)
      else wallLight(item, m, first ? -1 : 1)
      install(scene, item, site)
    }
  }
  if (w.id === 2567) chandelier(g, m)
  if (w.id === 2568) harp(g, m)
  if (w.id === 2569) clock(g, m)
  if (w.id === 2570) commode(g, m, false)
  if (w.id === 2571) table(g, m)
  return install(scene, g, w)
}
