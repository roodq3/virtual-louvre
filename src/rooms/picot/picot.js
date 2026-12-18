import { unit, findRoom } from '../../core/palace.js'
import data from './picotArt.json' with { type: 'json' }
export const picotZone = findRoom(644, 1)
export const picotOrigin = [847.5 * unit, 337.9 * unit]
const [X, Z] = picotOrigin,
  q = Math.PI / 2
// The eight panels belong to one ensemble. Plate, x, z, angle, opening width.
export const grisaille = [
  [0, 7.909, 1.731, -q, 0.947],
  [1, 7.909, 7.54, -q, 0.949],
  [2, 6.626, 8.806, 2 * q, 2.49],
  [3, 4.03, 8.806, 2 * q, 2.277],
  [4, 1.44, 8.806, 2 * q, 2.49],
  [5, 0.151, 7.54, q, 0.948],
  [6, 0.151, 1.731, q, 0.95],
  [7, 4.03, 0.157, 0, 2.483],
]
// The geometry follows the room photographs. Cabinet numbers in notices
// can change over time and are not a key for joining objects to furniture.
export const islands = [
  [1, 6.415, 6.232, 0.934, 2.445, 1.033, 2.133],
  [8, 3.251, 6.232, 0.938, 2.445, 1.033, 2.133],
  [2, 6.827, 2.88, 0.593, 0.573, 1.112, 2.12],
]
export const picotCuts = [
  ...islands.map(([, x, z, w, d]) => [x, z, w / 2, d / 2]),
  ...[0.453, 7.607].flatMap((x) => [
    x > 4 ? [7.763, 7.54, 0.288, 0.709] : [x, 7.54, 0.446, 0.709],
    [x, 1.731, 0.446, 0.68],
  ]),
  ...[0.186, 7.874].flatMap((x) => [3.234, 6.647].map((z) => [x, z, 0.186, 0.416])),
  ...[0.09, -0.115].flatMap((x) => [4.0, 5.88].map((z) => [x, z, 0.109, 0.135])),
  ...[2.347, 5.713].map((x) => [x, 0.466, 0.68, 0.436]),
  ...[0.89, 7.17].map((x) => [x, 0.262, 0.71, 0.28]),
  [4.03, 0.38, 1.012, 0.375],
  [4.03, 8.561, 3.149, 0.385],
]
// Local x,z, support height, yaw, viewing point and case. The last two
// optional values complete missing model axes outside catalogue metadata.
const positions = [
  [4.03, 4.48, 6.574, 0, 4.03, 4.21],
  [4.03, 8.806, 4.179, 2 * q, 4.107, 5.041],
  [6.57, 6.934, 1.107, q, 7.194, 6.877, 1, 0, 0.009],
  [6.56, 6.262, 1.033, q, 7.223, 6.157, 1],
  [6.594, 5.555, 1.059, q, 7.517, 5.617, 1],
  [6.66, 5.256, 1.111, q, 7.446, 5.294, 1, 0.044, 0.048],
  [6.232, 5.377, 1.033, -q, 5.006, 5.465, 1],
  [6.709, 2.722, 1.195, -q, 5.761, 2.691, 2, 0.105, 0.114],
  [6.953, 2.86, 1.112, -q, 5.603, 2.86, 2],
  [6.694, 2.993, 1.166, -q, 5.74, 3.013, 2, 0.144, 0.161],
  [0.522, 7.54, 1.365, q, 1.967, 7.478, 7, 0, 0.306],
  [3.153, 6.214, 1.118, -q, 2.004, 6.202, 8, 0.123, 0.131],
  [3.131, 6.705, 1.041, -q, 1.971, 6.685, 7, 0.246, 0.199],
  [3.151, 7.163, 1.033, -q, 1.939, 7.033, 7],
]
export const picot = data.map((w, k) => {
  const [s, t, base, angle, a, b, cab, fw, fd] = positions[k]
  const fh = w.id === 1973 ? 0.53 : w.height || w.length,
    y = base + (cab ? fh / 2 : 0)
  return {
    ...w,
    ramesside: true,
    picot: true,
    zone: picotZone,
    ramCase: cab,
    ceiling: !k,
    x: X + s,
    z: Z + t,
    s,
    t,
    y,
    angle,
    fw: w.width || fw,
    fh,
    fd: w.depth || w.thickness || fd,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: 'picot-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function picotSight(p, w) {
  if (p.zone && p.zone !== picotZone) return false
  if (!w.ramCase) return true
  return Math.hypot(p.x - w.x, p.z - w.z) <= 2.55 && (w.id !== 1970 || p.x > w.x + 0.18)
}
const commons = (id) => 'https://commons.wikimedia.org/?curid=' + id
export const picotPhotos = [
  [
    'picot644',
    ['西拱门与东侧长柜 · 2015 年', 'West arch and eastern display · 2015'],
    picotZone.credit,
    'https://collections.louvre.fr/media/room_image/CD150256.jpg',
    [
      [1961, 27.23, 19],
      [1961, 72.73, 18.67],
      [1962, 23.36, 58.31],
      [1963, 32.41, 54.97],
      [1964, 41.77, 58.04],
      [1965, 44.95, 56.4],
      [1970, 26.73, 35.76],
    ],
  ],
  [
    'east644',
    ['向东望去的两座长柜 · 2018 年', 'Two display tables looking east · 2018'],
    'Tangopaso · 2018 · Public domain · Wikimedia Commons',
    commons(66237278),
    [
      [1960, 51, 15],
      [1961, 69.27, 51.67],
      [1967, 17.61, 71.34],
      [1968, 20.45, 69.85],
      [1969, 21.31, 70.85],
      [1966, 47.77, 71.88],
      [1963, 57.95, 72.05],
      [1971, 57.95, 75.39],
      [1972, 66.62, 75.04],
      [1973, 78.17, 73.47],
    ],
  ],
  [
    'disc644',
    ['翼形日轮与垂花', 'Winged disc and floral swags'],
    'Gary Todd · 2016 · CC0 · Wikimedia Commons',
    commons(101240693),
    [[1960, 54, 36]],
  ],
  [
    'mantel644',
    ['北墙壁炉与卷草镶嵌', 'North fireplace and mosaic scrollwork'],
    'Neoclassicism Enthusiast · 2021 · CC BY-SA 4.0 · Wikimedia Commons',
    commons(122448613),
    [],
  ],
]
