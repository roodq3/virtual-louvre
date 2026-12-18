import * as T from 'three'
import { add, plane, group, box, mat } from '../../core/scene.js'
import { courtOrigin, flight, courtCuts } from './northCourt.js'
import { courtFinish } from './northCourtFinish.js'
const pi = Math.PI
function arch(g, x, z, r, spring, depth, material) {
  const a = new T.Shape()
  a.moveTo(-r, spring)
  for (let i = 1; i <= 44; i++) {
    const t = (pi * i) / 44
    a.lineTo(-r * Math.cos(t), spring + Math.sin(t) * r)
  }
  a.lineTo(r, 8.18)
  a.lineTo(-r, 8.18)
  a.closePath()
  add(g, new T.ExtrudeGeometry(a, { bevelEnabled: false, depth }), material, x, 0, z)
}
function landing(g, s, steps) {
  const { axis: x, start, run, rise, count, end } = flight
  for (const k of [-1, 1]) {
    s(x + k * 1.747, 4.47, 12.55, 0.133, 8.94, 6.49)
    for (const [h, d, w, c] of [
      [5.72, 0.081, 0.157, 0x78634f],
      [5.84, 0.183, 0.221, 0x9f896f],
      [5.97, 0.046, 0.266, 0xbaa287],
      [6.04, 0.094, 0.349, 0x987e64],
      [6.12, 0.047, 0.374, 0xc4aa89],
    ]) {
      box(g, x + k * 1.728, h, 12.556, w, d, 6.394, c)
    }
    for (let i = 0; i < 14; i++) {
      const z = 9.724 + i * 0.399
      box(g, x + 1.622 * k, 6.562, z, 0.104, 0.821, 0.062, 0x8e745a)
      box(g, x + 1.622 * k, 6.212, z, 0.133, 0.146, 0.133, 0x715c49)
    }
    box(g, x + 1.627 * k, 6.98, 12.43, 0.162, 0.112, 5.822, 0x715a46)
  }
  const step = run / count
  for (let i = 0; i < count; i++) {
    const y = (rise * (i + 1)) / count,
      z = start + (i + 0.5) * step
    add(g, new T.BoxGeometry(3.406, y, step + 0.001), steps, x, y / 2, z)
    box(g, x, y - 0.014, z - step * 0.5 - 0.012, 3.39, 0.026, 0.022, 0xa28e72)
    box(g, x, y - 0.034, z - step * 0.5 - 0.005, 3.39, 0.014, 0.012, 0x443526)
  }
  add(
    g,
    new T.BoxGeometry(3.449, rise, end - start - run + 0.04),
    steps,
    x,
    rise / 2,
    (start + run + end) / 2 + 0.02,
  )
  s(x, 4.52, end + 0.081, 3.62, 9.04, 0.162)
  for (const [h, d, c] of [
    [4.29, 0.042, 0x624e39],
    [4.357, 0.036, 0x473b32],
    [4.431, 0.046, 0x735f4c],
    [6.34, 0.112, 0xa48c72],
  ])
    box(g, x, h, end - 0.035, 3.46, d, 0.112, c)
  box(g, x, rise + 0.607, 15.08, 1.254, 1.214, 0.627, 0xb19d81)
  box(g, x, rise + 1.221, 15.08, 1.253, 0.018, 0.62, 0x837865)
  // Stair window and rebated surrounds visible in the 2023 plate.
  box(g, x, 7.564, end - 0.069, 1.346, 2.259, 0.093, 0x493326)
  for (const k of [-1, 1]) {
    s(x + 1.21 * k, 7.465, end - 0.18, 0.565, 2.153, 0.385)
    for (const j of [-1, 0, 1])
      box(g, x + 0.3 * k, 7.559 + 0.709 * j, end - 0.117, 0.54, 0.645, 0.014, 0xfff5d8)
  }
  box(g, x, 8.87, 12.312, 3.61, 0.12, 6.589, 0xa48e78)
}
function portal(g) {
  // The two leaves facing 328 retain the closed view in CD201348.
  // Opening them near the threshold keeps the 326 plan route usable.
  const hinges = []
  box(g, 13.78, 3.311, 0.13, 2.083, 0.8, 0.104, 0x302923)
  for (const side of [-1, 1]) {
    box(g, 13.78, 3.311, 0.13 + 0.06 * side, 1.772, 0.511, 0.036, 0x3f3731)
    box(g, 13.78 + side * 1.08, 1.866, 0.13, 0.1, 3.733, 0.193, 0x332c25)
    for (const y of [3.02, 3.605]) box(g, 13.78, y, 0.13 + 0.08 * side, 1.839, 0.034, 0.04, 0x201e1c)
  }
  for (const side of [-1, 1]) {
    const door = group(g, 13.78 + side * 1.033, 0, 0.131)
    hinges.push([door, side])
    const panel = (a, y, z, w, h, d, color) => {
      // Independent door materials keep the hinges out of static joinery batches.
      const piece = box(door, -side * a, y, z, w, h, d, color)
      piece.material = mat({ vertexColors: true })
    }
    panel(0.518, 1.455, 0, 1.034, 2.91, 0.067, 0x2e2925)
    for (const exposed of [-1, 1]) {
      for (const [y, h] of [
        [0.51, 0.668],
        [1.086, 0.208],
        [2.058, 1.361],
      ]) {
        panel(0.513, y, 0.039 * exposed, 0.798, h, 0.04, 0x38322d)
        for (const sign of [-1, 1]) {
          panel(0.515 + sign * 0.392, y, 0.062 * exposed, 0.032, h, 0.015, 0x241f1e)
          panel(0.515, y + (h / 2) * sign, 0.059 * exposed, 0.814, 0.037, 0.024, 0x221e1b)
        }
      }
      panel(0.952, 1.067, 0.08 * exposed, 0.028, 0.099, 0.04, 0x957b4a)
    }
  }
  const [x, z] = courtOrigin
  return (a, b) => {
    const q = T.MathUtils.smoothstep(Math.hypot(a - x - 13.78, b - z - 0.13), 0.97, 2.66)
    for (const [door, k] of hinges) door.rotation.y = (-k * (1 - q) * pi) / 2
  }
}
function loggia(g, stone, s) {
  // Two curved niches and their flanking pilasters.
  for (const k of [-1, 1]) {
    const z = k < 0 ? 0.128 : 8.985
    for (let i = 0; i < 24; i++) {
      const t = ((i + 0.5) * pi) / 24
      const a = 9.552 + 1.38 * Math.cos(t),
        b = z + k * 1.096 * Math.sin(t)
      const part = s(a, 3.932, b, 0.184, 7.864, 0.129)
      part.rotation.y = Math.atan2(-k * 1.096 * Math.cos(t), -1.38 * Math.sin(t))
    }
    for (const x of [3.17, 6.986, 8.001, 11.117, 12.394, 15.317]) {
      s(x, 2.566, z - k * 0.073, 0.371, 5.132, 0.371)
      for (const [y, h, w, c] of [
        [0.095, 0.19, 0.54, 0x866e57],
        [0.219, 0.051, 0.474, 0xaa927a],
        [4.739, 0.116, 0.459, 0xa28c70],
        [4.851, 0.127, 0.531, 0xbca286],
        [4.95, 0.069, 0.593, 0x7e684f],
        [5.039, 0.122, 0.674, 0xbb9f7e],
        [5.127, 0.066, 0.703, 0xd0b590],
      ])
        box(g, x, y, z - k * 0.089, w, h, w, c)
    }
    for (const [a, b] of [
      [0.028, 3.288],
      [6.927, 8.211],
      [10.883, 12.73],
      [14.842, 15.604],
    ]) {
      s((a + b) / 2, 4.06, z, b - a, 8.12, 0.144)
      for (const y of [0.174, 4.951, 5.057])
        box(g, (a + b) / 2, y, z - k * 0.089, b - a, 0.083, 0.086, 0x988269)
    }
  }
  // Actual rectangular openings have lintels below the vault spring.
  s(4.931, 5.845, 0.012, 3.132, 4.296, 0.366)
  s(5.269, 6.788, 9.092, 3.584, 2.317, 0.305)
  s(13.78, 5.947, 0.018, 2.112, 4.532, 0.362)
  s(13.703, 6.033, 9.109, 2.38, 4.084, 0.373)
  for (const x of [3.342, 6.588]) s(x, 1.85, -0.653, 0.224, 3.7, 1.664)
  for (const x of [12.635, 14.927]) s(x, 1.91, -0.712, 0.166, 3.82, 1.796)
  for (const x of [12.639, 14.908]) s(x, 2.024, 9.775, 0.181, 4.05, 1.657)
  s(15.554, 4.01, 4.739, 0.213, 8.02, 9.69)
  s(0.025, 4.029, 2.365, 0.237, 8.058, 4.893)
  s(0.039, 5.886, 6.271, 0.262, 4.36, 2.932)
  s(1.739, 4.086, 7.326, 3.51, 8.172, 0.282)
  s(3.489, 4.047, 8.255, 0.229, 8.081, 1.903)
  for (const x of [5.28, 9.551, 13.781]) {
    const radius = x === 9.551 ? 1.403 : 1.649
    arch(g, x, 0.047, radius, 5.078, 0.284, stone)
    arch(g, x, 8.753, radius, x === 5.28 ? 5.57 : 5.078, 0.246, stone)
  }
  // Shallow barrel with transverse dressed-stone ribs.
  const vault = new T.CylinderGeometry(6.323, 6.323, 15.65, 60, 1, true, -0.808, 1.616)
  const roof = add(g, vault, stone, 7.79, 1.786, 4.559)
  roof.rotation.set(0, 0, pi / 2)
  roof.rotateY(pi / 2)
  for (const x of [3.255, 6.975, 8.033, 11.113, 12.423, 15.309]) {
    for (let i = 0; i < 36; i++) {
      const t = ((i + 0.5) / 36 - 0.5) * 1.62
      box(
        g,
        x,
        1.758 + 6.285 * Math.cos(t),
        4.554 + 6.285 * Math.sin(t),
        0.167,
        0.097,
        0.297,
        0xb9a284,
      ).rotation.x = t
    }
  }
}
export function northCourtRoom(scene, cuts, tex) {
  const [x, z] = courtOrigin
  for (const [a, b, w, d] of courtCuts) cuts.push([x + a, z + b, w, d])
  if (!tex) return
  const g = group(scene, x, 0, z)
  const stone = courtFinish(tex, 'WALL'),
    floor = courtFinish(tex, 'MARBLE')
  const s = (x, y, z, w, h, d) => add(g, new T.BoxGeometry(w, h, d), stone, x, y, z)
  // The west return stops before 334. The east corridor joins the
  // vestibule of 328 without covering its black paving.
  for (const [a, b, w, d] of [
    [7.8, 3.71, 15.6, 7.42],
    [9.58, 8.259, 12.05, 1.69],
    [5.265, 9.27, 3.48, 0.352],
    [13.727, 9.847, 2.189, 1.511],
    [4.934, -0.782, 2.845, 1.575],
    [13.78, -0.763, 2.05, 1.538],
    [9.55, 9.538, 2.15, 0.923],
  ])
    add(g, plane(w, d), floor, a, 0.011, b).rotation.x = -pi / 2
  loggia(g, stone, s)
  landing(g, s, courtFinish(tex, 'FLIGHT'))
  box(g, 14.578, 0.715, 1.028, 0.691, 1.43, 0.742, 0xc9b49b)
  box(g, 14.578, 1.49, 1.028, 0.258, 0.145, 0.249, 0xd1c2ac)
  box(g, 9.55, 0.085, 8.666, 3.395, 0.153, 0.767, 0xcaba9f)
  box(g, 9.55, 0.151, 8.666, 3.368, 0.026, 0.745, 0x716556)
  scene.userData.courtDoor = portal(g)
}
