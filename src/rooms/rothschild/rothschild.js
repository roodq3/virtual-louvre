import { findRoom, unit } from '../../core/palace.js'
import works from './rothschildArt.json' with { type: 'json' }
import { middle617, portals617, south617 as S, north617 as N } from './rothschildPlan.js'
export const rothschildZone = findRoom('617', 1),
  rothschildOrigin = middle617.map((v) => unit * v),
  floor617 = 0.027
const [X, Z] = rothschildOrigin,
  Q = Math.PI / 2
// A visitor stands on the corridor side. Positive u is to their right,
// d is distance from the tapestry wall. See 617-carlin and 617-leleu.
function salon(i) {
  const { back, edge, sign, depth } = portals617[i]
  return (u, d, foot = 0, turn = 0, aim = 0.55, v = 0, reach = 0.34) => [
    sign * (back - d),
    sign * u,
    foot,
    -sign * Q + turn,
    sign * (edge + depth - reach),
    sign * v,
    aim,
    i ? 'leleu' : 'carlin',
  ]
}
const east = salon(0),
  west = salon(1)
function showcase(i) {
  const { base, bay, sign } = portals617[i]
  return (u, d, h = 0, aim = 0.56, offset = 0) => [
    sign * bay - u,
    S + d,
    base + h,
    Math.PI,
    sign * bay - u + offset,
    -0.86,
    aim,
    i ? 'second' : 'first',
  ]
}
const a = showcase(0),
  b = showcase(1)
