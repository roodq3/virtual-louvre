import records from './manegeArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

// Local X runs east and Z runs south, starting at the north end of 291595.
// The public plan fixes the footprint. Bay pitch and plinth spacing are
// estimated from Guiraud's central view and Tangopaso's oblique view.
export const origin = [533.1 * unit, 367.3 * unit],
  span = 26.4 * unit,
  length = 48.8 * unit,
  bay = length / 6,
  row = 3.23
const [X, Z] = origin
export const screen = 18.21,
  stand = 17.47,
  basin = 14.16,
  flanks = [-0.968, 0.968]
const pi = Math.PI
// Plinth centre, height of top surface, facing, viewing distance, plinth size.
export const bases = [
  [1423, 2.851, 7.14, 1.056, -1.63, 2.35, 0.806, 0.852],
  [1424, 2.851, 9.507, 1.069, -1.59, 2.14, 0.78, 0.767],
  [1425, 2.851, 12.139, 1.106, -1.59, 1.995, 0.74, 0.738],
  [1426, 2.851, 14.943, 1.106, -1.344, 2.137, 0.74, 0.738],
  [1427, -2.851, 7.14, 1.056, 1.62, 2.38, 0.85, 0.884],
]
const placements = new Map(bases.map(([id, x, z, h, a, d]) => [id, [x, z, h, a, d]]))
placements.set(1428, [0, basin, 0.202, pi, 2.376])
placements.set(1429, [0, stand, 1.088, pi, 2.053])
// These ARKs describe a pair. Both records point to the same two-column
// assembly. Neither physical shaft has an independently verified number.
for (const i of [1430, 1431]) placements.set(i, [0, stand, 1.088, pi, 2.22])
export const manege = records.map((r) => {
  const [dx, dz, base, angle, d] = placements.get(r.id)
  const pair = r.id >= 1430
  const fh =
    { 1423: 2.02, 1424: 1.98, 1427: 1.835, 1428: 1.14, 1429: 2.22 }[r.id] || (pair ? 2.725 : r.height)
  const fw = r.id === 1424 ? 0.66 : r.width
  const x = X + dx,
    z = Z + dz,
    y = base + fh / 2,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const view = [x + nx * d + (pair ? flanks[0] : 0), z + nz * d, angle, Math.atan2(y - 1.65, d)]
  return {
    ...r,
    zone: findRoom('405', 0),
    manege: true,
    wall: pair ? 'manege-pair' : 'manege-' + r.id,
    s: dz,
    x,
    y,
    z,
    angle,
    nx,
    nz,
    fw,
    fh,
    view,
    pair: pair ? (r.id === 1430 ? 1431 : 1430) : null,
  }
})
export const mounts = [
  [0, basin, 1.282, 0.7],
  [0, stand, 1.55, 0.577],
  [0, screen, 1.708, 0.185],
  ...bases.map(([, x, z, , , , w, d]) => [x, z, w / 2, d / 2]),
]
const solid = [[0, screen, 1.708, 0.185]]
for (const f of [-1, 1]) {
  for (let i = 1; i < 6; i++) solid.push([f * row, i * bay, 0.497, 0.497])
  solid.push([f * 5.86, 10.6, 1.245, 0.184])
  mounts.push([f * 5.806, 6.051, 1.074, 4.301])
}
mounts.push(...solid.slice(1))
export const obstacles = mounts.map(([x, z, w, h]) => [X + x, Z + z, w, h])
export function concealed(p, w) {
  if (!w.manege) return false
  const ax = p.x - X,
    az = p.z - Z,
    dx = w.x - p.x,
    dz = w.z - p.z
  return solid.some(([x, z, hw, hd]) => {
    let near = 0,
      far = 1
    for (const [c, r, delta] of [
      [x - ax, hw, dx],
      [z - az, hd, dz],
    ]) {
      if (Math.abs(delta) < 1e-6) {
        if (Math.abs(c) > r) return false
        continue
      }
      const a = (c - r) / delta,
        b = (c + r) / delta
      near = Math.max(near, Math.min(a, b))
      far = Math.min(far, Math.max(a, b))
    }
    return near < far
  })
}
