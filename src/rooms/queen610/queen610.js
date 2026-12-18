import { findRoom, unit } from '../../core/palace.js'
import art from './queen610Art.json' with { type: 'json' }

export const queen610Zone = findRoom('610', 1),
  queen610Origin = [775.5 * unit, 145.5 * unit],
  floor610 = 0.026
export const axis = 3.12,
  rear = 6.29,
  plinth = 0.165,
  glass = 1.48,
  returnEdge = 1.58,
  sideWall = 2.5,
  end = 3.2,
  sideCentre = 2.275
const pi = Math.PI,
  q = pi / 2
// Measured from the centre of the backboard in metres. u is positive to
// camera right, d towards the visitor. Elevations refer to the feet.
// The last two coordinates put the observer in the open part of the bay.
const centre = plinth + 0.877,
  east = plinth + 0.843
const placements = [
  [0, 0.42, plinth, 0, 0, 2.8],
  [0, 0.42, centre, 0, 0, 2.38],
  [-0.47, 0.43, centre, 0, -0.47, 2.1],
  [0.47, 0.43, centre, 0, 0.47, 2.1],
  [-1.34, 0.295, 1.173, 0, -1.12, 2.21],
  [1.34, 0.295, 1.173, 0, 1.12, 2.21],
  [1.04, 0.126, 2.065, 0, 0.99, 2.45],
  [-1.04, 0.126, 2.065, 0, -0.99, 2.45],
  [-0.45, 0.118, 1.827, 0, -0.45, 2.12],
  [-0.16, 0.118, 2.056, 0, -0.16, 2.12],
  [0.16, 0.118, 2.056, 0, 0.16, 2.12],
  [0.45, 0.118, 1.827, 0, 0.45, 2.12],
  [0.965, 1.09, plinth, 0, 0.965, 2.48],
  [1.382, 0.88, plinth, -0.175, 1.2, 2.48],
  [-2.095, 0.46, plinth, 0.68, -0.91, 2.28],
  [-2.366, 1.264, plinth, q, -0.92, 2.48],
  [2.124, sideCentre, plinth, -q, 0.23, sideCentre],
  [2.385, sideCentre, 1.906, -q, 0.32, sideCentre],
  [2.37, 1.589, 1.682, -q, 0.51, 1.96],
  [2.37, 2.956, 1.682, -q, 0.51, 2.956],
  [2.363, 1.885, 1.437, -q, 0.64, 1.967],
  [2.356, 2.665, 1.437, -q, 0.64, 2.665],
  [2.263, 1.838, east, -q, 0.55, 1.96],
  [2.265, 2.774, east, -q, 0.55, 2.774],
  [2.135, sideCentre, east, -q, 0.41, sideCentre],
  [1.983, 1.95, east, -q, 0.65, 1.95],
  [1.983, 2.6, east, -q, 0.65, 2.6],
  [1.739, 2.965, plinth, -q, 0.55, 2.965],
]
const [X, Z] = queen610Origin
export const queen610 = art.map((w) => {
  const [u, d, foot, rot, eyeU, eyeD] = placements[w.id - 2244]
  const angle = pi + rot,
    s = axis - u,
    t = rear - d,
    x = X + s,
    z = Z + t,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const anchor =
    {
      2244: 0.615,
      2256: 0.91,
      2257: 0.91,
      2259: 0.73,
      2260: 0.615,
      2268: 0.17,
      2269: 0.67,
      2270: 0.67,
    }[w.id] ?? 0.5
  const y = floor610 + foot + anchor * w.height
  const vx = X + axis - eyeU,
    vz = Z + rear - eyeD
  return {
    ...w,
    queen610: true,
    zone: queen610Zone,
    s,
    t,
    x,
    y,
    z,
    angle,
    nx,
    nz,
    foot,
    fw: w.width,
    fh: w.height,
    wall: w.id >= 2260 ? 'right' : w.id >= 2258 ? 'left' : 'middle',
    view: [vx, vz, Math.atan2(vx - x, vz - z), Math.atan2(y - 1.65, Math.hypot(vx - x, vz - z))],
  }
})
export const queen610Cuts = [
  [axis, rear - glass / 2, sideWall + 0.063, glass / 2 + 0.035],
  ...[-1, 1].map((dir) => [
    axis + (dir * (sideWall + returnEdge)) / 2,
    rear - (end + glass) / 2,
    (sideWall - returnEdge) / 2 + 0.063,
    (end - glass) / 2 + 0.03,
  ]),
]
export function queen610Sight(p, w) {
  if (p.zone && p.zone !== queen610Zone) return false
  const dx = p.x - w.x,
    dz = p.z - w.z
  if (dx * w.nx + dz * w.nz <= 0) return false
  // The two short opaque ends of the vitrine hide its contents from the corridor.
  const d = rear - (p.z - Z)
  if (d <= end) return true
  const crossing = w.s + ((p.x - X - w.s) * (end - rear + w.t)) / (d - rear + w.t)
  return Math.abs(crossing - axis) < returnEdge
}
const pd = 'Tangopaso · Public domain · Wikimedia Commons'
const src = (id) => 'https://commons.wikimedia.org/?curid=' + id
const pins = (w, h, list) =>
  list.map(([i, x, y]) => [i, +((100 * x) / w).toFixed(2), +((100 * y) / h).toFixed(2)])
export const queen610Photos = [
  [
    queen610Zone.id,
    ['正面 · 2014', 'Front view · 2014'],
    queen610Zone.credit,
    queen610Zone.img,
    pins(950, 500, [
      [2244, 475, 376],
      [2245, 475, 274],
      [2246, 420, 302],
      [2247, 530, 302],
      [2248, 294, 259],
      [2249, 641, 259],
      [2250, 596, 155],
      [2251, 355, 155],
      [2252, 423, 208],
      [2253, 456, 181],
      [2254, 495, 181],
      [2255, 526, 208],
      [2256, 640, 379],
      [2257, 326, 367],
      [2258, 127, 368],
      [2259, 52, 332],
      [2266, 326, 331],
    ]),
  ],
  [
    'angle610',
    ['漆柜与瓷器 · 2018', 'Lacquer and porcelain · 2018'],
    pd,
    src(67161644),
    pins(960, 720, [
      [2244, 259, 477],
      [2245, 237, 336],
      [2246, 184, 374],
      [2247, 332, 377],
      [2249, 411, 327],
      [2250, 396, 202],
      [2251, 78, 137],
      [2252, 173, 254],
      [2253, 223, 224],
      [2254, 274, 222],
      [2255, 313, 261],
      [2256, 442, 445],
      [2257, 494, 432],
      [2260, 787, 475],
      [2261, 818, 178],
      [2262, 703, 255],
      [2263, 934, 249],
      [2264, 747, 328],
      [2265, 873, 334],
      [2266, 731, 382],
      [2267, 876, 393],
      [2268, 798, 406],
      [2269, 710, 403],
      [2270, 843, 410],
      [2271, 875, 568],
    ]),
  ],
  [
    'writing610',
    ['斜面写字柜 · 2018', 'Slant-top secretary · 2018'],
    pd,
    src(68365711),
    [
      [2260, 89, 73],
      [2269, 98, 38],
    ],
  ],
  [
    'flower610',
    ['花枝座钟 · 2025', 'Flower clock · 2025'],
    pd,
    src(162994056),
    [
      [2245, 50, 46],
      [2247, 95, 76],
    ],
  ],
]