const sites = [
  a(0, 0.455),
  a(0, 0.718, 1.47, 0.672),
  a(-0.618, 0.556, 1.48),
  a(0.647, 0.604, 1.48),
  a(-0.36, 0.445, 0.87),
  a(0, 0.445, 0.87),
  a(0.36, 0.445, 0.87),
  b(0, 0.488),
  b(0, 0.725, 1.845, 0.524),
  b(-0.69, 0.655, 1.635),
  b(0.69, 0.655, 1.635),
  b(-0.413, 0.458, 0.873),
  b(0.413, 0.458, 0.873),
  east(0, 0.022, 0.814, 0, 0.57, 0, 0.98),
  east(0, 0.258, 0, 0, 0.62, 0.3),
  east(-0.38, 0.291, 0.865),
  east(0.38, 0.291, 0.865),
  east(-0.597, 1.137, 0, 0, 0.83, -0.195),
  east(-0.597, 1.137, 0.774, 0, 0.5, -0.193),
  east(0.669, 1.33, 0, -0.478, 0.8, 0.2),
  east(-0.063, 2.361, 0, 0, 0.96, 0, 0.86),
  east(-1.68, 1.641, 0, Q, 0.738, -0.018),
  east(-1.727, 1.64, 1.008, Q, 0.49, -0.022),
  east(-1.832, 1.635, 1.812, Q, 0.55, -0.05),
  east(1.711, 1.69, 0, -Q, 0.65, 0.051),
  east(1.708, 1.692, 1.365, -Q, 0.546, 0.068),
  east(-1.552, 0.206, 1.295),
  east(1.542, 0.206, 1.295),
  east(-1.552, 0.206, 0, 0, 0.858, 0.116),
  east(1.542, 0.206, 0, 0, 0.858, -0.11),
  east(1.883, 0.707, 1.615, -Q, 0.59, 0.11),
  east(1.883, 2.567, 1.618, -Q, 0.59, 0.117),
  east(-1.148, 0.739, 0, 0.405, 0.78, -0.271),
  east(1.144, 0.739, 0, -0.405, 0.78, 0.271),
  east(-1.46, 2.715, 0, 1.11, 0.82, 0.05),
  east(1.46, 2.715, 0, -1.11, 0.82, -0.05),
  west(0, 0.023, 0.861, 0, 0.52, 0, 0.978),
  west(0, 0.518, 0, 0, 0.696, 0.15),
  west(-1.71, 0.193, 1.129),
  west(1.72, 0.193, 1.129),
  west(-1.711, 1.757, 0, Q, 0.605, -0.149),
  west(1.706, 1.763, 0, -Q, 0.586, 0.15),
  west(-1.835, 1.744, 2.032, Q, 0.55, -0.14),
  west(1.828, 1.738, 2.036, -Q, 0.58, 0.14),
  west(-1.692, 2.153, 1.513, Q, 0.62, -0.32),
  west(-1.692, 1.361, 1.513, Q, 0.62, 0.083),
  west(-1.693, 1.756, 1.513, Q, 0.49, -0.07),
  west(1.679, 1.482, 1.515, -Q, 0.55, 0.04),
  west(1.679, 2.025, 1.515, -Q, 0.55, 0.23),
  west(-1.883, 0.768, 1.779, Q, 0.59, -0.137),
  west(1.883, 0.788, 1.8, -Q, 0.59, 0.21),
]
export const rothschild = works.map((w, i) => {
  const [s, t, h, angle, u, v, k, wall] = sites[i]
  const foot = floor617 + h,
    y = foot + k * w.height
  return {
    ...w,
    rothschild: true,
    zone: rothschildZone,
    wall,
    s,
    t,
    foot,
    angle,
    x: X + s,
    y,
    z: Z + t,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width ?? w.length ?? w.diameter,
    fh: w.height,
    view: [X + u, Z + v, Math.atan2(u - s, v - t), Math.atan2(y - 1.65, Math.hypot(u - s, v - t))],
  }
})
export const rothschildCuts = portals617.flatMap(({ edge, sign, depth, lip }) => [
  [sign * (edge + depth + 0.028), 0, 0.027, lip / 2],
  [sign * (edge + depth * 0.5), -1.12, depth / 2 + 0.005, 1.12 - lip / 2],
  [sign * (edge + depth * 0.5), 1.04, depth / 2 + 0.005, 1.04 - lip / 2],
  [sign * (edge + 0.806) * 0.5, S + 0.395, (edge - 0.806) * 0.5, 0.395],
  [(sign * edge + 0.2 + sign * 0.865) * 0.5, N - 0.09, (edge - 0.865 - sign * 0.2) * 0.5, 0.09],
])
export function rothschildSight(p, w) {
  if (p.zone && p.zone !== rothschildZone) return false
  const x = p.x - X,
    z = p.z - Z
  // Clip both ends of the deep marble reveals, including for a visitor
  // standing partway inside one of the reveals.
  if (z > S || z < N) return false
  for (const { sign, edge, depth, lip, bay, glass } of portals617) {
    const eye = x * sign,
      goal = w.s * sign
    if (goal > edge + depth && eye > edge + depth) return false
    for (const d of [edge, edge + depth]) {
      if ((eye - d) * (goal - d) >= 0) continue
      const t = (d - eye) / (goal - eye)
      if (Math.abs(z + (w.t - z) * t) > lip * 0.5 || 1.65 + (w.y - 1.65) * t > 3.31) return false
    }
    if ((w.wall === 'first' || w.wall === 'second') && w.s * sign > 0) {
      const u = x + ((w.s - x) * (S - z)) / (w.t - z)
      if (Math.abs(u - sign * bay) > glass / 2) return false
    }
  }
  return true
}
const pd = 'Tangopaso · Wikimedia Commons · Public domain'
function photo(key, zh, en, pins, width = 960, height = 720) {
  const main = key === 343009
  return [
    main ? rothschildZone.id : 's617_' + key,
    [zh, en],
    main ? rothschildZone.credit : pd,
    main ? rothschildZone.img : 'https://commons.wikimedia.org/?curid=' + key,
    pins.map(([n, x, y]) => [2420 + n, (x * 100) / width, (y * 100) / height]),
  ]
}
export const rothschildPhotos = [
  photo(
    343009,
    '通往布勒特伊厅 · 2014',
    'Toward the Breteuil room · 2014',
    [
      [0, 165, 405],
      [1, 189, 213],
      [2, 83, 216],
      [3, 276, 214],
      [7, 792, 408],
      [8, 753, 195],
      [9, 676, 229],
      [10, 861, 237],
      [11, 719, 333],
      [12, 817, 333],
    ],
    950,
    500,
  ),
  photo(80288946, '卡兰室与一号柜 · 2019', 'Carlin and case 1 · 2019', [
    [0, 692, 549],
    [1, 729, 287],
    [2, 608, 271],
    [4, 661, 449],
    [5, 704, 439],
    [6, 754, 451],
    [13, 174, 259],
    [20, 149, 477],
    [27, 242, 351],
    [29, 236, 430],
  ]),
  photo(67228303, '杜巴里夫人的瓷板斗柜 · 2018', 'Madame du Barry’s commode · 2018', [
    [0, 395, 418],
    [4, 343, 163],
    [5, 454, 132],
    [6, 610, 182],
  ]),
  photo(67238045, '瓷饰气压表 · 2018', 'Porcelain-mounted barometer · 2018', [[1, 468, 877]], 957, 2816),
  photo(80289223, '二号柜与勒勒室 · 2019', 'Case 2 and Leleu · 2019', [
    [7, 263, 535],
    [8, 219, 286],
    [10, 337, 339],
    [12, 303, 470],
    [36, 721, 333],
    [37, 722, 471],
  ]),
  photo(80289021, '卡兰室左侧 · 2019', 'Carlin, left wall · 2019', [
    [21, 315, 533],
    [22, 304, 372],
    [23, 284, 80],
    [26, 539, 280],
    [28, 535, 417],
    [32, 458, 517],
    [34, 92, 598],
    [14, 852, 507],
    [18, 637, 468],
    [13, 768, 176],
    [17, 617, 536],
    [20, 721, 653],
  ]),
  photo(80288992, '卡兰室右侧 · 2019', 'Carlin, right wall · 2019', [
    [13, 255, 172],
    [14, 280, 529],
    [15, 167, 441],
    [16, 319, 431],
    [17, 147, 570],
    [18, 123, 519],
    [19, 449, 521],
    [20, 333, 643],
    [24, 743, 480],
    [25, 754, 278],
    [27, 523, 274],
    [29, 523, 417],
    [30, 615, 206],
    [31, 925, 200],
    [33, 598, 523],
    [35, 936, 606],
  ]),
  photo(61657491, '卡兰室旧陈设 · 2017', 'Carlin, earlier arrangement · 2017', [
    [14, 279, 456],
    [4, 172, 334],
    [5, 238, 325],
    [6, 311, 334],
    [19, 497, 433],
    [25, 772, 238],
  ]),
  photo(80289286, '勒勒室后墙 · 2019', 'Leleu, tapestry wall · 2019', [
    [36, 472, 235],
    [37, 496, 578],
    [38, 110, 451],
    [39, 793, 449],
  ]),
  photo(67238116, '翻板写字柜 · 2018', 'Fall-front cabinet · 2018', [
    [40, 259, 556],
    [42, 209, 204],
    [46, 263, 372],
    [44, 186, 370],
    [45, 320, 374],
    [49, 347, 325],
    [38, 424, 418],
    [37, 742, 576],
    [36, 701, 256],
  ]),
  photo(67238094, '多屉柜 · 2018', 'Tall chest · 2018', [
    [41, 792, 513],
    [43, 808, 188],
    [47, 731, 325],
    [48, 831, 325],
    [50, 685, 279],
    [39, 601, 413],
    [37, 313, 574],
    [36, 259, 238],
  ]),
]
