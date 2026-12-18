import { findRoom, unit } from '../../core/palace.js'
import data from './henriArt.json' with { type: 'json' }

// Plan 1_129. Keep camera coordinates separate from compass coordinates.
// The two axial openings have independent centres, measured at the seams.
export const henriZone = findRoom(662, 1)
export const henriOrigin = [720.5 * unit, 326.5 * unit]
const [X, Z] = henriOrigin,
  q = Math.PI / 2
export const W = 16.51,
  D = 7.15,
  C = W / 2,
  B = D / 2,
  H = 6.54
export const south = 1.755,
  north = 10.4
export const spans = [
  [17, 3.086, 6.794],
  [19, 1.385, 3.086],
]
export const henriCuts = [
  [0.515, (1.385 + 6.794) / 2, 0.516, (6.794 - 1.385) / 2],
  ...[south - 1.111, south + 1.111].map((u) => [u, D - 0.028, 0.174, 0.182]),
  ...[north - 1.201, north + 1.201].map((u) => [u, 0.028, 0.142, 0.207]),
  [W - 0.17, B, 0.171, B],
]
// Upper entries are the centres of the apertures. The three lower entries
// have separate mounts. See the two sets of measurements in research/.
const points = [
  [C, H, B, 0, C, D - 1.13],
  [C - 6.318, H, B, 0, 2.02, D - 1.211],
  [C + 6.411, H, B, 0, 14.58, D - 1.183],
  [0.539, 0.973, 2.281, 19, 2.307, 2.32],
  [0.644, 1.332, 4.971, 17, 1.746, 4.96],
  [0.657, 0.701, 4.693, 17, 1.819, 4.679],
]
export const henri = data.map((w, i) => {
  const [s, y, t, ramCase, a, b] = points[i]
  return {
    ...w,
    henri: true,
    ramesside: true,
    ramCase,
    ceiling: i < 3,
    zone: henriZone,
    wall: 'henri-' + w.id,
    s,
    t,
    x: X + s,
    y,
    z: Z + t,
    angle: ramCase ? q : 0,
    nx: ramCase ? 1 : 0,
    nz: 0,
    fw: w.width || w.diameter,
    fh: w.height,
    fd: w.depth || w.diameter || 0.042,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function henriSight(p, w) {
  if (p.zone && p.zone !== henriZone) return false
  if (w.ceiling) return true
  return p.x > w.x && Math.hypot(p.x - w.x, p.z - w.z) < (w.ref ? 3.5 : 2.6)
}
export const henriPhotos = [
  [
    'vault662',
    ['《鸟》与镀金天顶 · 2012 年', 'The Birds and the gilded ceiling · 2012'],
    henriZone.credit,
    'https://collections.louvre.fr/media/room_image/OO120677.jpg',
    [
      [2030, 10.26, 50.46],
      [2029, 50.89, 50.55],
      [2031, 92.11, 50.73],
    ],
  ],
  [
    'bronzes662',
    ['青铜器与陶器陈列 · 2016 年', 'Bronzes and pottery · 2016'],
    'Darafsh · CC BY-SA 3.0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=51421718',
    [
      [2032, 65.11, 59.71],
      [2033, 33.32, 61.53],
      [2034, 35.96, 68.42],
    ],
  ],
]
