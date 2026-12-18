import { findRoom, unit } from '../../core/palace.js'
import records from './thiniteArt.json' with { type: 'json' }

export const thiniteZone = findRoom('634', 1)
// South door, towards 635. See research/thinite634Floor.py.
export const thiniteOrigin = [923.5 * unit, 190.5 * unit]
const [X, Z] = thiniteOrigin
function site(number, u, d, y, angle, distance) {
  const x = X + u,
    z = Z + d,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    number,
    zone: thiniteZone,
    thinite: true,
    u,
    d,
    x,
    y,
    z,
    nx,
    nz,
    angle,
    wall: Math.abs(nx) > 0.5 ? 'east' : 'south',
    view: [x + nx * distance, z + nz * distance, angle, Math.atan2(y - 1.65, distance)],
  }
}
const positions = [
  site(1, 1.085, -4.127, 1.75, -Math.PI / 2, 1.9),
  site(5, -2.571, -0.345, 1.55, Math.PI, 1.48),
]
export const thinite = records.map((r, i) => ({ ...r, ...positions[i], fw: r.width, fh: r.height }))
// Only the two unambiguous works get an individual placement. A case tag
// opens the corresponding catalogue filter, never an inferred inventory no.
const filters = [
  ['2', ['2 号柜 · 杰特王墓周围的石碑', 'Case 2 · Stelae around Djet’s tomb'], /Vitrine 2$/],
  ['3', ['3 号柜', 'Case 3'], /Vitrine 3$/],
  ['5', ['5 号柜 · 供品碑', 'Case 5 · Offering stele'], /Vitrine 5$/],
  ['study', ['研究陈列区', 'Study gallery'], /Galerie d'étude/],
  ['ge1', ['研究陈列区 · 1 号柜', 'Study gallery · Case 1'], /Vitrine ge 1$/],
  ['ge2', ['研究陈列区 · 2 号柜', 'Study gallery · Case 2'], /Vitrine ge 2$/],
  ['off', ['现未展出', 'No longer on display'], /^non exposé$/],
  ['room', ['634 厅图录', 'Room 634 catalogue'], /^/],
]
export const thiniteGroups = Object.fromEntries(
  filters.map(([key, title, pattern]) => [
    'vitrine634_' + key,
    { title, pattern, zone: thiniteZone.key, current: true },
  ]),
)
function entry(key, ...args) {
  const id = 'vitrine634_' + key
  return { ...site(...args), id, ref: id, title: thiniteGroups[id].title }
}
export const thiniteSets = [
  entry('2', 2, 1.93, -6.02, 1.62, -Math.PI / 2, 1.37),
  entry('room', 4, -4.19, -0.47, 1.54, Math.PI, 1.59),
  entry('study', 6, 2.21, -4.3, 1.57, Math.PI / 2, 1.37),
]
export const thiniteBounds = [
  [1.68, 2.23, -7.26, -1.52],
  [0.875, 1.68, -4.63, -3.62],
  [-5.26, -1.33, -0.604, -0.13],
  [1.33, 5.38, -0.42, -0.13],
  [-5.26, -4.81, -5.66, -1.14],
]
export function thiniteSight(p, w) {
  if (p.zone && p.zone !== thiniteZone) return false
  const u = p.x - X,
    d = p.z - Z
  if (w.number === 1 || w.number === 2) return u < 1.68 && (w.number === 1 || d < -4.63)
  if (w.number === 6) return u > 2.23
  if (d > -0.59) return false
  // Intersection with the projecting corners of the partition and glazing.
  for (const [a, b, c, e] of thiniteBounds.slice(0, 2)) {
    if (u < a) continue
    const z = (x) => d + ((w.d - d) * (u - x)) / (u - w.u)
    if (z(a) >= c && z(Math.min(b, u)) <= e) return false
  }
  return true
}
export const thinitePhotos = [
  [
    'thiniteCD201291',
    ['早王朝时期展厅，面向 635 厅', 'Early Dynastic gallery towards Room 635'],
    '© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps',
    'https://collections.louvre.fr/media/room_image/CD201291.jpg',
    [
      [2684, 31.8182, 56.8741],
      [2685, 62.0455, 50.2052],
    ],
  ],
]
