import { findRoom, unit } from '../../core/palace.js'
import art from './abondantArt.json' with { type: 'json' }
export const abondantZone = findRoom('615', 1),
  abondantOrigin = [808.7 * unit, 143.3 * unit],
  floor615 = 0.024,
  half615 = 4.03,
  length615 = 7.93,
  ceiling615 = 4.68
const [X, Z] = abondantOrigin,
  q = Math.PI / 2
// Anchor in the room, support, yaw, eye, relative aim height and
// offset from the anchor along the object's local normal.
const places = [
  [1.49, 0.046, 0.85, 0, 1.09, 2.65, 0.49, 0, 'north'],
  [0, 3.94, 2.94, 0, 1.61, 6.29, 0.39, 0, 'overhead'],
  [3.85, 3.72, 0, -q, 1.683, 3.67, 0.958, 0.08, 'east'],
  [3.986, 3.72, 0.02, -q, 1.72, 3.75, 0.45, 0, 'east'],
  [3.83, 3.72, 1.205, -q, 2.14, 3.53, 0.52, 0.08, 'east'],
  [3.845, 3.1, 1.205, -q, 2.23, 2.95, 0.56, 0.09, 'east'],
  [3.845, 4.34, 1.205, -q, 2.19, 4.49, 0.56, 0.09, 'east'],
  [3.888, 2.984, 1.988, -q, 1.85, 2.85, 0.58, -0.029, 'east'],
  [3.888, 4.456, 1.988, -q, 1.85, 4.63, 0.58, -0.029, 'east'],
  [3.56, 3.077, 0.02, -q, 2.1, 2.96, 0.55, 0.1, 'east'],
  [3.56, 4.363, 0.02, -q, 2.1, 4.58, 0.55, 0.1, 'east'],
  [-1.49, 0.424, 0, 0, -1.83, 2.44, 0.82, 0.26, 'north'],
  [1.49, 0.424, 0, 0, 1.81, 2.44, 0.82, 0.26, 'north'],
  [-1.49, 0.454, 0.85, 0, -1.61, 2.01, 0.39, 0, 'north'],
  [1.49, 0.454, 0.85, 0, 1.66, 2.09, 0.39, 0, 'north'],
  [0, 0.655, 0, 0, 0.12, 2.46, 0.68, -0.197, 'north'],
  [-3.495, 6.776, 0, q, -0.88, 6.621, 0.62, -0.19, 'west'],
  [-3.495, 1.453, 0, q, -1.073, 1.899, 0.62, -0.19, 'west'],
  [-3.486, 5.429, 0, q, -1.642, 5.263, 0.66, -0.213, 'west'],
  [-3.486, 2.823, 0, q, -1.743, 2.643, 0.66, -0.213, 'west'],
  [-2.668, 0.609, 0, 0.103, -2.44, 2.24, 0.64, -0.198, 'north'],
  [2.836, 0.628, 0, -0.175, 2.49, 2.35, 0.64, -0.199, 'north'],
  [0, 4.105, 0, -q, -1.747, 3.07, 0.735, 0.14, 'central'],
  [-1.035, 4.145, 0, 1.38, -0.292, 5.877, 0.59, -0.128, 'central'],
  [1.035, 4.145, 0, -1.39, 0.156, 5.96, 0.6, -0.128, 'central'],
  [0.012, 2.996, 0, -0.066, -1.541, 3.44, 0.72, -0.143, 'central'],
]
export const abondant = art.map((w, i) => {
  const [s, t, support, angle, u, v, h, front, wall] = places[i]
  const nx = Math.sin(angle),
    nz = Math.cos(angle),
    foot = support + floor615,
    y = foot + h * w.height
  const dx = u - s - nx * front,
    dz = v - t - nz * front
  return {
    ...w,
    abondant: true,
    zone: abondantZone,
    s,
    t,
    foot,
    x: X + s,
    z: Z + t,
    y,
    nx,
    nz,
    angle,
    wall,
    fw: w.width ?? w.diameter ?? 0.8,
    fh: w.height,
    ...(i === 1 && { ceiling: true }),
    view: [X + u, Z + v, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
})
// The east wall continues to a second, open door. The west passage is
// inside the central door. Leave both ends of the cross-gallery route clear.
export const abondantCuts = [
  [-3.999, 1.726, 0.047, 1.726],
  [-3.999, 6.49, 0.047, 1.44],
  [4.04, 2.889, 0.076, 2.889],
  [4.04, 7.553, 0.076, 0.377],
  [3.815, 3.72, 0.201, 1.1],
  [3.56, 3.077, 0.155, 0.253],
  [3.56, 4.363, 0.17, 0.254],
  [0, 0.083, 4, 0.083],
  [-1.49, 0.424, 0.6, 0.355],
  [1.49, 0.424, 0.6, 0.355],
  [0, 4.105, 0.27, 0.485],
  ...abondant
    .slice(15, 22)
    .concat(abondant.slice(23))
    .map((w) => [
      w.s,
      w.t,
      (Math.abs(w.nx) * w.depth + Math.abs(w.nz) * w.width) * 0.481,
      (Math.abs(w.nz) * w.depth + Math.abs(w.nx) * w.width) * 0.481,
    ]),
]
export function abondantSight(p) {
  return (!p.zone || p.zone === abondantZone) && Math.abs(p.x - X) < 4.04 && p.z > Z && p.z < Z + length615
}
const pd = 'Tangopaso · Wikimedia Commons · Public domain',
  credit = '© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander'
const panel = art[0].source
const plate = (no) => panel.replace('0001113432_OG', '00011134' + no + '_OG')
export const abondantPhotos = [
  [
    'window615',
    ['三扇窗与烛台 · 2020', 'Windows and girandoles · 2020'],
    credit,
    panel,
    [
      [2351, 64, 44],
      [2362, 35.33, 74],
      [2363, 64.93, 74],
      [2364, 35.33, 65.81],
      [2365, 64.93, 65.81],
      [2366, 50, 75.49],
    ],
  ],
  [
    'fire615',
    ['壁炉与座钟 · 2020', 'Chimneypiece and clock · 2020'],
    credit,
    plate(30),
    [
      [2353, 50, 67.4],
      [2354, 50, 76.2],
      [2355, 49.86, 62.4],
      [2356, 43.2, 62],
      [2357, 56.4, 62],
      [2358, 42, 51.6],
      [2359, 57.47, 51.6],
      [2360, 42.93, 82.4],
      [2361, 56.8, 82.4],
    ],
  ],
  [
    'mirror615',
    ['两面镜前的座椅 · 2020', 'Seating beneath the mirrors · 2020'],
    credit,
    plate(31),
    [
      [2367, 16.8, 80.6],
      [2368, 83.2, 80.6],
      [2369, 34, 80.4],
      [2370, 65.73, 80.4],
    ],
  ],
  [
    abondantZone.id,
    ['客厅与写字桌 · 2014', 'Salon and writing desk · 2014'],
    abondantZone.credit,
    abondantZone.img,
    [
      [2352, 29, 11.7],
      [2368, 18, 57],
      [2371, 30, 58.3],
      [2372, 75.8, 60.5],
      [2373, 38.5, 79],
      [2374, 22, 82],
      [2375, 58, 82],
      [2376, 45, 69],
    ],
  ],
  [
    'east615',
    ['壁炉一侧 · 2018', 'Facing the fireplace · 2018'],
    pd,
    'https://commons.wikimedia.org/?curid=67185077',
    [
      [2353, 76, 39],
      [2354, 75, 47.5],
      [2355, 74.1, 31.9],
    ],
  ],
  [
    'south615',
    ['壁炉与屏风 · 2018', 'Fireplace and screen · 2018'],
    pd,
    'https://commons.wikimedia.org/?curid=67185139',
    [
      [2355, 37.4, 35],
      [2353, 37.5, 40.2],
      [2354, 38, 49],
    ],
  ],
]
