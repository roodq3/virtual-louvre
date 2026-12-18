import records from './thorvaldsenArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

// Metres west from the window wall and south from the 400/401 threshold.
export const east = 438.3 * unit,
  zero = 382.6 * unit
export const wood = { left: 2.137, width: 2.448, back: 4.18, front: 3.701, shelf: 0.882 }
const north = Math.PI,
  windowSide = -Math.PI / 2
// [support, west, south, bottom, orientation, viewing distance, overall height]
const poses = {
  1404: ['02', 0.54, -2.86, 1.015, windowSide, 1.12],
  1405: ['bronze', 0.562, -7.31, 1.24, -2.12, 1.72, 0.63],
  1406: ['04', 2.084, -2.09, 1.406, north, 1.11],
  1407: ['relief', 3.88, -0.138, 1.313, north, 1.49],
  1408: ['01', 0.54, -1.97, 1.015, windowSide, 0.856],
  1411: ['king', 0.812, 1.912, 1.033, -1.142, 1.665],
  1418: ['poet', 0.528, 3.045, 1.263, -1.863, 1.237, 0.48],
  1419: ['samson', 4.218, 2.217, 0.994, north - 0.498, 1.479],
  1422: ['saint', 0.971, 10.003, 0.772, north, 1.78],
}
// Local horizontal and vertical measurements in case 03. The four hanging
// works sit behind two rows of free-standing objects.
for (const [id, s, h, d] of [
  [1409, 0.235, 0.627, 0.077],
  [1416, 0.81, 0.665, 0.071],
  [1417, 1.436, 0.616, 0.059],
  [1420, 2.04, 0.65, 0.072],
  [1412, 0.187, 0, 0.205],
  [1413, 0.422, 0, 0.312],
  [1410, 0.605, 0.038, 0.166],
  [1415, 0.888, 0.074, 0.189],
  [1421, 1.283, 0, 0.306],
  [1414, 1.712, 0, 0.206],
])
  poses[id] = ['03', wood.left + s, wood.back - d, wood.shelf + h, north, 0.95, id === 1413 ? 0.32 : null]
export const sculptures = records.map((r) => {
  const [mount, west, south, base, angle, distance, overall] = poses[r.id]
  const fh = overall || r.height
  const x = east - west,
    z = zero + south,
    y = base + fh / 2
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    ...r,
    sculpture: true,
    mount,
    zone: findRoom(r.n, 0),
    x,
    y,
    z,
    angle,
    nx,
    nz,
    fw: r.id === 1413 ? 0.17 : r.width,
    fh,
    wall: 'sculpture-' + mount,
    s: west,
    view: [x + nx * distance, z + nz * distance, angle, Math.atan2(y - 1.65, distance)],
  }
})
export const thresholds = [
  [0, 1.536, 1.468],
  [4.258, 0.996, 1.34],
]
const walls = []
for (const [s, c, w] of thresholds) {
  const end = s ? 7.5 : 4.8
  const a = c - w / 2,
    b = c + w / 2
  walls.push([a / 2, s, a / 2, 0.093], [(end + b) / 2, s, (end - b) / 2, 0.093])
}
export const fixtures = [
  ...walls,
  [0.54, -2.86, 0.312, 0.31],
  [0.54, -1.97, 0.31, 0.31],
  [0.562, -7.31, 0.267, 0.27],
  [2.084, -2.09, 0.31, 0.31],
  [3.88, -0.138, 0.245, 0.065],
  [0.812, 1.912, 0.347, 0.347],
  [0.528, 3.045, 0.211, 0.211],
  [4.218, 2.217, 0.405, 0.39],
  [wood.left + wood.width / 2, (wood.front + wood.back) / 2, wood.width / 2 + 0.046, 0.28],
  [0.971, 10.003, 0.703, 0.363],
]
export const barriers = fixtures.map(([x, z, w, h]) => [east - x, zero + z, w, h])
export function hiddenByDoor(p, w) {
  if (!w.sculpture) return false
  for (const [s, c, width] of thresholds) {
    const target = zero + s
    if ((p.z - target) * (w.z - target) >= 0) continue
    const at = p.x + ((w.x - p.x) * (target - p.z)) / (w.z - p.z)
    if (Math.abs(at - east + c) > width / 2) return true
  }
  return false
}
