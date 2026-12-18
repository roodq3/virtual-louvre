import { findRoom, unit } from '../../core/palace.js'
import records from './chevreuseArt.json' with { type: 'json' }

export const chevreuseZone = findRoom('622', 1)
// Local origin at the middle of the alcove wall. Dimensions across the
// alcove come from research/622-alcove.csv. Depth is a reconstruction.
export const chevreuseOrigin = [855.04 * unit, 143.3 * unit]
const [X, Z] = chevreuseOrigin
const q = Math.PI / 2
// Aim, local facing, projected width & height, walking viewpoint.
// The cover of each hanging is gathered or turned back at its edges.
// Catalogue dimensions refer to the entire textile laid flat.
const placements = [
  [0, 2.16, 0.38, 0, 1.61, 3.15, 0, 4.75],
  [-1.68, 2.41, 0.3, 0.15, 1.56, 4.12, -1.15, 3.92],
  [1.68, 2.41, 0.3, -0.15, 1.56, 4.12, 0.89, 3.9],
  [-2.985, 2.05, 3.28, q, 1.81, 3.51, -0.77, 3.67],
  [2.985, 2.18, 3.28, -q, 1.81, 3.55, 0.3, 3.04],
  [-2.595, 2.12, 2.25, 0, 0.39, 3.13, -1.38, 4.34],
  [1.99, 0.72, 3.89, -0.3, 1.285, 1.105, 0.8, 5.25],
  [2.036, 1.31, 3.49, -0.3, 0.24, 0.41, 1.35, 4.83],
  [0, 3.35, 3.71, 0, 1, 0.89, 0, 6.18],
  [-2.415, 0.55, 6.34, q, 1.642, 0.995, -0.62, 6.31],
  [-2.745, 1.31, 6.34, q, 0.32, 0.6, -1.26, 6.4],
  [2.587, 1.023, 6.67, -q, 1.89, 1.15, 0.1, 6.26],
  [2.771, 1.55, 6.67, -q, 0.715, 0.77, 1.17, 6.77],
  [3.01, 0.49, 6.67, -q, 1.12, 0.94, 1.35, 6.88],
]
export const chevreuse = records.map((w, i) => {
  const [u, y, v, angle, fw, fh, a, b] = placements[i]
  const d = Math.hypot(a - u, b - v)
  return {
    ...w,
    chevreuse: true,
    zone: chevreuseZone,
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
    view: [X + a, Z + b, Math.atan2(a - u, b - v), Math.atan2(y - 1.65, d)],
  }
})
export const chevreuseCuts = [
  [0, 1.24, 0.925, 1.22],
  [0, 0.23, 2.42, 0.23],
  ...[-1, 1].flatMap((s) => [
    [s * 1.67, 1.15, 0.365, 0.335],
    [s * 2.62, 2.27, 0.265, 0.187],
    [s * 3.1, 3.27, 0.134, 0.96],
  ]),
  [-2.56, 4.72, 0.423, 0.415],
  [2.14, 5.7, 0.361, 0.305],
  [1.975, 3.58, 0.608, 0.54],
  [2.59, 3.44, 0.092, 0.366],
  [-2.775, 6.34, 0.397, 0.85],
  [2.848, 6.67, 0.342, 0.958],
  [0, 7.83, 3.16, 0.076],
]
export function chevreuseSight(p, w) {
  if (p.zone && p.zone !== chevreuseZone) return false
  if (Math.abs(p.x - X) > 3.89 || p.z < Z || p.z > Z + 7.93) return false
  if (w.id === 2556 && Math.abs(p.z - w.z) > 0.6 + (w.x - p.x) * 0.51) return false
  return (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > 0 || [2548, 2550, 2551].includes(w.id)
}
function shot(key, zh, en, pins = []) {
  return [
    'chevreuse' + key,
    [zh, en],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=' + key,
    pins,
  ]
}
export const chevreusePhotos = [
  [
    chevreuseZone.id,
    ['床龛与挂毯', 'Alcove and tapestries'],
    chevreuseZone.credit,
    chevreuseZone.img,
    [
      [2543, 49.8, 44.6],
      [2544, 35.5, 36.4],
      [2545, 65.3, 36.6],
      [2546, 17.5, 53.2],
      [2547, 82.4, 46],
      [2548, 27.9, 34.2],
      [2549, 74, 70.4],
      [2550, 74.1, 61.2],
      [2551, 50.5, 18.8],
    ],
  ],
  [
    'chevreusecl010115582-2',
    ['抽屉柜与拱镜 · 2016', 'Commode and arched mirror · 2016'],
    '© 2016 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah',
    'https://collections.louvre.fr/ark:/53355/cl010115582',
    [
      [2552, 47.2, 86.3],
      [2548, 45.9, 18.0],
    ],
  ],
  [
    'chevreusecl010492041-1',
    ['壁炉与背板 · 2018', 'Chimneypiece and fireback · 2018'],
    '© 2018 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander',
    'https://collections.louvre.fr/ark:/53355/cl010492041',
    [
      [2554, 49.6, 20.4],
      [2556, 49.4, 51.4],
    ],
  ],
  shot(116085190, '抽屉柜上的瓷器', 'Porcelain on the commode', [[2553, 53.1, 44.2]]),
  shot(116085242, '壁炉钟与双瓶', 'Mantel clock and vases', [[2555, 44.8, 34.7]]),
  shot(46758461, '卧室全景 · 2016', 'Panorama · 2016'),
  shot(46758532, '华盖与床前桌 · 2016', 'Canopy and table · 2016'),
  shot(46758568, '陈设细部 · 2016', 'Furnishings · 2016'),
  shot(46758591, '卷盖写字台 · 2016', 'Roll-top desk · 2016', [[2549, 64.3, 44.6]]),
  shot(46758681, '卧室陈设 · 2016', 'Chamber furnishings · 2016'),
  shot(47731400, '床榻 · 2016', 'State bed · 2016'),
  shot(63662980, '床榻 · 2017', 'State bed · 2017'),
  shot(63662990, '织物 · 2017', 'Textiles · 2017'),
  shot(116084720, '粉地瓶', 'Pink-ground vase'),
]
