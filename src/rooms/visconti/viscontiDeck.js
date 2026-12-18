// Upper floor measured from the putative camera station. Units in metres.
// Use the uncut 291699 raster for this storey, even over the lower gallery.
export const deckId = '291699'
export const deckOrigin = [556, 397.5]
export const overlook = (unit) => [deckOrigin[0] * unit + 14.5, deckOrigin[1] * unit + 2.096, -2.431, -0.69]
export const caseCentre = [6.586, -4.37]
export const deckPieces = [
  [...caseCentre, 6.052, 0.94],
  // Freestanding introduction panel, panorama and plan returns.
  [9.12, -10.524, 5.86, 0.73, -1.026],
  [13.09, -2.17, 4.28, 0.41, -1.026],
  [26.89, -5.05, 2.37, 0.67],
  [31.68, -5.05, 2.27, 0.67],
  [25.51, -4.22, 0.67, 2.23],
  [25.61, 1.75, 0.56, 1.63],
  [32.83, 3.96, 0.57, 5.28],
]
export const uprights = [
  [6.72, -10.46, -0.047, -0.085],
  [2.55, -12.78, 0.022, 0.024],
  [10.87, 0.62, 0.119, 0],
  [25.06, 2.32, -0.02, 0],
  [32.13, 3.76, -0.108, 0],
]
export function deckNavigation(raster, zone, unit, indexAt, zoneAt) {
  const [a, b] = deckOrigin.map((v) => v * unit)
  const solids = [
    ...deckPieces,
    ...uprights.map(([x, z, dx, dz]) => [x + dx, z + dz, 0.26 + Math.abs(dx) * 2, 0.26 + Math.abs(dz) * 2]),
  ]
  // The opening follows the inner edges of the galleries over MA 2234.
  const at = (x, z) => zoneAt(-1, raster, x, z)
  function inBox([x, z, w, d, yaw = 0], a, b, r) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    return (
      Math.abs((a - x) * c - (b - z) * s) < w * 0.5 + r && Math.abs((a - x) * s + (b - z) * c) < d * 0.5 + r
    )
  }
  function pass(x, z) {
    const u = x - a,
      v = z - b
    if (u > 9.87 && u < 32.52 && v > 2.34) return false
    if (solids.some((q) => inBox(q, u, v, 0.24))) return false
    // Only leave the deck through one of the original north, east or west doors.
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0, 0],
      [0.71, 0.71],
      [-0.71, 0.71],
      [0.71, -0.71],
      [-0.71, -0.71],
    ]) {
      const id = indexAt(raster, x + i * 0.275, z + j * 0.275)
      if (!id) return false
    }
    return u >= -3.54 && u <= 35.19 && v < 10.21 && v >= -14.53
  }
  function sight(p, w) {
    if (w.zone !== zone) return false
    const steps = Math.ceil(Math.hypot(w.x - p.x, w.z - p.z) / 0.1)
    for (let i = 1; i < steps; i++) {
      const u = p.x + ((w.x - p.x) * i) / steps - a,
        v = p.z + ((w.z - p.z) * i) / steps - b
      if (solids.some((q, k) => k !== 0 && inBox(q, u, v, 0))) return false
    }
    return true
  }
  return { raster, pass, at, sight, onDeck: true }
}
