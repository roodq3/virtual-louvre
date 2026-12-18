import { findRoom, unit } from '../../core/palace.js'
import records from './naqadaArt.json' with { type: 'json' }

export const naqadaZone = findRoom('633', 1)
// The midline of the south door, facing 634. East is on the photographer's left.
// For source pixels and measurement ranges see research/naqada633Floor.py.
export const naqadaOrigin = [923.5 * unit, 178.1 * unit]
const [X, Z] = naqadaOrigin
// [case, centre x, centre z, outer width, front to back, top]
export const cabinets = [
  [1, 0.012, -1.535, 1.078, 1.048, 2.075],
  [2, -3.149, -3.565, 2.028, 0.37, 2.068],
  [3, 3.15, -3.49, 2.032, 0.386, 2.068],
  [6, -2.234, -0.394, 1.184, 0.466, 2.385],
  [7, 2.226, -0.394, 1.184, 0.466, 2.385],
]
// Backing, step or core. These are the opaque parts of the displays.
export const stands = [
  [1, 0.012, -1.535, 0.435, 0.418, 1.201],
  [2, -3.145, -3.53, 1.676, 0.166, 1.18],
  [3, 3.115, -3.397, 1.616, 0.125, 1.198],
  [3, 2.96, -3.532, 0.502, 0.179, 0.748],
]
const ledge = -0.682
// y at the lower edge of the work. Align supported pieces with the same shelf.
const sites = [
  [1, 0.021, -1.712, 1.21, 0.015],
  [2, -2.767, -3.54, 1.219, 0.018],
  [2, -3.155, -3.54, 1.219, 0.019],
  [2, -3.669, -3.54, 1.211, 0.018],
  [3, 3.163, -3.54, 1.254, 0.009],
  [3, 2.932, -3.54, 1.258, 0.011],
  [3, 2.751, -3.54, 1.258, 0.007],
  [3, 3.803, -3.491, 0.761, 0.012],
  [3, 3.571, -3.491, 0.8, 0.011],
  [3, 3.318, -3.491, 0.808, 0.008],
  [3, 2.926, -3.545, 0.748, 0.03],
  [6, -2.53, -0.455, 0.995, 0.181],
]
function place(number, u, d, y, eye = 1.1, dx = 0) {
  const x = X + u,
    z = Z + d,
    px = x + dx,
    pz = Z + (number >= 6 ? ledge : ((c) => c[2] - c[4] / 2)(cabinets[number - 1])) - eye
  return {
    zone: naqadaZone,
    naqada: true,
    number,
    u,
    d,
    x,
    y,
    z,
    nx: 0,
    nz: -1,
    wall: 'south',
    angle: Math.PI,
    view: [px, pz, Math.atan2(px - x, pz - z), Math.atan2(y - 1.65, Math.hypot(px - x, pz - z))],
  }
}
export const naqada = records.map((r, i) => {
  const [n, u, d, foot, depth] = sites[i]
  // For the pot, aim at the decorated belly. For the knife centre the reticle
  // on the flint just below the join. No metadata measurements are modified.
  const y = foot + r.height * (i === 11 ? 0.59 : 0.5)
  return {
    ...r,
    ...place(n, u, d, y, n === 1 ? 1.18 : n >= 6 ? 0.98 : n === 3 ? 0.86 : 1.005),
    foot,
    meshDepth: depth,
    diameter: r.diameter,
    fw: r.width,
    fh: r.height,
  }
})
const categories = {
  3: ['调色板与小型雕塑', 'Palettes and small sculptures'],
  6: ['彩绘陶器', 'Painted pottery'],
  7: ['石器与动物形器皿', 'Stone vessels and animal forms'],
}
export const naqadaGroups = {}
export const naqadaSets = []
for (const n of [3, 6, 7]) {
  const id = 'vitrine633_' + n
  const [zh, en] = categories[n]
  const title = [n + ' 号柜 · ' + zh, 'Case ' + n + ' · ' + en]
  naqadaGroups[id] = { zone: naqadaZone.key, title, pattern: new RegExp('Vitrine ' + n + '$') }
  const [, u, d] = cabinets.find((c) => c[0] === n)
  naqadaSets.push({
    ...place(n, n === 3 ? 3.52 : u, n === 3 ? -3.56 : d + 0.15, n === 3 ? 0.514 : 1.531, 1.12),
    title,
    id,
    ref: id,
  })
}
// Block targets across a different case or on the far side of an opaque step.
function crosses(px, pz, w, [, x, z, width, depth, height]) {
  let low = 0,
    high = 0.999
  for (const [p, q, mid, half] of [
    [px, w.u, x, width / 2],
    [pz, w.d, z, depth / 2],
    [1.65, w.y, height * 0.5, height * 0.5],
  ]) {
    if (Math.abs(q - p) < 1e-8) {
      if (Math.abs(mid - p) > half) return false
      continue
    }
    const a = (mid - half - p) / (q - p),
      b = (mid + half - p) / (q - p)
    low = Math.max(low, Math.min(a, b))
    high = Math.min(high, Math.max(a, b))
    if (high <= low) return false
  }
  return true
}
export function naqadaSight(p, w) {
  if (p.zone && p.zone !== naqadaZone) return false
  const u = p.x - X,
    d = p.z - Z
  if (w.number >= 6 && d > ledge + 0.07) return false
  if (w.number === 3 && w.foot < 1 && d > -3.46 && !w.ref) return false
  return (
    !cabinets.some((c) => c[0] !== w.number && crosses(u, d, w, c)) &&
    !stands.some((c) => c[0] === w.number && crosses(u, d, w, c))
  )
}

export const naqadaPhotos = [
  [
    'naqadaCD201287',
    ['涅伽达文化展厅，面向 634 厅', 'Naqada gallery towards Room 634'],
    '© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps',
    'https://collections.louvre.fr/media/room_image/CD201287.jpg',
    [
      [2672, 50.7955, 51.9958],
      [2673, 83.6136, 52.6261],
      [2674, 88.1591, 53.1863],
      [2675, 94.1818, 54.3417],
      [2676, 14.1818, 53.4664],
      [2677, 16.8864, 53.8515],
      [2678, 19.0, 54.0616],
      [2679, 6.6818, 62.43],
      [2680, 9.4091, 62.1499],
      [2681, 12.3636, 62.0798],
      [2682, 16.9545, 61.8347],
      [2683, 66.6364, 52.7661],
    ],
  ],
]
