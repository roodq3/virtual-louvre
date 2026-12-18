import { findRoom, unit } from '../../core/palace.js'
import records from './caryArt.json' with { type: 'json' }

// Salle basse, 0_10. Local x increases to the east, z south from the
// northern wall. See research/calibrate348.py for the camera fit.
export const origin = [736.1 * unit, 275.3 * unit]
export const choir = [-3.2, -1.26, 1.26, 3.2]
export const crossArches = [0.87, 6.37, 11.87, 17.37, 22.87, 28.37]
export const installation = 'https://collections.louvre.fr/media/room_image/_MG_6808.jpg'
export const southPhotos = {
  nymph: 'https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides,_Mus%C3%A9e_du_Louvre_(658).jpg',
  west: 'https://commons.wikimedia.org/wiki/File:Louvre_Antiquities_DSC01980_(51228836291).jpg',
  south:
    'https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides_d%C3%A9serte_%C3%A0_la_r%C3%A9ouverture_du_Louvre.jpg',
  hearth:
    'https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides_of_the_Louvre_Museum_-_Paris,_France,_2019_87.jpg',
  chimney: 'https://commons.wikimedia.org/wiki/File:Chemin%C3%A9e_de_la_salle_des_Caryatides.jpg',
}
export const photoPoints = [
  [1625, 50, 65.8],
  [1626, 14.8, 68.5],
  [1627, 60.1, 67.3],
  [1628, 39.35, 66.7],
  [1652, 70.42, 71.8],
  [1653, 72.47, 70.9],
  [1629, 39.42, 76.5],
  [1630, 60.1, 77.7],
]
// Origin of the two stacks is shared. The border rings of MR 1094 are
// modelled separately. Distance and angle of approach are independent.
const west = [-2.55, 5.91],
  east = [2.21, 7.63]
// Site coordinates are shared by sculpture, base, floor shadow and collision.
// [east, south, top of plinth, view direction, distance, base width, depth]
export const plinthSites = {
  1634: [-2.94, 24.6, 0.731, 0.52, 1.89, 0.835, 0.806],
  1638: [-4.65, 4.93, 0.904, 1.805, 1.72, 0.728, 0.726],
  1646: [-4.31, 10.22, 0.84, 1.38, 2.3, 0.765, 0.764],
  1650: [-4.1, 19.54, 0.377, 1.52, 3.39, 0.907, 0.855],
  1651: [0, 33.14, 0.884, Math.PI, 4.52, 1.326, 0.867],
  1658: [-4.62, 1.43, 0.664, 0.435, 2.71, 0.778, 0.712],
}
export const southRails = [
  [-2.94, 24.6, 1.085, 1.014],
  [0, 33.14, 1.364, 1.052],
]
export const backColumns = [-5.908, -2.596, 2.596, 5.908]
const sites = {
  ...plinthSites,
  1625: [0, 14.6, 0.68, 0, 3.48],
  1626: [-3.99, 17.17, 0.56, 1.05, 2.94],
  1627: [...east, 0.952, 0, 3.03],
  1628: [...west, 0.91, 0.31, 3.02],
  1629: [...west, 0.142, 0.46, 1.86],
  1630: [...east, 0.022, -0.41, 2.05],
  1652: [4.36, 8.68, 0.812, -1.26, 2.24],
  1653: [4.21, 10.73, 0.791, -1.16, 2.29],
}
export const caryatids = records.map((w) => {
  if (!sites[w.id]) return { ...w, zone: findRoom(w.n, 0) }
  const [s, t, base, angle, d] = sites[w.id]
  const x = origin[0] + s,
    z = origin[1] + t,
    y = base + w.height / 2
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    ...w,
    x,
    y,
    z,
    s,
    angle,
    nx,
    nz,
    zone: findRoom(w.n, 0),
    wall: 'caryatids-' + w.inv,
    caryatid: true,
    radius: Math.max(w.depth, w.width) / 2,
    fw: w.width,
    fh: w.height,
    view: [
      x + nx * d,
      z + nz * d,
      angle + (w.id === 1651 ? 0.043 : w.id === 1634 ? -0.071 : 0),
      Math.atan2(y - 1.65 + (w.id === 1651 ? 0.34 : 0), d),
    ],
  }
})
export const obstacles = [
  ...southRails,
  ...Object.entries(plinthSites)
    .filter(([id]) => !['1634', '1651'].includes(id))
    .map(([, [x, z, , , , w, d]]) => [x, z, w / 2, d / 2]),
  [0, 37.83, 2.01, 0.52],
  ...backColumns.map((x) => [x, 37.835, 0.35, 0.416]),

  ...[-4.137, 4.137].map((x) => [x, 29.77, 0.722, 0.834]),
  [4.36, 8.68, 0.37, 0.42],
  [4.21, 10.73, 0.37, 0.42],
  [0, 14.6, 1.4, 1.14],
  [-3.99, 17.17, 0.55, 0.55],
  [...west, 0.49, 0.49],
  [...east, 0.63, 0.63],
  ...choir.map((x) => [x, 2.35, 0.365, 0.365]),
  ...crossArches.flatMap((z) => [-5.95, 5.95].map((x) => [x, z, 0.52, 0.78])),
]
