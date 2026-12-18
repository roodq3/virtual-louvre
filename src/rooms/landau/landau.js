import { findRoom, unit } from '../../core/palace.js'
import art from './landauArt.json' with { type: 'json' }

export const landauZone = findRoom('609', 1),
  landauOrigin = [763.3 * unit, 153.1 * unit],
  floor609 = 0.028
const [X, Z] = landauOrigin,
  pi = Math.PI,
  q = pi / 2
// The local frame looks into a case. Positive u goes right, positive d
// points into the room. The first two numbers locate the back of the case.
export const bays609 = [
  [3.985, 5.67, pi, 1077],
  [1.475, 5.67, pi, 997],
  [0.05, 4.36, q, 998],
  [0.05, 1.36, q, 1093],
  [1.475, 0.05, 0, 1092],
  [3.985, 0.05, 0, 1076],
]
export const landauCases = bays609.map(([s, t, angle, ref], i) => {
  const nx = Math.sin(angle),
    nz = Math.cos(angle),
    x = X + s + 0.405 * nx + 0.028 * nz,
    z = Z + t + 0.405 * nz - 0.028 * nx
  return {
    id: 'landau-' + (i + 1),
    ref,
    zone: landauZone,
    landau: true,
    number: i + 1,
    title: ['展柜 ' + (i + 1), 'Case ' + (i + 1)],
    x,
    z,
    nx,
    nz,
    view: [x + 1.48 * nx, z + 1.48 * nz, angle, 0.002],
  }
})
// Local station, eye offset and orientation for the clock, console,
// inlaid top and the central mirror on the north library wall.
const room = [
  ['clock', 0.734, 2.86, 1.659, q, 2.38, 0.0, 0.92, 1.43],
  ['sirens', 7.234, 2.86, 0.508, -q, 1.85, 0, 0.805, 0.89],
  ['inlay', 7.216, 2.86, 0.977, -q, 1.045, 0.09, 1.09, 0.036],
  ['panelling', 2.73, 0.47, 2.77, 0, 1.84, 0, 1.01, 1.68],
]
// Reference points from the two cabinet photographs, on the study
// prints in research/landau609.py. For slender pieces aim at the hinge.
const marks = [
  [196, 225],
  [180, 452],
  [81, 552],
  [113, 552],
  [146, 552],
  [102, 700],
  [127, 708],
  [268, 739],
  [255, 716],
  [245, 692],
  [229, 631],
  [276, 609],
  [274, 585],
  [276, 562],
  [178, 842],
  [514, 835],
  [191, 1060],
  [523, 1055],
  [648, 1064],
  [564, 713],
  [520, 479],
  [497, 656],
  [650, 635],
  [100, 901],
  [250, 944],
  [285, 841],
  [460, 945],
]
// Aim at the axes of thin instruments and the fronts of the boxed sets.
// The shelf heights stay common across adjacent items on the same plane.
function instrument(w, i) {
  const [u, v] = marks[i],
    n = i < 20 ? 1 : 4,
    [x, z, a] = bays609[n - 1]
  const s = n === 1 ? 0.00176 : 0.00183
  let col = (u - (n === 1 ? 380 : 372)) * s,
    h = n === 1 ? 0.913 + (1115 - v) * s : 0.918 + (1014 - v) * s,
    d = 0.125
  const preset = {
    1: [-0.294, 2.103],
    10: [-0.268, 1.766],
    11: [-0.176, 1.807],
    12: [-0.182, 1.848],
    13: [-0.182, 1.889],
    14: [-0.348, 1.341, 0.242],
    15: [0.282, 1.341, 0.241],
    16: [-0.349, 0.958, 0.228],
    17: [0.228, 0.958, 0.24],
    18: [0.477, 0.958, 0.24],
    19: [0.336, 1.62],
    20: [0.302, 1.918, 0.137],
    21: [0.219, 1.589, 0.304],
    22: [0.455, 1.618, 0.224],
    23: [-0.53, 1.061, 0.266],
    24: [-0.217, 1.032, 0.286],
    25: [-0.169, 1.205, 0.137],
    26: [0.2, 1.167, 0.207],
  }[i]
  if (preset) [col, h, d = 0.125] = preset
  const near = i === 20 || i === 26 ? 1.22 : 1.0
  return [
    'vitrine' + n,
    x + col * Math.cos(a) + d * Math.sin(a),
    z - col * Math.sin(a) + d * Math.cos(a),
    h,
    a,
    near,
    0,
    w.width ?? w.length ?? w.diameter ?? 0.09,
    w.height ?? w.length ?? w.width,
    n,
  ]
}
export const landau = art.map((w) => {
  const [wall, s, t, h, angle, forward, right, fw, fh, caseNumber] =
    room[w.id - 2213] ?? instrument(w, w.id - 2217)
  const nx = Math.sin(angle),
    nz = Math.cos(angle),
    x = X + s,
    z = Z + t,
    y = h + floor609
  return {
    ...w,
    zone: landauZone,
    landau: true,
    wall,
    s,
    t,
    angle,
    nx,
    nz,
    x,
    y,
    z,
    fw,
    fh,
    caseNumber,
    view: [
      x + forward * nx + right * nz,
      z + forward * nz - right * nx,
      angle + Math.atan2(right, forward),
      Math.atan2(y - 1.65, Math.hypot(forward, right)),
    ],
  }
})
export const landauCuts = [
  [3.985 / 2 + 0.36, 0.204, 2.39, 0.197],
  [3.985 / 2 + 0.36, 5.516, 2.39, 0.197],
  [0.203, 2.86, 0.2, 2.85],
  [0.699, 2.86, 0.575, 0.58],
  [7.435, 2.86, 0.237, 2.86],
  [7.04, 2.86, 0.43, 0.68],
  [0.39, 0.39, 0.265, 0.265],
  [0.39, 5.33, 0.265, 0.265],
]
export function landauSight(p, w) {
  if (p.zone && p.zone !== landauZone) return false
  const x = p.x - w.x,
    z = p.z - w.z,
    f = x * w.nx + z * w.nz
  if (f <= 0) return false
  if (!w.caseNumber) return true
  const lateral = x * w.nz - z * w.nx
  // A thick meeting rail divides the two windows of a case.
  const [s, t, a] = bays609[w.caseNumber - 1],
    u = (w.s - s) * Math.cos(a) - (w.t - t) * Math.sin(a)
  const depth = (w.s - s) * Math.sin(a) + (w.t - t) * Math.cos(a)
  const hit = u + (lateral * (0.353 - depth)) / f
  return Math.abs(hit) < 0.616 && Math.sign(u) * hit > 0.074
}
const pd = 'Tangopaso · Public domain · Wikimedia Commons',
  cc = 'Rama · CC BY-SA 3.0 FR · Wikimedia Commons'
