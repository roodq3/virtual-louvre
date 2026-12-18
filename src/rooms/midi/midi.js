import { unit, findRoom } from '../../core/palace.js'
import art from './midiArt.json' with { type: 'json' }
import photos from './midiViews.json' with { type: 'json' }

// The rectangle of 165624 in the source SVG overlaps 640. Use the T
// formed by the cross landing and the bridge for the visitor surface.
export const midiZone = findRoom('165624', 1)
export const midiOrigin = [931 * unit, 339.1 * unit]
const [X, Z] = midiOrigin
export const stairEdge = 6.14
export const columnZ = [6.23, 10.26, 14.28]
export const midiCuts = [
  [0, 10.3, 0.59, 1.72],
  [-5.475, 1.19, 0.24, 0.24],
  [0, 0.45, 1.23, 0.377],
  ...[-1, 1].flatMap((k) => [
    ...columnZ.map((z) => [k * 1.615, z, 0.419, 0.419]),
    [k * 1.575, 10.13, 0.15, 4.08],
    [k * 3.97, stairEdge + 0.036, 0.83, 0.075],
    [k * 5.45, stairEdge + 0.036, 0.69, 0.075],
    [k * 2.13, stairEdge + 0.036, 0.49, 0.075],
  ]),
]
const poses = [
  // x,y,z, yaw, eye x,z, width and apparent height
  [0, 1.93, 10.3, Math.PI, 0, 5.77, 1.032, 1.7],
  [-5.475, 1.575, 1.19, 0.81, -4.39, 2.22, 0.35, 0.64],
  [0, 6.42, 8.1, Math.PI, 0.041, 3.35, 1.5, 0.73],
]
export const midi = art.map((w, k) => {
  const [s, y, t, angle, a, b, fw, fh] = poses[k]
  return {
    ...w,
    midi: true,
    zone: midiZone,
    x: X + s,
    z: Z + t,
    y,
    s,
    t,
    angle,
    fw,
    fh,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: 'midi-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function midiSight(p, w) {
  if (!w.midi) return true
  if (p.zone && p.zone !== midiZone) return false
  if (w.id === 1884) return true
  // The bridge is visible across the balustrade, but not through a shaft.
  const dx = w.x - p.x,
    dz = w.z - p.z
  for (const sign of [-1, 1])
    for (const z of columnZ) {
      const a = X + 1.615 * sign - p.x,
        b = Z + z - p.z
      const t = Math.min(1, Math.max(0, (a * dx + b * dz) / (dx * dx + dz * dz || 1)))
      if (Math.hypot(a - dx * t, b - dz * t) < 0.297) return false
    }
  return true
}
// Replace only the plan lines around the stair wells. The west and north
// doorways are retained, including the full reveal on the side of room 641.
export function stairWall(a, b, c, d) {
  return (
    Math.min(a, c) >= 921.69 &&
    Math.max(a, c) <= 940.31 &&
    Math.min(b, d) >= 348.49 &&
    Math.max(b, d) <= 363.11 &&
    Math.min(b, d) < 362.5
  )
}
const rear = photos.cl010007400.find((v) => v.file.endsWith('-3'))
const side = photos.cl010472801.find((v) => v.file.endsWith('-4'))
export const midiPhotos = [
  [
    'midiAxis',
    ['桥面与悬挂装置 · 2025 年', 'The bridge and installation · 2025'],
    art[2].credit,
    art[2].source,
    [
      [1882, 46.9, 59.4],
      [1884, 47, 21.4],
    ],
  ],
  [
    'midiWest',
    ['狮身人面像背面与商博良胸像 · 2024 年', 'The sphinx from behind and Champollion · 2024'],
    rear.credit,
    rear.source,
    [
      [1883, 9.4, 50.7],
      [1882, 51.2, 48.4],
    ],
  ],
  ['midiSide', ['柱廊与楼梯', 'Colonnade and stairs'], side.credit, side.source, [[1884, 50, 25.1]]],
  [
    'midiVault',
    ['南楼梯平台 · 2020 年', 'South landing · 2020'],
    midiZone.credit,
    'https://collections.louvre.fr/media/room_image/MO200029.jpg',
    [[1884, 51.4, 35]],
  ],
]
