import * as T from 'three'
import { add, group, plane, mat, batch } from '../../core/scene.js'
import { ramOrigin, ramCuts, friezes } from './ramesside.js'
import { ramFinish } from './ramessideFinish.js'
const pi = Math.PI,
  q = pi / 2
const block = (g, m, x, y, z, w, h, d) => add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
const panel = (g, m, x, y, z, w, h) => add(g, plane(w, h), m, x, y, z)
function frame(g, m, x, y, z, w, h, a = 0.038, depth = 0.036) {
  for (const s of [-1, 1]) {
    block(g, m, x + (s * (w + a)) / 2, y, z, a, h + a * 2, depth)
    block(g, m, x, y + (s * (h + a)) / 2, z, w, a, depth)
  }
}
function pilaster(g, m, x) {
  block(g, m.cream, x, 2.5, 0.008, 0.644, 5, 0.095)
  block(g, m.red, x, 2.49, 0.078, 0.38, 4.85, 0.085)
  for (const [y, h, w, d, finish] of [
    [0.176, 0.347, 0.79, 0.222, m.red],
    [0.39, 0.106, 0.83, 0.245, m.cream],
    [0.713, 0.582, 0.692, 0.174, m.red],
    [1.036, 0.078, 0.782, 0.22, m.cream],
    [1.102, 0.053, 0.734, 0.25, m.gold],
    [4.393, 0.077, 0.749, 0.2, m.gold],
    [4.51, 0.18, 0.772, 0.17, m.cream],
    [4.695, 0.058, 0.843, 0.23, m.gold],
    [4.772, 0.12, 0.758, 0.192, m.cream],
  ])
    block(g, finish, x, y, d * 0.5, w, h, d)
  for (const a of [-1, 1]) {
    const pos = x + a * 0.27
    add(g, new T.TorusGeometry(0.099, 0.021, 7, 22), m.gold, pos, 4.514, 0.147)
    add(g, new T.TorusGeometry(0.054, 0.016, 6, 20), m.gold, pos, 4.514, 0.152)
    block(g, m.gold, x + a * 0.205, 2.737, 0.14, 0.016, 3.24, 0.016)
  }
  for (let i = -4; i <= 4; i++) block(g, m.gold, x + i * 0.045, 4.547, 0.129, 0.019, 0.068, 0.037)
}
function portal(g, m, r, archY) {
  const path = new T.Shape()
  path.moveTo(-r, 5.55)
  path.lineTo(-r, archY)
  path.absarc(0, archY, r, pi, 0, true)
  path.lineTo(r, 5.55)
  path.closePath()
  const spandrel = new T.ExtrudeGeometry(path, {
    depth: 0.123,
    curveSegments: 42,
    bevelEnabled: false,
  })
  spandrel.setIndex(Array.from({ length: spandrel.attributes.position.count }, (_, i) => i))
  add(g, spandrel, m.red, 0, 0, -0.088)
  for (const [at, size, z, material] of [
    [-0.019, 0.064, 0.012, m.cream],
    [0.05, 0.024, 0.074, m.gold],
    [0.108, 0.054, 0.074, m.cream],
    [0.165, 0.024, 0.1, m.gold],
    [0.211, 0.02, 0.086, m.gold],
  ]) {
    add(g, new T.TorusGeometry(r + at, size, 7, 52, pi), material, 0, archY, z)
    for (const sign of [-1, 1])
      block(g, material, sign * (r + at), archY * 0.5, z, size * 1.95, archY, size * 2)
  }
  for (let j = 0; j < 39; j++) {
    const a = ((j + 0.5) * pi) / 39
    block(
      g,
      m.gold,
      (r + 0.19) * Math.cos(a),
      archY + (r + 0.19) * Math.sin(a),
      0.115,
      0.022,
      0.037,
      0.023,
    ).rotation.z = a
  }
  for (const sign of [-1, 1]) {
    block(g, m.red, sign * (r + 0.367), 2.568, -0.042, 0.74, 5.14, 0.128)
    block(g, m.cream, sign * (r + 0.202), archY, 0.132, 0.43, 0.106, 0.2)
    pilaster(g, m, sign * (r + 0.63))
  }
  block(g, m.gold, 0, archY + r + 0.231, 0.139, 0.16, 0.43, 0.084)
}
function display(parent, m, x, z, angle, w, shelf, splits = []) {
  const g = group(parent, x, 0, z, angle)
  const h = 3.41,
    d = 0.728
  block(g, m.dark, 0, h / 2, 0, w, h, 0.138)
  block(g, m.dark, 0, 0.108, d / 2, w, 0.206, d)
  for (const [y, a] of [
    [0.208, 0.075],
    [shelf, 0.078],
    [3.243, 0.08],
    [3.308, 0.051],
    [3.42, 0.16],
  ]) {
    block(g, m.dark, 0, y, d / 2, w + 0.045, a, d + 0.036)
    block(g, m.gold, 0, y + a * 0.44, d + 0.021, w + 0.047, 0.012, 0.015)
  }
  for (const [lo, hi] of [
    [0.246, shelf - 0.036],
    [shelf + 0.042, 3.203],
  ]) {
    panel(g, m.plush, 0, (lo + hi) / 2, 0.14, w - 0.081, hi - lo)
    block(g, m.dark, 0, lo, 0.395, w - 0.054, 0.033, d - 0.065)
    block(g, m.trim, 0, lo + 0.017, 0.395, w - 0.063, 0.012, d - 0.073)
    block(g, m.lamp, 0, hi - 0.024, 0.59, w - 0.136, 0.02, 0.065)
  }
  for (const a of [-1, 1]) {
    block(g, m.dark, a * (w / 2 - 0.029), 1.731, 0.159, 0.066, 3.17, 0.105)
    panel(group(g, (a * w) / 2, 1.727, 0.4, a * q), m.glass, 0, 0, 0, 0.668, 3.06)
  }
  for (const a of [-w / 2 + 0.029, w / 2 - 0.029, ...splits]) {
    block(g, m.dark, a, 1.731, d, 0.059, 3.154, 0.065)
    block(g, m.gold, a, 1.743, d + 0.036, 0.009, 2.967, 0.013)
    for (const y of [shelf, 3.235])
      add(g, new T.CylinderGeometry(0.037, 0.037, 0.019, 12), m.gold, a, y, d + 0.05).rotation.x = q
  }
  const glass = panel(g, m.glass, 0, 1.706, d - 0.012, w - 0.02, 2.989)
  glass.renderOrder = 2
  block(g, m.gold, 0, 3.543, 0.402, w + 0.078, 0.052, 0.853)
  for (let j = 0; j < w / 0.064; j++)
    block(g, m.gold, -w / 2 + j * 0.064, 3.5, d + 0.015, 0.027, 0.037, 0.045)
  return g
}
function lightCase(g, m, x, z) {
  block(g, m.dark, x, 0.494, z, 0.526, 0.98, 0.534)
  block(g, m.lamp, x, 0.997, z, 0.519, 0.024, 0.52)
  block(g, m.glass, x, 1.42, z, 0.508, 0.821, 0.509)
  block(g, m.dark, x, 1.864, z, 0.56, 0.083, 0.56)
  for (const sign of [-1, 1])
    for (const s of [-1, 1]) block(g, m.dark, x + sign * 0.247, 1.425, z + s * 0.247, 0.011, 0.858, 0.012)
}
function windowBay(g, m, x) {
  panel(g, m.sky, x, 2.701, 0.141, 1.103, 4.13)
  frame(g, m.cream, x, 2.7, 0.177, 1.105, 4.13, 0.114, 0.27)
  frame(g, m.gold, x, 2.7, 0.32, 1.147, 4.14, 0.022, 0.02)
  for (const i of [-1, 0, 1]) block(g, m.dark, x, 2.584 + i * 1.074, 0.158, 1.1, 0.041, 0.05)
  block(g, m.cream, x, 0.532, 0.221, 1.373, 0.197, 0.548)
  block(g, m.gold, x, 0.47, 0.5, 1.391, 0.024, 0.026)
}
function vault(g, m, bands = null, wide = false, picot = false) {
  const heim = picot === 'heim'
  const meynier = picot === 'meynier'
  const halfWidth = heim ? 5.65 : meynier ? 2.29 : picot === 'myrina' ? 2.91 : picot ? 3.4 : wide ? 5 : 2.8,
    halfDepth = heim ? 3.25 : meynier ? 2.815 : picot === 'myrina' ? 2.33 : picot ? 2.85 : wide ? 2.75 : 2.5
  const gx = heim ? 6.565 : meynier ? 3.965 : picot ? 4.03 : wide ? 5.785 : bands ? 5 : 4.11,
    gz = bands ? 4.48 : 4.45
  // Visible coves flare from the rectangular painting down to the cornice.
  block(
    g,
    m.cream,
    picot || wide ? gx : bands ? 5 : 4.221,
    6.717,
    4.46,
    heim ? 13.15 : meynier ? 7.95 : picot ? 8.08 : wide ? 11.61 : bands ? 10.05 : 8.744,
    0.124,
    9.171,
  )
  for (const [x, z, ang, w] of [
    [gx, 0.095, 0, heim ? 13.13 : meynier ? 7.93 : picot ? 8.06 : wide ? 11.56 : bands ? 10 : 8.211],
    [gx, 8.858, pi, heim ? 13.13 : meynier ? 7.93 : picot ? 8.06 : wide ? 11.56 : bands ? 10 : 8.211],
    [0.079, gz, q, 8.895],
    [heim ? 13.051 : meynier ? 7.851 : picot ? 7.981 : wide ? 11.49 : bands ? 9.92 : 8.567, gz, -q, 8.895],
  ]) {
    const rail = group(g, x, 0, z, ang)
    for (const [y, h, d, finish] of [
      [4.846, 0.044, 0.21, m.gold],
      [4.935, 0.126, 0.17, m.cream],
      [5.039, 0.039, 0.23, m.gold],
      [5.177, 0.24, 0.152, m.gold],
      [5.323, 0.054, 0.244, m.gold],
      [5.408, 0.104, 0.272, m.cream],
      [5.498, 0.041, 0.34, m.gold],
    ]) {
      block(rail, finish, 0, y, d * 0.38, w, h, d)
    }
    for (let i = 0; i < w / 0.138; i++) {
      const a = i * 0.138 - w / 2
      block(rail, m.gold, a, 5.442, 0.211, 0.07, 0.076, 0.116)
      if (i % 2 === 0) {
        add(rail, new T.TorusGeometry(0.082, 0.016, 6, 14), m.gold, a, 5.166, 0.162)
        for (const side of [-1, 1])
          block(rail, m.gold, a + side * 0.089, 5.16, 0.162, 0.051, 0.146, 0.038).rotation.z = side * 0.714
      }
    }
    const end = ang === 0 || ang === pi
    const inset = (end ? Math.abs(gz - z) - halfDepth : Math.abs(gx - x) - halfWidth) - 0.28
    const roof = panel(
      rail,
      bands ? bands[ang === 0 ? 0 : ang === pi ? 1 : ang === q ? 2 : 3] : m.cove,
      0,
      6.02,
      0.205 + inset * 0.5,
      w,
      Math.hypot(inset, 1.104),
    )
    if (bands) {
      const pos = roof.geometry.attributes.position
      const uv = roof.geometry.attributes.uv
      // Four splayed sides meet on the mitres under the inner frame.
      for (let i = 0; i < pos.count; i++) {
        const high = pos.getY(i) > 0
        const edge = high ? (end ? halfWidth + 0.25 : halfDepth + 0.25) : w / 2
        pos.setX(i, Math.sign(pos.getX(i)) * edge)
        uv.setX(i, 0.5 + Math.sign(pos.getX(i)) * (high ? 0.393 : 0.498))
        uv.setY(i, high ? 0.975 : 0.026)
      }
    }
    roof.rotation.x = Math.atan2(inset, 1.104)
  }
  const roof = group(g, gx, 6.578, gz)
  roof.rotation.x = q
  for (const [offset, thick, z] of [
    [0.002, 0.076, 0.006],
    [0.078, 0.04, 0.028],
    [0.118, 0.174, 0.032],
    [0.29, 0.032, 0.067],
    [0.32, 0.084, 0.042],
  ])
    frame(roof, m.gold, 0, 0, z, 2 * halfWidth + 2 * offset, 2 * halfDepth + 2 * offset, thick, 0.091)
  for (const side of [-1, 1]) {
    for (let a = -halfWidth + 0.1; a < halfWidth; a += 0.185)
      add(roof, new T.TorusGeometry(0.062, 0.015, 6, 13), m.gold, a, side * (halfDepth + 0.21), 0.09)
    for (let a = -halfDepth + 0.05; a < halfDepth + 0.01; a += 0.185)
      add(roof, new T.TorusGeometry(0.062, 0.015, 6, 13), m.gold, side * (halfWidth + 0.21), a, 0.09)
  }
}

