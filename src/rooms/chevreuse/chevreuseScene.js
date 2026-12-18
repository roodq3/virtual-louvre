import { relief } from '../../shared/cabinetRelief.js'
import * as T from 'three'
import { group, add, batch, mat } from '../../core/scene.js'
import { frame, panel, block } from '../ramesside/ramessideScene.js'
import { bead, curve, turn, rosette, crop, candle } from '../rocaille/rocaille.js'
import { chamberFinish } from './chevreuseFinish.js'
import { chevreuseOrigin, chevreuseCuts } from './chevreuse.js'

const q = Math.PI / 2,
  [X, Z] = chevreuseOrigin
const signs = [-1, 1]
function merged(g, m) {
  batch(g, [...new Set(Object.values(m).filter((a) => a?.isMaterial))])
}
function post(b, m, x, z = 0) {
  const g = group(b, x, 0, z)
  block(g, m.ivory, 0, 2.33, 0.04, 0.46, 4.66, 0.126)
  for (const s of signs) {
    block(g, m.gilt, s * 0.208, 2.74, 0.108, 0.021, 3.42, 0.028)
    bead(g, m.gilt, s * 0.176, 4.44, 0.13, 0.081, 0.082, 0.044)
    bead(g, m.bronze, s * 0.176, 4.44, 0.168, 0.043, 0.043, 0.019)
  }
  for (let i = -4; i <= 4; i++) {
    block(g, m.shade, i * 0.043, 2.73, 0.106, 0.028, 3.29, 0.018)
    block(g, m.gilt, i * 0.043 - 0.007, 2.73, 0.117, 0.012, 3.29, 0.01)
  }
  for (const [y, w, h] of [
    [0.098, 0.61, 0.16],
    [0.526, 0.568, 0.73],
    [0.94, 0.61, 0.08],
    [1.005, 0.53, 0.055],
    [4.403, 0.48, 0.08],
    [4.56, 0.54, 0.185],
    [4.684, 0.63, 0.065],
  ]) {
    block(g, m.ivory, 0, y, 0.084, w, h, 0.185)
    block(g, m.gilt, 0, y - h / 2, 0.174, w, 0.022, 0.03)
  }
  frame(g, m.gilt, 0, 0.54, 0.18, 0.469, 0.566, 0.022, 0.022)
  rosette(g, m.gilt, 0, 4.491, 0.188, 0.085)
}
function wall(g, m, x, z, angle, w, door = false) {
  const t = group(g, x, 0, z, angle)
  if (door) {
    block(t, m.ivory, 0, 4.125, 0, w, 2.38, 0.114)
    for (const s of signs)
      for (const [a, b] of [
        [0.012, 0.087],
        [0.076, 0.036],
      ]) {
        block(t, a < 0.06 ? m.ivory : m.gilt, s * (w / 2 + a), 1.52, 0.085, b, 3.04, 0.18)
      }
    block(t, m.gilt, 0, 3.04, 0.084, w, 0.042, 0.16)
    frame(t, m.gilt, 0, 3.815, 0.073, w - 0.23, 1.158, 0.025, 0.03)
    rosette(t, m.gilt, 0, 3.82, 0.106, 0.173)
  } else {
    block(t, m.ivory, 0, 2.655, 0, w, 5.31, 0.098)
    block(t, m.shade, 0, 0.108, 0.071, w, 0.195, 0.058)
    for (const y of [0.195, 0.83, 0.91]) block(t, m.gilt, 0, y, 0.096, w, 0.034, 0.043)
    for (let i = 0, n = Math.round(w / 0.97); i < n; i++)
      frame(t, m.gilt, ((i - (n - 1) / 2) * w) / n, 0.52, 0.069, w / n - 0.156, 0.46, 0.02, 0.03)
  }
  for (const [y, h, d] of [
    [4.65, 0.075, 0.152],
    [4.73, 0.06, 0.233],
    [4.812, 0.12, 0.246],
    [4.973, 0.2, 0.184],
    [5.129, 0.125, 0.272],
    [5.241, 0.1, 0.304],
  ]) {
    block(t, m.ivory, 0, y, d / 2, w, h, d)
    block(t, m.gilt, 0, y - h * 0.36, d, w, 0.021, 0.012)
  }
  for (let i = 0.069; i < w; i += 0.152) block(t, m.edge, i - w / 2, 4.816, 0.251, 0.064, 0.072, 0.043)
  return t
}
function mirror(g, m, x, z, r) {
  const t = group(g, x, 0, z, r)
  for (const s of signs) {
    post(t, m, 0.945 * s)
    const b = group(t, s * 0.836, 2.241, 0.17)
    bead(b, m.gilt, 0, 0, 0.04, 0.063, 0.182, 0.049)
    for (const h of signs) {
      curve(
        b,
        m.gilt,
        [
          [0, -0.077, 0.044],
          [h * 0.114, -0.041, 0.134],
          [h * 0.123, 0.079, 0.194],
        ],
        0.012,
        9,
      )
      candle(b, m, h * 0.123, 0.079, 0.194, 1)
    }
  }
  panel(t, m.glass, 0, 2.49, 0.083, 1.324, 2.86)
  const top = add(t, new T.CircleGeometry(0.662, 32, 0, Math.PI), m.glass, 0, 3.92, 0.083)
  crop(top.geometry, 0.025, 0.56, 0.95, 0.25)
  for (const [d, w, a] of [
    [0.658, 0.024, m.gilt],
    [0.71, 0.036, m.ivory],
    [0.75, 0.016, m.gilt],
  ]) {
    for (const s of signs) block(t, a, d * s, 2.49, 0.105, w * 1.8, 2.86, w * 2)
    add(t, new T.TorusGeometry(d, w, 6, 36, Math.PI), a, 0, 3.92, 0.105)
  }
  frame(t, m.gilt, 0, 1.145, 0.155, 1.366, 0.095, 0.02, 0.03)
}
function chair(g, m, x, z, r) {
  const b = group(g, x, 0.034, z, r)
  for (const s of signs) {
    for (const k of signs) {
      const a = s * 0.293,
        h = k * 0.268
      curve(
        b,
        m.gilt,
        [
          [a, 0, h],
          [a * 0.963, 0.2, h * 0.952],
          [a, 0.36, h],
        ],
        0.023,
        8,
      )
      bead(b, m.edge, a, 0.045, h, 0.03, 0.023, 0.03)
    }
    curve(
      b,
      m.gilt,
      [
        [s * 0.292, 0.38, 0.208],
        [s * 0.316, 0.508, 0.133],
        [s * 0.338, 0.571, -0.01],
        [s * 0.283, 0.587, -0.31],
      ],
      0.022,
      9,
    )
    bead(b, m.rosy, s * 0.326, 0.604, -0.026, 0.048, 0.032, 0.173)
    curve(
      b,
      m.gilt,
      [
        [s * 0.257, 0.383, -0.255],
        [s * 0.287, 0.81, -0.309],
        [s * 0.166, 0.943, -0.311],
        [0, 0.98, -0.321],
      ],
      0.022,
    )
  }
  bead(b, m.gilt, 0, 0.376, 0, 0.372, 0.061, 0.342)
  bead(b, m.rosy, 0, 0.431, 0, 0.357, 0.073, 0.337)
  bead(b, m.gilt, 0, 0.713, -0.278, 0.299, 0.267, 0.052)
  bead(b, m.rosy, 0, 0.707, -0.247, 0.275, 0.245, 0.051)
  rosette(b, m.gilt, 0, 0.959, -0.28, 0.046)
}
// Measured quadrilaterals on Tangopaso's 2017 bed photograph (63662990).
// Map the two independent frontal bands and the receding top surface.
function bedFabric(g, m) {
  const sheet = m.print('/rooms/chevreuse63662990.jpg', 960)
  function swatch(x, y, z, w, h, corners, r = 0) {
    const pane = panel(g, sheet, x, y, z, w, h)
    const uv = pane.geometry.attributes.uv
    for (let i = 0; i < 4; i++) uv.setXY(i, corners[i * 2] / 540, 1 - corners[2 * i + 1] / 405)
    pane.rotation.x = r
  }
  swatch(0, 0.573, 2.514, 1.799, 0.416, [125, 181, 514, 166, 125, 281, 514, 259])
  swatch(0, 0.23, 2.514, 1.799, 0.247, [125, 303, 513, 279, 125, 344, 513, 319])
  swatch(0, 0.857, 1.412, 1.789, 2.177, [61, 123, 369, 112, 121, 162, 499, 156], -q)
  for (let i = -77; i <= 77; i++)
    block(g, i % 3 ? m.gilt : m.edge, i * 0.01165, 0.06, 2.515, 0.008, 0.078, 0.009)
}
function canopy(g, m) {
  bedFabric(g, m)

  block(g, m.damask, 0, 2.344, 0.151, 5.21, 4.57, 0.126)
  for (const s of signs) {
    const corner = group(g, 2.467 * s, 0, 0.292, -s * q)
    block(corner, m.damask, 0, 2.34, 0, 0.388, 4.55, 0.061)
    for (let i = 0; i < 8; i++)
      block(
        g,
        i % 2 ? m.damask : m.velvet,
        s * (2.35 + 0.027 * i),
        2.4,
        0.241 + 0.004 * i,
        0.025,
        4.252,
        0.083,
      )
  }
  block(g, m.velvet, 0, 0.41, 1.411, 1.811, 0.769, 2.201)
  block(g, m.rosy, 0, 0.821, 1.411, 1.796, 0.069, 2.184)
  block(g, m.damask, 0, 3.913, 1.426, 1.89, 0.128, 2.365)
  block(g, m.velvet, 0, 3.755, 2.579, 1.92, 0.483, 0.061)
  for (const y of [3.512, 3.997]) block(g, m.edge, 0, y, 2.615, 1.947, 0.022, 0.023)
  for (const y of [0.095, 0.365, 0.782]) {
    block(g, m.edge, 0, y, 2.524, 1.838, 0.035, 0.023)
    for (const s of signs) block(g, m.edge, 0.913 * s, y, 1.41, 0.023, 0.035, 2.25)
  }
  for (const s of signs) {
    block(g, m.edge, 0.905 * s, 0.453, 2.52, 0.025, 0.72, 0.019)
    block(g, m.velvet, 0.93 * s, 3.762, 1.448, 0.069, 0.49, 2.314)
    for (const y of [3.512, 3.997]) block(g, m.edge, 0.959 * s, y, 1.452, 0.025, 0.024, 2.338)
    for (let j = 0; j < 6; j++)
      block(
        g,
        j % 2 ? m.velvet : m.damask,
        s * (0.79 + 0.027 * j),
        2.015,
        0.434 + j * 0.071,
        0.133,
        3.826,
        0.104,
      )
    block(g, m.gilt, s * 0.821, 2.16, 0.879, 0.021, 2.815, 0.024)
  }
  add(g, new T.CylinderGeometry(0.135, 0.135, 1.571, 24), m.velvet, 0, 0.966, 0.746).rotation.z = q
  for (const s of signs)
    add(g, new T.CylinderGeometry(0.14, 0.14, 0.042, 24), m.edge, s * 0.632, 0.966, 0.746).rotation.z = q
}
export function chevreuseRoom(scene, cuts, texture) {
  for (const [x, z, w, d] of chevreuseCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = new T.Group(),
    m = chamberFinish(texture)
  m.porcelain = mat({ color: 0xfff3cb })
  m.flame = mat({ color: 0xfff8df })
  m.glass = m.mirror()
  panel(g, m.parquet, 0, 0.023, 3.967, 6.38, 7.88).rotation.x = -q
  panel(g, m.rug, 0, 0.03, 4.785, 5.586, 5.29).rotation.x = -q
  panel(g, m.ivory, 0, 5.277, 3.945, 6.414, 7.873).rotation.x = q
  wall(g, m, 0, 0.065, 0, 6.36)
  wall(g, m, 0, 7.808, Math.PI, 6.36)
  // Two offset entrances cut from the digital floor plan, independently
  // of the historic door hangings in the reconstructed woodwork.
  wall(g, m, -3.144, 1.168, q, 2.19, true)
  wall(g, m, -3.144, 5.054, q, 5.584)
  wall(g, m, 3.116, 2.154, -q, 4.16)
  wall(g, m, 3.116, 5.0, -q, 1.532, true)
  wall(g, m, 3.116, 6.806, -q, 2.078)
  post(g, m, 2.595, 2.25)
  for (const s of signs) {
    chair(g, m, s * 1.67, 1.15, -s * 0.037)
  }
  mirror(g, m, -3.145, 6.34, q)
  mirror(g, m, 3.103, 6.67, -q)
  chair(g, m, -2.56, 4.72, 0.992)
  chair(g, m, 2.14, 5.7, -0.92)
  canopy(g, m)
  merged(g, m)
  g.position.set(X, 0, Z)
  scene.add(g)
}

// The camera-facing field of each textile uses its own catalogue photograph.
// Corrugation is real geometry so the gilt bands break up at grazing angles.
function textile(g, w, image) {
  const door = w.id === 2546 || w.id === 2547
  const geo = new T.PlaneGeometry(w.fw, w.fh, 96, 18)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / w.fw + 0.5,
      v = pos.getY(i) / w.fh
    const wave = Math.sin(14 * Math.PI * u + v * 0.38)
    pos.setZ(i, (door ? 0.046 : 0.009) * wave - (door ? 0.021 : 0.007) * Math.cos(23 * u))
    if (door) pos.setY(i, pos.getY(i) - 0.017 * wave + 0.039 * Math.cos(2 * Math.PI * u))
  }
  geo.computeVertexNormals()
  if (door) crop(geo, 0.067, 0.136, 0.856, 0.746)
  else if (w.id === 2543) crop(geo, 0.061, 0.037, 0.875, 0.91)
  else crop(geo, 0.051, 0.043, 0.895, 0.91)
  add(g, geo, image, 0, w.y, 0)
}
function rollDesk(g, m) {
  const b = group(g, 0, 0, -0.315)
  for (const s of signs) {
    for (const k of signs) {
      const x = s * 0.575,
        z = k * 0.306
      curve(
        b,
        m.marquetry,
        [
          [x, 0.029, z],
          [x * 0.94, 0.28, z * 0.958],
          [x, 0.55, z],
          [x, 0.71, z],
        ],
        0.041,
      )
      curve(
        b,
        m.gilt,
        [
          [x, 0.031, z + 0.032],
          [x * 0.944, 0.271, z * 0.969 + 0.026],
          [x, 0.593, z + 0.036],
        ],
        0.008,
      )
      bead(b, m.gilt, x, 0.052, z, 0.04, 0.039, 0.044)
    }
    block(b, m.marquetry, s * 0.468, 0.535, 0, 0.323, 0.244, 0.649)
    frame(b, m.gilt, s * 0.469, 0.54, 0.329, 0.286, 0.197, 0.009, 0.013)
    rosette(b, m.gilt, s * 0.468, 0.54, 0.346, 0.033)
  }
  block(b, m.marquetry, 0, 0.662, 0, 1.261, 0.141, 0.722)
  block(b, m.gilt, 0, 0.724, 0, 1.285, 0.022, 0.735)
  block(b, m.marquetry, 0, 0.885, -0.151, 1.215, 0.283, 0.371)
  const lid = new T.CylinderGeometry(0.295, 0.295, 1.215, 36, 1, true, 0, q)
  add(b, lid, m.marquetry, 0, 0.736, 0.042).rotation.z = q
  for (const s of signs) {
    bead(b, m.marquetry, s * 0.6, 0.745, 0.036, 0.034, 0.284, 0.294)
    add(b, new T.TorusGeometry(0.292, 0.013, 7, 25, q), m.gilt, s * 0.61, 0.738, 0.042).rotation.y = -q
    rosette(b, m.gilt, s * 0.599, 0.643, 0.367, 0.047)
  }
  for (const angle of [0.065, 0.115, 1.17, 1.22])
    block(b, m.edge, 0, 0.736 + 0.3 * Math.sin(angle), 0.042 + 0.3 * Math.cos(angle), 1.225, 0.01, 0.013)
  for (let j = -5; j <= 5; j++) {
    const band = add(b, new T.TorusGeometry(0.297, 0.0023, 5, 22, q), m.bronze, j * 0.107, 0.736, 0.042)
    band.rotation.y = -q
  }
  bead(b, m.edge, 0, 0.851, 0.324, 0.045, 0.018, 0.015)
  block(b, m.gilt, 0, 1.044, -0.127, 1.256, 0.045, 0.44)
  for (let i = -23; i <= 23; i++) block(b, m.edge, i * 0.026, 1.078, 0.083, 0.009, 0.057, 0.009)
  block(b, m.gilt, 0, 1.102, 0.083, 1.234, 0.009, 0.014)
  for (const s of signs) {
    const t = group(b, s * 0.472, 1.065, -0.143)
    turn(t, m.gilt, [
      [0.074, 0],
      [0.067, 0.026],
      [0.025, 0.054],
      [0.019, 0.168],
      [0, 0.207],
    ])
    for (const j of [-1, 0, 1]) {
      curve(
        t,
        m.gilt,
        [
          [0, 0.096, 0],
          [j * 0.075, 0.112, 0],
          [j * 0.104, 0.166, 0],
        ],
        0.007,
        7,
      )
      candle(t, m, j * 0.104, 0.181, 0, 0.732)
    }
  }
}
function commode(g, m, plate) {
  block(g, m.marble, 0, 0.529, -0.32, 1.604, 0.772, 0.612)
  block(g, m.marble, 0, 0.972, -0.318, 1.642, 0.076, 0.647)
  block(g, m.edge, 0, 0.915, -0.319, 1.621, 0.033, 0.638)
  for (const s of signs) {
    for (const k of signs) {
      const x = s * 0.747,
        z = -0.323 + k * 0.274
      turn(
        g,
        m.gilt,
        [
          [0.008, 0.036],
          [0.046, 0.09],
          [0.061, 0.194],
        ],
        x,
        0,
        z,
      )
    }
    block(g, m.gilt, s * 0.763, 0.53, 0.006, 0.033, 0.754, 0.024)
    bead(g, m.edge, s * 0.748, 0.493, 0.027, 0.039, 0.059, 0.025)
  }
  const geo = new T.PlaneGeometry(1.421, 0.711)
  // Drawer corners on the oblique photograph. Coordinates are normalised
  // to the 330 x 248 reference preview.
  geo.attributes.uv.set([
    102 / 330,
    1 - 86 / 248,
    277 / 330,
    1 - 69 / 248,
    102 / 330,
    1 - 185 / 248,
    277 / 330,
    1 - 154 / 248,
  ])
  add(g, geo, plate, 0, 0.534, 0.009)
  frame(g, m.gilt, 0, 0.534, 0.009, 1.421, 0.711, 0.013, 0.026)
  for (const y of [0.303, 0.532, 0.758]) {
    block(g, m.gilt, 0, y + 0.11, 0.016, 1.426, 0.013, 0.012)
    for (const s of signs) bead(g, m.gilt, s * 0.393, y, 0.035, 0.033, 0.029, 0.025)
  }
  for (const s of signs) {
    const t = group(g, s * 0.549, 1.01, -0.324)
    turn(t, m.rosy, [
      [0.06, 0],
      [0.054, 0.032],
      [0.021, 0.084],
      [0.082, 0.188],
      [0.085, 0.25],
      [0.064, 0.292],
      [0.045, 0.3],
      [0.045, 0.339],
      [0.014, 0.369],
      [0, 0.399],
    ])
    for (const y of [0.041, 0.306, 0.353]) bead(t, m.gilt, 0, y, 0, 0.056, 0.011, 0.056)
  }
}
function fire(g, m) {
  block(g, m.marble, 0, 1.009, -0.231, 1.792, 0.186, 0.453)
  block(g, m.gilt, 0, 1.116, -0.231, 1.833, 0.028, 0.467)
  block(g, m.marble, 0, 1.16, -0.223, 1.88, 0.078, 0.516)
  block(g, m.marble, 0, 0.045, -0.121, 1.91, 0.058, 0.709)
  for (let i = -14; i <= 14; i++) bead(g, m.bronze, i * 0.059, 1.031, 0.006, 0.032, 0.052, 0.017)
  block(g, m.gilt, 0, 0.982, 0.018, 1.81, 0.009, 0.009)
  for (const s of signs) {
    const b = group(g, s * 0.73, 0, -0.158)
    block(b, m.marble, 0, 0.53, -0.082, 0.299, 0.887, 0.474)
    for (const y of [0.154, 0.914]) block(b, m.gilt, 0, y, 0.127, 0.253, 0.064, 0.13)
    for (let i = -3; i <= 3; i++) block(b, m.bronze, i * 0.031, 0.53, 0.161, 0.008, 0.691, 0.014)
    const dog = group(g, s * 0.505, 0.078, 0.126)
    block(dog, m.gilt, 0, 0.075, -0.095, 0.34, 0.12, 0.312)
    bead(dog, m.gilt, 0, 0.198, -0.042, 0.132, 0.074, 0.086)
    bead(dog, m.gilt, -s * 0.113, 0.257, -0.042, 0.053, 0.066, 0.051)
    rosette(dog, m.edge, 0, 0.078, 0.074, 0.038)
    const urn = group(g, s * 0.551, 1.198, -0.2)
    turn(urn, m.purple, [
      [0.081, 0],
      [0.044, 0.077],
      [0.11, 0.158],
      [0.135, 0.209],
      [0.121, 0.282],
      [0.078, 0.396],
      [0.106, 0.492],
      [0.096, 0.52],
      [0, 0.524],
    ])
    for (const y of [0.021, 0.392, 0.518]) bead(urn, m.gilt, 0, y, 0, 0.108, 0.021, 0.108)
    for (const k of signs)
      curve(
        urn,
        m.gilt,
        [
          [k * 0.079, 0.455, 0],
          [k * 0.119, 0.399, 0.06],
          [k * 0.04, 0.32, 0.104],
          [0, 0.303, 0.106],
        ],
        0.009,
      )
  }
}
function clock(g, m, plate) {
  // Outer silhouette measured on the 330 x 247 rendering of the first
  // museum plate. A separate plinth and clock drum give the piece depth.
  const b = group(g, 0, 1.2, 0)
  block(b, m.gilt, 0, 0.092, 0.038, 0.671, 0.086, 0.221)
  block(b, m.gilt, 0, 0.266, 0.035, 0.239, 0.231, 0.15)
  add(b, new T.CylinderGeometry(0.109, 0.109, 0.182, 36), m.gilt, 0, 0.513, 0.037).rotation.x = q
  const contour = [
    330,
    247,
    [
      68, 232, 71, 223, 70, 199, 76, 193, 81, 176, 86, 157, 86, 144, 93, 133, 100, 131, 96, 120, 99, 110, 109,
      111, 113, 118, 111, 128, 122, 132, 131, 119, 126, 103, 127, 86, 135, 71, 147, 62, 142, 51, 145, 36, 151,
      31, 159, 34, 162, 46, 169, 40, 178, 26, 186, 24, 194, 33, 197, 47, 198, 60, 185, 59, 195, 74, 205, 94,
      203, 108, 199, 122, 210, 131, 221, 128, 221, 116, 228, 111, 236, 114, 239, 123, 235, 130, 245, 135, 251,
      148, 256, 152, 260, 172, 260, 188, 270, 196, 263, 202, 263, 218, 258, 222, 261, 234, 251, 235, 244, 225,
      217, 224, 212, 234, 203, 235, 199, 224, 135, 224, 129, 235, 119, 235, 116, 224, 84, 225, 82, 236, 70,
      236,
    ],
  ]
  relief(group(b, 0, 0, 0.089), { width: 0.715, height: 0.77 }, plate, contour, 0.147, m.bronze)
}
function chandelier(g, m) {
  const b = group(g, 0, 3.35, 0)
  turn(b, m.gilt, [
    [0, -0.38],
    [0.067, -0.331],
    [0.034, -0.287],
    [0.146, -0.224],
    [0.073, -0.142],
    [0.109, -0.084],
    [0.034, 0.032],
    [0.053, 0.195],
    [0.027, 0.262],
    [0.083, 0.335],
    [0.019, 0.41],
  ])
  block(b, m.velvet, 0, 1.107, 0, 0.064, 1.538, 0.062)
  for (let j = 0; j < 8; j++) {
    const arm = group(b, 0, 0, 0, (j * q) / 2)
    curve(
      arm,
      m.gilt,
      [
        [0.072, -0.191, 0],
        [0.202, -0.255, 0],
        [0.313, -0.212, 0],
        [0.376, -0.054, 0],
        [0.454, -0.022, 0],
        [0.454, 0.077, 0],
      ],
      0.017,
    )
    curve(
      arm,
      m.edge,
      [
        [0.041, 0.23, 0],
        [0.138, 0.108, 0],
        [0.123, -0.056, 0],
        [0.193, -0.113, 0],
        [0.242, -0.07, 0],
      ],
      0.012,
    )
    bead(arm, m.gilt, 0.131, 0.188, 0, 0.032, 0.057, 0.034)
    candle(arm, m, 0.454, 0.09, 0, 1.32)
  }
}

