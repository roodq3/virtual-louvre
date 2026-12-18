import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { dangeOrigin, dangeCuts, floor608 } from './dange.js'
import { dangeFinish } from './dangeFinish.js'
const pi = Math.PI,
  q = pi / 2

// Four corners measured on the 675 x 662 working print of OA 12449 1.
// The short grid interpolates in projective space to keep gilt rails straight.
const panels = [
  [257, 207, 330, 159, 330, 493, 257, 488],
  [332, 157, 415, 100, 415, 499, 332, 493],
  [417, 99, 583, -10, 583, 515, 417, 499],
]
export function mapped(g, m, x, y, z, w, h, points, iw = 675, ih = 662) {
  const geo = new T.PlaneGeometry(w, h, 20, 12),
    uv = geo.attributes.uv
  const [l, tl, r, tr, br, b, bl, a] = points
  const ratio = (b - tr) / (a - tl)
  for (let j = 0; j < uv.count; j++) {
    const p = uv.getX(j),
      u = p / (ratio * (1 - p) + p),
      v = 1 - uv.getY(j)
    const lerp = (a, b, t) => a + (b - a) * t
    uv.setXY(
      j,
      lerp(lerp(l, bl, v), lerp(r, br, v), u) / iw,
      1 - lerp(lerp(tl, a, v), lerp(Math.max(tr, 1), b, v), u) / ih,
    )
  }
  return add(g, geo, m, x, y, z)
}
export function printed(texture, id) {
  return mat({ map: texture('/art/' + id + '.jpg', 1500), side: T.DoubleSide })
}
export function blueField(g, m, x, w, index) {
  mapped(g, m.panel, x, 2.64, 0.031, w, 3.388, panels[index])
  frame(g, m.gilt, x, 2.64, 0.039, w - 0.053, 3.337, 0.011, 0.01)
  frame(g, m.paint, x, 2.64, 0.038, w - 0.019, 3.379, 0.018, 0.018)
  frame(g, m.gilt, x, 0.524, 0.034, w - 0.115, 0.638, 0.027, 0.021)
  block(g, m.blue, x, 0.524, 0.021, w - 0.133, 0.626, 0.023)
}
export function eastWall(g, m) {
  // Plane of the panelling, relative to the point of interest on its face.
  const side = group(g, 0, -2.58, -0.046)
  blueField(side, m, -1.002, 1.176, 0)
  blueField(side, m, 0, 0.828, 1)
  blueField(side, m, 1.002, 1.176, 2)
}
function shell(g, m, w) {
  block(g, m.paint, 0, 2.53, -0.035, w, 5.06, 0.094)
  for (const [y, h, d, kind] of [
    [0.081, 0.162, 0.076, 'stone'],
    [0.167, 0.018, 0.045, 'gilt'],
    [0.897, 0.026, 0.044, 'gilt'],
    [0.929, 0.029, 0.061, 'paint'],
    [0.95, 0.014, 0.048, 'gilt'],
    [4.34, 0.028, 0.046, 'gilt'],
    [4.382, 0.065, 0.075, 'paint'],
    [4.43, 0.031, 0.091, 'gilt'],
    [4.671, 0.47, 0.051, 'blue'],
    [4.908, 0.046, 0.109, 'gilt'],
    [4.965, 0.083, 0.165, 'paint'],
    [5.013, 0.048, 0.212, 'gilt'],
  ])
    block(g, m[kind], 0, y, d * 0.5, w, h, d)
  const count = Math.max(1, Math.round(w / 1.447))
  for (let j = 0; j < count; j++) {
    const part = w / count
    mapped(
      g,
      m.frieze,
      (j + 0.5) * part - w / 2,
      4.665,
      0.055,
      part,
      0.432,
      [66, 37, 295, 37, 295, 85, 66, 85],
      367,
      551,
    )
  }
}
function drape(g, m, x, w) {
  const geo = new T.PlaneGeometry(w, 4.354, 71, 29)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i)
    const phase = u * 52 + 0.36 * Math.cos(6 * u + 2 * v) + 0.19 * Math.sin(5 * v)
    p.setXYZ(
      i,
      u * (1 - 0.072 * v),
      v - 0.013 * Math.sin(52 * u),
      0.059 * Math.cos(phase) + 0.022 * Math.cos(phase * 2 - 0.6) + 0.005 * Math.cos(5 * v + phase),
    )
  }
  geo.computeVertexNormals()
  add(g, geo, m.silk, x, 2.25, 0.139)
}
function lightBay(g, m) {
  for (const s of [-1, 1]) {
    const x = s * 1.364
    panel(g, m.window, x, 2.26, 0.04, 1.69, 4.08)
    frame(g, m.paint, x, 2.26, 0.075, 1.69, 4.04, 0.091, 0.091)
    frame(g, m.gilt, x, 2.26, 0.122, 1.714, 4.12, 0.018, 0.024)
    for (const a of [-1, 0, 1]) block(g, m.paint, x, 2.16 + 1.006 * a, 0.062, 1.62, 0.027, 0.052)
    block(g, m.paint, x, 2.24, 0.062, 0.036, 4.06, 0.056)
    for (const side of [-1, 1]) drape(g, m, x + side * 0.922, 0.45)
    block(g, m.gilt, x, 4.351, 0.149, 2.29, 0.031, 0.031)
  }
  blueField(g, m, 0, 0.583, 1)
  for (const s of [-1, 1]) blueField(g, m, s * 2.559, 0.469, 1)
}
function mantle(g, m) {
  const strut = (x, y, z, w, h, d) => block(g, m.stone, x, y, z, w, h, d)
  block(g, m.lacquer, 0, 0.456, 0.055, 1.335, 0.903, 0.094)
  strut(0, 0.046, 0.36, 1.586, 0.069, 0.662)
  strut(0, 1.017, 0.219, 1.658, 0.056, 0.462)
  strut(0, 0.972, 0.214, 1.583, 0.056, 0.395)
  strut(0, 0.904, 0.193, 1.538, 0.101, 0.343)
  for (const s of [-1, 1]) {
    strut(0.689 * s, 0.459, 0.19, 0.157, 0.895, 0.335)
    strut(0.69 * s, 0.105, 0.195, 0.179, 0.135, 0.386)
    strut(0.69 * s, 0.818, 0.216, 0.17, 0.228, 0.35)
    for (const d of [-0.047, 0, 0.047]) strut(0.69 * s + d, 0.462, 0.363, 0.017, 0.664, 0.023)
    add(g, new T.TorusGeometry(0.135, 0.043, 8, 27, pi / 2), m.stone, s * 0.463, 0.718, 0.278, 0).rotation.z =
      s > 0 ? 0 : pi / 2
  }
}
function portal(g, m) {
  for (const s of [-1, 1]) {
    const w = s < 0 ? 1.015 : 1.15
    const k = group(g, s * (0.588 + w * 0.5), 0, 0)
    shell(k, m, w)
    blueField(k, m, 0, w, s < 0 ? 2 : 0)
    block(g, m.paint, s * 0.596, 1.542, -0.32, 0.048, 3.083, 0.84)
    block(g, m.gilt, s * 0.625, 1.525, 0.093, 0.024, 3.056, 0.027)
    drape(g, m, s * 0.979, 0.449)
  }
  block(g, m.paint, 0, 4.061, -0.315, 1.192, 1.99, 0.86)
  block(g, m.gilt, 0, 3.08, 0.13, 1.312, 0.04, 0.059)
  mapped(g, m.frieze, 0, 3.776, 0.123, 1.26, 1.285, [84, 96, 246, 96, 246, 235, 84, 235], 367, 551)
  for (const [y, d] of [
    [4.423, 0.151],
    [4.907, 0.171],
    [4.988, 0.209],
  ])
    block(g, m.gilt, 0, y, 0.067, 1.18, 0.048, d)
  mapped(g, m.frieze, 0, 4.672, 0.113, 1.19, 0.451, [66, 37, 295, 37, 295, 85, 66, 85], 367, 551)
}
export function dangeRoom(scene, cuts, texture) {
  const [x, z] = dangeOrigin
  for (const [a, b, w, d] of dangeCuts) cuts.push([x + a, z + b, w, d])
  if (!texture) return
  const g = group(scene, x, floor608, z)
  const m = Object.fromEntries(
    ['paint', 'gilt', 'blue', 'stone', 'silk', 'window', 'parquet', 'lacquer', 'panel', 'ceiling'].map(
      (k) => [k, dangeFinish(texture, k)],
    ),
  )
  m.frieze = printed(texture, 2082)
  panel(g, m.parquet, 2.34, 0, 2.86, 4.683, 5.725).rotation.x = -q
  panel(g, m.ceiling, 2.34, 5.05, 2.86, 4.686, 5.73).rotation.x = q
  const front = group(g, 1.82, 0, 0.07),
    side = group(g, 4.62, 0, 2.86, -q),
    back = group(g, 1.82, 0, 5.65, pi)
  shell(front, m, 3.512)
  blueField(front, m, -1.266, 0.932, 1)
  blueField(front, m, 1.236, 0.89, 2)
  shell(side, m, 3.217)
  portal(back, m)
  for (const s of [-1, 1]) {
    const wall = group(g, 4.02, 0, 2.86 + 2.19 * s, s < 0 ? -pi / 4 : (-3 * pi) / 4)
    shell(wall, m, 1.717)
    if (s < 0) mantle(wall, m)
  }
  const west = group(g, 0.072, 0, 2.86, q)
  shell(west, m, 5.647)
  lightBay(west, m)
  const rose = group(g, 2.34, 5.039, 2.86)
  for (const r of [0.098, 0.219, 0.396])
    add(rose, new T.TorusGeometry(r, 0.015, 6, 40), m.gilt).rotation.x = q
  for (let j = 0; j < 18; j++) {
    const h = group(rose, 0, 0, 0, (j * pi) / 9)
    add(h, new T.SphereGeometry(1, 8, 6).scale(0.041, 0.023, 0.143), m.gilt, 0, -0.007, 0.237)
  }
  batch(scene, Object.values(m), 8)
}