export function ramRoom(scene, cuts, texture) {
  const [X, Z] = ramOrigin
  for (const [x, z, w, d] of ramCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z)
  const m = roomFinishes(texture, ramOrigin)
  panel(g, m.oak, 4.151, 0.016, 4.45, 8.421, 9.066).rotation.x = -q
  panel(g, m.oak, 11.884, 0.015, 4.115, 7.27, 2.458).rotation.x = -q
  // The plan narrows to the east, with a bevel on either side of the passage.
  for (const [x, z, angle, width] of [
    [3.522, 0.093, 0, 7.174],
    [3.573, 8.906, pi, 7.175],
    [0.084, 1.876, q, 3.765],
    [0.078, 7.511, q, 2.982],
    [7.064, 0.693, -q, 1.37],
    [7.49, 1.454, -2.044, 1.165],
    [8.363, 2.335, -0.825, 1.712],
    [7.065, 8.037, -q, 1.797],
    [7.78, 6.32, -2.35, 2.14],
    [11.939, 2.913, 0, 5.944],
    [12.046, 5.272, pi, 5.79],
  ]) {
    const w = group(g, x, 0, z, angle)
    block(w, m.cream, 0, 2.771, -0.064, width, 5.542, 0.135)
    block(w, m.red, 0, 0.542, 0.039, width, 1.023, 0.068)
    for (const [y, h, d, s] of [
      [0.107, 0.185, 0.163, m.dark],
      [0.31, 0.035, 0.132, m.gold],
      [1.062, 0.082, 0.194, m.cream],
      [1.166, 0.046, 0.156, m.gold],
      [4.796, 0.036, 0.113, m.gold],
    ])
      block(w, s, 0, y, d * 0.39, width, h, d)
  }
  portal(group(g, 0.079, 0, 4.87, q), m, 1.065, 3.243)
  portal(group(g, 8.669, 0, 4.097, -q), m, 1.066, 3.239)
  block(g, m.cream, 8.792, 5.831, 4.107, 0.398, 1.69, 8.802)
  block(g, m.cream, 12.261, 4.929, 4.068, 6.634, 0.092, 2.702)
  for (const x of [9.899, 12.906, 14.61])
    for (const z of [2.98, 5.204]) block(g, m.red, x, 2.45, z, 0.377, 4.94, 0.124)
  windowBay(g, m, 1.003)
  windowBay(g, m, 6.693)
  const south = group(g, 4.33, 0, 8.85, pi)
  for (const x of [-1.744, 1.409]) {
    frame(south, m.gold, x, 2.453, 0.064, 2.517, 2.32, 0.041, 0.034)
    frame(south, m.cream, x, 2.453, 0.063, 2.408, 2.21, 0.041, 0.034)
    panel(south, m.red, x, 2.453, 0.052, 2.371, 2.18)
  }
  display(g, m, 0.097, 7.224, q, 1.304, 1.268)
  display(g, m, 0.097, 1.143, q, 1.324, 1.265)
  display(g, m, 3.99, 0.113, 0, 4.117, 1.247, [-1.115, 0.046, 0.893])
  lightCase(g, m, 0.449, 2.298)
  for (const z of [1.573, 1.29, 1.004, 0.719]) {
    const x = z === 1.573 || z === 0.719 ? 0.55 : 0.423
    for (const k of [-1, 1]) block(g, m.dark, x, 0.327, z + k * 0.051, 0.012, 0.118, 0.012)
    block(g, m.dark, x, 0.289, z, 0.022, 0.014, 0.114)
  }
  for (const [x, z, y] of [
    [2.424, 0.51, 1.401],
    [3.141, 0.573, 1.399],
    [2.557, 0.541, 0.477],
    [5.59, 0.36, 0.457],
    [0.502, 6.978, 1.398],
  ]) {
    const h = y > 1 ? 1.319 : 0.259
    block(g, m.dark, x, (y + h) * 0.5, z, 0.028, y - h, 0.025)
    block(g, m.dark, x, h, z, 0.108, 0.009, 0.091)
  }
  block(g, m.cream, 0.522, 1.3485, 7.37, 0.111, 0.046, 0.247)
  for (const [, x, y, z, angle, w, h] of friezes) {
    const f = group(g, x, y, z, angle)
    frame(f, m.gold, 0, 0, 0, w, h, 0.035, 0.058)
    frame(f, m.cream, 0, 0, -0.011, w + 0.089, h + 0.089, 0.028, 0.04)
    frame(f, m.gold, 0, 0, -0.023, w + 0.168, h + 0.168, 0.014, 0.032)
  }
  const base = group(g, 6.684, 0, 2.413, 0.06)
  block(base, m.dark, 0, 0.061, 0, 0.742, 0.122, 0.756)
  block(base, m.cream, 0, 0.602, 0, 0.793, 1.073, 0.795)
  block(base, m.dark, 0, 1.14, 0, 0.252, 0.012, 0.28)
  block(base, m.dark, 0, 1.211, -0.036, 0.097, 0.133, 0.084)
  vault(g, m)
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.cove, m.trim, m.lamp], 35)
}

export function roomFinishes(texture, origin, joseph = false) {
  const m = Object.fromEntries(
    ['gold', 'red', 'cream', 'plush', 'dark', 'oak', 'window', 'cove'].map((k) => [
      k,
      ramFinish(texture, 'RAM_' + k.toUpperCase(), origin, joseph),
    ]),
  )
  m.sky = m.window
  m.trim = mat({ color: 0xb8682e })
  m.lamp = mat({ color: 0xffedbf })
  m.glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec3 w;void main(){vec4 r=modelMatrix*vec4(position,1.);w=r.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*r;}`,
    fragmentShader: `varying vec3 w;void main(){vec3 r=normalize(w);float band=abs(fract((r.x+r.z*.47)*3.9+.3)-.5);
 gl_FragColor=vec4(.894,.938,1.,.032+.061*(1.-smoothstep(.015,.11,band))+.032*max(0.,r.y));}`,
  })
  return m
}
export { block, panel, frame, pilaster, portal, display, windowBay, vault }
