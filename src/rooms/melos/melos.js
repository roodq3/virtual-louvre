import { findRoom, unit } from '../../core/palace.js'
import highlights from '../../catalog/highlights.json' with { type: 'json' }
import art from './melosArt.json' with { type: 'json' }

// West end of the east-west gallery on niveau0.svg. See measure345.py.
// Metres from LL 299, +X east, +Z south. The two lateral niches sit inside
// the west lining. The side podium is constrained by the southern wall.
export const melosOrigin = [730.4 * unit, 361.1 * unit]
export const melosPlates = ['https://collections.louvre.fr/media/room_image/AD100424.jpg']
export const surrounds = [
  [0, 0, 4.0, 3.1],
  [-4.11, 5.48, 2.04, 1.185],
]
const positions = [
  [0, 0, 1.001, 90, 3.64, 0, 1100, 882],
  [-5.945, 4.52, 1.668, 90, -3.98, 4.52, 631, 901],
  [-5.884, -4.6, 1.65, 90, -3.84, -4.6, 1580, 896],
  [-3.7, 5.6, 1.389, 165, -3.3, 4.23, 291, 953],
  [-4.53, 5.52, 0.352, 156, -3.39, 3.71, 281, 1052],
]
const venus = { ...highlights.find((w) => w.id === 114), title: ['米洛的维纳斯', 'Venus de Milo'] }
export const melos = [venus, ...art].map((w, i) => {
  const [s, t, base, degrees, a, b, u, v] = positions[i],
    [x0, z0] = melosOrigin
  const angle = (degrees * Math.PI) / 180,
    y = base + w.height / 2
  return {
    ...w,
    zone: findRoom(345, 0),
    melos: true,
    wall: 'melos-' + i,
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
    fw: w.width ?? 0.636,
    fh: w.height,
    depth: w.depth ?? 0.635,
    pin: [w.id, u / 22, v / 16.47],
    view: [x0 + a, z0 + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const melosPins = (...ids) => melos.filter((w) => ids.includes(w.id)).map((w) => w.pin)
