import { unit, findRoom } from '../../core/palace.js'
import data from './vernetArt.json' with { type: 'json' }

export const vernetZone = findRoom(642, 1)
export const vernetOrigin = [880.7 * unit, 337.9 * unit]
const [X, Z] = vernetOrigin,
  q = Math.PI / 2
// Clockwise around the room, starting to the left of its eastern entrance.
// k=-1 is the panel only visible in the museum's full-room photograph.
export const medals = [
  [0, 9.867, 4.181, 7.493, -q, 0.95, 0.65],
  [1, 8.168, 4.181, 8.813, 2 * q, 2.6, 0.65],
  [2, 5.014, 4.181, 8.813, 2 * q, 1.75, 0.65],
  [-1, 1.859, 4.181, 8.813, 2 * q, 2.6, 0.65],
  [3, 0.154, 4.181, 7.493, q, 0.95, 0.65],
  [4, 0.154, 4.181, 1.71, q, 0.95, 0.65],
  [5, 5.04, 4.181, 0.155, 0, 1.5, 0.65],
  [6, 9.867, 4.181, 1.71, -q, 0.95, 0.65],
]
// Table centre, widths, top of plinth and upper rail. Long sides run north–south.
export const cases = [
  [1, 6.68, 5.47, 0.89, 2.53, 0.968, 2.22],
  [4, 3.97, 5.47, 0.91, 2.53, 0.968, 2.22],
  [8, 3.93, 1.94, 0.88, 0.84, 0.955, 2.22],
  [12, 7.96, 2.74, 0.78, 1.14, 0.955, 2.08],
]
export const vernetCuts = [
  ...cases.map(([, x, z, w, d]) => [x, z, w / 2, d / 2]),
  [1.866, 8.47, 1.384, 0.442],
  [8.16, 8.47, 1.384, 0.442],
  [5.02, 8.809, 1.668, 0.131],
  ...[0.43, 9.58].flatMap((x) => [
    [x, 7.492, 0.41, 0.71],
    [x, 1.709, 0.41, 0.78],
  ]),
  ...[0.17, 9.84].flatMap((x) => [3.232, 6.648].map((z) => [x, z, 0.167, 0.375])),
  ...[1.53, 5.01, 8.47].map((x) => [x, 0.24, 0.91, 0.24]),
]
// Object reference x,z and lower bearing height, face, inspection position, case.
// Relative order from the case label, July 2019. The fourth position is vacant.
const amulets = [
  [8.868, 0.793],
  [8.735, 0.785],
  [8.874, 0.682],
  [8.738, 0.684],
  [8.864, 0.561],
  [8.789, 0.563],
  [8.853, 0.487],
  [8.935, 0.485],
  [8.913, 0.445],
  [8.787, 0.486],
  [8.742, 0.486],
]
const layout = [
  [5, 4.48, 6.574, 0, 5, 4.44],
  [5.014, 8.813, 4.181, 2 * q, 5.1, 4.52],
  [3.779, 2.196, 0.955, q, 5.074, 2.237, 8],
  [3.85, 1.924, 1.002, q, 5.254, 1.942, 8],
  [4.087, 1.73, 0.955, q, 5.137, 1.658, 8],
  [3.943, 6.272, 0.968, q, 5.283, 6.298, 4],
  [3.982, 5.712, 0.968, -q, 2.605, 5.718, 4],
  [3.977, 5.188, 0.968, q, 5.317, 5.162, 4],
  [3.974, 4.662, 0.968, -q, 2.674, 4.535, 4],
  [6.705, 6.203, 0.968, -q, 5.364, 6.171, 1],
  [6.692, 5.573, 1.183, q, 7.94, 5.616, 1],
  [6.683, 5.107, 1.006, q, 7.915, 5.053, 1],
  [6.672, 4.568, 0.968, q, 7.831, 4.556, 1],
  [7.96, 2.401, 0.955, q, 8.748, 2.346, 12],
  [7.962, 2.739, 0.955, q, 8.81, 2.68, 12],
  [7.94, 3.054, 0.955, q, 8.86, 3.137, 12],
  ...amulets.map(([x, y]) => [x, 8.34, y + 1.07, 2 * q, x, 7.712, 3]),
]
export const vernet = data.map((w, k) => {
  const [s, t, base, angle, a, b, cab] = layout[k]
  // Museum measurements follow the object's own axes. Display extents
  // follow the mount, including the sideways serpent and upright scarab.
  const horizontal = w.id === 1918 || w.id === 1925
  const fh =
    w.id === 1917 ? 0.424 : w.id === 1918 ? w.width : w.id === 1919 || w.id === 1924 ? w.length : w.height
  const fw = k === 1 ? 1.75 : horizontal ? w.length : w.width
  const y = base + (cab && cab !== 3 ? fh / 2 : 0)
  return {
    ...w,
    ramesside: true,
    vernet: true,
    zone: vernetZone,
    ramCase: cab,
    ceiling: k === 0,
    x: X + s,
    z: Z + t,
    s,
    t,
    y,
    angle,
    fw,
    fh,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: 'vernet-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function vernetSight(p, w) {
  if (p.zone && p.zone !== vernetZone) return false
  if (!w.ramCase) return true
  if (w.ramCase === 3) return p.z - Z < 8.11 && Math.abs(p.x - X - w.s) < 1.38
  const x = p.x - X,
    z = p.z - Z
  // Case lighting bars and the adjacent rows of figures block longer shots.
  return Math.hypot(x - w.s, z - w.t) < 2.75
}
const commons = (id) => 'https://commons.wikimedia.org/?curid=' + id
const rama = 'Rama · 2019 · CC BY-SA 3.0 FR · Wikimedia Commons'
export const vernetPhotos = [
  [
    'vernet642',
    ['石碑与神龛 · 2019 年', 'Stelae and shrines · 2019'],
    vernetZone.credit,
    'https://collections.louvre.fr/media/room_image/_MG_6562.jpg',
    [
      [1903, 48.2, 16.8],
      [1911, 36.65, 51.9],
      [1912, 43.45, 55.5],
      [1913, 49.4, 58.2],
      [1914, 55.9, 62.7],
      [1907, 59.9, 51.4],
      [1908, 65.5, 52.5],
      [1909, 69.2, 53.6],
      [1910, 74.3, 52.3],
    ],
  ],
  [
    'hall642',
    ['东拱门与藻井 · 2019 年 3 月', 'East arch and painted ceiling · March 2019'],
    'Tangopaso · 2019 · Public domain · Wikimedia Commons',
    commons(78663774),
    [
      [1902, 50, 8.1],
      [1903, 85.1, 34.7],
      [1905, 61.8, 72.2],
      [1915, 6.1, 81.9],
      [1916, 8.8, 79.4],
      [1917, 11.7, 80.7],
    ],
  ],
  [
    'royal642',
    ['8 号柜 · 王室木雕', 'Case 8 · Royal figures in wood'],
    rama,
    commons(81237104),
    [
      [1904, 37.45, 71.53],
      [1905, 54.4, 47],
      [1906, 73.73, 72.5],
    ],
  ],
  [
    'apis642',
    ['3 号柜 · 2019 年 7 月', 'Case 3 · July 2019'],
    rama,
    commons(86871329),
    [
      [1918, 29.9, 13],
      [1919, 49.9, 14.6],
      [1920, 29.8, 29.6],
      ['cl010009353', 36.2, 33.6],
      [1921, 49.6, 31.5],
      [1922, 33, 49],
      [1923, 41.5, 48.5],
      [1924, 34, 57.9],
      [1925, 21.2, 57.8],
      [1926, 25.2, 60.8],
      [1927, 43, 58.7],
      [1928, 48.3, 58.3],
    ],
  ],
]
