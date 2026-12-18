import { findRoom, unit } from '../../core/palace.js'
import records from './boudoirArt.json' with { type: 'json' }

export const boudoirZone = findRoom('628', 1)
export const boudoirOrigin = [909.1 * unit, 145.5 * unit]
const [X, Z] = boudoirOrigin
// u goes right as seen by the visitor, d is measured from the glass towards
// the viewer. The side cabinets turn in around the central opening.
export const fronts = {
  7: [-1.075, 0.934, 0.5546],
  1: [0, 0.622, 0],
  3: [1.089, 0.916, -0.5381],
  6: [2.128, 2.045, -Math.PI / 2],
  TP: [0, 4.433, Math.PI],
}
export const plinth = 1.034
const H = plinth
export const ledges = [
  ['7', -0.234, H + 0.294, 0.218],
  ['7', 0.235, H + 0.307, 0.221],
  ['7', 0, H + 0.526, 0.207],
  ['1', 0, H + 0.397, 0.416],
  ['1', 0, H + 0.611, 0.105],
  ['3', -0.175, H + 0.341, 0.191],
  ['3', 0.143, H + 0.486, 0.29],
]
// Cabinet, horizontal centre, base, depth, height of the selection point,
// observer X/Z and optional yaw relative to the vitrine. Final offsets
// target an exposed area of a surface when another object rests on it.
const sites = [
  ['7', 0, H + 0.526, -0.233, 0.255, -0.57, 1.921],
  ['7', 0, H + 0.591, -0.233, 0.074, -0.54, 1.93],
  ['1', 0, H + 0.611, -0.262, 0.074, 0, 1.62],
  ['1', 0, H + 0.416, -0.323, 0.054, 0.064, 1.983],
  ['1', -0.25, H, -0.203, 0.11, -0.268, 1.713],
  ['1', 0.003, H + 0.018, -0.221, 0.135, 0.111, 1.884],
  ['1', 0, H, -0.221, 0.041, -0.12, 1.748, 0, -0.079, 0.068],
  ['1', 0.236, H, -0.171, 0.05, 0.231, 1.617],
  ['3', -0.175, H + 0.341, -0.23, 0.183, 0.41, 1.926],
  ['3', 0.143, H + 0.486, -0.235, 0.158, 0.656, 1.817],
  ['3', -0.168, H, -0.221, 0.162, 0.387, 1.935],
  ['3', 0.168, H, -0.217, 0.138, 0.585, 2.124],
  ['TP', -0.284, 0.805, 0.048, 1.42, 0.19, 1.23],
  ['TP', -1.558, 0.014, 0.443, 0.651, 0.93, 1.653, 0.92],
  ['TP', -0.725, 0.779, 1.03, 0.151, 0.713, 1.924],
  ['TP', 1.565, 0.014, 0.812, 0.493, -0.63, 1.691, -Math.PI / 2],
  ['TP', 0.218, 0.014, 1.224, 0.228, -0.18, 1.794],
  ['6', 0, 0.037, 0.321, 0.67, 0.568, 2.03],
  ['7', 0, H - 0.04, -0.238, 0.035, -0.572, 1.97, 0, -0.195, 0.148],
  ['1', 0, H - 0.04, -0.238, 0.035, 0, 1.763, 0, -0.157, 0.153],
  ['3', 0, H - 0.04, -0.238, 0.018, 0.527, 1.95],
]
function placement([cab, u, foot, d, h, px, pz, rot = 0, du = 0, dd = 0]) {
  const [cx, cz, a] = fronts[cab],
    sin = Math.sin(a),
    cos = Math.cos(a)
  const modelX = cx + u * cos + d * sin,
    modelZ = cz - u * sin + d * cos,
    x = modelX + du * cos + dd * sin,
    z = modelZ - du * sin + dd * cos,
    y = foot + h
  return {
    zone: boudoirZone,
    boudoir: true,
    modelX,
    modelZ,
    cab,
    showcase: cab === 'TP' ? 'TP1 bis' : cab,
    x: X + x,
    y,
    z: Z + z,
    foot,
    nx: sin,
    nz: cos,
    angle: a + rot,
    wall: cab === 'TP' ? 'south' : cab === '6' ? 'east' : 'north',
    view: [X + px, Z + pz, Math.atan2(px - x, pz - z), Math.atan2(y - 1.65, Math.hypot(px - x, pz - z))],
  }
}
export const boudoir = records.map((w, i) => ({
  ...w,
  ...placement(sites[i]),
  fw: w.id === 2615 ? 2.02 : w.width || w.diameter,
  fh: w.id === 2615 ? 2.72 : w.id === 2606 ? w.depth : w.height,
}))
const pair = (zh, en, ...ids) => ({
  zone: boudoirZone.key,
  pattern: /Salle 628\b/,
  title: [zh, en],
  members: new Set(ids.map((n) => 'cl010' + n)),
})
const vitrine = (number, zh, en) => ({
  zone: boudoirZone.key,
  pattern: new RegExp('Vitrine ' + number + '$'),
  title: [zh, en],
})
export const boudoirGroups = {
  ewers628: pair('鸟首流漆壶', 'Lacquer ewers', 118053, 117256),
  serpents628: pair('双蛇柄水晶杯', 'Rock-crystal cups', 114228, 117816),
  vases628: pair('松石蓝六方瓷瓶', 'Turquoise vases', '098603', 117144),
  birds628: pair('天蓝釉瓷鹦鹉', 'Blue porcelain parrots', 117390, 112819),
  ruby628: pair('红色大理石高足杯', 'Red marble bowls', 110151, 114776),
  jade628: pair('金蛇纹玉杯', 'Jade cups', 111478, 117133),
  writing628: pair('玛丽·安托瓦内特的漆器文具盒', 'Marie Antoinette’s lacquer writing box', 103113),
  mounts628: vitrine('3', '3 号柜 · 镶嵌器物', 'Case 3 · Mounted objects'),
  watches628: vitrine('2A', '2A 柜 · 怀表与便笺盒', 'Case 2A · Watches and tablet cases'),
  gold628: vitrine('2B', '2B 柜 · 鼻烟盒与封蜡盒', 'Case 2B · Snuffboxes and sealing-wax cases'),
}
export const boudoirSets = [
  ['ewers628', '7', -0.234, H + 0.294, -0.234, 0.101, -0.747, 1.815],
  ['ewers628', '7', 0.235, H + 0.307, -0.234, 0.101, -0.305, 1.77],
  ['serpents628', '1', -0.113, H + 0.397, -0.181, 0.074, -0.123, 1.682],
  ['serpents628', '1', 0.113, H + 0.397, -0.181, 0.074, 0.123, 1.682],
  ['vases628', 'TP', -1.602, 0.902, 0.541, 0.103, 1.066, 1.856],
  ['vases628', 'TP', -1.485, 0.902, 0.377, 0.123, 0.59, 1.822],
  ['birds628', 'TP', -1.19, 0.779, 1.244, 0.145, 0.882, 1.993, -0.78],
  ['birds628', 'TP', -0.287, 0.779, 0.87, 0.155, -0.031, 1.91, 0.594],
  ['ruby628', 'TP', 1.59, 0.879, 0.393, 0.246, -0.805, 1.656],
  ['jade628', 'TP', 1.51, 0.879, 0.734, 0.205, -0.773, 1.868],
  ['jade628', 'TP', 1.512, 0.879, 1.125, 0.205, -0.814, 1.917],
  // MR 380 76 in the 2014 view. Its 2026 record is indexed under case 3.
  ['writing628', '7', 0, H, -0.219, 0.165, -0.572, 1.97],
].map(([ref, ...args]) => ({ ...placement(args), ref, id: ref, title: boudoirGroups[ref].title }))
export function boudoirSight(p, w) {
  if (p.zone && p.zone !== boudoirZone) return false
  const [cx, cz, a] = fronts[w.cab]
  const x = p.x - X - cx,
    z = p.z - Z - cz,
    s = Math.sin(a),
    c = Math.cos(a)
  if (w.cab === 'TP') return p.z < Z + 2.8
  if (w.cab === '6') return p.x < X + 1.53
  const dx = w.x - X - cx,
    dz = w.z - Z - cz
  const len = x * s + z * c
  if (len <= 0.01) return false
  const t = len / (len - dx * s - dz * c)
  return Math.abs((x + (dx - x) * t) * c - (z + (dz - z) * t) * s) < 0.369
}

