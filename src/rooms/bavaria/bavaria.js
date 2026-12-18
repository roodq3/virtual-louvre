import { findRoom, unit } from '../../core/palace.js'
import art from './bavariaArt.json' with { type: 'json' }

export const bavariaZone = findRoom('603', 1),
  bavariaOrigin = [722.7 * unit, 179.3 * unit],
  floor603 = 0.026,
  deck = 0.129
const [X, Z] = bavariaOrigin,
  q = Math.PI / 2
// In metres from the NW map corner. Three measured tapestry widths constrain
// the bay. Furniture depths and their sensitivity are in research/603-depth.csv.
const stations = [
  ['ceiling', 7.54, 7.078, 4.94, 0, 11.23, 8.54],
  ['hanging', 4.509, 2.858, 0.786, 0, 4.43, 2.73],
  ['hanging', 7.74, 2.8325, 0.786, 0, 7.5, 2.73],
  ['hanging', 10.85, 2.842, 0.786, 0, 10.91, 2.73],
  ['carpet', 7.56, deck, 5.61, 0, 9.82, 8.695],
  ['case', 4.91, 0.5625, 1.139, 0, 4.773, 2.623, 0.747],
  ['case', 10.781, 0.5625, 1.048, 0, 10.946, 2.68, 0.747],
  ['console', 7.74, 0.44, 1.318, 0, 7.391, 2.734, 0.624],
  ['bust', 7.74, 0.88 + 0.3225, 1.33, 0, 7.853, 2.37, 1.304],
  ['seat', 6.141, 0.5575, 1.257, 0, 6.218, 2.69, 0.662],
  ['seat', 9.35, 0.555, 1.235, 0, 9.193, 2.68, 0.662],
  ['desk', 9.14, deck + 0.4, 4.83, q, 12.738, 4.823, deck + 0.578],
  ['desk', 6.858, deck + 0.3975, 5.92, -q, 2.456, 5.963, deck + 0.578],
]
const pairs = [
  [2167, 2168],
  [2171, 2172],
  [2173, 2174],
]
export const bavaria = art.map((w) => {
  const [wall, s, y, t, angle, a, b, focus = y] = stations[w.id - 2162]
  return {
    ...w,
    bavaria: true,
    zone: bavariaZone,
    s,
    t,
    x: X + s,
    z: Z + t,
    y: y + floor603,
    wall,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    ceiling: wall === 'ceiling',
    pavement: wall === 'carpet',
    fw: w.length ?? w.width ?? 10.94,
    fh: w.fh ?? w.height ?? w.width ?? 5.48,
    cohort: pairs.find((p) => p.includes(w.id)),
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(focus + floor603 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const bavariaCuts = [
  [7.56, 5.61, 4.572, 2.572],
  ...bavaria
    .filter((w) => ['case', 'console', 'seat'].includes(w.wall))
    .map((w) => [w.s, w.t, w.width / 2, w.depth / 2]),
]
export function bavariaSight(p, w) {
  if (p.zone && p.zone !== bavariaZone) return false
  return w.ceiling || w.pavement || w.wall === 'desk' || (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > -0.015
}
const commons = 'https://commons.wikimedia.org/?curid=',
  pd = 'Tangopaso · Public domain · Wikimedia Commons'
export const bavariaPhotos = [
  [
    'bavaria603',
    ['花神组毯与布尔家具 · 2018', 'The Triumph of Flora and Boulle furniture · 2018'],
    pd,
    commons + '68365358',
    [
      [2163, 41.64, 52.4],
      [2164, 57.73, 50.21],
      [2165, 80.86, 49.38],
      [2170, 55.62, 67.6],
      [2169, 55.16, 74.06],
      [2167, 39.69, 72.71],
      [2168, 81.8, 77.6],
      [2171, 47.19, 71.98],
      [2172, 67.66, 75.31],
      [2173, 34.14, 81.56],
      [2174, 6.02, 77.81],
      [2166, 37.19, 95.52],
    ],
  ],
  [
    'law603',
    ['德罗林的天顶画 · 2018', 'Ceiling by Drölling · 2018'],
    pd,
    commons + '68365383',
    [[2162, 49.6, 50.93]],
  ],
  [
    'caracalla603',
    ['青铜胸像与挂毯下缘 · 2025', 'Bronze bust and tapestry border · 2025'],
    pd,
    commons + '158386601',
    [[2170, 51, 50.07]],
  ],
]
