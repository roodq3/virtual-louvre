import { findRoom, unit } from '../../core/palace.js'
import entries from './marie632Art.json' with { type: 'json' }

export const marie632Zone = findRoom('632', 1)
export const marie632Origin = [909.5 * unit, 153.9 * unit]
const [X, Z] = marie632Origin
const q = Math.PI / 2
export const glassLine = 5.59,
  base = 0.014,
  mantelTop = 1.164
const front = 6.1
function place([u, foot, d, angle, h, px, pz = front, dx = 0, dz = 0]) {
  const x = u + dx,
    z = d + dz,
    y = foot + h
  return {
    zone: marie632Zone,
    marie632: true,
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

// Metres from the rear wall. Fit the two left feet to the January 2016 rug
// homography (research/marie632Floor.py), using the older span for the other axis.
export const rollYaw = Math.atan2(0.255, 0.457)
const lateral = 0.5185,
  along = Math.hypot(0.255, 0.457) / 2
const carpetBack = 1.48,
  carpetLevel = 0.024
export const legSpacing = [lateral, along]
const deskX = -1.6 + 0.249 + lateral * Math.cos(rollYaw) + along * Math.sin(rollYaw)
const deskZ = carpetBack + 1.205 - lateral * Math.sin(rollYaw) + along * Math.cos(rollYaw)
const sites = [
  [deskX, carpetLevel, deskZ, rollYaw, 0.87, 0.46, front, 0.104, 0.204],
  [0, 2.181, 2.872, 0, 0.482, 0.481, 6.47],
  [0, carpetLevel, carpetBack + 1.43, 0, 0, 0.272, front, -0.176, 0.717],
  [0, base, 0.319, 0, 0.748, 0.45, front, -0.33, 0.153],
  [0, base + 0.856, 0.313, 0, 0.301, 0.26],
  [-1.687, mantelTop, 2.942, q, 0.24, -0.045],
  [-1.857, 1.49, 1.633, q, 0.219, 0.29],
  [1.857, 1.49, 1.633, -q, 0.219, -0.287],
  [1.617, base, 2.942, -q, 0.602, -0.046, front, -0.211, 0.174],
  [1.63, base, 3.939, -q - 0.06, 0.711, -0.295, front, 0.16],
  [0.288, carpetLevel, 3.717, -1.503, 0.678, -0.269],
]
export const marie632 = entries.map((w, i) => ({ ...w, ...place(sites[i]), fw: w.width, fh: w.height }))
function family(zh, en, ...numbers) {
  return {
    zone: marie632Zone.key,
    pattern: /Salle 632\b/,
    title: [zh, en],
    members: new Set(numbers.map((n) => 'cl010' + n)),
  }
}
export const marie632Groups = {
  baths632: family('绿斑岩小浴盆', 'Small green porphyry baths', '098610', 103109),
  garlands632: family('玫瑰与鹰饰扶手椅', 'Armchairs with roses and eagles', '099328', 103530),
  seven632: family('七枝烛台', 'Seven-light candelabra', 100694, 113804),
  dogs632: family('格里芬炉架', 'Griffin firedogs', 100810, 117763),
  arms632: family('蓝绸扶手椅', 'Blue silk armchairs', 104781, 117158),
  light632: family('三枝壁烛台', 'Three-light wall sconces', 111227, 113587, 114761, 114762),
  cabinets632: family('日本漆饰角柜', 'Corner cupboards with Japanese lacquer', 112643, 117142),
  lamps632: family('白色大理石烛台', 'White marble candelabra', 113469, 116345),
  sides632: family('蓝绸边椅', 'Blue silk side chairs', 117160, 117162),
}
export const marie632Sets = []
function include(ref, sign, ...args) {
  marie632Sets.push({ ...place(args), id: ref, ref, side: sign, title: marie632Groups[ref].title })
}
for (const s of [-1, 1]) {
  include('baths632', s, s * 0.472, 0.87, 0.292, 0, 0.097, s * 0.594)
  include('garlands632', s, s * 1.13, base, 0.662, -s * 0.224, 0.834, s * 1.08, front, 0, -0.184)
  include('cabinets632', s, s * 1.689, base, 0.26, (-s * q) / 2, 0.726, s * 1.1, front, -s * 0.13, 0.135)
  include('seven632', s, s * 1.673, base + 0.945, 0.282, 0, 0.49, s * 0.613)
  include('lamps632', s, -1.682, mantelTop, 2.942 + s * 0.466, q, 0.37, 0.11)
  include('light632', s, s * 1.883, 1.934, 2.056, -s * q, 0.267, -s * 0.89, front, -s * 0.073)
  include(
    'dogs632',
    s,
    -1.536,
    0.037,
    2.942 + s * 0.339,
    q,
    s < 0 ? 0.181 : 0.111,
    s < 0 ? 1.47 : -1.1,
    front,
    s < 0 ? 0.149 : -0.086,
  )
}
include('light632', -1, -1.883, 1.934, 3.828, q, 0.267, -0.083, front, 0.073)
include('arms632', -1, -1.174, carpetLevel, 3.633, 0.841, 0.729, -0.667, front, -0.205, -0.159)
include('arms632', 1, -1.578, base, 1.331, 1.388, 0.913, 0.12, front, -0.197, 0)
include('sides632', -1, 1.582, base, 1.702, -q, 0.813, 0.611, front, 0.256)
include('sides632', 1, 0.811, carpetLevel, 2.671, -1.047, 0.751, 0.14, front, 0.132, -0.111)
export function marie632Sight(p, w) {
  if (p.zone && p.zone !== marie632Zone) return false
  const z = p.z - Z
  if (z < glassLine - 0.05) return false
  const t = (z - glassLine) / (p.z - w.z)
  return Math.abs((p.x - X) * (1 - t) + (w.x - X) * t) < 1.903
}
export const marie632Photos = [
  [
    'marie63246473135',
    ['壁炉、写字台和半月桌', 'Fireplace, rolltop desk and console'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46473135',
    [
      [2661, 44.7917, 56.8056],
      [2663, 43.8542, 86.25],
      [2666, 20.4167, 44.7222],
      [2664, 80.2083, 56.8056],
      [2665, 77.9167, 49.3056],
      [2667, 34.4792, 33.0556],
      [2671, 55.4167, 76.1111],
    ],
  ],
  [
    'marie63245943951',
    ['水晶吊灯与右墙镜', 'Chandelier and mirror on the right'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=45943951',
    [
      [2662, 56.9792, 19.5312],
      [2661, 33.75, 69.8438],
      [2664, 16.5625, 63.8281],
      [2665, 23.2292, 58.4375],
      [2663, 78.4375, 92.0312],
      [2669, 92.6042, 65.5469],
      [2668, 76.5625, 49.5312],
      [2671, 90.625, 72.4219],
    ],
  ],
  [
    'marie63257506895',
    ['两件角柜与写字台玻璃罩', 'Corner cupboards and covered desk'],
    'KimonBerlin · Wikimedia Commons · CC BY-SA 2.0 · https://creativecommons.org/licenses/by-sa/2.0/',
    'https://commons.wikimedia.org/?curid=57506895',
    [
      [2661, 39.1667, 50.1562],
      [2663, 67.7083, 84.0625],
      [2664, 28.5417, 36.0938],
    ],
  ],
  [
    'marie63237213315',
    ['壁炉旁的仪表与两只盖杯', 'Wall barometer and mantel clock'],
    'Jean-Pierre Dalbéra from Paris, France · Wikimedia Commons · CC BY 2.0 · https://creativecommons.org/licenses/by/2.0/',
    'https://commons.wikimedia.org/?curid=37213315',
    [
      [2661, 25.0, 72.0102],
      [2662, 43.2339, 10.9415],
      [2667, 28.6697, 47.7523],
      [2666, 4.0138, 56.8278],
    ],
  ],
  [
    'marie63246805417',
    ['扶手椅和卷盖的镶嵌', 'Blue armchair and marquetry'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46805417',
    [
      [2661, 62.7083, 19.5833],
      [2663, 67.8125, 76.6667],
    ],
  ],
  [
    'marie63246805571',
    ['针线桌正面的铭文', 'Inscription on the work table'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=46805571',
    [
      [2671, 55.4167, 58.0556],
      [2669, 82.1875, 21.3889],
    ],
  ],
  [
    'marie63276112269',
    ['写字台与蓝瓶的正面', 'Front of the desk and blue vase'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=76112269',
    [
      [2661, 47.0833, 33.0556],
      [2664, 87.8125, 21.1111],
      [2665, 77.2917, 4.3056],
      [2663, 26.6667, 81.6667],
    ],
  ],
  [
    'marie63278945272',
    ['白漆方背椅和边柜', 'White chair beside the commode'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=78945272',
    [
      [2670, 56.7708, 28.4375],
      [2669, 9.0625, 31.9531],
    ],
  ],
  [
    'marie632129249579',
    ['角柜与七枝烛台', 'Corner cupboard and seven-light candelabrum'],
    'mickaelschauli · Wikimedia Commons · CC BY-SA 2.0 · https://creativecommons.org/licenses/by-sa/2.0/',
    'https://commons.wikimedia.org/?curid=129249579',
    [],
  ],
]
