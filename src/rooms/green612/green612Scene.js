import * as T from 'three'
import { add, mat, group, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, curve, rosette, candle } from '../rocaille/rocaille.js'
import { greenFinish } from './green612Finish.js'
import { green612Origin, green612Cuts, half612 as W, floor612, rail612 } from './green612.js'
const q = Math.PI / 2,
  H = 4.94,
  sides = [-1, 1]

function foliage(g, m, x, y, z, size, sign) {
  const f = group(g, x, y, z)
  f.scale.set(size * sign, size, size)
  curve(
    f,
    m,
    [
      [0, 0, 0],
      [0.12, -0.036, 0.01],
      [0.2, 0.025, 0.02],
      [0.18, 0.106, 0.009],
      [0.133, 0.086, 0.01],
    ],
    0.009,
  )
  for (let j = 0; j < 4; j++) {
    bead(f, m, 0.03 + 0.038 * j, -0.014 + 0.005 * j, 0.013, 0.012, 0.044, 0.011).rotation.z = -0.6 - 0.32 * j
  }
}
function panelling(g, m, L) {
  block(g, m.cream, 0, 0.463, 0, L, 0.926, 0.052)
  const n = Math.max(2, Math.round(L / 0.805)),
    step = L / n
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + step * (i + 0.5)
    frame(g, m.gilt, x, 0.474, 0.032, step - 0.074, 0.718, 0.008, 0.008)
    frame(g, m.cream, x, 0.474, 0.038, step - 0.119, 0.671, 0.026, 0.021)
    frame(g, m.gilt, x, 0.474, 0.047, step - 0.139, 0.652, 0.009, 0.011)
  }
  for (const [y, w, material] of [
    [0.055, 0.103, m.cream],
    [0.111, 0.011, m.bronze],
    [0.839, 0.019, m.gilt],
    [0.894, 0.065, m.cream],
    [0.929, 0.018, m.gilt],
  ])
    block(g, material, 0, y, 0.03, L, w, 0.065)
  block(g, m.cream, 0, H - 0.175, 0.0, L, 0.39, 0.05)
  for (let j = 0; j < 9; j++) {
    const t = j / 8
    block(
      g,
      j === 0 || j === 2 || j === 8 ? m.gilt : m.cream,
      0,
      H - 0.373 + 0.043 * j,
      0.029 + 0.245 * t * t,
      L,
      0.05,
      0.054,
    )
  }
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + step * (i + 0.5)
    rosette(g, m.gilt, x, 4.685, 0.105, 0.052)
    for (const k of sides) foliage(g, m.gilt, x, 4.69, 0.106, 1.22, k)
  }
}
function pilaster(g, m, x, width) {
  block(g, m.cream, x, 2.754, 0.011, width, 3.614, 0.06)
  frame(g, m.gilt, x, 2.752, 0.049, width * 0.64, 3.505, 0.009, 0.009)
  for (const y of [1.135, 2.78, 4.366]) {
    rosette(g, m.gilt, x, y, 0.066, 0.042)
    for (const k of sides) foliage(g, m.gilt, x, y, 0.06, width * 1.39, k)
    for (const k of sides) bead(g, m.gilt, x, y + 0.081 * k, 0.061, 0.014, 0.062, 0.012)
  }
}
function mirror(g, m, fire) {
  const a = group(g, fire ? 0.838 : -0.838, 0, 0)
  block(a, m.cream, 0, 2.75, 0.02, 1.984, 3.618, 0.058)
  frame(a, m.gilt, 0, 2.736, 0.056, 1.87, 3.5, 0.015, 0.012)
  const h = fire ? 3.11 : 3.314,
    base = fire ? 1.083 : 0.93
  panel(a, m.mirror, 0, base + h / 2, 0.066, 1.244, h)
  frame(a, m.gilt, 0, base + h / 2, 0.068, 1.25, h, 0.023, 0.045)
  frame(a, m.gilt, 0, base + h / 2, 0.082, 1.342, h + 0.085, 0.008, 0.012)
  for (const k of sides) {
    const x = 0.79 * k
    for (const v of [-0.059, 0.059]) block(a, m.gilt, x + v, 2.75, 0.063, 0.008, 3.2, 0.015)
    for (const y of [1.175, 4.165]) {
      for (const t of sides) foliage(a, m.gilt, x, y, 0.076, 0.64, t)
      rosette(a, m.gilt, x, y, 0.089, 0.069)
    }
    const y = base + h
    curve(
      a,
      m.gilt,
      [
        [k * 0.658, y - 0.225, 0.087],
        [k * 0.61, y - 0.04, 0.089],
        [k * 0.4, y + 0.053, 0.073],
        [k * 0.21, y + 0.147, 0.08],
        [0, y + 0.201, 0.062],
      ],
      0.022,
    )
    foliage(a, m.gilt, k * 0.25, y + 0.087, 0.088, 1.1, k)
    if (fire) {
      const s = group(a, k * 0.678, 2.065, 0.071)
      bead(s, m.gilt, 0, 0, 0, 0.028, 0.164, 0.029)
      for (const i of sides) {
        curve(
          s,
          m.gilt,
          [
            [0, -0.04, 0.013],
            [i * 0.04, -0.065, 0.09],
            [i * 0.094, -0.014, 0.147],
            [i * 0.1, 0.055, 0.158],
          ],
          0.01,
        )
        candle(s, m, i * 0.1, 0.072, 0.158, 0.76)
      }
    }
  }
  rosette(a, m.gilt, 0, base + h + 0.17, 0.083, 0.103)
}
export function green612Room(scene, cuts, texture) {
  const [X, Z] = green612Origin
  for (const [x, z, w, d] of green612Cuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = new T.Group(),
    m = greenFinish(texture)
  panel(g, m.floor, 0, 0, 3.294, 2 * W + 0.016, 6.6).rotation.x = -q
  panel(g, m.cream, 0, H, 3.296, 2 * W + 0.035, 6.62).rotation.x = q
  const back = group(g, 0, 0, 0.002)
  block(back, m.silk, 0, H / 2, -0.022, 2 * W, H, 0.045)
  panelling(back, m, 2 * W)
  for (const x of sides) {
    const side = group(g, x * W, 0, 2.019, -x * q)
    block(side, m.silk, 0, H / 2, -0.023, 4.043, H, 0.048)
    panelling(side, m, 4.038)
    pilaster(side, m, 1.94 * x, 0.154)
    pilaster(side, m, 0.29 * x, 0.242)
    pilaster(side, m, -1.935 * x, 0.159)
    mirror(side, m, x > 0)
    pilaster(back, m, 2.55 * x, 0.06)
    // Finish the exposed section of jamb facing the visitor.
    block(g, m.cream, x * (W - 0.013), H * 0.5, 4.047, 0.099, H, 0.046)
    block(g, m.gilt, x * (W - 0.049), H * 0.5, 4.079, 0.009, H - 0.05, 0.018)
  }
  const south = group(g, 0, 0, 6.55, Math.PI)
  block(south, m.cream, 0, H * 0.5, -0.026, 5.99, H, 0.046)
  panelling(south, m, 5.97)
  for (let i = -1; i <= 1; i++) {
    block(south, m.silk, i * 1.78, 2.75, 0.006, 1.54, 3.52, 0.038)
    frame(south, m.gilt, i * 1.78, 2.75, 0.026, 1.56, 3.54, 0.014, 0.012)
  }
  // The chandelier is hung at the point obtained from both photographs.
  const rose = group(g, 0.073, H - 0.047, 2.916)
  for (const a of [0.14, 0.24, 0.48]) add(rose, new T.TorusGeometry(a, 0.014, 6, 48), m.gilt).rotation.x = q
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    bead(rose, m.cream, Math.sin(a) * 0.354, 0, Math.cos(a) * 0.354, 0.043, 0.036, 0.153).rotation.y = a
  }
  for (let j = 0; j < 12; j++)
    add(g, new T.TorusGeometry(0.056, 0.008, 6, 16), m.bronze, 0.073, 3.847 + 0.09 * j, 2.916, (j % 2) * q)
  // Low front rail. Leave the sightlines from both entrances open.
  for (const k of [-2.54, 0, 2.54]) {
    block(g, m.bronze, k, 0.182, rail612, 0.022, 0.365, 0.022)
    block(g, m.bronze, k, 0.009, rail612, 0.104, 0.019, 0.129)
  }
  block(g, m.bronze, 0, 0.362, rail612, 5.12, 0.024, 0.021)
  block(g, m.gilt, 0, 0.375, rail612, 5.12, 0.003, 0.023)
  batch(g, Object.values(m))
  g.position.set(X, floor612, Z)
  scene.add(g)
}
