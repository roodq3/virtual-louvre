import art from './chapelArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

// North-west corners of the rectangular interiors on niveau 0, without the door reveals.
export const origins = {
  325: [933.3 * unit, 273.1 * unit],
  328: [934.9 * unit, 352.1 * unit],
}
const sites = [
  // centre in local metres, yaw, eye, display extents, cabinet number
  [1.78, 3.05, 5.25, 0, 1.83, 3.18, 2.53, 2.55],
  [2.56, 1.67, 6.81, Math.PI, 2.5, 5.58, 0.46, 0.525, 2],
  [1.815, 1.73, 0.12, 0, 1.815, 4.38, 2.47, 3.6],
  [2.7, 0.976, 1.94, -Math.PI / 2, 1.36, 2.95, 1.63, 0.205],
]
export const chapels = art.map((w, i) => {
  const [x, z] = origins[w.n]
  const [s, y, t, angle, a, b, fw, fh, number] = sites[i]
  return {
    ...w,
    chapel: true,
    ceiling: i === 0,
    templeModel: i === 3,
    zone: findRoom(w.n, 0),
    wall: 'chapel-' + i,
    number,
    x: x + s,
    z: z + t,
    s,
    t,
    y,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw,
    fh,
    view: [x + a, z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const chapelCases = [
  [1, 223, 2, '哈特谢普苏特', 'Hatshepsut'],
  [2, 230, 1, '哈索尔', 'Hathor'],
].map(([number, ref, count, cn, en]) => ({
  id: '325-' + number,
  zone: findRoom(325, 0),
  number,
  ref,
  count,
  title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
}))

export const chapelCuts = {
  325: [
    [0.29, 1.385, 0.29, 1.385],
    [3.8, 1.385, 0.75, 1.385],
    [2.275, 6.81, 2.275, 0.21],
  ],
  328: [[2.7, 1.94, 0.596, 0.904]],
}
export function hiddenChapel(p, w) {
  if (!w.chapel) return false
  if (p.zone && p.zone !== w.zone) return true
  if (w.id !== 1876) return false
  const [x, z] = origins[325]
  if (p.z <= z + 2.77) return p.x < x + 0.58 || p.x > x + 3.05
  const intercept = w.s + ((p.x - w.x) * (2.77 - w.t)) / (p.z - w.z)
  return intercept < 0.58 || intercept > 3.05
}
const credit = '© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps'
const cd = 'https://collections.louvre.fr/media/room_image/CD2013'
export const chapelPhotos = {
  325: [
    [
      'chapels325',
      ['丹德拉的星空与哈索尔', 'The sky of Dendera and Hathor'],
      credit,
      cd + '51.jpg',
      [
        [1874, 63.75, 20.85],
        [1875, 45, 53.72],
      ],
    ],
    ['ancestors325', art[2].title, art[2].credit, art[2].source, [[1876, 50, 45]]],
  ],
  328: [
    [
      'court328',
      ['南庭 · 2020 年展陈', 'South forecourt · 2020 installation'],
      credit,
      cd + '47.jpg',
      [[1877, 97.2, 70.2]],
    ],
  ],
}
