import * as T from 'three'
import { add, group, box, plane, batch, mat } from '../../core/scene.js'
import { melosRoom } from '../melos/melosScene.js'
import { athenaRoom } from '../athena/athenaScene.js'
import { lagideRoom } from '../lagide/lagideScene.js'
import { pergamonRoom } from '../pergamon/pergamonScene.js'
import { aigaiRoom } from '../aigai/aigaiScene.js'
import { apuliaRoom } from '../apulia/apuliaScene.js'
import { monumentsRoom } from '../monuments/monumentScene.js'
import { arcade } from './atticArcade.js'
import { attic, origin, piers, obstacles, reliefLeft, cabinets } from './attic.js'
import { finish } from './atticFinish.js'
export { atticObject } from './atticObjects.js'
const pi = Math.PI
const brass = 0x78634a,
  dark = 0x231d1a,
  moulding = 0x967855
const southWalls = [
  [0, 1.43],
  [4.16, 6.37],
  [10.01, 12.22],
  [14.95, 18.72],
  [21.71, 22.1],
]
const ribs = [1.178, 6.578, 11.978, 17.378, 21.82]
function block(p, m, x, y, z, w, h, d) {
  return add(p, new T.BoxGeometry(w, h, d), m, x, y, z)
}
function vault(p, m) {
  // Spring line follows the carved frieze, with projecting soffits at each bay.
  function arc(x, width, r) {
    const g = new T.CylinderGeometry(r, r, width, 64, 1, true, 0, pi)
    g.rotateZ(pi / 2)
    add(p, g, m, x, 4.47, 2.665)
  }
  function band(x, r0, r1) {
    const g = new T.RingGeometry(r0, r1, 64, 1, 0, pi)
    add(p, g, m, x, 4.47, 2.665, pi / 2)
  }
  arc(11.05, 22.1, 2.474)
  for (const x of ribs) {
    arc(x, 0.326, 2.306)
    for (const side of [-1, 1]) {
      band(x + side * 0.163, 2.306, 2.476)
      arc(x + side * 0.183, 0.04, 2.35)
      band(x + side * 0.203, 2.35, 2.48)
    }
  }
  for (const side of [0, 1]) {
    const g = group(p, side ? 22.1 : 0, 0, side ? 5.33 : 0, side ? pi : 0)
    for (const [y, h, d, c] of [
      [3.952, 0.054, 0.242, 0x654532],
      [3.996, 0.036, 0.27, 0xc5a277],
      [4.123, 0.218, 0.229, 0x7b6045],
      [4.248, 0.036, 0.249, brass],
      [4.292, 0.052, 0.283, moulding],
      [4.344, 0.051, 0.303, 0x5e452f],
      [4.398, 0.061, 0.36, 0xc8a777],
      [4.459, 0.06, 0.413, 0x8b6844],
      [4.501, 0.024, 0.423, 0xffdfaa],
    ])
      box(g, 11.05, y, d * 0.5, 22.1, h, d, c)
  }
}
function gallery(p, m) {
  const { stone, frieze, vault: ceiling, paving } = m
  const floor = (x, z, w, d) => {
    add(p, plane(w, d), paving, x, 0.022, z).rotation.x = -pi / 2
  }
  floor(11.05, 2.665, 22.1, 5.33)
  floor(7.61, -0.82, 2.22, 1.64)
  for (const [l, r] of [
    [1.56, 4.03],
    [6.5, 9.88],
    [12.35, 14.82],
    [18.85, 21.71],
  ])
    floor((l + r) / 2, 5.76, r - l, 0.86)
  for (const side of [0, 1]) {
    const wall = group(p, 0, 0, side ? 5.33 : 0)
    const sign = side ? -1 : 1
    for (const [l, r] of side
      ? southWalls
      : [
          [0, 6.37],
          [8.84, 22.1],
        ]) {
      block(wall, stone, (l + r) / 2, 2.02, 0.048 * sign, r - l, 4.04, 0.105)
    }
    for (const [x, half] of side
      ? southWalls.flatMap(([l, r]) =>
          r - l < 1.56
            ? [[(r + l) / 2, (r - l) / 2]]
            : [
                [l + 0.276, 0.276],
                [r - 0.276, 0.276],
              ],
        )
      : piers) {
      block(wall, stone, x, 1.971, sign * 0.203, half * 2, 3.94, 0.301)
      for (const [y, h, d, c] of [
        [3.94, 0.032, 0.369, brass],
        [3.984, 0.056, 0.39, moulding],
        [4.123, 0.224, 0.36, brass],
        [4.252, 0.035, 0.391, brass],
        [4.3, 0.06, 0.422, moulding],
        [4.36, 0.06, 0.471, 0x5c432e],
        [4.419, 0.058, 0.514, 0xb4966d],
        [4.48, 0.06, 0.563, brass],
      ]) {
        box(wall, x, y, sign * d * 0.5, half * 2 + Math.max(0, d - 0.36) * 1.23, h, d, c)
      }
      add(wall, plane(half * 2, 0.208), frieze, x, 4.121, sign * 0.363)
    }
    add(wall, plane(22.1, 0.216), frieze, 11.05, 4.121, 0.231 * sign)
    for (const [l, r] of side
      ? [
          [1.43, 4.16],
          [6.37, 10.01],
          [12.22, 14.95],
          [18.72, 21.71],
        ]
      : [[6.37, 8.84]]) {
      const width = r - l,
        center = (l + r) / 2
      block(wall, stone, center, 4.88, sign * -0.13, width, 2.54, 0.46)
      box(wall, center, 3.604, -0.117 * sign, width, 0.081, 0.52, 0x80684d)
      for (const k of [-1, 1]) {
        const x = k > 0 ? r : l
        block(wall, stone, x + k * 0.079, 1.82, -sign * 0.388, 0.16, 3.64, 0.831)
        if (side) {
          const c = x + k * 0.053
          add(wall, new T.CylinderGeometry(0.116, 0.136, 3.148, 32), m.column, c, 1.912, -0.222)
          for (const [y, h, b] of [
            [0.151, 0.303, 0.346],
            [0.329, 0.056, 0.39],
            [0.382, 0.046, 0.351],
            [3.362, 0.073, 0.284],
            [3.443, 0.092, 0.317],
            [3.509, 0.041, 0.35],
            [3.553, 0.052, 0.386],
          ]) {
            box(wall, c, y, -0.222, b, h, b, y < 0.3 ? 0x47241f : 0xb99e76)
          }
        }
      }
    }
  }
  vault(p, ceiling)
  // Pair of recessed tracks on the east lintel.
  for (const z of [0.76, 4.57]) {
    box(p, 21.81, 5.395, z, 0.532, 0.041, 0.247, 0x736353)
    for (const dx of [-0.152, 0.152]) box(p, 21.81 + dx, 5.371, z, 0.078, 0.013, 0.078, 0xfffbe2)
  }
}
function furniture(p, m) {
  const { glass, lining } = m
  function label(g, x, y, z, width, ids) {
    const slope = group(g, x, y, z)
    slope.rotation.x = -1.27
    box(slope, 0, 0, 0, width, 0.138, 0.008, 0xe3d6b9)
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = Math.round((0.138 * canvas.width) / width)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#d7ccb3'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const spacing = canvas.width / ids.length
    for (const [index, id] of ids.entries()) {
      const w = attic.find((w) => w.id === id)
      const lines = [w.title[0], w.title[1], w.date[1] + '    ·    ' + w.inv]
      for (const [j, text] of lines.entries()) {
        ctx.fillStyle = j === 2 ? '#65513d' : '#2d2722'
        ctx.font = j === 0 ? 'bold 26px sans-serif' : '25px Georgia,serif'
        ctx.fillText(text, index * spacing + 31, canvas.height * (0.34 + 0.216 * j), spacing - 58)
      }
    }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    add(slope, plane(width, 0.138), mat({ map }), 0, 0, 0.0046)
  }
  const panel = group(p, reliefLeft + 1.19, 0, 0)
  box(panel, 0, 0.55, 0.368, 2.38, 1.1, 0.484, 0x374151)
  box(panel, 0, 1.099, 0.399, 2.38, 0.055, 0.419, 0x272526)
  box(panel, 0, 1.65, 0.17, 2.38, 1.07, 0.154, 0x412c23)
  add(panel, plane(2.368, 1.061), lining, 0, 1.65, 0.248)
  add(panel, plane(2.38, 1.082), glass, 0, 1.664, 0.457)
  for (const k of [-1, 1]) {
    box(panel, k * 1.19, 1.657, 0.457, 0.009, 1.095, 0.01, dark)
    add(panel, plane(0.216, 1.052), glass, k * 1.19, 1.654, 0.35, pi / 2)
  }
  box(panel, 0, 2.201, 0.457, 2.38, 0.01, 0.011, dark)
  label(panel, -0.328, 1.149, 0.529, 1.649, [1676, 1674, 1673, 1669])
  for (const x of cabinets) {
    const g = group(p, x, 0, 0.45)
    box(g, 0, 0.322, 0, 1.59, 0.644, 0.703, 0x3e3832)
    box(g, 0, 0.616, 0, 1.618, 0.1, 0.72, dark)
    box(g, 0, 0.67, 0, 1.548, 0.008, 0.64, 0x867460)
    box(g, 0, 1.407, -0.292, 1.536, 1.468, 0.056, 0x574b3d)
    add(g, plane(1.544, 1.47), lining, 0, 1.407, -0.262)
    for (const k of [-1, 1]) {
      for (const side of [-1, 1]) box(g, k * 0.783, 1.352, side * 0.33, 0.057, 1.675, 0.052, dark)
      add(g, plane(0.62, 1.47), glass, k * 0.784, 1.409, 0, pi / 2)
      box(g, k * 0.765, 1.443, 0, 0.027, 0.035, 0.632, 0x583d2a)
      for (let j = 0; j < 4; j++) box(g, k * 0.749, 1.022 + j * 0.286, 0.296, 0.014, 0.021, 0.016, 0xfff3ce)
    }
    add(g, plane(1.51, 1.486), glass, 0, 1.406, 0.337)
    const shelf = add(g, plane(1.49, 0.561), glass, 0, 1.455, 0.017)
    shelf.rotation.x = pi / 2
    box(g, 0, 1.451, 0.301, 1.491, 0.017, 0.01, 0x596358)
    box(g, 0, 2.166, 0, 1.611, 0.084, 0.726, dark)
    box(g, 0, 2.23, 0, 1.552, 0.064, 0.628, 0x362e27)
    add(g, plane(1.418, 0.485), m.lamp, 0, 2.121, 0.024).rotation.x = pi / 2
    label(g, 0.106, 0.704, 0.247, 1.176, x === cabinets[0] ? [1675, 1661, 1659] : [1667, 1665, 1671])
  }
}
export function atticRoom(scene, cuts, tex) {
  const p = group(scene, origin[0], 0, origin[1])
  const m = Object.fromEntries(
    ['stone', 'paving', 'frieze', 'vault', 'glass', 'lining'].map((k) => [k, finish(tex, k)]),
  )
  m.lamp = mat({ color: 0xffefd4 })
  m.column = mat({ color: 0xbda580 })
  gallery(p, m)
  furniture(p, m)
  arcade(scene, p, tex, m)
  melosRoom(scene, cuts, m, tex)
  athenaRoom(scene, cuts, m, tex)
  lagideRoom(scene, cuts, m, tex)
  pergamonRoom(scene, cuts)
  aigaiRoom(scene, cuts, m)
  apuliaRoom(scene, cuts, m, tex)
  monumentsRoom(scene, cuts, m)
  batch(scene, Object.values(m))
  for (const [x, z, u, v] of obstacles) cuts.push([x + origin[0], z + origin[1], u, v])
}
