// 1_118. Preserve the centre line shared by both SVG thresholds.
// The plan traces one straight service wall through the north panelling.
// Salle-650-01 and the 2024 axial shot resolve the side returns.
export const west = 742.5,
  east = 751.5,
  axis = 344.6,
  north = 340.45,
  south = 348.75
const niche = [743.34, north, 743.34, 339.25, 745.08, 339.25, 745.08, north]
export function fitVestibule(level) {
  let found = 0
  const walls = level.walls.map((ring) => {
    const i = ring.findIndex(
      (x, j) => !(j % 2) && x === 752.9 && ring[j + 1] === 342.1 && ring[j + 2] === 725.9,
    )
    const j = ring.findIndex(
      (x, j) => !(j % 2) && x === west && ring[j + 1] === 351.7 && ring[j + 2] === east,
    )
    if (i < 0 && j < 0) return ring
    const r = ring.slice()
    if (i >= 0) {
      const reverse = []
      for (let t = niche.length - 2; t >= 0; t -= 2) reverse.push(niche[t], niche[t + 1])
      r.splice(i + 2, 0, east, 342.09, east, north, ...reverse, west, north, west, 342.02)
      found++
    }
    if (j >= 0) {
      r[j + 1] = r[j + 3] = south
      found++
    }
    return r
  })
  if (found !== 2) throw Error('Check the two returns at Vestibule Clarac')
  const poly = [
    741.7,
    342.1,
    741.7,
    347.1,
    west,
    347.3,
    west,
    south,
    east,
    south,
    east,
    347.3,
    752.3,
    347.1,
    752.3,
    342.1,
    east,
    342.1,
    east,
    north,
    745.08,
    north,
    745.08,
    339.25,
    743.34,
    339.25,
    743.34,
    north,
    west,
    north,
    west,
    342.1,
  ]
  return {
    ...level,
    walls,
    zones: level.zones.map((z) =>
      z.n === '650'
        ? { ...z, at: [747, axis], bounds: [741.7, 339.25, 10.6, south - 339.25], poly: [poly] }
        : z,
    ),
  }
}
export function vestibuleMask(raster, index) {
  for (let i = 3712; i < 3758; i++)
    for (let j = 1696; j <= 1758; j++) {
      const x = (i + 0.5) / 5,
        z = (j + 0.5) / 5,
        k = i + 4750 * j
      if (x <= west || x >= east) continue
      const bay = x > niche[0] && x < niche[4] && z >= niche[3]
      if (z < 342.1 && (z >= north || bay)) raster[k] = index
      if (z > south && raster[k] === index) raster[k] = 0
    }
}
