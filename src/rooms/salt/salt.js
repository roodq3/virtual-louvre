import { casePositions, caseSight } from '../egypt/egyptPlacement.js'
import { findRoom, unit } from '../../core/palace.js'
import records from './saltArt.json' with { type: 'json' }

export const saltZone = findRoom('639', 1)
export const saltOrigin = [923.6 * unit, 310.6 * unit]
const q = Math.PI / 2
// _MG_9949. East, south in metres, base, rotation, viewing offset, enclosure.
// The northern case ends just before the pier. N 125 is cropped below the
// knees in the view and cannot be used as a scale reference.
const sites = [
  [1, -2.237, -1.93, 1.115, -q, -0.912, 0.054, 0],
  [3, 2.112, -2.105, 1.019, -q, -1.239, 0, 1],
  [3, 2.192, -1.153, 1.064, -q, -1.004, 0, 1],
  [3, 2.189, -0.547, 1.344, -q, -0.795, 0, 1],
  [3, 2.178, 0.081, 0.688, -q, -1.181, 0.046, 1],
]
export const salt = casePositions('salt', saltZone, saltOrigin, records, sites)
const filters = [
  ['room', ['图坦卡蒙及其继承者 · 全厅图录', 'Tutankhamun and his successors · Room catalogue'], /^/],
  ...[1, 3].map((n) => [n, [n + ' 号柜', 'Case ' + n], new RegExp('Salle 639 .*, Vitrine ' + n + '$')]),
  ['ge1', ['研究陈列区 · ge 1 号柜', 'Study gallery · Case ge 1'], /Vitrine ge 1$/],
]
export const saltGroups = Object.fromEntries(
  filters.map(([k, title, pattern]) => [
    'vitrine639_' + k,
    { title, pattern, zone: saltZone.key, current: true },
  ]),
)
// Salt case, relief case, glazed return, opposite case and the dais.
export const saltBounds = [
  [-2.543, -1.931, -2.245, -1.615],
  [1.704, 2.89, -2.531, 0.617],
  [2.298, 4.118, 0.617, 1.035],
  [-2.58, -1.884, 0.213, 1.027],
  [-1.908, 1.908, -4.382, -2.79],
  [-2.792, -1.891, -4.476, -2.758],
  [1.77, 2.792, -4.476, -2.758],
]
export const saltSight = (p, w) => caseSight(p, w, saltOrigin, saltBounds)
const pixels = [
  [532.0, 1243.0],
  [1585.5, 1188.5],
  [1711.0, 1221.0],
  [1791.0, 1172.0],
  [1893.0, 1348.0],
]
export const saltPhotos = [
  [
    'salt_MG_9949',
    [
      '图坦卡蒙及其继承者 · 萨尔特头像与石灰岩浮雕',
      'Tutankhamun and his successors · The Salt Head and limestone reliefs',
    ],
    saltZone.credit,
    'https://collections.louvre.fr/media/room_image/_MG_9949.jpg',
    pixels.map(([x, y], i) => [salt[i].id, x / 22, y / 14.66]),
  ],
]

// The two oblique glass faces in the foreground of _MG_9949 show
// ensembles only. They provide access to the catalogue, not new ARKs.
const catalogue = saltGroups.vitrine639_room
export const saltSets = casePositions(
  'salt',
  saltZone,
  saltOrigin,
  [0, 1].map(() => ({
    id: 'vitrine639_room',
    ref: 'vitrine639_room',
    title: catalogue.title,
    measuredCm: [{}],
    width: 0.56,
    height: 0.484,
  })),
  [
    [0, 3.247, 0.94, 1.012, 0, 0, 1.37, 2],
    [0, -2.232, 0.632, 1.007, 0, 0, 1.125, 3],
  ],
)
