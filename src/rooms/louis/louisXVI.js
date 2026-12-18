import { findRoom, unit } from '../../core/palace.js'
import entries from './louisXVIArt.json' with { type: 'json' }

// Rear wall 889.7–896.7 on the first floor. The last 53 cm of each side
// return cross the reveal into the public passage.
export const louisXVIZone = findRoom('631', 1)
export const louisXVIOrigin = [893.2 * unit, 158.1 * unit]
const [X, Z] = louisXVIOrigin
const q = Math.PI / 2
export const glassLine = 3.65,
  base = 0.014,
  mantelTop = 1.213
const front = 4.09
function place([u, foot, d, angle, h, px, pz = front, dx = 0, dz = 0]) {
  const x = u + dx,
    z = d + dz,
    y = foot + h
  return {
    zone: louisXVIZone,
    louisXVI: true,
    u,
    foot,
    d,
    angle,
    x: X + x,
    y,
    z: Z + z,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: angle === q ? 'west' : angle === -q ? 'east' : 'north',
    view: [X + px, Z + pz, Math.atan2(px - x, pz - z), Math.atan2(y - 1.65, Math.hypot(px - x, pz - z))],
  }
}

// Object origins are distinct from point targets, especially the mirror crest,
// projecting desk, chandelier and rug. Coordinates in metres from the rear wall.
const sites = [
  [-0.075, 0.024, 2.277, 0, 0.722, -0.62, front, 0, 0.31],
  [-1.832, base, 1.966, q, 0.984, -0.211, front, 0.144],
  [-2.205, 1.04, 1.965, q, 1.182, 0.079, 4.35],
  [-1.956, base + 1.278, 1.966, q, 0.251, -0.638],
  [-0.075, 2.402, 2.277, 0, 0.435, 0.36, 4.82],
  [0, mantelTop, 0.333, 0, 2.354, 1.492, 5.01],
  [0, base, 1.087, 0, 0.768, 0.934],
  [0, mantelTop, 0.554, 0, 0.26, 0.304],
  [0.361, mantelTop, 0.566, -0.08, 0.223, 0.342],
  [-0.352, mantelTop, 0.566, 0.08, 0.212, -0.393],
  [-1.663, base + 1.378, 0.254, 0, 0.29, -1.138],
  [-1.663, base, 0.252, 0, 1.134, -1.015, front, 0, 0.175],
  [1.847, base, 2.035, -q, 0.72, 0.234, front, -0.331],
  [2.205, 1.04, 1.978, -q, 1.372, 0.064, 4.354],
  [1.848, base + 0.99, 2.035, -q, 0.446, 0.467],
  [0, 0.022, 2.128, 0, 0, 0.64, front, 0.327, 1.013],
]
export const louisXVI = entries.map((w, i) => ({ ...w, ...place(sites[i]), fw: w.width, fh: w.height }))
function family(zh, en, ...numbers) {
  return {
    zone: louisXVIZone.key,
    pattern: /Salle 631\b/,
    title: [zh, en],
    members: new Set(numbers.map((n) => 'cl010' + n)),
  }
}
export const louisXVIGroups = {
  vases631: family('花瓶纹挂毯', 'Flower-vase hangings', '099074', '099854'),
  garlands631: family('花束纹挂毯', 'Floral borders', 102857, 114017),
  green631: family('绿釉瓷瓶烛台', 'Green porcelain candelabra', 104633, 114811),
  eagles631: family('鹰饰十枝烛台', 'Ten-light candelabra with eagles', 113626, 114773),
  floral631: family('花卉纹扶手椅', 'Armchairs with floral upholstery', 103107, 103108),
  bergere631: family('条纹软包扶手椅', 'Striped bergères', 115472, 115578),
  stripes631: family('花带纹边椅', 'Side chairs with floral borders', 100709, 114498, 114499, 115579),
  dogs631: family('鎏金铜炉架', 'Gilt bronze firedogs', '098601', 114764),
}
export const louisXVISets = []
function include(ref, sign, ...args) {
  louisXVISets.push({ ...place(args), id: ref, ref, side: sign, title: louisXVIGroups[ref].title })
}

