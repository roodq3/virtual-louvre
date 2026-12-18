import { findRoom, unit } from '../../core/palace.js'
import art from './louisArt.json' with { type: 'json' }

export const louisZone = findRoom('602', 1),
  louisOrigin = [722.7 * unit, 193.9 * unit],
  floor602 = 0.026
const [X, Z] = louisOrigin
// Coordinates in metres relative to the northwest map corner. Projection
// from the portrait gives the locations and yaw in research/602-depth.csv.
// Geometry is centred on each item's measured bounding box. A separate
// gaze height keeps the box and its table independently selectable.
const stations = [
  ['hanging', 4.436, 3.011, 0.778, 0, 4.47, 4.51],
  ['portrait', 7.54, 3.0335, 0.856, 0, 7.54, 4.767],
  ['hanging', 10.76, 2.997, 0.778, 0, 10.56, 4.525],
  ['case', 10.856, 0.589, 1.124, 0, 12.683, 2.515, 0.911],
  ['case', 4.372, 0.5985, 1.086, 0, 5.315, 3.709, 0.914],
  ['sofa', 7.547, 0.606, 1.298, 0, 7.367, 3.73, 0.793],
  ['seat', 4.065, 0.591, 2.262, 29.384, 4.96, 3.971, 0.764],
  ['seat', 6.01, 0.5935, 1.41, -3.871, 5.99, 3.881, 0.799],
  ['seat', 9.401, 0.5935, 1.397, -4.249, 9.136, 3.867, 0.799],
  ['seat', 10.765, 0.591, 2.646, -43.186, 9.867, 4.05, 0.786],
  ['wardrobe', 0.493, 1.13, 6.242, 90, 2.996, 6.31, 1.237],
  ['table', 0.79, 0.41, 9.539, 90, 2.664, 9.464, 0.709],
  ['box', 0.79, 1.0415, 9.539, 90, 2.204, 9.92, 1.067],
  ['ceiling', 7.54, 7.039, 7.235, 0, 10.982, 9.27],
  ['hanging', 7.54, 2.68, 13.685, 180, 7.54, 11.872, 3.49],
  ['stand', 11.163, 0.921, 13.235, 180, 11.16, 10.897, 1.43],
  ['stand', 3.948, 0.915, 13.295, 180, 3.936, 10.847, 1.422],
  ['drawer', 7.54, 0.525, 13.259, 180, 7.5, 11.85, 0.672],
  ['commode', 9.31, 0.4285, 13.225, 180, 9.4, 11.959, 0.595],
]
const cohorts = [
  [2178, 2179],
  [2181, 2182, 2183, 2184],
  [2190, 2191],
]
export const louis = art.map((w) => {
  const [wall, s, y, t, degrees, a, b, aim = y] = stations[w.id - 2175]
  const angle = (degrees * Math.PI) / 180
  // The compact measurements in INV 2628 do not describe the architectural span.
  // Preserve them separately. OA 5469 has independent body and stand measurements.
  const ceiling = wall === 'ceiling'
  return {
    ...w,
    ...(w.id === 2190 ? { width: 1.01, depth: 0.515 } : {}),
    ceiling,
    louis: true,
    zone: louisZone,
    wall,
    s,
    t,
    x: X + s,
    z: Z + t,
    y: y + floor602,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: ceiling ? 9.122 : (w.fw ?? w.length ?? w.width),
    fh: ceiling ? 9.122 : (w.fh ?? w.height),
    cohort: cohorts.find((ids) => ids.includes(w.id)),
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(aim + floor602 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const dais = [7.54, 8.215, 2.42, 3.135]
export const louisCuts = [
  dais,
  [7.54, 13.342, 4.154, 0.43],
  [14.842, 2.81, 0.168, 1.312],
  [14.842, 11.4, 0.168, 1.312],
  [7.54, 2.06, 4.578, 1.341],
  [0.68, 8.33, 0.647, 4.527],
  [0.202, 2.81, 0.168, 1.312],
  // The photographed doorway has a narrower reveal than the circulation
  // band on the floor plan. Keep the walking surface inside the jambs.
  [0.312, 0.682, 0.306, 0.126],
  [2.474, 0.682, 0.364, 0.126],
  [12.89, 0.682, 0.239, 0.126],
  [14.84, 0.682, 0.201, 0.126],
  [0.312, 13.779, 0.306, 0.126],
  [2.474, 13.779, 0.364, 0.126],
  [12.89, 13.779, 0.239, 0.126],
  [14.84, 13.779, 0.201, 0.126],
]
export function louisSight(p, w) {
  if (p.zone && p.zone !== louisZone) return false
  if (w.ceiling || w.wall === 'seat' || w.wall === 'sofa' || w.wall === 'box') return true
  return (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > 0
}

export const louisPhotos = [
  [
    'royal602',
    ['路易十四与戈布兰挂毯 · 2019', 'Louis XIV and the Gobelins tapestries · 2019'],
    'Tangopaso · Public domain · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=76112192',
    [
      [2175, 61.46, 42.36],
      [2176, 74.9, 41.81],
      [2177, 92.29, 40.83],
      [2178, 95.03, 57.765],
      [2179, 60.689, 56.013],
      [2180, 74.041, 57.008],
      [2181, 56.889, 56.771],
      [2182, 66.619, 56.439],
      [2183, 83.31, 57.434],
      [2184, 90.341, 58.381],
      [2185, 33.913, 50.663],
      [2186, 17.862, 56.534],
      [2187, 18.004, 54.167],
    ],
  ],
  [
    'ceiling602',
    ['布隆代尔的天顶画 · 2019', 'Blondel’s ceiling · 2019'],
    'Sandra Soster · CC BY-SA 4.0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=122599317',
    [
      [2188, 40.6, 32.15],
      [2189, 75, 71.69],
      [2190, 46.17, 78.2],
      [2192, 71, 83.43],
      [2193, 56.6, 82.18],
    ],
  ],
  [
    'parnassus602',
    ['《帕尔纳索斯山》与两件高足柜 · 2014', 'Parnassus and the two cabinets on stands · 2014'],
    'MOSSOT · CC BY-SA 3.0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=33528783',
    [
      [2189, 50, 13.6],
      [2190, 11.4, 23.37],
      [2191, 87.64, 23.5],
      [2192, 50, 29.08],
    ],
  ],
  [
    'east602',
    ['肖像墙前的陈设与侧窗 · 2019', 'The portrait wall and side window · 2019'],
    'Cheng-en Cheng · CC BY-SA 2.0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=90173429',
    [
      [2175, 17.9, 22.7],
      [2176, 37.5, 30.5],
      [2177, 54.1, 29.8],
      [2178, 54.72, 51.06],
      [2180, 38.05, 51.01],
      [2182, 27.95, 51.4],
      [2183, 47.82, 50.1],
      [2184, 58.9, 51.63],
    ],
  ],
]
