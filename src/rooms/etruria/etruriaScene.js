import * as T from 'three'
import { group, add, mat, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { detail } from '../myrina/myrinaScene.js'
import { caseCaption } from '../meynier/meynierScene.js'
import { etruriaFinish } from './etruriaFinish.js'
import {
  etruriaOrigin,
  etruriaCuts,
  etruriaZone,
  cases,
  windows,
  W,
  D,
  C,
  P,
  table,
  board,
} from './etruria.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const surfaces = [
  [C, 0.067, 0, W],
  [W - 0.068, D / 2, -q, D],
  [C, D - 0.068, pi, W],
  [0.068, D / 2, q, D],
]
function lining(g, m, len, door) {
  const wall = (x, y, w, h) => block(g, m.clay, x, y, -0.023, w, h, 0.158)
  if (door == null) wall(0, 5, len, 10)
  else {
    for (const s of signs) {
      const w = len * 0.5 - s * door - 1.034
      wall(door + s * (1.034 + w * 0.5), 5, w, 10)
      block(g, m.ebony, door + s * (1.034 + w * 0.5), 0.539, 0.082, w, 1.046, 0.134)
      block(g, m.ebony, door + s * (1.034 + w * 0.5), 1.115, 0.135, w, 0.123, 0.178)
    }
    wall(door, 7.158, 2.08, 5.62)
    const arch = group(g, door, 0, 0.103)
    for (const s of signs) {
      block(arch, m.ebony, s * 1.142, 2.83, 0.06, 0.234, 5.66, 0.181)
      block(arch, m.ebony, s * 1.29, 2.84, 0.103, 0.09, 5.69, 0.204)
      block(arch, m.ebony, s * 1.071, 2.179, -0.352, 0.084, 4.369, 0.83)
      for (const t of [1.039, 1.217, 1.279]) block(arch, m.ebony, s * t, 2.849, 0.207, 0.035, 5.698, 0.062)
      block(arch, m.light, s * 1.214, 5.78, 0.359, 0.12, 0.056, 0.042)
    }
    block(arch, m.ebony, 0, 5.001, 0.045, 2.121, 1.319, 0.136)
    frame(arch, m.ebony, 0, 5.013, 0.173, 1.968, 1.081, 0.069, 0.106)
    block(arch, m.ebony, 0, 5.706, 0.112, 2.76, 0.149, 0.257)
    block(arch, m.ebony, 0, 4.348, -0.339, 2.144, 0.134, 1.053)
  }
  for (const [y, w, h, d] of [
    [9.371, 12, 0.041, 0.057],
    [9.544, 8, 0.114, 0.119],
    [9.889, 10, 0.039, 0.175],
    [10.056, 6, 0.096, 0.313],
  ]) {
    block(g, w === 8 ? m.cream : m.gold, 0, y, d * 0.5 + 0.036, len, h, d)
  }
}
function bay(g, m, x, light) {
  const b = group(g, x, 0, 0.101)
  block(b, m.ebony, 0, 2.786, 0.027, 2.52, 5.5, 0.227)
  for (const [w, h, d] of [
    [2.26, 5.171, 0.167],
    [2.438, 5.341, 0.239],
    [2.51, 5.446, 0.181],
  ])
    frame(b, m.ebony, 0, 2.812, d, w, h, 0.067, 0.085)
  block(b, light ? m.day : m.ebony, 0, 2.758, 0.153, 1.984, 4.879, 0.063)
  block(b, m.ebony, 0, 2.72, 0.237, 0.066, 4.768, 0.094)
  for (const h of [0.853, 2.472, 4.323]) block(b, m.ebony, 0, h, 0.219, 1.918, 0.061, 0.122)
  for (const k of signs) {
    const leaf = group(b, 0.861 * k, 0, 0.19, k * 0.21)
    block(leaf, m.ebony, 0, 2.135, 0.016, 0.297, 3.993, 0.098)
    for (const y of [0.762, 2.685])
      frame(leaf, m.ebony, 0, y, 0.079, 0.201, y < 1 ? 0.95 : 2.628, 0.024, 0.046)
  }
}
function vault(g, m, texture) {
  for (const [i, [x, z, r, len]] of surfaces.entries()) {
    const rail = group(g, x, 0, z, r)
    const door = i === 2 ? null : i === 0 ? 1.82 - C : i === 1 ? P - D / 2 : D / 2 - P
    lining(rail, m, len, door)
    if (i === 1 || i === 3) bay(rail, m, i === 1 ? 6.48 : -6.48, true)
    if (i === 2) for (const w of windows) bay(rail, m, w - C, true)
    if (i === 0) bay(rail, m, C - 1.82, false)
    const photo = detail(texture, 'cove660', 0.04, 0.681, 0.92, 0.113)
    const w = len / 6
    for (let j = 0; j < 6; j++) panel(rail, photo, (j - 2.5) * w, 9.75, 0.157, w + 0.001, 0.482)
    // The three octagons on the west slope are fixed by the March 2025
    // photograph. Bring the long slopes to the same inner rectangle.
    const geo = new T.PlaneGeometry(1, 1, 42, 22)
    const { position, uv } = geo.attributes
    for (let j = 0; j < position.count; j++) {
      const u = uv.getX(j),
        v = uv.getY(j),
        t = v * q
      const rise = 3.034 * Math.sin(t),
        run = 3.079 * (1 - Math.cos(t)) + 0.17
      position.setXYZ(j, (u - 0.5) * (len - 2 * run), 10.016 + rise, run)
      const lo = 0.102 + 0.073 * v,
        hi = 0.898 - 0.084 * v
      uv.setXY(j, lo + (hi - lo) * u, 1 - (0.676 - 0.348 * v - 0.023 * u))
    }
    geo.computeVertexNormals()
    add(rail, geo, m.vault)
    for (const [y, t, h, f] of [
      [13.041, 3.18, 0.209, m.gold],
      [13.183, 3.296, 0.146, m.cream],
      [13.257, 3.449, 0.088, m.gold],
    ])
      block(rail, f, 0, y, t, len - 2 * t + 0.22, h, 0.382)
    for (let j = -5; j <= 5; j++) {
      if (i === 2 || (i === 0 && Math.abs(j) > 3)) continue
      block(rail, m.ebony, j * 0.963, 9.251, 0.159, 0.168, 0.094, 0.246)
    }
    if (i !== 2) block(rail, m.ebony, 0, 9.269, 0.167, i === 0 ? 6.35 : 10.1, 0.038, 0.038)
  }
  // Corner reliefs on the diagonal between adjacent cornices.
  for (const [idx, [x, z, a]] of [
    [0.091, 0.091, 1],
    [W - 0.091, 0.091, -1],
    [W - 0.091, D - 0.091, -3],
    [0.091, D - 0.091, 3],
  ].entries()) {
    const p = group(g, x, 0, z, (a * pi) / 4)
    const size = 1.39
    const geo = new T.PlaneGeometry(size, 2.36, 24, 20)
    const { position, uv } = geo.attributes
    for (let j = 0; j < position.count; j++) {
      const t = uv.getY(j),
        v = uv.getX(j) - 0.5
      const w = 0.2 + 0.8 * Math.pow(Math.sin(pi * (0.99 * t)), 0.544)
      position.setXYZ(
        j,
        v * w * size,
        t * 2.36 + 8.41,
        0.243 + 0.336 * w + 0.331 * t * t - 0.823 * Math.abs(v) * w,
      )
      uv.setXY(j, 0.51 + v * w * 0.91, 0.096 + 0.853 * t)
    }
    add(p, geo, mat({ map: texture('/rooms/corner660' + idx + '.jpg', 832), side: T.DoubleSide }))
    const spine = group(p, 0, 10.22, 0.39)
    const path = new T.CatmullRomCurve3([
      new T.Vector3(0, 0, 0),
      new T.Vector3(0, 1.62, 0.61),
      new T.Vector3(0, 2.54, 1.86),
      new T.Vector3(0, 2.93, 4.27),
    ])
    for (const k of [-1, 0, 1])
      add(spine, new T.TubeGeometry(path, 28, k ? 0.056 : 0.129, 12), k ? m.gold : m.cream, k * 0.141, 0, 0)
  }
  block(g, m.sky, C, 13.408, D / 2, W, 0.227, D)
}
function casework(g, m, texture, entry) {
  const [n, x, z, a, w, d, y, h] = entry
  const b = group(g, x, 0, z, a)
  block(b, m.ebony, 0, 0.084, 0, w, 0.138, d)
  block(b, m.cream, 0, (y + 0.122) * 0.5, 0, w - 0.053, y - 0.122, d - 0.056)
  block(b, m.ebony, 0, h - 0.048, 0, w + 0.01, 0.096, d + 0.01)
  block(b, m.light, 0, h - 0.104, 0, w - 0.093, 0.018, d - 0.093)
  const height = h - 0.179,
    mid = 0.066 + height * 0.5
  for (const k of signs) {
    for (const j of signs)
      block(b, m.ebony, k * (w / 2 - 0.016), mid, j * (d / 2 - 0.016), 0.033, height, 0.033)
    panel(b, m.glass, 0, mid, (k * d) / 2, w - 0.023, height)
    panel(b, m.glass, (k * w) / 2, mid, 0, d - 0.026, height).rotation.y = q
  }
  if (n === 2) {
    block(b, m.shelf, 0, 1.126, 0, w - 0.042, 0.018, d - 0.044)
    for (const k of signs) {
      block(b, m.rim, 0, 1.126, (k * (d - 0.043)) / 2, w - 0.042, 0.017, 0.008)
      block(b, m.rim, (k * (w - 0.041)) / 2, 1.126, 0, 0.009, 0.017, d - 0.043)
      for (const j of signs)
        block(b, m.ebony, k * (w / 2 - 0.044), 1.107, j * (d / 2 - 0.094), 0.071, 0.022, 0.064)
    }
    block(b, m.cream, 0, (y + h - 0.108) / 2, -d * 0.439, w - 0.058, h - y - 0.108, 0.018)
  }
  if (n === 15) block(b, m.cream, 0, (y + h - 0.226) / 2, 0.017, w - 0.124, h - y - 0.226, 0.124)
  if (n === 4) block(b, m.cream, 0, (y + h - 0.22) / 2, 0, w - 0.232, h - y - 0.22, 0.122)
  // Preserve visible parts of the interior only. Each photographed bay
  // has a cabinet or room catalogue link, separate from object selection.
  let face = null
  // Only sample the unobstructed portions of the glass bays. Coordinates
  // refer to AE240023 (1380 × 698) and Tangopaso 163148593 (840 × 630).
  if (n === 4)
    face = panel(
      b,
      detail(texture, 'halle660', 0.766, 0.696, 0.043, 0.106),
      -0.366,
      1.154,
      0.084,
      0.614,
      1.17,
    )
  if (!n) {
    const [photo, rect, width, height] =
      z > 15
        ? ['entry660', [0.435, 0.45, 0.039, 0.109], 0.861, 1.21]
        : z > 14
          ? ['entry660', [0.346, 0.468, 0.017, 0.073], 0.404, 0.91]
          : z > 13.7
            ? ['entry660', [0.322, 0.471, 0.016, 0.073], 0.327, 0.76]
            : z > 13
              ? ['entry660', [0.943, 0.491, 0.016, 0.048], 0.296, 0.463]
              : z > 10
                ? ['entry660', [0.405, 0.449, 0.021, 0.103], 0.38, 0.941]
                : z > 9
                  ? ['halle660', [0.147, 0.735, 0.035, 0.177], 0.236, 0.751]
                  : ['halle660', [0.281, 0.723, 0.035, 0.079], 0.513, 0.858]
    face = panel(b, detail(texture, photo, ...rect), 0, y + height / 2, 0, width, height)
  }
  const id = n ? 'shelf660_' + n : 'floor660'
  const title = n ? ['展柜 ' + n, 'Case ' + n] : ['七壁炉厅展柜', 'Cases in the Seven Fireplaces']
  const link = {
    zone: etruriaZone,
    ref: id,
    id,
    title,
    ramesside: true,
    etruria: true,
    x: x + etruriaOrigin[0],
    z: z + etruriaOrigin[1],
    view: [x + etruriaOrigin[0], z + etruriaOrigin[1]],
  }
  if (face) face.userData.roomCase = link
  const cap = caseCaption([n, 0, 0, 0, Math.min(0.646, w - 0.06)], texture, '660')
  for (const t of signs) {
    const label = panel(b, cap, 0, y - 0.095, t * (d / 2 + 0.008), Math.min(0.624, w - 0.061), 0.105)
    if (t < 0) label.rotation.y = pi
    label.userData.roomCase = link
  }
}
export function etruriaRoom(scene, cuts, texture) {
  const [x, z] = etruriaOrigin
  for (const [u, v, w, d] of etruriaCuts) cuts.push([x + u, z + v, w, d])
  if (!texture) return
  const g = group(scene, x, 0, z)
  const m = Object.fromEntries(
    ['floor', 'clay', 'gold', 'sky', 'cream', 'ebony'].map((k, i) => [
      k,
      etruriaFinish(texture, 'GALLERY_' + ['FLOOR', 'LIME', 'TRIM', 'SKY', 'PAPER', 'DARK'][i]),
    ]),
  )
  m.glass = etruriaFinish(texture, 'GALLERY_GLASS')
  m.rim = mat({ color: 0x789391, transparent: true, opacity: 0.72, depthWrite: false })
  m.shelf = mat({ color: 0xc2d6d8, transparent: true, opacity: 0.15, depthWrite: false })

  m.light = mat({ color: 0xfff8e3 })
  m.day = mat({ color: 0xd6e7fb })
  m.vault = mat({ map: texture('/rooms/cove660.jpg', 1500), side: T.DoubleSide })
  panel(g, m.floor, C, 0.023, D / 2, W, D).rotation.x = -q
  for (const [xx, zz, u, v] of [
    [1.82, -0.888, 2.081, 1.796],
    [-1.32, P, 2.67, 2.211],
    [W + 0.392, P, 0.821, 2.135],
  ])
    panel(g, m.floor, xx, 0.019, zz, u, v).rotation.x = -q
  vault(g, m, texture)
  for (const spec of cases) casework(g, m, texture, spec)
  const [bx, bz, bw, bh] = board
  const sign = group(g, bx, 0, bz, pi)
  block(sign, m.cream, 0, bh / 2, 0, bw, bh, 0.146)
  panel(sign, detail(texture, 'entry660', 0.505, 0.117, 0.378, 0.824), 0, bh / 2, 0.078, bw, bh)
  block(sign, m.ebony, 0, 0.052, 0, bw, 0.084, 0.263)
  const [tx, tz, tw, td] = table
  block(g, m.ebony, tx, 0.894, tz, tw, 0.113, td)
  block(g, m.cream, tx, 0.953, tz, tw - 0.144, 0.013, td - 0.127)
  for (const j of signs) block(g, m.ebony, tx + (j * (tw - 0.155)) / 2, 0.46, tz, 0.155, 0.876, td)
  batch(
    scene,
    Object.values(m).filter((m) => !m.transparent),
  )
}
