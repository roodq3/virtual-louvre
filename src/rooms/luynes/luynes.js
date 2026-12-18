import { findRoom, unit } from '../../core/palace.js'
import works from './luynesArt.json' with { type: 'json' }

export const luynesZone = findRoom('621', 1)
export const luynesOrigin = [844.3 * unit, 143.3 * unit]
const [X, Z] = luynesOrigin
// Coordinates within the west display, positive towards the south entrance.
// See research/621-wall.csv and research/621-envelope.csv.
export const luynes = works.map((w, i) => {
  const depth = i ? 0.14 : 0.12
  const z = Z + 1.08 + i * 1.54
  const y = 1.698 - i * 0.072
  const x = X + depth
  const d = i ? 0.86 : 1.99
  return {
    ...w,
    luynes: true,
    zone: luynesZone,
    wall: 'west',
    x,
    y,
    z,
    foot: y - w.height / 2,
    angle: Math.PI / 2,
    nx: 1,
    nz: 0,
    fw: i ? w.width : 1.31,
    fh: i ? w.height : 1.71,
    view: [x + d, z, Math.PI / 2, Math.atan2(y - 1.65, d)],
  }
})
export function luynesSight(p) {
  return (!p.zone || p.zone === luynesZone) && p.x > X + 0.17 && p.x < X + 3.02 && p.z > Z && p.z < Z + 5.77
}
const credit = 'Tangopaso · Wikimedia Commons · Public domain'
export const luynesPhotos = [
  [
    luynesZone.id,
    ['肖像和纪念物', 'Portrait and commemorative object'],
    luynesZone.credit,
    luynesZone.img,
    [
      [2515, 76.4, 30.8],
      [2516, 37.8, 39.2],
    ],
  ],
  [
    'luynes161319243',
    ['吕伊讷通道 · 2025', 'Passage de Luynes · 2025'],
    credit,
    'https://commons.wikimedia.org/?curid=161319243',
    [
      [2515, 44.2, 53.9],
      [2516, 22.9, 56.5],
    ],
  ],
  [
    'luynes134740351',
    ['特申和约纪念物 · 2023', 'Monument to the Peace of Teschen · 2023'],
    credit,
    'https://commons.wikimedia.org/?curid=134740351',
    [[2516, 50, 45]],
  ],
]
