import { findRoom, unit } from '../../core/palace.js'
import records from './guerrandArt.json' with { type: 'json' }
export const guerrandZone = findRoom('625', 1)
// The transverse route runs north of the furnished recess on the Sully plan.
// Coordinates below face the double doors. +u is right, +v towards the visitor.
export const guerrandOrigin = [884.2 * unit, 156.585 * unit]
const [x, z] = guerrandOrigin
function point(u, y, v, a, b) {
  return {
    zone: guerrandZone,
    guerrand: true,
    x: x - u,
    y,
    z: z - v,
    nx: 0,
    nz: -1,
    view: [x - a, z - b, Math.atan2(u - a, v - b), Math.atan2(y - 1.65, Math.hypot(a - u, b - v))],
  }
}
const sites = [
  [0.238, 1.67, 0.055, 0.19, 4.24],
  [0, 2.688, 1.245, 0, 4.52],
  [-0.339, 1.547, 1.531, 0.04, 3.73],
  [1.066, 1.152, 1.414, 0.48, 3.74],
  [0.902, 0.702, 1.29, -0.53, 3.69],
  [-0.053, 0.755, 0.48, 0.41, 3.77],
]
export const guerrand = records.map((w, i) => ({
  ...w,
  ...point(...sites[i]),
  angle: Math.PI,
  wall: 'south',
  fw: w.width || w.diameter || w.thickness,
  fh: w.height,
  foot: 0.036,
}))
const pair = (zh, en, arks) => ({
  zone: guerrandZone.key,
  pattern: /Salle 625\b/,
  title: [zh, en],
  members: new Set(arks.map((n) => 'cl010' + n)),
})
export const guerrandGroups = {
  chairs625: pair('蓝地包面扶手椅', 'Blue bergères', [113472, 117478]),
  low625: pair('黑漆山水纹矮柜', 'Low lacquer cabinets', [100936, 103623]),
  lamps625: pair('三枝壁灯', 'Three-light wall lights', [109287, 114758]),
}
export const guerrandPairs = [
  ['chairs625', 0.716, 0.838, 0.43, 0.2, 3.72],
  ['chairs625', 0.735, 0.795, 2.441, -0.23, 3.77],
  ['low625', -0.767, 0.829, 0.608, 0.842, 3.69],
  ['low625', -0.892, 0.785, 2.594, -0.13, 3.77],
  ['lamps625', 1.228, 1.99, 0.77, 0.08, 3.71],
  ['lamps625', 1.228, 1.99, 2.36, 0.04, 3.8],
].map(([ref, ...args]) => ({ ...point(...args), id: ref, ref, title: guerrandGroups[ref].title }))
export function guerrandSight(p, w) {
  if ((p.zone && p.zone !== guerrandZone) || p.z > z - 3.1) return false
  const t = (z - 3.1 - p.z) / (w.z - p.z)
  return Math.abs(p.x + (w.x - p.x) * t - x) < 1.27
}
export const guerrandPhotos = [
  [
    guerrandZone.id,
    ['吉马尔府邸的音乐角', 'The music alcove from the Hôtel Guimard'],
    guerrandZone.credit,
    guerrandZone.img,
    [
      [2566, 53.7, 27.5],
      [2568, 36, 30],
      [2569, 80.1, 51],
      [2570, 76, 76],
    ],
  ],
  ...[
    [
      68365741,
      '八枝吊灯与小圆桌',
      'The chandelier and the circular table',
      [
        [2567, 35, 18.1],
        [2571, 31, 66.4],
      ],
    ],
    [68366071, '门扇上的圆形画', 'Painted roundels on the doors', [[2566, 65, 48]]],
    [135166670, '纳德曼竖琴', 'The Naderman harp', [[2568, 58, 29]]],
    [50509348, '转盘座钟', 'The revolving clock', [[2569, 50, 33]]],
    [50509371, '塞夫尔瓷板小圆桌', 'The porcelain table', [[2571, 48, 43]]],
    [66771644, '蜡制家具模型', 'Wax furniture models', []],
    [66771674, '座椅模型', 'Model seating', []],
    [66771695, '家具小样', 'Miniature furniture', []],
  ].map(([id, zh, en, pins]) => [
    'guerrand' + id,
    [zh, en],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=' + id,
    pins,
  ]),
]
