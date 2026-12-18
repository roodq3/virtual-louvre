import { findRoom, unit } from '../../core/palace.js'
import records from './weillArt.json' with { type: 'json' }

export const weillZone = findRoom('626', 1)
export const weillOrigin = [896.625 * unit, 151.1 * unit]
const [x, z] = weillOrigin
// The camera faces the east wall. u increases to the right on the
// photographs, v increases into the room. Positions are in metres.
function point(u, y, v, a, b) {
  return {
    zone: weillZone,
    weill: true,
    x: x - v,
    y,
    z: z + u,
    nx: Math.abs(u) > 3.4 ? 0 : -1,
    nz: Math.abs(u) > 3.4 ? -Math.sign(u) : 0,
    view: [x - b, z + a, Math.atan2(v - b, a - u), Math.atan2(y - 1.65, Math.hypot(v - b, u - a))],
  }
}

const sites = [
  [0, 2.416, 0.059, 0, 3.255],
  [0, 0.576, 0.613, -0.31, 2.51],
  [-0.016, 1.464, 0.383, 0.21, 1.99],
  [-1.035, 1.898, 0.331, -0.827, 2.467],
  [1.047, 2.056, 0.32, 0.671, 2.725],
  [-3.425, 2.111, 1.883, -1.73, 2.286],
  [3.425, 2.111, 1.883, 1.492, 2.612],
  [1.863, 0.772, 1.45, 0.71, 2.821],
  [2.664, 0.762, 0.669, 2.871, 2.125],
]
export const weill = records.map((w, i) => ({
  ...w,
  ...point(...sites[i]),
  angle: i === 5 ? 0 : i === 6 ? Math.PI : -Math.PI / 2,
  wall: i === 5 ? 'north' : i === 6 ? 'south' : 'east',
  fw: w.width || w.diameter,
  fh: w.height,
  foot: 0.03,
}))
const pair = (zh, en, arks) => ({
  zone: weillZone.key,
  pattern: /Salle 626\b/,
  title: [zh, en],
  members: new Set(arks.map((n) => 'cl010' + n)),
})
export const weillGroups = {
  pedestal626: pair('金属镶嵌台座', 'Marquetry pedestals', [114360, 114361]),
  celadon626: pair('青瓷鎏金双耳瓶', 'Pair of mounted celadon vases', [113548, 114787]),
  corner626: pair('日本漆板角柜', 'Pair of corner cabinets', [103895, 118030]),
}
export const weillPairs = [
  ['pedestal626', -1.047, 0.689, 0.528, -0.911, 2.042],
  ['pedestal626', 1.047, 0.689, 0.528, 0.541, 2.194],
  ['celadon626', -0.46, 1.316, 0.366, -0.5, 1.703],
  ['celadon626', 0.453, 1.316, 0.366, 0.518, 1.798],
  ['corner626', -3.225, 0.629, 0.403, -2.037, 1.541],
  ['corner626', 3.225, 0.629, 0.403, 2.854, 1.738],
].map(([ref, ...args]) => ({ ...point(...args), ref, id: ref, title: weillGroups[ref].title }))

export function weillSight(p, w) {
  return (!p.zone || p.zone === weillZone) && p.x < x && p.x > x - 4.94 && Math.abs(p.z - z) < 3.57
}

export const weillPhotos = [
  [
    weillZone.id,
    ['双童像与三门漆板柜', 'The double portrait and the commode'],
    weillZone.credit,
    weillZone.img,
    [
      [2572, 49.5, 23.9],
      [2573, 49.8, 77.4],
      [2574, 49.7, 53.9],
      [2575, 34.8, 37],
      [2576, 64.5, 37],
    ],
  ],
  ...[
    [
      67238521,
      '约瑟夫二世像与写字台',
      'Joseph II and the writing desk',
      [
        [2577, 6.8, 24.9],
        [2579, 50.9, 66.1],
        [2580, 80.8, 66],
        [2575, 33.4, 35.4],
        [2576, 55.8, 35.1],
      ],
    ],
    [
      67238549,
      '路易十五像与三枝烛台',
      'Louis XV and the candelabra',
      [
        [2578, 84.6, 37.7],
        [2579, 73, 72.3],
        [2572, 31.1, 26.4],
        [2575, 12.6, 47.4],
        [2576, 49.6, 50.2],
        [2573, 37.5, 81.8],
        [2574, 34, 58.3],
      ],
    ],
    [68366515, '三美神转盘座钟', 'The Three Graces clock', [[2574, 50, 53]]],
    [68366291, '花卉瓷面圆桌', 'The porcelain-topped table', [[2580, 50, 22]]],
    [145051360, '三门柜上的日本漆画', 'Japanese lacquer on the commode', [[2573, 52, 58]]],
  ].map(([id, zh, en, marks]) => [
    'weill' + id,
    [zh, en],
    id === 145051360 ? 'Shonagon · Wikimedia Commons · CC0' : 'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=' + id,
    marks,
  ]),
]
