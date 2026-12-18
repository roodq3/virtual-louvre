import { findRoom, unit } from '../../core/palace.js'
import records from './schlichtingArt.json' with { type: 'json' }
export const schlichtingZone = findRoom('623', 1)
export const schlichtingOrigin = [865.1 * unit, 145.5 * unit]
const [X, Z] = schlichtingOrigin,
  q = Math.PI / 2
// Shelf x offsets from research/623-8-projection.csv, along the west display.
// Relative placements within each case are better known than the case bays.
const sites = [
  [-1.996, 1.61, 5.8985, q, 0.09, 0.224, -0.78, 5.99],
  [-1.98, 1.607, 5.53, q, 0.245, 0.23, -0.72, 5.45],
  [-2.074, 1.212, 5.747, q, 0.244, 0.244, -0.77, 5.72],
  [1.792, 2.158, 7.363, 0, 0.695, 0.789, 0.67, 8.952],
  [1.6, 0.54, 8.158, -q, 0.422, 0.77, 0.03, 8.1],
  [1.935, 0.685, 9.446, -q, 1.84, 0.963, -0.76, 9.515],
  [1.89, 1.414, 9.083, -q, 0.243, 0.535, 0.34, 9.024],
  [1.87, 1.276, 9.5, -q, 0.25, 0.2, 0.52, 9.53],
]
export const schlichting = records.map((w, i) => {
  const [u, y, v, angle, fw, fh, a, b] = sites[i]
  return {
    ...w,
    schlichting: true,
    showcase: i < 3 ? '8' : '4',
    zone: schlichtingZone,
    x: X + u,
    y,
    z: Z + v,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: angle === q ? 'west' : angle === -q ? 'east' : 'north',
    fw,
    fh,
    foot: y - fh / 2,
    view: [X + a, Z + b, Math.atan2(a - u, b - v), Math.atan2(y - 1.65, Math.hypot(a - u, b - v))],
  }
})
// Keep the 622–624 transverse opening clear. The second east doorway serves 629.
export const schlichtingCuts = [
  [0, 0.095, 2.33, 0.079],
  [0, 13.765, 2.96, 0.085],
  ...[-1, 1].flatMap((s) => [
    [s * 1.836, 1.446, 0.532, 1.286],
    [s * 1.827, 7.865, 0.53, 3.433],
    [s * 1.69, 11.239, 0.66, 0.1],
    [s * 1.863, 13.575, 0.71, 0.19],
  ]),
  [-2.666, 12.38, 0.41, 1.13],
]
export function schlichtingSight(p, w) {
  if (p.zone && p.zone !== schlichtingZone) return false
  const x = p.x - X,
    z = p.z - Z
  if (Math.abs(x) > 1.294 || z < 0.22 || z > 11.25) return false
  const side = w.showcase === '8' ? -1 : 1
  const t = (side * 1.302 - x) / (w.x - p.x)
  const at = z + t * (w.z - p.z)
  if (w.id === 2560 && z < 7.55) return false
  return side < 0 ? at > 4.64 && at < 6.408 : at > 7.306 && at < 11.057
}
export const schlichtingPhotos = [
  [
    schlichtingZone.id,
    ['8 号柜 · 塞夫尔瓷器', 'Case 8 · Sèvres porcelain'],
    schlichtingZone.credit,
    schlichtingZone.img,
    [
      [2557, 78.1, 48.8],
      [2558, 84.74, 49.2],
      [2559, 80.53, 67.2],
    ],
  ],
  [
    'schlichting78757368',
    ['4 号柜 · 家具与钟表', 'Case 4 · Furniture and clocks'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=78757368',
    [
      [2560, 48.02, 46.56],
      [2561, 59.27, 69.22],
      [2562, 83.65, 70.7],
      [2563, 80.52, 55.78],
      [2564, 88.75, 59.69],
    ],
  ],
  [
    'schlichting46427437',
    ['罗昂餐盘 · 鸟纹开光', 'Rohan plate · Bird reserves'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46427437',
    [],
  ],
]

// The photograph gives four complete visible plate faces but not their
// individual inventory numbers. Every such target opens the same seven records.
export const rohanPlates = new Set([
  'cl010103014',
  'cl010103015',
  'cl010103016',
  'cl010106489',
  'cl010112101',
  'cl010115101',
  'cl010115102',
])
export const rohanTitle = ['罗昂餐具 · 鸟纹盘', 'Rohan service · Plates with birds']
export const rohanSites = [
  [765.5, 78.5, 40, 54, -0.2221, 0.8291],
  [765.5, 175.5, 40, 54, -0.2221, 0.4113],
  [868, 43, 54, 64, 0.3031, 0.8778],
  [869, 164, 54, 64, 0.3075, 0.4272],
]
export function rohanTarget(offset, height) {
  const x = X - 2.073,
    z = Z + 5.53 - offset
  return {
    schlichting: true,
    showcase: '8',
    ref: 'rohan623',
    id: 'rohan623',
    title: rohanTitle,
    zone: schlichtingZone,
    x,
    y: 1.49 + height,
    z,
    nx: 1,
    nz: 0,
    view: [X - 0.58, z, -q, Math.atan2(height - 0.16, 1.493)],
  }
}
