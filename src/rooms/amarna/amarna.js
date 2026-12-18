import { casePositions, caseSight } from '../egypt/egyptPlacement.js'
import { findRoom, unit } from '../../core/palace.js'
import records from './amarnaArt.json' with { type: 'json' }

export const amarnaZone = findRoom('638', 1)
export const amarnaOrigin = [923.6 * unit, 295.4 * unit]
const q = Math.PI / 2
// AD100321. East/south from the room centre, base above floor, facing,
// approach vector and index of the opaque footprint. See research/638-sightings.
const sites = [
  [1, 1.86, 0.06, 1.19, Math.PI, 0, -1.04, 0],
  [2, -1.19, 2.4, 1.017, q, 1.181, 0, 1],
  [2, -2.36, 2.29, 1.388, Math.PI, 0, -0.827, 1],
  [4, -4.881, 2.165, 1.197, q, 1.354, 0, 2],
  [0, -4.52, 0, 2.307, q, 2.506, 0, 3],
  [3, -1.174, -2.162, 1.103, 0, 0, 0.876, 4],
  [5, -4.839, -2.187, 1.116, q, 1.032, 0, 5],
]
export const amarna = casePositions('amarna', amarnaZone, amarnaOrigin, records, sites)
const filters = [
  ['room', ['阿肯那顿与娜芙蒂蒂时代 · 全厅图录', 'The age of Akhenaten and Nefertiti · Room catalogue'], /^/],
  ['outside', ['柜外陈列', 'Outside cases'], /Hors vitrine$/],
  ...[1, 2, 3, 4, 5].map((n) => [
    n,
    [n + ' 号柜', 'Case ' + n],
    new RegExp('Salle 638 .*, Vitrine ' + n + '$'),
  ]),
]
export const amarnaGroups = Object.fromEntries(
  filters.map(([k, title, pattern]) => [
    'vitrine638_' + k,
    { title, pattern, zone: amarnaZone.key, current: true },
  ]),
)
export const amarnaBounds = [
  [1.415, 2.305, -0.382, 0.502],
  [-3.013, -0.534, 1.931, 2.793],
  [-5.253, -4.637, 1.272, 3.14],
  [-4.862, -4.178, -0.329, 0.329],
  [-3.167, -0.739, -2.582, -1.742],
  [-5.253, -4.619, -3.143, -1.231],
]
export const amarnaSight = (p, w) => caseSight(p, w, amarnaOrigin, amarnaBounds)
const pixels = [
  [365.5, 748.5],
  [688.5, 788.0],
  [883.0, 758.0],
  [1081.5, 742.0],
  [1480.5, 468.0],
  [1751.5, 788.5],
  [2012.5, 743.0],
]
export const amarnaPhotos = [
  [
    'amarnaAD100321',
    [
      '阿肯那顿与娜芙蒂蒂时代 · 王室雕塑与界碑',
      'The age of Akhenaten and Nefertiti · Royal sculpture and boundary stelae',
    ],
    amarnaZone.credit,
    'https://collections.louvre.fr/media/room_image/AD100321.jpg',
    pixels.map(([x, y], i) => [amarna[i].id, x / 22, y / 14.85]),
  ],
]
