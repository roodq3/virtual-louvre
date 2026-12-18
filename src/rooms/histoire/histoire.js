import { findRoom, unit } from '../../core/palace.js'
import art from './histoireArt.json' with { type: 'json' }

export const histoireZone = findRoom('601', 1),
  histoireOrigin = [722.7 * unit, 216.1 * unit],
  floor601 = 0.026
const [X, Z] = histoireOrigin,
  pi = Math.PI
// Coordinates derived from research/601-furniture.csv. Keep the scale and
// surface offset of each individual object intact. Centre the two long walls
// as a pair on the plan. Only the free-standing case uses fractional depth.
export const audience = 0.679,
  arms = 7.205
const centreCase = audience + (arms - audience) * (4.835 / 8.306)
const stations = [
  // wall category, measured x, centre y, distance to hanging, yaw, eye x/z, optional gaze height
  ['hanging', 6.685, 4.774 - 3.61 / 2, 0, pi, 8.56, 3.798],
  ['hanging', 10.051, 2.989, 0, pi, 10.25, 4.18],
  ['hanging', 3.318, 2.954, 0, pi, 4.394, 4.149],
  ['column', 10.939, 1.595, 0.393, pi, 11.85, 4.15, 1.93],
  ['column', 2.391, 1.68, 0.378, pi, 2.756, 4.153, 1.91],
  ['urn', 9.055, 1.293 + 0.285, 0.441, pi, 9.669, 4.906, 1.607],
  ['urn', 6.62, 1.107 + 0.28, 0.474, pi, 8.466, 5.289, 1.435],
  ['urn', 4.048, 1.294 + 0.285, 0.383, pi, 4.954, 4.92, 1.563],
  ['casket', 6.476, 1.074, centreCase - audience, 0, 5.403, 4.443],
  ['hanging', 7.09, 5.533 - 5.25 / 2, 0, 0, 9.327, 4.795, 3.575],
  ['column', 2.615, 1.68, 0.415, 0, 2.727, 3.577, 1.81],
  ['column', 11.283, 1.68, 0.588, 0, 12.448, 3.757, 1.849],
  ['urn', 3.186, 0.182 + 0.295, 1.265, 0, 4.067, 3.37, 0.491],
  ['urn', 10.698, 0.133 + 0.295, 1.693, 0, 11.044, 3.887, 0.489],
  ['table', 6.799, 0.456, 1.011, 0, 6.307, 3.52, 0.774],
  ['bronze', 6.799, 0.912 + 0.56, 1.011, 0, 7.685, 3.332, 1.473],
  ['lacquer', 9.026, 0.58, 0.421, 0, 9.662, 3.537, 0.721],
  ['ceiling', 6.961, 7.232, (arms - audience) / 2, 0, 10.511, 4.518],
  ['cove', 6.961, 6.645, 0.724, 0, 8.937, 4.351, 6.731],
]
const cohorts = [
  [2199, 2201],
  [2204, 2205],
  [2206, 2207],
]
export const histoire = art.map((w) => {
  const [wall, x0, h, d, angle, a, b, aim = h] = stations[w.id - 2194]
  const s = x0 + 0.579,
    t = angle === pi ? arms - d : audience + d,
    ceiling = wall === 'ceiling' || wall === 'cove'
  const fw = wall === 'ceiling' ? 10.19 : wall === 'cove' ? 2.69 : (w.length ?? w.width ?? w.diameter)
  const fh = wall === 'ceiling' ? 3.478 : wall === 'column' ? 2 * h : w.height
  return {
    ...w,
    zone: histoireZone,
    histoire: true,
    wall,
    ceiling,
    fw,
    fh,
    s,
    t,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    x: X + s,
    z: Z + t,
    y: h + floor601,
    cohort: cohorts.find((group) => group.includes(w.id)),
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(aim + floor601 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const histoireCuts = [
  [6.476 + 0.579, centreCase, 0.493, 0.412],
  [7.54, 1.57, 4.916, 1.173],
  [7.54, 6.636, 4.916, 0.685],
  [0.191, 3.756, 0.172, 1.33],
  [12.255, 7.272, 0.137, 0.126],
  [14.861, 7.272, 0.187, 0.126],
  [0.312, 0.537, 0.31, 0.13],
  [2.413, 0.537, 0.3, 0.13],
  [12.787, 0.537, 0.371, 0.13],
  [14.84, 0.537, 0.201, 0.13],
]
export function histoireSight(p, w) {
  if (p.zone && p.zone !== histoireZone) return false
  return w.wall !== 'hanging' || (p.z - w.z) * w.nz > 0
}
const pd = 'Tangopaso · Public domain · Wikimedia Commons'
export const histoirePhotos = [
  [
    'arms601',
    ['盾徽挂毯与斑岩器 · 2019', 'Arms and porphyry · 2019'],
    pd,
    'https://commons.wikimedia.org/?curid=78729180',
    [
      [2194, 44.48, 47.92],
      [2195, 18.85, 44.17],
      [2196, 62.29, 51.81],
      [2197, 9.54, 61.52],
      [2198, 68.1, 55.6],
      [2199, 30.21, 64.31],
      [2200, 48.13, 66.11],
      [2201, 61.25, 64.03],
      [2202, 74.79, 71.94],
      [2212, 52.24, 4.67],
    ],
  ],
  [
    'audience601',
    ['路易十四接见基吉枢机 · 2019', 'The Audience of Cardinal Chigi · 2019'],
    pd,
    'https://commons.wikimedia.org/?curid=78729201',
    [
      [2202, 7.5, 80.56],
      [2203, 59.79, 53.75],
      [2204, 26.2, 66],
      [2205, 87.1, 64.04],
      [2206, 22.92, 80.97],
      [2207, 76.56, 89.44],
      [2208, 43.85, 81.39],
      [2209, 44.27, 70.56],
      [2210, 65.63, 79.86],
      [2211, 12.3, 4.7],
      [2212, 44.4, 10.5],
    ],
  ],
]
