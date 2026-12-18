// Local axes share the slope of the Denon wing. The origin is in the centre
// of the decorated pier on the 717 side. West is towards 718 and 719.
export const italianAngle = Math.atan(0.021)
export const italianOrigin = [259.83 * 0.65, 422.59 * 0.65]
const c = Math.cos(italianAngle),
  s = Math.sin(italianAngle)
export const italianPoint = (x, z) => [italianOrigin[0] + x * c + z * s, italianOrigin[1] + z * c - x * s]
export const italianLocal = (x, z) => [
  (x - italianOrigin[0]) * c - (z - italianOrigin[1]) * s,
  (x - italianOrigin[0]) * s + (z - italianOrigin[1]) * c,
]
export const pier = 4.33,
  outer = 7.092,
  end = -4.49,
  north = -12.78,
  south = 12.61,
  east = 9.11
// The long walls of 718 lie beyond the actual stair lining. The two
// offsets retain the small asymmetry in the floor plan at the side doors.
export const sideWall = (sign) => (sign < 0 ? 7.305 : 7.435)
// Keep the central pier and the two narrow end piers wide enough for
// the measured outer frames, within the plan's existing 9.11 m return.
export const rosaWindows = [
  [1.232, 3.096],
  [5.815, 7.679],
]
export const rosaCornice = 6.19
export const drop = 1.44
export const flights = { count: 9, start: -3.52, run: 2.835 }
// Apply the same calibration to plan edges and the navigation mask.
// Widths come from the recorded frames on both sides of the common pier.
// Move adjoining walls and doorways coherently and keep exterior edges fixed.
const weight = (x) => Math.max(0, Math.min(1, (x - 230.8) / 5.8, (263.4 - x) / 3.1))
function shift(x, z, inverse = false) {
  const delta = weight(x) * 2.92
  if (!delta) return z
  const mid = 422.59 + (259.83 - x) * 0.021
  const a = Math.abs(z - mid)
  if (a >= 16) return z
  const k = inverse ? delta : 0,
    d = inverse ? -delta : delta
  const b = a < 3.8 + k ? (a * d) / (3.8 + k) : a < 10 + k ? d : (d * (16 - a)) / (6 - k)
  return z + Math.sign(z - mid) * b
}
export function fitItalianLevel(level) {
  const project = (p) => p.map((a, i) => (i % 2 ? shift(p[i - 1], a) : a))
  return {
    ...level,
    walls: level.walls.map(project),
    zones: level.zones.map((z) => {
      if (
        +z.n < 717 ||
        +z.n > 734 ||
        !z.poly.some((p) => p.some((v, i) => i % 2 && shift(p[i - 1], v) !== v))
      )
        return z
      const poly = z.poly.map(project),
        all = poly.flat()
      const xs = all.filter((_, i) => !(i % 2)),
        zs = all.filter((_, i) => i % 2)
      return {
        ...z,
        poly,
        at: project(z.at),
        bounds: [
          Math.min(...xs),
          Math.min(...zs),
          Math.max(...xs) - Math.min(...xs),
          Math.max(...zs) - Math.min(...zs),
        ],
      }
    }),
  }
}
const fitted = new WeakSet()
export function italianMask(raster, red, blue) {
  if (fitted.has(raster)) return
  const previous = []
  for (let col = 1154; col < 1318; col++) {
    const x = (col + 0.5) / 5
    for (let j = 2000; j < 2230; j++) previous[j] = raster[j * 4750 + col]
    for (let j = 2000; j < 2230; j++) {
      const z = (j + 0.5) / 5
      let value = previous[Math.floor(shift(x, z, true) * 5)]
      const [a, b] = italianLocal(x * 0.65, z * 0.65)
      // Preserve the angled adjoining return passages. Straighten the two
      // opposite reveals to the same span as the stair treads and railings.
      if (a >= end - 0.09 && a < 0.12 && Math.abs(b) < outer + 0.03) {
        value = a >= 0 ? red : a < end ? blue : Math.abs(b) < pier ? 0 : blue
      }
      raster[j * 4750 + col] = value
    }
  }
  fitted.add(raster)
}
export function westernFloor(floor, x, z) {
  if (floor !== 1 || x > 171 || z < 250) return 0
  const [u, v] = italianLocal(x, z)
  // Only the two passages descend. The side rooms stay on the lower landing.
  if (u >= 0) return 0
  if (Math.abs(v) > outer + 0.14) return -drop
  return -drop * (1 - Math.max(0, Math.min(1, (u - flights.start) / flights.run)))
}
export const italianStart = {
  717: [...italianPoint(7.886, 10.99), italianAngle + 0.456, 0.144],
  718: [...italianPoint(-18.47, 0.04), italianAngle - Math.PI / 2, 0.054],
}
export const italianBenches = [
  [4.41, 0.04, 1.01, 1.91],
  [4.41, -8.33, 1.01, 1.91],
  [-8.05, 0, 2.15, 1.082],
  [-12.39, 0, 2.15, 1.082],
]
// Orientation, station on wall, centre height, stand-off, photo of frame.
// The crest above INV 584 takes part of its recorded total height.
const stations = {
  1584: ['west', 3.218, 3.636, 3.77, 3],
  1585: ['west', 1.831, 3.636, 3.83, 2],
  1586: ['west', -0.121, 2.575, 3.365, 1],
  1587: ['west', -2.061, 3.636, 3.77, 3],
  1588: ['west', -3.39, 3.636, 3.77, 3],
  1589: ['west', 2.518, 1.94, 2.455, 1],
  1590: ['west', -2.737, 1.94, 2.455, 1],
  1591: ['north', 4.455, 2.123, 2.92, 1],
  1594: ['pier', 0, 3.832, 6.37, 10],
  // The reveals near the lateral passages leave the large Paninis
  // 0.30–0.47 m west of the single-image estimate (calibrate718.py).
  1595: ['right', -8.035, 2.409, 3.92, 1],
  1596: ['left', -7.685, 4.805, 4.34, 3],
  1600: ['right', -11.115, 2.41, 3.08, 2],
  1601: ['pier', 2.92, 4.876, 4.14, 1],
  1602: ['pier', -2.84, 4.876, 4.14, 1],
  1604: ['pier', -2.86, 1.933, 2.29, 2],
  1605: ['pier', 2.92, 1.891, 2.29, 2],
  1607: ['left', -7.685, 1.943, 3.51, 1],
  1608: ['left', -10.886, 5.071, 4.658, null],
  1609: ['left', -10.767, 2.137, 3.159, 3],
  1610: ['right', -11.088, 5.427, 4.617, 3],
  1611: ['north', 0.613, 3.602, 2.14, 1],
  1612: ['north', 0.613, 1.934, 1.94, 1],
  1613: ['north', 4.455, 4.528, 3.015, 1],
  1614: ['north', 8.398, 3.553, 2.135, 2],
  1615: ['north', 8.398, 1.989, 2.031, 1],
  1618: ['east', -9.566, 3.466, 3.41, 1],
  1623: ['east', -9.566, 1.686, 2.49, 2],
}
// A shared link to a previously unidentified frame must keep its destination.
export const identifiedPanels = Object.freeze({
  'wall717-1': 1611,
  'wall717-2': 1612,
  'wall717-3': 1613,
  'wall717-4': 1614,
  'wall717-5': 1615,
  'wall717-7': 1618,
  'wall717-8': 1623,
  'wall718-1': 1602,
  'wall718-2': 1604,
  'wall718-3': 1601,
  'wall718-4': 1605,
  'wall718-5': 1596,
  'wall718-9': 1595,
  'wall718-10': 1600,
  'wall718-6': 1607,
  'wall718-7': 1608,
  'wall718-8': 1609,
  'wall718-11': 1610,
})
export function hangItalian(side, k, y, d) {
  const [u, v, yaw] = {
    west: [0.017, k, Math.PI / 2],
    north: [k, north + 0.018, 0],
    east: [east - 0.018, k, -Math.PI / 2],
    pier: [end - 0.017, k, -Math.PI / 2],
    left: [k, -sideWall(-1) + 0.017, 0],
    right: [k, sideWall(1) - 0.017, Math.PI],
  }[side]
  const [x, z] = italianPoint(u, v)
  const angle = italianAngle + yaw,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  // At the two corner windows, stand clear of the side rails and
  // look diagonally towards the picture, without moving its frame.
  const shift = side === 'north' ? (k < 1 ? 0.667 : k > 8 ? -0.621 : 0) : 0
  const d0 = d - 0.087
  return {
    italian: side,
    x,
    z,
    y,
    nx,
    nz,
    angle,
    station: k,
    base: u < end ? -drop : 0,
    view: [
      x + d * nx + shift * nz,
      z + d * nz - shift * nx,
      angle + Math.atan2(shift, d0),
      Math.atan2(y - 1.65, Math.hypot(d0, shift)),
    ],
  }
}
export function italianWork(w) {
  const row = stations[w.id]
  if (!row) return w
  const [side, k, y, d, frameImage] = row,
    [fw, fh] = w.frame
  return {
    ...w,
    ...hangItalian(side, k, y, d),
    wall: 'italian' + side,
    frameImage,
    fw,
    fh,
  }
}
