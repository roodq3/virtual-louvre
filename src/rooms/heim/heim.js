import { unit, findRoom } from '../../core/palace.js'
import data from './heimArt.json' with { type: 'json' }
export const heimZone = findRoom(648, 1)
export const heimOrigin = [765.5 * unit, 337.9 * unit]
const [X, Z] = heimOrigin,
  q = Math.PI / 2
// End panels and room axis from AD100387. The long-wall sequence is
// provisional. Keep all eleven panels attached to the single inventory.
export const grisaille = [
  [6, 12.979, 1.731, -q, 0.95],
  [1, 12.979, 7.54, -q, 0.925],
  [3, 10.895, 8.806, 2 * q, 2.02],
  [4, 8.618, 8.806, 2 * q, 2.046],
  [5, 6.565, 8.806, 2 * q, 1.355],
  [9, 4.512, 8.806, 2 * q, 2.04],
  [8, 2.235, 8.806, 2 * q, 2.06],
  [10, 0.151, 7.54, q, 0.991],
  [2, 0.151, 1.731, q, 0.881],
  [0, 4.21, 0.157, 0, 1.79],
  [7, 8.92, 0.157, 0, 2.41],
]
// In metres, relative to the northwest corner. See geometry648.py.
export const islands = [
  [25, 5.89, 3.48, 0, 1.89, 0.39, [0.79, 1.12, 1.446]],
  [21, 5.89, 6.25, 2 * q, 1.89, 0.39, [0.81, 1.308]],
  [0, 7.895, 3.652, 0, 1.71, 0.39, [0.79, 1.12, 1.446]],
  [0, 7.94, 6.21, 2 * q, 1.62, 0.39, [0.81, 1.308]],
  [23, 8.696, 4.81, -q, 0.766, 0.444, [0.774, 1.116, 1.428]],
  [20, 6.33, 5.02, -q, 0.35, 0.388, [1.075]],
]
export const kerbs = [
  [4.985, 4.13, 0.54, 0.17, 1.32],
  [5.72, 5.02, 1.033, 1.654, 0.246],
]
export const windows = [1.615, 6.565, 11.515]
export const wallCases = [
  ...[0.107, 13.023].flatMap((x) => [1.731, 7.54].map((z) => [x, z, x > 6 ? -q : q, 1.28])),
  ...[4.09, 9.04].map((x) => [x, 0.106, 0, 3.24, [-0.54, 0.54]]),
  ...[3.186, 9.944].map((x) => [x, 8.842, 2 * q, 4.44, [-1.11, 0, 1.11]]),
]
export const heimCuts = [
  ...islands.map(([, x, z, a, w, d]) => [
    x,
    z,
    ...(Math.abs(a) === q ? [d / 2 + 0.044, w / 2] : [w / 2, d / 2 + 0.044]),
  ]),
  ...kerbs.map(([x, z, , w, d]) => [x, z, w / 2, d / 2]),
  ...wallCases.map(([x, z, a, w]) =>
    Math.abs(a) === q
      ? [x + Math.sin(a) * 0.368, z, 0.418, w / 2 + 0.028]
      : [x, z + Math.cos(a) * 0.368, w / 2 + 0.028, 0.418],
  ),
  ...[0.186, 12.944].flatMap((x) => [3.234, 6.647].map((z) => [x, z, 0.186, 0.416])),
  ...windows.map((x) => [x, 0.252, 0.712, 0.258]),
  [6.565, 8.59, 1.048, 0.404],
]
// [case, tier, x, z, support, visitor x, visitor z]
const places = [
  [20, 0, 6.33, 5.02, 0.026, 5.583, 4.49],
  [21, 1, 6.341, 6.25, 0, 6.09, 5.57],
  [21, 0, 5.414, 6.25, 0.082, 5.35, 5.51],
  [25, 2, 5.41, 3.48, 0, 5.53, 4.161],
  [23, 2, 8.69, 5.013, 0, 7.62, 4.94],
]
export const heim = data.map((w, i) => {
  const [ramCase, row, s = 6.565, t = i ? 8.806 : 4.48, mount, a = 6.565, b = i ? 4.103 : 1.785] =
    places[i - 2] || []
  const rack = islands.find((r) => r[0] === ramCase)
  const angle = rack ? rack[3] : 2 * q
  const y = rack ? rack[6][row] + mount + w.height / 2 : i ? 4.179 : 6.574
  return {
    ...w,
    heim: true,
    ramesside: true,
    ceiling: i === 0,
    zone: heimZone,
    ramCase,
    row,
    mount,
    x: X + s,
    z: Z + t,
    y,
    s,
    t,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    fd: w.depth,
    wall: 'heim-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function heimSight(p, w) {
  if (p.zone && p.zone !== heimZone) return false
  if (!w.ramCase && !w.ref) return true
  return Math.hypot(p.x - w.x, p.z - w.z) < (w.ref ? 3.38 : 2.43)
}
const commons = 'https://commons.wikimedia.org/?curid='
const mossot = 'MOSSOT · 2012 · CC BY-SA 3.0 · Wikimedia Commons'
const spiros = 'SpirosK photography · 2012 · CC BY-SA 2.0 · Wikimedia Commons'
export const heimPhotos = [
  [
    'heim648',
    ['从西门望向古希腊陶俑厅 · 2010 年', 'The terracotta gallery from the west door · 2010'],
    heimZone.credit,
    'https://collections.louvre.fr/media/room_image/AD100387.jpg',
    [
      [2007, 49, 6],
      [2008, 29.5, 36.1],
      [2008, 69.8, 36.1],
      [2009, 51.4, 64],
    ],
  ],
  [
    'workshops648',
    ['陶俑与日常生活 · 2017 年', 'Terracottas and daily life · 2017'],
    'Tangopaso · 2017 · Public domain · Wikimedia Commons',
    commons + 63070879,
    [
      [2009, 51.67, 66.19],
      [2010, 66.83, 64.54],
      [2011, 70.81, 72.73],
      [2012, 26.17, 60.56],
      [2013, 48.01, 62.93],
    ],
  ],
  [
    'plough648',
    ['东拱门与牧人图', 'East arch and pastoral scene'],
    mossot,
    commons + 19062535,
    [
      [2008, 16.7, 38],
      [2007, 68, 14],
    ],
  ],
  ['vesuvius648', ['朱庇特与维苏威', 'Jupiter and Vesuvius'], mossot, commons + 19062533, [[2007, 31, 56]]],
  [
    'jupiter648',
    ['海姆天顶画细部', 'Detail of Heim’s ceiling'],
    'MOSSOT · 2012 · Public domain · Wikimedia Commons',
    commons + 19062532,
    [[2007, 43, 26]],
  ],
  ['panel648', ['老普林尼之死', 'Death of Pliny the Elder'], spiros, commons + 37419345, [[2007, 55, 48]]],
  ['putto648', ['金色圆框里的小天使', 'Putto in a gilded roundel'], spiros, commons + 37419347, []],
]
