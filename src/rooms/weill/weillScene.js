import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, bead, curve, rosette, pendant } from '../rocaille/rocaille.js'
import { weillOrigin, weillPairs } from './weill.js'
import { weillFinish } from './weillFinish.js'
import { furniture, paired } from './weillFurniture.js'
const [X, Z] = weillOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1]
function install(scene, g, site) {
  const mats = new Set()
  g.traverse((o) => {
    if (o.isMesh) mats.add(o.material)
  })
  batch(g, mats)
  const meshes = g.children.filter((o) => o.isMesh)
  for (const o of meshes) {
    if (site?.ref) o.userData.roomCase = site
    else if (site) o.userData.art = site.id
  }
  g.position.set(X, 0, Z)
  g.rotation.y = -q
  scene.add(g)
  return meshes
}

// The 2018 oblique view shows an open left doorway. Keep the opening
// clear from both sides, including the hinge recesses and the threshold.
const walls = [
  [-3.23, 0, 0.37, 0.07],
  [1.07, 0, 2.526, 0.07],
  [-2.836, -0.351, 0.095, 0.36],
  [-1.486, -0.351, 0.095, 0.36],
  [-3.57, 2.42, 0.059, 2.448],
  [3.57, 2.221, 0.059, 2.262],
  [-2.26, 4.811, 1.347, 0.06],
  [2.386, 4.39, 1.216, 0.054],
  [0.89, 4.61, 0.052, 0.262],
]
export function weillRoom(scene, cuts, texture) {
  for (const [u, v, hw, hd] of [
    ...walls,
    [0, 0.333, 1.329, 0.345],
    [1.86, 1.437, 0.401, 0.718],
    [2.661, 0.666, 0.206, 0.209],
    [-3.267, 0.346, 0.349, 0.367],
    [3.267, 0.346, 0.349, 0.367],
  ])
    cuts.push([X - v, Z + u, hd, hw])
  if (!texture) return
  const g = new T.Group(),
    m = weillFinish(texture)
  // Recess on the rear southwest edge follows the step in the plan.
  for (const [u, v, w, d] of [
    [0, 2.17, 7.15, 4.51],
    [-1.33, 4.686, 4.46, 0.52],
    [-2.166, -0.385, 1.42, 0.59],
  ]) {
    panel(g, m.parquet, u, 0.029, v, w, d).rotation.x = -q
    panel(g, m.plaster, u, 4.59, v, w, d).rotation.x = q
  }
  for (const [u, v, a, b] of walls) block(g, m.wall, u, 2.3, v, 2 * a, 4.6, 2 * b)
  block(g, m.blue, -2.163, 3.931, -0.306, 1.431, 1.337, 0.752)
  block(g, m.wall, -0.02, 3.917, 4.819, 1.821, 1.36, 0.117)
  for (const s of sides) {
    const end = s < 0 ? 4.79 : 4.36
    const flank = group(g, 3.494 * s, 0, 0, -s * q)
    wallSection(group(flank, (s * end) / 2, 0, 0), m, end)
    const back = group(g, s < 0 ? -2.236 : 2.369, 0, s < 0 ? 4.734 : 4.313, pi)
    wallSection(back, m, s < 0 ? 2.628 : 2.37)
    block(g, m.blue, s < 0 ? -0.925 : 0.89, 1.64, 4.746, 0.14, 3.28, 0.111)
    for (const v of [4.657, 4.692]) block(g, m.pearl, s < 0 ? -0.868 : 0.84, 1.655, v, 0.036, 3.317, 0.026)
    const edge = group(g, s * 3.197, 0, 0.078)
    wallSection(edge, m, 0.662)
  }
  const mid = group(g, 0, 0, 0.077)
  wallSection(mid, m, 2.95, 1)
  for (const s of sides) {
    const u = s * 2.162
    frame(g, m.blue, u, 1.657, 0.112, 1.41, 3.271, 0.077, 0.088)
    frame(g, m.pearl, u, 1.663, 0.142, 1.451, 3.26, 0.021, 0.038)
    frame(g, m.pearl, u, 1.666, 0.14, 1.55, 3.293, 0.018, 0.026)
    // Shadowed, recessed overdoor panels. Paintings stay in the catalogue
    // until their order can be established from an unobstructed source.
    block(g, m.recessed, u, 3.862, 0.074, 1.584, 1.075, 0.021)
    frame(g, m.pearl, u, 3.86, 0.116, 1.504, 0.986, 0.021, 0.038)
    for (const k of sides) {
      const leaf = s > 0 ? group(g, u + k * 0.35, 0, 0.091) : group(g, u + k * 0.61, 0, -0.29, -k * q)
      doorLeaf(leaf, m, k)
    }
    if (s === 1) for (const y of [4.387, 4.426, 4.53]) block(g, m.pearl, 0, y, 0.114, 7.055, 0.024, 0.118)
  }
  // Stacked profiles and a shallow field around the ceiling.
  for (const [y, h, d] of [
    [4.464, 0.053, 0.106],
    [4.52, 0.058, 0.148],
    [4.563, 0.044, 0.239],
  ]) {
    for (const s of sides) block(g, m.pearl, s * (3.526 - d / 2), y, 2.217, d, h, 4.41)
    block(g, m.pearl, 0, y, 4.286, 7.05, h, d)
  }
  frame(g, m.blue, -0.035, 3.79, 4.741, 1.615, 0.845, 0.063, 0.05)
  block(g, m.pearl, -0.02, 3.24, 4.704, 1.911, 0.092, 0.059)
  chandelier(g, m)
  install(scene, g)
}

