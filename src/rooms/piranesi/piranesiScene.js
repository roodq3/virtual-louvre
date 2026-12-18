import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, curve, bead } from '../rocaille/rocaille.js'
import { piranesiOrigin, piranesiCuts, half616 as W, length616 as L, floor616 } from './piranesi.js'
import { piranesiFinish } from './piranesiFinish.js'
import { contact } from '../../shared/cabinetRelief.js'
const q = Math.PI / 2,
  H = 6.39,
  sides = [-1, 1]
function bay(g, m, x, drop) {
  const b = group(g, x, 0, 0.012)
  panel(b, m.glass, 0, 2.791, 0.0, 2.02, 5.55)
  for (const [w, z, h, a] of [
    [2.03, 0.013, 5.55, 0.175],
    [2.06, 0.054, 5.56, 0.032],
    [2.28, 0.042, 5.79, 0.047],
    [1.936, 0.025, 5.488, 0.045],
  ])
    frame(b, m.cream, 0, 2.79, z, w, h, a, 0.047)
  block(b, m.cream, 0, 0.085, 0.08, 2.21, 0.17, 0.208)
  for (const x of [-0.99, 0, 0.99]) block(b, m.cream, x, 2.79, 0.016, 0.036, 5.54, 0.029)
  // Shaped Roman shade. A longer drop is visible on the two side bays.
  const geo = new T.PlaneGeometry(1.982, 1, 84, 44)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      t = 0.5 - pos.getY(i)
    const arch = Math.abs(Math.cos(x * 2 * Math.PI))
    const gather = Math.sin(47 * t - 1.3 * arch) * 0.041
    pos.setXYZ(
      i,
      x,
      5.561 - t * (drop + 0.185 * arch) + gather * 0.56,
      0.134 + 0.022 * Math.cos(41 * x) + gather + 0.034 * t,
    )
  }
  geo.computeVertexNormals()
  add(b, geo, m.silk)
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.492
    const h = 5.53 - drop - (i % 2 ? 0 : 0.18)
    curve(
      b,
      m.brass,
      [
        [x - 0.24, h + 0.172, 0.19],
        [x - 0.135, h + 0.039, 0.177],
        [x, h, 0.18],
        [x + 0.13, h + 0.039, 0.177],
        [x + 0.24, h + 0.172, 0.19],
      ],
      0.006,
    )
    turn(
      b,
      m.gold,
      [
        [0.008, 0],
        [0.019, -0.082],
        [0.0, -0.09],
      ],
      x,
      h,
      0.181,
      10,
    )
  }
}
function cornice(g, m, width, track) {
  for (const [y, h, d, shadow] of [
    [5.63, 0.037, 0.052],
    [5.674, 0.045, 0.084],
    [5.72, 0.046, 0.106, 1],
    [5.81, 0.139, 0.102],
    [5.925, 0.073, 0.133],
    [5.97, 0.026, 0.153, 1],
    [6.03, 0.1, 0.16],
    [6.104, 0.052, 0.195],
    [6.202, 0.139, 0.209, 1],
    [6.297, 0.061, 0.29],
    [6.35, 0.061, 0.335],
  ]) {
    block(g, shadow ? m.shade : m.cream, 0, y, d / 2, width, h, d)
  }
  const n = Math.floor((width - 0.5) / 0.205)
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) * 0.5) * 0.205
    block(g, m.cream, x, 6.194, 0.24, 0.128, 0.129, 0.086)
    bead(g, m.cream, x, 5.822, 0.109, 0.046, 0.045, 0.016)
  }
  if (!track) return
  for (let i = -1; i <= 1; i++) {
    const x = (i * (width - 0.86)) / 3
    block(g, m.dark, x, 5.577, 0.117, 0.735, 0.025, 0.021)
    for (const a of [-0.268, -0.088, 0.088, 0.268]) {
      const track = group(g, x + a, 5.571, 0.152)
      track.rotation.x = 0.77
      block(track, m.bronze, 0, -0.034, 0.0, 0.079, 0.091, 0.133)
      panel(track, m.lens, 0, -0.027, 0.069, 0.044, 0.045)
    }
  }
}
function portal(g, m, width, center, span, h, state = false) {
  for (const sign of sides) {
    const full = width / 2 - sign * center - span / 2
    const mid = center + sign * (span + full) * 0.5
    block(g, m.wall, mid, H / 2, -0.045, full, H, 0.09)
    block(g, m.cream, mid, 0.153, 0.023, full, 0.306, 0.062)
    block(g, m.shade, mid, 0.325, 0.034, full, 0.035, 0.089)
    block(g, m.cream, mid, 0.355, 0.045, full, 0.028, 0.095)
  }
  block(g, m.wall, center, (h + H) / 2, -0.045, span, H - h, 0.09)
  const door = group(g, center, 0, 0)
  for (const [a, b, d, k] of [
    [0.0, 0.205, 0.036, m.cream],
    [0.014, 0.035, 0.081, m.shade],
    [0.064, 0.029, 0.067, m.cream],
    [0.16, 0.018, 0.083, m.shade],
    [0.185, 0.05, 0.067, m.cream],
  ]) {
    for (const s of sides) block(door, k, s * (span / 2 + a + b / 2), h / 2, 0.021, b, h, d + 0.078)
    block(door, k, 0, h + a + b / 2, 0.021, span + 2 * a + 2 * b, b, d + 0.078)
  }
  if (state) {
    for (const s of sides) {
      const x = s * 1.206
      block(door, m.cream, x, h + 0.148, 0.084, 0.21, 0.46, 0.182)
      for (let i = 0; i < 4; i++)
        curve(
          door,
          m.cream,
          [
            [x - 0.08 + i * 0.05, h - 0.42, 0.114],
            [x - 0.08 + i * 0.05, h, 0.156],
            [x - 0.08 + i * 0.05, h + 0.275, 0.309],
          ],
          0.025,
          8,
        )
    }
    block(door, m.cream, 0, h + 0.378, 0.158, 2.947, 0.145, 0.409)
    block(door, m.cream, 0, h + 0.468, 0.176, 3.02, 0.056, 0.443)
  }
  cornice(g, m, width, true)
}
function pedestal(g, m, x) {
  const b = group(g, x, 0, L - 0.465)
  block(b, m.red, 0, 0.069, 0, 0.489, 0.138, 0.489)
  turn(b, m.brass, [
    [0.209, 0.138],
    [0.213, 0.172],
    [0.174, 0.195],
    [0.199, 0.212],
    [0.195, 0.244],
    [0.161, 0.272],
    [0.159, 1.338],
    [0.186, 1.36],
    [0.187, 1.399],
    [0.17, 1.419],
    [0.197, 1.503],
    [0.207, 1.546],
    [0, 1.547],
  ])
  for (let i = 0; i < 24; i++) {
    const a = (i * q) / 6
    turn(
      b,
      m.red,
      [
        [0.019, 0.257],
        [0.017, 1.36],
      ],
      0.158 * Math.sin(a),
      0,
      0.158 * Math.cos(a),
      7,
    )
  }
  block(b, m.gold, 0, 1.558, 0, 0.396, 0.028, 0.396)
  contact(b, 0.39, 0.37)
}
export function piranesiRoom(scene, cuts, texture) {
  const [X, Z] = piranesiOrigin
  for (const [s, t, a, b] of piranesiCuts) cuts.push([X + s, Z + t, a, b])
  if (!texture) return
  const m = piranesiFinish(texture),
    g = new T.Group()
  m.lens = mat({ color: 0xfffdea })
  panel(g, m.floor, 0, 0, L / 2, 2 * W, L).rotation.x = -q
  panel(g, m.cream, 0, H, L / 2, 2 * W, L).rotation.x = q
  block(g, m.wall, 0, H / 2, -0.065, 2 * W, H, 0.13)
  cornice(g, m, 2 * W, false)
  for (const x of [-5.9, 0, 5.9]) bay(g, m, x, x ? 1.56 : 0.52)
  for (const x of [-3.55, 3.55]) block(g, m.cream, x, 0.143, 0.025, 2.62, 0.286, 0.061)
  portal(group(g, -W, 0, L / 2, q), m, L, L / 2 - 4.095, 1.54, 3.334)
  portal(group(g, W, 0, L / 2, -q), m, L, 6.648 - L / 2, 1.524, 3.32)
  portal(group(g, 0, 0, L, Math.PI), m, 2 * W, -0.138, 1.756, 3.51, true)
  // Short stone returns behind the west door. Keep the opening towards 615.
  block(g, m.shade, -W - 0.491, 2.73, 3.225, 0.99, 5.46, 0.08)
  block(g, m.cream, -W - 0.523, 3.344, 4.08, 1.06, 0.092, 1.73)
  block(g, m.cream, -3.92, 0.015, 4.04, 1.363, 0.029, 1.024)
  block(g, m.red, -3.92, 0.562, 4.04, 1.358, 1.066, 1.016)
  block(g, m.red, W - 0.405, 0.7015, 2.835, 0.719, 1.403, 0.715)
  block(g, m.stone, 0, 0.0645, 0.84, 1.32, 0.129, 1.22)
  for (const s of sides) {
    block(g, m.cream, s * 3.92, 0.505, L - 0.505, 2.64, 1.01, 0.98)
    block(g, m.stone, s * 3.92, 0.052, L - 0.505, 2.68, 0.104, 1.014)
  }
  pedestal(g, m, 1.322)
  pedestal(g, m, -1.105)
  batch(g, Object.values(m))
  g.position.set(X, floor616, Z)
  scene.add(g)
}