function vase(g, m, plate) {
  const b = group(g, 1e-4, 1.011, 0)
  turn(b, m.gilt, [
    [0.091, 0],
    [0.093, 0.023],
    [0.073, 0.049],
    [0.046, 0.07],
    [0.044, 0.159],
    [0.1, 0.188],
    [0.102, 0.213],
  ])
  const geo = new T.SphereGeometry(0.145, 32, 22)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.506 + pos.getX(i) * 1.84, 1 - (0.43 - pos.getY(i) * 1.47))
  add(b, geo, plate, 0, 0.346, 0)
  for (const y of [0.364, 0.425]) bead(b, m.gilt, 0, y, 0, 0.155, 0.015, 0.155)
  bead(b, m.gilt, 0, 0.519, 0, 0.049, 0.064, 0.049)
}
export function chevreuseObject(scene, w, texture) {
  const g = new T.Group(),
    m = chamberFinish(texture)
  m.porcelain = mat({ color: 0xfff6d2 })
  m.flame = mat({ color: 0xfff8df })
  const photo = () => m.print('/art/' + w.id + 's.jpg')
  if (w.id <= 2547) textile(g, w, photo())
  else if (w.id === 2548) post(g, m, 0)
  else if (w.id === 2549) rollDesk(g, m)
  else if (w.id === 2550) {
    const b = group(g, 0, 1.065, 0)
    block(b, m.onyx, 0, 0.027, 0, 0.116, 0.054, 0.116)
    turn(b, m.onyx, [
      [0.064, 0.054],
      [0.042, 0.075],
      [0.023, 0.12],
      [0.052, 0.159],
      [0.078, 0.243],
      [0.083, 0.29],
      [0.071, 0.335],
      [0.023, 0.364],
      [0.012, 0.411],
      [0, 0.411],
    ])
    for (const s of signs) {
      bead(b, m.onyx, s * 0.088, 0.298, 0, 0.031, 0.046, 0.028)
      add(b, new T.TorusGeometry(0.023, 0.008, 7, 16), m.onyx, s * 0.085, 0.323, 0.018)
    }
  } else if (w.id === 2551) chandelier(g, m)
  else if (w.id === 2552) commode(g, m, photo())
  else if (w.id === 2553) vase(g, m, photo())
  else if (w.id === 2554) fire(g, m)
  else if (w.id === 2555) clock(g, m, photo())
  else if (w.id === 2556) {
    block(g, m.marble, 0, 0.5, -0.034, 1.163, 0.979, 0.056)
    const geometry = new T.PlaneGeometry(1.12, 0.94)
    crop(geometry, 0.083, 0.064, 0.836, 0.847)
    add(g, geometry, photo(), 0, 0.51, 0)
  }
  merged(g, m)
  g.rotation.y = w.angle
  g.position.set(w.x, 0, w.z)
  scene.add(g)
  const hits = []
  g.traverse((obj) => {
    if (!obj.isMesh) return
    obj.userData.art = w.id
    hits.push(obj)
  })
  return hits
}
