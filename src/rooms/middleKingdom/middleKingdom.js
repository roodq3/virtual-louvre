import { findRoom, unit } from '../../core/palace.js'
import records from './middleKingdomArt.json' with { type: 'json' }

export const middleZone = findRoom('636', 1)
export const middleOrigin = [921.9 * unit, 251.1 * unit]
const [X, Z] = middleOrigin
const q = Math.PI / 2
// CD201308. Coordinates in metres, east and south positive. Direction of the
// large wood figures follows the window wall. See middleKingdom636Floor.py.
// Case, x, z, support, facing, visitor distance, collision rectangle.
const sites = [
  [1, -1.3, 1.53, 1.084, 0, 1.04, 2],
  [8, 4.82, 1.97, 0.271, -q, 2.04, 3],
  [9, 5.02, 0.12, 0.277, -q, 2.1, 4],
  [4, -3.38, 2.71, 1.0, q, 1.61, 0],
  [3, -2.21, -0.475, 1.31, 0, 1.19, 1],
  [2, -0.85, -0.478, 1.457, 0, 0.85, 1],
  [2, -0.39, -0.338, 1.402, 0, 0.57, 1],
  [2, -0.39, -0.329, 1.01, 0, 0.81, 1],
  [2, -0.85, -0.335, 1.01, 0, 0.89, 1],
  [0, 3.16, -6.66, 1.717, 0.12, 1.21, 5],
  [0, 4.27, -4.49, 0.972, -0.45, 1.23, 6],
  [13, 5.71, -4.67, 0.946, -q, 1.48, 7],
  [0, 2.53, -5.15, 0.879, 0, 1.27, 8],
]
function position([number, u, d, base, angle, distance, block], height = 0) {
  const x = X + u,
    z = Z + d,
    y = base + height / 2,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const offset = number === 13 ? -1.211 : 0
  const eyeX = x + nx * distance,
    eyeZ = z + nz * distance + offset
  return {
    middle: true,
    zone: middleZone,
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
    view: [eyeX, eyeZ, Math.atan2(eyeX - x, eyeZ - z), Math.atan2(y - 1.65, Math.hypot(distance, offset))],
  }
}
export const middle = records.map((w, i) => ({
  ...w,
  ...position(sites[i], w.height),
  fw: w.width,
  fh: w.height,
}))
const filters = [
  ['room', ['中王国时期 · 全厅图录', 'Middle Kingdom · Room catalogue'], /^/],
  ['study', ['研究陈列区', 'Study gallery'], /Galerie d'étude/],
  ...[1, 2, 3].map((n) => [
    'ge' + n,
    ['研究陈列区 · ' + n + ' 号柜', 'Study gallery · Case ' + n],
    new RegExp('Vitrine ge ' + n + '$'),
  ]),
  ['outside', ['柜外陈列', 'Outside cases'], /Hors vitrine$/],
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n) => [
    n,
    [n + ' 号柜', 'Case ' + n],
    new RegExp('Salle 636 .*, Vitrine ' + n + '$'),
  ]),
  ['moved', ['337 厅 · 1 号柜', 'Room 337 · Case 1'], /Salle 337 .*Vitrine 1$/],
]
export const middleGroups = Object.fromEntries(
  filters.map(([k, title, pattern]) => [
    'vitrine636_' + k,
    { title, pattern, zone: middleZone.key, current: true },
  ]),
)
function entry(k, ...v) {
  const id = 'vitrine636_' + k
  return { ...position(v), id, ref: id, title: middleGroups[id].title }
}
export const middleSets = [
  entry('study', 20, -3.74, 2.6, 1.57, -q, 1.24, 0),
  entry('room', 21, 5.76, -2.368, 1.45, -q, 1.12, 9),
  entry('room', 22, 3.12, -2.58, 1.46, 0, 1.37, 10),
]
// Plaster returns, floor-standing cases and plinths. The recess in
// front of a relief is not part of the dimensions of its stone.
export const middleBounds = [
  [-3.77, -3.05, -0.91, 4.63],
  [-3.7, 0.18, -0.96, -0.19],
  [-1.682, -0.918, 1.153, 1.907],
  [4.01, 5.63, 1.388, 2.552],
  [4.13, 5.91, -0.487, 0.727],
  [2.855, 3.465, -6.99, -6.33],
  [3.912, 4.628, -4.865, -4.115],
  [5.52, 6.43, -5.97, -3.37],
  [2.192, 2.868, -5.503, -4.797],
  [5.72, 6.45, -2.94, -1.81],
  [2.63, 3.61, -3.03, -2.13],
  [5.94, 6.49, -7.27, 7.25],
  [-6.49, -6.24, -7.26, 7.26],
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
export function middleSight(p, w) {
  if (p.zone && p.zone !== middleZone) return false
  const u = p.x - X,
    d = p.z - Z
  if ((u - w.u) * w.nx + (d - w.d) * w.nz < 0.08) return false
  return !middleBounds.some((r, i) => i !== w.block && crosses(u, d, w, r))
}
const pixels = [
  [832, 818],
  [2079.5, 803],
  [1798.5, 748],
  [248, 754],
  [687, 726],
  [923, 725.5],
  [999.5, 755],
  [996.5, 817.5],
  [922, 822],
  [1233.5, 681],
  [1454.5, 741.5],
  [1506, 711.5],
  [1213.5, 753],
]
export const middlePhotos = [
  [
    'middleKingdomCD201308',
    ['中王国时期 · 国王头像与两尊木像', 'Middle Kingdom · Royal head and two wooden statues'],
    middleZone.credit,
    'https://collections.louvre.fr/media/room_image/CD201308.jpg',
    pixels.map(([x, y], i) => [middle[i].id, x / 22, y / 14.69]),
  ],
]
