import art from './assyriaArt.json' with { type: 'json' }
import { unit as u, findRoom } from '../../core/palace.js'
const zone = findRoom(230, 0)
const commons = 'https://commons.wikimedia.org/wiki/File:'
const hall = 'Salle_230_des_antiquit%C3%A9s_orientales_du_Louvre_'
const room = 'Room_230_of_the_Louvre%2C_display_case_'
const orient = 'Near_Eastern_Antiquities_in_the_Louvre'
export const bulls = commons + orient + '_-_Room_230_%28379%29.jpg'
export const palaceWall = commons + orient + '%2C_room_230_%281737%29.jpg'
export const crossAisle = commons + hall + '1.jpg'
export const opposite = commons + hall + '2.jpg'
const cabinetViews = [
  [2000, 1838, zone.img.replace('cache/resolve/room_image_style/', ''), zone.credit],
  [960, 720, commons + room + '2_%28389%29.jpg', 'Onceinawhile · 2022 · CC BY-SA 4.0'],
  [2816, 2112, opposite, 'Tangopaso · 2023 · Public domain'],
  [960, 1449, commons + orient + '%2C_room_230%2C_display_case_4_%281764%29.jpg'],
  [
    960,
    1272,
    commons + room + '5_%281743%29.jpg',
    null,
    commons + 'Sceaux_dans_la_salle_230_du_Louvre%2C_vitrine_5_%281755%29.jpg',
  ],
  [1466, 1300, commons + room + '6_%281740%29.jpg', null, commons + room + '6_%281741%29.jpg'],
]
export function assyriaPhoto(n) {
  const [imageWidth, h, source, credit, secondSource] = cabinetViews[n - 1]
  return {
    photo: n === 1 ? '/rooms/292013-full.jpg' : '/rooms/assyria-' + n + '.jpg',
    imageWidth,
    imageHeight: (1100 * h) / imageWidth,
    source,
    credit: credit || 'Darafsh · 2016 · CC BY-SA 3.0',
    secondSource,
  }
}
// Locations on the ground floor plan. Corners refer to the source pixels, before normalisation.
export const assyriaCases = [
  [
    1,
    1307,
    6,
    ['提尔巴尔西普的宫殿壁画', 'Palace paintings of Til Barsip'],
    [673.42, 110.73, 1],
    [2.37, 1.39, 0.7, 0.73],
    [1797, 971, 1886, 932, 1807, 1223, 1733, 1183],
    [676.78, 110.73],
  ],
  [
    2,
    1396,
    39,
    ['阿尔斯兰塔什象牙雕刻', 'Ivories from Arslan Tash'],
    [686.19, 105.64, 2],
    [2.1, 1.94, 0.56, 0.18],
    [181, 170, 730, 216, 747, 672, 165, 719],
    [686.19, 102.09],
  ],
  [
    3,
    1405,
    53,
    ['新亚述建筑装饰 · 南面', 'Neo-Assyrian architecture · South'],
    [681.53, 112.92, 0],
    [1.31, 1.99, 0.81, 0.17],
    [1440, 935, 1632, 936, 1632, 1267, 1440, 1282],
    [681.53, 115.83],
  ],
  [
    3,
    1405,
    53,
    ['金属器饰 · 北面', 'Metal fittings · North'],
    [681.53, 112.92 - 0.81 / u, 2],
    [1.31, 1.99, 0.81, 0.17],
    [949, 996, 1103, 996, 1103, 1205, 949, 1197],
    [681.53, 109.35],
    true,
  ],
  [
    4,
    1250,
    72,
    ['新亚述王室文书', 'Neo-Assyrian royal documents'],
    [683.12, 124.65, 0],
    [2.15, 1.99, 0.81, 0.17],
    [16, 390, 881, 207, 882, 1285, 18, 1054],
    [683.12, 127.56],
  ],
  [
    5,
    1293,
    35,
    ['新巴比伦时代', 'Neo-Babylonian Babylon'],
    [674.11, 124.73, 1],
    [1.55, 1.6, 0.51, 0.59],
    [0, 0, 960, 0, 960, 1272, 0, 1272],
    [677.34, 124.73],
  ],
  [
    6,
    1276,
    59,
    ['从波斯到帕提亚的巴比伦', 'Babylon from Persia to Parthia'],
    [674.19, 128.04, 1],
    [2.39, 1.6, 0.51, 0.59],
    [80, 277, 1466, 138, 1466, 1300, 0, 1300],
    [677.43, 128.04],
  ],
].map(([n, ref, count, names, pose, size, corners, stand, back = false]) => [
  230,
  n,
  ref,
  count,
  names,
  pose,
  size,
  corners.map((v) => (v * 1100) / cabinetViews[back ? 0 : n - 1][0]),
  stand,
  back,
])

// Inventory order follows the visitor's path. Bottom edge is in metres.
// A bull's long axis is east-west. Its side is the decorated face.
const sites = [
  [681.02, 101.19, 0.39, 0, 677.86, 103.48],
  [681.02, 105.94, 0.39, 2, 678.1, 103.51],
  [689.46, 105.97, 0.55, 2, 688.97, 102.86],
  [683.86, 100.95, 0.24, 0, 683.86, 103.5],
  [685.29, 101.0, 0.24, 0, 685.29, 103.5],
  [688.65, 101.01, 0.68, 0, 688.65, 103.63],
  [690.32, 103.48, 0.57, -1, 687.73, 103.48],
  [681.34, 94.86, 0.26, -1, 677.36, 94.86],
  [673.59, 98.01, 0.78, 1, 678.23, 98.01],
  [673.41, 119.09, 1.02, 1, 677.03, 119.09],
  // The upper and lower reliefs are on the same plane. Offset vantage points clear the sill.
  [691.58, 130.65, 2.39, -1, 687.84, 130.65],
  [691.58, 133.16, 2.41, -1, 687.93, 133.16],
  [691.58, 136.42, 2.39, -1, 687.84, 136.42],
  [691.58, 130.73, 0.33, -1, 688.7, 130.81],
  [691.58, 132.57, 0.33, -1, 687.82, 132.79],
  [691.58, 133.98, 0.33, -1, 687.82, 133.78],
  [691.58, 135.62, 0.86, -1, 688.46, 135.52],
  [691.58, 136.43, 0.33, -1, 689.12, 136.28],
  [683.96, 129.65, 1.16, 0, 684.36, 135.95],
  [686.07, 129.65, 0.34, 0, 686.07, 135.89],
  [687.64, 129.65, 1.55, 0, 687.65, 133.12],
  [687.48, 137.13, 0.86, 2, 686.2, 131.17],
  [685.08, 133.54, 0.32, -1, 681.72, 133.54],
]
export const assyria = art.map((work, i) => {
  const [px, pz, b, turn, sx, sz] = sites[i],
    angle = (turn * Math.PI) / 2,
    x = px * u,
    z = pz * u,
    y = b + (work.id === 692 ? 0 : work.height / 2)
  const dx = (sx - px) * u,
    dz = (sz - pz) * u
  return {
    ...work,
    n: '230',
    zone,
    wall: 'assyria' + i,
    assyria: true,
    x,
    y,
    z,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: work.width,
    fh: work.height,
    ...(i < 9 || work.id === 692 ? { radius: Math.max(work.width, work.depth) / 2 } : {}),
    view: [sx * u, sz * u, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
})
