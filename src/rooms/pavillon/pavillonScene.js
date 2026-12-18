import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { pavillonFinish } from './pavillonFinish.js'
import { pavillonOrigin, pavillonCuts, westFace, eastFace, east, length, axis, mid } from './pavillon.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
function arc(g, m, x, y, z, r, b) {
  add(g, new T.TorusGeometry(r, b, 10, 60, pi), m, x, y, z)
}
function moulding(g, m, len, h = 7.04) {
  for (const [dy, d, b, finish] of [
    [0, 0.14, 0.09, m.TRIM],
    [0.106, 0.195, 0.116, m.TRIM],
    [0.264, 0.16, 0.237, m.PIER],
    [0.398, 0.244, 0.071, m.TRIM],
    [0.454, 0.284, 0.056, m.TRIM],
    [0.538, 0.308, 0.097, m.TRIM],
    [0.606, 0.382, 0.041, m.PIER],
    [0.692, 0.423, 0.136, m.TRIM],
    [0.845, 0.503, 0.151, m.TRIM],
  ]) {
    block(g, finish, 0, h + dy, d / 2, len, b, d)
  }
}
function pier(g, m, x, width = 0.47) {
  for (const [y, h, w, d] of [
    [0.136, 0.246, 0.12, 0.316],
    [0.715, 0.919, 0.086, 0.283],
    [1.215, 0.132, 0.142, 0.344],
    [1.323, 0.108, 0.118, 0.301],
    [1.415, 0.074, 0.053, 0.236],
    [3.89, 4.92, 0, 0.195],
    [6.405, 0.139, 0.02, 0.217],
    [6.567, 0.19, 0.097, 0.265],
    [6.799, 0.302, 0.168, 0.328],
    [6.983, 0.092, 0.229, 0.38],
  ]) {
    block(g, m.TRIM, x, y, d / 2, width + w, h, d)
  }
  for (const k of signs) {
    const curl = add(g, new T.TorusGeometry(0.083, 0.025, 8, 24), m.TRIM, x + k * 0.192, 6.815, 0.37)
    curl.rotation.y = k * 0.367
    for (let i = 0; i < 3; i++) {
      const leaf = add(
        g,
        new T.SphereGeometry(1, 9, 7),
        m.TRIM,
        x + k * (0.048 + i * 0.061),
        6.542 + i * 0.044,
        0.266 + i * 0.028,
      )
      leaf.scale.set(0.062, 0.183, 0.055)
      leaf.rotation.z = -k * (0.17 + 0.214 * i)
      leaf.rotation.x = 0.426
    }
  }
}
function side(g, m, windowSide) {
  for (const k of signs) {
    const half = windowSide ? 1.311 : 1.265,
      end = k > 0 ? (windowSide ? length - mid : mid) : windowSide ? mid : length - mid
    const u = k * (end + half) * 0.5
    block(g, m.PIER, u, 4.01, -0.036, end - half, 8.02, 0.116)
    for (const [y, h, d] of [
      [0.11, 0.182, 0.122],
      [0.686, 1.012, 0.084],
      [1.235, 0.085, 0.122],
      [1.335, 0.126, 0.172],
      [1.432, 0.058, 0.097],
    ]) {
      block(g, m.TRIM, u, y, d / 2, end - half, h, d)
    }
    pier(g, m, k * 2.37)
    pier(g, m, k * 4.912, 0.415)
    block(g, m.PIER, k * 1.718, 0.605, 0.079, 0.624, 1.155, 0.123)
    frame(g, m.TRIM, k * 3.807, 3.78, 0.038, 1.522, 4.14, 0.097, 0.132)
    frame(g, m.TRIM, k * 3.807, 3.78, 0.065, 1.419, 4.032, 0.034, 0.076)
    block(g, m.COFFER, k * 3.807, 3.78, 0.024, 1.42, 4.032, 0.018)
  }
  moulding(g, m, 12.782)
  if (!windowSide) {
    block(g, m.PIER, 0, 6.24, -0.039, 2.53, 3.489, 0.119)
    const depth = eastFace - westFace
    for (const k of signs) block(g, m.TRIM, k * 1.288, 2.245, -depth / 2, 0.053, 4.493, depth)
    block(g, m.TRIM, 0, 4.522, -depth / 2, 2.58, 0.041, depth)
    return
  }
  // Three glazed bays. The fanlight is visible through the wrought iron
  // from the chapel. No exhibition banners or dated posters are applied.
  block(g, m.PIER, 0, 6.786, -0.103, 2.665, 2.442, 0.225)
  block(g, m.TRIM, 0, 0.291, -0.08, 2.67, 0.586, 0.176)
  block(g, m.PANE, 0, 2.448, 0.032, 2.647, 3.752, 0.087)
  const fan = new T.CircleGeometry(1.31, 54, 0, pi)
  add(g, fan, m.PANE, 0, 4.31, 0.075)
  for (const k of signs) {
    // Fill the spandrels beyond the round head.
    const s = new T.Shape()
    s.moveTo(0, 1.395)
    s.lineTo(1.322, 1.395)
    s.lineTo(1.322, 0)
    for (let i = 0; i <= 24; i++) {
      const a = (i * q) / 24
      s.lineTo(1.304 * Math.cos(a), 1.304 * Math.sin(a))
    }
    s.closePath()
    const geo = new T.ShapeGeometry(s)
    add(g, geo, m.PIER, 0, 4.31, 0.082).scale.x = k
    block(g, m.TRIM, k * 1.33, 2.482, 0.126, 0.132, 3.951, 0.237)
    for (const w of [0.018, 0.056, 0.134])
      block(g, m.TRIM, k * (1.317 + w), 2.643, 0.166, 0.044, 3.799, 0.048)
    for (let i = 0; i < 2; i++) {
      const a = k * (i + 0.5) * 0.65
      const b = block(g, m.TRIM, 0.657 * Math.sin(a), 4.31 + 0.657 * Math.cos(a), 0.067, 0.042, 1.307, 0.067)
      b.rotation.z = -a
    }
  }
  for (const k of [-1, 0, 1]) {
    block(g, m.TRIM, 0.643 * k, 2.475, 0.059, k ? 0.049 : 0.085, 3.674, 0.112)
  }
  for (let j = 0; j <= 4; j++)
    block(g, m.TRIM, 0, 0.602 + 0.923 * j, 0.074, 2.633, j === 4 ? 0.152 : 0.044, 0.142)
  arc(g, m.TRIM, 0, 4.31, 0.089, 1.284, 0.061)
  arc(g, m.TRIM, 0, 4.31, 0.116, 1.398, 0.052)
  block(g, m.TRIM, 0, 0.53, 0.097, 2.78, 0.132, 0.369)
  for (const k of signs) {
    block(g, m.BENCH, k * 3.321, 0.41, 0.267, 1.47, 0.086, 0.407)
    for (const s of signs) block(g, m.BENCH, k * 3.321 + s * 0.686, 0.22, 0.267, 0.082, 0.404, 0.407)
  }
}
function end(g, m) {
  for (const k of signs) {
    block(g, m.PIER, 1.385 * k, 4, 0.014, 0.969, 8.01, 0.141)
    block(g, m.TRIM, 1.019 * k, 1.687, 0.157, 0.247, 3.413, 0.304)
    block(g, m.TRIM, 1.165 * k, 1.784, 0.129, 0.082, 3.577, 0.274)
    block(g, m.SILL, 0.914 * k, 1.622, -0.379, 0.06, 3.272, 0.806)
    block(g, m.TRIM, 1.322 * k, 1.828, 0.079, 0.096, 3.658, 0.182)
    pier(g, m, 1.949 * k, 0.427)
  }
  block(g, m.PIER, 0, 5.651, -0.001, 2.19, 4.774, 0.156)
  block(g, m.SILL, 0, 3.283, -0.343, 1.899, 0.091, 0.815)
  for (const [y, w, h, d] of [
    [3.375, 2.272, 0.224, 0.227],
    [3.543, 2.493, 0.138, 0.291],
    [3.697, 2.665, 0.172, 0.207],
    [3.827, 2.841, 0.089, 0.367],
    [3.939, 3.155, 0.133, 0.467],
  ]) {
    block(g, m.TRIM, 0, y, d / 2, w, h, d)
  }
  arc(g, m.TRIM, 0, 4.431, 0.122, 1.724, 0.066)
  for (const k of signs) block(g, m.TRIM, k * 1.725, 4.089, 0.094, 0.129, 0.691, 0.136)
  moulding(g, m, 4.574)
}
function chapel(g, m) {
  const d = westFace
  panel(g, m.HERRINGBONE, d / 2 + 0.063, 0.023, mid, d + 0.126, length + 0.156).rotation.x = -q
  panel(g, m.SALON, d / 2, 5.853, mid, d + 0.13, length + 0.274).rotation.x = q
  for (const [a, b, yaw, len, entry] of [
    [d / 2, 0, 0, d, false],
    [d / 2, length, pi, d, false],
    [0, mid, q, length, false],
    [d, mid, -q, length, true],
  ]) {
    const wall = group(g, a, 0, b, yaw)
    const pieces = entry
      ? [
          [-len / 2 - 0.154, -1.265],
          [1.265, len / 2 + 0.151],
        ]
      : [[-len / 2 - 0.101, len / 2 + 0.096]]
    for (const [l, r] of pieces) {
      const c = (l + r) / 2
      block(wall, m.SALON, c, 2.924, -0.017, r - l, 5.87, 0.102)
      block(wall, m.SILL, c, 0.095, 0.069, r - l, 0.155, 0.094)
      block(wall, m.TRIM, c, 0.223, 0.072, r - l, 0.093, 0.137)
    }
    if (entry) block(wall, m.SALON, 0, 5.178, -0.01, 2.53, 1.374, 0.113)
    block(wall, m.SALON, 0, 5.43, 0.082, len, 0.774, 0.246)
    block(wall, m.TRIM, 0, 5.112, 0.218, len, 0.043, 0.179)
    block(wall, m.SILL, 0, 5.518, 0.271, len, 0.032, 0.031)
    const count = Math.floor(len / 3.01)
    for (let j = 0; j < count; j++) {
      const pin = group(wall, ((j + 0.5) / count - 0.5) * len, 5.46, 0.293, 0)
      pin.rotation.x = 0.931
      block(pin, m.SILL, 0, 0, 0, 0.193, 0.151, 0.167)
      add(pin, new T.CylinderGeometry(0.063, 0.054, 0.076, 18), m.lamp, 0, 0, 0.085).rotation.x = q
    }
  }
}
export function pavillonRoom(scene, cuts, texture) {
  const [x, z] = pavillonOrigin
  for (const [a, b, u, v] of pavillonCuts) cuts.push([a + x, b + z, u, v])
  if (!texture) return
  const g = group(scene, x, 0, z)
  const m = Object.fromEntries(
    ['TRIM', 'PIER', 'PANE', 'COFFER', 'PAVING', 'HERRINGBONE', 'SILL', 'BRASS', 'BENCH', 'SALON'].map(
      (k) => [k, pavillonFinish(texture, k)],
    ),
  )
  m.lamp = mat({ color: 0xffefd6 })
  chapel(g, m)
  panel(
    g,
    m.PAVING,
    (westFace + east) / 2 + 0.076,
    0.024,
    mid,
    east - westFace - 0.123,
    length + 0.04,
  ).rotation.x = -q
  panel(g, m.COFFER, (eastFace + east) / 2, 7.95, mid, east - eastFace + 0.18, length + 0.344).rotation.x = q
  side(group(g, eastFace, 0, mid, q), m, false)
  side(group(g, east, 0, mid, -q), m, true)
  end(group(g, axis, 0, 0.133, 0), m)
  end(group(g, axis, 0, 12.205, pi), m)
  for (const k of signs) {
    const north = k < 0
    const pos = north ? 0.153 : 12.223
    const w = east - (axis + 1.822)
    block(g, m.PIER, east - w / 2, 4, pos, w + 0.023, 8.029, 0.126)
    block(g, m.TRIM, east - w / 2, 0.736, pos - k * 0.123, w, 1.46, 0.156)
    const cross = group(g, (eastFace + east) / 2, 0, mid + k * 1.882)
    for (const [h, y, d, c] of [
      [0.497, 6.978, 0.464, m.TRIM],
      [0.127, 6.728, 0.582, m.TRIM],
      [0.143, 6.958, 0.607, m.PIER],
      [0.238, 7.32, 0.792, m.TRIM],
      [0.488, 7.639, 0.874, m.COFFER],
    ])
      block(cross, c, 0, y, 0, 6.07, h, d)
    for (const s of signs) block(cross, m.TRIM, 0, 7.176, s * 0.393, 6.095, 0.071, 0.056)
  }
  block(g, m.BENCH, 19.861, 0.32, 1.093, 0.34, 0.633, 0.524)
  block(g, m.SILL, 19.86, 0.566, 1.356, 0.199, 0.036, 0.008)
  batch(scene, Object.values(m), 9)
}
