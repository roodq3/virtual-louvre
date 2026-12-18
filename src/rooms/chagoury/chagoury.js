import { findRoom, unit } from '../../core/palace.js'
import art from './chagouryArt.json' with { type: 'json' }

export const chagouryZone = findRoom('606', 1),
  chagouryOrigin = [695.1 * unit, 151.9 * unit]
export const floor606 = 0.025,
  centre606 = 6.825,
  width606 = 8.2
const [X, Z] = chagouryOrigin,
  q = Math.PI / 2
// Local metres from the NW corner of the main walk polygon. An observation
// point is independent of the centre of the object's bounding volume.
const stations = [
  ['north', 6.825, 2.325, 0.19, 0, 6.62, 1.835, 3.44],
  ['west', 2.875, 3.0675, 2.31, q, 5.39, 2.46, 2.89],
  ['north', 5.18, 0.925, 0.465, 0, 5.14, 2.12, 1.26],
  ['north', 8.47, 0.915, 0.39, 0, 8.07, 2.16, 1.24],
  ['north', 6.825, 2.32, 0.47, 0, 6.83, 1.863, 2.37],
  ['north', 6.825, 0.45, 0.69, 0, 6.12, 1.75, 0.65],
  ...[-0.704, 0.704].map((a) => ['north', 6.825 + a, 2.125, 0.47, 0, 6.825 + a, 1.7, 2.14]),
  ...[0.737, -0.737].map((a) => ['west', 2.977, 2.12, 2.31 + a, q, 4.02, 2.31 + a, 2.145]),
  ['centre', 6.67, 3.12, 3.06, 0, 7.4, 4.7, 3.14],
  ...[0.415, -0.415].map((a) => ['west', 3.086, 1.43, 2.31 + a, q, 4.04, 2.31 + 1.37 * a]),
  ['west', 3.086, 1.565, 2.31, q, 4.131, 2.22, 1.62],
  ['west', 3.208, 0.195, 2.814, q, 4.05, 3.062, 0.21],
  ['west', 3.542, 0.6, 2.31, q, 4.765, 2.36, 0.693],
  ['west', 3.234, 0.55, 3.794, 1.85, 4.56, 4.13, 0.696],
  ['west', 3.234, 0.55, 0.866, 1.279, 4.41, 1.396, 0.696],
  ['centre', 6.664, 0.3835, 3.395, 0, 7.121, 4.98, 0.6],
  ['centre', 6.36, 0.8145, 3.513, 0, 6.25, 4.48, 0.828],
  ['centre', 6.83, 0.525, 2.48, -0.135, 5.622, 3.14, 0.815],
  ['centre', 8.93, 0.3725, 3.572, -0.121, 8.27, 4.72, 0.46],
  ['east', 10.101, 1.3275, 0.385, 0, 9.267, 2.19, 1.691],
  ['east', 10.41, 1.01, 2.21, -q, 8.644, 2.01, 1.142],
  ['west', 2.848, 2.89, 3.694, q, 5.051, 4.58, 2.83],
  ['west', 2.848, 2.89, 0.806, q, 4.73, 1.41, 2.78],
  ['north', 3.583, 2.89, 0.145, 0, 4.51, 2.69, 2.818],
  ['north', 10.067, 2.89, 0.145, 0, 8.83, 2.562, 3.346],
]
export const chagourySets = [
  [2108, 2109],
  [2110, 2111],
  [2113, 2114],
  [2118, 2119],
  [2126, 2127, 2128, 2129],
]
export const chagoury = art.map((w) => {
  const [wall, s, y, t, angle, a, b, focus = y] = stations[w.id - 2102]
  return {
    ...w,
    chagoury: true,
    zone: chagouryZone,
    wall,
    s,
    t,
    x: X + s,
    y: y + floor606,
    z: Z + t,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width ?? w.length,
    fh: w.id === 2105 ? 1.83 : w.height,
    cohort: chagourySets.find((ids) => ids.includes(w.id)),
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(focus + floor606 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const chagouryCuts = [
  [1.434, 2.131, 1.43, 2.131],
  [12.216, 2.131, 1.43, 2.131],
  [6.825, 0.195, 2.41, 0.176],
  [5.18, 0.455, 0.422, 0.288],
  [8.47, 0.39, 0.422, 0.206],
  [6.825, 0.69, 0.784, 0.32],
  [3.24, 2.322, 0.504, 0.903],
  [3.234, 3.794, 0.408, 0.373],
  [3.234, 0.866, 0.408, 0.373],
  [6.664, 3.395, 0.771, 0.521],
  [6.83, 2.48, 0.337, 0.286],
  [8.93, 3.572, 0.423, 0.307],
  [10.101, 0.385, 0.365, 0.194],
  [10.41, 2.21, 0.404, 0.8],
]
export function chagourySight(p, w) {
  if (p.zone && p.zone !== chagouryZone) return false
  const x = p.x - X,
    z = p.z - Z
  if (z > 4.27 && w.t < 4.27) {
    const h = w.s + ((x - w.s) * (4.27 - w.t)) / (z - w.t)
    if (h < 2.83 || h > 10.82) return false
  }
  return w.wall === 'centre' || (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > -0.02
}
const commons = 'https://commons.wikimedia.org/?curid='
export const chagouryPhotos = [
  [
    'chagoury606',
    ['沙古里厅 · 2021', 'Salon Chagoury · 2021'],
    chagouryZone.credit,
    'https://collections.louvre.fr/media/room_image/_ES_6022-Panorama.jpg',
    [
      [2102, 76.3, 12],
      [2103, 26, 12],
      [2104, 57.1, 57.6],
      [2105, 84.6, 56.4],
      [2106, 68.3, 42.2],
      [2107, 68, 74.8],
      [2112, 41.9, 17.2],
      [2117, 30.6, 69.7],
      [2118, 13.1, 74.8],
      [2119, 38.2, 68],
      [2120, 42.1, 79.9],
      [2121, 36.3, 76.1],
      [2122, 48.7, 71],
      [2123, 79, 82.3],
      [2126, 11.1, 36.4],
      [2127, 37.2, 43.1],
      [2128, 46.3, 40.4],
    ],
  ],
  [
    'fire606',
    ['壁炉与铜像 · 2021', 'Fireplace and bronze · 2021'],
    chagouryZone.credit,
    'https://collections.louvre.fr/media/cache/original/0000000021/0000115479/0001113413_OG.JPG',
    [
      [2103, 49.6, 18.5],
      [2110, 30.7, 54.4],
      [2111, 68, 54.7],
      [2113, 38.7, 67.1],
      [2114, 60.5, 67.1],
      [2115, 49.2, 63.5],
      [2116, 33.4, 87.5],
      [2118, 9, 77],
      [2119, 91, 77],
      [2126, 11, 42],
      [2127, 87.7, 42],
    ],
  ],
  [
    'alcove606',
    ['三面镜木饰 · 2014', 'Three mirrored bays · 2014'],
    'MOSSOT · CC BY-SA 3.0 · Wikimedia Commons',
    commons + '33409010',
    [
      [2102, 59, 16],
      [2104, 32, 69],
      [2105, 81, 69],
      [2106, 59.1, 51],
      [2108, 49.2, 56.5],
      [2109, 69.3, 56.5],
      [2107, 60, 87],
      [2128, 10, 41],
    ],
  ],
  [
    'clock606',
    ['挂钟与落地钟 · 2016', 'Two clocks · 2016'],
    'Faqscl · CC BY-SA 4.0 · Wikimedia Commons',
    commons + '49541733',
    [
      [2106, 25.8, 41],
      [2124, 48.6, 54.5],
      [2129, 47, 31],
      [2112, 63, 23],
      [2120, 48, 74],
    ],
  ],
  [
    'bureau606',
    ['选帝侯的书桌 · 2019', 'The Elector’s desk · 2019'],
    'Cheng-en Cheng · CC BY-SA 2.0 · Wikimedia Commons',
    commons + '90173426',
    [
      [2125, 82.1, 62.2],
      [2124, 61, 46.7],
      [2129, 59.5, 30],
      [2112, 78.3, 21.3],
      [2123, 47, 89.4],
      [2120, 63.9, 77],
      [2121, 66.8, 71.2],
      [2122, 50.2, 70],
      [2104, 22.6, 57],
      [2105, 51.2, 56.6],
    ],
  ],
]
