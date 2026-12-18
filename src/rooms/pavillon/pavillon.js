import { findRoom, unit } from '../../core/palace.js'
import art from './pavillonArt.json' with { type: 'json' }

// Centre lines in metres from the north-west inside corner of the chapel.
// Research: pavillon.py. The museum's two SVG index rectangles overlap.
export const chapelZone = findRoom('291788', 1),
  landingZone = findRoom('232197', 1)
export const pavillonOrigin = [715.2 * unit, 241.8 * unit]
const [X, Z] = pavillonOrigin
export const westFace = 15.47,
  eastFace = 16.64,
  east = 22.62,
  length = 12.48,
  axis = 18.46,
  mid = 6.175
export const threshold = 15.565,
  jamb = 0.956,
  lintel = 2.925
export const northColumns = [axis - 1.412, axis + 1.412],
  columnLine = 0.654
export const columnSet = art.slice(1).map((w) => w.id)
export const pavillonCuts = [
  ...northColumns.map((x) => [x, columnLine, 0.198, 0.198]),
  ...[-1, 1].flatMap((k) => [
    [threshold - 0.47, mid + k * jamb, 0.48, 0.046],
    [(westFace + eastFace) / 2, mid + k * 1.552, 0.61, 0.607],
    [east - 0.242, mid + 3.321 * k, 0.235, 0.737],
    ...[0.099, 12.25].map((z) => [axis + k * 1.579, z, 0.65, 0.166]),
  ]),
  [east - 0.218, mid, 0.207, 1.84],
  [axis + 1.401, 1.095, 0.162, 0.252],
]
export const pavillon = art.map((w, k) => {
  const grille = k === 0
  const s = grille ? threshold : axis,
    t = grille ? mid : columnLine
  const angle = grille ? Math.PI / 2 : 0
  const a = grille ? 11.64 : 18.064,
    b = grille ? 6.436 : 3.365
  const tx = grille ? s : northColumns[0],
    ty = grille ? 3.778 : 1.184
  return {
    ...w,
    pavillon: true,
    grille,
    zone: grille ? chapelZone : landingZone,
    // The four numbers are a group, never a guess at the order of the shafts.
    columnSet: grille ? null : columnSet,
    wall: grille ? 'chapelle-entry' : 'palier-columns',
    s,
    t,
    x: X + s,
    y: grille ? 2.25 : 1.184,
    z: Z + t,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: grille ? 2.53 : northColumns[1] - northColumns[0],
    fh: w.height,
    view: [X + a, Z + b, Math.atan2(a - tx, b - t), Math.atan2(ty - 1.65, Math.hypot(a - tx, b - t))],
  }
})
export function pavillonSight(p, w) {
  const x = p.x - X,
    z = p.z - Z
  if (!w.grille) {
    return (!p.zone || p.zone === landingZone) && x > eastFace - 0.08 && z > -0.04 && z < 6.75
  }
  // The grille sits on the boundary. Trace against the masonry on the
  // landing side as well as the edge of the recess inside the chapel.
  if (p.zone && p.zone !== chapelZone && p.zone !== landingZone) return false
  if (x < westFace - 0.04) return Math.abs(z - mid) < 2.16 + 1.75 * (westFace - x)
  if (x < eastFace + 0.026) return Math.abs(z - mid) < jamb
  return (Math.abs(z - mid) * (eastFace - threshold)) / (x - threshold) < jamb
}
const src = 'https://collections.louvre.fr/media/room_image/'
const commons = 'https://commons.wikimedia.org/?curid='
export const chapelPhotos = [
  [
    'reverse600',
    ['从礼拜堂望向平台 · 2019', 'Looking out of the chapel · 2019'],
    'Sandra Soster · CC BY-SA 4.0 · Wikimedia Commons',
    commons + '122599625',
    [[2052, 52, 22]],
  ],
  [
    'crest600',
    ['铁门上部横饰 · 2011', 'Ironwork above the doorway · 2011'],
    'jimmyweee · CC BY 2.0 · Wikimedia Commons',
    commons + '26286419',
    [[2052, 50, 50]],
  ],
  [
    'chapelle600',
    ['礼拜堂历史陈列 · 2016', 'Chapel installation · 2016'],
    chapelZone.credit,
    src + 'MO160864.jpg',
    [],
  ],
]
export const landingPhotos = [
  [
    'horloge600',
    ['北门与礼拜堂入口 · 2023', 'North doorway and chapel entrance · 2023'],
    landingZone.credit,
    src + 'Pavillon%20Sully_%20palier%20du%201er%20%C3%A9tage.jpg',
    [
      [columnSet[0], 71.42, 58.18],
      [columnSet[0], 90.66, 58.07],
    ],
  ],
]
