import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, bead, curve } from '../rocaille/rocaille.js'
import { antoinetteOrigin, antoinetteSets, caseCentre, caseB, caseA, base, back } from './antoinette.js'
import { galleryFinish } from './antoinetteFinish.js'
import { displayObject, accessories } from './antoinetteObjects.js'
const [X, Z] = antoinetteOrigin,
  q = Math.PI / 2,
  sides = [-1, 1],
  end = 13.91
function install(scene, g, site) {
  const mats = new Set()
  g.traverse((o) => {
    if (o.isMesh) mats.add(o.material)
  })
  batch(g, mats)
  const flat = g.children.filter((o) => o.isMesh)
  for (const o of flat) {
    if (o.material.transparent) {
      o.raycast = () => {}
      o.renderOrder = 3
    } else if (site?.ref) o.userData.roomCase = site
    else if (site) o.userData.art = site.id
  }
  g.position.set(X, 0, Z)
  scene.add(g)
  return flat
}

function swag(g, m) {
  for (let i = 0; i < 3; i++) {
    const b = group(g, (i - 1) * 0.605, 0, 0)
    const geo = new T.PlaneGeometry(0.606, 1.39, 54, 21)
    const { position: p, uv } = geo.attributes
    for (let j = 0; j < p.count; j++) {
      const u = uv.getX(j),
        v = uv.getY(j)
      const dip = Math.sin(Math.PI * u)
      p.setY(j, 3.63 - (1 - v) * (0.933 + 0.292 * dip + 0.016 * Math.cos(55 * u)))
      p.setZ(j, 0.172 + 0.034 * Math.cos(29 * v + 8 * dip) + 0.016 * Math.sin(54 * u) + 0.034 * dip)
    }
    geo.computeVertexNormals()
    add(b, geo, m.silk)
    for (let k = 0; k < 6; k++) {
      const points = Array.from({ length: 15 }, (_, i) => {
        const u = i / 14,
          v = k / 7
        return [
          (u - 0.5) * 0.606,
          3.63 - (1 - v) * (0.94 + 0.284 * Math.sin(Math.PI * u)),
          0.232 + 0.022 * Math.sin(Math.PI * u),
        ]
      })
      curve(b, m.trim, points, k === 0 ? 0.009 : 0.004)
    }
  }
}
function endWindow(g, m, z, rotation, seat) {
  const w = group(g, 0, 0, z, rotation)
  block(w, m.wall, 0, 2.132, -0.062, 5.394, 4.26, 0.124)
  frame(w, m.trim, 0, 2.115, 0.037, 2.05, 3.41, 0.119, 0.118)
  panel(w, m.day, 0, 2.234, 0.078, 1.854, 2.833)
  for (const x of [-0.919, 0, 0.919]) block(w, m.trim, x, 2.193, 0.108, 0.049, 2.862, 0.052)
  for (const y of [0.835, 2.282, 3.532]) block(w, m.trim, 0, y, 0.115, 1.875, 0.047, 0.036)
  block(w, m.metal, 0, 1.974, 0.145, 0.014, 2.052, 0.022)
  for (const s of sides) block(w, m.metal, 0.043 * s, 1.492, 0.177, 0.103, 0.021, 0.021)
  block(w, m.trim, 0, 0.584, 0.134, 1.896, 0.457, 0.092)
  swag(w, m)
  if (!seat) return
  for (const s of sides) {
    if (s === 1) block(w, m.red, 0, 0.445, 0.437, 1.894, 0.088, 0.421)
    block(w, m.metal, 0, 0.442, 0.441 + s * 0.207, 1.89, 0.006, 0.007)
    block(w, m.walnut, 0, 0.357, 0.433 + s * 0.174, 1.912, 0.09, 0.047)
    for (const x of [-0.891, 0, 0.891]) {
      turn(
        w,
        m.walnut,
        [
          [0.026, 0.024],
          [0.043, 0.057],
          [0.031, 0.114],
          [0.043, 0.287],
          [0.046, 0.347],
        ],
        x,
        0,
        0.429 + s * 0.16,
      )
      for (const y of [0.072, 0.301])
        turn(
          w,
          m.metal,
          [
            [0.043, y],
            [0.046, y + 0.021],
          ],
          x,
          0,
          0.429 + s * 0.16,
        )
    }
  }
}
function lantern(g, m) {
  const light = group(g, 0, 0, 1.46)
  turn(light, m.metal, [
    [0.008, 3.57],
    [0.012, 4.248],
  ])
  for (let i = 0; i < 8; i++) {
    const a = group(light, 0, 0, 0, (i * q) / 2)
    block(a, m.metal, 0.227, 3.246, 0, 0.015, 0.532, 0.016)
    block(a, m.glass, 0.21, 3.249, 0, 0.005, 0.509, 0.174)
    curve(
      a,
      m.metal,
      [
        [0.224, 3.503, 0],
        [0.197, 3.604, 0],
        [0.073, 3.628, 0],
        [0.018, 3.685, 0],
      ],
      0.009,
    )
    if (i % 2 === 0) {
      curve(
        a,
        m.gold,
        [
          [0, 3.091, 0],
          [0.05, 3.067, 0],
          [0.119, 3.108, 0],
          [0.124, 3.184, 0],
        ],
        0.009,
      )
      turn(
        a,
        m.lit,
        [
          [0.02, 3.177],
          [0.02, 3.356],
          [0.002, 3.398],
        ],
        0.121,
        0,
        0,
        14,
      )
    }
  }
  for (const y of [2.96, 3.488])
    turn(
      light,
      m.gold,
      [
        [0.226, y],
        [0.239, y + 0.008],
        [0.23, y + 0.029],
        [0.239, y + 0.036],
        [0.222, y + 0.041],
      ],
      0,
      0,
      0,
      8,
    )
  turn(light, m.gold, [
    [0.009, 2.851],
    [0.058, 2.925],
    [0.149, 2.974],
    [0.03, 2.988],
    [0.019, 3.692],
    [0.054, 3.71],
    [0.008, 3.79],
  ])
}

