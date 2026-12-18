import { findRoom, unit } from '../../core/palace.js'
import art from './cressentArt.json' with { type: 'json' }
import views from './cressentViews.json' with { type: 'json' }
export const cressentZone = findRoom('604', 1),
  cressentOrigin = [719.3 * unit, 169.1 * unit],
  floor604 = 0.026,
  deck = 0.129
const [X, Z] = cressentOrigin,
  pi = Math.PI,
  q = pi / 2
// Red wall: centres read in the frontal tapestry view and checked against
// the oblique 2019 installation. Coordinates in metres, x east, z south.
const stations = [
  ['ceiling', 9.66, 7.078, 3.25, q, 15.09, 2.14],
  ['red', 9.72, 3.195, 6.368, pi, 9.37, 0.64],
  ['carpet', 9.83, deck, 4.34, pi, 9.92, 1.73],
  ['red', 12.428, deck + 0.452, 6.02, pi, 10.58, 1.687, 0.642],
  ['red', 6.897, deck + 0.4515, 5.997, pi, 8.76, 1.753, 0.624],
  ['red', 12.428, deck + 0.904 + 0.239, 6.015, pi, 12.046, 1.538],
  ['red', 6.897, deck + 0.903 + 0.239, 5.997, pi, 7.556, 1.655],
  ['red', 9.68, deck + 0.833 + 0.3725, 5.983, pi, 9.49, 1.75],
  ['red', 12.313, deck + 0.415, 3.665, pi, 12.57, 1.48, 0.785],
  ['red', 6.979, deck + 0.395, 3.686, pi, 6.853, 1.459, 0.742],
  ['blue', 1.023, 1.995, 6.207, pi, 1.363, 4.414],
  ['blue', 1.023, 0.4425, 5.995, pi, 1.368, 4.432, 0.548],
  ['blue', 0.812, 0.425, 1.951, q, 2.908, 2.102, 0.766],
  ['blue', 0.842, 1.199, 3.558, q, 2.349, 3.832],
  ['blue', 0.842, 0.412, 3.558, q, 2.289, 3.762, 0.421],
  ['red', 9.68, deck + 0.4165, 6.009, pi, 9.53, 1.562, 0.848],
]
export const cressent = art.map((w) => {
  const [wall, s, y, station, angle, a, b, focus = y] = stations[w.id - 2146]
  // Align the ensemble with the inside of the sloping south wall.
  const t = station - (wall === 'red' || wall === 'carpet' || station > 5 ? 0.116 : 0)
  return {
    ...w,
    cressent: true,
    zone: cressentZone,
    s,
    t,
    x: X + s,
    z: Z + t,
    y: y + floor604,
    wall,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    ceiling: wall === 'ceiling',
    pavement: wall === 'carpet',
    fw: w.length ?? w.width ?? 0.38,
    fh: w.height ?? w.width,
    cohort: [2151, 2152].includes(w.id) ? [2151, 2152] : undefined,
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(focus + floor604 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const cressentCuts = [
  [9.822, 4.172, 4.832, 2.125],
  [2.065, 0.389, 0.12, 0.389],
  [2.065, 5.995, 0.12, 0.487],
  [0.812, 1.951, 0.488, 1.02],
  [0.842, 3.558, 0.169, 0.526],
  [1.023, 5.879, 0.669, 0.341],
]
export function cressentSight(p, w) {
  if (p.zone && p.zone !== cressentZone) return false
  if (w.ceiling) return true
  const x = p.x - X,
    z = p.z - Z
  if ((x - 2.065) * (w.s - 2.065) < 0) {
    const through = z + ((w.t - z) * (2.065 - x)) / (w.s - x)
    if (through < 0.78 || through > 5.51) return false
  }
  return w.pavement || (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > -0.02
}
const commons = 'https://commons.wikimedia.org/?curid=',
  pd = 'Tangopaso · Public domain · Wikimedia Commons',
  front = views[art[1].ark][0]
export const cressentPhotos = [
  [
    'red604',
    ['红墙与蓝厅 · 2019', 'The red wall and blue bay · 2019'],
    pd,
    commons + '78729251',
    [
      [2147, 41.875, 40.2],
      [2148, 65.31, 90.62],
      [2149, 23.28, 72.81],
      [2150, 63.36, 67.29],
      [2151, 27.73, 63.23],
      [2152, 65, 61.56],
      [2153, 50.08, 61.35],
      [2154, 45.16, 77.5],
      [2155, 88.91, 68.54],
      [2156, 98.52, 53.65],
      [2157, 98.2, 65.83],
      [2161, 48.52, 68.23],
    ],
  ],
  [
    'wall604',
    ['挂毯下的三件家具 · 2016', 'Furniture below the tapestry · 2016'],
    front.credit,
    front.source,
    [
      [2147, 50, 44],
      [2149, 17, 73],
      [2161, 51, 73],
      [2150, 85, 73],
    ],
  ],
  [
    'desk604',
    ['书桌与文件架 · 2023', 'Writing desk and paper holder · 2023'],
    'Shonagon · CC0 · Wikimedia Commons',
    commons + '141638163',
    [
      [2158, 57.2, 70.14],
      [2159, 20, 24.77],
      [2160, 17.2, 41.9],
    ],
  ],
  [
    'clock604',
    ['云上爱神挂钟 · 2025', 'Wall clock with Cupid · 2025'],
    pd,
    commons + '158587611',
    [[2156, 46.8, 42.43]],
  ],
  [
    'commode604',
    ['玫瑰木贴面斗柜 · 2025', 'Commode with tulipwood veneer · 2025'],
    pd,
    commons + '158517347',
    [[2157, 46, 48]],
  ],
  [
    'hydra604',
    ['赫拉克勒斯与水蛇 · 2025', 'Hercules and the Hydra · 2025'],
    pd,
    commons + '158648591',
    [[2153, 51.4, 39.88]],
  ],
  [
    'ceiling604',
    ['莫泽斯的天顶画 · 2010', 'Ceiling by Mauzaisse · 2010'],
    'Chatsam · CC BY-SA 3.0 · Wikimedia Commons',
    commons + '11461577',
    [[2146, 51, 44]],
  ],
]
