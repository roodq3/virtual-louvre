// Room 914. The long wall continues beyond the brown room rectangle on
// the museum SVG. Fit the short display partition between its two openings
// using the Le Brun frames. The outer perimeter and accesses stay fixed.
const west = 844.1
export function fitPartition(level) {
  const room = level.zones.find((z) => z.n === '914')
  const outline = level.walls.find((r) => r.some((x, i) => x === 848.5 && r[i + 1] === 153.7))
  if (!outline) throw Error('Check the 914 partition against the updated Sully plan')
  const first = outline.findIndex((x, i) => x === 848.5 && outline[i + 1] === 153.7)
  const vertices = [west, 152.8, west, 162.4]
  const wall = outline.slice()
  wall.splice(first, 4, ...vertices)
  const boundary = [west, 148.3, ...vertices, west, 166.9, 882.5, 166.9, 882.5, 148.3]
  return {
    ...level,
    walls: level.walls.map((r) => (r === outline ? wall : r)),
    zones: level.zones.map((z) =>
      z === room ? { ...room, bounds: [west, 148.3, 882.5 - west, 18.6], poly: [boundary] } : z,
    ),
  }
}
export function partitionMask(raster, index) {
  for (let col = 4200; col <= 4243; col++) {
    const x = (col + 0.5) / 5
    for (let row = 742; row <= 833; row++) {
      const z = (row + 0.5) / 5,
        key = row * 4750 + col
      if (x >= west) raster[key] = index
      else if (x > 840.1) {
        const fraction = (x - 840.1) / (west - 840.1)
        if (z >= 153.5 - 0.7 * fraction && z <= 161.7 + 0.7 * fraction) raster[key] = 0
      }
    }
  }
}

// Left of the short wall when facing west. The gallery photograph shows
// the flight, not a route beyond the landing. Keep the survey perimeter.
export const stair = { start: 844.12, end: 840.88, north: 162.4, south: 166.9, count: 9, rise: 1.45 }
export function eyeHeight(floor, x, z, unit) {
  if (floor !== 2) return 1.65
  const { start, end, north, south, rise } = stair
  const u = x / unit,
    v = z / unit
  if (u <= 840 || u > start || v < north || v > south) return 1.65
  return 1.65 + rise * Math.min(1, (start - u) / (start - end))
}
