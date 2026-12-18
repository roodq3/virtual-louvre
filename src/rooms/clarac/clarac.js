import { unit, findRoom } from '../../core/palace.js'
import data from './claracArt.json' with { type: 'json' }
export const claracZone = findRoom(649, 1)
export const claracOrigin = [753.1 * unit, 337.9 * unit]
const [X, Z] = claracOrigin,
  q = Math.PI / 2
export const C = 3.51,
  D = 4.485
// Locations are one-to-one with research/649-panels.csv. Keep west portal
// and east portal independent. The plan seams have unequal widths.
export const portals = [
  [0.074, 4.355, q],
  [6.946, 4.94, -q],
]
export const windows = [0.955, 6.065]
export const grisaille = [
  [0, 6.869, 1.817, -q, 0.955],
  [1, 6.869, 7.596, -q, 0.856],
  [2, 5.665, 8.806, 2 * q, 1.745],
  [3, C, 8.806, 2 * q, 1.812],
  [4, 1.355, 8.806, 2 * q, 1.745],
  [5, 0.151, 7.105, q, 0.943],
  [6, 0.151, 1.655, q, 0.88],
  [7, C, 0.157, 0, 1.357],
]
export const benches = [1.746, 6.638]
export const claracCuts = [
  ...portals.flatMap(([x, z, a]) =>
    [-1, 1].map((s) => [x + 0.095 * Math.sin(a), z + s * 1.683, 0.228, 0.44]),
  ),
  ...benches.map((z) => [0.544, z, 0.261, 0.798]),
  ...[0.955, 6.065].map((x) => [x, 0.28, 0.702, 0.232]),
  [C, 8.811, 0.965, 0.172],
]
export const clarac = data.map((w, i) => {
  const [s, y, t, a, b] = [
    [C, 6.574, D, 0.842, D],
    [6.593, 6.28, D, 2.019, D],
    [C, 4.179, 8.806, C, 4.12],
  ][i]
  return {
    ...w,
    zone: claracZone,
    clarac: true,
    ramesside: true,
    ceiling: i < 2,
    s,
    t,
    x: X + s,
    y,
    z: Z + t,
    nx: i === 1 ? -1 : 0,
    nz: i === 2 ? -1 : 0,
    angle: 0,
    fw: w.width,
    fh: w.height,
    wall: 'clarac-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function claracSight(p) {
  return !p.zone || p.zone === claracZone
}
const commons = 'https://commons.wikimedia.org/?curid='
export const claracPhotos = [
  [
    'clarac649',
    ['克拉拉克厅西门 · 2024 年', 'West doorway of the Salle Clarac · 2024'],
    claracZone.credit,
    'https://collections.louvre.fr/media/room_image/AE240777.jpg',
    [
      [2015, 50, 3.1],
      [2016, 29.7, 29.4],
      [2016, 70.6, 29.4],
      [2016, 15.4, 18.6],
    ],
  ],
  [
    'cities649',
    ['东侧七城与南墙 · 2019 年', 'The seven cities and the south wall · 2019'],
    'Tangopaso · 2019 · Public domain · Wikimedia Commons',
    commons + 78589438,
    [
      [2015, 40.7, 15.2],
      [2016, 64.6, 41],
      [2016, 85.9, 36.5],
    ],
  ],
  [
    'homer649',
    ['荷马与题记 · 2023 年', 'Homer and the frame inscriptions · 2023'],
    '2023 · Public domain · Wikimedia Commons',
    commons + 129166539,
    [[2014, 48.5, 41]],
  ],
]
