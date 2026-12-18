import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { bead, curve, turn, crop, rosette, candle, pendant } from '../rocaille/rocaille.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { eastWall, mapped, printed } from './dangeScene.js'
import { dangeFinish } from './dangeFinish.js'

const pi = Math.PI,
  signs = [-1, 1]
function overdoor(g, m, texture) {
  const wood = printed(texture, 2082)
  mapped(g, wood, 0, 0.061, 0, 1.602, 4.234, [84, 90, 246, 90, 246, 503, 84, 503], 367, 551)
  // Glazed leaves flank a central meeting rail. Their transoms are part
  // of the photographed pair on the ensemble plate.
  for (const s of signs) {
    block(g, m.gilt, s * 0.735, -0.761, 0.025, 0.022, 2.59, 0.025)
    block(g, m.paint, s * 0.768, -0.761, 0.019, 0.041, 2.59, 0.045)
  }
  for (const [a, r] of [
    [0.694, 0.014],
    [0.734, 0.012],
    [0.773, 0.007],
  ])
    add(g, new T.TorusGeometry(a, r, 7, 52, pi), m.gilt, 0, 0.633, 0.021)
  for (const s of signs) bead(g, m.brass, s * 0.061, -1.015, 0.047, 0.023)
}
function mirror(g, m) {
  panel(g, m.glass, 0, 0, 0.021, 1.49, 3.383)
  for (const s of signs) {
    block(g, m.gilt, s * 0.637, -0.357, 0.038, 0.015, 2.605, 0.021)
    block(g, m.paint, s * 0.748, -0.018, 0.027, 0.019, 3.36, 0.036)
  }
  block(g, m.gilt, 0, -1.658, 0.037, 1.364, 0.018, 0.027)
}
function dropLight(g, m) {
  block(g, m.velvet, 0, 1.202, 0, 0.047, 1.51, 0.049)
  for (const s of signs) {
    bead(g, m.velvet, 0.054 * s, 0.497, 0, 0.062, 0.092, 0.08).rotation.z = s * 0.38
    bead(g, m.blue, 0.024 * s, 0.515, 0.054, 0.031, 0.086, 0.04).rotation.z = -s * 0.22
  }
  turn(g, m.crystal, [
    [0, -0.422],
    [0.036, -0.414],
    [0.065, -0.339],
    [0.043, -0.313],
    [0.077, -0.284],
    [0.057, -0.221],
    [0.036, -0.195],
    [0.058, -0.086],
    [0.018, -0.04],
    [0.044, 0.04],
    [0.017, 0.097],
    [0.058, 0.18],
    [0.028, 0.233],
    [0.074, 0.299],
    [0.047, 0.366],
    [0.02, 0.46],
    [0, 0.48],
  ])
  bead(g, m.crystal, 0, -0.456, 0, 0.043)
  for (const [r, h] of [
    [0.127, 0.315],
    [0.175, 0.067],
    [0.238, -0.121],
    [0.272, -0.267],
  ])
    add(g, new T.TorusGeometry(r, 0.006, 5, 32), m.gilt, 0, h).rotation.x = pi / 2
  for (let i = 0; i < 10; i++) {
    const a = group(g, 0, 0, 0, (i * pi) / 5)
    curve(
      a,
      m.gilt,
      [
        [0, -0.31, 0],
        [0.149, -0.341, 0],
        [0.302, -0.303, 0],
        [0.315, -0.244, 0],
      ],
      0.008,
    )
    candle(a, m, 0.315, -0.201, 0, 0.889)
    for (const [h, r, k] of [
      [0.309, 0.114, 0.67],
      [-0.273, 0.247, 0.73],
      [0.037, 0.166, 0.826],
    ])
      pendant(a, m, r, h, 0, k)
    for (const s of signs) {
      const gems = []
      for (let j = 0; j < 17; j++) {
        const t = j / 16,
          x = 0.114 + 0.158 * t - 0.034 * Math.sin(pi * t),
          y = 0.337 - 0.604 * t,
          z = s * 0.043 * Math.sin(t * 2 * pi)
        gems.push([x, y, z])
        bead(a, m.crystal, x, y, z, j % 3 ? 0.009 : 0.016)
      }
      curve(a, m.brass, gems, 0.0025)
    }
  }
}
function wallLight(g, m, reverse) {
  bead(g, m.gilt, 0, 0, -0.036, 0.049, 0.07, 0.054)
  const s = reverse ? -1 : 1
  curve(
    g,
    m.gilt,
    [
      [0.018, -0.237, -0.082],
      [-0.031, -0.124, -0.09],
      [0.023, -0.019, -0.091],
      [-0.02, 0.075, -0.084],
      [0, 0.208, -0.093],
    ],
    0.022,
  )
  for (const a of signs) {
    const x = a * 0.131,
      y = 0.108 + a * s * 0.073
    curve(
      g,
      m.gilt,
      [
        [0, -0.139, -0.089],
        [a * 0.092, -0.131, -0.028],
        [a * 0.164, -0.083, 0.028],
        [a * 0.123, y - 0.086, 0.081],
        [x, y - 0.049, 0.11],
      ],
      0.013,
    )
    for (let i = 0; i < 3; i++)
      bead(
        g,
        m.gilt,
        a * (0.056 + i * 0.043),
        -0.119 + i * 0.016,
        -0.035 + i * 0.039,
        0.015,
        0.046,
        0.012,
      ).rotation.z = a * 0.82
    candle(g, m, x, y, 0.111, 0.769)
    rosette(g, m.gilt, a * 0.038, 0.024 - a * 0.065, -0.052, 0.034)
  }
}
function writingDesk(g, m, texture) {
  const b = group(g, 0, -0.4075, 0)
  for (const i of signs)
    for (const j of signs) {
      const x = i * 0.393,
        z = j * 0.198
      const leg = [
        [x, 0.613, z],
        [x * 1.018, 0.533, z * 1.027],
        [0.926 * x, 0.226, 0.914 * z],
        [0.978 * x, 0.022, z],
      ]
      curve(b, m.walnut, leg, 0.019)
      curve(
        b,
        m.gilt,
        leg.slice(0, 3).map(([u, v, w]) => [u + i * 0.012, v, w + j * 0.013]),
        0.0035,
      )
      bead(b, m.gilt, x * 0.976, 0.017, z, 0.022, 0.018, 0.021)
    }
  block(b, m.walnut, 0, 0.599, 0, 0.82, 0.098, 0.429)
  const p = printed(texture, 2089)
  mapped(b, p, 0, 0.605, 0.217, 0.808, 0.106, [49, 110, 206, 113, 206, 140, 47, 133], 310, 314)
  for (const i of signs) {
    bead(b, m.gilt, i * 0.393, 0.602, 0.21, 0.036, 0.082, 0.017)
    const side = group(b, i * 0.401, 0.709, -0.015, (i * pi) / 2)
    block(side, m.walnut, 0, 0, 0, 0.401, 0.148, 0.022)
  }
  block(b, m.walnut, 0, 0.725, -0.129, 0.821, 0.161, 0.196)
  block(b, m.walnut, 0, 0.71, 0.081, 0.81, 0.074, 0.256).rotation.x = 0.491
  const slope = group(b, 0, 0.76, 0.102)
  slope.rotation.x = -1.09
  mapped(slope, p, 0, 0, 0.011, 0.814, 0.298, [85, 68, 235, 71, 204, 104, 48, 101], 310, 314)
  frame(slope, m.gilt, 0, 0, 0.017, 0.809, 0.297, 0.009, 0.014)
  block(b, m.walnut, 0, 0.801, -0.146, 0.856, 0.024, 0.176)
  block(b, m.gilt, 0, 0.809, -0.061, 0.859, 0.012, 0.009)
  rosette(b, m.gilt, 0, 0.617, 0.233, 0.037)
}
function commode(g, m, w, texture) {
  const b = group(g, 0, -w.height / 2, 0)
  block(b, m.lacquer, 0, 0.489, 0, 1.274, 0.748, 0.515)
  block(b, m.stone, 0, 0.885, 0, 1.34, 0.04, 0.555)
  const photo = (k) => mat({ map: texture('/views/' + w.ark + '-' + k + '.jpg', 1024) })
  const face = panel(b, photo(1), 0, 0.474, 0.264, 1.211, 0.775)
  crop(face.geometry, 0.149, 0.118, 0.701, 0.762)
  const side = photo(2)
  for (const s of signs) {
    const h = group(b, s * 0.641, 0.473, 0, (s * pi) / 2)
    const flank = panel(h, side, 0, 0, 0.001, 0.498, 0.786)
    crop(flank.geometry, 0.281, 0.091, 0.56, 0.753)
    for (const a of signs) {
      const x = s * 0.613,
        z = a * 0.247
      curve(
        b,
        m.gilt,
        [
          [x * 0.952, 0.844, z],
          [x, 0.785, z],
          [x * 1.035, 0.71, z],
          [x, 0.244, z],
          [x * 1.017, 0.117, z],
          [x * 1.045, 0.021, z],
        ],
        0.018,
      )
      bead(b, m.gilt, x * 1.044, 0.027, z, 0.037, 0.03, 0.035)
    }
  }
  for (const [x, y] of [
    [0, 0.802],
    [-0.339, 0.69],
    [0, 0.69],
    [0.339, 0.69],
    [-0.27, 0.558],
    [0.27, 0.558],
    [-0.441, 0.382],
    [0.441, 0.382],
    [0, 0.423],
    [0, 0.328],
  ]) {
    bead(b, m.gilt, x, y, 0.275, 0.015)
    add(b, new T.TorusGeometry(0.026, 0.004, 6, 16, pi), m.gilt, x, y, 0.283).rotation.z = pi
  }
  frame(b, m.gilt, 0, 0.508, 0.271, 1.102, 0.604, 0.01, 0.012)
}
function legs(g, m, d) {
  for (const s of signs)
    for (const k of signs) {
      const x = s * 0.267,
        z = k * d
      curve(
        g,
        m.gilt,
        [
          [x, 0.325, z],
          [x * 1.046, 0.249, z],
          [x * 0.919, 0.091, z * 0.961],
          [x * 0.987, 0.018, z],
        ],
        0.019,
      )
      bead(g, m.brass, x * 0.987, 0.017, z, 0.022, 0.014, 0.025)
    }
}
function duchesse(g, m) {
  // Two independently edged cushions with the concave footpiece fitted
  // to the convex front rail. Long dimension 1.675 m including the ends.
  for (const end of signs) {
    const chair = end === -1
    const b = group(g, 0, -0.4475, chair ? -0.508 : 0.305, chair ? 0 : pi)
    const d = chair ? 0.307 : 0.502,
      h = chair ? 0.895 : 0.599
    legs(b, m, d - 0.067)
    for (const s of signs) {
      const u = d - 0.08
      curve(
        b,
        m.gilt,
        [
          [s * 0.27, 0.297, -u],
          [s * 0.294, 0.273, 0],
          [s * 0.27, 0.294, u],
        ],
        0.025,
      )
      curve(
        b,
        m.gilt,
        [
          [-0.27, 0.299, s * u],
          [0, 0.276, s * (u + 0.047)],
          [0.27, 0.299, s * u],
        ],
        0.021,
      )
    }
    const pad = block(b, m.fabric, 0, 0.363, 0, 0.583, 0.114, d * 1.878)
    pad.scale.y = 0.88
    // A rounded cushion with a curved seam at the detachable footrest.
    const cushion = new T.BoxGeometry(0.609, 0.087, d * 1.934, 22, 6, 24)
    const pos = cushion.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j) / 0.3045,
        y = pos.getY(j) / 0.0435,
        z = pos.getZ(j) / (d * 0.967)
      pos.setXYZ(
        j,
        0.31 * x * (1 - 0.073 * y * y - 0.089 * z ** 6),
        0.044 * y * (1 - 0.174 * x ** 4 - 0.166 * z ** 6) + 0.017 * (1 - x * x) * (1 - z * z),
        d * 0.983 * z * (1 - 0.031 * y * y) + (chair ? 0.056 : -0.056) * Math.max(0, z) ** 3 * (1 - x * x),
      )
    }
    cushion.computeVertexNormals()
    add(b, cushion, m.fabric, 0, 0.419, 0)
    for (const y of [0.378, 0.457])
      for (const s of signs)
        curve(
          b,
          m.gilt,
          [
            [0.256 * s, y, -0.897 * d],
            [0.289 * s, y, 0],
            [0.256 * s, y, 0.897 * d],
          ],
          0.0032,
        )
    const n = 36
    const back = new T.PlaneGeometry(1, 1, n, 12)
    const verts = back.attributes.position
    for (let i = 0; i < verts.count; i++) {
      const t = back.attributes.uv.getY(i),
        a = pi * back.attributes.uv.getX(i)
      const top = h - (chair ? 0.347 : 0.13) * Math.cos(a) ** 2
      const bow = 0.026 * Math.sin(pi * t)
      verts.setXYZ(
        i,
        (0.313 - bow) * Math.cos(a),
        0.297 + t * (top - 0.297),
        -d + 0.052 + (chair ? 0.38 : 0.248) * (1 - Math.sin(a)) + bow * Math.sin(a),
      )
    }
    back.computeVertexNormals()
    add(b, back, m.fabric)
    for (let layer = 0; layer < 2; layer++) {
      const points = []
      for (let j = 0; j <= n; j++) {
        const a = (pi * j) / n
        const x = 0.313 * Math.cos(a),
          z = -d + 0.052 + (chair ? 0.38 : 0.248) * (1 - Math.sin(a))
        const top = h - (chair ? 0.347 : 0.13) * Math.pow(Math.cos(a), 2)
        const y = layer ? top : 0.297
        points.push([x, y, z])
        if (layer) {
          if (j % 9 === 0)
            curve(
              b,
              m.gilt,
              [
                [x, 0.31, z - 0.027],
                [x * 1.071, 0.475, z - 0.034],
                [x, top, z],
              ],
              0.012,
            )
        }
      }
      curve(b, m.gilt, points, 0.017, 44)
    }
    rosette(b, m.gilt, 0, h - 0.012, -d + 0.046, 0.024)
  }
}
function pot(g, m, id, texture) {
  const list = [
    [0.047, -0.102],
    [0.051, -0.097],
    [0.043, -0.089],
    [0.072, -0.071],
    [0.08, -0.047],
    [0.064, -0.04],
    [0.055, -0.005],
    [0.062, 0.012],
    [0.034, 0.049],
    [0.01, 0.087],
    [0.012, 0.096],
    [0, 0.102],
  ]
  const profile = turn(g, printed(texture, id), list, 0, 0, 0, 44).geometry
  const p = profile.attributes.position,
    uv = profile.attributes.uv
  for (let j = 0; j < p.count; j++) uv.setXY(j, 0.492 + 5.48 * p.getX(j), 0.486 + 4.417 * p.getY(j))
  for (const [r, y] of [
    [0.077, -0.047],
    [0.064, -0.039],
    [0.048, -0.096],
  ])
    add(g, new T.TorusGeometry(r, 0.002, 5, 32), m.gilt, 0, y).rotation.x = pi / 2
}
function flowerBox(g, m, id, texture) {
  const print = printed(texture, id)
  block(g, m.porcelain, 0, 0.002, 0, 0.124, 0.127, 0.124)
  for (let k = 0; k < 4; k++) {
    const a = group(g, 0, 0, 0, (k * pi) / 2)
    crop(panel(a, print, 0, 0.002, 0.063, 0.125, 0.129).geometry, 0.244, 0.324, 0.506, 0.481)
    block(a, m.blue, 0.054, -0.071, 0.054, 0.02, 0.033, 0.02)
    block(a, m.gilt, 0.061, 0.004, 0.061, 0.003, 0.122, 0.003)
    block(a, m.gilt, 0, 0.065, 0.061, 0.126, 0.003, 0.005)
    bead(a, m.gilt, 0.054, 0.073, 0.054, 0.009, 0.015, 0.009)
  }
}
function pigeon(g, m, d) {
  const b = group(g, 0, -0.1325, 0)
  bead(b, m.gilt, 0, 0.023, 0, 0.104, 0.021, 0.101)
  bead(b, m.porcelain, 0, 0.066, 0, 0.074, 0.047, 0.066)
  for (let i = 0; i < 8; i++) {
    const a = group(b, 0, 0, 0, (i * pi) / 4)
    bead(a, m.gilt, 0.085, 0.028, 0, 0.026, 0.023, 0.029).rotation.z = 0.48
  }
  for (const s of signs) bead(b, m.porcelain, 0.025 * s, 0.102, 0, 0.025, 0.047, 0.027)
  const bird = group(b, 0, 0.162, 0)
  bead(bird, m.porcelain, 0, 0, 0, 0.109, 0.069, 0.058).rotation.z = 0.185 * d
  for (const s of signs)
    for (let j = 0; j < 6; j++) {
      bead(
        bird,
        m.porcelain,
        -d * (0.054 + 0.004 * j),
        0.031 - 0.008 * j,
        s * (0.03 + 0.004 * j),
        0.093,
        0.018,
        0.011,
      ).rotation.z = (-0.151 + 0.05 * j) * d
    }
  bead(bird, m.porcelain, 0.099 * d, 0.043, 0, 0.044, 0.058, 0.041).rotation.z = -0.39 * d
  bead(bird, m.porcelain, 0.119 * d, 0.069, 0.007, 0.034, 0.034, 0.034)
  bead(bird, m.porcelain, 0.147 * d, 0.051, 0.008, 0.02, 0.006, 0.009).rotation.z = -0.64 * d
  bead(bird, m.brass, 0.132 * d, 0.071, 0.036, 0.003)
}
function candelabrum(g, m, flip) {
  turn(g, m.gilt, [
    [0, -0.23],
    [0.09, -0.221],
    [0.116, -0.204],
    [0.094, -0.19],
    [0.064, -0.182],
    [0.045, -0.147],
    [0.015, -0.11],
    [0, -0.082],
  ])
  curve(
    g,
    m.gilt,
    [
      [0, -0.16, 0],
      [-0.036, -0.09, 0],
      [0, 0.067, 0],
      [0, 0.186, 0],
    ],
    0.012,
  )
  const bird = group(g, 0, -0.054, 0.055, flip ? 0.34 : -0.34)
  bead(bird, m.blue, 0, 0, 0, 0.072, 0.037, 0.027).rotation.z = -0.34
  bead(bird, m.porcelain, 0.041, 0.043, 0, 0.037, 0.051, 0.028)
  for (let j = -2; j <= 2; j++) {
    const x = 0.078 * j,
      y = 0.202 - 0.066 * Math.abs(j),
      a = j === 0 ? 1 : Math.sign(j)
    curve(
      g,
      m.gilt,
      [
        [0, -0.137, 0],
        [x * 0.71, -0.083, 0.018],
        [x - 0.025 * a, 0.02, -0.021],
        [x, y - 0.026, 0],
      ],
      0.005,
    )
    turn(
      g,
      m.gilt,
      [
        [0.012, -0.032],
        [0.026, -0.016],
        [0.026, -0.011],
        [0.012, -0.01],
        [0.014, 0.019],
        [0.018, 0.028],
        [0, 0.028],
      ],
      x,
      y,
      0,
      14,
    )
    for (let k = 0; k < 3; k++) {
      const xx = x * 0.8 + 0.029 * Math.cos(k * 3 + j),
        yy = -0.114 + k * 0.084 + 0.017 * Math.sin(5 * j)
      rosette(g, k === 1 ? m.porcelain : m.crystal, xx, yy, 0.041, 0.026)
      bead(g, m.gilt, xx + 0.024, yy + 0.02, 0.024, 0.009, 0.031, 0.009).rotation.z = -0.74 * a
    }
  }
}
export function dangeObject(scene, w, texture) {
  const g = new T.Group(),
    cache = {}
  const m = new Proxy(cache, {
    get: (o, k) => (o[k] ??= k === 'flame' ? mat({ color: 0xfffae9 }) : dangeFinish(texture, k)),
  })
  const id = w.id
  if (id === 2082) eastWall(g, m)
  else if (id === 2083) overdoor(g, m, texture)
  else if (id <= 2085) mirror(g, m)
  else if (id === 2086) dropLight(g, m)
  else if (id === 2087) commode(g, m, w, texture)
  else if (id === 2088) duchesse(g, m)
  else if (id === 2089) writingDesk(g, m, texture)
  else if (id <= 2091) pot(g, m, id, texture)
  else if (id <= 2093) flowerBox(g, m, id, texture)
  else if (id <= 2095) pigeon(g, m, id === 2094 ? 1 : -1)
  else if (id <= 2099) wallLight(g, m, id % 2)
  else candelabrum(g, m, id % 2)
  batch(g, Object.values(cache))
  g.position.set(w.x, w.y, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const targets = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = id
      targets.push(o)
    }
  })
  return targets
}
