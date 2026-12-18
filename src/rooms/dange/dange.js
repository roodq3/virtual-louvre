import { findRoom, unit } from '../../core/palace.js'
import art from './dangeArt.json' with { type: 'json' }

// 1_73. The disconnected strips of corridor in the zone are outside
// the interior. Keep the south threshold at the walk mask's x=757.9.
export const dangeZone = findRoom('608', 1),
  dangeOrigin = [755.1 * unit, 153.1 * unit]
const [X, Z] = dangeOrigin,
  q = Math.PI / 2
export const floor608 = 0.024,
  edges608 = [4.02, 0.67, 5.05]
const corner = (side, u, y, v, a, b, focus = y) => {
  const yaw = side === 'commode' ? -1.5 * q : -0.5 * q
  return [
    side,
    4.02 + u * Math.cos(yaw) + v * Math.sin(yaw),
    y,
    (side === 'commode' ? 5.05 : 0.67) - u * Math.sin(yaw) + v * Math.cos(yaw),
    yaw,
    a,
    b,
    focus,
  ]
}
const stations = [
  ['desk', 4.574, 2.58, 2.86, -q, 3.08, 3.77, 2.78],
  ['door', 1.82, 2.06, 0.114, 0, 1.67, 2.32, 2.43],
  corner('hearth', 0, 2.44, 0.068, 2.17, 1.47),
  corner('commode', 0, 2.42, 0.068, 2.42, 4.17),
  ['centre', 2.34, 3.09, 2.86, 0, 1.28, 4.29, 3.12],
  corner('commode', 0, 0.4525, 0.344, 2.62, 3.79, 0.56),
  ['centre', 2.38, 0.4475, 2.54, -0.665, 0.88, 2.09, 0.47],
  ['desk', 4.302, 0.4075, 2.86, -q, 3.29, 3.11, 0.568],
  ...[-0.222, 0.222].map((s) => ['desk', 4.431, 0.9175, 2.86 + s, -q, 3.44, 2.86 + s]),
  ...[-0.68, 0.68].map((s) => corner('hearth', s, 1.1325, 0.236, s < 0 ? 2.18 : 3.54, s < 0 ? 1.277 : 2.167)),
  ...[-0.405, 0.405].map((s) =>
    corner('hearth', s, 1.1775, 0.265, s < 0 ? 2.29 : 3.54, s < 0 ? 1.286 : 2.181, 1.19),
  ),
  ...['hearth', 'commode'].flatMap((k) =>
    [-0.692, 0.692].map((s) =>
      corner(
        k,
        s,
        2.289,
        0.176,
        k === 'hearth' ? (s < 0 ? 2.12 : 3.49) : 2.51 - 0.62 * s,
        (k === 'hearth' ? 1.44 : 4.19) + s * 0.72,
        2.286,
      ),
    ),
  ),
  ...[-0.371, 0.371].map((s) => corner('commode', s, 1.135, 0.335, 2.92 - s * 0.63, 4.02 + s * 0.63, 1.13)),
]
const sets = [
  [2090, 2091],
  [2092, 2093],
  [2094, 2095],
  [2096, 2097, 2098, 2099],
  [2100, 2101],
]
export const dange = art.map((w) => {
  const [wall, s, y, t, angle, a, b, focus = y] = stations[w.id - 2082]
  return {
    ...w,
    dange: true,
    zone: dangeZone,
    wall,
    s,
    t,
    x: X + s,
    y: y + floor608,
    z: Z + t,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width ?? w.diameter ?? 1.4,
    fh: w.height ?? 2.5,
    cohort: sets.find((ids) => ids.includes(w.id)),
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(focus + floor608 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const dangeCuts = [
  [4.328, 2.86, 0.254, 0.441],
  [0.188, 2.86, 0.135, 2.731],
  ...[0.39, 0.77, 1.15, 1.53].flatMap((s, i) => [
    [3.07 + 0.38 * i, s, 0.228, 0.219],
    [2.94 + 0.38 * i, 5.72 - s, 0.293, 0.247],
  ]),
  ...[-0.61, -0.27, 0.07, 0.41, 0.64].map((d) => [2.38 - 0.617 * d, 2.54 + 0.787 * d, 0.303, 0.301]),
]
export function dangeSight(p, w) {
  if (p.zone && p.zone !== dangeZone) return false
  return w.wall === 'centre' || (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > -0.02
}
const link = 'https://commons.wikimedia.org/?curid=',
  pd = 'Tangopaso · 公有领域 / Public domain · Wikimedia Commons'
export const dangePhotos = [
  [
    'dange608',
    ['蓝色木饰 · 2014', 'Blue panelling · 2014'],
    dangeZone.credit,
    'https://collections.louvre.fr/media/room_image/OO140267.jpg',
    [
      [2083, 30.5, 26],
      [2082, 84, 41],
      [2086, 49, 27],
      [2084, 64, 32],
      [2096, 55, 51.5],
      [2097, 71.4, 50],
    ],
  ],
  [
    'duchesse608',
    ['壁炉与躺椅 · 2017', 'Fireplace and reclining seat · 2017'],
    pd,
    link + '60221961',
    [
      [2088, 37, 65],
      [2089, 86, 53],
      [2090, 89, 45],
      [2091, 97, 46],
      [2092, 35, 34],
      [2093, 61, 34],
      [2094, 42, 35],
      [2095, 55, 35],
      [2084, 51, 20],
    ],
  ],
  [
    'commode608',
    ['漆柜与壁镜 · 2019', 'Lacquer commode and mirror · 2019'],
    pd,
    link + '77270791',
    [
      [2087, 37.8, 44.4],
      [2085, 34, 17],
      [2100, 30, 33],
      [2101, 38, 34],
      [2088, 46, 58],
      [2089, 9, 50],
      [2098, 23, 16],
      [2099, 44, 15],
    ],
  ],
  [
    'mirror608',
    ['门楣与水晶吊灯 · 2019', 'Overdoor and chandelier · 2019'],
    'Sandra Soster · CC BY-SA 4.0 · Wikimedia Commons',
    link + '122599633',
    [
      [2086, 41.6, 28.1],
      [2083, 10, 21.4],
      [2088, 49.8, 71.6],
    ],
  ],
]
