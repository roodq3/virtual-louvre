import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block } from '../ramesside/ramessideScene.js'
import { bead, turn, curve, rosette } from '../rocaille/rocaille.js'
import { materials609 } from './landauFinish.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
const ring = (g, m, x, y, z, r, t) => add(g, new T.TorusGeometry(r, t, 7, 40), m, x, y, z)
const shaft = (g, m, x, y, z, r, h, b = r) => add(g, new T.CylinderGeometry(r, b, h, 16), m, x, y, z)
function strut(g, m, a, b, r) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const k = shaft(g, m, ...start.clone().lerp(end, 0.5).toArray(), r, end.distanceTo(start))
  k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
  return k
}
// The front caps follow the contour in the museum plate. Pixel-to-metre
// transforms are shared by cap and sidewall so the contour survives yaw.
function relief(
  g,
  texture,
  id,
  edge,
  points,
  [width, height, cx, cy, sx, sy],
  front,
  depth,
  color = 0xffffff,
) {
  const path = new T.Shape(points.map(([u, v]) => new T.Vector2((u - cx) * sx, (cy - v) * sy)))
  const side = new T.ExtrudeGeometry(path, { depth, bevelEnabled: false })
  // Keep only the back and rim. Coplanar front caps can hide the
  // photograph at the doorway on machines with 16-bit depth buffers.
  const rim = []
  const normal = side.getAttribute('normal')
  for (let i = 0; i < normal.count; i += 3) {
    if (normal.getZ(i) < 0.5) rim.push(i, i + 1, i + 2)
  }
  side.clearGroups()
  side.setIndex(rim)
  add(g, side, edge, 0, 0, front - depth)
  const face = new T.ShapeGeometry(path),
    { position, uv } = face.attributes
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (position.getX(i) / sx + cx) / width, 1 - (cy - position.getY(i) / sy) / height)
  add(g, face, mat({ map: texture('/art/' + id + '.jpg', 1280), color }), 0, 0, front)
}
function creation(g, m, texture) {
  // The lowest relief point meets the foot on the marble stand.
  g = group(g, 0, -0.292, 0)
  const scale = [400, 595, 206, 354, 0.00271, 0.00256]
  const side = m.gold.clone()
  relief(
    g,
    texture,
    2213,
    side,
    [
      [39, 569],
      [48, 539],
      [73, 516],
      [55, 492],
      [56, 466],
      [86, 451],
      [82, 427],
      [62, 411],
      [78, 389],
      [74, 332],
      [130, 328],
      [141, 293],
      [119, 267],
      [108, 249],
      [139, 215],
      [156, 179],
      [225, 179],
      [254, 215],
      [289, 161],
      [301, 176],
      [297, 187],
      [305, 204],
      [298, 225],
      [276, 238],
      [269, 261],
      [291, 275],
      [305, 312],
      [318, 327],
      [310, 348],
      [323, 369],
      [326, 404],
      [348, 416],
      [342, 435],
      [372, 446],
      [365, 485],
      [353, 494],
      [348, 542],
      [378, 567],
      [353, 573],
      [97, 576],
    ],
    scale,
    0.17,
    0.305,
  )
  turn(
    g,
    m.bronze,
    [
      [0, -0.577],
      [0.407, -0.577],
      [0.457, -0.559],
      [0.453, -0.543],
      [0.422, -0.538],
      [0, -0.535],
    ],
    0,
    0,
    0,
    48,
  ).scale.z = 0.81
  bead(g, m.steel, -0.007, -0.206, 0.026, 0.215, 0.18, 0.141)
  for (let i = 0; i < 15; i++) {
    const a = (pi * 2 * i) / 15
    const x = Math.sin(a) * 0.177,
      z = 0.092 * Math.cos(a)
    curve(
      g,
      i % 3 ? m.steel : m.ink,
      [
        [x, -0.231, z],
        [1.33 * x, -0.318, 1.26 * z],
        [1.88 * x, -0.392, 1.52 * z],
        [2.15 * x, -0.559, 1.75 * z],
      ],
      0.012 + (i % 3) * 0.006,
    )
  }
  bead(g, m.ink, 0, -0.406, 0, 0.362, 0.145, 0.164)
  const sun = group(g, -0.084, 0.508, 0.198)
  for (let i = 0; i < 24; i++) {
    const a = (pi * 2 * i) / 24,
      ray = group(sun, 0, 0, -0.074)
    ray.rotation.z = a
    const len = i === 11 ? 0.505 : 0.196 + 0.084 * Math.sin(i * 1.73) ** 2
    for (const s of [-1, 0, 1]) {
      const h = len * (1 - 0.111 * Math.abs(s))
      const beam = shaft(ray, s ? m.bronze : m.brass, s * 0.023, h * 0.5 + 0.079, 0, 0.008, h, 0.014)
      beam.rotation.z = -s * 0.076
    }
  }
  relief(
    g,
    texture,
    2213,
    side,
    [
      [91, 118],
      [98, 93],
      [123, 102],
      [134, 79],
      [158, 84],
      [178, 126],
      [205, 154],
      [230, 210],
      [250, 195],
      [275, 203],
      [266, 237],
      [238, 259],
      [212, 253],
      [197, 221],
      [188, 253],
      [165, 244],
      [157, 269],
      [129, 272],
      [102, 253],
      [112, 225],
      [153, 184],
      [144, 153],
      [114, 152],
    ],
    scale,
    0.209,
    0.104,
  )
  for (const [x, y, r, z] of [
    [-0.085, 0.508, 0.084, 0.233],
    [0.121, 0.087, 0.106, 0.195],
    [-0.155, 0.094, 0.041, 0.19],
  ]) {
    const disk = shaft(g, m.bronze, x, y, z, r, 0.066)
    disk.rotation.x = q
    ring(g, m.brass, x, y, z + 0.034, r, 0.007)
    const u = 206 + x / 0.00271,
      v = 354 - y / 0.00256
    const pts = Array.from({ length: 48 }, (_, i) => [
      u + (Math.cos((pi * i) / 24) * r) / 0.00271,
      v + (Math.sin((pi * i) / 24) * r) / 0.00256,
    ])
    relief(g, texture, 2213, side, pts, scale, z + 0.035, 0.006)
    bead(g, m.gold, x, y, z + 0.038, 0.007)
  }
}
function consoleBase(g, m, texture) {
  block(g, m.marble, 0, -0.418, 0, 0.789, 0.054, 0.584)
  block(g, m.gold, 0, -0.38, 0, 0.805, 0.025, 0.61)
  turn(
    g,
    m.gold,
    [
      [0, -0.369],
      [0.161, -0.369],
      [0.174, -0.342],
      [0.122, -0.31],
      [0.094, -0.159],
      [0.066, -0.094],
      [0, -0.056],
    ],
    0,
    0,
    0,
    36,
  )
  for (let i = 0; i < 24; i++) {
    const a = (i * pi) / 12
    strut(
      g,
      m.brass,
      [0.114 * Math.cos(a), -0.305, 0.114 * Math.sin(a)],
      [0.086 * Math.cos(a), -0.141, 0.086 * Math.sin(a)],
      0.008,
    )
  }
  for (const s of sign) {
    const x = 0.122 * s
    curve(
      g,
      m.gold,
      [
        [x, -0.27, 0.0],
        [x * 0.26, -0.171, 0.163],
        [-x, -0.019, 0.013],
        [-x, 0.27, 0],
        [-s * 0.317, 0.344, 0.03],
      ],
      0.067,
    )
    for (const z of [-0.18, 0.06]) {
      curve(
        g,
        m.gold,
        [
          [s * 0.109, 0.031, 0.071],
          [s * 0.178, 0.205, z],
          [s * 0.34, 0.282, z],
          [s * 0.363, 0.366, z],
        ],
        0.026,
      )
      rosette(g, m.brass, s * 0.233, 0.34, z + 0.036, 0.053)
    }
    bead(g, m.gold, 0.092 * s, 0.325, 0.096, 0.071, 0.091, 0.083)
  }
  block(g, m.gold, 0, 0.418, 0, 0.802, 0.052, 0.607)
  for (const y of [0.397, 0.437]) block(g, m.brass, 0, y, 0.3, 0.804, 0.009, 0.015)
  relief(
    g,
    texture,
    2214,
    m.bronze.clone(),
    [
      [96, 234],
      [106, 227],
      [129, 230],
      [143, 220],
      [192, 218],
      [208, 233],
      [200, 244],
      [201, 253],
      [207, 268],
      [220, 267],
      [221, 246],
      [212, 232],
      [221, 216],
      [246, 220],
      [261, 230],
      [270, 218],
      [303, 225],
      [305, 247],
      [319, 226],
      [328, 229],
      [311, 258],
      [295, 267],
      [278, 266],
      [271, 293],
      [259, 301],
      [257, 326],
      [239, 349],
      [249, 364],
      [246, 390],
      [270, 411],
      [263, 420],
      [245, 413],
      [232, 388],
      [211, 386],
      [199, 381],
      [192, 399],
      [176, 420],
      [164, 412],
      [173, 401],
      [189, 387],
      [187, 353],
      [188, 343],
      [173, 319],
      [173, 299],
      [143, 281],
      [142, 267],
      [116, 259],
    ],
    [400, 532, 214, 333, 0.00345, 0.00355],
    0.217,
    0.136,
    0xffbf53,
  )
}
function inlay(g, m, texture) {
  const top = group(g, 0, 0, 0)
  top.rotation.x = -q
  relief(
    top,
    texture,
    2215,
    m.bronze.clone(),
    [
      [11, 20],
      [365, 20],
      [365, 46],
      [360, 66],
      [364, 193],
      [360, 205],
      [349, 214],
      [337, 234],
      [325, 240],
      [207, 236],
      [119, 236],
      [54, 241],
      [42, 235],
      [30, 218],
      [16, 207],
      [12, 191],
      [17, 61],
      [11, 46],
    ],
    [380, 253, 188, 130, 1.09 / 354, 0.67 / 221],
    0.018,
    0.036,
  )
}
function dividers(g, m, i, w) {
  const first = i === 0,
    r = first ? 0.0125 : 0.011,
    h = w.length
  ring(g, m.steel, 0, 0, 0, r, 0.003)
  if (first) bead(g, m.steel, 0, 0, 0, r)
  for (const s of sign) {
    const x = s * (first ? 0.083 : 0.019)
    strut(g, m.steel, [0.007 * s, -r, 0], [x, -h + r, 0], first ? 0.004 : 0.0019)
    if (first) {
      strut(g, m.bronze, [0.016 * s, -0.044, 0], [0.045 * s, -0.094, 0], 0.009)
      for (let k = 0; k < 4; k++) bead(g, m.ink, s * (0.016 + 0.009 * k), -0.045 - 0.016 * k, 0.008, 0.003)
    }
  }
  if (first)
    curve(
      g,
      m.gold,
      [
        [0.104, -0.01, -0.009],
        [0.087, -0.066, -0.009],
        [0.034, -0.095, -0.009],
        [-0.04, -0.091, -0.009],
      ],
      0.005,
    )
  else strut(g, m.steel, [0, -0.006, -0.001], [0, 0.006, -0.001], 0.0018)
}
function ruler(g, m, w, i) {
  if (i === 1) {
    g = group(g, 0, -0.026, 0)
    for (const s of sign) {
      block(g, m.ink, 0.038 * s, 0.026 * s, 0, 0.242, 0.018, 0.006)
      const x = 0.061 * s
      strut(g, m.gold, [x - 0.013, -0.026, 0.005], [x + 0.013, 0.026, 0.005], 0.0045)
      for (const t of sign) bead(g, m.steel, x + t * 0.013, 0.026 * t, 0.009, 0.004)
    }
    bead(g, m.bronze, 0.061, 0.026, 0, 0.004)
  } else if (i === 19) {
    for (const s of sign) strut(g, m.gold, [0, 0.068, 0], [s * 0.135, -0.069, 0], 0.006)
    block(g, m.bronze, 0, 0, 0, 0.132, 0.007, 0.006)
    bead(g, m.gold, 0, 0.066, 0, 0.011)
  } else {
    const len = i === 10 ? 0.142 : w.length,
      h = i === 10 ? 0.018 : Math.max(0.005, w.width)
    const body = i === 10 ? group(g, len * 0.44, 0, 0) : g
    block(body, m.steel, 0, 0, 0, len, h, 0.005)
    if (i === 10) block(g, m.steel, 0, 0.07, 0, h, 0.142, 0.005)
    else bead(body, m.gold, -0.45 * len, 0, 0.004, 0.003)
    for (let j = 1; j < 28; j++) {
      const t = j % 5 ? 0.32 : 0.66
      block(body, m.ink, (j / 28 - 0.5) * len, h * (1 - t) * 0.5, 0.0026, 0.00055, h * t, 0.0004)
    }
  }
}
function pen(g, m, i, len) {
  if (i > 6) g.rotation.z = -q
  const metal = i > 6 ? m.steel : m.brass
  shaft(g, metal, 0, 0.084 * len, 0, 0.004, len * 0.694)
  shaft(g, m.steel, 0, -0.36 * len, 0, 0.002, 0.275 * len, 0.0007)
  for (const f of [0.39, 0.43, -0.24, -0.21]) shaft(g, m.bronze, 0, f * len, 0, 0.0053, 0.003)
  bead(g, metal, 0, 0.462 * len, 0, 0.0044, 0.037 * len, 0.0044)
}
function boxed(g, m, i) {
  const width = [0.29, 0.277, 0.298, 0.197, 0.166][i - 14],
    h = i < 16 ? 0.043 : 0.045
  const tray = group(g, 0, -0.018, -0.047)
  tray.rotation.x = 0.19
  block(tray, m.dark, 0, -0.012, 0, width, 0.019, 0.151)
  block(tray, m.cloth, 0, -0.001, 0, width, 0.005, 0.151)
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * width * 0.133,
      z = 0.038 + 0.005 * (j % 2)
    strut(tray, j % 2 ? m.steel : m.brass, [x - z * 0.28, 0.006, -z], [x, 0.006, z], 0.003)
    bead(tray, m.gold, x - z * 0.28, 0.006, -z, 0.004)
    if (j % 2 === 0) strut(tray, m.steel, [x - z * 0.28, 0.006, -z], [x - 0.019, 0.006, z], 0.002)
  }
  const shell = group(g, 0, 0, i === 15 ? -0.062 : 0)
  const leather = i === 15 ? m.red : m.walnut
  block(shell, leather, 0, 0.002, 0, width * 0.48, h * 0.69, 0.035)
  block(shell, m.bronze, 0, 0.005, 0.018, width * 0.48, 0.002, 0.002)
  block(shell, m.gold, 0, 0, 0.019, 0.013, 0.009, 0.003)
}