function display(g, m, z, w) {
  const s = group(g, back, 0, z, q)
  const top = 3.39,
    h = top - base
  block(s, m.umber, 0, 1.87, -0.028, w, 3.715, 0.052)
  panel(s, m.lining, 0, base + h / 2, 0.003, w - 0.152, h)
  block(s, m.bezel, 0, 0.357, 0.412, w, 0.547, 0.817)
  block(s, m.trim, 0, 0.077, 0.448, w, 0.104, 0.748)
  block(s, m.umber, 0, 3.517, 0.404, w, 0.251, 0.821)
  block(s, m.bezel, 0, 3.382, 0.408, w - 0.084, 0.013, 0.814)
  block(s, m.bezel, 0, base - 0.008, 0.412, w - 0.093, 0.015, 0.81)
  block(s, m.umber, 0, base - 0.031, 0.753, w - 0.119, 0.103, 0.083)
  for (const side of sides) {
    const x = side * (w / 2 - 0.042)
    block(s, m.umber, x, 1.895, 0.409, 0.082, 3.597, 0.824)
    block(s, m.bezel, x, 1.881, 0.823, 0.063, 3.538, 0.014)
    block(s, m.dark, x + side * 0.037, 1.9, 0.825, 0.006, 3.635, 0.01)
    for (let j = 0; j < 19; j++) bead(s, m.metal, x - side * 0.041, 0.756 + j * 0.136, 0.4, 0.009, 0.01, 0.01)
    for (let j = 0; j < 25; j++)
      bead(s, m.lit, x - side * 0.045, 0.811 + j * 0.099, 0.734, 0.009, 0.008, 0.009)
  }
  for (const y of [0.645, 3.36]) block(s, m.dark, 0, y, 0.818, w - 0.126, 0.009, 0.008)
  const n = Math.ceil(w / 1.5)
  if (n > 1) {
    block(s, m.umber, z === caseCentre ? 0.139 : 0, 1.991, 0.818, 0.006, 2.713, 0.004)
    block(s, m.dark, z === caseCentre ? 0.139 : 0, 0.357, 0.826, 0.005, 0.546, 0.008)
  }
  for (let i = 0; i < Math.floor(w / 0.54); i++) {
    const x = (i - (Math.floor(w / 0.54) - 1) * 0.5) * 0.534
    block(s, m.dark, x, 3.323, 0.6, 0.09, 0.068, 0.063)
    turn(
      s,
      m.lit,
      [
        [0, 0],
        [0.028, 0.003],
        [0.03, 0.008],
      ],
      x,
      3.281,
      0.596,
      16,
    )
  }
  if (z === caseCentre) {
    for (const [x, y, width] of [
      [-0.112, 1.824, 0.928],
      [0.464, 1.14, 0.947],
    ]) {
      block(s, m.bezel, x, y - 0.017, 0.173, width, 0.034, 0.341)
      block(s, m.umber, x, y - 0.014, 0.344, width, 0.007, 0.004)
    }
    block(s, m.bezel, 0.426, 0.689, 0.226, 1.305, 0.106, 0.359)
  }
  if (z === caseA) {
    block(s, m.umber, -0.435, 0.824, 0.384, 0.552, 0.378, 0.512)
    block(s, m.umber, 0.427, 0.89, 0.391, 0.451, 0.506, 0.428)
  }
  panel(s, m.glass, 0, (base + top) / 2, 0.81, w - 0.157, h - 0.044)
}
const sideWalls = [
  [-1.714, 0.488, 0.594, 0.304],
  [-1.814, 6.793, 0.486, 4.629],
  [-1.79, 13.512, 0.89, 0.322],
  [1.825, 0.472, 0.738, 0.301],
  [2.087, 6.784, 0.119, 4.615],
  [1.828, 13.521, 0.757, 0.324],
]
export function antoinetteRoom(scene, cuts, texture) {
  for (const [x, z, a, b] of [
    ...sideWalls,
    [0, 0.13, 2.474, 0.112],
    [0, end - 0.122, 2.474, 0.1],
    [0, 0.548, 0.965, 0.246],
  ])
    cuts.push([X + x, Z + z, a, b])
  if (!texture) return
  const g = new T.Group(),
    m = galleryFinish(texture)
  panel(g, m.floor, 0, 0.031, end / 2, 5.244, end).rotation.x = -q
  panel(g, m.wall, 0, 4.24, end / 2, 5.29, end).rotation.x = q
  endWindow(g, m, 0.14, 0, true)
  endWindow(g, m, end - 0.139, Math.PI, false)
  lantern(g, m)
  for (const [x, z, a, b] of sideWalls) {
    if (x < 0 && z === 6.793) continue
    block(g, m.wall, x, 2.13, z, 2 * a, 4.244, 2 * b)
    block(g, m.trim, x, 0.09, z, 2 * a + 0.036, 0.146, 2 * b + 0.018)
  }
  const west = group(g, -1.327, 0, 0, q)
  for (const [l, r] of [
    [2.16, 3.996],
    [10.829, 11.445],
  ]) {
    block(west, m.wall, -(l + r) / 2, 1.865, -0.457, r - l, 3.714, 0.91)
    block(west, m.trim, -(l + r) / 2, 0.09, 0.008, r - l, 0.142, 0.031)
  }
  block(west, m.wall, -6.798, 3.931, -0.452, 9.296, 0.626, 0.921)
  // Narrow service panel between the doorway and the 8C case.
  block(west, m.umber, -3.352, 1.543, 0.014, 0.751, 2.841, 0.032)
  frame(west, m.bezel, -3.352, 1.543, 0.029, 0.759, 2.857, 0.023, 0.031)
  panel(west, m.glass, -3.354, 1.912, 0.036, 0.615, 1.941)
  for (const [z, w] of [
    [caseCentre, 2.734],
    [caseB, 1.264],
    [caseA, 2.93],
  ])
    display(g, m, z, w)
  for (const side of sides) {
    const x = side < 0 ? -1.326 : 1.967
    for (const z of [1.484, 12.306]) {
      const a = group(g, x, 0, z, -side * q)
      const length = 1.39,
        depth = side < 0 && z === 1.484 ? 1.31 : 0.638
      block(a, m.wall, 0, 3.699, -depth * 0.5, length, 1.134, depth)
      for (const s of sides)
        block(a, m.trim, s * (length / 2 - 0.012), 1.628, -depth * 0.5, 0.044, 3.244, depth + 0.024)
      block(a, m.trim, 0, 3.125, -depth * 0.5, length, 0.059, depth + 0.023)
    }
    for (const [y, h, d] of [
      [3.997, 0.05, 0.067],
      [4.053, 0.038, 0.089],
      [4.111, 0.054, 0.139],
      [4.193, 0.101, 0.183],
    ]) {
      block(g, m.trim, x - (side * d) / 2, y, 6.962, d, h, 11.849)
    }
  }
  for (let j = 0; j < 6; j++) {
    const z = 3.116 + j * 1.63
    block(g, m.trim, 0.683, 4.147, z, 0.139, 0.172, 0.12)
    turn(
      g,
      m.lit,
      [
        [0, 0],
        [0.056, 0.004],
        [0.053, 0.01],
      ],
      0.683,
      4.054,
      z,
      16,
    )
  }
  install(scene, g)
}
export function antoinetteObject(scene, w, texture) {
  const m = galleryFinish(texture)
  function make(site) {
    const outer = new T.Group(),
      obj = group(outer, site.x - X, site.y, site.z - Z, q)
    return { outer, obj }
  }
  if (w.id === 2598) {
    for (const [i, site] of antoinetteSets.entries()) {
      const { outer, obj } = make(site)
      accessories(obj, m, i)
      install(scene, outer, site)
    }
  }
  const { outer, obj } = make(w)
  displayObject(obj, m, w)
  return install(scene, outer, w)
}
