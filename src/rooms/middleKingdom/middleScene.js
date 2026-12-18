import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import { display } from '../oldKingdom/kingdomScene.js'
import { label } from '../egypt/egyptLabel.js'
import { middleOrigin, middleBounds, middleSets } from './middleKingdom.js'
import { middleFinish } from './middleFinish.js'
const [X, Z] = middleOrigin,
  pi = Math.PI,
  q = pi / 2
function shell(g, m) {
  panel(g, m.floor, 0, 0.012, 0, 12.98, 14.68).rotation.x = -q
  panel(g, m.ceiling, 0, 6.32, 0, 12.96, 14.68).rotation.x = q
  panel(g, m.floor, 1.04, 0.012, -8.64, 2.68, 2.62).rotation.x = -q
  block(g, m.wall, -6.32, 3.16, 0, 0.15, 6.32, 14.62)
  block(g, m.oak, -6.228, 0.072, 0, 0.039, 0.144, 14.62)
  for (const s of [-1, 1]) block(g, m.wall, 1.04 + s * 1.45, 2.66, -8.64, 0.24, 5.32, 2.64)
  block(g, m.wall, 1.04, 5.386, -8.64, 2.67, 0.132, 2.64)
  for (const [z, spans, doors] of [
    [
      -7.295,
      [
        [-6.35, -0.29],
        [2.37, 6.36],
      ],
      [[1.04, 2.66, 5.32]],
    ],
    [
      7.277,
      [
        [-6.35, -3.53],
        [-1.84, 3.82],
        [5.53, 6.36],
      ],
      [
        [-2.685, 1.69, 4.34],
        [4.675, 1.71, 4.34],
      ],
    ],
  ]) {
    const side = Math.sign(z)
    for (const [a, b] of spans) {
      block(g, m.wall, (a + b) / 2, 3.16, z, b - a, 6.32, 0.115)
      block(g, m.oak, (a + b) / 2, 0.071, z - side * 0.083, b - a, 0.142, 0.05)
    }
    for (const [x, width, h] of doors) {
      block(g, m.wall, x, (6.32 + h) / 2, z, width + 0.01, 6.32 - h, 0.13)
      const end = group(g, x, 0, z - side * 0.081, side > 0 ? 0 : pi)
      label(end, m, side > 0 ? '637' : '635', -width * 0.5 - 0.34, 3.28, 0, 0.42, 0.26, true)
      if (side > 0) panel(g, m.floor, x, 0.012, 7.697, width, 0.842).rotation.x = -q
    }
  }
  for (let j = -2; j <= 2; j++)
    for (const x of [-4.54, 1.61, 3.15]) {
      add(g, new T.CylinderGeometry(0.076, 0.083, 0.031, 24), m.chrome, x, 6.301, j * 3)
      add(g, new T.CylinderGeometry(0.056, 0.069, 0.017, 24), m.lamp, x, 6.28, j * 3)
    }
}
function windowBay(g, m) {
  const w = group(g, 5.972, 0, -0.37, -q)
  // The circular head and straight reveals share a spring line.
  const radius = 1.454,
    spring = 4.35
  for (const [a, b] of [
    [-6.95, -radius],
    [radius, 7.69],
  ]) {
    block(w, m.wall, (a + b) / 2, 3.16, -0.21, b - a, 6.32, 0.42)
    block(w, m.oak, (a + b) / 2, 0.08, 0.021, b - a, 0.16, 0.04)
  }
  const shape = new T.Shape()
  shape.moveTo(-radius, spring)
  shape.absarc(0, spring, radius, pi, 0, true)
  shape.lineTo(radius, 6.32)
  shape.lineTo(-radius, 6.32)
  shape.closePath()
  add(
    w,
    new T.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false, curveSegments: 32 }),
    m.wall.clone(),
    0,
    0,
    -0.42,
  )
  block(w, m.wall, 0, 0.304, -0.21, 2 * radius, 0.605, 0.42)
  block(w, m.stone, 0, 0.613, -0.168, 2 * radius, 0.028, 0.55)
  panel(w, m.screen, 0, 3.18, -0.401, 2 * radius, 5.29)
  block(w, m.chrome, 0, spring, -0.364, 2.91, 0.072, 0.066)
  for (const offset of [-0.713, 0, 0.713]) block(w, m.edge, offset, 2.501, -0.367, 0.025, 3.69, 0.043)
  for (const r of [1.409, 1.025]) {
    const arch = add(w, new T.TorusGeometry(r, 0.032, 8, 64, pi), m.chrome.clone(), 0, spring, -0.365)
    arch.renderOrder = 1
  }
  for (let i = 1; i < 8; i++) {
    const t = (i * pi) / 8
    block(w, m.chrome, 1.22 * Math.cos(t), spring + 1.22 * Math.sin(t), -0.36, 0.368, 0.038, 0.058).rotation.z =
      t
  }
  const card = group(g, 5.907, 0, -2.368, -q)
  block(card, m.metal, 0, 0.81, 0, 0.723, 1.62, 0.29)
  label(group(g, 5.75, 0, -2.368, q), m, 'Le Moyen Empire', 0, 1.416, 0, 0.566, 0.068)
}
// A recessed case, with its origin on the front plane of the glazing.
function recessed(g, m, width, low, high, height, split) {
  const h = high - low
  block(g, m.wall, 0, height / 2, -0.473, width, height, 0.16)
  block(g, m.wall, 0, low / 2, -0.182, width, low, 0.394)
  block(g, m.wall, 0, (height + high) / 2, -0.182, width, height - high, 0.394)
  for (const s of [-1, 1]) block(g, m.wall, s * (width / 2 - 0.077), (low + high) / 2, -0.181, 0.154, h, 0.398)
  block(g, m.caseBack, 0, (low + high) / 2, -0.36, width - 0.295, h, 0.072)
  block(g, m.card, 0, low - 0.013, -0.167, width - 0.3, 0.036, 0.364)
  block(g, m.metal, 0, low - 0.049, 0.015, width - 0.3, 0.087, 0.059)
  block(g, m.chrome, 0, high - 0.021, -0.03, width - 0.298, 0.041, 0.051)
  for (const f of [-1, 1])
    block(g, m.lamp, f * width * 0.265, high - 0.036, -0.141, width * 0.391, 0.021, 0.064)
  panel(g, m.glass, 0, (low + high) / 2, 0.014, width - 0.294, h)
  if (split) {
    block(g, m.glass, 0.77, 1.392, -0.17, 1.264, 0.014, 0.31)
    block(g, m.edge, 0.77, 1.386, -0.006, 1.264, 0.008, 0.012)
    block(g, m.edge, 0.134, (low + high) / 2, -0.023, 0.015, h, 0.052)
  }
}
function cases(g, m, sets) {
  recessed(group(g, -1.683, 0, -0.214), m, 3.723, 1.005, 2.818, 6.312, true)
  recessed(group(g, -3.068, 0, 2.037, q), m, 5.11, 0.882, 2.782, 3.69, false)
  // Shadowed strip of the partition facing the study gallery.
  const inner = group(g, -3.728, 0, 1.828, -q)
  block(inner, m.wall, 0, 1.825, 0, 5.55, 3.65, 0.064)
  for (const end of [-1, 1]) block(inner, m.chrome, 0, 1.592 + end * 1.071, 0.05, 5.09, 0.047, 0.05)
  for (let j = -2; j <= 2; j++) block(inner, m.edge, j * 1.031, 1.59, 0.047, 0.013, 2.14, 0.03)
  panel(inner, m.glass, 0, 1.589, 0.061, 5.12, 2.14)
  label(group(g, -3.81, 0, 2.6, q), m, 'Galerie d’étude', 0, 1.69, 0, 1.07, 0.117)
  block(sets[0], m.band, -3.767, 1.59, 1.828, 0.01, 2.124, 5.12)
  block(sets[1], m.band, 5.751, 1.343, -2.368, 0.015, 0.489, 0.667)
  // The small slide and the vertical fragment rest on different supports.
  for (const u of [-0.891, -0.81]) block(g, m.metal, u, 1.451, -0.491, 0.012, 0.012, 0.094)
  block(g, m.stone, -2.21, 1.296, -0.517, 0.45, 0.028, 0.119)
  for (const end of [-1, 1]) block(g, m.metal, -3.384, 0.943, 2.71 + 0.268 * end, 0.149, 0.114, 0.053)
  const head = group(g, -1.3, 0, 1.53)
  display(head, m, 0.761, 0.753, 0.981, 2.19)
  block(head, m.stone, 0, 1.033, 0, 0.195, 0.105, 0.169)
  for (const [x, z, w, d, h, top] of [
    [4.82, 1.97, 1.163, 1.621, 0.271, 2.78],
    [5.02, 0.12, 1.21, 1.773, 0.277, 2.88],
  ]) {
    const c = group(g, x, 0, z, -q)
    display(c, m, w, d, h, top)
    block(c, m.metal, 0, 0.057, 0, w - 0.045, 0.096, d - 0.043)
  }
  for (const [x, z, width, h, d] of [
    [3.16, -6.66, 0.57, 1.717, 0.598],
    [4.27, -4.49, 0.701, 0.972, 0.725],
    [2.53, -5.15, 0.653, 0.879, 0.678],
  ]) {
    block(g, m.stone, x, h / 2, z, width, h, d)
    block(g, m.edge, x, 0.028, z, width + 0.015, 0.036, d + 0.014)
  }
  const lintel = group(g, 5.58, 0, -4.67, -q)
  block(lintel, m.metal, 0, 1.482, -0.333, 2.56, 1.275, 0.066)
  block(lintel, m.metal, 0, 0.903, -0.151, 2.56, 0.08, 0.38)
  panel(lintel, m.glass, 0, 1.51, 0.012, 2.56, 1.21)
  for (const s of [-1, 1]) panel(lintel, m.glass, s * 1.278, 1.51, -0.161, 0.346, 1.219).rotation.y = q
  const island = group(g, 3.12, 0, -2.58)
  display(island, m, 0.972, 0.891, 0.216, 2.13)
  block(island, m.stone, 0, 0.559, 0, 0.455, 0.687, 0.434)
  // The basket bearer is visible as a silhouette only. Its provenance is
  // not established. The whole case opens the room catalogue.
  const outline = [
    [1342, 680],
    [1381, 680],
    [1368, 697],
    [1376, 712],
    [1370, 748],
    [1365, 769],
    [1369, 801],
    [1347, 801],
    [1344, 776],
    [1346, 753],
    [1343, 725],
    [1355, 711],
    [1352, 698],
  ]
  const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2((x - 1360) * 0.0093, (801 - y) * 0.0093)))
  const geo = new T.ShapeGeometry(shape),
    uv = geo.attributes.uv,
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, (1360 + pos.getX(i) / 0.0093) / 2200, 1 - (801 - pos.getY(i) / 0.0093) / 1469)
  add(sets[2], geo, m.actual, 3.12, 0.901, -2.58)
}
export function middleRoom(scene, cuts, tex) {
  for (const [a, b, c, d] of middleBounds)
    cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!tex) return
  const g = new T.Group(),
    m = middleFinish(tex),
    sets = middleSets.map(() => new T.Group())
  shell(g, m)
  windowBay(g, m)
  cases(g, m, sets)
  for (const [i, s] of sets.entries()) {
    s.traverse((o) => {
      if (o.isMesh) o.userData.roomCase = middleSets[i]
    })
    s.position.set(X, 0, Z)
    scene.add(s)
  }
  batch(g, Object.values(m))
  g.traverse((o) => {
    if (o.material === m.glass) {
      o.renderOrder = 4
      o.raycast = () => {}
    }
  })
  g.position.set(X, 0, Z)
  scene.add(g)
}
