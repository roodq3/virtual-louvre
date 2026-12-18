import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { caseCaption } from '../meynier/meynierScene.js'
import { detail } from '../myrina/myrinaScene.js'
import { seancesFinish } from './seancesFinish.js'
import {
  mounts,
  seancesOrigin,
  seancesZone,
  seancesCuts,
  south,
  north,
  W,
  D,
  H,
  pillarAxes,
  vitrines,
} from './seances.js'

const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
function column(g, m, x, z) {
  const stem = group(g, x, 0, z, 0)
  block(stem, m.MARBLE, 0, 0.405, 0, 0.86, 0.81, 0.86)
  for (const [y, w, h, c] of [
    [0.109, 0.94, 0.218, m.DARKWOOD],
    [0.776, 0.911, 0.136, m.MARBLE],
    [0.892, 0.873, 0.086, m.LEAFLIGHT],
    [6.726, 0.894, 0.14, m.LEAFLIGHT],
    [6.821, 0.964, 0.055, m.MARBLE],
  ])
    block(stem, c, 0, y, 0, w, h, w)
  for (const [y, rb, rt, h, c] of [
    [1.005, 0.386, 0.358, 0.152, m.LEAFLIGHT],
    [1.131, 0.353, 0.33, 0.107, m.MARBLE],
    [3.65, 0.336, 0.263, 5.01, m.MARBLE],
    [6.161, 0.296, 0.299, 0.086, m.LEAFLIGHT],
    [6.423, 0.284, 0.443, 0.502, m.LEAFLIGHT],
  ]) {
    add(stem, new T.CylinderGeometry(rt, rb, h, 36), c, 0, y, 0)
  }
  for (const [r, y] of [
    [0.36, 0.97],
    [0.37, 1.058],
    [0.327, 1.181],
    [0.278, 6.124],
    [0.295, 6.2],
    [0.428, 6.65],
  ]) {
    add(stem, new T.TorusGeometry(r, 0.021, 8, 36), m.LEAFLIGHT, 0, y, 0).rotation.x = -q
  }
  // Stagger the two rings of the Corinthian capital. The large corner
  // volutes emerge diagonally under the projecting square abacus.
  for (let i = 0; i < 12; i++) {
    const a = group(stem, 0, 6.208, 0, (i * pi) / 6)
    for (const k of [0, 1]) {
      const leaf = add(
        a,
        new T.SphereGeometry(1, 9, 6),
        m.LEAFLIGHT,
        k ? 0.067 : 0,
        0.108 + 0.163 * k,
        0.319 + 0.065 * k,
      )
      leaf.scale.set(0.072 + 0.018 * k, 0.134, 0.052)
      leaf.rotation.x = 0.417
    }
  }
  for (const k of signs)
    for (const j of signs) {
      const curl = add(
        stem,
        new T.TorusGeometry(0.079, 0.032, 9, 20),
        m.LEAFLIGHT,
        0.333 * k,
        6.576,
        0.333 * j,
      )
      curl.rotation.y = (k * j * pi) / 4
    }
}
function cornice(g, m, len) {
  for (const [h, y, d, c] of [
    [0.138, 7.612, 0.184, m.MARBLE],
    [0.063, 7.717, 0.261, m.LEAFLIGHT],
    [0.388, 7.944, 0.238, m.STUCCO],
    [0.08, 8.169, 0.327, m.MARBLE],
    [0.074, 8.242, 0.358, m.LEAFLIGHT],
    [0.574, 8.559, 0.256, m.DARKWOOD],
    [0.08, 8.887, 0.814, m.LEAFLIGHT],
    [0.131, 8.991, 1.037, m.MARBLE],
    [0.06, 9.089, 1.162, m.LEAFLIGHT],
    [0.159, 9.196, 1.83, m.STUCCO],
    [0.054, 9.18, 1.877, m.LEAFLIGHT],
  ]) {
    block(g, c, 0, y, d / 2, len, h, d)
  }
  const count = Math.floor((len - 1.32) / 0.521)
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * (len - 1.32)
    const leaf = block(g, m.MARBLE, x, 8.571, 0.461, 0.19, 0.618, 0.235)
    leaf.rotation.x = 0.738
    block(g, m.LEAFLIGHT, x, 8.364, 0.309, 0.208, 0.114, 0.135)
    block(g, m.LEAFLIGHT, x, 8.778, 0.672, 0.242, 0.139, 0.282)
    if (i % 3 === 1) {
      const d = add(g, new T.CylinderGeometry(0.055, 0.055, 0.029, 16), m.bulb, x + 0.247, 8.828, 0.666)
      d.rotation.x = -0.18
    }
  }
}
function end(g, m, texture, far) {
  const x = far ? W / 2 - south : north - W / 2
  const portal = group(g, x, 0, 0)
  const left = -W / 2 - x,
    right = W / 2 - x,
    half = far ? 1.086 : 1.142
  for (const [a, b] of [
    [left, -half],
    [half, right],
  ]) {
    const u = (a + b) / 2
    block(portal, m.STUCCO, u, 3.96, 0.006, b - a, 7.92, 0.127)
    block(portal, m.MARBLE, u, 0.426, 0.09, b - a, 0.805, 0.169)
    block(portal, m.DARKWOOD, u, 0.09, 0.111, b - a, 0.16, 0.191)
  }
  block(portal, m.STUCCO, 0, 5.852, 0, half * 2, 4.12, 0.131)
  for (const k of signs) {
    block(portal, m.DARKWOOD, k * (half + 0.082), 1.879, -0.267, 0.167, 3.872, 0.933)
    block(portal, m.MARBLE, k * (half + 0.25), 1.972, 0.127, 0.207, 3.94, 0.249)
    block(portal, m.LEAFLIGHT, k * (half + 0.128), 1.965, 0.223, 0.069, 3.942, 0.081)
  }
  block(portal, m.DARKWOOD, 0, 3.818, -0.25, 2 * half + 0.25, 0.146, 0.928)
  block(portal, m.MARBLE, 0, 3.995, 0.169, 2 * half + 0.811, 0.157, 0.424)
  block(portal, m.LEAFLIGHT, 0, 4.103, 0.111, 2 * half + 0.854, 0.054, 0.253)
  cornice(g, m, W)
  // Both ends have the same architectural rhythm, but only the south
  // portal is on the axis, as the plan and the two older views show.
  const axis = group(g, W / 2 - south, 0, 0.112)
  for (const s of pillarAxes) column(axis, m, far ? -s : s, 1.018)
  for (const k of signs) {
    block(axis, m.LEAFLIGHT, k * 3.16, 6.678, 0.276, 1.734, 0.092, 0.486)
    block(axis, m.LEAFLIGHT, k * 3.16, 4.535, 0.318, 1.755, 0.059, 0.527)
    if (far || k < 0) block(axis, m.STUCCO, k * 3.16, 4.215, 0.264, 1.704, 0.498, 0.469)
  }
  for (const [y, h, w, d, c] of [
    [6.901, 0.126, 8.993, 1.451, m.LEAFLIGHT],
    [7.067, 0.23, 9.187, 1.51, m.STUCCO],
    [7.416, 0.475, 9.141, 1.573, m.LEAFLIGHT],
    [7.727, 0.142, 9.418, 1.662, m.MARBLE],
    [7.846, 0.091, 9.524, 1.771, m.LEAFLIGHT],
  ]) {
    block(axis, c, 0, y, d / 2, w, h, d)
  }
  if (far) {
    // Two gilt bands and the fluted blocks just below the entablature.
    for (const k of signs) {
      block(axis, m.DARKWOOD, k * 3.165, 6.37, 0.155, 1.614, 0.465, 0.268)
      for (let i = -9; i <= 9; i++)
        block(axis, m.LEAFLIGHT, k * 3.165 + i * 0.077, 6.4, 0.313, 0.027, 0.446, 0.029)
      block(axis, m.LEAFLIGHT, k * 3.165, 6.112, 0.234, 1.729, 0.078, 0.336)
      block(axis, m.LEAFLIGHT, k * 3.165, 4.109, 0.224, 1.729, 0.059, 0.37)
    }
    panel(axis, detail(texture, 'axis663', 0.377, 0.116, 0.256, 0.054), 0, 7.376, 1.59, 8.975, 0.711)
    panel(axis, detail(texture, 'axis663', 0.451, 0.19, 0.113, 0.146), 0, 5.398, 0.286, 3.692, 2.55)
  } else {
    frame(axis, m.MARBLE, 0, 2.352, 0.138, 3.12, 3.218, 0.17, 0.235)
  }
  for (const [radius, width, material] of [
    [1.699, 0.093, m.MARBLE],
    [1.57, 0.043, m.LEAFLIGHT],
    [1.436, 0.09, m.MARBLE],
    [1.337, 0.03, m.LEAFLIGHT],
  ]) {
    add(axis, new T.TorusGeometry(radius, width, 9, 58, pi), material, 0, 4.35, 0.334)
  }
  block(axis, m.MARBLE, 0, 4.254, 0.277, 3.795, 0.16, 0.31)
  block(axis, m.LEAFLIGHT, 0, 4.36, 0.285, 3.68, 0.051, 0.283)
}
function side(g, m, windows) {
  block(g, m.STUCCO, 0, 3.98, 0.003, D, 7.96, 0.142)
  block(g, m.MARBLE, 0, 0.542, 0.106, D, 1.031, 0.143)
  block(g, m.DARKWOOD, 0, 0.104, 0.164, D, 0.148, 0.131)
  block(g, m.MARBLE, 0, 1.041, 0.149, D, 0.107, 0.176)
  cornice(g, m, D)
  for (let j = 0; j < 7; j++) {
    const t = 3.91 + 4.04 * j
    const x = windows ? t - D / 2 : D / 2 - t
    if (!windows && ![0, 3, 5, 6].includes(j)) continue
    const bay = group(g, x, 0, 0.09)
    block(bay, windows ? m.WINDOWLIGHT : m.STUCCO, 0, 4.115, 0.014, 1.911, 5.826, 0.022)
    frame(bay, m.MARBLE, 0, 4.115, 0.101, 1.937, 5.831, 0.104, 0.316)
    frame(bay, m.STUCCO, 0, 4.115, 0.151, 2.19, 6.138, 0.116, 0.253)
    block(bay, m.MARBLE, 0, 7.309, 0.194, 2.665, 0.192, 0.41)
    block(bay, m.MARBLE, 0, 1.154, 0.2, 2.58, 0.15, 0.381)
    block(bay, m.MARBLE, 0, 4.115, 0.068, 0.084, 5.76, 0.112)
    for (const y of [2.481, 4.115, 5.91]) block(bay, m.MARBLE, 0, y, 0.079, 1.91, 0.091, 0.135)
    for (const k of signs) {
      const leaf = group(bay, k * 0.934, 0, 0.127, -k * 0.19)
      for (let i = 0; i < 4; i++) {
        frame(leaf, m.STUCCO, -k * 0.141, 1.954 + i * 1.437, 0.014, 0.223, 1.274, 0.049, 0.123)
        block(leaf, m.MARBLE, -k * 0.139, 1.954 + i * 1.437, 0.017, 0.226, 1.281, 0.051)
      }
    }
  }
}
function display(g, m, texture, [n, x, z, w, d, h]) {
  const b = group(g, x, 0, z + d / 2, 0)
  block(b, m.SATIN, 0, 0.074, 0, w - 0.09, 0.131, d - 0.09)
  block(b, m.PLINTH, 0, 0.177, 0, w, 0.146, d)
  block(b, m.PLINTH, 0, h - 0.061, 0, w, 0.122, d)
  for (const k of signs) {
    block(b, m.SATIN, 0, h - 0.124, k * (d / 2 - 0.062), w, 0.044, 0.102)
    block(b, m.bulb, 0, h - 0.119, k * (d / 2 - 0.132), w - 0.182, 0.048, 0.044)
    block(b, m.bulb, k * (w / 2 - 0.093), h - 0.127, 0, 0.049, 0.037, d - 0.226)
    panel(b, m.GLAZING, 0, h / 2 + 0.069, (k * d) / 2, w, h - 0.24)
    panel(b, m.GLAZING, (k * w) / 2, h / 2 + 0.069, 0, d, h - 0.24).rotation.y = q
    for (const j of signs)
      block(b, m.SATIN, k * (w / 2 - 0.016), h / 2 + 0.069, j * (d / 2 - 0.016), 0.029, h - 0.207, 0.029)
  }
  const face = panel(b, caseCaption([n, 0, 0, 0, 0.519], texture), 0, 0.181, -d / 2 - 0.002, 0.465, 0.091)
  face.rotation.y = pi
  const id = 'shelf663_' + n
  face.userData.roomCase = {
    zone: seancesZone,
    id,
    ref: id,
    title: ['展柜 ' + n, 'Case ' + n],
    seances: true,
    ramesside: true,
    nx: 0,
    nz: -1,
    x: seancesOrigin[0] + x,
    z: seancesOrigin[1] + z,
    view: [seancesOrigin[0] + x, seancesOrigin[1] + z - 1.21, pi],
  }
}
function supports(g, m) {
  function riser(x, z, w, d, h) {
    block(g, m.PLINTH, x, 0.246 + (h - 0.246) / 2, z, w, h - 0.246, d)
  }
  function pin(x, z, y, h) {
    add(g, new T.CylinderGeometry(0.014, 0.014, h, 12), m.DARKWOOD, x, y + h / 2, z)
    block(g, m.SATIN, x, y + 0.008, z, 0.136, 0.016, 0.114)
  }
  riser(9.295, 10.472, 0.575, 0.963, 0.618)
  riser(8.833, 10.714, 0.478, 1.128, 1.086 - mounts[2037])
  riser(8.837, 11.596, 0.516, 0.868, 0.808)
  riser(9.31, 11.493, 0.488, 0.964, 1.278)
  pin(8.833, 10.793, 1.086 - mounts[2037], mounts[2037] + 0.039)
  pin(8.917, 11.348, 0.808, 0.233)
  pin(8.914, 11.807, 0.808, 0.198)
  pin(9.31, 11.389, 1.278, mounts[2039] + 0.062)
  riser(3.473, 11.017, 0.187, 1.934, 1.965)
  riser(3.749, 11.017, 0.532, 1.933, 1.099)
  riser(4.076, 11.017, 0.139, 1.894, 0.69)
  riser(4.162, 11.017, 0.155, 1.885, 0.294)
  for (const [z, y] of [
    [11.152, 1.129],
    [10.744, 1.116],
    [11.624, 1.12],
  ])
    pin(3.852, z, 1.099, y - 1.097)
  riser(6.35, 17.683, 2.279, 1.181, 0.745)
  riser(6.35, 16.682, 2.591, 0.671, 0.568)
}
export function seancesRoom(scene, cuts, texture) {
  const [x, z] = seancesOrigin
  for (const [a, b, c, d] of seancesCuts) cuts.push([x + a, z + b, c, d])
  if (!texture) return
  const g = group(scene, x, 0, z, 0)
  const m = Object.fromEntries(
    ['PARQUET', 'STUCCO', 'MARBLE', 'LEAFLIGHT', 'GLAZING', 'WINDOWLIGHT', 'SATIN', 'PLINTH', 'DARKWOOD'].map(
      (k) => [k, seancesFinish(texture, k)],
    ),
  )
  m.bulb = mat({ color: 0xfff4d9 })
  panel(g, m.PARQUET, W / 2, 0.021, D / 2, W, D).rotation.x = -q
  panel(g, m.PARQUET, north, 0.022, -1.068, 2.63, 2.145).rotation.x = -q
  panel(g, m.PARQUET, south, 0.022, D + 0.635, 2.138, 1.293).rotation.x = -q
  panel(g, m.STUCCO, W / 2, H + 0.065, D / 2, W, D).rotation.x = q
  end(group(g, W / 2, 0, D, pi), m, texture, true)
  end(group(g, W / 2, 0, 0, 0), m, texture, false)
  side(group(g, W, 0, D / 2, -q), m, true)
  side(group(g, 0, 0, D / 2, q), m, false)
  for (const cab of vitrines) display(g, m, texture, cab)
  supports(g, m)
  batch(
    scene,
    Object.values(m).filter((t) => !t.transparent),
    16,
  )
}
