import { unit, findRoom } from '../../core/palace.js'
import data from './etruriaArt.json' with { type: 'json' }
// 1_117. The origin is on the long north wall, south of the short
// passage to Henri II. X is east, Z south. See research/geometry660.py.
export const etruriaZone = findRoom(660, 1)
export const etruriaOrigin = [720.5 * unit, 342.1 * unit]
export const W = 13.26,
  D = 18.72,
  C = W / 2,
  P = 1.625
const [X, Z] = etruriaOrigin,
  q = Math.PI / 2
// Number, X, Z, facing, frontage, depth, base top, glass top.
// A zero denotes a photographed but unnumbered bay.
export const cases = [
  [3, 7.43, 5.26, 2 * q, 0.979, 0.814, 0.918, 2.061],
  [2, 9.398, 6.53, 2 * q, 2.596, 1.001, 0.709, 2.282],
  [4, 2.963, 6.795, 2 * q, 2.401, 1.271, 0.547, 2.229],
  [15, 0.688, 10.554, q, 3.015, 0.793, 0.665, 2.414],
  [0, 0.553, 8.456, q, 0.876, 0.713, 0.975, 2.398],
  [0, 5.167, 9.297, -q, 0.825, 0.754, 1.113, 2.028],
  [0, 7.289, 10.754, 2 * q, 0.681, 0.672, 0.957, 2.128],
  [0, 1.798, 13.518, 2 * q, 0.878, 0.771, 0.993, 2.037],
  [0, 3.011, 14.72, 2 * q, 2.11, 0.756, 0.628, 2.015],
  [0, 6.721, 15.989, 2 * q, 1.677, 0.73, 0.57, 2.103],
  [0, 10.645, 13.775, -q, 2.56, 0.858, 0.59, 2.166],
]
export const board = [5.418, 5.312, 1.814, 2.067]
export const table = [6.624, 12.751, 4.028, 1.277]
export const windows = [2.054, C, 11.206]
export const etruriaCuts = [
  ...cases.map(([, x, z, a, w, d]) => [x, z, ...(Math.abs(a) === q ? [d / 2, w / 2] : [w / 2, d / 2])]),
  [board[0], board[1], board[2] / 2, 0.148],
  [table[0], table[1], table[2] / 2, table[3] / 2],
  ...windows.map((x) => [x, D - 0.305, 1.203, 0.32]),
  ...[0, W].flatMap((x) => [-1, 1].map((k) => [x, P + 1.37 * k, 0.272, 0.373])),
  ...[0.37, 3.271].map((x) => [x, 0, 0.371, 0.377]),
  [C, 0.132, 2.548, 0.155],
  [0.161, 15.853, 0.19, 1.326],
  [W - 0.169, 15.853, 0.19, 1.326],
]
// ARKs in order. Coordinates give the centre of the canvas, or the foot
// of the object. The 3-dimensional viewer uses the same local frame.
const points = [
  [0, 0.181, 7.487, 9.117, q, 6.225, 7.986],
  [0, W - 0.181, 7.52, 9.117, -q, 7.476, 8.85],
  [0, C, 7.499, 0.181, 0, 6.638, 4.145],
  [0, C, 3.765, 0.181, 0, 6.63, 4.188],
  [3, 7.409, 0.918, 5.266, 2 * q, 7.256, 3.721],
  [2, 9.494, 1.135, 6.477, 2 * q, 9.429, 5.154],
  [2, 9.8, 0.709, 6.344, 2 * q, 9.784, 5.168],
  [2, 9.49, 0.709, 6.317, 2 * q, 9.378, 5.181],
  [15, 0.813, 1.021, 10.112, q, 2.082, 10.077],
  [15, 0.807, 1.614, 10.984, q, 2.103, 10.994],
  [15, 0.81, 1.791, 10.529, q, 2.121, 10.595],
  [15, 0.844, 1.626, 10.047, q, 2.147, 10.077],
]
export const etruria = data.map((w, i) => {
  const [ramCase, s, h, t, angle, a, b] = points[i]
  const y = h + (ramCase ? w.height / 2 : 0)
  return {
    ...w,
    zone: etruriaZone,
    etruria: true,
    ramesside: true,
    ramCase,
    s,
    t,
    x: X + s,
    y,
    z: Z + t,
    wall: 'etruria-' + w.id,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.id === 2017 ? 7.315 : w.width || w.diameter,
    fh: w.id === 2017 ? 3.46 : w.height,
    fd: w.depth || w.diameter || 0.037,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function etruriaSight(p, w) {
  if (p.zone && p.zone !== etruriaZone) return false
  if (w.ref || w.ramCase) return Math.hypot(w.x - p.x, w.z - p.z) < (w.ref ? 3.45 : 2.52)
  return (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > 0
}
const commons = 'https://commons.wikimedia.org/?curid=',
  pd = 'Tangopaso · 2025 · Public domain · Wikimedia Commons',
  museum = 'https://collections.louvre.fr/media/room_image/'
export const vestibulePhotos = [
  [
    'lobby650',
    ['前厅与西门 · 2023 年', 'Vestibule and west doors · 2023'],
    findRoom(650, 1).credit,
    museum + 'Salle-650-01.jpg',
    [],
  ],
  ['axis650', ['通往七壁炉厅 · 2025 年', 'Door to the Seven Fireplaces · 2025'], pd, commons + 161319734, []],
]
export const etruriaPhotos = [
  [
    'entry660',
    ['阿里阿德涅与南窗 · 2024 年', 'Ariadne and the south windows · 2024'],
    etruriaZone.credit,
    museum + 'AE240023.jpg',
    [
      [2021, 24.4, 54.6],
      [2022, 6.3, 52.6],
      [2023, 1.9, 64.4],
      [2024, 5.9, 66.5],
    ],
  ],
  [
    'halle660',
    ['西墙与陶制檐饰 · 2025 年', 'West wall and terracotta antefixes · 2025'],
    pd,
    commons + 163148593,
    [
      [2017, 41, 37],
      [2019, 94.1, 35],
      [2027, 35.2, 73.1],
      [2028, 38.5, 73.3],
      [2026, 33.2, 75.1],
      [2025, 38.3, 78.1],
    ],
  ],
  [
    'esther660',
    ['西北角的两幅油画', 'Two paintings at the northwest corner'],
    'MOSSOT · CC BY-SA 3.0 · Wikimedia Commons',
    commons + 19011207,
    [
      [2017, 14, 75],
      [2019, 85, 76],
    ],
  ],
  [
    'cove660',
    ['西侧天窗与浮雕', 'The skylight and the western reliefs'],
    pd,
    commons + 163148761,
    [[2017, 48, 94]],
  ],
  ...[101240798, 101240791, 101240786, 101240806].map((key, i) => [
    'corner660' + i,
    ['穹顶转角装饰 · ' + (i + 1), 'Vault corner ornament · ' + (i + 1)],
    'Gary Todd · CC0 · Wikimedia Commons',
    commons + key,
    [],
  ]),
]
