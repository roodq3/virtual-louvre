import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import { label } from '../egypt/egyptLabel.js'
import { kingdomOrigin, kingdomBounds, kingdomSets } from './oldKingdom.js'
import { kingdomFinish } from './kingdomFinish.js'
const [X, Z] = kingdomOrigin
const pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1]
function room(g, m) {
  panel(g, m.floor, 0.07, 0.012, 0, 10.67, 26.16).rotation.x = -q
  panel(g, m.floor, 0, 0.012, 14.29, 2.62, 2.445).rotation.x = -q
  panel(g, m.ceiling, 0.07, 7.45, 0, 10.67, 26.17).rotation.x = q
  block(g, m.wall, -5.21, 3.73, 0, 0.14, 7.46, 26.12)
  block(g, m.oak, -5.117, 0.084, 0, 0.048, 0.168, 26.12)
  for (const s of sides) {
    const z = 13.02 * s
    for (const h of sides) {
      block(g, m.wall, 3.331 * h, 3.74, z, 4, 7.48, 0.11)
      block(g, m.oak, 3.331 * h, 0.086, 12.94 * s, 4, 0.17, 0.054)
    }
    block(g, m.wall, 0, 6.394, z, 2.668, 2.15, 0.12)
    label(
      group(g, 0, 0, z - 0.062 * s, s === -1 ? pi : 0),
      m,
      s === -1 ? '634' : '636',
      -1.88,
      3.56,
      0,
      0.45,
      0.281,
      true,
    )
  }
  for (const s of sides) block(g, m.wall, s * 1.467, 2.661, 14.29, 0.28, 5.321, 2.56)
  block(g, m.wall, 0, 5.39, 14.29, 2.72, 0.14, 2.56)
  for (let j = -2; j <= 2; j++)
    for (const x of [-2.21, 2.69]) {
      const z = j * 5 + 0.52
      add(g, new T.CylinderGeometry(0.088, 0.11, 0.033, 24), m.chrome, x, 7.43, z)
      add(g, new T.CylinderGeometry(0.078, 0.077, 0.017, 24), m.lamp, x, 7.406, z)
    }
}
function east(g, m) {
  const openings = [
    [-11, 1.75],
    [-6.71, 2.55],
    [-1.83, 2.53],
    [4.48, 2.54],
  ]
  let end = -13.04
  for (const [z, width] of [...openings, [13.04, 0]]) {
    const a = z - width / 2,
      wall = group(g, 5.19, 0, (a + end) / 2, -q)
    block(wall, m.wall, 0, 3.73, 0, a - end, 7.46, 0.35)
    block(wall, m.oak, 0, 0.086, 0.19, a - end, 0.17, 0.053)
    if (!width) break
    const bay = group(g, 5.3, 0, z, -q)
    block(bay, m.screen, 0, 3.61, 0, width, 5.83, 0.034)
    block(bay, m.wall, 0, 6.976, 0.119, width, 0.964, 0.323)
    block(bay, m.wall, 0, 0.366, 0.12, width, 0.732, 0.32)
    block(bay, m.chrome, 0, 4.815, 0.049, width, 0.027, 0.052)
    block(bay, m.oak, 0, 0.752, 0.158, width, 0.056, 0.388)
    block(bay, m.oak, 0, 0.081, 0.285, width, 0.16, 0.061)
    for (const s of sides) {
      block(bay, m.chrome, s * (width * 0.5 - 0.037), 3.613, 0.021, 0.05, 5.79, 0.042)
      block(bay, m.edge, s * (width * 0.5 - 0.07), 3.618, 0.058, 0.006, 5.76, 0.007)
    }
    block(g, m.shadow, 4.008, 0.016, z + 0.48, 1.129, 0.006, 0.37)
    for (let j = -10; j <= 10; j++) block(g, m.chrome, 4.008, 0.022, z + 0.48 + j * 0.017, 1.116, 0.005, 0.005)
    for (const b of sides) block(g, m.chrome, 4.008 + b * 0.56, 0.022, z + 0.48, 0.008, 0.008, 0.366)
    end = z + width / 2
    if (a > -12) {
      block(g, m.metal, 4.996, 4.831, a - 0.36, 0.059, 0.37, 0.135)
      block(g, m.lamp, 4.964, 4.83, a - 0.36, 0.015, 0.24, 0.104)
    }
  }
}
// Laminated glass sits inside a fine dark rail. Keep the two faces
// separate so that the reflections remain view-dependent at a corner.
function cover(g, m, w, d, lo, hi) {
  const y = (lo + hi) / 2,
    h = hi - lo
  for (const s of sides) {
    panel(g, m.glass, 0, y, (s * d) / 2, w, h)
    panel(g, m.glass, (s * w) / 2, y, 0, d, h).rotation.y = q
    block(g, m.edge, 0, hi, (s * d) / 2, w + 0.012, 0.023, 0.014)
    block(g, m.edge, (s * w) / 2, hi, 0, 0.014, 0.023, d)
    for (const v of sides) block(g, m.edge, (s * w) / 2, y, (v * d) / 2, 0.009, h, 0.009)
  }
  panel(g, m.glass, 0, hi, 0, w, d).rotation.x = q
  block(g, m.metal, 0, hi + 0.043, d * 0.384, w + 0.009, 0.078, 0.135)
  for (let i = 0; i < Math.ceil(w / 0.6); i++) {
    const u = w * ((i + 0.5) / Math.ceil(w / 0.6) - 0.5)
    add(g, new T.CylinderGeometry(0.046, 0.043, 0.016, 20), m.lamp, u, hi - 0.006, d * 0.384)
  }
}
export function display(g, m, w, d, h, light, legs = false) {
  if (legs) {
    for (const s of sides)
      for (const t of sides) {
        block(g, m.metal, s * (w * 0.5 - 0.071), h / 2, d * t * 0.409, 0.107, h, 0.109)
        block(g, m.chrome, s * (w * 0.5 - 0.071), 0.034, d * t * 0.409, 0.089, 0.047, 0.085)
      }
  } else block(g, m.metal, 0, h * 0.48, 0, w - 0.053, h * 0.96, d - 0.045)
  block(g, m.metal, 0, h - 0.079, 0, w, 0.137, d)
  block(g, m.card, 0, h - 0.01, 0, w - 0.045, 0.02, d - 0.045)
  cover(g, m, w - 0.015, d - 0.016, h, light)
}
function island(g, m) {
  const five = group(g, 1.135, 0, 9.92)
  block(five, m.caseBack, 0, 0.521, 0, 1.676, 1.042, 0.755)
  block(five, m.caseBack, 0, 1.526, -0.025, 1.636, 0.97, 0.111)
  cover(five, m, 1.666, 0.752, 1.041, 2.003)
  for (const u of [0.29, 0.576]) {
    block(five, m.metal, u, 1.415, 0.083, 0.018, 0.019, 0.111)
    block(five, m.metal, u, 1.415, 0.137, 0.018, 0.026, 0.011)
  }
  block(five, m.edge, 0.435, 1.042, 0.089, 0.522, 0.005, 0.098)
  const eight = group(g, 4.07, 0, 7.895, -q)
  display(eight, m, 2.35, 1.075, 0.208, 2.029)
  block(eight, m.stone, 0, 0.347, 0, 2.044, 0.278, 0.528)
  for (const u of [0.755, 0.225, -0.315, -0.745]) {
    block(eight, m.card, u, 0.215, 0.392, 0.198, 0.01, 0.103)
    for (let j = 0; j < 4; j++)
      block(eight, m.band, u - 0.031, 0.221, 0.376 + j * 0.01, j ? 0.101 : 0.13, 0.001, 0.002)
  }
  const ten = group(g, 1.21, 0, -0.54, q)
  display(ten, m, 0.785, 0.774, 0.99, 2.118, true)
  block(ten, m.band, 0, 1.005, 0, 0.465, 0.03, 0.377)
  const fourteen = group(g, 1.99, 0, -10.92)
  display(fourteen, m, 0.641, 0.627, 1.04, 2.199)
  // Far vitrines in the room photo, identified only as a group.
  for (const [u, d, w, l] of [
    [3.965, -5.945, 1.635, 0.985],
    [4.025, -8.78, 1.562, 0.808],
  ]) {
    const far = group(g, u, 0, d, -q)
    display(far, m, w, l, 0.239, 1.981)
    block(far, m.stone, 0, 0.527, -0.055, w * 0.86, 0.576, l * 0.64)
  }
  block(g, m.caseBack, 3.752, 1.533, -12.858, 1.395, 2.034, 0.16)
  block(g, m.metal, 3.752, 0.499, -12.819, 1.396, 0.077, 0.276)
  block(g, m.lamp, 3.752, 2.545, -12.773, 1.398, 0.025, 0.185)
}
function study(g, m, sets) {
  const part = group(g, 0.534, 0, 2.255)
  block(part, m.wall, 0, 2.696, 0, 0.423, 5.392, 14.79)
  for (const s of sides) {
    block(part, m.oak, s * 0.214, 0.083, 0, 0.048, 0.162, 14.782)
    block(part, m.chrome, s * 0.214, 2.71, -7.389, 0.025, 5.406, 0.046)
  }
  // A recessed threshold above the study gallery, visible behind the scribe.
  block(part, m.wall, -0.8, 4.506, -7.286, 1.212, 1.779, 0.209)
  block(part, m.wall, -1.324, 1.808, -7.286, 0.17, 3.616, 0.209)
  block(part, m.wall, 0, 5.421, 0, 0.76, 0.06, 14.878)
  const study = group(sets[0], 0.313, 0, 2.255, -q)
  block(study, m.band, 0, 1.578, 0, 14.025, 2.404, 0.019)
  panel(g, m.glass, 0.283, 1.582, 2.255, 14.02, 2.396).rotation.y = q
  for (const y of [0.378, 2.774]) block(g, m.edge, 0.282, y, 2.255, 0.067, 0.048, 14.047)
  for (let j = -5; j <= 5; j++) block(g, m.chrome, 0.279, 1.574, 2.255 + 1.402 * j, 0.032, 2.393, 0.012)
  label(group(g, 0.26, 1.69, 3.1, q), m, 'Galerie d’étude', 0, 0, 0, 1.022, 0.107)
  const panelGroup = group(sets[1], 4.981, 0, 2.18, -q)
  block(panelGroup, m.wall, 0, 1.68, 0, 1.057, 2.276, 0.048)
  const heading = group(g, 4.952, 0, 2.18, q)
  label(heading, m, 'L’Ancien Empire', -0.04, 2.201, 0, 0.782, 0.074)
  label(heading, m, 'Sully    /    635', -0.14, 2.078, 0, 0.566, 0.048)
  // Two partly hidden far displays: crop the photographed silhouettes as
  // a single catalogue entry, never as individually matched records.
  for (const [x, z, w, h, left, right, top, bottom] of [
    [3.97, -5.945, 0.68, 0.527, 1200, 1272, 754, 813],
    [4.025, -8.78, 0.401, 0.632, 1178, 1216, 745, 810],
  ]) {
    const photo = panel(sets[z < -7 ? 3 : 2], m.actual, x, 0.815 + h / 2, z, w, h)
    const uv = photo.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (left + (right - left) * uv.getX(i)) / 2200,
        1 - (bottom - (bottom - top) * uv.getY(i)) / 1461,
      )
  }
}
export function kingdomRoom(scene, cuts, tex) {
  for (const [a, b, c, d] of kingdomBounds)
    cuts.push([X + (a + b) / 2, Z + (c + d) / 2, (b - a) / 2, (d - c) / 2])
  if (!tex) return
  const g = new T.Group(),
    m = kingdomFinish(tex),
    sets = kingdomSets.map(() => new T.Group())
  room(g, m)
  east(g, m)
  island(g, m)
  study(g, m, sets)
  for (const [i, s] of sets.entries()) {
    s.traverse((o) => {
      if (o.isMesh) o.userData.roomCase = kingdomSets[i]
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
