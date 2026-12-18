import { findRoom, unit } from '../../core/palace.js'
import art from './green612Art.json' with { type: 'json' }
export const green612Zone = findRoom('612', 1)
export const green612Origin = [780.3 * unit, 156.7 * unit]
export const floor612 = 0.023,
  rail612 = 3.91,
  half612 = 2.59
const [X, Z] = green612Origin,
  q = Math.PI / 2
// Coordinates from the centre of the long north wall. The 2018 photographs
// show the side chairs turned towards the visitor, unlike the later room view.
// x, depth, bottom, rotation, visitor x, visitor depth, aim / object height.
const placement = [
  [0, 0.051, 0.948, 0, 0.7, 5.16, 0.46],
  [-2.55, 0.74, 0.948, q, 0.31, 4.49, 0.46],
  [2.55, 0.74, 0.948, -q, -0.46, 4.45, 0.46],
  [0.03, 0.399, 0, 0, 0.16, 4.37, 0.83],
  [-0.251, 0.332, 0.936, 0, -0.42, 4.35, 0.45],
  [0.303, 0.326, 0.936, 0, 0.64, 4.35, 0.45],
  [-2.319, 2.86, 0, q, -1.95, 4.56, 0.99],
  [-2.456, 2.86, 2.24, q, -0.5, 4.6, 0.49],
  [2.44, 2.846, 0, -q, 1.68, 4.42, 0.945],
  [2.429, 2.846, 1.09, -q, 0.74, 4.44, 0.69],
  [2.132, 2.644, 0, -1.29, 2.21, 4.54, 0.76],
  [2.143, 3.095, 0, -1.31, 1.5, 4.39, 0.45],
  [1.64, 2.89, 0, -1.12, 0.64, 4.52, 0.58],
  [0.073, 2.916, 2.45, 0, 0.11, 5.62, 0.34],
  [-1.36, 2.745, 0, 0.11, -1.33, 4.4, 0.97],
  [1.226, 0.492, 0, -0.088, 1.14, 4.36, 0.85],
  [-2.09, 1.224, 0, 1.55, -0.52, 4.43, 0.855],
  [2.12, 1.502, 0, -1.169, 0.32, 4.46, 0.819],
  [-1.174, 0.541, 0, 0.1, -1.169, 4.4, 0.85],
  [2.071, 0.537, 0, -0.39, 2.043, 4.42, 0.85],
  [-1.397, 1.544, 0, -0.066, -1.44, 4.48, 0.8],
  [0.869, 1.962, 0, 0.21, 1.21, 4.38, 0.78],
  [0.023, 2.348, 0, 0.44, 0.37, 4.44, 0.82],
  [-2.066, 1.898, 0, 0.022, -1.75, 4.4, 0.79],
  [-0.615, 1.441, 0, -0.14, -0.88, 4.43, 0.79],
  [1.495, 2.134, 0, -0.36, 0.64, 4.49, 0.82],
]
export const green612 = art.map((w, i) => {
  const [s, t, h, angle, u, v, aim] = placement[i]
  const x = X + s,
    z = Z + t,
    foot = h + floor612,
    y = foot + w.height * aim
  const vx = X + u,
    vz = Z + v,
    back = w.id >= 2313 ? 0.435 * w.depth : 0,
    dx = vx - x + back * Math.sin(angle),
    dz = vz - z + back * Math.cos(angle)
  return {
    ...w,
    green612: true,
    zone: green612Zone,
    s,
    t,
    x,
    y,
    z,
    angle,
    foot,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    wall:
      i === 13
        ? 'overhead'
        : i >= 14
          ? 'seating'
          : i === 1 || i === 6 || i === 7
            ? 'left'
            : i === 2 || i >= 8
              ? 'right'
              : 'north',
    view: [vx, vz, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
})
export const green612Cuts = [[0, rail612 / 2, half612, rail612 / 2]]
export function green612Sight(p, w) {
  return (!p.zone || p.zone === green612Zone) && p.z > Z + rail612 && Math.abs(p.x - X) < half612 + 0.08
}
const pd = 'Tangopaso · Wikimedia Commons · Public domain',
  wiki = (id) => 'https://commons.wikimedia.org/?curid=' + id
export const green612Photos = [
  [
    'hearth612',
    ['绿厅与壁炉 · 2018', 'Green salon and chimneypiece · 2018'],
    pd,
    wiki(67160386),
    [
      [2298, 21.67, 29.17],
      [2300, 65.62, 34.31],
      [2301, 30.83, 76.81],
      [2302, 22.6, 62.36],
      [2303, 31.25, 61.94],
      [2306, 94.38, 66.53],
      [2307, 92.71, 54.31],
      [2310, 85.73, 75.56],
      [2311, 56.04, 13.75],
      [2312, 24.58, 95.0],
      [2313, 42.71, 68.33],
      [2315, 72.92, 68.89],
      [2316, 4.69, 72.08],
      [2317, 53.33, 68.06],
      [2318, 4.48, 82.78],
      [2319, 52.08, 77.36],
      [2320, 41.67, 84.86],
      [2322, 21.46, 79.17],
      [2323, 67.29, 73.61],
    ],
  ],
  [
    'ball612',
    ['舞会挂毯与座椅 · 2018', 'The ball tapestry and seating · 2018'],
    pd,
    wiki(67160402),
    [
      [2298, 77.81, 26.25],
      [2299, 34.79, 35.0],
      [2301, 75.0, 69.86],
      [2302, 69.48, 58.75],
      [2303, 78.33, 59.03],
      [2304, 10.94, 74.03],
      [2305, 9.9, 30.83],
      [2311, 42.81, 10.14],
      [2312, 25.42, 75.69],
      [2313, 96.98, 70.14],
      [2314, 26.88, 65.83],
      [2316, 58.75, 65.56],
      [2318, 47.5, 69.31],
      [2319, 75.21, 78.75],
      [2320, 55.62, 76.81],
      [2321, 31.35, 68.89],
      [2322, 57.08, 66.94],
      [2323, 96.25, 83.47],
    ],
  ],
  [
    green612Zone.id,
    ['犀牛钟与炉架 · 2021', 'Clock and firedogs · 2021'],
    green612Zone.credit,
    green612Zone.img,
    [
      [2298, 6.11, 26.2],
      [2300, 28.0, 14.0],
      [2306, 63.16, 41.2],
      [2307, 62.95, 24.6],
      [2308, 56.11, 70.4],
      [2309, 69.37, 73.8],
      [2315, 35.47, 48.6],
      [2317, 10.21, 48.8],
      [2318, 8.21, 64.6],
      [2323, 23.16, 62.4],
    ],
  ],
  ['chair612', ['俄耳甫斯靠背椅 · 2018', 'Orpheus chair · 2018'], pd, wiki(67160418), [[2323, 52, 32]]],
  [
    'salon612',
    ['吊灯与镜框 · 2025', 'Chandelier and mirror · 2025'],
    'BCPBruno1952 · Wikimedia Commons · CC0',
    wiki(176181914),
    [
      [2311, 36, 24],
      [2307, 80, 64],
      [2310, 82, 81],
    ],
  ],
]
