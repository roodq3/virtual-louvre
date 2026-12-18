import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import { display } from '../oldKingdom/kingdomScene.js'
import { label } from '../egypt/egyptLabel.js'
import { earlyNewOrigin, earlyNewBounds, earlyNewSets } from './earlyNewKingdom.js'
import { earlyNewFinish } from './earlyNewFinish.js'
const [X, Z] = earlyNewOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1],
  H = 5.42
function shell(g, m) {
  panel(g, m.floor, 0, 0.012, 0, 10.79, 13.39).rotation.x = -q
  panel(g, m.ceiling, 0, H, 0, 10.79, 13.39).rotation.x = q
  for (const s of sides) {
    block(g, m.wall, 5.345 * s, H / 2, 0, 0.113, H, 13.39)
    block(g, m.oak, 5.273 * s, 0.082, 0, 0.049, 0.164, 13.39)
    const z = s * 6.65
    for (const [a, b] of [
      [-5.38, -4.55],
      [-2.86, 2.86],
      [4.55, 5.38],
    ]) {
      block(g, m.wall, (a + b) / 2, H / 2, z, b - a, H, 0.126)
      block(g, m.oak, (a + b) / 2, 0.081, z - s * 0.079, b - a, 0.162, 0.045)
    }
    for (const dir of sides) {
      const x = dir * 3.705,
        h = s > 0 ? 3.62 : 4.34,
        len = s > 0 ? 0.29 : 1.79
      const reveal = group(g, x, 0, z, s < 0 ? pi : 0)
      block(reveal, m.wall, 0, (H + h) / 2, 0, 1.693, H - h, 0.136)
      block(reveal, m.band, 0, h + 0.067, -0.074, 1.88, 0.134, 0.093)
      for (const edge of sides) {
        block(reveal, m.band, edge * 0.891, h / 2, -0.073, 0.097, h, 0.09)
        block(reveal, m.wall, edge * 0.927, h / 2, len / 2, 0.165, h, len)
      }
      block(reveal, m.wall, 0, h + 0.075, len / 2, 1.692, 0.15, len)
      panel(reveal, m.floor, 0, 0.012, 0.046 + len * 0.5, 1.69, len).rotation.x = -q
      label(reveal, m, s > 0 ? '638' : '636', 0, h + 0.38, -0.091, 0.54, 0.337, true)
    }
    for (const z of [-4.5, -2.1, 0.24, 2.62, 4.93]) {
      const u = group(g, 5.264 * s, 0, z, -s * q)
      block(u, m.metal, 0, 4.02, 0, 0.18, 0.32, 0.077)
      block(u, m.edge, 0, 4.056, 0.044, 0.133, 0.192, 0.017)
      block(u, m.lamp, 0, 3.947, 0.041, 0.109, 0.017, 0.019)
    }
  }
  for (const x of [-3.23, 1.75])
    for (const z of [-5.27, -2.3, 2.27, 5.21]) {
      add(g, new T.CylinderGeometry(0.084, 0.074, 0.029, 24), m.edge, x, H - 0.009, z)
      add(g, new T.CylinderGeometry(0.064, 0.057, 0.02, 24), m.lamp, x, H - 0.023, z)
    }
}
// Continuous transom, jambs and two sheets of glass around case 8.
function divider(g, m) {
  for (const [a, b] of [
    [-1.126, -0.668],
    [2.24, 3.35],
  ])
    block(g, m.red, (a + b) / 2, H / 2, 1.039, b - a, H, 0.814)
  for (const [a, b] of [
    [0.148, 0.914],
    [3.028, H],
  ]) {
    block(g, m.red, 0.786, (a + b) / 2, 1.039, 2.908, b - a, 0.814)
  }
  block(g, m.oak, 0.786, 0.074, 1.039, 2.908, 0.148, 0.724)
  block(g, m.stone, 0.786, 0.936, 1.039, 2.902, 0.044, 0.816)
  for (const end of sides) {
    panel(g, m.glass, 0.786, 1.99, 1.039 + end * 0.346, 2.909, 2.073)
    block(g, m.edge, 0.786, 3.004, 1.039 + end * 0.346, 2.91, 0.046, 0.022)
    block(g, m.metal, -1.04, H / 2, 1.039 + end * 0.408, 0.034, H, 0.008)
    for (let j = 0; j < 5; j++)
      block(g, m.lamp, -0.372 + j * 0.578, 3.008, 1.039 + end * 0.213, 0.461, 0.047, 0.079)
  }
  block(g, m.stone, 0.927, 0.976, 0.908, 0.154, 0.036, 0.135)
  block(g, m.metal, 0.927, 1.048, 0.908, 0.021, 0.109, 0.017)
  block(g, m.metal, -0.057, 0.98, 1.03, 0.794, 0.044, 0.262)
  for (const s of sides) block(g, m.metal, -0.057 + 0.226 * s, 1.097, 1.032, 0.059, 0.19, 0.111)
  // The stele is recessed into the short return, with its own overhead lighting.
  const wall = group(g, 3.003, 0, -1.472, -q)
  block(wall, m.red, 0.286, 1.647, -0.395, 3.267, 3.294, 0.159)
  for (const [a, b] of [
    [-1.346, -0.77],
    [0.77, 1.876],
  ])
    block(wall, m.red, (a + b) / 2, 1.647, -0.144, b - a, 3.294, 0.388)
  block(wall, m.red, 0, 0.338, -0.145, 1.54, 0.676, 0.39)
  block(wall, m.red, 0, 3.009, -0.144, 1.54, 0.57, 0.388)
  block(wall, m.caseBack, 0, 1.717, -0.285, 1.542, 2.084, 0.049)
  block(wall, m.metal, 0, 0.706, -0.094, 1.541, 0.058, 0.319)
  block(wall, m.lamp, 0, 2.716, -0.091, 0.857, 0.021, 0.089)
  panel(wall, m.glass, 0, 1.722, 0.046, 1.544, 2.06)
}
function plinth(g, m, x, z, w, d, h, mat = m.stone) {
  block(g, mat, x, h / 2 + 0.016, z, w, h - 0.032, d)
  block(g, m.edge, x, 0.025, z, w - 0.022, 0.05, d - 0.025)
}
function furniture(g, m) {
  const table = group(g, 0.37, 0, -3.53, pi)
  display(table, m, 2.5, 0.8, 1.025, 2.392, true)
  for (const s of sides) {
    block(table, m.metal, 1.181 * s, 0.48, 0, 0.112, 0.911, 0.765)
    block(table, m.metal, 0, 2.431, -0.31, 2.494, 0.081, 0.112)
  }
  for (const [x, z] of [
    [0.794, -3.771],
    [0.512, -3.745],
  ]) {
    block(g, m.edge, x, 1.032, z, 0.109, 0.014, 0.116)
    block(g, m.metal, x, 1.063, z + 0.013, 0.008, 0.065, 0.009)
  }
  display(group(g, -4.445, 0, -2.67, q), m, 0.98, 0.77, 1.02, 2.36, true)
  display(group(g, -4.32, 0, -1.275, q), m, 1.33, 0.92, 1.02, 2.36, true)
  display(group(g, -1.703, 0, 5.896, pi), m, 0.646, 0.606, 1.041, 2.298)
  plinth(g, m, 1.64, -0.35, 0.392, 0.412, 1.14)
  plinth(g, m, -3.49, 1.02, 0.766, 0.706, 1.11)
  for (const [x, z, w, d, lo, hi, mat] of [
    [-1.703, 5.896, 0.156, 0.082, 1.041, 1.136, m.edge],
    [-4.594, -2.503, 0.228, 0.206, 1.02, 1.183, m.edge],
    [-4.38, -1.548, 0.211, 0.19, 1.02, 1.18, m.stone],
    [-4.27, -0.94, 0.201, 0.205, 1.02, 1.182, m.stone],
    [-4.313, -2.873, 0.012, 0.013, 1.02, 1.122, m.edge],
    [-4.272, -3.038, 0.009, 0.01, 1.02, 1.101, m.edge],
  ])
    block(g, mat, x, (lo + hi) * 0.5, z, w, hi - lo, d)
  block(g, m.edge, -4.313, 1.117, -2.873, 0.078, 0.006, 0.075)
  block(g, m.card, -3.735, 1.026, 0.666, 0.208, 0.103, 0.009)
  block(g, m.card, 1.44, 1.031, -0.303, 0.011, 0.125, 0.207)
}
// Far cases are identifiable only as ensembles. Their glazed fronts
// open the room catalogue. No unverified object identities are assigned.
function ensembles(g, m, sets) {
  function plate(set, x, y, z, w, h, left, top, right, bottom) {
    const p = panel(set, m.actual, x, y, z, w, h)
    p.rotation.y = pi
    const uv = p.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (left + (right - left) * uv.getX(i)) / 2200,
        1 - (bottom - (bottom - top) * uv.getY(i)) / 1453,
      )
  }
  for (const [x, left, right] of [
    [1.802, 1249, 1305],
    [-0.015, 1337, 1444],
  ]) {
    block(g, m.red, x, 0.459, 6.351, 1.815, 0.918, 0.43)
    block(g, m.red, x, 3.987, 6.351, 1.815, 2.856, 0.43)
    for (const s of sides) block(g, m.red, x + s * 0.865, 1.739, 6.352, 0.085, 1.647, 0.432)
    block(g, m.lamp, x, 2.514, 6.325, 1.39, 0.032, 0.153)
    block(g, m.caseBack, x, 2.247, 6.523, 1.74, 0.626, 0.041)
    plate(sets[0], x, 1.438, 6.481, 1.65, 1.037, left, 630, right, 757)
    block(g, m.edge, x, 1.963, 6.295, 1.705, 0.023, 0.356)
    panel(g, m.glass, x, 1.742, 6.16, 1.702, 1.647)
  }
  display(group(g, -0.321, 0, 3.79, pi), m, 1.337, 0.855, 1.015, 2.216, true)
  for (const s of sides) block(g, m.metal, -0.321 + s * 0.607, 0.479, 3.79, 0.108, 0.903, 0.834)
  plate(sets[1], -0.321, 1.531, 3.803, 1.169, 1.026, 1252, 655, 1334, 762)
}
export function earlyNewRoom(scene, cuts, tex) {
  for (const [a, b, c, d] of earlyNewBounds)
    cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!tex) return
  const g = new T.Group(),
    m = earlyNewFinish(tex),
    sets = earlyNewSets.map(() => new T.Group())
  shell(g, m)
  divider(g, m)
  furniture(g, m)
  ensembles(g, m, sets)
  for (const [i, s] of sets.entries()) {
    s.traverse((o) => {
      if (o.isMesh) o.userData.roomCase = earlyNewSets[i]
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
