import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import { label } from '../egypt/egyptLabel.js'
import { thiniteOrigin, thiniteBounds, thiniteSets } from './thinite.js'
import { finish634 } from './thiniteFinish.js'
const [X, Z] = thiniteOrigin
const pi = Math.PI,
  sides = [-1, 1]

// Front outline in source image pixels. A separate cap preserves the museum
// photograph without projecting it a second time onto the sides and back.
function slab(g, stone, surface, outline, iw, ih, width, height, depth) {
  const xs = outline.map((p) => p[0]),
    ys = outline.map((p) => p[1])
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys)
  const shape = new T.Shape(
    outline.map(
      ([x, y]) => new T.Vector2(width * ((x - x0) / (x1 - x0) - 0.5), height * (0.5 - (y - y0) / (y1 - y0))),
    ),
  )
  const solid = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  add(g, solid, stone, 0, 0, -depth)
  const face = new T.ShapeGeometry(shape),
    { uv, position } = face.attributes
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      (x0 + (0.5 + position.getX(i) / width) * (x1 - x0)) / iw,
      1 - (y0 + (0.5 - position.getY(i) / height) * (y1 - y0)) / ih,
    )
  add(g, face, surface, 0, 0, 0.0008)
}
export function thiniteObject(scene, w, tex) {
  const m = finish634(tex),
    surface = m.surface(tex('/art/' + w.id + 's.jpg', 1500))
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (w.id === 2684) {
    slab(
      g,
      m.stone,
      surface,
      [
        [22, 43],
        [27, 36],
        [40, 26],
        [56, 19],
        [84, 10],
        [109, 7],
        [138, 8],
        [165, 11],
        [194, 17],
        [211, 21],
        [213, 130],
        [211, 229],
        [202, 234],
        [211, 238],
        [211, 422],
        [26, 422],
        [24, 382],
        [33, 346],
        [40, 320],
        [39, 299],
        [32, 259],
        [33, 245],
        [41, 233],
        [33, 213],
        [23, 153],
      ],
      248,
      750,
      w.width,
      w.height,
      0.25,
    )
    const foot = group(g, 0, -w.height / 2 - 0.513, 0.001)
    slab(
      foot,
      m.stone,
      surface,
      [
        [26, 424],
        [210, 424],
        [212, 738],
        [187, 741],
        [44, 740],
        [29, 738],
      ],
      248,
      750,
      0.642,
      1.026,
      0.25,
    )
  } else
    slab(
      g,
      m.stone,
      surface,
      [
        [90, 104],
        [93, 76],
        [104, 65],
        [128, 59],
        [211, 60],
        [283, 64],
        [434, 61],
        [488, 65],
        [621, 63],
        [641, 71],
        [650, 108],
        [648, 234],
        [651, 274],
        [647, 393],
        [629, 406],
        [303, 402],
        [111, 402],
        [94, 398],
      ],
      751,
      490,
      w.width,
      w.height,
      0.1,
    )
  const targets = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      targets.push(o)
    }
  })
  return targets
}
function shell(g, m) {
  panel(g, m.floor, 0.07, 0.009, -3.73, 10.72, 7.56).rotation.x = -pi / 2
  panel(g, m.floor, 0, 0.009, 0.257, 2.65, 0.415).rotation.x = -pi / 2
  panel(g, m.ceiling, 0.07, 7.21, -3.72, 10.72, 7.54).rotation.x = pi / 2
  for (const s of sides) {
    const x = s * 3.317
    block(g, m.wall, x, 3.61, -7.242, 3.984, 7.22, 0.08)
    block(g, m.oak, x, 0.075, -7.18, 3.984, 0.15, 0.06)
    block(g, m.wall, s * 1.441, 3.604, -7.64, 0.224, 7.21, 0.8)
    block(g, m.wall, s * 1.475, 3.6, -0.114, 0.288, 7.2, 0.94)
    block(g, m.oak, s * 1.479, 0.071, -0.123, 0.294, 0.14, 0.95)
  }
  block(g, m.wall, 0, 6.05, -7.61, 2.664, 2.3, 0.807)
  block(g, m.wall, 0, 6.269, 0.17, 2.666, 1.898, 1.538)
  for (const s of sides) block(g, m.wall, s * 1.47, 2.66, 0.646, 0.286, 5.32, 0.588)
  block(g, m.wall, 5.304, 3.61, -3.67, 0.16, 7.22, 7.18)
  block(g, m.oak, 5.212, 0.077, -3.68, 0.045, 0.15, 7.1)
  block(g, m.wall, 3.45, 3.61, -0.279, 3.69, 7.22, 0.28)
  block(g, m.oak, 3.45, 0.076, -0.438, 3.69, 0.15, 0.04)
  for (const [x, y, w, h] of [
    [-3.442, 5.105, 3.7, 4.21],
    [-3.442, 0.447, 3.7, 0.894],
    [-5.04, 1.947, 0.48, 2.106],
  ]) {
    block(g, m.wall, x, y, -0.384, w, h, 0.44)
  }
  block(g, m.oak, -3.448, 0.089, -0.606, 3.68, 0.176, 0.034)
  label(g, m, '634', -1.923, 3.782, -0.613, 0.43, 0.267, true)
}
function windowBay(g, m) {
  // West wall and deep reveal. The blind, sill and radiator are separate
  // surfaces so their overlaps change with the visitor's eye position.
  const w = group(g, -5.13, 0, -3.35, pi / 2)
  for (const [x, y, width, h] of [
    [-2.311, 3.606, 1.811, 7.212],
    [2.67, 3.606, 2.506, 7.212],
    [0, 6.352, 2.847, 1.72],
    [0, 0.511, 2.845, 1.022],
  ])
    block(w, m.wall, x, y, 0.037, width, h, 0.257)
  block(w, m.blind, 0, 3.269, -0.011, 2.866, 4.529, 0.025)
  for (const y of [1.033, 4.016, 5.493]) block(w, m.chrome, 0, y, 0.031, 2.845, 0.047, 0.075)
  for (const s of sides) {
    block(w, m.chrome, s * 1.399, 3.283, 0.022, 0.034, 4.5, 0.06)
    block(w, m.oak, s * 1.334, 0.216, 0.169, 0.045, 0.419, 0.312)
    block(w, m.oak, s === 1 ? 2.67 : -2.311, 0.075, 0.178, s === 1 ? 2.506 : 1.811, 0.15, 0.037)
  }
  block(w, m.oak, 0, 0.418, 0.167, 2.73, 0.058, 0.324)
  block(w, m.chrome, 0, 0.723, 0.185, 2.23, 0.476, 0.041)
  for (let i = -25; i <= 25; i++) block(w, m.ivory, i * 0.043, 0.712, 0.216, 0.035, 0.402, 0.027)
  for (const y of [0.497, 0.953]) block(w, m.ivory, 0, y, 0.215, 2.24, 0.037, 0.03)
  block(w, m.edge, 0.365, 0.552, 0.246, 0.026, 0.982, 0.023)
  block(w, m.chrome, -1.339, 3.167, 0.077, 0.009, 4.22, 0.009)
  block(g, m.edge, -3.96, 0.015, -1.827, 1.135, 0.009, 0.39)
  for (let i = -12; i <= 12; i++) block(g, m.chrome, -3.96, 0.021, -1.827 + i * 0.015, 1.08, 0.004, 0.005)
}
function south(g, m, small) {
  block(g, m.back, -3.207, 1.991, -0.212, 3.223, 2.03, 0.049)
  block(g, m.chrome, -3.207, 0.946, -0.412, 3.225, 0.105, 0.39)
  block(g, m.ivory, -3.207, 1.003, -0.412, 3.225, 0.012, 0.39)
  block(g, m.edge, -2.574, 0.951, -0.615, 0.692, 0.114, 0.026)
  block(g, m.strip, -3.207, 2.985, -0.45, 3.172, 0.033, 0.107)
  panel(g, m.glass, -2.572, 1.995, -0.586, 1.897, 1.975)
  for (const s of sides) {
    block(g, m.rim, -2.572 + s * 0.95, 2, -0.587, 0.005, 1.988, 0.008)
    block(g, m.edge, -2.572 + s * 0.299, 2.941, -0.593, 0.041, 0.13, 0.034)
    block(g, m.chrome, -2.571 + s * 0.169, 1.391, -0.293, 0.035, 0.013, 0.133)
    block(g, m.chrome, -4.19 + s * 0.586, 1.272, -0.365, 0.009, 0.528, 0.009)
  }
  block(g, m.edge, -4.19, 0.95, -0.432, 1.222, 0.116, 0.376)
  block(small, m.back, -4.19, 1.601, -0.25, 1.173, 1.178, 0.018)
  panel(g, m.glass, -4.19, 1.601, -0.608, 1.195, 1.189)
  panel(g, m.glass, -4.19, 1.362, -0.443, 1.171, 0.32).rotation.x = pi / 2
  for (const s of sides) {
    panel(g, m.glass, -4.19 + s * 0.595, 1.601, -0.438, 0.34, 1.189).rotation.y = pi / 2
    for (const z of [-0.61, -0.269]) block(g, m.rim, -4.19 + s * 0.596, 1.601, z, 0.012, 1.203, 0.012)
    block(g, m.rim, -4.19, 2.197, -0.44 + s * 0.171, 1.203, 0.018, 0.016)
    block(g, m.rim, -4.19 + s * 0.596, 2.197, -0.44, 0.016, 0.018, 0.344)
  }
  block(g, m.rim, -4.19, 1.36, -0.599, 1.175, 0.005, 0.006)
  // Silhouettes in the small glazed case at right of the plate. The whole
  // group opens the room listing; no assignment to case 3 is documented.
  for (const s of sides) {
    const x = -3.907 + s * 0.105
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x - s * 0.061, 1.266, -0.443),
      new T.Vector3(x, 1.245, -0.443),
      new T.Vector3(x + s * 0.055, 1.236, -0.443),
    ])
    add(small, new T.TubeGeometry(curve, 12, 0.012, 8, false), m.ivory)
    block(small, m.chrome, x, 1.141, -0.443, 0.004, 0.254, 0.004)
    block(small, m.ivory, -4.25 + s * 0.068, 1.072, -0.449, 0.026, 0.117, 0.026)
    add(small, new T.SphereGeometry(0.019, 8, 8), m.stone, -4.25 + s * 0.068, 1.14, -0.449)
  }
}