for (const s of [-1, 1]) {
  include('vases631', s, s * 2.104, 1.07, 0.405, -s * 1.214, 1.288, 0.64 * s)
  include('garlands631', s, s * 1.079, 1.118, 0.322, 0, 1.213, s * 0.422)
  include('green631', s, s * 0.7, mantelTop, 0.538, 0, 0.391, s * 0.572)
  include('eagles631', s, 1.842, base + 0.99, 2.035 + s * 0.601, -q, 0.524, 0.669)
  include(
    'floral631',
    s,
    -1.835,
    base,
    1.966 + s * 1.11,
    q + s * 0.054,
    0.876,
    s < 0 ? 1.539 : -0.14,
    front,
    s < 0 ? 0.152 : 0,
    s < 0 ? 0.152 : 0,
  )
  include('bergere631', s, s * 1.008, base, 1.143, -s * 0.435, 0.761, s * 1.011, front, s * 0.108, -0.199)
  if (s < 0) include('stripes631', s, 1.617, base, 0.51, -0.19, 0.76, 0.342, front, 0.035, -0.19)
  else include('stripes631', s, 1.918, base, 3.167, -q + 0.057, 0.735, 0.69)
  include('dogs631', s, s * 0.454, base + 0.032, 0.759, 0, 0.374, s * 1.351)
}
export function louisXVISight(p, w) {
  if (p.zone && p.zone !== louisXVIZone) return false
  const z = p.z - Z
  if (z < glassLine - 0.05) return false
  const t = (z - glassLine) / (p.z - w.z)
  return Math.abs((p.x - X) * (1 - t) + (w.x - X) * t) < 2.225
}

export const louisXVI631Photos = [
  [
    'louisXVI291818',
    ['壁炉、写字桌与两侧陈设', 'The chimneypiece and desks'],
    '© 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander',
    'https://collections.louvre.fr/media/room_image/_ES_4861-Panorama-Ret.jpg',
    [
      [2645, 24.663, 61.0667],
      [2646, 16.4155, 52.8],
      [2647, 13.1642, 32.0],
      [2648, 15.9397, 41.4667],
      [2649, 22.3632, 12.4],
      [2655, 41.475, 41.0667],
      [2656, 40.4441, 49.0667],
      [2650, 53.4496, 11.0667],
      [2654, 48.8501, 44.1333],
      [2653, 56.1459, 44.1333],
      [2652, 52.4187, 44.1333],
      [2651, 49.3259, 60.2667],
      [2657, 89.4528, 84.0],
      [2659, 98.7312, 47.7333],
    ],
  ],
  [
    'louisXVI50509282',
    ['边柜、蓝瓷瓶与木马挂毯', 'The commode and Medici vase'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=50509282',
    [
      [2657, 50.3125, 70.3125],
      [2658, 57.5, 34.6875],
      [2659, 52.9167, 54.8438],
    ],
  ],
  [
    'louisXVI37213318',
    ['写字桌上的玻璃罩与壁炉', 'Glass case on the writing desk'],
    'Jean-Pierre Dalbéra from Paris, France · Wikimedia Commons · CC BY 2.0 · https://creativecommons.org/licenses/by/2.0/',
    'https://commons.wikimedia.org/?curid=37213318',
    [
      [2649, 24.2321, 17.3582],
      [2647, 18.43, 35.3091],
      [2646, 16.6098, 53.4293],
      [2653, 13.8794, 46.4014],
      [2654, 27.5313, 46.4014],
      [2655, 21.1604, 45.724],
      [2645, 33.7884, 64.6909],
      [2656, 63.3675, 54.5301],
      [2650, 89.0785, 17.4428],
      [2660, 39.1354, 89.4157],
    ],
  ],
  [
    'louisXVI50509186',
    ['展开的卷盖与写字板', 'The rolltop desk, open'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=50509186',
    [[2646, 43.8542, 33.3333]],
  ],
  [
    'louisXVI78757276',
    ['合起的卷盖与两侧座椅', 'Armchairs flanking the closed rolltop desk'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=78757276',
    [[2646, 55.3125, 33.75]],
  ],
  [
    'louisXVI78757299',
    ['美第奇式瓷瓶和相邻鹰首', 'The porcelain vase and eagle heads'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=78757299',
    [[2659, 52.9167, 33.0469]],
  ],
]
