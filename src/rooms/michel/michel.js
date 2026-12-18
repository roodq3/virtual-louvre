import works from './michelArt.json' with { type: 'json' }
import { findRoom, unit } from '../../core/palace.js'

// X increases from the Mollien side to room 404. Negative Z faces the court.
// The eight modules interpolate the plan footprint against the opposed views.
// Positions in metres. Archive dimensions stay separate from projected extents.
export const origin = [444.7 * unit, 355 * unit],
  length = 73 * unit,
  bay = length / 8,
  halfSpan = 9.5 * unit
const [X, Z] = origin,
  east = Math.PI / 2,
  west = -east,
  south = Math.PI
export const portal = 2.08,
  slab = -2.07,
  cabinet = 6.5 * bay + 0.78
// [id, station, offset, top, orientation, viewing distance, base width, depth, stone]
export const stands = [
  [300, 15.46, 0, 0.907, east, 3.83, 0.84, 0.86, 1],
  [301, 12.92, 1.985, 0.89, east + 0.137, 3.48, 0.86, 0.86, 1],
  [302, 46.16, 2.76, 0.968, west - 0.16, 2.87, 2.075, 1.325, 0],
  [1433, bay, -4.967, 0.27, 0.234, 3.12, 1.38, 1.176, 0],
  [1434, 2 * bay, -5.056, 0.22, 0.08, 2.73, 0.91, 1, 0],
  [1435, 29.66, 1.377, 1.015, east, 2.025, 0.683, 0.666, 0],
  [1437, 5 * bay, -4.755, 0.872, -0.78, 2.68, 1.055, 1.055, 2],
  [1438, 5.5 * bay, 4.985, 0.969, south + 0.38, 2.65, 0.753, 0.753, 2],
  [1439, 36.24, 1.54, 0.97, west, 2.76, 0.758, 0.758, 3],
  [1441, 5.5 * bay, -5.124, 0.17, -0.196, 3.192, 0.951, 0.947, 0],
  [1442, 6 * bay, -5.41, 1.137, 0, 1.718, 0.508, 0.495, 4],
  [1451, 40.864, 3.66, 0.935, west - 0.496, 3.96, 1.56, 1.262, 0],
]
export const tables = [
  // North side. RF 1623, the sleeping Cupid, and RF 3088 use long low tables.
  [27.47, slab, 3.306, 0.89],
  [30.747, slab, 1.19, 0.873],
  [38.883, slab, 4.95, 1.015],
]
const settings = new Map(stands.map(([k, x, z, h, a, d]) => [k, [x, z, h, a, d]]))
settings.set(1432, [portal, 0, 0, east, 8.34])
settings.set(1436, [28.55, slab, 0.918, 1.063, 1.978])
settings.set(1440, [30.747, slab, 0.972, 0, 1.193])
settings.set(1443, [36.945, slab, 0.918, 0.21, 2.03])
for (const [i, x] of [38.19, 38.875, 39.738, 40.418].entries())
  settings.set(1444 + i, [x, slab + 0.141, 1.086, 0, 1.379])
for (const [i, h] of [2.013, 1.363, 0.705].entries()) settings.set(1448 + i, [cabinet, -5.285, h, 0, 1.521])
export function installMichel(w) {
  const [localX, localZ, h, angle, d] = settings.get(w.id)
  const x = X + localX,
    z = Z + localZ,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const fw = { 301: 0.824, 1438: 1.136 }[w.id] ?? w.width,
    fh = w.id === 1442 ? 0.907 : w.height || w.width
  const depth = { 300: 0.535, 301: 0.504, 302: 1.01, 1438: 0.54 }[w.id] ?? w.depth
  const y = h + fh / 2
  // Sight on the arch's carved frieze, leaving its opening free for walking.
  const lookAt = w.id === 1432 ? 5.31 : w.id === 1433 ? y + 0.24 : y
  return {
    ...w,
    michel: true,
    zone: findRoom('403', 0),
    wall: 'michel-' + w.id,
    s: localX,
    x,
    z,
    y,
    angle,
    nx,
    nz,
    fw,
    fh,
    depth,
    view: [x + nx * d, z + nz * d, angle, Math.atan2(lookAt - 1.65, d)],
  }
}
export const michel = works.map(installMichel)
const structure = [
  [portal, -1.923, 0.522, 0.733],
  [portal, 1.923, 0.522, 0.733],
  [39.303, slab, 1.497, 0.052],
  [cabinet, -5.516, 0.507, 0.04],
]
export const obstacles = [
  ...structure,
  [cabinet, -5.49, 0.5, 0.363],
  ...stands.map(([, x, z, , a, , w, d]) => {
    const c = Math.abs(Math.cos(a)),
      s = Math.abs(Math.sin(a))
    return [x, z, (w * c + d * s) * 0.5, (w * s + d * c) * 0.5]
  }),
  ...tables.map(([x, z, w, d]) => [x, z, w * 0.5, d * 0.5]),
  ...Array.from({ length: 9 }, (_, i) => [-1, 1].map((f) => [i * bay, 6.02 * f, 0.315, 0.16])).flat(),
].map(([x, z, w, d]) => [X + x, Z + z, w, d])
export function behindMichel(p, w) {
  if (!w.michel) return false
  const ox = p.x - X,
    oz = p.z - Z
  return structure.some(([x, z, a, b], k) => {
    if (w.id === 1432 && k < 2) return false
    let lo = 0,
      hi = 1
    for (const [c, r, d] of [
      [x - ox, a, w.x - p.x],
      [z - oz, b, w.z - p.z],
    ]) {
      if (Math.abs(d) < 1e-7) {
        if (Math.abs(c) > r) return false
        continue
      }
      const one = (c - r) / d,
        two = (c + r) / d
      lo = Math.max(lo, Math.min(one, two))
      hi = Math.min(hi, Math.max(one, two))
    }
    return hi > lo
  })
}

// Lower run visible through RF 204, photograph 9. The landing still uses
// the existing transfer to the upper section of the Mollien staircase.
export const steps = { start: -0.045, run: 1.36, rise: 0.62, count: 5, landing: -6.25 }
export function stairOffset(floor, x, z) {
  if (floor !== 0 || z - Z < -6.2 || z - Z > 7.1) return 0
  const dx = x - X
  if (dx > steps.start || dx < steps.landing) return 0
  return steps.rise * Math.min(1, (steps.start - dx) / steps.run)
}