function prisms(g, m, i) {
  if (i === 20) {
    turn(g, m.ink, [
      [0, -0.365],
      [0.073, -0.365],
      [0.07, -0.352],
      [0.052, -0.347],
      [0.045, -0.325],
      [0.013, -0.322],
      [0.01, -0.141],
      [0, -0.14],
    ])
    for (const y of [-0.331, -0.199, -0.145]) shaft(g, m.brass, 0, y, 0, 0.019, 0.011)
    block(g, m.ink, 0, -0.143, 0, 0.337, 0.009, 0.041)
    ring(g, m.gold, 0, -0.168, 0.013, 0.015, 0.003)
    for (const s of sign) {
      strut(g, m.ink, [s * 0.102, -0.15, 0], [s * 0.08, 0.0, 0], 0.006)
      block(g, m.steel, s * 0.069, -0.005, 0, 0.021, 0.021, 0.035)
    }
    shaft(g, m.steel, 0, -0.002, 0, 0.014, 0.14).rotation.z = q
  } else if (i === 21) {
    shaft(g, m.blue, 0, 0, 0, 0.023, 0.156).rotation.z = q
    for (const s of sign) {
      block(g, m.steel, s * 0.075, 0, 0, 0.015, 0.043, 0.035)
      ring(g, m.steel, s * 0.087, 0, 0, 0.008, 0.0015)
    }
  } else {
    block(g, m.ink, 0, -0.014, 0, 0.082, 0.091, 0.057)
    for (const t of sign) {
      block(g, m.steel, 0, -0.014 + 0.035 * t, 0, 0.084, 0.024, 0.059)
      for (let a = -3; a <= 3; a++)
        bead(g, m.steel, a * 0.011, -0.014 + 0.024 * t, 0.029, 0.005, 0.008, 0.002)
    }
    ring(g, m.steel, 0, 0.035, 0, 0.012, 0.0014)
  }
}
function microscope(g, m, i) {
  if (i === 23) {
    block(g, m.gold, 0, -0.137, 0, 0.075, 0.009, 0.053)
    shaft(g, m.steel, 0, -0.059, 0, 0.003, 0.156)
    block(g, m.gold, 0, 0, 0, 0.041, 0.05, 0.006)
    for (const s of sign) ring(g, m.ink, 0, 0, 0.006, 0.011 + s * 0.002, 0.002)
    strut(g, m.brass, [0, 0, 0], [0.038, 0, 0.012], 0.002)
    bead(g, m.steel, 0.041, 0.001, 0.012, 0.013, 0.014, 0.003)
    return
  }
  if (i === 24) {
    block(g, m.base, 0, -0.103, 0, 0.068, 0.022, 0.078)
    turn(g, m.ink, [
      [0, -0.092],
      [0.019, -0.092],
      [0.015, -0.085],
      [0.01, -0.082],
      [0.011, -0.046],
      [0.017, -0.045],
      [0.017, -0.011],
      [0.014, -0.009],
      [0.013, 0.002],
      [0, 0.003],
    ])
    for (const y of [-0.082, -0.045, -0.042, -0.012, -0.006]) shaft(g, m.bronze, 0, y, 0, 0.0178, 0.0015)
    return
  }
  const big = i === 26,
    bottom = big ? -0.249 : -0.089
  if (!big) block(g, m.cloth, 0, bottom - 0.099, -0.016, 0.147, 0.122, 0.155)
  else {
    for (let j = 0; j < 4; j++)
      block(
        g,
        j % 2 ? m.jade : m.gold,
        0,
        bottom + 0.011 + j * 0.016,
        0,
        0.175 - 0.009 * j,
        0.02,
        0.141 - 0.002 * j,
      )
    bead(g, m.gold, 0, bottom + 0.034, 0.079, 0.009)
  }
  const low = big ? -0.177 : bottom,
    h = big ? -0.035 : -0.009
  for (let k = 0; k < 3; k++) {
    const a = ((k * 2 + 1) * pi) / 3,
      x = Math.sin(a),
      z = Math.cos(a)
    curve(
      g,
      m.brass,
      [
        [0.059 * x, low, 0.062 * z],
        [0.053 * x, low + 0.03, 0.056 * z],
        [0.029 * x, h - 0.012, 0.029 * z],
        [0.032 * x, h, 0.032 * z],
      ],
      0.004,
    )
  }
  for (const y of [low, h]) shaft(g, m.gold, 0, y, 0, 0.058, 0.007)
  const lens = group(g, 0, low + 0.038, 0)
  lens.rotation.x = -0.36
  ring(lens, m.gold, 0, 0, 0, 0.023, 0.004)
  bead(lens, m.steel, 0, 0, 0, 0.022, 0.023, 0.003)
  const tube = group(g, 0, 0, 0)
  tube.rotation.z = big ? -0.125 : 0
  turn(tube, m.brass, [
    [0, h],
    [0.014, h],
    [0.015, 0.022],
    [0.023, 0.028],
    [0.024, 0.116],
    [0.019, 0.123],
    [0.013, 0.124],
    [0.013, 0.166],
    [0, 0.166],
  ])
  if (big) {
    shaft(tube, m.jade, 0, 0.076, 0, 0.025, 0.083)
    bead(tube, m.gold, 0, 0.176, 0, 0.009)
    strut(tube, m.gold, [-0.029, h, 0], [-0.048, 0.128, 0], 0.004)
  }
  for (const y of [0.027, 0.033, 0.114, 0.119, 0.147, 0.162])
    shaft(tube, m.gold, 0, y, 0, y > 0.13 ? 0.016 : 0.028, 0.003)
  strut(g, m.gold, [0.027, h, 0], [0.066, h + 0.01, 0.01], 0.003)
  shaft(g, m.brass, 0.062, h + 0.017, 0, 0.008, 0.021)
}
export function landauObject(scene, w, texture) {
  const g = new T.Group(),
    m = materials609(texture, true),
    i = w.id - 2217
  if (i === -4) creation(g, m, texture)
  else if (i === -3) consoleBase(g, m, texture)
  else if (i === -2) inlay(g, m, texture)
  else if (i === -1) {
    rosette(g, m.gold, 0, 0, 0.008, 0.052)
    for (const s of sign)
      curve(
        g,
        m.gold,
        [
          [0, 0, 0],
          [s * 0.113, 0.054, 0],
          [s * 0.195, 0.028, 0],
          [s * 0.171, 0, 0],
          [s * 0.151, 0.03, 0],
        ],
        0.009,
      )
  } else if (i === 0 || i === 2 || i === 3 || i === 4) dividers(g, m, i, w)
  else if (i === 1 || i === 19 || (i >= 10 && i <= 13)) ruler(g, m, w, i)
  else if (i < 10) pen(g, m, i, w.length)
  else if (i <= 18) boxed(g, m, i)
  else if (i <= 22) prisms(g, m, i)
  else microscope(g, m, i)
  batch(g, Object.values(m))
  if (w.caseNumber === 1 && (i < 14 || i === 19)) {
    // Shadows fall on the textile behind the hanging drawing instruments.
    // Project each contour once, clear of the supports and the picking ray.
    const shadow = mat({ color: 0x897761, side: T.DoubleSide })
    const cast = group(g, 0.011, -0.018, -0.107)
    cast.scale.z = 0.005
    for (const o of [...g.children])
      if (o.isMesh) {
        const copy = new T.Mesh(o.geometry.clone(), shadow)
        copy.userData.shadow = true
        cast.add(copy)
      }
  }

  g.position.set(w.x, w.y, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent && !o.userData.shadow) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
