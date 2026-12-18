import { findRoom, unit } from '../../core/palace.js'
import art from './niarchosArt.json' with { type: 'json' }
export const niarchosZone = findRoom('605', 1),
  niarchosOrigin = [719.3 * unit, 143.3 * unit],
  floor605 = 0.025,
  mid = 6.955
const [X, Z] = niarchosOrigin,
  q = Math.PI / 2
// Sight lines on OO140222, see research/605-case24.csv. Scale at the
// vitrine is independent of the closer busts (605-scale.csv).
const centres = [
  [1108, 717],
  [1031, 785],
  [1187, 786],
  [1107, 806],
  [1108, 863],
  [1029, 870],
  [1108, 917],
  [1107, 972],
  [1048, 968],
  [1170, 969],
]
const stations = [
  ['ceiling', 7.67, 8.02, mid, q, 13.54, mid],
  ['south', 8.83, 2.23, 13.692, Math.PI, 8.79, 11.44],
  ...[
    [10.31, 9.39, q],
    [10.31, 4.52, q],
    [5.03, 4.52, -q],
    [5.03, 9.39, -q],
  ].map(([x, z, r]) => ['niche', x, 1.18, z, r, x + 2.31 * Math.sign(r), z, 1.54]),
  ...centres.map(([u, v], i) => {
    const z = mid - (u - 1108) * 0.00733
    return ['case', i === 6 ? 7.32 : 7.265, (1060 - v) * 0.00733, z, q, i === 0 ? 8.73 : 8.32, z]
  }),
]
export const niarchos = art.map((w) => {
  const [wall, s, y, t, angle, a, b, focus = y] = stations[w.id - 2130]
  return {
    ...w,
    niarchos: true,
    zone: niarchosZone,
    wall,
    s,
    t,
    x: X + s,
    z: Z + t,
    y: y + floor605,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    ceiling: wall === 'ceiling',
    fw: w.fw ?? w.width ?? w.diameter ?? 7.24,
    fh:
      w.fh ??
      ([2140, 2143].includes(w.id) ? w.depth : w.diameter && w.id !== 2139 ? w.diameter : w.height) ??
      8.14,
    cohort: w.id >= 2144 ? [2144, 2145] : undefined,
    view: [
      X + a,
      Z + b,
      Math.atan2(a - s, b - t),
      Math.atan2(focus + floor605 - 1.65, Math.hypot(a - s, b - t)),
    ],
  }
})
export const niarchosCuts = [
  ...[4.52, 9.39].flatMap((z) => [
    [10.08, z, 0.61, 1.225],
    [5.26, z, 0.61, 1.225],
    [7.67, z, 1.81, 0.489],
  ]),
  [7.14, mid, 0.404, 0.935],
  [8.83, 13.77, 1, 0.136],
]
export function niarchosSight(p, w) {
  if (p.zone && p.zone !== niarchosZone) return false
  if (w.ceiling) return true
  const dx = p.x - w.x,
    dz = p.z - w.z
  if (dx * w.nx + dz * w.nz < 0.02) return false
  // Stop rays on the solid carcases, but allow for the recess of a niche
  // and the depth of the case on the last segment towards its contents.
  for (const [cx, cz, a, b] of niarchosCuts) {
    const x = cx - w.s,
      z = cz - w.t
    if (Math.abs(x) <= a && Math.abs(z) <= b) continue
    const ix = 1 / (dx || 1e-8),
      iz = 1 / (dz || 1e-8)
    if (
      Math.max(0, x * ix - Math.abs(a * ix), z * iz - Math.abs(b * iz)) <
      Math.min(1, x * ix + Math.abs(a * ix), z * iz + Math.abs(b * iz))
    )
      return false
  }
  return true
}
const commons = 'https://commons.wikimedia.org/?curid=',
  credit = 'Tangopaso · Public domain · Wikimedia Commons'
export const niarchosPhotos = [
  [
    'niarchos605',
    ['四季与红色展柜 · 2014', 'Four Seasons and the red case · 2014'],
    niarchosZone.credit,
    'https://collections.louvre.fr/media/room_image/OO140222.jpg',
    [
      [2130, 50, 11],
      [2131, 5, 46],
      [2132, 24.4, 57],
      [2133, 76.7, 57],
      ...centres.map(([x, y], i) => [2136 + i, x / 22, y / 14.68]),
    ],
  ],
  [
    'autumn605',
    ['秋与冬 · 2019', 'Autumn and Winter · 2019'],
    credit,
    commons + '78729346',
    [
      [2133, 65.8, 65.37],
      [2132, 15.4, 67.02],
      [2130, 64, 12.59],
    ],
  ],
  [
    'summer605',
    ['夏与春 · 2019', 'Summer and Spring · 2019'],
    credit,
    commons + '78729394',
    [
      [2134, 14.2, 60.27],
      [2135, 56.4, 64.92],
      [2130, 23.6, 9],
    ],
  ],
]
