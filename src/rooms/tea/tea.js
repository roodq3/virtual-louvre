import { findRoom, unit } from '../../core/palace.js'
import tea from './teaArt.json' with { type: 'json' }
// The glass lies on the west reveal in 1_84, before the transverse aisle.
// Coordinates in research/620-1A.csv refer to the full 2816×2112 plate.
const zone = findRoom(620, 1)
export const teaOrigin = [839 * unit - 1.664, 164.9 * unit - 2.32]
const [X, Z] = teaOrigin
function mark([u, v]) {
  const s = (u - 1856) / 508
  const h = 0.47 + (1836 - v - s * 56) / (563 - 27 * s)
  return { s, h }
}
export const teaWorks = tea.map((w) => {
  const tray = w.order === 22 || w.order === 23
  const stack = (w.order >= 18 && w.order <= 20) || w.order === 29
  const pair = w.pins.length === 2 && !stack
  const dish = pair ? mark(w.pins[0]) : null
  const main = mark(w.pins.at(-1))
  const height = tray ? w.depth : w.height
  const y = main.h - (stack ? 0.018 : 0)
  const dx = tray ? 0.072 : 0.155
  const x = X + dx,
    z = Z - main.s
  const d = tray ? 1.02 : 0.89
  return {
    ...w,
    riahiTea: true,
    zone,
    wall: 'west',
    x,
    y,
    z,
    foot: y - height / 2,
    s: main.s,
    dx,
    dish,
    stack,
    tray,
    angle: Math.PI / 2,
    nx: 1,
    nz: 0,
    fw: w.bodyWidth ?? w.width,
    fh: height,
    view: [x + d, z, Math.PI / 2, Math.atan2(y - 1.65, d)],
  }
})
export function teaSight(p) {
  return (!p.zone || p.zone === zone) && p.x > X + 0.25 && p.x < X + 3.08 && p.z > Z - 1.2 && p.z < Z + 1.34
}
function pins(which, W, H) {
  return teaWorks.map((w) => {
    const points = w[which],
      [x, y] = points.at(-1)
    return [w.id, +((x / W) * 100).toFixed(2), +((y / H) * 100).toFixed(2)]
  })
}
export const teaPins = pins('older', 950, 500)
export const teaPhoto = [
  'tea159447503',
  ['西侧 1A 茶具柜 · 2025', 'Tea service, west case 1A · 2025'],
  'Tangopaso · Wikimedia Commons · Public domain',
  'https://commons.wikimedia.org/?curid=159447503',
  pins('pins', 2816, 2112),
]
