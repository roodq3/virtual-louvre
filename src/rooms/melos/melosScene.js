import * as T from 'three'
import { group, add, plane, box, mat, batch } from '../../core/scene.js'
import { caption } from '../monuments/monumentScene.js'
import { melos, melosOrigin, surrounds } from './melos.js'
import { melosFinish } from './melosFinish.js'

const pi = Math.PI,
  spring = 4.47
const stone = (p, m, x, y, z, w, h, d) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z)
const cornice = [
  [3.934, 0.079, 0.037, 0x856650],
  [4.056, 0.19, 0.064, 0xba9873],
  [4.165, 0.031, 0.099, 0xe3c797],
  [4.215, 0.073, 0.122, 0x967966],
  [4.284, 0.061, 0.137, 0x635043],
  [4.339, 0.062, 0.172, 0xd2b38b],
  [4.395, 0.045, 0.191, 0x897361],
  [4.446, 0.061, 0.22, 0xe6d0aa],
]
function cap(g, m, x, z, w, d) {
  for (const [y, h, r, c] of cornice) box(g, x, y, z, w + 2 * r, h, d + 2 * r, c)
  for (const k of [-1, 1]) {
    add(g, plane(w + 0.13, 0.186), m.frieze, x, 4.054, z + k * (d / 2 + 0.067), k < 0 ? pi : 0)
    add(g, plane(d + 0.13, 0.186), m.frieze, x + k * (w / 2 + 0.067), 4.054, z, (k * pi) / 2)
  }
}
// Rectangular wall with the lower half of an arch removed. The return
// continues into the depth of the stonework rather than a painted opening.
function arch(g, m, x, z, angle, r, depth) {
  const bay = group(g, x, spring, z, angle)
  const cut = new T.Shape()
  cut.moveTo(-r, 0)
  cut.absarc(0, 0, r, pi, 0, true)
  cut.lineTo(r, 6.084)
  cut.lineTo(-r, 6.084)
  cut.closePath()
  add(bay, new T.ShapeGeometry(cut, 62), m.STONE)
  const soffit = new T.CylinderGeometry(r, r, depth, 72, 1, true, -pi / 2, pi)
  soffit.rotateX(-pi / 2)
  add(bay, soffit, m.STONE, 0, 0, -depth / 2)
}
function endWall(g, m) {
  const r = 2.695
  // Central recessed panel and half-round tympanum below the limestone vault.
  stone(g, m.WALL, -6.22, spring / 2, 0, 0.115, spring, 2 * r + 0.025)
  add(g, new T.CircleGeometry(r, 64, 0, pi), m.WALL, -6.161, spring, 0, pi / 2)
  arch(g, m, -5.625, 0, pi / 2, r, 0.57)
  for (const k of [-1, 1]) {
    const z = k > 0 ? 4.52 : -4.6,
      edge = 6.16,
      half = 0.566
    for (const [lo, hi] of [
      [r, Math.abs(z) - half],
      [Math.abs(z) + half, edge],
    ]) {
      stone(g, m.WALL, -5.993, 1.978, (k * (lo + hi)) / 2, 0.739, 3.956, hi - lo + 0.005)
    }
    const mid = (k * (edge + r)) / 2
    stone(g, m.WALL, -5.993, 0.516, z, 0.739, 1.032, half * 2 + 0.005)
    stone(g, m.WALL, -5.993, 3.619, z, 0.739, 0.674, half * 2 + 0.005)
    stone(g, m.WALL, -6.297, 2.157, z, 0.105, 2.252, 1.151)
    cap(g, m, -5.964, mid, 0.671, edge - r)
    stone(g, m.STONE, -5.963, 7.497, mid, 0.672, 6.057, edge - r + 0.006)
    const w = melos[k > 0 ? 1 : 2]
    box(g, w.s, 1.026 + (w.base - 1.026) / 2, z, 0.326, w.base - 1.026, 0.319, 0x493e39)
    box(g, w.s, w.base - 0.012, z, 0.37, 0.024, 0.387, 0x302723)
    box(g, -5.689, 1.037, z, 0.225, 0.031, 1.126, 0x654e40)
    caption(g, -5.568, z + 0.245, 1.096, pi / 2, [w.id], 0.506, melos)
  }
}
const north = [
    [-5.19, 1.057],
    [0.06, 1.415],
    [5.59, 1.092],
  ],
  south = [
    [-4.64, 1.587],
    [-0.003, 1.587],
    [5.59, 1.142],
  ]
