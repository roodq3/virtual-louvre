import { unit, findRoom } from '../../core/palace.js'
import art from './northCourtArt.json' with { type: 'json' }
import views from './northCourtViews.json' with { type: 'json' }

// Niveau 0, room 296327. Local axes east and south in metres.
export const courtOrigin = [916.3 * unit, 334.7 * unit]
const [X, Z] = courtOrigin,
  zone = findRoom(327, 0)
export const flight = { axis: 5.265, start: 9.44, run: 4.51, rise: 3.192, count: 21, end: 15.52 }
const { axis, start, run, rise, end } = flight
export function courtRise(f, x, z) {
  if (f !== 0 || Math.abs(x - X - axis) > 1.77 || z < Z + start || z > Z + end + 0.04) return 0
  return Math.min(1, (z - Z - start) / run) * rise
}
// The visitor plan separates the foot of the staircase from the main room.
// The first flight is entirely within the drawn stair footprint (250).
export function courtMask(raster) {
  for (let y = 1743; y <= 1792; y++)
    for (let x = 4609; x <= 4634; x++) {
      const i = y * 4750 + x
      if (raster[i] === 250 || (!raster[i] && y <= 1749)) raster[i] = zone.index
    }
}
export const courtCuts = [
  [14.578, 1.028, 0.36, 0.383],
  [9.55, 8.67, 1.698, 0.391],
  [axis, 15.148, 0.641, 0.35],
  [axis, 15.58, 1.819, 0.075],
  // Both carved jambs of N 420, separated from the stair sidewalls.
  [axis - 1.454, 9.074, 0.292, 0.38],
  [axis + 1.454, 9.074, 0.292, 0.38],
  [9.54, -0.602, 1.432, 0.348],
  [9.54, 9.8, 1.45, 0.38],
]
const poses = {
  // centre x,y,z, visible width, eye x,z, front yaw
  1878: [14.578, 1.765, 1.028, 0.608, 14.094, 3.061, 0],
  1879: [9.55, 0.839, 8.666, 3.23, 9.549, 5.45, Math.PI],
  1880: [axis + 1.454, 1.64, 9.074, 0.586, 5.716, 4.93, Math.PI],
  1881: [axis, rise + 1.565, 15.08, 1.21, 5.079, 13.23, Math.PI],
}
export const northCourt = art.map((w) => {
  const [s, y, t, fw, a, b, angle] = poses[w.id]
  const [x, z] = [X + a, Z + b],
    dy = y - 1.65 - courtRise(0, x, z)
  return {
    ...w,
    northCourt: true,
    zone,
    x: X + s,
    z: Z + t,
    s,
    t,
    y,
    angle,
    nx: 0,
    nz: Math.cos(angle),
    fw,
    fh: w.height,
    wall: 'north-' + w.id,
    view: [x, z, Math.atan2(a - s, b - t), Math.atan2(dy, Math.hypot(a - s, b - t))],
  }
})
export const northCase = {
  id: '327-1',
  zone,
  ref: 14,
  count: 161,
  number: 1,
  title: ['1 号柜 · 神庙奠基藏品', 'Case 1 · Temple foundation deposits'],
}
const gate = art.find((w) => w.id === 1880)
const side = views.cl010008070.find((v) => v.file.endsWith('-7'))
export const courtPhotos = [
  [
    'court327',
    ['神庙北庭 · 2020 年', 'North court · 2020'],
    zone.credit,
    'https://collections.louvre.fr/media/room_image/CD201348.jpg',
    [[1878, 89.2, 40.6]],
  ],
  [
    'stairs327',
    ['塞拉比斯神庙门框与卧狮', 'Serapeum doorway and lion'],
    gate.credit,
    gate.source,
    [
      [1880, 14, 61],
      [1881, 52, 34.1],
    ],
  ],
  ['alcove327', ['卢克索的狒狒', 'Baboons of Luxor'], side.credit, side.source, [[1879, 55, 47]]],
]
export function courtSight(p, w) {
  if (!w.northCourt) return true
  if (p.zone && p.zone !== zone) return false
  if (w.id === 1880) return true
  const a = p.x - X,
    b = p.z - Z
  if (b > 9.06 !== w.t > 9.06) {
    const s = a + ((w.s - a) * (9.06 - b)) / (w.t - b)
    if (Math.abs(s - axis) > 1.16) return false
  }
  return w.id !== 1881 || b >= start
}
