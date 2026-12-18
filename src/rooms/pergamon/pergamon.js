import { findRoom, unit } from '../../core/palace.js'
import art from './pergamonArt.json' with { type: 'json' }

export const pergamonOrigin = [793.2 * unit, 344 * unit]
export const pergamonPlates = ['AD100459', 'AD100457'].map(
  (n) => 'https://collections.louvre.fr/media/room_image/' + n + '.jpg',
)
export const railRadius = 1.36
// East and south in metres from the centre of the rosette, support height,
// visitor, display row and original pixel. For the vase use the axis.
// All other positions refer to the front of the photographed marble.
const positions = [
  [0, 0, 1.24, 1.947, -2.391, 0, 921, 698],
  [1.609, 4.244, 1.372, 1.635, 3.211, 1, 13, 802],
  [0.941, 4.242, 1.365, 0.914, 3.166, 1, 143, 801],
  [-0.012, 4.218, 0.808, 0.143, 2.034, 1, 382, 792],
  [-1.258, 4.167, 0.469, -1.174, 2.683, 1, 657, 951],
  [-2.385, 4.638, 1.254, -2.329, 2.953, 2, 1625, 843],
  [-3.121, 4.637, 1.478, -3.079, 3.177, 2, 1657, 834],
  [-2.068, 4.204, 0.469, -1.988, 2.47, 1, 1647, 917],
  [-2.767, 4.193, 0.469, -2.732, 2.757, 1, 1678, 921],
  [-3.413, 4.188, 0.469, -3.22, 2.606, 1, 1709, 911],
]
export const pergamon = art.map((w, i) => {
  const [s, t, base, a, b, bay, u, v] = positions[i]
  const [x0, z0] = pergamonOrigin,
    y = base + w.height * 0.5
  const plate = i < 5 ? 0 : 1
  return {
    ...w,
    zone: findRoom(340, 0),
    pergamon: true,
    wall: 'pergamon-' + bay,
    s,
    t,
    base,
    bay,
    plate,
    x: x0 + s,
    z: z0 + t,
    y,
    angle: i ? Math.PI : 0,
    nx: 0,
    nz: i ? -1 : 1,
    fw: w.width,
    fh: w.height,
    pin: [w.id, u / 22, v / 16.42],
    view: [x0 + a, z0 + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const pergamonPins = (...ids) => pergamon.filter((w) => ids.includes(w.id)).map((w) => w.pin)
export function behindPergamon(p, w) {
  if (!w.pergamon || !w.bay) return false
  const x = p.x - pergamonOrigin[0],
    z = p.z - pergamonOrigin[1],
    dx = w.s - x,
    dz = w.t - z
  const a = Math.max(0, Math.min(1, -(x * dx + z * dz) / (dx * dx + dz * dz)))
  const h = 1.65 + (w.y - 1.65) * a
  if (Math.hypot(x + a * dx, z + a * dz) < (h < 1.24 ? 0.29 : 0.822)) return true
  if (w.bay === 2) {
    for (const front of pergamon.slice(4)) {
      if (front.bay !== 1) continue
      const b = (front.t - z) / dz
      if (
        b > 0 &&
        b < 1 &&
        Math.abs(x + b * dx - front.s) < front.width * 0.5 &&
        1.65 + (w.y - 1.65) * b < front.base + front.height
      )
        return true
    }
  }
  return false
}
