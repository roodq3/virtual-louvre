import { findRoom, unit } from '../../core/palace.js'
import entries from './turkishArt.json' with { type: 'json' }

// The long edge of 1_95 and the paired door-panel axes in _ES_5127.
// Z increases towards the continuous aisle shared with 629 and 631.
export const turkishZone = findRoom('630', 1)
export const turkishOrigin = [884.2 * unit, 158.1 * unit]
const [X, Z] = turkishOrigin
const q = Math.PI / 2
export const glassLine = 3.65,
  base = 0.014,
  consoleTop = base + 0.866,
  mantelTop = base + 1.041
const front = 4.09
function place([u, foot, d, angle, h, px, pz = front, dx = 0, dz = 0]) {
  const x = u + dx,
    z = d + dz,
    y = foot + h
  return {
    zone: turkishZone,
    turkish: true,
    u,
    foot,
    d,
    angle,
    x: X + x,
    y,
    z: Z + z,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: angle === q ? 'west' : angle === -q ? 'east' : 'north',
    view: [X + px, Z + pz, Math.atan2(px - x, pz - z), Math.atan2(y - 1.65, Math.hypot(px - x, pz - z))],
  }
}
// Cabinet with the writing table in February 2019. Sight points are
// distinct from mesh origins, notably at the edge of the chimney breast.
const sites = [
  [0, base, 0.425, 0, 0.79, -1.51, front, -0.36, 0.29],
  [0, consoleTop, 0.455, 0, 0.18, -0.175],
  [0.09, base, 1.438, -q, 0.731, 0.79],
  [-2.716, base, 2.185, q, 0.59, -0.537, front, 0.285, 0.584],
  [-2.509, mantelTop, 2.185, q, 0.275, -0.39],
  [-2.083, base, 2.185, q, 0.614, 0.042],
  [0, 2.332, 1.794, 0, 0.322, -0.55, 4.691],
  [-1.702, 1.358, 0.089, 0, 0.448, -0.69, 4.264],
  [-2.705, 0.228, 0.827, q, 0.412, 0.011, 4.168],
]
export const turkish = entries.map((w, i) => ({ ...w, ...place(sites[i]), fw: w.width, fh: w.height }))
function family(zh, en, ...numbers) {
  return {
    zone: turkishZone.key,
    pattern: /Salle 630\b/,
    title: [zh, en],
    members: new Set(numbers.map((n) => 'cl010' + n)),
  }
}
export const turkishGroups = {
  nymphs630: family('仙女三枝烛台', 'Three-light candelabra', '098598', 113705),
  incense630: family('狮鹫瓷香炉', 'Porcelain perfume burners', '098668', 114788),
  fauns630: family('骆驼首四枝烛台', 'Candelabra with camel heads', 114225, 114809),
  sidechairs630: family('贴金木边椅', 'Giltwood side chairs', 100711, 103615, 100712, 115563),
  armchairs630: family('阿图瓦伯爵的扶手椅', 'Armchairs for the Comte d’Artois', 100710, 115562),
  painted630: family('彩绘门板上的花瓶', 'Vases on the painted doors', 116784, 116195),
  roundels630: family('彩绘门板上的人物圆章', 'Figures on the door panels', 116196, 116197),
}
export const turkishSets = []
function include(ref, sign, ...args) {
  turkishSets.push({ ...place(args), id: ref, ref, side: sign, title: turkishGroups[ref].title })
}
for (const s of [-1, 1]) {
  include('nymphs630', s, 0.519 * s, consoleTop, 0.431, 0, 0.38, 0.49 * s)
  include('incense630', s, 0.278 * s, consoleTop, 0.48, 0, 0.31, 0.17 * s)
  include('fauns630', s, -2.52, mantelTop, 2.185 + 0.41 * s, q, 0.35, -0.39)
  include('sidechairs630', s, 1.028 * s, base, 0.459, -s * 0.042, 0.7, 0.85 * s)
  include('sidechairs630', s, 2.329 * s, base, 0.532, -s * 0.287, 0.68, 1.685 * s)
  include('armchairs630', s, 2.258, base, 2.343 + s * 0.432, -q + 0.094 * s, 0.762, 0.777, front, 0.208)
  include('painted630', s, 1.705 * s, 0.228, 0.089, 0, 0.425, 1.337 * s)
}
include('roundels630', -1, -2.705, 1.358, 0.827, q, 0.442, 0.011, 4.168)
include('roundels630', 1, 1.707, 1.358, 0.089, 0, 0.447, 1.337)
export function turkishSight(p, w) {
  if (p.zone && p.zone !== turkishZone) return false
  const z = p.z - Z
  if (z < glassLine - 0.05) return false
  const t = (z - glassLine) / (p.z - w.z)
  return Math.abs((p.x - X) * (1 - t) + (w.x - X) * t) < 2.735
}

export const turkish630Photos = [
  [
    'turkish291817',
    ['镜前台桌与座椅', 'The table and chairs'],
    '© 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander',
    'https://collections.louvre.fr/media/room_image/_ES_5127-Panorama%20ret.jpg',
    [
      [2636, 39.946, 54.6667],
      [2637, 49.7976, 40.8],
      [2643, 22.942, 21.2],
    ],
  ],
  [
    'turkish77243468',
    ['壁炉、台桌与写字桌', 'The fireplace and writing table'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=77243468',
    [
      [2638, 64.7917, 85.8333],
      [2639, 13.6458, 68.0556],
      [2641, 22.9167, 75.0],
      [2640, 18.8542, 57.9167],
      [2644, 35.4167, 72.6389],
      [2636, 71.9792, 73.75],
      [2637, 69.1667, 65.4167],
    ],
  ],
  [
    'turkish47725847',
    ['拱顶、门板和座椅', 'The blue canopy'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=47725847',
    [
      [2638, 48.0208, 79.6875],
      [2636, 29.6875, 73.5938],
      [2637, 32.7083, 68.3594],
    ],
  ],
  [
    'turkishmantel',
    ['白色大理石壁炉', 'The marble chimneypiece'],
    '© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander',
    'https://collections.louvre.fr/ark:/53355/cl010101226',
    [
      [2639, 50.3, 51.9333],
      [2640, 53.0, 39.1333],
    ],
  ],
  [
    'turkish47725890',
    ['边椅与黄色织物', 'Side chair'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=47725890',
    [[2636, 18.9583, 15.8594]],
  ],
  [
    'turkish129249562',
    ['十五枝水晶吊灯', 'The crystal chandelier'],
    'mickaelschauli · Wikimedia Commons · CC BY-SA 2.0 · https://creativecommons.org/licenses/by-sa/2.0/',
    'https://commons.wikimedia.org/?curid=129249562',
    [[2642, 33.3333, 57.3668]],
  ],
  [
    'turkish129249569',
    ['香炉与座钟', 'The perfume burner and the clock'],
    'mickaelschauli · Wikimedia Commons · CC BY-SA 2.0 · https://creativecommons.org/licenses/by-sa/2.0/',
    'https://commons.wikimedia.org/?curid=129249569',
    [[2637, 90.625, 60.5263]],
  ],
]
