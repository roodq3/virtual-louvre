import { findRoom, unit } from '../../core/palace.js'
import art from './seancesArt.json' with { type: 'json' }

// Room 1_130. Metres measured from the NW inside corner. See geometry663.py.
const q = Math.PI / 2
export const seancesZone = findRoom(663, 1)
export const seancesOrigin = [726.3 * unit, 275.3 * unit]
const [X, Z] = seancesOrigin
export const W = 12.74,
  D = 31.98,
  H = 9.23,
  south = 6.63,
  north = 11.05
// Cabinet, centre, north face, width, depth and height.
export const vitrines = [
  [40, 9.03, 9.95, 1.27, 2.13, 2.23],
  [39, 3.73, 9.95, 1.29, 2.13, 2.25],
  [32, 6.35, 16.29, 2.95, 2.19, 2.95],
]
export const pillarAxes = [-4.04, -2.31, 2.31, 4.04]
export const seancesCuts = [
  ...vitrines.map(([, x, z, w, d]) => [x, z + d / 2, w / 2, d / 2]),
  ...[1.13, D - 1.13].flatMap((z) =>
    pillarAxes.map((s) => [(z < D / 2 ? W - south : south) + s, z, 0.46, 0.46]),
  ),
  ...[2.87, 9.89].map((x) => [x, 0.09, x === 2.87 ? 2.87 : 0.048, 0.086]),
  [7.65, 0.09, 1.92, 0.086],
  [12.41, 0.09, 0.34, 0.086],
  ...[-1, 1].map((k) => [south + k * 1.22, D - 0.12, 0.14, 0.212]),
  [0.121, D / 2, 0.12, D / 2],
  [W - 0.121, D / 2, 0.12, D / 2],
]
// Sight lines use the individual component centres. Heights of assembled
// objects in the notices must not be added together.
export const mounts = { 2037: 0.04, 2039: 0.115 }
const positions = [
  // id, cabinet, x,y,z, yaw, observer X,Z, display width,height,depth
  [2035, 0, 6.37, H, 16, 0, 6.39, 12.89, 9.18, 29.42, 0.01],
  [2036, 40, 9.295, 0.618 + 0.545, 10.475, q, 10.84, 10.31, 0.74, 1.09, 0.28],
  [2037, 40, 8.833, 1.086 + 0.275, 10.783, -q, 7.36, 10.52, 0.59, 0.55, 0.3],
  [2038, 40, 8.84, 0.882 + 0.35, 11.562, -q, 7.42, 11.742, 0.81, 0.7, 0.21],
  [2039, 40, 9.31, 1.278 + mounts[2039] + 0.195 / 2, 11.389, q, 10.56, 11.412, 0.205, 0.195, 0.2],
  [2040, 32, 6.35, 0.94, 17.67, 0, 6.267, 19.899, 1.94, 0.39, 0.74],
  [2041, 32, 6.35, 1.45, 17.67, 0, 6.562, 19.994, 1.9, 0.75, 0.7],
  [2042, 39, 3.852, 1.098 + 0.166, 10.234, q, 5.488, 10.17, 0.315, 0.326, 0.28],
  [2043, 39, 3.852, 1.511, 10.234, q, 5.378, 10.274, 0.186, 0.174, 0.234],
  [2044, 39, 3.852, 1.23, 11.152, q, 5.51, 11.15, 0.15, 0.203, 0.168],
  [2045, 39, 3.852, 1.249, 10.744, q, 5.47, 10.712, 0.18, 0.265, 0.23],
  [2046, 39, 3.852, 1.19, 11.624, q, 5.51, 11.672, 0.17, 0.14, 0.17],
  [2047, 39, 4.156, 0.47, 11.022, q, 6.052, 11.022, 1.795, 0.355, 0.1],
  [2048, 32, 5.532, 0.568 + 0.095, 16.67, Math.PI, 5.486, 15.476, 0.2, 0.19, 0.34],
  [2049, 32, 5.532, 0.818, 16.67, Math.PI, 5.545, 15.496, 0.275, 0.12, 0.385],
  [2050, 32, 6.445, 0.568 + 0.1875, 16.665, Math.PI, 6.448, 15.332, 0.58, 0.375, 0.24],
  [2051, 32, 6.445, 1.0355, 16.665, Math.PI, 6.423, 15.464, 0.515, 0.185, 0.21],
]
export const seances = positions.map(([id, ramCase, s, y, t, angle, a, b, fw, fh, fd]) => {
  const item = art.find((w) => w.id === id)
  if (!item) throw Error('Unmatched Salle des Séances inventory ' + id)
  // Sight the right-hand pair of faces and the front wall below the projecting roof.
  const dx = a - s - (id === 2041 ? 0.328 : 0),
    dz = b - t + (id === 2048 ? 0.17 : 0)
  return {
    mountHeight: mounts[id] || 0,
    ...item,
    seances: true,
    ramesside: true,
    ramCase,
    ceiling: !ramCase,
    zone: seancesZone,
    wall: 'seances-' + id,
    s,
    t,
    x: X + s,
    y,
    z: Z + t,
    angle,
    nx: ramCase ? Math.sin(angle) : 0,
    nz: ramCase ? Math.cos(angle) : 0,
    fw,
    fh,
    fd,
    view: [X + a, Z + b, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
})
export function seancesSight(p, w) {
  if (p.zone && p.zone !== seancesZone) return false
  if (w.ceiling) return true
  const dx = p.x - w.x,
    dz = p.z - w.z
  if (Math.hypot(dx, dz) > 3.55) return false
  if (w.ref) return true
  if (w.ramCase === 39 && dx < 0) return false
  if (w.ramCase === 32 && (w.id <= 2041 ? dz < -0.3 : dz > 0.39)) return false
  return true
}

export const seancesPhotos = [
  [
    'axis663',
    ['会议厅与伊特鲁里亚陈列 · 2024', 'Etruscan galleries · 2024'],
    seancesZone.credit,
    'https://collections.louvre.fr/media/room_image/AE240147.jpg',
    [
      [2035, 50.8, 7.16],
      [2036, 11.81, 58.31],
      [2037, 17.46, 59.17],
      [2039, 17.61, 50.57],
      [2038, 23.04, 52.58],
      [2040, 51.38, 59.03],
      [2041, 47.9, 52.58],
      [2048, 55.87, 60.17],
      [2049, 55.87, 57.88],
      [2050, 50.0, 62.03],
      [2051, 50.36, 58.31],
      [2042, 86.45, 57.16],
      [2043, 86.3, 49.43],
      [2045, 83.33, 51.72],
      [2044, 81.52, 51.29],
      [2046, 79.71, 51.72],
      [2047, 78.55, 75.36],
    ],
  ],
  [
    'caere663',
    ['夫妻石棺与西侧展柜 · 2023', 'Sarcophagus and west display · 2023'],
    'Shonagon · CC0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=142544067',
    [
      [2040, 47.02, 76.77],
      [2041, 55.85, 32.66],
    ],
  ],
  [
    'banquet663',
    ['夫妻石棺正面 · 2023', 'Sarcophagus of the Spouses · 2023'],
    'Shonagon · CC0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=143183091',
    [
      [2040, 48.21, 79.51],
      [2041, 59.43, 27.92],
    ],
  ],
  [
    'frontal663',
    ['陶床与双人像 · 2026', 'Funerary bed and reclining couple · 2026'],
    'Shonagon · CC0 · Wikimedia Commons',
    'https://commons.wikimedia.org/?curid=189017607',
    [
      [2040, 48.21, 81.23],
      [2041, 59.43, 28.52],
    ],
  ],
]
