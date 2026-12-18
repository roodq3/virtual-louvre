import { findRoom, unit } from '../../core/palace.js'
import art from './lagideArt.json' with { type: 'json' }

export const lagideOrigin = [806.1 * unit, 344 * unit]
export const lagidePlates = ['https://collections.louvre.fr/media/room_image/AD100457.jpg']
// The wide case beside the Guimet Alexander is on the left of the photograph.
// Its physical order in the photograph does not establish a cabinet number.
// Survey coordinates are in metres east and south from the medallion centre.
export const cases339 = [
  [0.479, 4.545, 0.825, 0.672, 1.367],
  [-0.57, 4.545, 1.237, 0.672, 1.666],
  [-2.934, 4.076, 1.536, 0.696, 1.644],
  [-2.934, 2.76, 0.9, 0.696, 1.351],
]
const positions = [
  [0, 0, 0.287, 1.269, -1.525, 997, 1179],
  [0.479, 4.395, 1.501, 0.308, 3.323, 191, 835],
  [-0.266, 4.362, 0.647, -0.429, 3.042, 396, 950],
  [-2.815, 4.39, 1.692, -1.744, 4.207, 1038, 824],
]
export const lagide = art.map((w, i) => {
  const [s, t, base, a, b, u, v] = positions[i],
    [x0, z0] = lagideOrigin
  const y = base + w.height * 0.5
  const angle = i === 3 ? Math.PI / 2 : i ? Math.PI : 2.47
  return {
    ...w,
    zone: findRoom(339, 0),
    lagide: true,
    wall: 'lagide-' + i,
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
    pin: [w.id, u / 22, v / 16.42],
    view: [x0 + a, z0 + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const lagidePins = (...ids) => lagide.filter((w) => ids.includes(w.id)).map((w) => w.pin)
