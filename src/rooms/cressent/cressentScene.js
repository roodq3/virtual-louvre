import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, turn, curve, rosette } from '../rocaille/rocaille.js'
import { cressentOrigin, cressentCuts, floor604, deck } from './cressent.js'
import { finish } from './cressentFinish.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
function lintel(g, m, width, height) {
  for (const [inset, d, w, mat] of [
    [0.063, 0.088, 0.125, m.paint],
    [0.02, 0.094, 0.014, m.gilt],
    [0.117, 0.115, 0.023, m.paint],
    [0.15, 0.093, 0.015, m.gilt],
  ]) {
    for (const s of sign) block(g, mat, s * (width / 2 + inset), height / 2, d / 2, w, height, d)
    block(g, mat, 0, height + inset, d / 2, width + inset * 2 + w, w, d)
  }
}
function stretch(g, m, a, b) {
  if (b - a < 0.01) return
  const x = (a + b) / 2,
    w = b - a
  block(g, m.cloth, x, 2.94, 0, w, 5.88, 0.042)
  block(g, m.slate, x, 0.083, 0.053, w, 0.166, 0.114)
  block(g, m.paint, x, 0.176, 0.052, w, 0.015, 0.062)
}
function track(g, m, x) {
  block(g, m.black, x, 5.532, 0.133, 0.46, 0.061, 0.072)
  for (const i of [-1, 0, 1]) {
    const base = group(g, x + 0.146 * i, 5.484, 0.19, i * 0.24)
    add(base, new T.CylinderGeometry(0.048, 0.043, 0.12, 12), m.black).rotation.x = -0.78
    add(base, new T.CylinderGeometry(0.039, 0.039, 0.013, 12), m.lamp, 0, -0.047, 0.047).rotation.x = -0.78
  }
}
export function wall(g, m, len, doors, lights, decorated = false, height = 3.502) {
  let last = 0
  for (const [at, w] of doors) {
    stretch(g, m, last, at - w / 2)
    last = at + w / 2
    block(g, m.cloth, at, (5.88 + height) / 2, 0, w, 5.88 - height, 0.046)
    lintel(group(g, at, 0, 0), m, w, height)
  }
  stretch(g, m, last, len)
  for (const x of lights) track(g, m, x)
  for (const [y, h, d, mat] of [
    [5.754, 0.022, 0.075, m.gilt],
    [5.81, 0.09, 0.137, m.paint],
    [5.882, 0.048, 0.166, m.gilt],
    [5.92, 0.048, 0.211, m.paint],
    [5.983, 0.085, 0.237, m.gilt],
    [6.059, 0.067, 0.289, m.paint],
    [6.129, 0.076, 0.327, m.slate],
    [6.18, 0.032, 0.369, m.gilt],
    [6.66, 1.03, 0.039, m.cove],
  ]) {
    block(g, mat, len / 2, y, d / 2, len, h, d)
  }
  if (decorated) return
  const n = Math.floor(len / 0.16)
  for (let i = 0; i < n; i++)
    bead(g, m.gilt, ((i + 0.5) * len) / n, 5.988, 0.23, 0.043, 0.039, 0.013).rotation.z = 0.49
  // Painted cove with a gilt roll and a carved repeating lower border.
  block(g, m.cove, len / 2, 6.644, 0.376, len, 1.075, 0.083).rotation.x = 0.327
  for (let i = 0.23; i < len; i += 0.42) {
    rosette(g, m.gilt, i, 6.339, 0.369, 0.081)
    for (const s of sign)
      bead(g, m.gilt, i + s * 0.123, 6.341, 0.359, 0.089, 0.025, 0.02).rotation.z = s * 0.333
  }
}
function chair(g, m, arm) {
  const cord = [
    [-0.243, 0.468, -0.228],
    [-0.26, 0.69, -0.268],
    [-0.277, 0.927, -0.317],
    [-0.209, 1.002, -0.32],
    [0, 1.063, -0.338],
    [0.209, 1.002, -0.32],
    [0.277, 0.927, -0.317],
    [0.26, 0.69, -0.268],
    [0.243, 0.468, -0.228],
  ]
  for (const s of sign) {
    for (const t of sign) {
      const x = s * 0.234,
        z = t * 0.211
      const leg = [
        [x * 1.075, 0.012, z * 1.08],
        [x, 0.098, z],
        [x * 0.983, 0.24, z * 0.934],
        [x * 1.094, 0.368, z * 1.094],
        [x, 0.434, z],
      ]
      curve(g, m.gilt, leg, 0.021, 9)
      bead(g, m.gilt, x * 1.075, 0.023, z * 1.08, 0.03, 0.022, 0.031)
      panel(g, m.shadow, x, 0.003, z, 0.29, 0.24).rotation.x = -q
    }
    if (arm) {
      curve(
        g,
        m.gilt,
        [
          [s * 0.246, 0.366, 0.188],
          [s * 0.292, 0.49, 0.155],
          [s * 0.305, 0.645, 0.174],
          [s * 0.304, 0.667, 0.102],
          [s * 0.274, 0.653, -0.28],
        ],
        0.018,
      )
      bead(g, m.silk, s * 0.299, 0.674, 0.037, 0.052, 0.033, 0.147)
    }
    curve(
      g,
      m.gilt,
      [
        [s * 0.25, 0.409, -0.196],
        [s * 0.292, 0.37, 0],
        [s * 0.246, 0.41, 0.215],
      ],
      0.023,
    )
    curve(
      g,
      m.gilt,
      [
        [0.25, 0.402, s * 0.208],
        [0, 0.347, s * 0.248],
        [-0.25, 0.402, s * 0.208],
      ],
      0.025,
    )
  }
  bead(g, m.silk, 0, 0.427, 0, 0.331, 0.098, 0.294)
  // Project the brocade sampled left of OA 10900 onto the cushion itself.
  const back = bead(g, m.fabric, 0, 0.799, -0.289, 0.302, 0.263, 0.069)
  const { position, uv } = back.geometry.attributes
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.097 + position.getX(i) * 0.083, 0.291 + position.getY(i) * 0.108)
  back.rotation.x = -0.167
  curve(g, m.gilt, cord, 0.021, 28)
  curve(
    g,
    m.gilt,
    cord.map(([x, y, z]) => [x * 0.94, y * 0.964 + 0.021, z + 0.016]),
    0.006,
    28,
  )
  rosette(g, m.gilt, 0, 1.06, -0.314, 0.039)
  panel(g, m.shadow, 0, 0.002, 0, 1.031, 0.921).rotation.x = -q
}
function divider(g, m) {
  block(g, m.cloth, 0, 2.9, 0.389, 0.239, 5.8, 0.778)
  block(g, m.cloth, 0, 2.9, 6.005, 0.239, 5.8, 0.99)
  block(g, m.cloth, 0, 5.94, 3.144, 0.239, 2.28, 4.732)
  for (const s of sign) lintel(group(g, 0.119 * s, 0, 3.144, q * s), m, 4.732, 4.8)
  for (const z of [0.783, 5.505]) block(g, m.paint, 0, 2.4, z, 0.251, 4.8, 0.016)
  block(g, m.paint, 0, 4.795, 3.144, 0.251, 0.021, 4.732)
  for (const [y, h, d, f] of [
    [5.753, 0.03, 0.32, m.gilt],
    [5.81, 0.092, 0.443, m.paint],
    [5.89, 0.07, 0.507, m.gilt],
    [6, 0.149, 0.568, m.paint],
    [6.12, 0.089, 0.643, m.gilt],
    [6.176, 0.058, 0.709, m.slate],
    [6.66, 0.911, 0.58, m.cove],
  ])
    block(g, f, 0, y, 3.25, d, h, 6.45)
}
function podium(g, m) {
  block(g, m.deck, 9.822, 0.059, 4.288, 9.664, 0.118, 4.25)
  block(g, m.book, 9.822, 0.026, 2.16, 9.647, 0.033, 0.017)
  rope(group(g, 5, 0.118, 2.189), m, 9.64, 11)
  for (const x of [5, 14.64]) rope(group(g, x, 0.118, 2.189, -q), m, 4.106, 5)
  for (const [x, z, angle, arm] of [
    [14.008, 5.95, -2.81, 1],
    [11.123, 5.949, 3.06, 1],
    [8.299, 5.941, -3.06, 0],
    [5.53, 5.93, 2.85, 1],
    [10.711, 3.286, 2.555, 0],
    [8.703, 3.2, -2.54, 0],
    [12.328, 4.731, 3.137, 0],
    [6.804, 4.704, -2.823, 0],
  ])
    chair(group(g, x, deck + 0.002, z, angle), m, arm)
}
export function cressentRoom(scene, cuts, texture) {
  const [x, z] = cressentOrigin
  for (const [a, b, w, d] of cressentCuts) cuts.push([x + a, z + b, w, d])
  if (!texture) return
  const g = group(scene, x, floor604, z),
    cache = {},
    m = new Proxy(cache, { get: (o, k) => (o[k] ??= finish(texture, k)) })
  panel(g, m.oak, 8.645, 0, 3.25, 17.3, 6.51).rotation.x = -q
  const row = Array.from({ length: 8 }, (_, i) => 0.64 + i * 2.18)
  wall(
    group(g, 0.035, 0, 0.045),
    m,
    17.22,
    [
      [5.425, 2.73],
      [12.445, 2.73],
    ],
    row,
  )
  wall(
    group(g, 17.255, 0, 6.339, pi),
    m,
    17.22,
    [
      [1.145, 2.448],
      [13.68, 2.86],
    ],
    row.map((x) => 17.22 - x),
  )
  wall(group(g, 0.045, 0, 6.455, q), m, 6.41, [], [1.03, 3.21, 5.39])
  wall(group(g, 17.245, 0, 0.045, -q), m, 6.41, [], [1.03, 3.21, 5.39])
  divider(group(g, 2.065, 0, 0), m)
  const roof = group(g, 9.66, 7.1, 3.25)
  roof.rotation.x = q
  panel(roof, m.cove, -1.015, 0, -0.012, 17.28, 6.48)
  for (const [b, h, w, d, f] of [
    [10.596, 5.495, 0.071, 0.096, m.gilt],
    [10.733, 5.636, 0.105, 0.081, m.book],
    [10.922, 5.836, 0.058, 0.136, m.gilt],
    [11.038, 5.95, 0.074, 0.069, m.gilt],
  ])
    frame(roof, f, 0, 0, 0.054, b, h, w, d)
  for (const s of sign)
    for (const t of sign) {
      const a = group(g, 9.66 + 6.216 * s, 6.6, 3.25 + 2.728 * t, Math.atan2(-s, -t))
      bead(a, m.slate, 0, 0.02, 0, 0.41, 0.563, 0.354)
      for (const i of sign)
        add(
          a,
          new T.TorusGeometry(0.17, 0.052, 7, 24, 1.82 * pi),
          m.gilt,
          i * 0.173,
          0.091,
          0.263,
        ).rotation.z = i * 0.35
      rosette(a, m.gilt, 0, -0.147, 0.292, 0.178)
    }
  podium(group(g, 0, 0, -0.116), m)
  batch(scene, Object.values(cache), 9)
}

export function rope(g, m, w, n) {
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n
    turn(
      g,
      m.silver,
      [
        [0.031, 0],
        [0.031, 0.018],
        [0.01, 0.025],
        [0.009, 0.31],
        [0.014, 0.319],
        [0.009, 0.333],
        [0, 0.336],
      ],
      x,
      0,
      0,
      10,
    )
    if (i === n) continue
    curve(
      g,
      m.cord,
      [
        [x, 0.315, 0],
        [x + w / n / 2, 0.294, 0],
        [x + w / n, 0.315, 0],
      ],
      0.005,
      8,
    )
  }
}
