import { findRoom, unit } from '../../core/palace.js'
import art from './nileArt.json' with { type: 'json' }

// Coordinates are in metres, centred between the piers on niveau0.svg.
// The long display is seen facing south. Left in the photograph is east.
export const nileOrigin = [870.6 * unit, 343.2 * unit]
const [x, z] = nileOrigin,
  zone = findRoom(336, 0)
export const shelf = 1.194
export const boatCase = [0.22, 1.48, 6.414, 0.888]
const positions = [
  // Along east axis, south offset, base, 2021 pin, 2019 pin, case, viewpoint side
  [3.01, 1.64, shelf, 601, 463, 156, 422, 2, 1],
  [2.37, 1.29, shelf, 668, 469, 315, 423, 2, -1],
  [1.66, 1.655, shelf + 0.031, 671, 455, 455, 408, 2, 1],
  [0.57, 1.31, shelf + 0.013, 717, 479, 639, 415, 2, -1],
  [-0.51, 1.66, shelf, 817, 483, 779, 401, 2, 1],
  [-1.09, 1.65, shelf, 931, 495, 853, 408, 2, 1],
  [-1.49, 1.278, shelf, 891, 502, 896, 403, 2, -1],
  [-1.99, 1.63, shelf, 1002, 495, 929, 402, 2, 1],
  [-2.25, 5.19, 1.228, 1256, 427, 0, 0, 3, -1],
  [-1.89, 5.16, 1.641, 1166, 393, 0, 0, 3, -1],
  [-0.353, 5.14, 1.226, 965, 408, 0, 0, 4, -1],
  [1.988, 5.067, 1.305, 794, 416, 0, 0, 5, -1],
  [2.71, 5.168, 1.654, 753, 409, 0, 0, 5, -1],
]
export const nile = art.map((w, i) => {
  const [s, t, base, u, v, h, k, number, side] = positions[i]
  const boat = number === 2,
    y = base + w.height / 2
  const dist = boat ? Math.max(0.83, w.width * 1.22) : Math.max(0.93, w.width * 1.104)
  const aim = boat
    ? [0.154, 0.068, 0.079, 0.052, 0.092, 0.036, 0.065, 0.078][i]
    : i === 8
      ? 0.113
      : w.height / 2
  return {
    ...w,
    nile: true,
    boat,
    zone,
    number,
    wall: 'nile-' + number + '-' + i,
    bay: i,
    s,
    t,
    x: x + s,
    z: z + t,
    y,
    base,
    nx: 0,
    nz: side,
    angle: Math.PI,
    fw: w.width,
    fh: w.height,
    pin: [w.id, u / 15, v / 10],
    longPin: boat ? [w.id, h / 11, k / 8.25] : undefined,
    view: [x + s, z + t + dist * side, side > 0 ? 0 : Math.PI, Math.atan2(base + aim - 1.65, dist)],
  }
})
export const nileOverview = 'https://collections.louvre.fr/media/room_image/_E1A8065.jpg'
export const boatPhoto =
  'https://commons.wikimedia.org/wiki/File:Vitrine_de_modèles_de_bateaux_égyptiens_(Louvre).jpg'
// Cabinet-level links retain the 2025 catalogue reference even where a
// photographed object cannot be reconciled with today's entry.
export const nileCases = [
  [1906, 1, '尼罗河神', 'The river god'],
  [52, 62, '船只与河中动物', 'Boats and river life', 0.22, 1.48, 0.55, -0.42],
  [66, 2, '沼泽与捕鱼', 'Marshes and fishing', -2.25, 5.18, -2.25, 3.52],
  [140, 4, '尼罗河的泛滥', 'The Nile flood', 0.09, 5.18, 0.09, 3.64],
  [102, 4, '神祇与王权', 'Gods and kingship', 2.43, 5.18, 2.43, 3.58],
  [266, 1, '雕像座', 'Statue base', 1.48, -1.96, -0.13, -1.96],
  [19, 64, '埃及诸神', 'Gods of Egypt', 5.62, 0, 3.75, 0],
].map(([ref, count, cn, en, s, t, a, b], i) => {
  const number = i + 1
  const entry = {
    zone,
    number,
    count,
    ref,
    id: '336-' + number,
    title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
  }
  if (!s) return entry
  return {
    ...entry,
    nileCase: true,
    x: x + s,
    z: z + t,
    y: 1.2,
    nx: 0,
    nz: 0,
    view: [x + a, z + b, Math.atan2(a - s, b - t), -0.15],
  }
})
export const nileCase = (key) => nileCases.find((c) => c.id === key)
