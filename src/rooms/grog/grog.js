import { findRoom, unit } from '../../core/palace.js'
import entries from './grogArt.json' with { type: 'json' }

export const grogZone = findRoom('629', 1)
export const grogOrigin = [874.3 * unit, 158.1 * unit]
const [X, Z] = grogOrigin
const q = Math.PI / 2
// From the three closed edges of polygon 1_94. Positive Z points toward
// the unbroken cross-passage, not toward the front of the writing table.
export const glassLine = 3.734
export const base = 0.012
export const deskZ = 2.404
const chestTop = base + 0.955

function place([u, foot, d, angle, h, px, pz, dx = 0, dz = 0]) {
  pz = Math.max(pz, glassLine + 0.301)
  const x = u + dx,
    z = d + dz,
    y = foot + h
  return {
    zone: grogZone,
    grog: true,
    u,
    d,
    foot,
    angle,
    x: X + x,
    z: Z + z,
    y,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: angle === q ? 'west' : angle === -q ? 'east' : 'north',
    view: [X + px, Z + pz, Math.atan2(px - x, pz - z), Math.atan2(y - 1.65, Math.hypot(px - x, pz - z))],
  }
}
// Base, orientation and aiming points use the front view _MG_6236.
// Lateral viewing angles are essential to see past the desk sculpture.
const sites = [
  [0, 1.15, 0.096, 0, 1.849, -1.61, 4.376, -0.31],
  [-2.634, 1.15, 1.645, q, 1.77, 0.52, 4.285],
  [2.634, 1.15, 1.645, -q, 1.77, -0.51, 4.285],
  [0, 2.537, deskZ, 0, 0.325, -0.393, 4.27],
  [0, base, 0.432, 0, 0.653, -1.38, 4.146],
  [0, chestTop, 0.398, 0, 0.265, -0.629, 3.876],
  [-0.55, chestTop, 0.591, 0, 0.122, -0.804, 3.732],
  [0.55, chestTop, 0.591, 0, 0.122, 0.032, 3.871],
  [-2.213, base + 0.97, 0.516, Math.PI / 4, 0.459, -1.154, 3.677],
  [2.213, base + 0.97, 0.516, -Math.PI / 4, 0.459, 1.116, 3.777],
  [0, base, deskZ, 0, 0.755, -0.623, 4.072, -0.24, 0.265],
  [0.556, base + 0.782, deskZ - 0.008, 0, 0.239, 0.768, 3.74],
]
export const grog = entries.map((w, i) => ({ ...w, ...place(sites[i]), fw: w.width, fh: w.height }))
const collection = (zh, en, ...members) => ({
  zone: grogZone.key,
  pattern: /Salle 629\b/,
  title: [zh, en],
  members: new Set(members.map((id) => 'cl010' + id)),
})
export const grogGroups = {
  corners629: collection('花篮镶嵌角柜', 'Marquetry corner cupboards', 103622, 103629),
  urns629: collection('鎏金铜饰双瓶', 'Pair of mounted vases', 101290, 111595),
  sofas629: collection('织毯侧翼长沙发', 'Winged sofas', 111601, 117111),
  chairs629: collection('人物织毯扶手椅', 'Tapestry armchairs', 117112, 117113, 117115),
}
export const grogSets = []
for (const s of [-1, 1]) {
  const include = (ref, ...args) => {
    grogSets.push({ ...place(args), ref, id: ref, side: s, title: grogGroups[ref].title })
  }
  include('corners629', s * 2.213, base, 0.516, (-s * Math.PI) / 4, 0.69, s * 1.16, 3.71)
  include('urns629', s * 0.748, chestTop, 0.321, 0, 0.316, s * 1.637, 4.008)
  include('sofas629', s * 2.21, base, 1.853, -s * q, 0.72, s * 0.514, 3.85, s * 0.23, -0.108)
  include('chairs629', s * 1.305, base, 0.572, -s * 0.129, 0.828, s * 1.205, 3.723)
  include('chairs629', s * 2.2, base, 3.248, -s * 1.473, 0.826, s * 0.654, 4.754)
}
export function grogSight(p, w) {
  if (p.zone && p.zone !== grogZone) return false
  const z = p.z - Z
  if (z < glassLine - 0.05) return false
  const t = (z - glassLine) / (p.z - w.z)
  return Math.abs((p.x - X) * (1 - t) + (w.x - X) * t) < 2.69
}

export const grog629Photos = [
  [
    'grog291816',
    ['挂毯、灯具和家具', 'The tapestries and furniture'],
    '© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin',
    'https://collections.louvre.fr/media/room_image/_MG_6236.jpg',
    [
      [2625, 8.0909, 45.7396],
      [2624, 49.4091, 46.6258],
      [2626, 90.4545, 42.6721],
      [2627, 48.3182, 26.5167],
      [2628, 49.0, 79.6183],
      [2629, 48.9091, 69.5978],
      [2630, 41.7273, 70.9611],
      [2631, 55.8182, 70.6203],
      [2632, 19.6818, 65.4397],
      [2633, 76.9091, 63.5992],
      [2634, 47.5, 88.5481],
      [2635, 63.7727, 81.7996],
    ],
  ],
  [
    'grog67267857',
    ['左侧沙发与角柜', 'Seating on the left'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=67267857',
    [
      [2625, 30.625, 40.4688],
      [2632, 56.6667, 58.3594],
      [2635, 47.5, 75.7031],
    ],
  ],
  [
    'grog67267877',
    ['右侧沙发与角柜', 'Seating on the right'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=67267877',
    [
      [2626, 78.0208, 46.4844],
      [2633, 45.7292, 65.2344],
      [2634, 54.7917, 90.2344],
      [2635, 18.8542, 86.875],
    ],
  ],
  [
    'grog67416333',
    ['中柜与两侧座椅', 'The furniture in 2017'],
    'xiquinhosilva · Wikimedia Commons · CC BY 2.0',
    'https://commons.wikimedia.org/?curid=67416333',
    [
      [2629, 51.0417, 55.2262],
      [2630, 39.7917, 56.1622],
      [2631, 61.3542, 55.5382],
    ],
  ],
]
