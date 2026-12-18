import { findRoom, unit } from '../../core/palace.js'
import art from './cabinet613Art.json' with { type: 'json' }
export const cabinet613Zone = findRoom('613', 1)
export const cabinet613Origin = [789.1 * unit, 156.7 * unit]
export const floor613 = 0.023,
  rail613 = 4.62,
  half613 = 2.731,
  ceiling613 = 4.975
const [X, Z] = cabinet613Origin,
  q = Math.PI / 2
// Inset the inside faces into the solid partition on each side. This
// leaves the plan's adjacent rooms, doorway ends and walkable raster alone.
export function dress613(p) {
  let out
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i],
      z = p[i + 1]
    const left = (x === 785.9 && z === 156.7) || (x === 785.7 && z === 163.1)
    const right = (x === 792.5 && z === 158.7) || (x === 792.3 && z === 162.9)
    if (!left && !right) continue
    out ??= p.slice()
    out[i] = 789.1 + ((left ? -1 : 1) * (half613 + 0.022)) / unit
  }
  return out ?? p
}
// East and south offsets from the midpoint of the north wall, support
// height and yaw. Then the observation point, fractional aim height,
// optional offset along the front edge, and distance towards the visitor.
const places = [
  [0, 3.13, ceiling613, 0, 0.2, 5.88, 0],
  [-0.035, 0.047, 1.016, 0, -0.53, 5.68, 0.52],
  [-2.681, 2.547, 1.005, q, -0.274, 5.658, 0.54],
  [-2.387, 2.612, 0, q, -1.28, 5.17, 0.714],
  [-2.395, 2.921, 0.875, q, -1.36, 5.38, 0.56],
  [-2.395, 2.3, 0.875, q, -1.352, 5.087, 0.48],
  [-0.053, 0.342, 0, 0, -1.484, 5.34, 0.83],
  [-0.053, 0.323, 0.815, 0, -0.419, 5.26, 0.46],
  [2.479, 3.158, 0, -q, 1.86, 5.411, 0.946],
  [2.663, 3.158, 1.21, -q, 1.175, 5.426, 0.64],
  [2.463, 2.609, 1.21, -q, 1.36, 5.159, 0.47],
  [2.444, 3.149, 1.21, -q, 1.408, 5.34, 0.46],
  [2.465, 3.694, 1.21, -q, 1.382, 5.28, 0.42],
  [2.656, 3.158, 0.018, -q, 1.09, 4.98, 0.39],
  [2.161, 2.765, 0.018, -q, 1.951, 5.327, 0.66],
  [2.156, 3.547, 0.018, -q, 1.894, 5.268, 0.68],
  [1.685, 3.495, 0.018, -1.09, 1.113, 5.368, 0.68],
  [0.782, 1.468, 0, 0.16, 1.126, 5.14, 0.986],
  [-0.416, 3.415, 0, -0.318, -0.645, 5.41, 0.88, 0, 0.489],
  [-0.994, 3.202, 0.82, -0.318, -0.968, 5.334, 0.48],
  [-0.096, 2.504, 0, -0.318, -0.38, 5.258, 0.877, 0, -0.218],
  [1.368, 2.496, 0, -0.462, 0.243, 5.29, 0.852, 0, -0.238],
  [-2.221, 3.91, 0, 1.296, -0.751, 5.4, 0.831, 0, -0.249],
  [-2.236, 1.209, 0, 1.447, -0.444, 5.076, 0.839, 0, -0.249],
  [-1.238, 0.427, 0, 0.068, -1.079, 5.08, 0.82, 0, -0.249],
  [1.103, 0.431, 0, -0.091, 0.353, 5.107, 0.816, 0, -0.249],
]
export const cabinet613 = art.map((w, i) => {
  const [s, t, h, angle, u, v, lift, side = 0, front = 0] = places[i]
  const foot = h + floor613,
    x = X + s,
    y = foot + lift * w.height,
    z = Z + t,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const dx = u - s - nx * front - nz * side,
    dz = v - t - nz * front + nx * side
  return {
    ...w,
    cabinet613: true,
    zone: cabinet613Zone,
    s,
    t,
    angle,
    foot,
    x,
    y,
    z,
    nx,
    nz,
    fw: w.width,
    fh: w.height,
    wall:
      i === 0
        ? 'overhead'
        : i === 1 || i === 6 || i === 7 || i >= 24
          ? 'north'
          : i <= 5 || i === 22 || i === 23
            ? 'left'
            : i <= 16
              ? 'right'
              : 'central',
    ...(i === 0 && { ceiling: true }),
    view: [X + u, Z + v, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
})
export const cabinet613Cuts = [[0, rail613 / 2, half613, rail613 / 2]]
export function cabinet613Sight(p) {
  return (!p.zone || p.zone === cabinet613Zone) && p.z > Z + rail613 && Math.abs(p.x - X) < half613 + 0.09
}
const pd = 'Tangopaso · Wikimedia Commons · Public domain'
const mirror = art.find((w) => w.id === 2333)

export const cabinet613Photos = [
  [
    'east613',
    ['写字桌和壁炉 · 2019', 'Writing tables and fireplace · 2019'],
    pd,
    'https://commons.wikimedia.org/?curid=78729508',
    [
      [2324, 39.06, 4.44],
      [2325, 18.23, 40.56],
      [2330, 16.67, 74.86],
      [2331, 14.17, 69.86],
      [2332, 86.88, 71.25],
      [2333, 76.46, 11.11],
      [2334, 68.54, 61.53],
      [2335, 74.58, 61.39],
      [2336, 83.96, 61.67],
      [2339, 81.35, 90.97],
      [2340, 67.6, 81.25],
      [2341, 40.21, 78.61],
      [2342, 43.75, 86.67],
      [2343, 22.4, 85.97],
      [2344, 23.96, 78.47],
      [2345, 55.62, 76.11],
      [2349, 27.6, 73.47],
    ],
  ],
  [
    'west613',
    ['天顶画和红漆柜 · 2019', 'Ceiling painting and red commode · 2019'],
    pd,
    'https://commons.wikimedia.org/?curid=78729467',
    [
      [2324, 50.52, 4.22],
      [2325, 87.5, 44.45],
      [2326, 33.65, 41.17],
      [2327, 36.25, 71.48],
      [2328, 31.35, 65.23],
      [2329, 40.0, 64.53],
      [2330, 91.46, 68.59],
      [2331, 98.75, 65.47],
      [2341, 94.17, 75.94],
      [2342, 61.25, 79.22],
      [2343, 49.79, 72.03],
      [2344, 73.54, 73.12],
      [2346, 8.02, 74.22],
      [2347, 53.96, 67.66],
      [2348, 79.17, 68.05],
    ],
  ],
  [
    'mirror613',
    ['壁镜与炉背板 · 2020', 'Mirror and fireback · 2020'],
    mirror.credit,
    mirror.source,
    [
      [2332, 64, 72],
      [2333, 50, 21],
      [2334, 33, 66],
      [2336, 64, 66],
      [2337, 48, 80],
      [2338, 37, 89],
      [2339, 60, 89],
    ],
  ],
  [
    cabinet613Zone.id,
    ['壁炉一侧 · 2021', 'Fireplace wall · 2021'],
    cabinet613Zone.credit,
    cabinet613Zone.img,
    [
      [2325, 23.89, 27.2],
      [2327, 4.11, 70.6],
      [2328, 2.32, 51.0],
      [2330, 26.42, 54.6],
      [2331, 26.74, 46.8],
      [2332, 77.37, 43.8],
      [2333, 77.68, 13.6],
      [2334, 68.32, 36.6],
      [2336, 82.95, 36.4],
      [2337, 74.42, 56.0],
      [2339, 78.32, 70.4],
      [2342, 54.32, 68.6],
      [2343, 47.89, 52.8],
      [2344, 31.26, 67.6],
      [2348, 12.63, 54.2],
      [2349, 37.89, 54.4],
    ],
  ],
]
