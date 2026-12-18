import { unit, findRoom } from '../../core/palace.js'
import data from './ramessideArt.json' with { type: 'json' }
export const ramZone = findRoom(641, 1)
export const ramOrigin = [897.7 * unit, 337.9 * unit]
const [X, Z] = ramOrigin
const q = Math.PI / 2
// INV 4554. Each panel has a distinct opening and viewing angle.
// Local x east and z south. Plate numbers below are zero-based.
export const friezes = [
  [0, 0.183, 4.231, 7.224, q, 1.27, 0.925, 5],
  [0, 0.183, 4.231, 1.144, q, 1.27, 0.925, 3],
  [0, 3.99, 4.267, 0.181, 0, 3.32, 0.896, 1],
  [0, 1.694, 4.228, 8.78, 2 * q, 2.51, 0.91, 0],
  [0, 4.838, 4.228, 8.78, 2 * q, 3.52, 0.91, 4],
  [0, 8.538, 4.28, 4.09, -q, 2.48, 0.894, 2],
]
export const ramCuts = [
  [6.684, 2.413, 0.436, 0.43],
  [0.4, 7.22, 0.411, 0.715],
  [0.4, 1.14, 0.406, 0.688],
  [3.99, 0.45, 2.144, 0.451],
  [0.41, 2.333, 0.35, 0.293],
  [0.43, 6.29, 0.35, 0.231],
  ...[2.33, 3.42, 6.14, 8.34].map((z) => [0.164, z, 0.156, 0.205]),
  [3.96, 8.878, 3.01, 0.227],
]
// centre, display normal, chosen eye, case
const poses = [
  [6.684, 1.475, 2.413, 1.19, 7.95, 3.54],
  [4.11, 6.574, 4.45, 0, 4.11, 4.43],
  [0.183, 4.231, 7.224, q, 5.65, 6.76],
  [0.307, 1.999, 7.307, q, 1.684, 7.45, 8],
  [0.31, 1.786, 6.996, q, 1.617, 6.917, 8],
  [0.522, 1.478, 7.37, q, 1.714, 7.401, 8],
  [0.502, 1.494, 6.978, q, 1.692, 6.989, 8],
  [0.55, 0.501, 1.573, q, 1.74, 1.57, 5],
  [0.423, 0.505, 1.29, q, 1.678, 1.27, 5],
  [0.423, 0.501, 1.004, q, 1.411, 1.01, 5],
  [0.55, 0.5, 0.719, q, 1.435, 0.786, 5],
  [2.424, 1.61, 0.51, 0, 2.49, 1.989, 4],
  [3.141, 1.586, 0.573, 0, 3.122, 1.996, 4],
  [2.557, 0.674, 0.541, 0, 2.427, 1.98, 4],
  [5.587, 0.694, 0.36, 0, 5.567, 1.96, 4],
  [4.351, 2.136, 0.247, 0, 4.187, 1.98, 4],
  [5.358, 1.598, 0.255, 0, 5.52, 1.97, 4],
]
export const ramesside = data.map((w, k) => {
  const [s, y, t, angle, a, b, cab] = poses[k]
  const fw = k === 2 ? 1.27 : w.width || w.diameter,
    fh = k === 2 ? 0.925 : w.id === 1890 ? 0.259 : w.height
  return {
    ...w,
    ramesside: true,
    zone: ramZone,
    ramCase: cab,
    ceiling: k === 1,
    x: s + X,
    z: t + Z,
    s,
    t,
    y,
    angle,
    fw,
    fh,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: 'ramesside-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function ramSight(p, w) {
  if (p.zone && p.zone !== ramZone) return false
  const x = p.x - X,
    z = p.z - Z
  if (w.ramCase === 4) return z > 0.89 && x > 1.32
  if (w.ramCase) return x > 0.79 && Math.abs(z - w.t) < 2
  return true
}
export const ramPhotos = [
  [
    'ramses641',
    ['拱门与王室陈列 · 2019 年', 'The arch and royal collections · 2019'],
    ramZone.credit,
    'https://collections.louvre.fr/media/room_image/_MG_6553.jpg',
    [
      [1885, 89.6, 55.7],
      [1887, 11.6, 17.6],
      ['cl010009693', 25.2, 50.1],
      [1888, 9.3, 49.1],
      [1889, 11.99, 51.74],
      [1890, 8.84, 56.03],
      [1891, 12.42, 55.59],
      [1896, 76.96, 54.04],
      [1897, 84.27, 54.7],
      [1898, 76.04, 66.09],
    ],
  ],
  [
    'gros641',
    ['格罗的天顶画 · 2022 年', 'The ceiling by Gros · 2022'],
    '© 2022 Onceinawhile · CC BY-SA 4.0 · Wikimedia Commons',
    'https://commons.wikimedia.org/wiki/File:Room_641_of_the_Louvre_(242).jpg',
    [
      [1886, 44.8, 15.41],
      [1887, 65.95, 43],
      [1885, 63, 60.2],
      ['cl010009693', 13.87, 59],
      [1899, 95.7, 69.9],
      [1900, 82.8, 53.5],
      [1901, 92.7, 58.8],
    ],
  ],
  [
    'lotus641',
    ['蓝釉瓶 · 2019 年', 'Blue faience vessels · 2019'],
    'Tangopaso · 2019 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/wiki/File:Vases_au_nom_de_Ramses_II_(Louvre,_E_11094).jpg',
    [
      [1892, 14.1, 42.3],
      [1893, 39.1, 40.8],
      [1894, 61.9, 40],
      [1895, 86, 42.7],
    ],
  ],
]
