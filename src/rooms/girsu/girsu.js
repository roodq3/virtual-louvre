import { unit, findRoom } from '../../core/palace.js'
const credit = '© 2024 Musée du Louvre, Dist. GrandPalaisRmn / Stéphane Maréchalle'
const media = 'https://collections.louvre.fr/media/cache/large/0000000021/0000121794/'
const east = 607.75 * unit,
  north = 148.78 * unit
export const stele = {
  id: 660,
  ark: 'cl010121794',
  inv: 'AO 50',
  file: '660',
  wall: 'girsu',
  stele: true,
  lic: 'Louvre · usage privé / personal use',
  n: '236',
  zone: findRoom(236, 0),
  source: media + '0001307742_OG.JPG',
  credit,
  pixels: [968, 1500],
  reverse: { source: media + '0001307764_OG.JPG', credit, pixels: [995, 1500] },
  x: east,
  z: north,
  y: 1.18,
  angle: Math.PI / 2,
  nx: 1,
  nz: 0,
  fw: 1.3,
  fh: 1.8,
  width: 1.3,
  height: 1.8,
  depth: 0.11,
  view: [612.21 * unit, north, Math.PI / 2, Math.atan2(-0.47, 4.46 * unit - 0.56)],
  title: ['秃鹫碑', 'Stele of the Vultures'],
  artist: ['苏美尔 · 吉尔苏', 'Sumer · Girsu'],
  date: ['约公元前 2450 年', 'c. 2450 BC'],
  medium: ['石灰岩浅浮雕', 'Limestone, low relief'],
  description: [
    '碑的一面，拉格什统治者埃安那图姆率领队列整齐的士兵向前行进。上方的秃鹫衔着战死者的残肢飞走。转到另一面，巨大的宁吉尔苏神手持网罗俘虏的大网。七块石灰岩残片从人和神的视角，讲述拉格什对温马的同一场胜利。',
    'On one face Eannatum of Lagash leads soldiers marching in tight formation. Vultures carry off parts of the fallen above them. On the other face the towering god Ningirsu holds a net filled with captives. Seven surviving limestone fragments tell the story of the victory over Umma from human and divine perspectives.',
  ],
}
export const girsuCases = [
  [
    236,
    1,
    1235,
    30,
    ['从贾尔莫到欧贝德', 'From Jarmo to Ubaid'],
    [601.18, 154.78, 1],
    [4.38, 2.15, 0.61, 0.14],
    [0, 46, 1311, 151, 1262, 831, 0, 897].map((v) => (1100 * v) / 1350),
    [604.22, 154.78],
  ],
  [
    236,
    2,
    1292,
    103,
    ['乌鲁克与杰姆代特·纳斯尔', 'Uruk and Jemdet Nasr'],
    [601.18, 142.65, 1],
    [4.28, 2.15, 0.61, 0.14],
    [0, 0, 1100, 0, 1100, 2187, 0, 2187],
    [604.22, 142.65],
  ],
  [
    236,
    3,
    1290,
    13,
    ['文字的诞生', 'The birth of writing'],
    [609.23, 151.61, 1],
    [1.48, 1.14, 0.44, 0.89],
    [12, 9, 837, 8, 838, 650, 12, 650].map((v) => (1100 * v) / 850),
    [611.46, 151.61],
  ],
  [
    236,
    4,
    1284,
    12,
    ['温马与拉格什', 'Umma and Lagash'],
    [609.3, 145.91, 1],
    [1.48, 1.25, 0.44, 0.84],
    [230, 117, 731, 85, 724, 528, 233, 484].map((v) => (1100 * v) / 900),
    [611.6, 145.91],
  ],
  [
    236,
    5,
    1245,
    30,
    ['吉尔苏古城的神庙', 'The temples of Girsu'],
    [613.81, 142.62, -1],
    [4.46, 2.03, 0.61, 0.14],
    [36, 158, 787, 241, 780, 523, 52, 636],
    [610.32, 142.9],
  ],
  [
    236,
    6,
    1241,
    49,
    ['吉尔苏的早王朝时代', 'Early Dynastic Girsu'],
    [613.81, 154.78, -1],
    [4.23, 2.0, 0.62, 0.17],
    [70, 93, 1256, 68, 1192, 809, 78, 704].map((v) => (1100 * v) / 1300),
    [610.98, 154.78],
  ],
]
export const commons = 'https://commons.wikimedia.org/wiki/File:'
export const windowFile = commons + 'Salle_236_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg'
export const steleEast = commons + 'St%C3%A8le_aux_vautours_20_Face_historique_Ensemble_.jpg'
export const steleWest = commons + 'St%C3%A8le_aux_vautours_00_Face_mythologique_Vue_d%27ensemble.jpg'
export function roomPhoto(n) {
  const id = [9083, null, 9147, 9166, null, 9085][n - 1]
  return {
    photo: '/rooms/girsu-' + n + '.jpg',
    imageWidth: n === 2 ? 422 : 2200,
    imageHeight: 1100 * (n === 2 ? 839 / 422 : n === 3 ? 3066 / 3965 : 2 / 3),
    source: n === 2 ? windowFile : commons + 'Room_236_display_' + n + '-IMG_' + id + '.JPG',
    credit: n === 2 ? 'Tangopaso · 2023 · Public domain' : 'Rama · 2018 · CC BY-SA 3.0 FR',
    sculpted: n === 2,
  }
}
// Local X from the centre of the vitrine, height of centre, inset, width, height and depth in m.
// AO 8842 is displayed landscape, using the aspect of the relief in the photograph.
export const byre = {
  cl010135944: [0.28, 1.49, 0.48, 0.112, 0.17, 0.021],
  cl010169540: [0.535, 1.49, 0.48, 0.215, 0.151, 0.022],
  cl010155610: [0.55, 1.277, 0.186, 0.125, 0.133, 0.088],
}