export const boudoirPhotos = [
  [
    'boudoir291815',
    ['三座展柜', 'The three adjoining cases'],
    '© 2014 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah',
    'https://collections.louvre.fr/media/room_image/OO140369.jpg',
    [
      [2603, 19.0455, 54.4363],
      [2604, 19.1818, 59.3729],
      [2621, 19.5455, 85.7238],
      [2605, 49.1818, 59.9733],
      [2606, 49.1364, 65.5771],
      [2607, 43.3636, 79.3863],
      [2608, 49.4545, 77.6518],
      [2609, 49.1818, 80.6538],
      [2610, 54.7727, 80.3869],
      [2622, 50.8636, 83.6558],
      [2611, 75.7727, 65.1768],
      [2612, 83.3636, 61.1741],
      [2613, 75.1364, 77.0514],
      [2614, 83.9091, 79.2528],
      [2623, 76.2727, 85.0567],
    ],
  ],
  [
    'boudoir46440769',
    ['杜伊勒里宫寝室家具陈列', 'Furniture from the Tuileries'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46440769',
    [
      [2615, 53.3594, 19.5833],
      [2616, 10.5469, 36.3542],
      [2617, 26.0938, 40.5208],
      [2618, 87.2656, 42.5],
      [2619, 61.1719, 71.1458],
    ],
  ],
  [
    'boudoir46469662',
    ['漆器文具盒，开盖', 'Writing box'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46469662',
    [],
  ],
  [
    'boudoir46470776',
    ['小亭和香盒', 'Pavilion and incense box'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46470776',
    [
      [2603, 44.7656, 8.8459],
      [2604, 44.7656, 45.4599],
    ],
  ],
  [
    'boudoir46472983',
    ['水壶与水盆', 'Ewer with its basin'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46472983',
    [
      [2608, 45.7031, 43.761],
      [2609, 53.8281, 83.4798],
    ],
  ],
  [
    'boudoir45743865',
    ['带斜面的写字桌', 'Writing table'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=45743865',
    [[2620, 48.4375, 33.9192]],
  ],
]
