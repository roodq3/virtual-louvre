import { findRoom, unit } from '../../core/palace.js'
import art from './fieldsArt.json' with { type: 'json' }

export const fieldOrigin = [868.05 * unit, 361.1 * unit]
const [x, z] = fieldOrigin,
  zone = findRoom(333, 0)
export const fieldPhoto = 'https://collections.louvre.fr/media/room_image/Salle-333-01.jpg'
// Front axis of the chapel, centre of the opening and inner face of the rear wall.
// The recorded 4.83 m dimension follows the two false doors.
export const entry = -7.63,
  axis = -0.44,
  rear = entry - 3.17
export const island = [1.635, -0.27, 0.43, 2.12]
export const paperWall = -4.045
export const casesOnWall = [
  [3, 3.825, 1.272],
  [4, 1.735, 2.769],
]
const half = Math.PI / 2
// Each photograph is in top-left pixels. The two frames of E 3226 share one target.
const positions = [
  [2, 0, -2.115, 1.03 + 0.777 / 2, 0, 1047, 1057, 1.47],
  [3, paperWall, 4.088, 1.797, half, 137, 978, 0.849],
  [3, paperWall, 3.599, 1.797, half, 227, 980, 0.849],
  [3, paperWall, 4.088, 1.307, half, 155, 1078, 0.849],
  [3, paperWall, 3.599, 1.307, half, 239, 1078, 0.9],
  [4, paperWall, 1.735, 1.785, half, 367, 1034, 1.674],
  [0, entry, axis, 2.16, half, 380, 205, 2.036],
]
export const fields = art.map((w, bay) => {
  const [number, s, t, y, angle, u, v, d] = positions[bay]
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const target = number ? y : 1.84
  return {
    ...w,
    field: true,
    zone,
    bay,
    number,
    s,
    t,
    x: x + s,
    z: z + t,
    y,
    nx,
    nz,
    angle,
    wall: 'fields-' + bay,
    fw: w.width,
    fh: w.height,
    pin: [w.id, u / (number ? 20 : 5.34), v / (number ? 15.82 : 4.4)],
    view: [x + s + nx * d, z + t + nz * d - (number === 4 ? 0.039 : 0), angle, Math.atan2(target - 1.65, d)],
  }
})
export const fieldCases = [
  [226, 5, '翁苏墓室的农事图', 'Farm scenes from the tomb of Unsu', 1.45, 0, 0.09, 0],
  [205, 1, '翁苏夫妇', 'Unsu and his wife', 0, -2.115, 0, -0.72],
  [17, 4, '租约与借贷', 'Leases and loans', paperWall, 3.825, -2.823, 3.825],
  [32, 3, '谷物与椰枣', 'Grain and dates', paperWall, 1.735, -2.595, 1.735],
  [219, 3, '持供品者', 'Offering bearers'],
  [261, 2, '石碑', 'Stelae'],
  [235, 2, '农事浮雕', 'Agricultural reliefs'],
  [97, 8, '田间用具', 'Tools of the fields'],
].map(([ref, count, cn, en, s, t, a, b], i) => {
  const number = i + 1
  const c = {
    zone,
    number,
    count,
    ref,
    id: '333-' + number,
    title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
  }
  if (s === undefined) return c
  return {
    ...c,
    field: true,
    x: x + s,
    z: z + t,
    y: 1.49,
    nx: 0,
    nz: 0,
    view: [x + a, z + b, Math.atan2(a - s, b - t), -0.105],
  }
})
export const fieldCase = (key) => fieldCases.find((c) => c.id === key)
const [s, t, w, d] = island
export const fieldCuts = [
  [-s, t, w, d],
  [s, t, w, d],
  [0, -2.115, 0.467, 0.39],
  [-4.226, 2.414, 0.295, 2.11],
  // The small gap between the reconstructed shell and the west wall is inaccessible.
  [entry - 0.54, axis + 2.823, 0.605, 0.416],
  [rear - 0.57, axis, 0.57, 2.415],
  [entry - 0.484, axis - 1.4575, 0.484, 0.9575],
  [entry - 0.484, axis + 1.4575, 0.484, 0.9575],
  [(entry + rear) / 2, axis - 2.199, 1.585, 0.216],
  [(entry + rear) / 2, axis + 2.199, 1.585, 0.216],
]
export function behindFields(p, w) {
  if (!w.field) return false
  const dx = p.x - x,
    dz = p.z - z
  if (w.number === 0) return dx > entry && Math.abs(dz - axis) > 2.49
  // Intersect the opaque vertical section behind each glazed recess.
  for (const side of [-1, 1]) {
    const a = s * side
    if ((dx - a) * (w.x - x - a) >= 0) continue
    const hit = dz + ((w.z - p.z) * (a - dx)) / (w.x - p.x)
    if (Math.abs(hit - t) < d) return true
  }
  return dx < entry || (dx < -4.3 && dz > 0.29)
}
