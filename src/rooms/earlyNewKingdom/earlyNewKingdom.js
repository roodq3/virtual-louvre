import { findRoom, unit } from '../../core/palace.js'
import records from './earlyNewKingdomArt.json' with { type: 'json' }

export const earlyNewZone = findRoom('637', 1)
export const earlyNewOrigin = [923.6 * unit, 276.8 * unit]
const [X, Z] = earlyNewOrigin
const q = Math.PI / 2
// CD201316. Local east and south in metres, measured from the middle
// of the main rectangle. The last three fields give eye offset and footprint.
// The two bowls are raised on tilted mounts.
const sites = [
  [5, 1.265, -3.51, 1.025, Math.PI, 0, -1.36, 0],
  [5, 0.794, -3.771, 1.074, Math.PI, 0, -0.624, 0],
  [5, 0.512, -3.745, 1.012, Math.PI, 0, -0.65, 0],
  [5, 0.737, -3.361, 1.025, 0, 0, 0.91, 0],
  [5, 0.028, -3.336, 1.025, 0, 0, 1.01, 0],
  [5, -0.342, -3.679, 1.025, q, 0.58, -1, 0],
  [5, -0.656, -3.359, 1.025, -q, -0.47, 0.802, 0],
  [6, 3.198, -1.472, 0.735, -q, -2.02, -0.216, 1],
  [0, 1.64, -0.35, 1.14, -1.35, -1.11, 0.176, 2],
  [8, 1.48, 1.073, 0.958, -q, -0.482, -1.323, 3],
  [8, 0.927, 0.908, 1.102, Math.PI, 0, -1.024, 3],
  [8, -0.057, 1.03, 1.19, Math.PI, 0, -1.33, 3],
  [14, -1.703, 5.896, 1.136, Math.PI, 0, -1.189, 4],
  [0, -3.49, 1.02, 1.11, Math.PI, 0.15, -1.429, 5],
  [4, -4.313, -2.873, 1.122, q, 0.557, 0.174, 6],
  [4, -4.272, -3.038, 1.101, q, 0.561, -0.247, 6],
  [4, -4.594, -2.503, 1.183, q, 1.016, -0.061, 6],
  [7, -4.38, -1.548, 1.18, q, 0.932, 0, 7],
  [7, -4.27, -0.94, 1.182, q, 0.925, 0, 7],
]
function position([number, u, d, base, angle, dx, dz, block], height = 0) {
  const x = X + u,
    z = Z + d,
    y = base + height / 2,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    earlyNew: true,
    zone: earlyNewZone,
    number,
    u,
    d,
    x,
    z,
    y,
    nx,
    nz,
    angle,
    base,
    block,
    wall: 'case' + number,
    view: [x + dx, z + dz, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
}
export const earlyNew = records.map((w, i) => ({
  ...w,
  ...position(sites[i], w.height),
  fw: w.width,
  mountHeight: w.measuredCm[0].heightMounted ? w.measuredCm[0].heightMounted / 100 - w.height : 0,
  fh: w.height,
}))
const filters = [
  ['room', ['新王国的开端 · 全厅图录', 'The early New Kingdom · Room catalogue'], /^/],
  ['study', ['研究陈列区', 'Study gallery'], /Galerie d'étude/],
  ...[1, 2, 3].map((n) => [
    'ge' + n,
    ['研究陈列区 · ' + n + ' 号柜', 'Study gallery · Case ' + n],
    new RegExp('Vitrine ge ' + n + '$'),
  ]),
  ['outside', ['柜外陈列', 'Outside cases'], /Hors vitrine$/],
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => [
    n,
    [n + ' 号柜', 'Case ' + n],
    new RegExp('Salle 637 .*, Vitrine ' + n + '$'),
  ]),
  ['off', ['未展出', 'Off display'], /^non exposé$/],
  ['turin', ['都灵 · 埃及博物馆', 'Turin · Museo Egizio'], /^Turin .*Museo Egizio$/],
]
export const earlyNewGroups = Object.fromEntries(
  filters.map(([k, title, pattern]) => [
    'vitrine637_' + k,
    { title, pattern, zone: earlyNewZone.key, current: true },
  ]),
)
function entry(k, ...v) {
  const id = 'vitrine637_' + k
  return { ...position(v), id, ref: id, title: earlyNewGroups[id].title }
}
export const earlyNewSets = [
  entry('room', 15, 1.802, 6.138, 1.59, Math.PI, 0, -1.32, 8),
  entry('room', 16, -0.321, 3.79, 1.471, Math.PI, 0, -1.354, 9),
]
// Only the glass front is transparent. Screens and plinths block
// walking and targeting across adjacent rows.
export const earlyNewBounds = [
  [-0.88, 1.62, -3.93, -3.13],
  [2.95, 3.48, -2.82, 1.44],
  [1.444, 1.836, -0.556, -0.144],
  [-1.126, 3.35, 0.632, 1.446],
  [-2.026, -1.38, 5.593, 6.199],
  [-3.873, -3.107, 0.667, 1.373],
  [-4.83, -4.06, -3.16, -2.18],
  [-4.78, -3.86, -1.94, -0.61],
  [-1.026, 2.825, 6.134, 6.68],
  [-0.99, 0.347, 3.363, 4.218],
]
function crosses(u, d, w, [west, east, north, south]) {
  let low = 0,
    high = 1
  for (const [start, end, a, b] of [
    [u, w.u, west, east],
    [d, w.d, north, south],
  ]) {
    if (Math.abs(end - start) < 1e-7) {
      if (start < a || start > b) return false
      continue
    }
    const r = (a - start) / (end - start),
      s = (b - start) / (end - start)
    low = Math.max(low, Math.min(r, s))
    high = Math.min(high, Math.max(r, s))
  }
  return high > low
}
export function earlyNewSight(p, w) {
  if (p.zone && p.zone !== earlyNewZone) return false
  const u = p.x - X,
    d = p.z - Z
  if ((u - w.u) * w.nx + (d - w.d) * w.nz < 0.08) return false
  return !earlyNewBounds.some((r, i) => i !== w.block && crosses(u, d, w, r))
}
const pixels = [
  [143.5, 762.5],
  [186.5, 843.5],
  [232.5, 847.0],
  [282.0, 819.5],
  [361.0, 812.5],
  [399.0, 799.5],
  [514.0, 843.0],
  [356.5, 716.0],
  [691.5, 718.0],
  [898.0, 709.0],
  [954.0, 748.0],
  [1088.5, 704.0],
  [1520.0, 729.0],
  [1646.5, 703.5],
  [1816.5, 895.5],
  [1851.0, 905.5],
  [1975.0, 795.5],
  [1883.5, 804.5],
  [1845.0, 788.5],
]
export const earlyNewPhotos = [
  [
    'earlyNewKingdomCD201316',
    [
      '新王国的开端 · 杰胡提内费尔夫妇与王室雕像',
      'The early New Kingdom · Djehutynefer, Benbu and royal sculpture',
    ],
    earlyNewZone.credit,
    'https://collections.louvre.fr/media/room_image/CD201316.jpg',
    pixels.map(([x, y], i) => [earlyNew[i].id, x / 22, y / 14.53]),
  ],
]
