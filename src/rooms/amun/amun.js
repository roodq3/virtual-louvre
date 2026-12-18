import { casePositions, caseSight } from '../egypt/egyptPlacement.js'
import { findRoom, unit } from '../../core/palace.js'
import records from './amunArt.json' with { type: 'json' }
export const amunZone = findRoom('640', 1)
export const amunOrigin = [923.6 * unit, 327 * unit]
const q = Math.PI / 2
// CD201327 looks diagonally south from the north-west. X east, Z south.
// The painting has a high sight line from the aisle behind case 7.
const sites = [
  [0, -0.06, 1.3, 0.702, Math.PI, 0, -2.42, 0],
  [0, 5.18, -2.11, 2.335, -q, -1.84, 0, 1],
  [7, 1.7, -2.17, 0.266, -q, -1.42, 0, 1],
  [8, 2.07, 2.18, 1.123, -q, -1.09, 0, 2],
  [8, 2.093, 3.37, 0.246, -q, -1.725, 0.013, 2],
  [8, 2.128, 4.276, 0.453, -q, -1.473, 0.027, 2],
  [6, -3.27, 3.06, 1.196, Math.PI, 0, -0.99, 3],
  [5, -2.61, 0.613, 0.991, -q, -0.855, 0, 4],
  [5, -2.617, 0.863, 0.991, -q, -0.867, 0.04, 4],
  [5, -2.397, 0.88, 0.991, 0, 0.056, 0.885, 4],
]
export const amun = casePositions('amun', amunZone, amunOrigin, records, sites)
const filters = [
  ['room', ['图坦卡蒙及其继承者 · 全厅图录', 'Tutankhamun and his successors · Room catalogue'], /^/],
  ...[4, 5, 6, 7, 8].map((n) => [
    n,
    [n + ' 号柜', 'Case ' + n],
    new RegExp('Salle 640 .*, Vitrine ' + n + '$'),
  ]),
  ...[2, 3].map((n) => [
    'ge' + n,
    ['研究陈列区 · ge ' + n + ' 号柜', 'Study gallery · Case ge ' + n],
    new RegExp('Vitrine ge ' + n + '$'),
  ]),
  ['floor', ['柜外陈列', 'Outside cases'], /Hors vitrine$/],
  ['ceiling', ['天顶绘画', 'Ceiling paintings'], /Plafonds$/],
]
export const amunGroups = Object.fromEntries(
  filters.map(([k, title, pattern]) => [
    'vitrine640_' + k,
    { title, pattern, zone: amunZone.key, current: true },
  ]),
)
// The stone base and four free-standing cases in the photograph.
export const amunBounds = [
  [-0.444, 0.324, 0.762, 1.838],
  [1.244, 2.304, -3.592, -1.123],
  [1.59, 2.758, 1.456, 4.855],
  [-3.622, -2.918, 2.698, 3.422],
  [-2.965, -2.174, 0.208, 1.296],
]
export const amunSight = (p, w) => caseSight(p, w, amunOrigin, amunBounds)
const pixels = [
  [1271, 702.5],
  [241, 264],
  [257.5, 1029],
  [985.5, 733],
  [1058, 783],
  [1113, 762.5],
  [1779.5, 745.5],
  [1968, 828],
  [2000.5, 842],
  [1916, 855.5],
]
export const amunPhotos = [
  [
    'amunCD201327',
    ['图坦卡蒙及其继承者 · 阿蒙与国王像', 'Tutankhamun and his successors · Amun and the king'],
    amunZone.credit,
    'https://collections.louvre.fr/media/room_image/CD201327.jpg',
    pixels.map(([x, y], i) => [amun[i].id, x / 22, y / 14.69]),
  ],
]
