import { findRoom, unit } from '../../core/palace.js'
import data from './columnsArt.json' with { type: 'json' }
export const columnsZone = findRoom(645, 1)
export const columnsOrigin = [830.4 * unit, 343.9 * unit]
const [X, Z] = columnsOrigin
// Model coordinates follow map axes. Looking towards the mirrored doors in
// AE240817, east is on the left. Cabinet feet and sightlines are in metres.
export const columnsStands = [
  [2.9, 2.66, 1.19, -2.09, 1.79, 1.98, 3],
  [0, 4.09, 1.216, Math.PI, 0, 2.19, 5],
  [-2.89, 2.71, 1.327, 2.09, -1.79, 1.98, 4],
]
export const columns = data.map((w, k) => {
  const [s, t, base, angle, a, b, cab] = k ? columnsStands[k - 1] : [0, 0, 7.03, 0, -0.25, -1.97]
  const y = base + (w.height || 0) / 2
  return {
    ...w,
    columns: true,
    ramesside: true,
    zone: columnsZone,
    ramCase: cab,
    ceiling: !k,
    s,
    t,
    x: X + s,
    z: Z + t,
    y,
    angle,
    fw: k === 2 ? w.length : k ? w.width : 6.72,
    fh: w.height || 6.72,
    fd: w.depth || w.width,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: 'columns-' + w.id,
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(y - 1.65 + (k === 2 ? 0.119 : 0), Math.hypot(a - s, b - t)),
    ],
  }
})
export const columnsCuts = [
  ...Array.from({ length: 9 }, (_, i) => [0, 0, 0.593 + i * 0.1046, 1.43 - i * 0.1046]),
  ...columnsStands.map(([x, z]) => [x, z, 0.364, 0.364]),
  ...[-1, 1].flatMap((d) => [
    [5.88 * d, 3.38, 1.22, 0.53],
    [5.86 * d, -3.4, 1.22, 0.53],
    [4.77 * d, -0.594, 0.56, 1.415],
    [7.097 * d, -3.07, 0.112, 3.04],
    [7.097 * d, 4.15, 0.112, 1.963],
  ]),
  [0, 6.01, 7.21, 0.12],
  [0, -6.01, 7.21, 0.12],
]
export function columnsSight(p, w) {
  if (p.zone && p.zone !== columnsZone) return false
  return (!w.ramCase && !w.ref) || Math.hypot(p.x - w.x, p.z - w.z) <= (w.ref === 'octagon' ? 5.2 : 2.5)
}
const commons = (id) => 'https://commons.wikimedia.org/?curid=' + id
const attribution = (year) => 'Tangopaso · ' + year + ' · Public domain · Wikimedia Commons'
const sector = (id, z, en, pins) => [
  'jewels645-' + id,
  [z + ' · 2016 年', en + ' · 2016'],
  'Gary Todd · 2016 · CC0 · Wikimedia Commons',
  commons(101242000 + id),
  pins.map(([n, x, y]) => ['cl010' + n, x, y]),
]
export const columnsPhotos = [
  [
    'columns645',
    ['八角展柜与青铜像 · 2024 年', 'Octagonal display and bronzes · 2024'],
    columnsZone.credit,
    'https://collections.louvre.fr/media/room_image/AE240817.jpg',
    [
      [1975, 26.99, 34.5],
      [1976, 50.36, 31.95],
      [1977, 73.35, 33.67],
    ],
  ],
  [
    'east645',
    ['朝向东拱门的天顶 · 2018 年', 'Ceiling towards the east arch · 2018'],
    attribution(2018),
    commons(66231603),
    [[1974, 44, 14]],
  ],
  [
    'west645',
    ['西拱门与大理石地面 · 2018 年', 'West arch and marble pavement · 2018'],
    attribution(2018),
    commons(66231582),
    [[1974, 44, 19]],
  ],
  [
    'southeast645',
    ['柱头与镀金檐口 · 2018 年', 'Capitals and gilt cornice · 2018'],
    attribution(2018),
    commons(66236946),
    [[1974, 31, 16]],
  ],
  [
    'fortuna645',
    ['女神与丰饶角 · 2025 年', 'Goddess with a cornucopia · 2025'],
    attribution(2025),
    commons(187635400),
    [[1975, 51, 43]],
  ],
  sector(727, '螺旋手镯与项链', 'Spiral bracelet and necklace', [
    [255572, 48, 17],
    [256964, 49, 57],
    [252107, 61, 78],
    [252093, 74, 84],
  ]),
  sector(728, '金冠带与耳饰', 'Gold diadem band and earrings', [[257353, 50, 14]]),
  sector(729, '双叶扣与串珠', 'Leaf clasp and beads', [[256999, 31, 46]]),
  sector(730, '圣甲虫坠饰', 'Scarab pendant', [[257000, 64, 32]]),
  sector(733, '潘提卡帕翁的金饰', 'Gold from Pantikapaion', [[256967, 38, 68]]),
  sector(737, '玻璃珠与玫瑰花饰', 'Glass beads and rosettes', [
    [252923, 21, 49],
    [252922, 27, 55],
    [284069, 38, 36],
  ]),
  sector(739, '冠带与覆口片', 'Diadem bands and mouth covers', [
    [257333, 52, 11],
    [255568, 64, 69],
    [255573, 78, 59],
    [255582, 93, 69],
  ]),
  sector(744, '金叶花冠与胸饰', 'Wreath and pectoral', [
    [252645, 50, 17],
    [255593, 54, 68],
  ]),
]
