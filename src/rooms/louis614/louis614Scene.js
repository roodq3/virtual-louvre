import * as T from 'three'
import { group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { mapped } from '../dange/dangeScene.js'
import { turn, bead, curve, rosette } from '../rocaille/rocaille.js'
import {
  louis614Origin,
  louis614Cuts,
  floor614,
  side614 as side,
  front614 as front,
  back614 as back,
  end614 as end,
} from './louis614.js'
import { finish614 } from './louis614Finish.js'
const q = Math.PI / 2,
  H = 4.76,
  L = 15.34,
  sides = [-1, 1]
// Four corners of each recess in the museum reference OO140293,
// followed by its shape and centre from research/614-glass.csv.
const lights = [
  [
    [151, 163, 206, 165, 206, 220, 151, 218],
    [755, 164, 808, 161, 808, 213, 755, 214],
    0.326,
    0.268,
    0.161,
    1.822,
  ],
  [
    [150, 238, 175, 238, 175, 286, 150, 286],
    [784, 235, 811, 234, 811, 284, 784, 285],
    0.168,
    0.24,
    0.266,
    1.466,
  ],
  [
    [225, 153, 254, 156, 254, 259, 225, 261],
    [704, 155, 737, 153, 737, 265, 704, 264],
    0.21,
    0.562,
    -0.211,
    1.737,
  ],
  [
    [195, 276, 260, 276, 260, 316, 195, 317],
    [700, 274, 764, 276, 764, 317, 700, 316],
    0.413,
    0.206,
    -0.138,
    1.275,
  ],
]
function showcase(g, m, s) {
  const wall = group(g, s * side, 0, front / 2, -s * q)
  block(wall, m.dark, 0, H / 2, -0.055, front, H, 0.11)
  panel(wall, m.mirror, s * 0.261, 1.746, 0.004, 0.95, 1.73)
  frame(wall, m.dark, s * 0.261, 1.746, 0.007, 0.95, 1.73, 0.026, 0.014)
  const yaw = -s * Math.atan2(end - front, back - side)
  const face = group(g, (s * (side + back)) / 2, 0, (front + end) / 2, yaw)
  const W = Math.hypot(end - front, back - side)
  block(face, m.case, 0, H / 2, -0.034, W, H, 0.068)
  block(face, m.dark, 0, 0.06, 0.008, W, 0.12, 0.023)
  block(face, m.dark, 0, 1.52, 0.002, 1.06, 1.39, 0.014)
  frame(face, m.dark, 0, 1.52, 0.014, 1.06, 1.39, 0.013, 0.026)
  for (const [l, r, w, h, u, y] of lights) {
    const x = u * s
    frame(face, m.rim, x, y, 0.012, w, h, 0.008, 0.013)
    mapped(face, m.image, x, y, 0.019, w, h, s === 1 ? r : l, 950, 500)
    block(face, m.bright, x, y + h / 2 - 0.002, 0.022, w - 0.005, 0.003, 0.006)
  }
  panel(face, m.glass, 0, 1.52, 0.033, 1.059, 1.39)
  // The narrow grey labels are visible on the edges in both photographs.
  for (const k of sides) {
    const x = k * 0.671
    block(face, m.label, x, 1.644, 0.009, 0.136, 0.754, 0.017)
    for (let j = 0; j < 33; j++) {
      if (j % 9 === 7 || j % 9 === 8) continue
      const a = 0.076 + 0.037 * Math.abs(Math.cos(j * 5.63))
      panel(face, m.type, x - 0.055 + a / 2, 1.997 - 0.021 * j, 0.018, a, j % 9 ? 0.003 : 0.007)
    }
  }
}
function rail(g, m) {
  const a = 0.727
  for (const s of sides) {
    turn(
      g,
      m.steel,
      [
        [0, 0],
        [0.122, 0],
        [0.125, 0.014],
        [0.109, 0.029],
        [0.041, 0.037],
        [0.021, 0.056],
        [0.013, 0.091],
        [0.013, 0.913],
        [0.022, 0.924],
        [0.017, 0.938],
        [0, 0.941],
      ],
      a * s,
      0,
      0.727,
    )
    bead(g, m.steel, a * s, 0.948, 0.727, 0.026)
  }
  curve(
    g,
    m.rope,
    [
      [-a, 0.904, 0.727],
      [-0.42, 0.747, 0.727],
      [0, 0.681, 0.727],
      [0.42, 0.747, 0.727],
      [a, 0.904, 0.727],
    ],
    0.009,
  )
}
export function louis614Room(scene, cuts, texture) {
  const [x, z] = louis614Origin
  for (const [u, v, w, d] of louis614Cuts) cuts.push([x + u, z + v, w, d])
  if (!texture) return
  const g = new T.Group()
  const m = {
    ...finish614(texture),
    rim: mat({ color: 0x4f5455 }),
    bright: mat({ color: 0xf8f3df }),
    label: mat({ color: 0x404754 }),
    type: mat({ color: 0x747780 }),
    steel: mat({ color: 0x9a9688 }),
    rope: mat({ color: 0x36181c }),
    image: mat({ map: texture('/rooms/291802.jpg', 950) }),
  }
  const surround = (x, z, a, w) => {
    const wall = group(g, x, 0, z, a)
    block(wall, m.wall, 0, H / 2, -0.013, w, H, 0.044)
    block(wall, m.dark, 0, 0.069, 0.014, w, 0.138, 0.028)
    block(wall, m.dark, 0, H - 0.119, 0.03, w, 0.238, 0.077)
  }
  // Keep the three west and two east openings at the plan coordinates.
  for (const [lo, hi, left, right] of [
    [0, 4.16, -2.275, 2.275],
    [4.16, 12.87, -2.405, 2.29],
    [12.87, L, -2.925, 2.665],
  ]) {
    for (const y of [0, H])
      panel(g, y ? m.dark : m.floor, (left + right) / 2, y, (lo + hi) / 2, right - left, hi - lo).rotation.x =
        y ? q : -q
  }
  surround(0, 0, 0, 4.55)
  surround(-0.13, L, Math.PI, 5.59)
  surround(-2.27, 2.08, q, 4.16)
  surround(2.27, 2.08, -q, 4.16)
  surround(-2.396, 7.215, q, 2.73)
  surround(-2.396, 11.44, q, 2.6)
  surround(2.26, 9.36, -q, 6.76)
  for (const s of sides) {
    showcase(g, m, s)
    block(g, m.dark, s * 0.767, 3.847, 0.019, 0.006, 1.675, 0.012)
  }
  rail(g, m)
  batch(g, Object.values(m))
  g.position.set(x, floor614, z)
  scene.add(g)
}

export function louis614Object(scene, w, texture) {
  const g = new T.Group(),
    m = finish614(texture, true)
  const a = w.width,
    b = w.height
  panel(g, mat({ map: texture('/art/' + w.id + '.jpg', 1500) }), 0, 0, 0, a, b)
  for (const [start, stop, depth, material] of [
    [0, 0.2, -0.043, m.reed],
    [0, 0.009, 0.007, m.light],
    [0.009, 0.023, 0.013, m.gold],
    [0.023, 0.041, 0.005, m.reed],
    [0.041, 0.057, 0.019, m.light],
    [0.057, 0.108, 0.009, m.gold],
    [0.108, 0.122, 0.022, m.reed],
    [0.122, 0.158, 0.032, m.gold],
    [0.158, 0.165, 0.046, m.light],
    [0.165, 0.192, 0.019, m.reed],
    [0.192, 0.2, 0.014, m.gold],
  ]) {
    frame(g, material, 0, 0, depth, a + 2 * start, b + 1.875 * start, stop - start, depth < 0 ? 0.074 : 0.025)
  }
  for (const s of sides) {
    for (const t of sides) {
      const x = s * 0.792,
        y = t * 1.03
      rosette(g, m.gold, x, y, 0.062, 0.055)
      for (const [u, v] of [
        [s, 0],
        [0, t],
      ]) {
        curve(
          g,
          m.light,
          [
            [x, y, 0.065],
            [x + 0.098 * u, y + 0.098 * v, 0.063],
            [x + 0.111 * u - 0.092 * v * s * t, y + 0.111 * v - 0.092 * u * s * t, 0.061],
            [x + 0.073 * u - 0.112 * v * s * t, y + 0.073 * v - 0.112 * u * s * t, 0.059],
            [x + 0.044 * u - 0.083 * v * s * t, y + 0.044 * v - 0.083 * u * s * t, 0.057],
          ],
          0.013,
        )
      }
    }
    for (let j = -17; j <= 17; j++) bead(g, m.light, j * 0.042, s * 1.012, 0.026, 0.0075)
    for (let j = -23; j <= 23; j++) bead(g, m.light, s * 0.765, j * 0.042, 0.026, 0.0075)
  }
  batch(g, Object.values(m))
  g.position.set(w.x, w.y, w.z)
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
