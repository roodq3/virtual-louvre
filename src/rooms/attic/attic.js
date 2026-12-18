import { findRoom, unit } from '../../core/palace.js'
import records from './atticArt.json' with { type: 'json' }

// 0_7, metres east and south from the NW corner. The same coordinates drive
// the presentation, guide, physical casework and navigation.
export const origin = [718.1 * unit, 339.1 * unit]
export const roomPlate = 'https://collections.louvre.fr/media/room_image/AD100472.jpg'
export const reliefLeft = 9.28
export const cabinets = [15.38, 19.38]
export const piers = [
  [0.36, 0.285],
  [5.97, 0.285],
  [9.01, 0.17],
  [11.98, 0.298],
  [16.65, 0.285],
  [21.66, 0.32],
]
export const obstacles = [
  [reliefLeft + 1.19, 0.307, 1.19, 0.307],
  ...cabinets.map((x) => [x, 0.45, 0.805, 0.36]),
  ...piers.map(([x, r]) => [x, 0.18, r, 0.18]),
]
// Positions on AD100472 in original pixels. Second section is a visual
// attribution in the two upright cabinets. See research/346-reliefs.csv.
const sites = {
  1676: [reliefLeft + 0.457, 1.682, 0.353, 1.384, 293, 781],
  1674: [reliefLeft + 1.049, 1.789, 0.353, 1.178, 468, 744],
  1673: [reliefLeft + 1.642, 1.739, 0.353, 1.29, 603, 771],
  1669: [reliefLeft + 2.154, 1.65, 0.353, 1.04, 692, 804],
  1675: [cabinets[0] - 0.542, 0.971, 0.424, 1.152, 1075, 946],
  1661: [cabinets[0] - 0.214, 1.693, 0.377, 1.004, 1100, 789],
  1659: [cabinets[0] + 0.466, 1.642, 0.48, 0.954, 1151, 822],
  1667: [cabinets[1] - 0.499, 1.211, 0.376, 1.071, 1254, 869],
  1665: [cabinets[1] - 0.475, 0.857, 0.562, 1.222, 1262, 925],
  1671: [cabinets[1] + 0.396, 1.039, 0.38, 1.287, 1291, 901],
}
export const points = Object.entries(sites).map(([id, [, , , , x, y]]) => [+id, x / 22, y / 16.42])
export const attic = records.map((w) => {
  const zone = findRoom(w.n, 0)
  if (!sites[w.id]) return { ...w, zone }
  const [s, y, t, d] = sites[w.id],
    x = s + origin[0],
    z = t + origin[1]
  const cabinet = s < 14 ? 0 : s < 17 ? 1 : 2
  return {
    ...w,
    zone,
    wall: 'attic-' + cabinet,
    attic: true,
    s,
    x,
    y,
    z,
    angle: 0,
    nx: 0,
    nz: 1,
    fw: w.width,
    fh: w.height,
    view: [x, z + d, 0, Math.atan2(y - 1.65, d)],
  }
})
