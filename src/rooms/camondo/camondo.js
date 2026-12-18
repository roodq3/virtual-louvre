import { findRoom, unit } from '../../core/palace.js'
import art from './camondoArt.json' with { type: 'json' }

// 1_67. Metres east and south from the inner corner. See research/607*.
export const camondoZone = findRoom('607', 1),
  camondoOrigin = [746.2 * unit, 145.4 * unit]
const [X, Z] = camondoOrigin,
  pi = Math.PI
export const hearthAxis = 7.6,
  top = 0.026
// Centre, visitor, focus height.
const stations = [
  [5.09, 2.84, 5.25, 2.23, 4.54],
  [5.09, 2.84, 9.95, 2.23, 10.68],
  [3.27, 2.84, 13.677, 3.16, 10.49],
  [1.03, 2.84, 13.677, 1.07, 10.49],
  [4.99, 0.545, 7.6, 3.58, 7.32, 0.993],
  [5.075, 2.94, 7.6, 3.49, 8.06, 2.85],
  [5.115, 0.416, 7.6, 3.72, 7.6, 0.42],
  [4.977, 1.32, 7.6, 3.72, 7.59, 1.34],
  [4.977, 1.3225, 7.135, 3.77, 6.85, 1.32],
  [4.977, 1.3225, 8.065, 3.77, 8.35, 1.32],
  [4.98, 2.36, 6.586, 3.57, 6.29, 2.36],
  [4.98, 2.36, 8.614, 3.57, 8.91, 2.36],
  [4.69, 0.175, 7.186, 3.58, 7.02, 0.158],
  [4.69, 0.175, 8.014, 3.58, 8.18, 0.158],
  [2.54, 3.62, 7.6, 0.74, 6.22, 3.59],
  [2.54, 0.515, 7.6, 0.65, 6.63, 0.89],
  [2.54, 1.425, 7.6, 0.94, 7.72, 1.425],
  [2.15, 0.405, 13.437, 2.05, 11.69, 0.704],
  [2.15, 2.47, 13.58, 2.14, 11.88],
  ...[4.8, 5.7, 9.5, 10.4].map((t) => [4.665, 0.495, t, 3.05, t, 0.587]),
  [3.27, 0.595, 13.187, 3.14, 11.39, 0.645],
  [1.03, 0.53, 13.187, 1.16, 11.39, 0.626],
]
// Set members remain linked, since a photograph of a pair does not
// distinguish the inventory suffix on each object.
const sets = [
  [2065, 2066],
  [2067, 2068],
  [2069, 2070],
  [2076, 2077, 2078, 2079],
  [2080, 2081],
]
export const camondo = art.map((w) => {
  const [s, y, t, a, b, focus = y] = stations[w.id - 2057]
  const south = t > 13,
    angle = south ? pi : -pi / 2
  return {
    ...w,
    camondo: true,
    cohort: sets.find((ids) => ids.includes(w.id)),
    zone: camondoZone,
    wall: south ? 'console' : s === 2.54 ? 'centre' : 'hearth',
    s,
    t,
    x: X + s,
    z: Z + t,
    y: y + top,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.fw ?? w.width ?? w.diameter ?? 0.87,
    fh: w.fh ?? w.height ?? 0.75,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(focus + top - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const camondoCuts = [
  [2.54, 7.6, 0.51, 1.028],
  [4.89, 7.6, 0.318, 0.831],
  [2.15, 13.437, 0.575, 0.27],
  [5.065, 13.566, 1.116, 0.128],
  ...camondo
    .filter((w) => w.id >= 2076)
    .map((w) => [
      w.s,
      w.t,
      ...(w.wall === 'console' ? [w.width / 2, w.depth / 2] : [w.depth / 2, w.width / 2]),
    ]),
]
export function camondoSight(p, w) {
  if (p.zone && p.zone !== camondoZone) return false
  return w.wall === 'centre' || (w.wall === 'hearth' ? p.x < w.x + 0.07 : p.z < w.z + 0.07)
}
const commons = 'https://commons.wikimedia.org/?curid=',
  cc = 'Shonagon · CC0 · Wikimedia Commons'
export const camondoPhotos = [
  [
    'camondo607',
    ['卡蒙多厅 · 2021', 'Isaac de Camondo · 2021'],
    camondoZone.credit,
    'https://collections.louvre.fr/media/room_image/_ES_3790-ret%20rouge.jpg',
    [
      [2058, 381, 226],
      [2059, 764, 233],
      [2060, 967, 227],
      [2061, 142, 329],
      [2062, 202, 108],
      [2063, 204, 346],
      [2064, 218, 260],
      [2065, 173, 254],
      [2066, 257, 254],
      [2067, 114, 178],
      [2068, 295, 188],
      [2069, 181, 382],
      [2070, 259, 373],
      [2071, 497, 39],
      [2072, 482, 428],
      [2073, 497, 251],
      [2074, 850, 315],
      [2075, 857, 154],
      [2080, 744, 340],
      [2081, 961, 342],
    ].map(([id, x, y]) => [id, x / 10.5, y / 5.31]),
  ],
  [
    'hearth607',
    ['壁炉与镜饰 · 2019', 'Chimneypiece and looking glass · 2019'],
    'Tangopaso · 公有领域 / Public domain · Wikimedia Commons',
    commons + '77271054',
    [
      [2057, 16.9, 33],
      [2058, 70, 34],
      [2062, 45, 25],
      [2071, 57, 12],
      [2072, 54, 72],
      [2073, 53, 58],
      [2076, 9, 70],
      [2077, 23, 70],
      [2078, 66, 64],
      [2079, 76, 64],
    ],
  ],
  ['table607', ['雕花长桌 · 2023', 'Carved table · 2023'], cc, commons + '141567451', [[2072, 50, 55]]],
  ['clock607', ['挂钟 · 2023', 'Wall clock · 2023'], cc, commons + '141567445', [[2075, 50, 49]]],
]
