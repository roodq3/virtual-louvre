import { teaPins, teaPhoto } from '../tea/tea.js'
import { findRoom, unit } from '../../core/palace.js'
import works from './porcelainArt.json' with { type: 'json' }

// Centreline of each alcove and the transverse enfilade, in plan units.
// The support line in each dated photograph is above the floor.
export const cases = {
  619: { centre: 822.1, base: 0.53, width: 2.5, photo: 77270619 },
  620: { centre: 839, base: 0.47, width: 2.52, photo: 77270700 },
}
export const axis = 164.9 * unit,
  glass = -3.51,
  back = -4.036,
  threshold = -1.2
export const porcelain = works.map((w) => {
  const bay = cases[w.n]
  const zone = findRoom(w.n, 1)
  const height = w.height
  const sites = w.places.map(([s, dy]) => {
    const foot = bay.base + Math.max(0, dy)
    const x = bay.centre * unit + s
    const y = foot + 0.5 * height
    const z = axis + back + (w.id === 2492 || w.id === 2493 ? 0.117 : 0.244)
    return { x, y, z, foot, s }
  })
  const { x, y, z } = sites[0],
    fw = w.width ?? w.diameter
  const d = 1.42
  return {
    ...w,
    ...sites[0],
    porcelain: true,
    sites,
    zone,
    wall: 'north',
    fw,
    fh: height,
    nx: 0,
    nz: 1,
    angle: 0,
    view: [x, z + d, 0, Math.atan2(y - 1.65, d)],
  }
})
export function porcelainSight(p, w) {
  if (p.zone && p.zone !== w.zone) return false
  const x = p.x - cases[w.n].centre * unit,
    z = p.z - axis
  return Math.abs(x) < 1.415 && z > glass && z < 0.46
}
const commons = 'https://commons.wikimedia.org/?curid=',
  credit = 'Tangopaso · Wikimedia Commons · Public domain'
function album(n) {
  const id = cases[n].photo
  const points = porcelain
    .filter((w) => w.zone.n === String(n))
    .flatMap((w) =>
      w.places.map(([, , x, t, b]) => [
        w.id,
        +(x / 9.6).toFixed(2),
        +((t + b) / (n === 619 ? 25.6 : 14.4)).toFixed(2),
      ]),
    )
  return [['bay' + id, ['北侧 1B 展柜 · 2019', 'North case 1B · 2019'], credit, commons + id, points]]
}
const riahi = findRoom(620, 1)
export const grogPhotos = album(619)
export const riahiPhotos = [
  ...album(620),
  [
    riahi.id,
    ['1A 与 1B 展柜', 'Cases 1A and 1B'],
    riahi.credit,
    riahi.img,
    [
      ...teaPins,
      [2499, 61, 48],
      [2496, 69, 36],
      [2497, 77, 31],
      [2498, 86, 32],
      [2507, 77, 58],
      [2509, 70, 84],
      [2510, 83, 88],
    ],
  ],
  [
    's618_159447503',
    ['通往布勒特伊厅的西门 · 2025', 'West door to Salle Breteuil · 2025'],
    credit,
    commons + 159447503,
    [
      [2499, 94.7, 55.3],
      [2504, 93, 69.6],
      [2511, 88, 84],
    ],
  ],
  teaPhoto,
]
