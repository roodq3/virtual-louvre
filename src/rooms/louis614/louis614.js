import { findRoom, unit } from '../../core/palace.js'
import art from './louis614Art.json' with { type: 'json' }
export const louis614Zone = findRoom('614', 1),
  louis614Origin = [797.6 * unit, 143.3 * unit],
  floor614 = 0.019
const [X, Z] = louis614Origin
export const louis614 = art.map((w) => ({
  ...w,
  louis614: true,
  zone: louis614Zone,
  wall: 'north',
  angle: 0,
  x: X,
  y: 1.845 + floor614,
  z: Z + 0.084,
  nx: 0,
  nz: 1,
  view: [X, Z + 2.57, 0, Math.atan2(1.845 + floor614 - 1.65, 2.57 - 0.084)],
}))
// Section through the two inclined showcases. Stair-step the collision
// envelope in plan so it follows the glass instead of closing the aisle.
export const side614 = 0.973,
  front614 = 3.025,
  end614 = 4.09,
  back614 = 2.25
export const louis614Cuts = [[0, 0.39, 0.96, 0.39]]
for (const s of [-1, 1]) {
  const step = (end614 - front614) / 12
  for (let i = 0; i <= 12; i++) {
    const inside = side614 + ((back614 - side614) * i) / 12
    const z = front614 + i * step
    louis614Cuts.push([
      (s * (inside + back614)) / 2,
      i ? z - step / 2 : z / 2,
      (back614 - inside) / 2,
      i ? step / 2 : z / 2,
    ])
  }
}
export function louis614Sight(p) {
  return (
    (!p.zone || p.zone === louis614Zone) &&
    p.z > Z + 0.78 &&
    Math.abs(p.x - X) * Math.min(1, (front614 - 0.084) / (p.z - Z - 0.084)) < side614
  )
}
export const louis614Photos = [
  [
    'dauphin614',
    ['王太子肖像与展柜 · 2019', 'The Dauphin and the showcases · 2019'],
    'Tangopaso · Wikimedia Commons · Public domain',
    'https://commons.wikimedia.org/?curid=77243226',
    [[2350, 42.71, 40.42]],
  ],
  [
    louis614Zone.id,
    ['长廊展柜 · 2014', 'Showcases in the gallery · 2014'],
    louis614Zone.credit,
    louis614Zone.img,
    [],
  ],
]
