import { unit, findRoom } from '../../core/palace.js'
import data from './myrinaArt.json' with { type: 'json' }
export const myrinaZone = findRoom(646, 1)
export const myrinaOrigin = [800.9 * unit, 337.9 * unit]
const [X, Z] = myrinaOrigin,
  q = Math.PI / 2
// Correspondence of plates to the eight frames, clockwise from the NE.
export const grisaille = [
  [4, 7.909, 1.731, -q, 0.947],
  [0, 7.909, 7.54, -q, 0.949],
  [3, 6.626, 8.806, 2 * q, 2.49],
  [2, 4.03, 8.806, 2 * q, 2.483],
  [1, 1.44, 8.806, 2 * q, 2.49],
  [6, 0.151, 7.54, q, 0.948],
  [5, 0.151, 1.731, q, 0.95],
  [7, 4.03, 0.157, 0, 1.459],
]
// x,z,yaw,outer width,depth,glass shelves. The two flank cases can be
// identified as a pair but not individually from the views along the axis.
export const islands = [
  [13, 5.51, 4.56, q, 1.46, 0.502, [0.881, 1.377]],
  [11, 2.55, 4.56, -q, 1.47, 0.502, [0.971, 1.349, 1.728]],
  [0, 4.03, 2.984, 2 * q, 1.79, 0.402, [0.971, 1.349, 1.728]],
  [0, 4.03, 6.136, 0, 1.79, 0.402, [0.971, 1.349, 1.728]],
]
export const wallCases = [
  ...[0.107, 7.953].flatMap((x) => [1.731, 7.54].map((z) => [x, z, x > 4 ? -q : q, 1.28])),
  ...[2.366, 5.694].map((x) => [x, 0.106, 0, 1.318]),
  ...[1.94, 6.12].map((x) => [x, 8.842, 2 * q, 2.04, [0]]),
]
export const myrinaCuts = [
  ...islands.map(([n, x, z, a, w, d]) => [x, z, ...(n ? [d / 2 + 0.05, w / 2] : [w / 2, d / 2 + 0.03])]),
  ...wallCases.map(([x, z, a, w]) =>
    Math.abs(a) === q
      ? [x + Math.sin(a) * 0.368, z, 0.418, w / 2 + 0.028]
      : [x, z + Math.cos(a) * 0.368, w / 2 + 0.028, 0.418],
  ),
  ...[0.186, 7.874].flatMap((x) => [3.234, 6.647].map((z) => [x, z, 0.186, 0.416])),
  ...[0.89, 7.17].map((x) => [x, 0.262, 0.71, 0.28]),
  [4.03, 8.59, 1.016, 0.375],
]
// Case, shelf, front projection in metres from the centre, depth,
// mount height and inferred widths/depths where the registry is silent.
const places = [
  [13, 1, -0.497, 0.06, 0],
  [13, 1, -0.292, 0.073, 0],
  [13, 1, 0.047, 0.062, 0, 0.084, 0.059],
  [13, 1, 0.164, -0.055, 0],
  [13, 1, 0.386, 0.04, 0],
  [13, 0, -0.539, 0.042, 0.121],
  [13, 0, -0.202, 0.057, 0],
  [13, 0, -0.043, -0.082, 0.041],
  [13, 0, 0.319, -0.074, 0],
  [13, 0, 0.472, 0.077, 0.018, 0.083, 0.061],
  [11, 2, -0.559, 0.052, 0],
  [11, 2, -0.374, 0.051, 0],
  [11, 2, 0.264, 0.037, 0, 0.14, 0.092],
  [11, 2, 0.516, -0.01, 0.068],
  [11, 1, 0.311, 0.047, 0],
  [11, 0, -0.534, 0.04, 0],
  [11, 0, -0.281, 0.024, 0],
  [11, 0, -0.021, 0.048, 0],
  [11, 0, 0.285, -0.026, 0.096],
]
export const myrina = data.map((w, k) => {
  const [cab, row, u, v, mount, fw, fd] = places[k - 2] || []
  const [, x, z, angle, , , decks] = islands.find(([n]) => n === cab) || [
    0,
    4.03,
    k ? 8.806 : 4.48,
    k ? 2 * q : -q,
  ]
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const s = cab ? x + nz * u + nx * v : x,
    t = cab ? z - nx * u + nz * v : z
  const y = cab ? decks[row] + mount + w.height / 2 : k ? 4.179 : 6.574
  const a = cab ? x + nx * (w.height > 0.24 ? 1.081 : 0.829) : 4.03,
    b = cab ? t : k ? 4.69 : 1.82
  return {
    ...w,
    myrina: true,
    ramesside: true,
    ceiling: k === 0,
    zone: myrinaZone,
    ramCase: cab,
    row,
    mount,
    x: X + s,
    z: Z + t,
    y,
    s,
    t,
    angle,
    nx,
    nz,
    fw: w.width || fw,
    fh: w.height,
    fd: w.depth || fd,
    wall: 'myrina-' + w.id,
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t + (w.id === 1990 ? 0.016 : 0)),
      Math.atan2(y - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export function myrinaSight(p, w) {
  if (p.zone && p.zone !== myrinaZone) return false
  if (!w.ramCase && !w.ref) return true
  return Math.hypot(p.x - w.x, p.z - w.z) < (w.ref ? 3.38 : 2.53)
}
const gary = 'Gary Todd · 2016 · CC0 · Wikimedia Commons'
export const myrinaPhotos = [
  [
    'myrina646',
    ['壁炉与中央展柜 · 2010 年', 'Fireplace and central cases · 2010'],
    myrinaZone.credit,
    'https://collections.louvre.fr/media/room_image/AD100381.jpg',
    [
      [1979, 20, 8],
      [1979, 46, 12],
      [1981, 36.1, 43],
      [1988, 48.1, 62.6],
    ],
  ],
  [
    'terracotta646',
    ['东侧的陶俑 · 2012 年', 'Terracottas from the east · 2012'],
    'SpirosK photography · 2012 · CC BY-SA 2.0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=37419338',
    [
      [1980, 28.53, 51.21],
      [1981, 37.2, 43.15],
      [1982, 51.87, 51.48],
      [1983, 60.71, 49.6],
      [1984, 66.49, 47.99],
      [1985, 27.33, 78.93],
      [1986, 41.38, 85.84],
      [1987, 47.96, 80.47],
      [1988, 63.73, 79.87],
      [1989, 70.09, 84.16],
    ],
  ],
  [
    'music646',
    ['西侧的乐舞俑 · 2019 年', 'Music and dance from the west · 2019'],
    'Tangopaso · 2019 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=78589581',
    [
      [1990, 37.42, 52.16],
      [1991, 43.58, 51.43],
      [1992, 51.91, 50.71],
      [1993, 56.55, 51.8],
      [1994, 52.61, 59.39],
      [1995, 38.0, 67.31],
      [1996, 42.45, 67.96],
      [1997, 46.36, 67.88],
      [1998, 52.24, 65.41],
      [1979, 58, 26],
      [1979, 77, 19],
    ],
  ],
  [
    'west646',
    ['从东门望向庞贝图景 · 2018 年', 'Pompeii above the west arch · 2018'],
    'Tangopaso · 2018 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=66237010',
    [
      [1978, 47, 18],
      [1979, 28, 50],
      [1981, 44.8, 68],
    ],
  ],
  [
    'cybele646',
    ['西布莉与四座城镇', 'Cybele and the four towns'],
    gary,
    'https://commons.wikimedia.org/?curid=101240734',
    [[1978, 50, 50]],
  ],
  [
    'vases646',
    ['天顶转角的古瓶与叶饰', 'Vases and scrollwork on the cove'],
    gary,
    'https://commons.wikimedia.org/?curid=101240745',
    [[1978, 50, 50]],
  ],
  [
    'herculanum646',
    ['赫库兰尼姆', 'Herculaneum'],
    'Tangopaso · 2018 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=66368886',
    [[1978, 50, 50]],
  ],
  [
    'pompeii646',
    ['庞贝', 'Pompeii'],
    'Tangopaso · 2018 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=66369774',
    [[1978, 50, 50]],
  ],
  [
    'retina646',
    ['雷西纳', 'Resina'],
    'Tangopaso · 2018 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=66369625',
    [[1978, 50, 50]],
  ],
  [
    'stabiae646',
    ['斯塔比亚', 'Stabiae'],
    'Tangopaso · 2018 · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=66369483',
    [[1978, 50, 50]],
  ],
]
