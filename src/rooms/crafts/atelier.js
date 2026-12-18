import art from './atelierArt.json' with { type: 'json' }
import { craftOrigin, displays } from './crafts.js'
import { findRoom } from '../../core/palace.js'

export const atelierPhotos = [92459424, 92459431, 92459456]
export const atelierSource = (key) =>
  'https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_7-P716055' +
  (4 - atelierPhotos.indexOf(key)) +
  '.JPG'
export const atelierCrops = [
  [[9, 29, 61, 22, 2 / 3]],
  [
    [21, 22, 58, 19, 2 / 3],
    [20, 41, 59, 9, 2 / 3],
    [25, 50, 54, 10, 2 / 3],
    [19, 60, 60, 10, 2 / 3],
    [19, 89, 45, 11, 2 / 3],
  ],
  [[10, 22, 84, 20, 2 / 3]],
]

// Positions in metres from the centre of the front glass, facing case 7.
// [lateral distance, support level, setback, projected span, rise, depth]
// Only complete missing axes in the scene. Catalogue dimensions stay untouched.
const seats = [
  [-1.67, 1.565, 0.322, 0.087],
  [-1.54, 1.609, 0.345],
  [-1.368, 1.565, 0.343],
  [-1.15, 1.602, 0.317],
  [-0.985, 1.565, 0.347],
  [-0.801, 1.565, 0.348],
  [-0.607, 1.643, 0.32],
  [-1.416, 1.138, 0.35],
  [-0.92, 1.144, 0.344, undefined, undefined, 0.102],
  [-1.444, 0.314, 0.35],
  [-0.976, 0.314, 0.347, 0.206, undefined, 0.34],
  [-0.657, 0.399, 0.355, 0.266, undefined, 0.21],
  [-0.292, 0.314, 0.102],
  [-0.304, 1.775, 0.326],
  [-0.132, 1.775, 0.347],
  [0.03, 1.775, 0.337],
  [0.157, 1.775, 0.316],
  [0.367, 1.775, 0.318],
  [-0.315, 1.551, 0.333],
  [0.144, 1.551, 0.341],
  [0.364, 1.551, 0.342],
  [-0.166, 1.362, 0.327],
  [-0.014, 1.34, 0.329],
  [0.324, 1.34, 0.315],
  [-0.177, 1.11, 0.259],
  [-0.03, 1.11, 0.317],
  [0.348, 1.11, 0.333],
  [0.804, 1.775, 0.327],
  [1.003, 1.775, 0.328],
  [1.213, 1.775, 0.321],
  [1.561, 1.775, 0.354, 0.181],
  [1.716, 1.775, 0.319, 0.096],
  [0.713, 0.733, 0.392, 0.2045, 0.181],
  [-0.327, 1.11, 0.307],
  [0.011, 0.314, 0.099],
  [0.123, 1.34, 0.331],
  [0.353, 0.733, 0.31, 0.21, 0.21],
  [0.123, 0.733, 0.31, 0.15, 0.047, 0.109],
  [0.63, 1.775, 0.327],
  [1.405, 1.775, 0.338],
]
const [ox, oz] = craftOrigin,
  [cx, cz] = displays[7]
export const atelierWorks = art.map((w, bay) => {
  const [lateral, level, setback, span, rise, depth] = seats[bay]
  const [u, v] = w.mark
  const fw = span ?? w.width,
    fh = rise ?? w.height,
    modelDepth = depth ?? w.depth ?? w.diameter ?? fw
  // The two worked faces lie on an incline. Resolve the vertical and horizontal extents separately.
  const tilt = { 1846: 0.81, 1866: 1.08, 1870: 0.68 }[w.id] ?? 0
  const base = level,
    y = base + (fh * Math.cos(tilt) + modelDepth * Math.sin(tilt)) * 0.5
  const s = cx - setback,
    t = cz - lateral,
    x = ox + s,
    z = oz + t
  const ex = ox + cx + Math.min(1.58, Math.max(0.66, w.id === 1870 ? 1.28 : fh * 2 + 0.35, (1.65 - y) * 0.94))
  const aim = y + (w.id === 1868 ? -0.028 : w.id === 1871 ? -0.0155 : 0)
  return {
    ...w,
    craft: true,
    atelier: true,
    zone: findRoom(334, 0),
    number: 7,
    bay,
    x,
    y,
    z,
    s,
    t,
    base,
    fw,
    fh,
    modelDepth,
    tilt,
    angle: Math.PI / 2,
    nx: 1,
    nz: 0,
    wall: 'atelier-' + w.id,
    view: [ex, z, Math.PI / 2, Math.atan2(aim - 1.65, ex - x)],
    pin: [w.id, u / 7.5, v / 11.25],
  }
})
