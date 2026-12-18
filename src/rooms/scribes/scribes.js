import art from './scribeArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

// Local metres east and south from the near glass corner of case 2 in CD201329.
// Keep modelled extents independent of the dimensions in the museum record.
export const writingOrigin = [884.64 * unit, 346.06 * unit]
const [x, z] = writingOrigin,
  zone = findRoom(335, 0),
  half = Math.PI / 2
export const writingPhoto = 'https://collections.louvre.fr/media/room_image/CD201329.jpg'
// centre, width, depth, shelf, inside height
export const furniture = {
  1: [3.785, -1.765, 0.845, 0.818, 0.941, 1.08],
  2: [1.05, -0.38, 2.1, 0.76, 0.92, 1.04],
  5: [5.916, -2.384, 0.876, 0.756, 0.982, 1.031],
  6: [6.808, 2.296, 0.67, 0.927, 0.942, 1.028],
  7: [2.883, -6.985, 0.588, 0.498, 0.077, 1.94],
}
// case, centre, riser, yaw, source pin, eye in plan
const sites = [
  [1, 3.785, -1.761, 0, 0.315, 891, 765, 4.118, -0.358],
  [2, 0.141, -0.378, 0.151, half, 117, 914, 1.181, -1.171],
  [2, 0.473, -0.314, 0, -0.327, 347, 977, 0.316, 0.525],
  [2, 0.88, -0.446, 0.143, -0.295, 515, 909, 0.942, 0.397],
  [2, 0.704, -0.209, 0, 0, 506, 1018, 0.688, 0.309],
  [2, 1.141, -0.265, 0, -0.18, 666, 976, 1.112, 0.343],
  [2, 1.443, -0.241, 0, -0.31, 786, 935, 1.438, 0.333],
  [2, 1.706, -0.507, 0.015, Math.PI + 0.38, 812, 821, 1.541, -1.297],
  [2, 1.879, -0.284, 0.016, -0.172, 890, 883, 1.877, 0.421],
  [7, 2.883, -6.985, 0, 0, 355, 716, 2.883, -4.55],
  [5, 6.114, -2.551, 0.167, 0.568, 1086, 737, 6.478, -1.569],
  [5, 5.845, -2.482, 0.36, 0.123, 1037, 724, 5.886, -1.577],
  [5, 5.633, -2.202, 0, 0, 989, 771, 5.453, -1.632],
  [5, 5.814, -2.201, 0.018, -0.19, 1013, 771, 5.767, -1.635],
]
export const scribes = art.map((w, bay) => {
  const [number, s, t, stand, angle, u, v, a, b] = sites[bay]
  const base = furniture[number][4] + stand,
    y = base + w.height / 2
  // The torso of N 43 is offset to the left of the centre of the base.
  const aimS = s - (bay === 0 ? 0.045 : 0),
    aimT = t - (bay === 0 ? 0.055 : 0)
  const d = Math.hypot(a - aimS, b - aimT),
    fw = w.width ?? 0.047,
    modelDepth = w.depth ?? w.diameter ?? (bay === 5 ? 0.021 : 0.033)
  return {
    ...w,
    scribe: true,
    zone,
    bay,
    number,
    s,
    t,
    stand,
    base,
    angle,
    x: x + s,
    z: z + t,
    y,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw,
    fh: w.height,
    modelDepth,
    wall: 'writing-' + bay,
    pin: [w.id, u / 22, v / 14.69],
    view: [x + a, z + b, Math.atan2(a - aimS, b - aimT), Math.atan2(y - 1.65, d)],
  }
})
// 3.1–3.3 are distinct vitrines. Location 0 is a valid key for case 4.
export const writingCases = [
  [1, 125, 4, '书记员', 'The scribe', 3.725, -0.653],
  [2, 86, 37, '书写工具', 'Writing equipment', 1.055, 0.828],
  [3.1, 91, 8, '象形文字', 'Hieroglyphs'],
  [3.2, 4, 8, '纸莎草与符号', 'Papyrus and signs'],
  [3.3, 2, 6, '练习与书信', 'Exercises and letters'],
  [4, 0, 5, '纸莎草文书', 'Papyrus documents'],
  [5, 55, 7, '书写的守护神', 'Patrons of writing', 5.94, -1.146],
  [6, 94, 33, '度量衡', 'Weights and measures', 5.453, 2.338],
  [7, 269, 4, '法令', 'Decrees', 2.883, -5.33],
].map(([number, ref, count, cn, en, a, b]) => {
  const c = {
    id: '335-' + number,
    zone,
    number,
    ref,
    count,
    title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
  }
  if (!furniture[number]) return c
  const [s, t] = furniture[number],
    y = number === 7 ? 0.065 : 0.88
  return {
    ...c,
    scribe: true,
    x: x + s,
    z: z + t,
    y,
    nx: 0,
    nz: 0,
    view: [x + a, z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export const writingCase = (key) => writingCases.find((c) => c.id === key)
