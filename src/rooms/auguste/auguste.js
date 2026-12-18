import { findRoom, unit } from '../../core/palace.js'
import records from './augusteArt.json' with { type: 'json' }
export const augusteZone = findRoom('624', 1)
export const augusteOrigin = [874.3 * unit, 145.5 * unit]
const [X, Z] = augusteOrigin
const at = (u, y, v, a, b) => ({
  zone: augusteZone,
  auguste: true,
  x: X + u,
  y,
  z: Z + v,
  nx: 0,
  nz: -1,
  view: [X + a, Z + b, Math.atan2(a - u, b - v), Math.atan2(y - 1.65, Math.hypot(a - u, b - v))],
})
export const auguste = records.map((w) => ({
  ...w,
  ...at(-0.078, 2.385, 7.09, -0.078, 3.68),
  angle: Math.PI,
  wall: 'south',
  width: w.length,
  fw: w.length,
  fh: w.height,
  foot: 0.96,
}))
export function augusteSight(p) {
  return (!p.zone || p.zone === augusteZone) && p.z < Z + 4.9 && Math.abs(p.x - X) < 3.17
}
export const augustePhotos = [
  [
    augusteZone.id,
    ['乔治三世的餐桌与戈雅挂毯', 'The royal table and the Goya tapestry'],
    augusteZone.credit,
    augusteZone.img,
    [[2565, 63.1, 29.8]],
  ],
  ...[
    [145051359, '公羊首油醋瓶架', 'Oil and vinegar stand with rams’ heads'],
    [145051368, '油醋瓶与银托架', 'Cruets and their silver stand'],
    [135038197, '桌上加热器', 'Table warmer'],
    [135038135, '加热器上的王室花押', 'Royal monogram on the warmer'],
  ].map(([id, zh, en]) => [
    'auguste' + id,
    [zh, en],
    id > 140000000 ? 'Shonagon · Wikimedia Commons · CC0' : 'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=' + id,
    [],
  ]),
]
// The photograph distinguishes service types but does not establish the
// ordinal of each piece in a set. Group targets must not acquire ARKs.
const suite = (zh, en, ids) => ({
  zone: augusteZone.key,
  pattern: /Salle 624\b/,
  title: [zh, en],
  members: new Set(ids.split(' ').map((id) => 'cl010' + id)),
})
export const augusteGroups = {
  plates624: suite('乔治三世餐具 · 银盘', 'George III service · Plates', '114274'),
  lights624: suite('四枝银烛台', 'Four-light silver candelabra', '113051 115689'),
  pots624: suite('带盖银汤器与托盘', 'Silver tureens and stands', '100989 113050 115968 116330 116331'),
  covers624: suite('五瓣银餐罩', 'Lobed silver dish covers', '100991 100992 110036 115688'),
  large624: suite('大型银餐罩', 'Large silver dish covers', '110037 114266'),
  cruets624: suite('公羊首油醋瓶架', 'Oil and vinegar stands', '113047 113048'),
  linen624: suite('亚麻桌布', 'Linen damask', '117879'),
}
export const tableHeight = 0.83
// Transverse and longitudinal offsets in cm from the first complete plate.
// The camera points towards the east end in this orientation of the bay.
export const serviceSites = [
  ...[
    [0, 0],
    [-0.1, 46.9],
    [-0.8, 94.2],
    [-0.5, 142.9],
    [-1.9, 186.7],
    [-2.4, 229.2],
    [-1.9, 276.5],
  ].map(([a, b]) => ['plates624', a, b, 0.007]),
  ['lights624', 109, -54.9, 0.268],
  ['lights624', 109.4, 214.6, 0.268],
  ['pots624', 80.8, -20.8, 0.195],
  ['pots624', 82.6, 82, 0.207],
  ['pots624', 78.2, 179, 0.198],
  ['pots624', 67.3, 295.4, 0.182],
  ['covers624', 46.2, 34.8, 0.083],
  ['covers624', 49, 122.6, 0.083],
  ['cruets624', 32, 196.4, 0.046],
  ['large624', 83, -93.3, 0.1],
  // Foreground pair, foot cut by lower image boundary. See 624-extensions.csv.
  ['cruets624', 31.75, -70.92, 0.046],
  ['pots624', 86.78, -164.34, 0.18],
  ['linen624', -20, 81, -0.13],
].map(([ref, d, t, h], i) => {
  const u = t / 100 - 0.655,
    v = d / 100 + 5.08
  const a = Math.min(
    2.13,
    Math.max(-2.12, u + (i === 8 ? -0.28 : i === 11 ? -0.2 : i === 12 ? 0.23 : i === 16 ? -0.24 : 0)),
  )
  return { ...at(u, tableHeight + h, v, a, 4.17), id: ref, ref, title: augusteGroups[ref].title }
})
