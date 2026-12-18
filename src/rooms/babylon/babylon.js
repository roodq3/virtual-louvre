import art from './babylonArt.json' with { type: 'json' }
import images from './babylonPhotos.json' with { type: 'json' }
import { findRoom, unit } from '../../core/palace.js'
const zone = findRoom(291726)
export const skew = -0.078
export const front = Math.PI + skew
// Centres on the level 0 outline. The two side doors give the alignment
// of the pale stele in the background of the museum's 2021 photograph.
export const codeSite = [639.82, 89.1, 1.289, front, 3.64, 1.14]
const sites = {
  761: [645.3, 91.59, 0.798, skew, 1.82, 0.455],
  763: [645.05, 88.41, 1.554, front, 1.86],
  765: [634.82, 85.61, 1.242, Math.PI / 2 + skew, 1.84, 0.43],
  767: [638.934, 97.535, 1.022, front, 1.8, 0.29],
}
export const babylon = art.map((w) => {
  const [a, b, y, angle, length, radius] = sites[w.id],
    x = a * unit,
    z = b * unit,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    ...w,
    n: '227',
    babylon: true,
    zone,
    wall: 'babylon' + w.id,
    angle,
    x,
    y,
    z,
    nx,
    nz,
    radius,
    fw: w.width,
    fh: w.height,
    view: [x + nx * length, z + nz * length, angle, Math.atan2(y - 1.65, length)],
  }
})
// Lettered bays are separate references in the museum data, not aliases
// for the undivided number. Each row has its own set of ARKs.
const entries = [
  [1, 1315, 13, '汉谟拉比时代', 'Hammurabi and his time'],
  [3, 1314, 4, '君王与祈祷者', 'Rulers and worshippers'],
  ['5a', 1246, 13, '王室铭文', 'Royal inscriptions'],
  ['5b', 1233, 23, '神像与首饰', 'Divine figures and ornaments'],
  ['5c', 1404, 18, '金属与陶器', 'Metalwork and ceramics'],
  [6, 1232, 40, '陶俑与模印浮雕', 'Figurines and moulded reliefs'],
  [7, 1420, 2, '马里的狮首', 'Lion heads from Mari'],
  ['8a', 1236, 59, '马里王宫的生活', 'Life in the palace of Mari'],
  ['8b', 1238, 3, '马里的王权与奉献', 'Kingship and offerings at Mari'],
  ['8c', 1419, 3, '马里的印章', 'Seals of Mari'],
  [9, 1421, 8, '狮子神庙的奠基物', 'Foundation deposit of the Temple of the Lions'],
  [10, 1348, 10, '马里与幼发拉底河中游', 'Mari and the Middle Euphrates'],
  [11, 1286, 34, '马里墓葬的首饰', 'Jewellery from burials at Mari'],
  [12, 1283, 24, '马里墓葬的器物', 'Grave goods from Mari'],
  [13, 1274, 8, '巴比伦与亚述', 'Babylonia and Assyria'],
  [14, 1275, 27, '加喜特及其后的巴比伦', 'Kassite and later Babylonia'],
  [15, 1354, 29, '文学与科学', 'Literature and science'],
  [16, 1347, 52, '美索不达米亚印章', 'Mesopotamian seals'],
  [18, 1280, 1, '马里的狮子', 'Lion of Mari'],
  [19, 1279, 1, '伊丁·伊卢姆', 'Iddin-Ilum'],
  [20, 1422, 1, '马里葬瓮', 'Funerary jar from Mari'],
]
// Front centres, shelf dimensions in metres, rectification points on
// the 900 px study image and a visitor position in plan units.
const faces = {
  1: [
    [627.69, 93.76, 1],
    [2.818, 1.124, 0.404, 0.721],
    [0, 0, 900, 0, 900, 358.804, 0, 358.804],
    [630.68, 93.76],
  ],
  6: [
    [647.94, 78.39, 1],
    [2.31, 1.752, 0.41, 0.43],
    [7, 3, 877, 15, 876, 664, 6, 668],
    [651.32, 78.39],
  ],
  '8a': [
    [656.91, 78.64, 1],
    [5.28, 1.79, 0.58, 0.51],
    [16, 173, 875, 175, 876, 466, 14, 463],
    [660.81, 78.64],
  ],
  10: [
    [661.93, 78.46, -1],
    [1.406, 2.08, 0.72, 0.145],
    [21, 8, 896, 22, 889, 1271, 23, 1338],
    [658.46, 78.46],
  ],
  13: [
    [654.48, 92.26, 0],
    [1.02, 1.024, 0.49, 0.756],
    [149, 5, 832, 6, 821, 627, 133, 494],
    [654.48, 94.54],
  ],
}
export const babylonCases = entries
  .filter(([n]) => faces[n])
  .map(([n, ref, count, cn, en]) => {
    const [position, dims, corners, view] = faces[n]
    return [227, n, ref, count, [cn, en], position, dims, corners.map((t) => (t * 11) / 9), view]
  })
export const babylonCatalogues = entries
  .filter(([n]) => !faces[n])
  .map(([number, ref, count, cn, en]) => ({
    id: '227-' + number,
    zone,
    ref,
    count,
    number,
    unplaced: true,
    title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
  }))
export function babylonPhoto(n) {
  const [imageWidth, h, file, credit] = images[n]
  return {
    photo: '/rooms/babylon-' + n + '.jpg',
    imageWidth,
    imageHeight: (1100 * h) / imageWidth,
    source: 'https://commons.wikimedia.org/wiki/File:' + file,
    credit,
  }
}
