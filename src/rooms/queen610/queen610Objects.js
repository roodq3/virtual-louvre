import { contact, relief } from '../../shared/cabinetRelief.js'
import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { curve, bead } from '../rocaille/rocaille.js'
import { block } from '../ramesside/ramessideScene.js'
import { mapped } from '../dange/dangeScene.js'
import { floor610, axis, rear, plinth, sideWall } from './queen610.js'
import { finish610 } from './queen610Finish.js'
import outlines from './queen610Contours.json' with { type: 'json' }

const q = Math.PI * 0.5,
  sign = [-1, 1]
function legs(g, m, a, b, height, pale) {
  for (const i of sign)
    for (const j of sign) {
      const path = [
        [a * 0.89 * i, 0.015, b * 0.9 * j],
        [a * 0.807 * i, height * 0.44, b * 0.82 * j],
        [a * i, height * 0.87, b * j],
        [a * 0.96 * i, height, b * 0.96 * j],
      ]
      curve(g, pale ? m.bronze : m.black, path, pale ? 0.013 : 0.03)
      curve(
        g,
        m.gold,
        path.map(([x, y, z]) => [x + i * 0.004, y, z + j * (pale ? 0.011 : 0.027)]),
        pale ? 0.004 : 0.006,
      )
      bead(g, m.gold, ...path[0], pale ? 0.012 : 0.033, 0.018, pale ? 0.012 : 0.029)
      contact(g, 0.073, 0.041, path[0][0], path[0][2])
    }
}
function chest(g, m, w, paint) {
  const h = w.height,
    a = w.width / 2,
    b = w.depth / 2,
    main = w.id === 2244
  const low = 0.319,
    high = h - 0.039,
    half = a - 0.035
  legs(g, m, half - 0.024, b - 0.059, low + 0.135, false)
  block(g, m.black, 0, (high + low) / 2, 0, 2 * half - 0.05, high - low, 2 * b - 0.068)
  block(g, m.wood, 0, h - 0.023, 0, 2 * a, 0.044, b * 2)
  const marble = mapped(
    g,
    paint,
    0,
    h + 0.0008,
    0,
    a * 2,
    b * 2,
    main ? [119, 52, 429, 64, 341, 76, 51, 66] : [123, 52, 418, 64, 370, 80, 46, 67],
    480,
    360,
  )
  marble.rotation.x = -q
  // UVs rectify the trapezoidal front and the visible right end of each plate.
  const face = mapped(
    g,
    paint,
    0,
    (high + low) / 2,
    b - 0.029,
    2 * half,
    high - low,
    main ? [57, 71, 332, 82, 328, 223, 65, 190] : [57, 75, 361, 86, 347, 225, 66, 204],
    480,
    360,
  )
  const pos = face.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / half,
      v = pos.getY(i) / (high - low) + 0.5
    const apron = Math.pow(1 - u * u, 4)
    pos.setY(i, pos.getY(i) - 0.147 * (1 - v) * apron)
    pos.setZ(i, 0.028 * (1 - u * u) - 0.018 * v * v + 0.013 * Math.cos(u * 9))
    pos.setX(i, pos.getX(i) * (1 + 0.028 * Math.sin(v * Math.PI)))
  }
  for (const i of sign) {
    const side = mapped(
      g,
      paint,
      i * (half - 0.002),
      (high + low) / 2,
      0,
      2 * b - 0.038,
      high - low,
      main ? [348, 84, 426, 71, 413, 188, 347, 220] : [371, 84, 416, 69, 405, 198, 366, 222],
      480,
      360,
    )
    side.rotation.y = q * i
    const foliate = []
    for (let k = 0; k <= 12; k++) {
      const u = k / 12
      foliate.push([i * u * half, low - 0.147 * (1 - u * u) ** 4, b - 0.012 + 0.025 * (1 - u * u)])
    }
    curve(g, m.gold, foliate, 0.008)
    curve(
      g,
      m.gold,
      [
        [i * (half - 0.025), low, b - 0.04],
        [i * half, h * 0.66, b - 0.012],
        [i * (half - 0.024), high - 0.015, b - 0.028],
      ],
      0.012,
    )
    if (main) {
      add(g, new T.TorusGeometry(0.051, 0.006, 6, 24), m.gold, i * 0.28, 0.541, b + 0.009).scale.y = 0.72
      for (const u of [-1, 0, 1]) bead(g, m.gold, i * 0.28 + 0.041 * u, 0.569, b + 0.011, 0.009, 0.013, 0.009)
    }
  }
  block(g, m.gold, 0, high - 0.007, b - 0.024, a * 2 - 0.046, 0.009, 0.017)
  bead(g, m.gold, 0, high - 0.078, b + 0.005, 0.015, 0.02, 0.013)
  contact(g, a * 0.99, b * 1.21)
}
function table(g, m, w, paint) {
  const h = w.height,
    a = w.width * 0.5,
    b = w.depth * 0.5,
    blue = w.id === 2256
  legs(g, m, a - 0.022, b - 0.022, h - 0.035, true)
  block(g, m.bronze, 0, h - 0.039, 0, 2 * a - 0.02, 0.066, 2 * b - 0.015)
  block(g, m.gold, 0, h - 0.013, 0, 2 * a, 0.023, 2 * b)
  block(g, m.gold, 0, 0.235, 0, a * 1.55, 0.018, b * 1.55)
  const top = blue ? [83, 55, 166, 60, 145, 75, 59, 67] : [95, 50, 165, 56, 132, 66, 58, 58]
  for (const [y, k] of [
    [h, 1],
    [0.245, 0.75],
  ]) {
    const t = mapped(g, paint, 0, y + 0.001, 0, (2 * a - 0.015) * k, (2 * b - 0.015) * k, top, 225, 300)
    t.rotation.x = -q
  }
  for (const i of sign)
    for (const j of sign) bead(g, m.gold, (a - 0.013) * i, h - 0.064, (b - 0.014) * j, 0.018, 0.043, 0.016)
  for (const x of [-0.102, 0, 0.102]) bead(g, m.gold, x, h - 0.04, b - 0.006, 0.012, 0.012, 0.01)
  contact(g, a * 0.87, b * 0.81)
}
// The cane chair is seen almost in profile from the entrance. The
// returns on the seat and the freestanding, bowed feet must stay open.
function chair(g, m, w, paint) {
  const back = new T.Shape()
  back.moveTo(-0.147, 0.52)
  back.bezierCurveTo(-0.204, 0.52, -0.156, 0.72, -0.17, 0.79)
  back.bezierCurveTo(-0.168, 0.893, -0.098, 0.876, -0.059, 0.927)
  back.quadraticCurveTo(0, 0.965, 0.059, 0.927)
  back.bezierCurveTo(0.098, 0.876, 0.168, 0.893, 0.17, 0.79)
  back.bezierCurveTo(0.156, 0.72, 0.204, 0.52, 0.147, 0.52)
  back.quadraticCurveTo(0, 0.536, -0.147, 0.52)
  const frame = new T.ExtrudeGeometry(back, { depth: 0.028, bevelEnabled: false })
  frame.setIndex(Array.from({ length: frame.attributes.position.count }, (_, i) => i))
  add(g, frame, m.ivory, 0, 0, -0.025)
  const cap = new T.ShapeGeometry(back),
    { position, uv } = cap.attributes
  for (let i = 0; i < uv.count; i++) {
    const x = position.getX(i),
      y = position.getY(i)
    uv.setXY(i, (170 + 260 * x + (y - 0.52) * 12) / 300, 1 - (182 - (y - 0.52) * 328) / 382)
  }
  add(g, cap, paint, 0, 0, 0.004)
  for (const i of sign) {
    curve(
      g,
      m.ivory,
      [
        [i * 0.163, 0.437, 0.026],
        [i * 0.146, 0.492, 0.017],
        [i * 0.15, 0.545, 0.001],
      ],
      0.018,
    )
    for (const j of sign) {
      const path = [
        [i * 0.196, 0.013, 0.208 + j * 0.198],
        [i * 0.169, 0.117, 0.208 + j * 0.161],
        [i * 0.195, 0.354, 0.208 + j * 0.196],
        [i * 0.165, 0.421, 0.208 + j * 0.173],
      ]
      curve(g, m.ivory, path, 0.018)
      curve(
        g,
        m.steel,
        path.map(([x, y, z]) => [x + i * 0.011, y, z + j * 0.013]),
        0.003,
      )
      bead(g, m.bronze, ...path[0], 0.017, 0.012, 0.017)
      contact(g, 0.053, 0.052, path[0][0], path[0][2])
    }
    curve(
      g,
      m.ivory,
      [
        [-0.201, 0.392, 0.204 + i * 0.199],
        [-0.098, 0.373, 0.204 + i * 0.199],
        [0, 0.365, 0.204 + i * 0.199],
        [0.101, 0.373, 0.204 + i * 0.199],
        [0.201, 0.392, 0.204 + i * 0.199],
      ],
      0.021,
    )
  }
  block(g, m.ivory, 0, 0.409, 0.208, 0.431, 0.039, 0.416)
  const cane = mapped(
    g,
    paint,
    0,
    0.429,
    0.208,
    0.413,
    0.401,
    [119, 203, 212, 207, 160, 222, 60, 215],
    300,
    382,
  )
  cane.rotation.x = -q
  contact(g, 0.197, 0.199, 0, 0.204)
}

