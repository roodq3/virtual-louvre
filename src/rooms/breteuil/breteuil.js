import { findRoom, unit } from '../../core/palace.js'
import works from './breteuilArt.json' with { type: 'json' }
import {
  middle618,
  radius618 as R,
  half618 as B,
  lamp618 as L,
  offset618 as A,
  base618,
  sideDoor618,
  northDoor618,
} from './breteuilPlan.js'
export const breteuilZone = findRoom('618', 1),
  breteuilOrigin = middle618.map((v) => unit * v),
  floor618 = 0.027
const [X, Z] = breteuilOrigin
// Two pairs, with the gilded staffs towards the door. Like casts cannot
// be distinguished by number from the surviving installation photographs.
const stands = [
  [1, -1],
  [1, 1],
  [-1, -1],
  [-1, 1],
]
export const breteuil = works.map((w, i) => {
  const ceiling = !i,
    [sx, sz] = stands[i - 1] || [0, 0]
  const angle = (-sx * Math.PI) / 2,
    s = L * sx,
    t = A * sz,
    foot = floor618 + (ceiling ? 4.85 : base618)
  const y = ceiling ? 6.065 : foot + 0.45 * w.height
  const u = ceiling ? 0.19 : sx * 0.43,
    v = ceiling ? -1.65 : sz * 0.951
  return {
    ...w,
    breteuil: true,
    zone: breteuilZone,
    ceiling,
    wall: ceiling ? 'dome' : sx > 0 ? 'east' : 'west',
    s,
    t,
    foot,
    angle,
    x: X + s,
    y,
    z: Z + t,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width ?? w.diameter,
    fh: w.height ?? w.diameter,
    view: [X + u, Z + v, Math.atan2(u - s, v - t), Math.atan2(y - 1.65, Math.hypot(u - s, v - t))],
  }
})
export const breteuilCuts = [[0, R + 0.03, R, 0.038]]
for (const sx of [-1, 1]) {
  breteuilCuts.push(
    [sx * 1.093, 2.39, 0.141, 0.144],
    [(sx * (R + northDoor618 / 2)) / 2, -3.434, (R - northDoor618 / 2) / 2, 0.735],
  )
  for (const sz of [-1, 1]) {
    breteuilCuts.push(
      [sx * L, sz * A, 0.177, 0.177],
      [sx * 3.226, (sz * (R + sideDoor618 / 2)) / 2, 0.529, (R - sideDoor618 / 2) / 2],
    )
    for (let j = 0; j < 9; j++) {
      const t = ((j + 0.5) * (R - B)) / 9
      breteuilCuts.push([sx * (B + t + 0.04), sz * (R - t + 0.04), 0.06, 0.06])
    }
  }
}
export function breteuilSight(p, w) {
  const x = p.x - X,
    z = p.z - Z
  if (p.zone && p.zone !== breteuilZone) return false
  if (Math.abs(x) > R || Math.abs(z) > R) return false
  if (w.ceiling) return true
  const dx = w.s - x,
    dz = w.t - z
  for (const other of breteuil) {
    if (other === w || other.ceiling) continue
    const t = ((other.s - x) * dx + (other.t - z) * dz) / (dx * dx + dz * dz)
    if (t > 0 && t < 1 && Math.hypot(x + dx * t - other.s, z + dz * t - other.t) < 0.1) return false
  }
  return true
}
const commons = 'https://commons.wikimedia.org/?curid=',
  callet = 'Antoine-François Callet · Wikimedia Commons · Public domain'
export const breteuilPhotos = [
  [
    breteuilZone.id,
    ['南窗与两侧斜镜 · 2014', 'South window and mirrors · 2014'],
    breteuilZone.credit,
    breteuilZone.img,
    [
      [2471, 50, 9],
      [2473, 16.5, 61],
      [2475, 81, 61],
    ],
  ],
  [
    's618_77243334',
    ['门侧的十二枝烛台 · 2019', 'The candelabra flanking a doorway · 2019'],
    'Tangopaso · Wikimedia Commons · Public domain',
    commons + 77243334,
    [
      [2471, 49, 20],
      [2475, 12, 64],
      [2474, 49, 64],
      [2472, 96, 48],
    ],
  ],
  [
    's618_159447503',
    ['从 620 厅望向西门 · 2025', 'The west doorway seen from Room 620 · 2025'],
    'Tangopaso · Wikimedia Commons · Public domain',
    commons + 159447503,
    [[2474, 26.8, 46.1]],
  ],
  [
    's618_71634267',
    ['卡莱绘制的栏杆与人物', 'Callet’s painted balustrade and figures'],
    callet,
    commons + 71634267,
    [[2471, 53, 51]],
  ],
  [
    's618_101555464',
    ['穹顶画中的天空', 'Sky at the centre of the dome'],
    callet,
    commons + 101555464,
    [[2471, 49, 46]],
  ],
]