function partition(g, m, cabinet, study, photo) {
  block(g, m.wall, 1.958, 2.731, -4.39, 0.548, 0.43, 5.74)
  block(g, m.wall, 1.958, 0.447, -4.39, 0.548, 0.894, 5.74)
  block(g, m.oak, 1.679, 0.066, -4.39, 0.027, 0.136, 5.736)
  for (const [a, b] of [
    [-7.255, -7.05],
    [-5.13, -3.198],
    [-1.792, -1.52],
  ])
    block(g, m.wall, 1.958, 1.705, (a + b) / 2, 0.548, 1.63, b - a)
  block(g, m.wall, 2.161, 1.688, -4.389, 0.137, 1.718, 5.707)
  for (const [z, width] of [
    [-6.09, 1.92],
    [-2.495, 1.406],
  ]) {
    const front = z < -5 ? cabinet : g
    block(front, m.back, 2.069, 1.74, z, 0.048, 1.666, width)
    panel(g, m.glass, 1.696, 1.73, z, width, 1.545).rotation.y = -pi / 2
    block(g, m.edge, 1.854, 0.941, z, 0.342, 0.102, width)
    block(g, m.ivory, 1.871, 0.996, z, 0.344, 0.011, width)
    block(g, m.strip, 1.877, 2.509, z, 0.121, 0.012, width - 0.041)
    for (const s of sides) {
      block(g, m.rim, 1.696, 1.736, z + s * (width * 0.5 - 0.012), 0.008, 1.568, 0.005)
      block(g, m.edge, 1.697, 2.452, z + s * (width * 0.5 - 0.107), 0.027, 0.135, 0.036)
    }
  }
  const title = group(g, 1.692, 2.351, -6.09, pi / 2)
  label(title, m, '2. Stèles de particuliers enterrés autour du roi Serpent', 0, 0, 0, 1.657, 0.12)
  const profiles = [
    [
      [71, 235],
      [94, 229],
      [126, 235],
      [141, 246],
      [145, 283],
      [134, 361],
      [115, 384],
      [82, 372],
      [71, 358],
      [68, 321],
    ],
    [
      [194, 267],
      [211, 271],
      [234, 282],
      [238, 321],
      [225, 367],
      [212, 376],
      [193, 371],
      [184, 324],
      [185, 286],
    ],
    [
      [78, 475],
      [105, 465],
      [125, 469],
      [135, 484],
      [126, 552],
      [117, 599],
      [98, 615],
      [80, 604],
      [69, 516],
    ],
    [
      [177, 483],
      [201, 472],
      [232, 481],
      [240, 502],
      [232, 553],
      [210, 597],
      [191, 599],
      [177, 581],
      [165, 513],
    ],
  ]
  // This is a group trace of CD201291. Plate pixels, not the ARKs of
  // visually similar stelae, define these four outlines.
  for (const [i, points] of profiles.entries()) {
    const z = i % 2 ? -5.65 : -6.45,
      y = i >= 2 ? 1.363 : 1.985
    const [width, height] = [
      [0.318, 0.358],
      [0.248, 0.291],
      [0.267, 0.355],
      [0.314, 0.338],
    ][i]
    slab(
      group(cabinet, 1.929, y, z, -pi / 2),
      m.stone,
      photo,
      points.map(([x, y]) => [x, y + 290]),
      2200,
      1462,
      width,
      height,
      0.115,
    )
    for (const s of sides) block(cabinet, m.edge, 1.967, y + s * height * 0.499, z, 0.128, 0.012, 0.023)
  }
  // Glass box and two horizontal clamps around the large stele.
  block(g, m.chrome, 1.275, 0.011, -4.127, 0.811, 0.009, 1.015)
  panel(g, m.glass, 0.891, 1.495, -4.127, 0.997, 2.966).rotation.y = -pi / 2
  for (const s of sides) {
    const d = -4.127 + s * 0.5
    block(g, m.rim, 0.891, 1.495, d, 0.006, 2.963, 0.005)
    block(g, m.edge, 1.385, 1.608, -4.127 + s * 0.344, 0.59, 0.036, 0.013)
    block(g, m.edge, 1.09, 1.608, -4.127 + s * 0.324, 0.016, 0.036, 0.06)
  }
  block(g, m.rim, 0.891, 0.023, -4.127, 0.029, 0.02, 1.013)
  block(g, m.ivory, 1.654, 1.258, -4.91, 0.033, 0.126, 0.221)
  block(g, m.chrome, 1.647, 1.19, -4.91, 0.043, 0.008, 0.231)
  // Shared study-gallery access. No assigned individual or numbered shelves.
  block(study, m.study, 2.233, 1.473, -4.392, 0.01, 2.876, 5.67)
  panel(g, m.glass, 2.248, 1.537, -4.392, 5.664, 2.588).rotation.y = pi / 2
  for (const y of [0.212, 2.854]) block(g, m.edge, 2.234, y, -4.392, 0.057, 0.042, 5.671)
  for (let j = -2; j <= 2; j++) block(g, m.rim, 2.253, 1.54, -4.392 + j * 1.409, 0.029, 2.654, 0.013)
  const header = group(g, 2.252, 2.46, -4.392, -pi / 2)
  label(header, m, 'Galerie d’étude', 0, 0, 0, 0.935, 0.094)
}
export function thiniteRoom(scene, cuts, texture) {
  for (const [a, b, c, d] of thiniteBounds)
    cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!texture) return
  const m = finish634(texture),
    g = new T.Group()
  const cases = thiniteSets.map(() => new T.Group())
  shell(g, m)
  windowBay(g, m)
  south(g, m, cases[1])
  partition(g, m, cases[0], cases[2], m.surface(texture('/rooms/thiniteCD201291.jpg', 2200)))
  for (const [i, visitor] of cases.entries()) {
    visitor.traverse((o) => {
      if (o.isMesh) o.userData.roomCase = thiniteSets[i]
    })
    visitor.position.set(X, 0, Z)
    scene.add(visitor)
  }
  batch(
    g,
    Object.values(m).filter((mat) => mat.isMaterial),
  )
  g.traverse((o) => {
    if (o.material === m.glass) {
      o.renderOrder = 4
      o.raycast = () => {}
    }
  })
  g.position.set(X, 0, Z)
  scene.add(g)
}