const src = (k) => 'https://commons.wikimedia.org/?curid=' + k
const points = (first, last, w, h) =>
  marks
    .slice(first, last)
    .map(([x, y], i) => [2217 + first + i, +((100 * x) / w).toFixed(2), +((100 * y) / h).toFixed(2)])
export const landauPhotos = [
  [
    'clock609',
    ['创世钟与科学仪器 · 2016', 'Creation clock and instruments · 2016'],
    pd,
    src(50508996),
    [
      [2213, 27.8, 54.4],
      [2216, 89.9, 42.6],
    ],
  ],
  [
    'console609',
    ['书斋与镶石桌 · 2025', 'Library and stone console · 2025'],
    pd,
    src(162913228),
    [
      [2214, 54, 66.3],
      [2215, 52.4, 56.3],
      [2216, 72.9, 32.6],
    ],
  ],
  [
    'rule609',
    ['1 号柜 · 绘图仪器', 'Case 1 · Drawing instruments'],
    cc,
    src(86222734),
    points(0, 20, 760, 1189),
  ],
  [
    'optic609',
    ['4 号柜 · 光学仪器与磁石', 'Case 4 · Optics and magnets'],
    cc,
    src(86295533),
    points(20, 27, 745, 1088),
  ],
  ['dial609', ['2 号柜 · 星盘与日晷', 'Case 2 · Astrolabes and sundials'], cc, src(86294860), []],
  [
    'dialEast609',
    ['2 号柜 · 象限仪与袖珍日晷', 'Case 2 · Quadrant and pocket sundials'],
    cc,
    src(86294865),
    [],
  ],
  ['globe609', ['3 号柜 · 环晷', 'Case 3 · Ring dials'], cc, src(86242552), []],
  ['survey609', ['5 号柜 · 测绘仪器', 'Case 5 · Surveying'], cc, src(86296982), []],
]