function porcelain(g, m, w, paint) {
  const metal = [2250, 2251, 2261, 2262, 2263].includes(w.id)
  const d = w.depth ?? 0.165,
    depth = d * (w.id === 2258 ? 0.69 : metal ? 0.15 : 0.22)
  const cap = relief(g, w, paint, outlines[w.id], depth)
  const offset = w.wall === 'right' ? sideWall - (axis - w.s) : rear - w.t
  if (metal || [2252, 2253, 2254, 2255, 2264, 2265].includes(w.id)) {
    const shadow = mat({
      color: 0x130914,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    })
    add(g, cap.clone(), shadow, 0.036, -0.095, -offset + (w.wall === 'right' ? 0.03 : 0.002))
    if (metal) block(g, m.bronze, 0, w.height * 0.52, -offset * 0.51, 0.025, 0.06, offset * 0.95)
  } else {
    contact(g, w.width * 0.55, d * 0.49, 0, 0, [2245, 2246, 2247].includes(w.id) ? 0.002 : 0)
  }
  if ([2245, 2261].includes(w.id)) {
    add(
      g,
      new T.TorusGeometry(w.id === 2245 ? 0.103 : 0.122, 0.005, 7, 40),
      m.gold,
      0,
      w.height * (w.id === 2245 ? 0.62 : 0.54),
      depth * 0.5 + 0.003,
    )
  }
}
export function queen610Object(scene, w, texture) {
  const g = new T.Group(),
    m = finish610(texture, true)
  const paint = mat({ map: texture('/art/' + w.id + '.jpg', 1440) })
  if (w.id === 2244 || w.id === 2260) chest(g, m, w, paint)
  else if (w.id === 2256 || w.id === 2257) table(g, m, w, paint)
  else if (w.id === 2259) chair(g, m, w, paint)
  else porcelain(g, m, w, paint)
  batch(g, Object.values(m))
  g.rotation.y = w.angle
  g.position.set(w.x, w.foot + floor610, w.z)
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
