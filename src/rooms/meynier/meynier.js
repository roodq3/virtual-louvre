import { unit, findRoom } from '../../core/palace.js'
import data from './meynierArt.json' with { type: 'json' }
export const meynierZone = findRoom(647, 1)
export const meynierOrigin = [787.1 * unit, 337.9 * unit]
const [X, Z] = meynierOrigin,
  q = Math.PI / 2

// Clockwise from the east arch. The four ends are identifiable in
// BO130018 and Tangopaso's opposite view. See research/README.md.
export const grisaille = [
  [6, 7.779, 1.731, -q, 0.947],
  [0, 7.779, 7.54, -q, 0.948],
  [2, 6.49, 8.806, 2 * q, 2.37],
  [4, 3.965, 8.806, 2 * q, 2.37],
  [7, 1.44, 8.806, 2 * q, 2.37],
  [5, 0.151, 7.54, q, 0.948],
  [1, 0.151, 1.731, q, 0.95],
  [3, 3.965, 0.157, 0, 3.19],
]
const shelves = [0.807, 1.304]
export const islands = [
  [13, 3.12, 3.37, 0, 1.62, 0.375, shelves],
  [11, 3.12, 6.33, 2 * q, 1.62, 0.375, shelves],
  [0, 2.825, 4.85, -q, 0.571, 1.033, shelves],
  [0, 4.665, 5.057, q, 0.341, 0.921, [1.049]],
]
export const kerbs = [
  [4.49, 3.37, 0.54, 1.33, 0.191],
  [5.074, 4.006, 0.54, 0.162, 1.456],
  [4.54, 6.33, 0.54, 1.23, 0.191],
  [4.45, 5.057, 0.973, 1.42, 0.219],
]
export const wallCases = [
  ...[0.107, 7.823].flatMap((x) => [1.731, 7.54].map((z) => [x, z, x > 4 ? -q : q, 1.28])),
  [3.965, 0.106, 0, 3.175, [-0.76, 0.76]],
  ...[1.814, 6.116].map((x) => [x, 8.842, 2 * q, 2.04, [0]]),
]
export const windows = [1.536, 6.394]
export const meynierCuts = [
  ...islands.map(([n, x, z, , w, d]) => [x, z, ...(n ? [w / 2, d / 2 + 0.044] : [d / 2, w / 2 + 0.021])]),
  ...kerbs.map(([x, z, , w, d]) => [x, z, w / 2, d / 2]),
  ...wallCases.map(([x, z, a, w]) =>
    Math.abs(a) === q
      ? [x + Math.sin(a) * 0.368, z, 0.418, w / 2 + 0.028]
      : [x, z + Math.cos(a) * 0.368, w / 2 + 0.028, 0.418],
  ),
  ...[0.186, 7.744].flatMap((x) => [3.234, 6.647].map((z) => [x, z, 0.186, 0.416])),
  ...windows.map((x) => [x, 0.552, 0.73, 0.536]),
  [3.965, 8.59, 1.016, 0.375],
]
// Shelf, metre positions and stand offsets, then unrecorded extents.
// Do not copy visual estimates into the catalogue dimensions.
const places = [
  [13, 1, 2.54, 3.376, 0],
  [13, 0, 2.553, 3.344, 0.012, 0.245, 0.217],
  [13, 0, 2.891, 3.41, 0, 0.136, 0.18, 0.41],
  [11, 1, 2.665, 6.341, 0.077],
  [11, 1, 2.49, 6.283, 0.012],
  [11, 0, 2.619, 6.305, 0.121],
]
export const meynier = data.map((w, i) => {
  const [ramCase, row, s = 3.965, t = i ? 8.806 : 4.48, mount, fw, fd, h] = places[i - 2] || []
  const fh = w.height || h,
    angle = ramCase === 13 ? 0 : 2 * q,
    nz = Math.cos(angle)
  const y = ramCase ? shelves[row] + mount + fh / 2 : i ? 4.179 : 6.574
  const a = ramCase ? s - 0.212 : 3.965,
    b = ramCase ? t + nz * (fh > 0.3 ? 0.902 : 0.765) : i ? 3.988 : 1.643
  return {
    ...w,
    meynier: true,
    ramesside: true,
    ceiling: i === 0,
    zone: meynierZone,
    ramCase,
    row,
    mount,
    x: X + s,
    z: Z + t,
    y,
    s,
    t,
    angle,
    nx: 0,
    nz,
    fw: w.width || w.diameter || fw,
    fh,
    fd: w.depth || w.diameter || fd,
    wall: 'meynier-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function meynierSight(p, w) {
  if (p.zone && p.zone !== meynierZone) return false
  if (!w.ramCase && !w.ref) return true
  return Math.hypot(p.x - w.x, p.z - w.z) < (w.ref ? 3.38 : 2.43)
}
const commons = 'https://commons.wikimedia.org/?curid='
export const meynierPhotos = [
  [
    'meynier647',
    ['从东门望向西拱门 · 2013 年', 'West arch from the east doorway · 2013'],
    meynierZone.credit,
    'https://collections.louvre.fr/media/room_image/BO130018.jpg',
    [
      [1999, 46, 10],
      [2000, 27, 46.9],
      [2000, 69.6, 46.9],
    ],
  ],
  [
    'east647',
    ['人面壶与陶俑 · 2017 年', 'Head vessels and terracottas · 2017'],
    'Tangopaso · 2017 · Public domain · Wikimedia Commons',
    commons + 63158050,
    [
      [2001, 10.76, 45.6],
      [2002, 10.65, 61.27],
      [2003, 15.55, 58.52],
      [2004, 77.7, 46.12],
      [2005, 77.13, 51.61],
      [2006, 77.66, 61.32],
      [2000, 22, 15],
    ],
  ],
  [
    'arch647',
    ['拱券与梅尼耶天顶画', 'Arch and Meynier’s ceiling'],
    'Zakarie Faibis · 2018 · CC BY-SA 4.0 · Wikimedia Commons',
    commons + 68406822,
    [
      [1999, 47, 46],
      [2000, 13, 81],
    ],
  ],
  [
    'vault647',
    ['弧形天花上的彩绘细部', 'Painted detail on the cove'],
    'Phyrexian · 2025 · Public domain · Wikimedia Commons',
    commons + 175155186,
    [],
  ],
]
