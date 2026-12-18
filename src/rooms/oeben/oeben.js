import { findRoom, unit } from '../../core/palace.js'
import art from './oebenArt.json' with { type: 'json' }
export const oebenZone = findRoom('611', 1),
  oebenOrigin = [784.9 * unit, 145.5 * unit],
  floor611 = 0.026
export const axis = 2.73,
  rear = 6.29,
  plinth = 0.154,
  glass = 2.077,
  sideWall = 2.025,
  edge = 1.708,
  end = 2.88
const [X, Z] = oebenOrigin,
  pi = Math.PI,
  q = pi / 2
// The dial is the horizontal datum. Height here is measured from the
// parquet inside the case, unlike the eye which is above the visitor floor.
// u, setback from red wall, base, yaw, visitor u and d, aim height ratio.
const mounts = [
  [0, 0.347, 0, 0, 0, 2.95, 0.884],
  [0, 0.307, 0.977, 0, 0, 2.67, 0.48],
  [-0.4, 0.308, 0.977, 0, -0.405, 2.66, 0.43],
  [0.41, 0.308, 0.977, 0, 0.41, 2.66, 0.43],
  [0, 0.122, 1.887, 0, 0, 2.82, 0.59],
  [-0.61, 0.115, 1.412, 0, -0.57, 2.55, 0.68],
  [0.591, 0.115, 1.417, 0, 0.6, 2.55, 0.68],
  [-0.61, 0.116, 1.817, 0, -0.72, 2.55, 0.58],
  [0.591, 0.116, 1.817, 0, 0.72, 2.55, 0.58],
  [-1.272, 0.147, 1.715, 0, -1.14, 2.73, 0.48],
  [1.267, 0.147, 1.704, 0, 1.12, 2.73, 0.48],
  [1.071, 0.207, 0, -0.08, 0.53, 2.56, 0.83],
  [1.071, 0.207, 0.692, -0.08, 0.62, 2.56, 0.64],
  [-1.254, 1.356, 0, 0.59, -0.65, 2.85, 0.9],
  [-1.134, 1.276, 0.68, 0.59, -0.64, 2.61, 0.43],
  [1.076, 1.334, 0, -0.43, 0.34, 2.75, 0.937],
  [-0.34, 1.54, 0, 0.12, -0.42, 2.61, 0.36],
  [0.297, 1.54, 0, -0.12, 0.39, 2.61, 0.36],
  [-1.138, 0.278, 0, 0, -0.63, 2.573, 0.842],
  [-1.138, 0.159, 0.763, 0, -0.82, 2.73, 0.47],
  [-1.77, 0.5, 0, 1.47, -0.74, 2.75, 0.61],
  [-1.786, 0.659, 1.25, 1.47, -0.84, 2.8, 0.59],
  [-1.754, 0.341, 1.25, 1.47, -0.91, 2.8, 0.59],
  [1.606, 0.545, 0, -0.835, 0.36, 2.79, 0.7],
  [1.516, 0.59, 0.919, -0.835, 0.39, 2.63, 0.34],
  [1.978, 1.914, 0.196, -q, 0.03, 2.79, 0.595],
]
export const oeben = art.map((w) => {
  const [u, d, h, rot, eyeU, eyeD, anchor] = mounts[w.id - 2272]
  const angle = pi + rot,
    s = axis - u,
    t = rear - d,
    x = X + s,
    z = Z + t,
    foot = h + plinth,
    y = floor611 + foot + anchor * w.height
  const vx = X + axis - eyeU,
    vz = Z + rear - eyeD
  return {
    ...w,
    oeben: true,
    zone: oebenZone,
    s,
    t,
    x,
    y,
    z,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    foot,
    fw: w.width,
    fh: w.height,
    wall: w.id >= 2295 ? 'right' : w.id >= 2290 ? 'left' : w.id >= 2285 ? 'front' : 'middle',
    view: [vx, vz, Math.atan2(vx - x, vz - z), Math.atan2(y - 1.65, Math.hypot(vx - x, vz - z))],
  }
})
export const oebenCuts = [
  [axis, rear - glass / 2, sideWall + 0.04, glass / 2 + 0.024],
  [
    axis - (sideWall + edge) / 2,
    rear - (glass + end) / 2,
    (sideWall - edge) / 2 + 0.04,
    (end - glass) / 2 + 0.024,
  ],
]
export function oebenSight(p, w) {
  if (p.zone && p.zone !== oebenZone) return false
  if ((p.x - w.x) * w.nx + (p.z - w.z) * w.nz <= 0) return false
  const d = Z + rear - p.z
  if (d <= glass) return false
  if (d <= end) return true
  const along = axis - w.s + ((w.x - p.x) * (end - rear + w.t)) / (d - rear + w.t)
  return along < edge
}
const pd = 'Tangopaso · Public domain · Wikimedia Commons'
const from = (id) => 'https://commons.wikimedia.org/?curid=' + id
const pins = (points) => points.map(([id, x, y]) => [id, +(x / 9.6).toFixed(2), +(y / 7.2).toFixed(2)])
export const oebenPhotos = [
  [
    'desk611',
    ['左柜与长桌 · 2018', 'Left cabinet and console · 2018'],
    pd,
    from(67184845),
    pins([
      [2272, 501, 347],
      [2273, 482, 292],
      [2274, 422, 299],
      [2275, 549, 307],
      [2276, 500, 57],
      [2277, 418, 192],
      [2278, 601, 191],
      [2279, 411, 143],
      [2280, 597, 133],
      [2281, 334, 110],
      [2282, 737, 86],
      [2283, 685, 461],
      [2284, 687, 397],
      [2285, 138, 384],
      [2286, 201, 355],
      [2287, 496, 465],
      [2288, 220, 487],
      [2289, 267, 532],
      [2290, 270, 353],
      [2291, 289, 300],
      [2292, 83, 319],
      [2293, 72, 252],
      [2294, 98, 252],
      [2295, 870, 453],
      [2296, 831, 371],
    ]),
  ],
  [
    'clock611',
    ['挂钟与门帘 · 2018', 'Clock and portière · 2018'],
    pd,
    from(67184854),
    pins([
      [2272, 361, 394],
      [2273, 390, 319],
      [2274, 316, 341],
      [2275, 461, 330],
      [2276, 377, 68],
      [2277, 254, 209],
      [2278, 472, 228],
      [2279, 260, 152],
      [2280, 483, 171],
      [2281, 81, 86],
      [2282, 583, 147],
      [2283, 559, 419],
      [2284, 558, 380],
      [2285, 265, 557],
      [2286, 211, 493],
      [2287, 710, 438],
      [2288, 495, 577],
      [2289, 542, 600],
      [2295, 727, 364],
      [2296, 702, 335],
      [2297, 842, 131],
    ]),
  ],
  [
    'bureau611',
    ['翻板写字桌 · 2018', 'Writing desk · 2018'],
    pd,
    from(67184975),
    [
      [2290, 52, 42],
      [2291, 42, 19],
    ],
  ],
  ['letter611', ['信件架 · 2018', 'Letter rack · 2018'], pd, from(67185024), [[2291, 49, 53]]],
  [
    'ink611',
    ['文具盘 · 2018', 'Inkstand · 2018'],
    pd,
    from(67185011),
    [
      [2286, 48, 54],
      [2285, 37, 89],
    ],
  ],
  [
    'burgundy611',
    ['勃艮第式桌 · 2023', 'Burgundy table · 2023'],
    'Shonagon · CC0 · Wikimedia Commons',
    from(139312036),
    [
      [2295, 52, 55],
      [2296, 35, 34],
    ],
  ],
  [
    oebenZone.id,
    ['早期陈列 · 2014', 'Earlier arrangement · 2014'],
    oebenZone.credit,
    oebenZone.img,
    [
      [2276, 68.9, 8.7],
      [2273, 69, 57.2],
    ],
  ],
]
