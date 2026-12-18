import { lowerWalls } from '../lower/lower.js'
import gate from './apolloGate.json' with { type: 'json' }
// The plan of the palace is schematic. Keep the north threshold fixed,
// and use the documented 60 by 9 m rectangle to its south.
import { findRoom, unit, levels } from '../../core/palace.js'
import data from './apollo.json' with { type: 'json' }
const zone = findRoom(705)
export const axis = Math.atan2(1.8, 80.4)
const ox = 681.7 * unit,
  oz = 353.2 * unit,
  c = Math.cos(axis),
  s = Math.sin(axis)
export const world = (x, z) => [ox + x * c + z * s, oz + z * c - x * s]
export const local = (x, z) => [(x - ox) * c - (z - oz) * s, (z - oz) * c + (x - ox) * s]
export const apolloStart = [...world(0, 6.4), Math.PI + axis, 0.153]
export function mapPoint(x, z) {
  const [a, b] = local(x, z)
  return world(a * ((6.8 * unit) / 4.5), b < 0 ? b : b * ((80.32 * unit) / 60)).map((v) => v / unit)
}
const entry = 1.28
const corners = [
  [-entry, 0],
  [-4.5, 0],
  [-4.5, 60],
  [4.5, 60],
  [4.5, 0],
  [entry, 0],
].flatMap((q) => world(...q).map((v) => v / unit))
const walls = levels[1].walls.map((ring) => {
  const k = ring.findIndex((v, i) => v === 677.9 && ring[i + 1] === 353.3 && ring[i + 2] === 674.9)
  if (k < 0) return ring
  return [...ring.slice(0, k), ...corners, ...ring.slice(k + 14)]
})
export const physicalWalls = (floor) =>
  floor === 1 ? walls : floor === -1 ? lowerWalls : levels[floor].walls
export function calibrateApollo(floor, raster) {
  if (floor !== 1) return
  for (let i = 673 * 5; i < 693 * 5; i++)
    for (let j = 351 * 5; j < 447 * 5; j++) {
      const [a, b] = local(((i + 0.5) * unit) / 5, ((j + 0.5) * unit) / 5)
      const index = j * 4750 + i
      if (b >= 0 && b <= 60 && Math.abs(a) <= 4.5) raster[index] = zone.index
      else if (b > -0.42 && raster[index] === zone.index && Math.abs(a) > entry) raster[index] = 0
    }
}
export const sides = {
  west: [13, 16, 20, 19, 36, 27, 34, 11, 26, 24, 37, 25],
  east: [35, 23, 14, 33, 30, 21, 38, 28, 22, 31, 32, 17],
  north: [18, 15],
  south: [29, 12],
}
export const stations = [1.98, 6.85, 11.72, 16.59, 21.46, 27.08, 32.92, 38.54, 43.41, 48.28, 53.15, 58.02]
// Vault coordinates are measured along its elliptical cross section, theta=0 at the crown.
// For the main compartments the first two numbers are angular and the last two longitudinal.
export const panels = {
  5: [-0.7, 0.7, 6.28, 11.72],
  3: [-0.4, 0.4, 14.62, 20.98],
  10: [-1.12, 1.12, 25.64, 34.36],
  9: [-0.4, 0.4, 39.02, 45.38],
  6: [-0.7, 0.7, 48.28, 53.72],
  1: [-1.571, -0.4, 14.62, 20.98],
  2: [0.4, 1.571, 14.62, 20.98],
  8: [-1.571, -0.4, 39.02, 45.38],
  7: [0.4, 1.571, 39.02, 45.38],
}
export function arc(theta, depth = 0) {
  return [(4.39 - depth) * Math.sin(theta), 5.94 + (3.74 - depth) * Math.cos(theta)]
}
function locate(w, i) {
  let a, b, y, yaw, distance, side, fw, fh
  const ceiling = i < 11
  if (ceiling) {
    const bounds = panels[i]
    if (bounds) {
      const [l, r, u, v] = bounds
      const theta = (l + r) / 2
      ;[a, y] = arc(theta)
      b = (u + v) / 2
      yaw = theta
        ? (-Math.sign(theta) * Math.PI) / 2
        : [3, 9, 10].includes(i)
          ? Math.PI / 2
          : i === 6
            ? Math.PI
            : 0
      distance = theta ? 4.12 : 1.38
      fw = 4.39 * (Math.sin(r) - Math.sin(l))
      fh = v - u
    } else {
      a = 0
      y = 7.55
      b = i === 0 ? 0.455 : 59.545
      yaw = i === 0 ? 0 : Math.PI
      distance = 4.18
      fw = 8.7
      fh = 2.15
    }
    side = 'vault'
  } else {
    side = Object.keys(sides).find((k) => sides[k].includes(i))
    const nth = sides[side].indexOf(i),
      end = sides[side].length === 2
    a = end ? (nth ? 2.94 : -2.94) : side === 'west' ? -4.3 : 4.3
    b = end ? (side === 'south' ? 59.8 : 0.2) : stations[nth]
    yaw = end ? (side === 'south' ? Math.PI : 0) : a < 0 ? Math.PI / 2 : -Math.PI / 2
    y = 3.79
    distance = 3.86
    fw = w.width + 0.42
    fh = w.height + 0.96
  }
  const [x, z] = world(a, b),
    angle = yaw + axis,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    ...w,
    zone,
    apollo: true,
    ceiling,
    side,
    wall: '705-' + side,
    fw,
    fh,
    x,
    z,
    y,
    angle,
    nx,
    nz,
    view: [x + nx * distance, z + nz * distance, angle, Math.atan2(y - 1.65, distance)],
  }
}
export const apollo = data.map(locate)

// SN 358. The inspection point lies on the transom, above the open passage.
export const portal = { depth: 0.2, leaf: 0.97, opening: 3.11 }
const [gx, gz] = world(0, portal.depth)
const aim = (gate.height + portal.opening) / 2
apollo.push({
  ...gate,
  zone,
  apollo: true,
  gate: true,
  side: 'north',
  wall: '705-gate',
  fw: gate.width,
  fh: gate.height,
  x: gx,
  z: gz,
  y: aim,
  angle: axis,
  nx: s,
  nz: c,
  view: [...world(0, 4.62), axis, Math.atan2(aim - 1.65, 4.62 - portal.depth)],
})

export function hitsGate(x, z) {
  if (Math.abs(x - ox) > 2 || Math.abs(z - oz) > 2) return false
  const [u, v] = local(x, z)
  const d = v - portal.depth
  const offset = Math.abs(u)
  return (
    (Math.abs(offset - portal.leaf) < 0.26 && d > -0.26 && d < portal.leaf + 0.26) ||
    (Math.abs(d) < 0.26 && offset > portal.leaf - 0.26 && offset < gate.width / 2 + 0.26)
  )
}