function wings(g, m, solid) {
  // The three north openings line up with the doorways already cut in 346.
  for (const k of [-1, 1]) {
    const z = 5.84 * k
    const bays = k < 0 ? north : south
    for (const [x, r] of bays) {
      arch(g, m, x, z, k > 0 ? pi : 0, r, k < 0 ? 2.31 : 0.49)
      if (k > 0) {
        const window = group(g, x, 0, 6.192, pi)
        if (x < -4) {
          stone(window, m.WALL, 0, 2.238, 0, 2 * r + 0.044, 4.476, 0.094)
          add(window, new T.CircleGeometry(r, 48, 0, pi), m.STONE, 0, spring, 0.044)
          continue
        }
        add(window, plane(2 * r, 4.127), m.day, 0, 2.409, 0.004)
        add(window, new T.CircleGeometry(r, 48, 0, pi), m.day, 0, spring, 0.004)
        stone(window, m.WALL, 0, 0.184, 0, 2 * r, 0.368, 0.094)
        for (let j = -2; j <= 2; j++) {
          const a = (j * r) / 2.5,
            h = 4.12 + Math.sqrt(r * r - a * a)
          box(window, a, 0.35 + h / 2, 0.048, 0.045, h, 0.055, 0xbfbaa9)
        }
        for (let j = 0; j < 6; j++) box(window, 0, 0.36 + j * 0.822, 0.045, 2 * r, 0.048, 0.056, 0xcac3b3)
        box(window, 0, 4.468, 0.084, 2 * r, 0.089, 0.094, 0xaca79a)
      }
    }
    const edges = [
      [-6.28, bays[0][0] - bays[0][1]],
      [bays[0][0] + bays[0][1], bays[1][0] - bays[1][1]],
      [bays[1][0] + bays[1][1], bays[2][0] - bays[2][1]],
      [bays[2][0] + bays[2][1], 6.82],
    ]
    for (const [i, [lo, hi]] of edges.entries()) {
      if (hi <= lo) continue
      const x = (lo + hi) / 2,
        d = k > 0 ? 0.38 : 2.048,
        t = z + (k * d) / 2
      stone(g, m.WALL, x, 1.975, t, hi - lo, 3.95, d)
      cap(g, m, x, t, hi - lo, d)
      stone(g, m.STONE, x, 7.48, t, hi - lo, 6.04, d)
      if (i === 3 || i === 0) continue
      const post = k === 1 ? 1.073 : 1.514
      stone(g, m.WALL, x, 1.968, k * 5.589, post, 3.936, 0.678)
      cap(g, m, x, k * 5.589, post, 0.679)
      stone(g, m.STONE, x, 7.487, k * 5.61, post, 6.04, 0.648)
      solid(x, k * 5.61, post, 0.724)
      if (k === -1) solid(x, t, hi - lo, d)
      else solid(x, z + 0.122, hi - lo, 0.248)
    }
  }
  const east = 6.47
  for (const k of [-1, 1]) {
    stone(g, m.WALL, east, 1.988, k * 4.555, 0.494, 3.976, 3.167)
    stone(g, m.STONE, east, 7.478, k * 4.555, 0.494, 6.049, 3.167)
    cap(g, m, east, k * 4.555, 0.494, 3.167)
    solid(east, k * 4.555, 0.494, 3.167)
    stone(g, m.WALL, 7.41, 1.962, k * 3.028, 2.857, 3.924, 0.168)
    stone(g, m.STONE, 7.41, 5.998, k * 3.028, 2.857, 4.174, 0.168)
  }
  arch(g, m, 6.211, 0, -pi / 2, 2.977, 2.665)
}
function vault(g, m) {
  const geom = new T.PlaneGeometry(12.735, pi, 168, 92)
  const a = geom.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i) + 0.326,
      z = 5.861 * Math.sin(a.getY(i))
    const main = 5.466 * Math.sqrt(Math.max(0, 1 - (z / 5.861) ** 2))
    const side = Math.max(
      ...(z < 0 ? north : south).map(([u, r]) => Math.sqrt(Math.max(0, r * r - (x - u) ** 2))),
    )
    a.setXYZ(i, x, spring + Math.max(main, side), z)
  }
  geom.computeVertexNormals()
  add(g, geom, m.STONE)
}
function fittings(g, m, solid) {
  // Raised stone core with a darker foot and projecting lip.
  stone(g, m.PLINTH, 0, 0.121, 0, 0.906, 0.219, 0.911)
  stone(g, m.PLINTH, 0, 0.604, 0, 0.873, 0.797, 0.893)
  box(g, 0, 0.222, 0, 0.884, 0.024, 0.904, 0x2f2e31)
  for (const s of [-1, 1]) {
    box(g, s * 2, 0.507, 0, 0.024, 0.024, 3.106, 0x7c7873)
    box(g, 0, 0.507, s * 1.55, 4, 0.024, 0.024, 0x81807c)
    for (let j = -2; j <= 2; j++) {
      box(g, j, 0.262, s * 1.55, 0.02, 0.492, 0.02, 0x808383)
      if (j % 2 === 0) continue
      box(g, s * 2, 0.262, j * 0.515, 0.02, 0.492, 0.02, 0x848484)
    }
  }
  box(g, 2.681, 0.03, 0, 0.315, 0.013, 0.704, 0x8c7354)
  for (let n = -20; n <= 20; n++) box(g, 2.681, 0.039, n * 0.016, 0.273, 0.005, 0.007, 0x473e33)
  stone(g, m.PLINTH, -4.11, 0.135, 5.48, 1.94, 0.245, 1.083)
  stone(g, m.PLINTH, -4.11, 0.298, 5.48, 2.04, 0.106, 1.185)
  box(g, -3.7, 0.87, 5.6, 0.277, 1.038, 0.274, 0x403a36)
  box(g, -3.7, 1.38, 5.6, 0.307, 0.018, 0.316, 0x423f3b)
  caption(g, -4.53, 5.007, 0.425, pi, [1736], 0.484, melos)
  caption(g, -3.7, 5.007, 0.425, pi, [1735], 0.439, melos)
  for (const r of surrounds) solid(...r)
}
export function melosRoom(scene, cuts, shared, tex) {
  const [x0, z0] = melosOrigin,
    g = group(scene, x0, 0, z0)
  function solid(x, z, w, d) {
    cuts.push([x + x0, z + z0, w / 2, d / 2])
  }
  const m = Object.fromEntries(['WALL', 'STONE', 'PLINTH', 'FLOOR'].map((k) => [k, melosFinish(tex, k)]))
  m.day = mat({ color: 0xfffaee, side: T.DoubleSide })
  m.frieze = shared.frieze
  add(g, plane(13.27, 14.3), m.FLOOR, 0.2, 0.027, -0.78).rotation.x = -pi / 2
  add(g, plane(2.61, 5.853), m.FLOOR, 8.09, 0.027, 0.066).rotation.x = -pi / 2
  solid(-6.053, 0, 0.865, 12.488)
  endWall(g, m)
  wings(g, m, solid)
  vault(g, m)
  fittings(g, m, solid)
  batch(scene, [m.WALL, m.STONE, m.PLINTH, m.FLOOR, m.day], 20)
}
