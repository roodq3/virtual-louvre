import { findRoom, unit } from '../../core/palace.js'
import works from './apuliaArt.json' with { type: 'json' }

// In AD100466 the camera faces west. East runs to the left across
// the north-facing showcase. Units are metres relative to the centre
// of the bay and the passage through the two arches.
export const southItaly = [770.1 * unit, 344 * unit]
export const cabinet4 = [0, 4.417]
export const shelf4 = [0.646, 1.553]
export const displayRun = [
  [-0.01, 4.414, 2.13, 0.449],
  [-2.48, 3.1, 0.117, 0.442],
]
// Along-case offset from centre, depth toward the glazing, shelf,
// visitor's lateral offset, plate pixel u, v. See research/342-cabinet4.csv.
const sites = [
  [-0.47, 0.042, 1, -0.468, 165, 870],
  [0.304, 0.007, 1, 0.295, 346, 885],
  [-0.485, 0.014, 0, -0.52, 149, 1069],
  [0.147, 0.118, 0, 0.028, 310, 1057],
  [0.404, -0.114, 0, 0.52, 346, 1050],
]
export const apulia = works.map((w, i) => {
  const [u, d, shelf, vx, px, py] = sites[i]
  const [cx, cz] = cabinet4
  const t = cz - d,
    s = cx - u,
    base = shelf4[shelf],
    y = base + w.height * 0.5
  const x = southItaly[0] + s,
    z = southItaly[1] + t
  const rx = southItaly[0] + cx - vx,
    rz = southItaly[1] + cz - (shelf ? 1.08 : 1.31)
  return {
    ...w,
    zone: findRoom(342, 0),
    apulia: true,
    wall: 'apulia-4',
    s,
    t,
    x,
    y,
    z,
    base,
    shelf,
    pin: [w.id, px / 22, py / 16.52],
    angle: Math.PI,
    nx: 0,
    nz: -1,
    fw: w.width,
    fh: w.height,
    view: [rx, rz, Math.atan2(rx - x, rz - z), Math.atan2(y - 1.65, Math.hypot(x - rx, z - rz))],
  }
})
export const apuliaPins = (shelf) => apulia.filter((w) => w.shelf === shelf).map((w) => w.pin)
