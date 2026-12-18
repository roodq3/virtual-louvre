import { findRoom, unit } from '../../core/palace.js'
import highlights from '../../catalog/highlights.json' with { type: 'json' }
import art from './cryptArt.json' with { type: 'json' }

// The two outlines on the floor plans describe the same apse. Register
// them on the axis of the long sides and the tangent of the south curve.
export const cryptAxis = (f) => (f === 0 ? [830.4, 361.55] : [828.3, 358.15]).map((a) => a * unit)
export const rise = 1.395
export const stairFoot = -9.765,
  stairHead = -6.75
export function cryptRise(f, x, z) {
  if (f !== -1 && f !== 0) return 0
  const [a, b] = cryptAxis(f)
  if (Math.abs(x - a) > 4.41 || z > b + 6.05) return 0
  return rise * Math.min(1, Math.max(0, (z - b - stairFoot) / (stairHead - stairFoot)))
}
export function crossCrypt(p) {
  if (p.floor !== 0) return
  const [x, z] = cryptAxis(0),
    [u, v] = cryptAxis(-1)
  if (p.z - z < -9.94 || p.z - z > 5.96 || Math.abs(p.x - x) > 4.4) return
  return [p.x + u - x, p.z + v - z, p.yaw, p.pitch]
}
const sphinx = {
  title: ['塔尼斯大狮身人面像', 'Great Sphinx of Tanis'],
  ...highlights.find((w) => w.id === 118),
  depth: 4.8,
}
export const egyptOrigin = [858.33 * unit, 343.33 * unit]
const poses = [
  // x,z,base,yaw,eye x/z, photograph pin in percent
  [0, 0, 0.405, 180, 0.45, -4.34, 49.55, 66.6],
  [2.69, -5.205, 0.905, -90, 0.78, -5.205, 35.2, 62.7],
  [-2.69, -5.205, 0.905, 90, -0.86, -5.205, 63.7, 62.7],
  [0, 0, 0.81, -90, -2.96, 0, 917 / 15, 45.2],
]
export const crypt = [sphinx, ...art].map((w, i) => {
  const [s, t, h, deg, a, b, u, v] = poses[i],
    upper = w.n === '337'
  const [x, z] = upper ? egyptOrigin : cryptAxis(-1)
  const angle = (deg * Math.PI) / 180,
    base = h + (upper ? 0 : rise),
    y = base + w.height / 2
  const target = i === 0 ? -1.29 : t
  return {
    ...w,
    zone: findRoom(w.n, upper ? 0 : -1),
    crypt: true,
    wall: 'crypt-' + i,
    bay: i,
    s,
    t,
    x: x + s,
    z: z + t,
    base,
    y,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    pin: [w.id, u, v],
    view: [
      x + a,
      z + b,
      Math.atan2(a - s, b - target),
      Math.atan2(h + w.height / 2 - 1.65, Math.hypot(a - s, b - target)),
    ],
  }
})
export const cryptPins = (...ids) => crypt.filter((w) => ids.includes(w.id)).map((w) => w.pin)
export const cryptPlate = (n) =>
  'https://collections.louvre.fr/media/room_image/' + (n === 338 ? 'ER980432' : '_E1A8061') + '.jpg'
