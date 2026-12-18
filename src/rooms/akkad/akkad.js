import art from './akkadArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'
const zone = findRoom(228, 0)
// Level 0 plan points. Centres, base above floor, orientation in quarter turns, viewing positions.
// The row with the two portrait heads is on a single stepped plinth.
const sites = {
  710: [635.57, 100.96, 0.39, 0, 635.57, 104.86],
  711: [634.22, 126.94, 0.42, 0, 634.22, 129.62],
  712: [638.81, 122.44, 0.47, -1, 636.44, 122.44],
  713: [632.85, 122.44, 0.42, 1, 635.3, 122.44],
  714: [638.79, 116.83, 0.31, -1, 636.24, 116.83],
  715: [638.79, 111.46, 0.38, -1, 636.1, 111.46],
  716: [632.64, 116.83, 0.35, 1, 635.14, 116.83],
  717: [632.64, 111.46, 0.42, 1, 635.22, 111.46],
  718: [631.48, 126.94, 0.68, 0, 631.48, 129.03],
  719: [638.66, 107.25, 0.51, -1, 636.2, 107.25],
  720: [635.69, 114.15, 1.12, 0, 635.69, 115.36],
  721: [635.69, 113.47, 1.788, 0, 635.69, 115.8],
  722: [635.69, 123.97, 0.986, 0, 635.69, 125.64],
  723: [637.96, 104.32, 1.025, 0.13, 638.43, 106.16],
  728: [642.78, 118.68, 0.97, -1, 640.05, 118.68],
  754: [632.78, 135.18, 0.81, 2, 632.78, 131.9],
}
export const akkad = art.map((w) => {
  const [a, b, base, turn, u, v] = sites[w.id],
    angle = (turn * Math.PI) / 2,
    y = base + w.height / 2
  const dx = (u - a) * unit,
    dz = (v - b) * unit
  return {
    ...w,
    n: '228',
    zone,
    akkad: true,
    wall: 'akkad' + w.id,
    x: a * unit,
    z: b * unit,
    y,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    radius: Math.max(w.width, w.depth) / 2,
    view: [u * unit, v * unit, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
})
export const akkadCatalogues = [
  [1, 1341, 25, '阿卡德滚筒印章', 'Akkadian cylinder seals'],
  [6, 1349, 18, '乌尔第三王朝', 'Third Dynasty of Ur'],
].map(([number, ref, count, zh, en]) => ({
  id: '228-' + number,
  zone,
  number,
  ref,
  count,
  title: [number + ' 号柜 · ' + zh, 'Case ' + number + ' · ' + en],
  unplaced: true,
}))
import photographs from './akkadPhotos.json' with { type: 'json' }
const key = (n, back) => 'akkad-' + n + (back ? '-north' : '')
export function akkadPhoto(n, back) {
  const name = key(n, back),
    [imageWidth, h, file] = photographs[name]
  return {
    photo: '/rooms/' + name + '.jpg',
    imageWidth,
    imageHeight: (1100 * h) / imageWidth,
    source: 'https://commons.wikimedia.org/wiki/File:' + file,
    credit: 'Rama · 2018 · CC BY-SA 3.0 FR',
  }
}
const cases = [
  [2, 1242, 39, 132.03, '阿卡德帝国', 'Empire of Akkad'],
  [3, 1243, 25, 123.41, '拉伽什第二王朝', 'Second Dynasty of Lagash'],
  [4, 1234, 39, 114.29, '神庙与墓葬的器物', 'Temples and tombs'],
  [5, 1355, 26, 105.19, '神庙的建造', 'Building the temple'],
]
export const akkadCases = cases.flatMap(([n, ref, count, z, cn, en]) =>
  [false, true].map((back) => {
    const x = 628.95,
      depth = 0.86,
      sign = back ? -1 : 1
    const pz = z + (sign * depth) / (2 * unit)
    const h = akkadPhoto(n, back).imageHeight
    const width = 2.096,
      height = 2.006
    return [
      228,
      n,
      ref,
      count,
      [cn + (back ? ' · 北面' : ' · 南面'), en + (back ? ' · North' : ' · South')],
      [x, pz, back ? 2 : 0],
      [width, height, depth, 0.183],
      [4, 3, 1096, 3, 1096, h - 3, 4, h - 3],
      [x, pz + sign * 3.28],
      back,
    ]
  }),
)
