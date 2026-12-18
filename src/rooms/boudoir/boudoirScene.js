import * as T from 'three'
import { group, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { turn } from '../rocaille/rocaille.js'
import { boudoirOrigin, fronts, ledges, boudoirSets, plinth } from './boudoir.js'
import { interiors } from './boudoirFinish.js'
import { piece, paired, consoleStand } from './boudoirObjects.js'
const [X, Z] = boudoirOrigin
const q = Math.PI * 0.5,
  sides = [-1, 1]
// Each work owns its picking surfaces. The case fronts and shadows have no
// raycast so the underlying pieces also work with the centre reticle.
function mount(scene, g, site) {
  const materials = new Set()
  g.traverse((o) => {
    if (o.isMesh) materials.add(o.material)
  })
  batch(g, materials)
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
function plaque(g, m, u, y, d, w) {
  const card = group(g, u, y, d)
  card.rotation.x = -1.063
  panel(card, m.trim, 0, 0, 0, w, 0.073)
  for (let i = 0; i < 5; i++)
    block(
      card,
      m.recess,
      -(i === 4 ? 0.148 : 0.028) * w,
      0.019 - i * 0.01,
      0.0007,
      w * (i === 4 ? 0.56 : 0.8),
      i === 0 ? 0.004 : 0.002,
      0.001,
    )
}
function bay(root, m, id) {
  const [x, z, yaw] = fronts[id],
    c = group(root, x, 0, z, yaw)
  const sill = 0.841,
    top = 2.809,
    mid = (sill + top) / 2
  const width = 0.73,
    h = top - sill
  // Slightly splayed glazed reveals around a lit satin lining.
  block(c, m.umber, 0, 0.412, -0.233, 1.084, 0.865, 0.468)
  block(c, m.umber, 0, 3.416, -0.231, 1.084, 1.22, 0.464)
  panel(c, m.lining, 0, mid, -0.473, width + 0.02, h + 0.02)
  for (const s of sides) {
    block(c, m.umber, s * 0.453, mid, -0.207, 0.177, h + 0.085, 0.417)
    block(c, m.taupe, s * 0.362, mid, -0.245, 0.009, h, 0.467)
    block(c, m.black, s * 0.415, 2.102, 0.004, 0.005, 3.832, 0.006)
    block(c, m.edge, s * 0.404, 2.102, 0.006, 0.01, 3.84, 0.01)
    for (const y of [0.65, 2.937])
      turn(
        c,
        m.black,
        [
          [0.009, 0],
          [0.007, 0.008],
          [0, 0.008],
        ],
        s * 0.335,
        y,
        0.003,
        12,
      ).rotation.x = q
  }
  block(c, m.taupe, 0, top, -0.251, width, 0.015, 0.467)
  block(c, m.recess, 0, sill, -0.241, width, 0.016, 0.457)
  block(c, m.umber, 0, plinth - 0.085, -0.242, 0.714, 0.086, 0.415)
  block(c, m.lamp, 0, top - 0.014, -0.198, 0.438, 0.009, 0.044)
  for (const [code, x, y, w] of ledges) {
    if (code !== id) continue
    block(c, m.taupe, x, y - 0.011, -0.312, w, 0.022, 0.323)
    block(c, m.recess, x, y - 0.024, -0.328, w - 0.024, 0.009, 0.267)
    block(c, m.umber, x + w * 0.5 - 0.017, y + 0.005, -0.172, 0.026, 0.014, 0.01)
  }
  for (let i = 0; i < 3; i++) plaque(c, m, (i - 1) * 0.231, 0.924, -0.069, 0.22)
  frame(c, m.edge, 0, mid, 0.009, width, h, 0.019, 0.02)
  frame(c, m.black, 0, mid, 0.003, 0.808, 2.374, 0.009, 0.012)
  frame(c, m.edge, 0, mid, 0.008, 0.839, 2.405, 0.014, 0.014)
  panel(c, m.glass, 0, mid, 0.002, width, h)
}
function gallery(g, m) {
  panel(g, m.floor, 0, 0.014, 2.27, 4.416, 4.54).rotation.x = -q
  panel(g, m.trim, 0, 4.193, 2.26, 4.482, 4.66).rotation.x = q
  for (const [x, z, a, w] of [
    [0, 0.029, 0, 4.45],
    [0, 4.472, Math.PI, 4.456],
    [2.157, 2.244, -q, 4.52],
    [-2.16, 0.404, q, 0.788],
    [-2.16, 3.355, q, 2.346],
  ]) {
    const wainscot = group(g, x, 0, z, a)
    block(wainscot, m.wall, 0, 2.094, -0.03, w, 4.191, 0.059)
    for (const [y, h, d] of [
      [0.117, 0.2, 0.045],
      [0.241, 0.036, 0.058],
      [3.93, 0.036, 0.058],
      [3.984, 0.074, 0.09],
      [4.037, 0.019, 0.12],
      [4.117, 0.15, 0.155],
    ]) {
      block(wainscot, m.trim, 0, y, d / 2, w, h, d)
    }
  }
  const doorway = group(g, -2.16, 0, 1.484, q)
  block(doorway, m.wall, 0, 3.683, -0.065, 1.393, 1.102, 0.13)
  for (const s of sides) block(doorway, m.trim, s * 0.696, 1.59, 0.021, 0.07, 3.171, 0.097)
  for (const [y, h, d] of [
    [3.133, 0.078, 0.048],
    [3.978, 0.122, 0.085],
    [4.118, 0.153, 0.15],
  ])
    block(doorway, m.trim, 0, y, 0.048, 1.45, h, d)
  block(g, m.umber, 0, 1.994, 0.04, 4.32, 3.928, 0.023)
  block(g, m.umber, 0, 1.985, 0.113, 4.25, 3.904, 0.051)
  for (const id of ['7', '1', '3']) bay(g, m, id)
  for (const s of sides) {
    const end = group(g, s * 1.88, 0, 1.01, -s * 0.56)
    block(end, m.umber, 0, 1.989, -0.008, 0.55, 3.962, 0.208)
    block(end, m.edge, s * 0.235, 1.991, 0.106, 0.026, 3.948, 0.022)
    block(g, m.umber, s * 0.56, 1.982, 0.517, 0.228, 3.944, 0.173)
  }
  // Glass surrounding the Tuileries furniture. Extend the real parquet pattern
  // through the enclosure instead of raising the group on an invented dais.
  for (const s of sides) {
    block(g, m.trim, s * 1.975, 1.995, 3.663, 0.052, 3.96, 1.562)
    block(g, m.umber, s * 2.061, 2.005, 2.862, 0.191, 3.942, 0.115)
  }
  block(g, m.umber, 0, 3.781, 2.868, 4.363, 0.343, 0.159)
  block(g, m.umber, 0, 0.048, 2.86, 4.317, 0.069, 0.105)
  panel(g, m.glass, 0, 1.827, 2.855, 3.952, 3.615)
  panel(g, m.wall, 0, 2.12, 4.438, 4.072, 4.129)
  consoleStand(g, m)
  const desk = group(g, fronts[6][0], 0, fronts[6][1], -q)
  block(desk, m.umber, 0, 0.024, 0.322, 1.407, 0.037, 0.669)
  block(desk, m.umber, 0, 2.667, 0.343, 1.425, 0.15, 0.677)
  for (const side of sides) {
    block(desk, m.umber, 0.678 * side, 1.358, 0.323, 0.058, 2.655, 0.664)
    block(desk, m.edge, 0.678 * side, 1.358, 0.666, 0.025, 2.648, 0.022)
  }
  panel(desk, m.glass, 0, 1.321, 0.661, 1.332, 2.55)
  for (const z of [1.481, 2.457, 3.623]) {
    block(g, m.trim, 0, 4.12, z, 3.221, 0.091, 0.107)
    for (const x of [-1.069, 0, 1.069]) {
      turn(
        g,
        m.bronze,
        [
          [0.04, 0],
          [0.041, 0.049],
          [0, 0.052],
        ],
        x,
        4.029,
        z,
        16,
      )
      turn(
        g,
        m.lamp,
        [
          [0, 0],
          [0.031, 0],
          [0.031, 0.016],
        ],
        x,
        4.024,
        z,
        16,
      )
    }
  }
}
export function boudoirRoom(scene, cuts, tex) {
  for (const [x, z, halfW, halfD] of [
    [0, 0.311, 0.629, 0.323],
    [0, 3.695, 2.16, 0.876],
    [1.814, 2.048, 0.365, 0.69],
    [-2.18, 0.393, 0.042, 0.39],
    [-2.18, 3.298, 0.042, 1.114],
  ]) {
    cuts.push([x + X, z + Z, halfW, halfD])
  }
  for (const s of sides) {
    for (let i = 0; i < 9; i++) {
      const extent = 0.749 + i * 0.062
      cuts.push([X + s * (0.68 + 0.112 * i), Z + extent / 2, 0.057, extent / 2])
    }
  }
  if (!tex) return
  const g = new T.Group()
  gallery(g, interiors(tex))
  mount(scene, g)
}
export function boudoirObject(scene, w, texture) {
  const m = interiors(texture)
  function draw(site, build) {
    const parent = new T.Group()
    const g = group(parent, site.modelX, site.foot, site.modelZ, site.angle)
    build(g, m, site)
    return mount(scene, parent, site)
  }
  if (w.id === 2603) for (const site of boudoirSets) draw(site, paired)
  return draw(w, piece)
}
