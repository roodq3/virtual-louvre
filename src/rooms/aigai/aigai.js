import { findRoom, unit } from '../../core/palace.js'
import art from './aigaiArt.json' with { type: 'json' }

// The west reveal of the gallery and the axis of the two arches.
// The first thirteen observations and the bronze head face MO161378.
// The back of the central case and western stelae are in AD100459.
export const aigaiOrigin = [776.3 * unit, 344 * unit]
export const aigaiPlates = ['MO161378', 'AD100459'].map(
  (a) => 'https://collections.louvre.fr/media/room_image/' + a + '.jpg',
)
export const stands = [
  [3.05, 0, 0.85, 1.365],
  [3.05, 4.438, 2.948, 0.485],
  [2.742, -4.777, 1.405, 0.662],
  [5.625, 3.085, 0.346, 0.719],
]
const W = -Math.PI / 2,
  E = -W,
  N = Math.PI
// Local metres at the front of each work, pedestal level, surface
// normal, visitor, fixture, and observed point in the original image.
const positions = [
  [2.047, -4.401, 1.84, 0, 1.85, -2.655, 0, 125, 553],
  [3.32, -4.382, 1.687, 0, 3.32, -2.784, 0, 302, 612],
  [3.32, -4.334, 0.33, 0, 3.28, -2.678, 0, 277, 943],
  [2.401, 0.426, 1.806, W, 1.51, 0.409, 2, 1254, 657],
  [2.401, 0.794, 1.806, W, 1.51, 0.815, 2, 1351, 660],
  [2.48, 0.283, 1.182, W, 1.667, 0.22, 2, 1218, 830],
  [2.506, 0.652, 1.4, W, 1.663, 0.619, 2, 1315, 783],
  [2.416, 1.002, 1.182, W, 1.55, 1.074, 2, 1406, 810],
  [4.891, 4.32, 0.469, N, 4.652, 2.253, 6, 1782, 866],
  [3.446, 4.39, 0.469, N, 3.42, 1.827, 6, 1890, 752],
  [2.644, 4.386, 0.469, N, 2.6, 1.798, 6, 2017, 706],
  [1.815, 4.38, 0.469, N, 1.74, 1.797, 6, 2103, 696],
  [5.442, 3.1, 0.82, W, 3.773, 3.02, 5, 1517, 808],
  [2.474, -1.132, 1.326, W, 1.83, -1.157, 1, 845, 799],
  [3.472, 0.202, 0.688, E, 4.581, 0.218, 4, 2091, 934],
  [0.546, 4.468, 0.469, N, 0.669, 2.84, 6, 1862, 867],
  [1.192, 4.554, 0.469, N, 1.267, 3.218, 6, 1839, 883],
  [0.965, 4.235, 0.469, N, 0.954, 3.174, 6, 1848, 916],
]
export const aigai = art.map((w, i) => {
  const [s, t, base, angle, a, b, bay, u, v] = positions[i]
  const [x0, z0] = aigaiOrigin,
    x = x0 + s,
    z = z0 + t,
    y = base + w.height / 2,
    plate = i < 14 ? 0 : 1
  return {
    ...w,
    zone: findRoom(341, 0),
    wall: 'aigai-' + bay,
    aigai: true,
    s,
    t,
    x,
    y,
    z,
    angle,
    base,
    bay,
    plate,
    fw: w.width,
    fh: w.height,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    pin: [w.id, u / 22, v / (plate ? 16.42 : 14.67)],
    view: [x0 + a, z0 + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const aigaiPins = (...ids) => aigai.filter((w) => ids.includes(w.id)).map((w) => w.pin)
// Select only from the visible side of the island, including when
// targeting the north plinth or the three tomb doors across the room.
export function behindAigai(p, w) {
  if (!w.aigai || w.bay === 1 || w.bay === 2 || w.bay === 4) return false
  const [x, z, dx, dz] = stands[0]
  let lo = 0,
    hi = 1
  for (const [v, u, c, r] of [
    [p.x, w.x, x + aigaiOrigin[0], dx],
    [p.z, w.z, z + aigaiOrigin[1], dz],
  ]) {
    if (Math.abs(u - v) < 1e-7) {
      if (Math.abs(v - c) > r) return false
      continue
    }
    const mid = (c - v) / (u - v),
      half = r / Math.abs(u - v)
    lo = Math.max(lo, mid - half)
    hi = Math.min(hi, mid + half)
  }
  return lo < hi
}