function wallSection(g, m, w, count) {
  block(g, m.sea, 0, 2.624, 0, w, 3.552, 0.028)
  block(g, m.blue, 0, 0.502, 0.007, w, 0.974, 0.034)
  const n = count || Math.max(1, Math.round(w / 1.26))
  for (let i = 0; i < n; i++) {
    const u = w * ((i + 0.5) / n - 0.5)
    for (const [y, h] of [
      [0.51, 0.591],
      [2.635, 3.219],
    ]) {
      frame(g, m.pearl, u, y, 0.026, w / n - 0.131, h, 0.017, 0.021)
      frame(g, m.blue, u, y, 0.023, w / n - 0.077, h + 0.062, 0.018, 0.024)
    }
  }
  for (const [y, h, d, mat] of [
    [0.095, 0.121, 0.064, m.blue],
    [0.171, 0.026, 0.073, m.pearl],
    [0.907, 0.059, 0.055, m.recessed],
    [0.941, 0.031, 0.064, m.pearl],
    [0.971, 0.027, 0.077, m.blue],
    [4.323, 0.044, 0.092, m.pearl],
    [4.369, 0.04, 0.112, m.blue],
  ])
    block(g, mat, 0, y, 0.014, w, h, d)
}

function doorLeaf(g, m, k) {
  block(g, m.blue, 0, 1.642, 0, 0.696, 3.229, 0.042)
  for (const [y, h, w] of [
    [0.587, 0.976, 0.518],
    [1.225, 0.215, 0.532],
    [2.119, 1.413, 0.499],
    [3.054, 0.199, 0.507],
  ]) {
    block(g, m.recessed, 0, y, 0.022, w, h, 0.012)
    block(g, m.blue, 0, y, 0.031, w - 0.026, h - 0.026, 0.011)
    frame(g, m.pearl, 0, y, 0.034, w, h, 0.023, 0.022)
    frame(g, m.pearl, 0, y, 0.039, w + 0.068, h + 0.064, 0.008, 0.011)
  }
  for (const u of [-0.16, 0, 0.16]) rosette(g, m.pearl, u, 3.05, 0.044, 0.06)
  for (let i = -2; i <= 2; i++) {
    const xx = i * 0.094
    for (const s of sides) {
      curve(
        g,
        m.pearl,
        [
          [xx - 0.045, 1.222, 0.052],
          [xx, 1.222 + 0.062 * s, 0.057],
          [xx + 0.045, 1.222, 0.052],
        ],
        0.007,
        6,
      )
    }
    bead(g, m.pearl, xx, 1.222, 0.054, 0.015)
  }
  if (k === 1) bead(g, m.bronze, -0.308, 1.15, 0.056, 0.029, 0.029, 0.035)
}
function chandelier(g, m) {
  const hub = group(g, 0, 3.147, 2.31)
  turn(
    hub,
    m.bronze,
    [
      [0.04, 0],
      [0.08, 0.091],
      [0.025, 0.16],
      [0.024, 0.916],
      [0.101, 1.04],
      [0.012, 1.09],
      [0.011, 1.41],
      [0.151, 1.424],
      [0.155, 1.44],
    ],
    0,
    0,
    0,
    16,
  )
  turn(hub, m.silver, [
    [0, -0.17],
    [0.073, -0.083],
    [0.021, 0.007],
    [0.161, 0.134],
    [0.156, 0.164],
    [0.054, 0.236],
    [0.069, 0.446],
    [0.021, 0.809],
  ])
  const drop = { crystal: m.silver }
  for (let i = 0; i < 10; i++) {
    const arm = group(hub, 0, 0, 0, (i * pi) / 5)
    curve(
      arm,
      m.bronze,
      [
        [0, 0.156, 0],
        [0.3, 0.084, 0],
        [0.591, 0.188, 0],
        [0.561, 0.309, 0],
      ],
      0.012,
    )
    curve(
      arm,
      m.silver,
      [
        [0.05, 1.024, 0],
        [0.236, 0.532, 0],
        [0.549, 0.297, 0],
      ],
      0.009,
    )
    turn(
      arm,
      m.gold,
      [
        [0.021, 0],
        [0.072, 0.032],
        [0.071, 0.047],
        [0.025, 0.055],
        [0.028, 0.103],
      ],
      0.56,
      0.284,
    )
    turn(
      arm,
      m.pearl,
      [
        [0.018, 0],
        [0.012, 0.165],
        [0, 0.166],
      ],
      0.56,
      0.386,
    )
    bead(arm, m.light, 0.56, 0.569, 0, 0.013, 0.026, 0.013)
    for (const [u, y] of [
      [0.524, 0.14],
      [0.385, 0.107],
      [0.154, 0.09],
      [0.23, 0.54],
      [0.436, 0.349],
    ])
      pendant(arm, drop, u, y, 0, 1.07)
  }
}

export function weillObject(scene, w, texture) {
  const m = weillFinish(texture),
    g = new T.Group()
  if (w.id === 2573) {
    for (const [index, p] of weillPairs.entries()) {
      const piece = new T.Group()
      paired(piece, m, index)
      install(scene, piece, p)
    }
  }
  furniture(g, m, w.id)
  return install(scene, g, w)
}
