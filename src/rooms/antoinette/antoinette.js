import { findRoom, unit } from '../../core/palace.js'
import records from './antoinetteArt.json' with { type: 'json' }

export const antoinetteZone = findRoom('627', 1)
export const antoinetteOrigin = [901.6 * unit, 145.5 * unit]
const [X, Z] = antoinetteOrigin
// u is horizontal to a visitor facing the showcases. Depth is measured
// forward from the lining. Use the midpoint where both photographs overlap.
export const caseCentre = 5.365,
  back = -2.144,
  base = 0.637
export const caseB = 7.364,
  caseA = 9.461
const sites = [
  ...[
    [-0.9106, -0.5456],
    [-0.5878, -0.3237],
    [-0.31215, -0.10875],
    [0, 0],
    [0.30755, -0.10155],
    [0.58195, -0.31405],
    [0.9157, -0.5222],
  ].map(([u, y]) => [u, y + 2.403, 0.047, 0.24, 0.24, -0.405]),
  [-0.451, 1.876, 0.185, 0.102, 0.115, -0.769],
  [-0.242, 1.919, 0.191, 0.27, 0.19, -0.632],
  [-0.004, 1.875, 0.18, 0.15, 0.11, -0.755],
  [0.212, 1.856, 0.191, 0.175, 0.065, -0.705],
  [0.078, 1.217, 0.203, 0.32, 0.154, -0.585],
  [0.46, 1.282, 0.14, 0.388, 0.27, -0.49],
  [0, 1.686, 0.049, 0.247, 0.247, -0.566],
  [0, 1.295, 0.047, 0.21, 0.21, -0.637],
  [0, 0.793, 0.375, 0.3, 0.25, -0.466],
  [-0.196, 0.681, 0.402, 0.462, 0.055, -0.39, -0.217],
  [-0.524, 0.754, 0.467, 0.82, 0.19, 0.098],
  [-0.065, 0.854, 0.22, 0.11, 0.22, -0.5],
  [0.601, 0.795, 0.245, 0.16, 0.09, -0.44],
  [0.465, 0.648, 0.611, 0.145, 0.145, -0.708],
  [-0.348, 1.011, 0.152, 0.17, 0.28, -0.575],
]
function point(z, u, y, d, fx = -0.54, du = 0) {
  const x = back + d
  return {
    zone: antoinetteZone,
    antoinette: true,
    x: X + x,
    y,
    z: Z + z - u,
    nx: 1,
    nz: 0,
    wall: 'west',
    angle: Math.PI / 2,
    view: [X + fx, Z + z - u - du, Math.atan2(fx - x, -du), Math.atan2(y - 1.65, Math.hypot(fx - x, du))],
  }
}
export const antoinette = records.map((w, i) => {
  const b = i >= 13 && i <= 16
  const [u, y, d, fw, fh, fx, du] = sites[i]
  return {
    ...w,
    ...point(b ? caseB : caseCentre, u, y, d, fx, du),
    showcase: b ? '8B' : '8C',
    fw: w.diameter && i < 7 ? w.diameter : fw,
    fh: w.diameter && i < 7 ? w.diameter : fh,
    foot: y - fh * 0.5,
  }
})

export const antoinetteGroups = {
  biscuit627: {
    zone: antoinetteZone.key,
    pattern: /Vitrine 8A$/,
    title: ['塞夫尔素瓷雕塑', 'Sèvres biscuit figures'],
    members: new Set(['cl010104954', 'cl010117025']),
  },
  kit627: {
    zone: antoinetteZone.key,
    pattern: /Vitrine 8C$/,
    title: ['旅行箱与随身用具', 'Travelling case and accessories'],
    inventory: /^OA 9594(?: |$)/,
  },
}
export const antoinetteSets = [
  ['biscuit627', caseA, -0.435, 1.356, 0.373],
  ['biscuit627', caseA, 0.427, 1.354, 0.39],
  ['kit627', caseCentre, 0.281, 0.716, 0.565],
  ['kit627', caseCentre, 0.154, 0.823, 0.223],
].map(([ref, ...pos]) => ({ ...point(...pos), id: ref, ref, title: antoinetteGroups[ref].title }))
export function antoinetteSight(p, w) {
  if ((p.zone && p.zone !== antoinetteZone) || p.x < X - 1.31) return false
  const z = w.z - Z
  const [left, right] = z < 6.709 ? [4.094, 6.63] : z < 8.08 ? [6.787, 7.953] : [8.153, 10.754]
  const crossed = z + ((p.z - w.z) * (X - 1.325 - w.x)) / (p.x - w.x)
  return crossed > left && crossed < right
}
const dir = 'https://commons.wikimedia.org/?curid='
function photo(id, zh, en, width, height, points) {
  const official = id === 291814
  return [
    'antoinette' + id,
    [zh, en],
    official
      ? antoinetteZone.credit
      : id >= 140000000
        ? 'Shonagon · Wikimedia Commons · CC0'
        : 'Tangopaso · Wikimedia Commons · Public domain',
    official ? 'https://collections.louvre.fr/media/room_image/_MG_8759.jpg' : dir + id,
    points.map(([k, x, y]) => [k, (x * 100) / width, (y * 100) / height]),
  ]
}
export const antoinettePhotos = [
  photo(291814, '长廊窗边与两座展柜', 'The window and two showcases', 2200, 1466, [
    [2594, 88, 428],
    [2595, 86, 701],
    [2596, 172, 968],
    [2597, 284, 1026],
    [2583, 796, 221],
    [2584, 883, 207],
    [2585, 958, 275],
    [2586, 1017, 373],
    [2587, 1079, 461],
    [2588, 850, 399],
    [2589, 898, 390],
    [2590, 975, 430],
    [2591, 1023, 447],
    [2592, 966, 665],
    [2593, 1056, 654],
    [2598, 940, 883],
    [2599, 883, 797],
    [2600, 1065, 816],
  ]),
  photo(77270471, '挂盘与王后的旅行箱', 'Hanging plates and the queen’s case', 1280, 1707, [
    [2581, 465, 737],
    [2582, 548, 641],
    [2583, 626, 538],
    [2584, 730, 463],
    [2585, 849, 475],
    [2586, 961, 546],
    [2588, 572, 715],
    [2589, 649, 682],
    [2590, 725, 690],
    [2591, 805, 683],
    [2592, 760, 971],
    [2593, 919, 949],
    [2598, 478, 1197],
    [2599, 655, 1118],
    [2600, 881, 1209],
    [2601, 889, 1333],
    [2602, 558, 1095],
  ]),
  photo(145051365, '汤锅与托盘', 'Soup pot and stand', 1280, 1173, [
    [2596, 639, 502],
    [2597, 302, 946],
  ]),
  photo(145051367, '卷耳酒瓶冰桶', 'Bottle cooler', 1280, 1218, [[2589, 625, 632]]),
  photo(45743748, '玛丽·安托瓦内特胸像', 'Bust of Marie Antoinette', 1280, 1707, []),
  photo(144852636, '忧思', 'Melancholy', 1280, 2028, []),
]
