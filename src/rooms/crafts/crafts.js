import art from './craftArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

// Local metres measured from the north-west corner of the main room.
export const craftOrigin = [897.7 * unit, 334.7 * unit]
const [x, z] = craftOrigin,
  zone = findRoom(334, 0)
export const craftPhoto = 'https://collections.louvre.fr/media/room_image/CD201334.jpg'
export const carvingPhoto =
  'https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_8-P7160555-56-57.JPG'
export const carvingCredit = 'Rama · 2020 · Wikimedia Commons · CC BY-SA 3.0 FR'
export const woodPhotos = [19106487, 19106488, 19106482]
// Centre of glass, outside width and cabinet depth. The two west-facing
// display windows are staggered. The wood case looks south into the aisle.
export const displays = {
  7: [2.94, 7.95, 3.6, 0.69],
  8: [5.27, 8.02, 3.1, 0.69],
  9: [6.84, 4.04, 3.79, 0.59],
  10: [8.75, 5.432, 2.72, 0.67],
}
// Image points use the independent 1300 × 827 view of the stone case
// and the museum's full 2200 × 1562 view of the pottery case.
const stones = [
  [62, 307, 0.048],
  [131, 309, 0.041],
  [209, 220],
  [287, 316],
  [373, 219],
  [443, 230],
  [440, 407, 0.046],
  [758, 237],
  [141, 628],
  [390, 730],
  [700, 591, 0.098],
  [1096, 470],
]
const clay = [
  [373, 641, -1.075, 0.29],
  [452, 698, -0.766],
  [516, 695, -0.526, 0.152],
  [558, 706, -0.35],
  [603, 695, -0.171],
  [656, 698, 0.017],
  [721, 717, 0.259],
  [765, 713, 0.428],
  [808, 722, 0.593, 0.091],
  [855, 726, 0.778],
  [904, 731, 0.971, 0.071],
  [945, 714, 1.15],
  [338, 841, -1.197],
  [364, 828, -1.076],
  [601, 819, -0.183],
  [628, 831, -0.062],
  [651, 828, 0.052],
  [378, 1033, -1.061],
]
export const crafts = art.map((w, bay) => {
  const block = bay < 12,
    number = block ? 8 : 10
  const [cx, cz] = displays[number]
  const [u, v, offset, span] = block ? stones[bay] : clay[bay - 12]
  const fw = block ? w.width : (span ?? w.width)
  const modelDepth = block ? (w.depth ?? offset) : bay === 29 ? 0.111 : fw
  const top = bay >= 12 && bay < 24
  const base = block
    ? bay === 11
      ? 0.323
      : bay === 9
        ? 0.326
        : bay === 8
          ? 0.67
          : 2.295 - v / 417 - w.height / 2
    : top
      ? 1.7 + (bay === 12 ? 0.06 : bay === 19 ? 0.018 : 0)
      : bay === 29
        ? 0.38
        : 1.271
  const projection = block
    ? bay === 8
      ? 0.5
      : bay === 9
        ? 0.335
        : bay === 11
          ? 0.24
          : 0.047 + modelDepth
    : top
      ? 0.34
      : bay === 24 || bay === 27
        ? 0.483
        : bay === 25 || bay === 26 || bay === 28
          ? 0.261
          : 0.41
  const s = cx + displays[number][3] - projection + modelDepth / 2,
    t = cz + (block ? (u - 650) / 417 : offset),
    y = base + w.height / 2
  const distance =
    bay === 11 ? 2.178 : bay === 29 || bay === 9 ? 1.594 : Math.max(1.07, 2.09 * w.height + 0.34)
  const eye = Math.min(cx - 0.569, s - distance),
    to = block ? t + (bay === 0 ? 0.104 : 0) : Math.max(t, 4.616)
  return {
    ...w,
    craft: true,
    zone,
    number,
    bay,
    s,
    t,
    y,
    base,
    fw,
    fh: w.height,
    modelDepth,
    angle: -Math.PI / 2,
    x: x + s,
    z: z + t,
    nx: -1,
    nz: 0,
    wall: 'craft-' + bay,
    view: [x + eye, z + to, Math.atan2(eye - s, to - t), Math.atan2(y - 1.65, Math.hypot(eye - s, to - t))],
    pin: [w.id, u / (block ? 13 : 22), v / (block ? 8.27 : 15.62)],
  }
})
export const craftCases = [
  [7, 23, 74, '石雕与石器', 'Stone sculpture and vessels'],
  [8, 133, 15, '石材与浮雕', 'Stone and relief carving'],
  [9, 96, 57, '木工', 'Woodworking'],
  [10, 13, 58, '陶器、纺织与编篮', 'Pottery, textiles and basketry'],
].map(([number, ref, count, cn, en]) => {
  const [cx, cz] = displays[number],
    wood = number === 9,
    facing = number === 7 ? 1 : wood ? 0 : -1,
    s = cx - facing * 0.012,
    t = cz - (wood ? 0.014 : 0),
    y = wood ? 1.35 : 0.205
  const eye = s + facing * 1.55,
    to = t + (wood ? 1.58 : 0)
  return {
    id: '334-' + number,
    zone,
    number,
    ref,
    count,
    title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
    craft: true,
    x: x + s,
    z: z + t,
    y,
    nx: facing,
    nz: wood ? 1 : 0,
    view: [x + eye, z + to, (facing * Math.PI) / 2, Math.atan2(y - 1.65, Math.hypot(s - eye, t - to))],
  }
})
export const craftCase = (key) => craftCases.find((v) => v.id === key)

// These deep links filter the dated archive. No known position in the 3D scene.
export const craftReadingCases = [
  [2, 113, 14],
  [3, 83, 8],
  [4, 128, 15],
  [6, 126, 20],
  [11, 60, 259],
  [12, 34, 100],
].map(([number, ref, count]) => ({ id: '334-' + number, number, ref, count, zone }))

// The map raster contains the palace walls but not the cabinets. Require
// the sightline to enter the target through its own glass, not its return.
const bodies = Object.entries(displays).map(([key, [cx, cz, w, d]]) => {
  const n = Number(key),
    front = n === 7 ? 1 : n === 9 ? 0 : -1
  return { n, front, cx: x + cx, cz: z + cz, w: w / 2, d }
})
export function behindCraftCase(p, w) {
  if (!w.craft && p.zone !== zone) return false
  for (const { n, front, cx, cz, w: half, d } of bodies) {
    const u = front ? p.z - cz : p.x - cx,
      v = front ? front * (p.x - cx) : p.z - cz
    const a = front ? w.z - cz : w.x - cx,
      b = front ? front * (w.x - cx) : w.z - cz
    if (w.craft && w.number === n) {
      if (v <= 0 || Math.abs(u + ((a - u) * v) / (v - b)) > half) return true
      continue
    }
    if (
      Math.min(v, b) > 0 ||
      Math.max(v, b) < -d - 0.127 ||
      Math.min(u, a) > half + 0.11 ||
      Math.max(u, a) < -half - 0.11
    )
      continue
    let near = 0,
      far = 1
    for (const [start, delta, min, max] of [
      [u, a - u, -half - 0.11, half + 0.11],
      [v, b - v, -d - 0.127, 0],
    ]) {
      if (Math.abs(delta) < 1e-9) continue
      const lo = (min - start) / delta,
        hi = (max - start) / delta
      near = Math.max(near, Math.min(lo, hi))
      far = Math.min(far, Math.max(lo, hi))
    }
    if (near <= far) return true
  }
  return false
}
