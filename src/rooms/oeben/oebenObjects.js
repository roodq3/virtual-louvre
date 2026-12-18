import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block } from '../ramesside/ramessideScene.js'
import { curve, bead } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { contact, relief } from '../../shared/cabinetRelief.js'
import { oebenFinish } from './oebenScene.js'
import { floor611, rear } from './oeben.js'
import contours from './oebenContours.json' with { type: 'json' }

const pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1]
function mounts(g, m, a, b, h, thickness = 0.017) {
  for (const s of sides)
    for (const i of sides) {
      const path = [
        [s * a * 0.89, 0.014, i * b * 0.91],
        [s * a * 0.83, 0.4 * h, i * b * 0.86],
        [s * a, 0.83 * h, i * b],
        [s * a * 0.96, h, i * b * 0.96],
      ]
      curve(g, m.wood, path, thickness)
      curve(
        g,
        m.gold,
        path.map(([x, y, z]) => [x + 0.002 * s, y, z + i * thickness * 0.93]),
        0.0033,
      )
      bead(g, m.gold, ...path[0], thickness, 0.014, thickness)
      bead(g, m.gold, s * a, h - 0.047, i * b, thickness * 1.14, 0.052, thickness * 1.18)
      contact(g, 0.069, 0.047, path[0][0], path[0][2])
    }
}
function consoleTable(g, m, w, paint, uv) {
  const h = w.height,
    a = w.width / 2,
    b = w.depth / 2
  // Separate the stone and the pierced carving. Each side has its own
  // curved rear leg and a stretcher that turns towards the central swan.
  block(g, m.bronze, 0, h - 0.039, 0, a * 1.9, 0.051, b * 1.89)
  block(g, m.stone, 0, h - 0.017, 0, 2 * a, 0.033, 2 * b)
  uv(0, h + 0.0007, 0, 2 * a, 2 * b, [27, 20, 274, 20, 256, 31, 48, 31]).rotation.x = -q
  const carved = group(g, 0, 0, b - 0.069)
  relief(carved, { width: 1.49, height: h - 0.023 }, paint, contours[w.id], 0.089, m.bronze)
  for (const s of sides) {
    const rail = group(g, 0, 0, 0)
    curve(
      rail,
      m.gold,
      [
        [0, 0.168, -0.016],
        [s * 0.31, 0.184, -0.15],
        [s * 0.474, 0.145, -0.186],
        [s * 0.532, 0.15, 0.111],
      ],
      0.032,
    )
    for (const i of sides) {
      const z = i * 0.218
      const path = [
        [s * 0.451, 0.035, z],
        [s * 0.396, 0.303, z],
        [s * 0.584, 0.612, z],
        [s * 0.66, 0.807, z],
        [s * 0.612, 0.917, z],
      ]
      if (i < 0) curve(rail, m.bronze, path, 0.062)
      curve(
        rail,
        m.gold,
        path.map(([x, y, z]) => [x + s * 0.027, y, z + 0.032]),
        0.013,
      )
      bead(rail, m.gold, s * 0.454, 0.035, z, 0.055, 0.034, 0.067)
      contact(g, 0.112, 0.087, s * 0.45, z)
    }
    curve(
      rail,
      m.gold,
      [
        [s * 0.605, 0.825, -0.241],
        [s * 0.641, 0.807, -0.051],
        [s * 0.61, 0.85, 0.261],
      ],
      0.057,
    )
    for (let j = -3; j <= 3; j++)
      bead(rail, m.gold, s * 0.679, 0.839, 0.068 * j, 0.027, 0.057 - 0.004 * Math.abs(j), 0.047)
  }
  contact(g, a, 1.04 * b)
}
function desk(g, m, w, paint, uv) {
  const slim = w.id === 2283,
    stand = w.id === 2287,
    bureau = w.id === 2290,
    h = w.height,
    a = w.width / 2,
    b = w.depth / 2,
    apron = slim ? 0.225 : bureau ? 0.284 : 0.123
  mounts(g, m, a - 0.026, b - 0.025, h - 0.064, slim ? 0.012 : 0.017)
  block(g, m.wood, 0, h - apron / 2 - 0.029, 0, 2 * a - 0.057, apron, 2 * b - 0.055)
  block(g, m.gold, 0, h - 0.023, 0, 2 * a, 0.023, b * 2)
  block(g, m.wood, 0, h - 0.007, 0, 2 * a, 0.013, b * 2)
  const top = slim
    ? [127, 73, 214, 80, 168, 89, 90, 80]
    : stand
      ? [72, 51, 191, 48, 189, 56, 75, 64]
      : bureau
        ? [164, 53, 222, 54, 135, 62, 74, 56]
        : [81, 24, 228, 24, 234, 45, 66, 45]
  const front = slim
    ? [89, 95, 160, 101, 160, 180, 93, 178]
    : bureau
      ? [136, 70, 226, 66, 225, 120, 135, 130]
      : stand
        ? [96, 88, 229, 79, 227, 97, 100, 106]
        : [72, 52, 230, 53, 227, 77, 72, 78]
  uv(0, h + 0.0006, 0, 2 * a, 2 * b, top).rotation.x = -q
  const f = uv(0, h - apron / 2 - 0.029, b - 0.025, 2 * a - 0.048, apron, front)
  const p = f.geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / a,
      v = p.getY(i) / apron + 0.5
    p.setZ(i, 0.012 + 0.009 * Math.cos(5 * u))
    p.setY(i, p.getY(i) - 0.021 * (1 - v) * (1 - Math.cos(6 * u)))
  }
  for (const s of sides) {
    uv(
      s * (a - 0.027),
      h - apron / 2 - 0.029,
      0,
      2 * b - 0.054,
      apron,
      bureau ? [70, 64, 116, 73, 115, 124, 70, 115] : front,
    ).rotation.y = s * q
    curve(
      g,
      m.gold,
      [
        [s * (a - 0.023), h - apron - 0.03, b - 0.021],
        [s * (a - 0.047), h - apron * 0.47, b - 0.009],
        [s * (a - 0.034), h - 0.028, b - 0.022],
      ],
      0.006,
    )
  }
  if (stand) {
    // Inclined lacquer reading stand with one exposed compartment.
    const r = group(g, 0, h + 0.096, b - 0.058)
    r.rotation.x = -0.77
    block(r, m.gold, 0, 0, 0, 0.31, 0.268, 0.014)
    block(r, m.black, 0, 0, 0.009, 0.294, 0.251, 0.011)
    r.add(uv(0, 0, 0.016, 0.286, 0.241, [128, 23, 193, 23, 198, 77, 137, 83]))
    block(r, m.gold, 0, -0.12, 0.018, 0.31, 0.008, 0.029)
    block(g, m.wood, -a + 0.026, h - 0.033, 0.031, 0.097, 0.027, 0.321)
  } else if (bureau) {
    const tray = group(g, 0, h - 0.067, b + 0.064)
    block(tray, m.bronze, 0, 0, 0, w.width - 0.048, 0.019, 0.177)
    const surface = mat({ map: paint.userData.bureau })
    mapped(
      tray,
      surface,
      0,
      0.011,
      0,
      w.width - 0.054,
      0.173,
      [41, 162, 245, 153, 300, 204, 64, 214],
      330,
      440,
    ).rotation.x = -q
  } else if (slim) {
    block(g, m.wood, 0, h - 0.134, b + 0.017, 2 * a - 0.062, 0.079, 0.112)
    uv(0, h - 0.134, b + 0.074, 2 * a - 0.062, 0.079, [77, 129, 143, 136, 144, 163, 77, 156])
    bead(g, m.gold, 0, h - 0.134, b + 0.078, 0.011, 0.016, 0.008)
  } else bead(g, m.gold, 0, h - 0.066, b - 0.003, 0.009, 0.016, 0.004)
  contact(g, a * 0.96, b * 1.02)
}
function cabinet(g, m, w, paint, uv, texture) {
  const high = w.id === 2292,
    h = w.height,
    a = w.width / 2,
    b = w.depth / 2
  const low = high ? 0.149 : 0.223
  mounts(g, m, a - 0.04, b - 0.037, low + 0.065, 0.025)
  block(g, m.wood, 0, (h + low) / 2, 0, 2 * a - 0.044, h - low, 2 * b - 0.051)
  const face = high ? [77, 66, 226, 66, 224, 310, 77, 313] : [62, 107, 184, 112, 179, 270, 63, 255]
  uv(0, (low + h) / 2, b - 0.022, 2 * a - 0.04, h - low - 0.04, face)
  for (const i of sides) {
    uv(
      i * (a - 0.019),
      (low + h) / 2,
      0,
      2 * b - 0.05,
      h - low - 0.035,
      high ? [90, 69, 141, 69, 141, 298, 90, 298] : [202, 111, 241, 100, 238, 232, 201, 254],
    ).rotation.y = i * q
    curve(
      g,
      m.gold,
      [
        [i * (a - 0.023), low, b - 0.02],
        [i * (a - 0.017), h * 0.68, b - 0.018],
        [i * (a - 0.029), h - 0.022, b - 0.014],
      ],
      0.008,
    )
  }
  block(g, m.gold, 0, h - 0.026, 0, 2 * a, 0.021, b * 2)
  block(g, high ? m.stone : m.wood, 0, h - 0.008, 0, 2 * a, 0.016, b * 2)
  if (high) {
    // The upper compartment is open in the dated room view.
    block(g, m.black, 0, 0.991, b - 0.012, 2 * a - 0.123, 0.407, 0.031)
    for (const s of sides)
      for (let i = 0; i < 3; i++) {
        const y = 0.846 + 0.129 * i
        uv(s * 0.131, y, 0.005 + b, 0.254, 0.121, [95, 171, 210, 171, 210, 190, 95, 190])
        bead(g, m.gold, s * 0.131, y, 0.013 + b, 0.009)
      }
  } else {
    // OA 10001, 91.9 cm closed and 143 cm with the tier raised.
    const rise = 1.43 - h
    block(g, m.bronze, 0, h + rise * 0.5, -0.135, 0.578, rise, 0.211)
    const trim = m.gold.clone()
    const opened = mat({ map: texture('/rooms/burgundy611.jpg', 960) })
    mapped(
      g,
      opened,
      0,
      h + rise * 0.5,
      -0.025,
      0.583,
      rise,
      [132, 25, 246, 25, 242, 187, 136, 165],
      330,
      506,
    )
    for (const i of sides) {
      block(g, trim, 0.286 * i, h + rise * 0.5, -0.023, 0.012, rise, 0.012)
      block(g, trim, 0, h + rise * 0.5 + (rise / 2 - 0.005) * i, -0.023, 0.588, 0.012, 0.017)
    }
    for (const x of [-0.2, 0.2])
      for (let j = 0; j < 5; j++) {
        const y = h - 0.105 - j * 0.126
        add(g, new T.TorusGeometry(0.031, 0.003, 6, 18), m.gold, x, y, b - 0.01)
        bead(g, m.gold, x, y + 0.027, b - 0.01, 0.012)
      }
  }
  contact(g, a, b * 1.07)
}
function ornament(g, m, w, paint) {
  const mounted = w.id >= 2276 && w.id <= 2282
  const firedog = w.id === 2288 || w.id === 2289
  const metal = firedog || w.id === 2296 || (w.id >= 2274 && w.id <= 2282 && w.id !== 2279 && w.id !== 2280)
  const depth = (w.depth || 0.158) * (firedog ? 0.16 : metal ? 0.24 : 0.38)
  const cap = relief(g, w, paint, contours[w.id], depth, metal ? m.bronze : null)
  if (mounted) {
    const d = rear - w.t
    const shadow = mat({ color: 0x26060b, transparent: true, opacity: 0.55, depthWrite: false })
    add(g, cap.clone(), shadow, 0.032, -0.078, -d + 0.002)
    const glow = mat({ color: 0x26060b, transparent: true, opacity: 0.18, depthWrite: false })
    add(g, cap.clone(), glow, 0.046, -0.087, -d + 0.003).scale.set(1.06, 1.02, 1)
    if (w.id === 2277 || w.id === 2278) {
      block(g, m.gold, 0, w.height - 0.012, 0, 0.32, 0.022, 0.19)
    } else if (w.id !== 2279 && w.id !== 2280) {
      block(g, m.bronze, 0, w.height * 0.46, -d * 0.5, 0.028, 0.04, d * 0.94)
    }
    if (w.id === 2276) add(g, new T.TorusGeometry(0.119, 0.0045, 6, 40), m.gold, 0, 0.534, depth / 2 + 0.002)
  } else {
    contact(g, w.width * 0.49, depth * 0.64)
  }
}
export function oebenObject(scene, w, texture) {
  const g = new T.Group(),
    m = oebenFinish(texture, true)
  const paint = mat({ map: texture('/art/' + w.id + '.jpg', 1500) })
  const uv = (x, y, z, width, height, points) =>
    mapped(g, paint, x, y, z, width, height, points, 300, Math.round((300 * w.pixels[1]) / w.pixels[0]))
  if (w.id === 2272) consoleTable(g, m, w, paint, uv)
  else if ([2283, 2285, 2287, 2290].includes(w.id)) {
    if (w.id === 2290) paint.userData.bureau = texture('/rooms/bureau611.jpg', 960)
    desk(g, m, w, paint, uv)
  } else if (w.id === 2292 || w.id === 2295) cabinet(g, m, w, paint, uv, texture)
  else if (w.id === 2297) {
    // A suspended wool panel, with a slight vertical ripple in the weave.
    const cloth = uv(0, w.height * 0.5, 0, w.width, w.height, [18, 15, 283, 13, 280, 453, 14, 450])
    const p = cloth.geometry.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.007 * Math.sin(p.getX(i) * 19) * (0.92 - 0.31 * p.getY(i)))
    block(g, m.bronze, 0, w.height + 0.014, 0, w.width + 0.051, 0.014, 0.017)
  } else ornament(g, m, w, paint)
  batch(g, Object.values(m))
  g.rotation.y = w.angle
  g.position.set(w.x, w.foot + floor611, w.z)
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
