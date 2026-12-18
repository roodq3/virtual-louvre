import { findRoom, unit } from '../../core/palace.js'
import records from './oldKingdomArt.json' with { type: 'json' }
import highlights from '../../catalog/highlights.json' with { type: 'json' }

export const kingdomZone = findRoom('635', 1)
export const kingdomOrigin = [923.5 * unit, 212 * unit]
const [X, Z] = kingdomOrigin
const q = Math.PI / 2
// CD100846. Local origin on the door axis. Distances in metres.
// The location of the camera relative to the door is approximate.
export const kingdomCamera = [2.34, 11.97]
const [cx, cz] = kingdomCamera
const scribe = {
  ...highlights.find((w) => w.id === 117),
  artist: ['古埃及', 'Ancient Egypt'],
  title: ['盘腿而坐的书记员', 'The Seated Scribe'],
  date: ['公元前第三千纪', '3rd millennium BC'],
  medium: [
    '彩绘石灰岩、岩晶、埃及雪花石膏和铜',
    'Painted limestone, rock crystal, Egyptian alabaster and copper',
  ],
  description: [
    '书记员盘腿坐着，一手握住摊在膝上的纸莎草卷，另一手的手指虚合，仿佛随时可以落笔。他的眼睛由多种材料镶成，岩晶制成的虹膜嵌在浅色的埃及雪花石膏中，铜条勾出眼眶。',
    'The scribe sits cross-legged and holds a roll of papyrus open across his lap. The fingers of his other hand curl as if poised to write. Rock crystal set into pale Egyptian alabaster forms the irises, and copper outlines the eyes.',
  ],
  measuredCm: [{ height: 53.7, width: 44, depth: 35 }],
}
function position(number, u, d, y, angle, distance) {
  const x = X + u,
    z = Z + d,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    kingdom: true,
    zone: kingdomZone,
    number,
    u,
    d,
    x,
    z,
    y,
    nx,
    nz,
    angle,
    wall: 'case' + number,
    view: [x + nx * distance, z + nz * distance, angle, Math.atan2(y - 1.65, distance)],
  }
}
// The same rail fixes the four centres along the east side. The dimensions
// of the near and far pairs constrain both their spacing and order.
const sites = [
  [5, -0.77, 1.99, 1.043, 0, 1.16],
  [8, 1.73, 3.32, 0.486, -q, 1.3],
  [8, 1.73, 3.85, 0.486, -q, 1.21],
  [8, 1.73, 4.39, 0.486, -q, 1.08],
  [8, 1.73, 4.82, 0.486, -q, 1.23],
  [10, -1.13, 12.51, 1.02, q, 1.06],
  [14, -0.35, 22.89, 1.04, 0, 1.02],
]
export const kingdom = [...records.slice(0, 5), scribe, records[5]].map((r, i) => {
  const [n, x, z, base, angle, range] = sites[i]
  return {
    ...r,
    ...position(n, cx + x, cz - z, base + r.height / 2, angle, range),
    base,
    fw: r.width,
    fh: r.height,
  }
})
const filters = [
  ['outside', ['柜外陈列', 'Outside cases'], /Hors vitrine$/],
  ['study', ['研究陈列区', 'Study gallery'], /Galerie d'étude/],
  ['ge1', ['研究陈列区 · 1 号柜', 'Study gallery · Case 1'], /Vitrine ge 1$/],
  ['ge2', ['研究陈列区 · 2 号柜', 'Study gallery · Case 2'], /Vitrine ge 2$/],
  ['room', ['古王国时期 · 全厅图录', 'Old Kingdom · Room catalogue'], /^/],
  ...[1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n) => [
    n,
    [n + ' 号柜', 'Case ' + n],
    new RegExp('Vitrine ' + n + '$'),
  ]),
]
export const kingdomGroups = Object.fromEntries(
  filters.map(([key, title, pattern]) => [
    'vitrine635_' + key,
    { title, pattern, zone: kingdomZone.key, current: true },
  ]),
)
function entry(key, ...args) {
  const id = 'vitrine635_' + key
  return { ...position(...args), id, ref: id, title: kingdomGroups[id].title }
}
export const kingdomSets = [
  entry('study', 20, 0.308, 3.1, 1.49, -q, 1.33),
  entry('room', 21, 4.98, 2.18, 1.55, -q, 1.53),
  entry('room', 22, 3.97, -5.945, 1.079, 0, 1.665),
  entry('room', 23, 4.025, -8.78, 1.131, 0, 1.4),
]
// Rectangles [west,east,north,south]. No collision proxies for objects
// inside cabinets. The partition screens the study aisle from the windows.
export const kingdomBounds = [
  [0.31, 0.76, -5.14, 9.65],
  [0.3, 1.97, 9.53, 10.31],
  [3.53, 4.61, 6.72, 9.07],
  [0.814, 1.606, -0.933, -0.147],
  [1.666, 2.314, -11.244, -10.596],
  [4.96, 5.4, -13.04, 13.03],
  [-5.36, -5.14, -13.04, 13.03],
  [3.47, 4.46, -6.77, -5.12],
  [3.62, 4.43, -9.57, -7.99],
  [-0.875, -0.705, -5.136, -4.92],
]
function crosses(u, d, w, [west, east, north, south]) {
  let low = 0,
    high = 1
  for (const [start, end, a, b] of [
    [u, w.u, west, east],
    [d, w.d, north, south],
  ]) {
    if (Math.abs(end - start) < 1e-7) {
      if (start < a || start > b) return false
      continue
    }
    const r = (a - start) / (end - start),
      s = (b - start) / (end - start)
    low = Math.max(low, Math.min(r, s))
    high = Math.min(high, Math.max(r, s))
  }
  return high > low
}
export function kingdomSight(p, w) {
  if (p.zone && p.zone !== kingdomZone) return false
  const u = p.x - X,
    d = p.z - Z
  const own = { 5: 1, 8: 2, 10: 3, 14: 4, 20: 0, 21: 5, 22: 7, 23: 8 }[w.number]
  if ((u - w.u) * w.nx + (d - w.d) * w.nz < 0.08) return false
  return !kingdomBounds.some((box, i) => i !== own && crosses(u, d, w, box))
}
const pins = [
  [310.5, 747],
  [2028, 918.5],
  [1874, 941],
  [1754.5, 950],
  [1683.5, 882],
  [860, 772],
  [1000, 765.5],
]
export const kingdomPhotos = [
  [
    'oldKingdomCD100846',
    ['古王国时期 · 从公主供品碑望向书记员', 'Old Kingdom · From the stele of Nefertiabet towards the Scribe'],
    kingdomZone.credit,
    'https://collections.louvre.fr/media/room_image/CD100846.jpg',
    pins.map(([x, y], i) => [kingdom[i].id, x / 22, y / 14.61]),
  ],
]
