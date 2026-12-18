import { findRoom, unit } from '../../core/palace.js'
import art from './athenaArt.json' with { type: 'json' }

// Candidate camera station on the centreline of the east transverse arch.
// Local +X is east; in the westward photograph +Z is left. See measure344.py.
export const athenaOrigin = [799.9 * unit, 361.1 * unit]
export const athenaPlates = ['https://collections.louvre.fr/media/room_image/MO161384.jpg']
export const podia344 = [
  [-8.59, 0, 3.12, 4.53, 0.321],
  [-16.15, -4.47, 1.81, 1.14, 0.32],
]
// Sculpture centres, support level, plan angle, viewing station and source pixel.
const positions = [
  [-8.18, -0.03, 0.409, 90, -4.97, -0.09, 1080, 727],
  [-7.76, 1.54, 0.344, 11, -7.12, 3.94, 647, 868],
  [-8.31, 0.89, 1.35, 88, -5.91, 0.88, 844, 747],
  [-7.45, -1.34, 0.348, 3, -5.8, -0.59, 1463, 856],
  [-9, -1.52, 0.394, -64, -11.87, -0.37, 1434, 645],
  [-16.15, -4.49, 0.348, 4, -15.77, -0.94, 1677, 753],
]
export const athena = art.map((w, i) => {
  const [s, t, base, degrees, a, b, u, v] = positions[i]
  const [x0, z0] = athenaOrigin
  const angle = (degrees * Math.PI) / 180
  const y = base + w.height / 2
  return {
    ...w,
    zone: findRoom(344, 0),
    athena: true,
    wall: 'athena-' + i,
    s,
    t,
    base,
    bay: i,
    plate: 0,
    x: x0 + s,
    z: z0 + t,
    y,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    pin: [w.id, u / 22, v / 14.67],
    view: [x0 + a, z0 + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const athenaPins = (...ids) => athena.filter((w) => ids.includes(w.id)).map((w) => w.pin)
