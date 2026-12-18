import { findRoom, unit } from '../../core/palace.js'
import works from './monumentArt.json' with { type: 'json' }

// Metres east of the western wall of 0_6 and south of the arch axis.
// Compare research/343-sites.csv and the two installation photographs.
export const anchor = [753.1 * unit, 344 * unit]
export const plates = ['AD100470', 'AD100466'].map(
  (s) => 'https://collections.louvre.fr/media/room_image/' + s + '.jpg',
)
export const fixtures = [
  [3.49, 0, 2.31, 1.13],
  [3.51, 4.44, 3.31, 0.47],
  [6.62, -3.36, 0.34, 1.28],
]
const east = Math.PI / 2,
  west = -east,
  north = Math.PI
// x, z, base, front normal angle, visitor x and z, plate, u and v at 1230px
const sites = {
  1677: [1.901, 0, 0.52, west, 0.045, 0, 0, 600, 555],
  1678: [2.73, -0.615, 0.495, east, 4.27, -1.69, 0, 502, 532],
  1679: [2.73, 0.52, 0.52, 0, 2.73, 2.43, 0, 669, 568],
  1680: [5.19, 0, 0.51, east, 6.91, 0, 1, 980, 571],
  1681: [6.54, -3.89, 1.445, west, 4.97, -3.89, 0, 243, 499],
  1682: [6.54, -2.765, 1.31, west, 4.86, -2.765, 0, 348, 506],
  1683: [6.105, 4.16, 0.47, north, 6.105, 1.7, 0, 996, 511],
  1684: [5.437, 4.23, 0.47, north, 5.437, 2.43, 0, 1027, 546],
  1685: [4.89, 4.26, 0.78, north, 4.89, 2.73, 0, 1068, 544],
  // Space between Ma 805 and MR 816 was occupied by Ma 807 in 2010.
  1686: [3.48, 4.24, 0.47, north, 3.48, 2.43, 0, 1138, 565],
  1687: [2.56, 4.165, 0.47, north, 2.56, 2.36, 1, 667, 546],
  1688: [1.606, 4.17, 0.47, north, 1.606, 2.32, 1, 694, 543],
  1689: [0.589, 4.23, 0.47, north, 0.589, 2.36, 1, 729, 543],
}
export const monuments = works.map((w) => {
  const [s, t, base, angle, vx, vz, plate, u, v] = sites[w.id]
  const x = s + anchor[0],
    z = t + anchor[1],
    y = base + w.height / 2
  const bay = w.id <= 1680 ? 0 : w.id <= 1682 ? 2 : 1
  const pivot = w.id === 1678 ? 0.176 : w.id === 1680 ? 0.137 : 0
  const yaw = Math.atan2(vx - s, vz - t + pivot)
  return {
    ...w,
    zone: findRoom(343, 0),
    wall: 'monument-' + bay,
    monument: true,
    bay,
    plate,
    pin: [w.id, u / 12.3, (v * 2200) / 12.3 / (plate ? 1652 : 1635)],
    s,
    t,
    base,
    x,
    y,
    z,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    view: [
      vx + anchor[0],
      vz + anchor[1],
      yaw,
      Math.atan2(y - (w.id === 1677 ? 1.564 : 1.65), Math.hypot(s - vx, t - vz - pivot)),
    ],
  }
})
export const photoPins = (...ids) => monuments.filter((w) => ids.includes(w.id)).map((w) => w.pin)
