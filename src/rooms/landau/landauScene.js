import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, curve } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { bays609, landauCases, landauCuts, landauOrigin, floor609 } from './landau.js'
import { materials609 } from './landauFinish.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1],
  H = 3.21
const rect = (g, m, x, y, z, w, h, l, t, r, b, iw = 940, ih = 634) =>
  mapped(g, m, x, y, z, w, h, [l, t, r, t, r, b, l, b], iw, ih)
function mould(g, m, x, y, z, w, h) {
  frame(g, m.base, x, y, z, w, h, 0.035, 0.019)
  frame(g, m.gold, x, y, z + 0.012, w - 0.024, h - 0.024, 0.014, 0.017)
  frame(g, m.ivory, x, y, z + 0.017, w - 0.061, h - 0.061, 0.018, 0.022)
  frame(g, m.gold, x, y, z + 0.03, w - 0.096, h - 0.096, 0.007, 0.011)
}
function shell(g, m, w, depth, pairs = 1) {
  block(g, m.ivory, 0, H / 2, -0.014, w, H, 0.028)
  block(g, m.ivory, 0, 0.469, depth - 0.026, w, 0.888, 0.068)
  const count = pairs
  for (let i = 0; i < count; i++) {
    const u = w / count,
      x = (i + 0.5) * u - w / 2
    mould(g, m, x, 0.495, depth + 0.022, u - 0.08, 0.657)
  }
  for (const [y, h, d, k] of [
    [0.054, 0.108, 0.028, 'marble'],
    [0.119, 0.018, 0.043, 'base'],
    [0.842, 0.024, 0.031, 'gold'],
    [0.877, 0.04, 0.048, 'marble'],
    [0.906, 0.018, 0.045, 'ivory'],
    [2.92, 0.033, 0, 'gold'],
    [2.971, 0.071, 0.017, 'ivory'],
    [3.02, 0.027, 0.038, 'gold'],
    [3.076, 0.088, 0.056, 'ivory'],
    [3.134, 0.026, 0.076, 'gold'],
    [3.175, 0.073, 0.096, 'ivory'],
  ])
    block(g, m[k], 0, y, (depth + d) / 2, w, h, depth + d)
}
function crest(g, m, x, y, z, w, h) {
  // Both tips meet the upright rails. The middle rises under the
  // applied acanthus from the photographed double doors of OA 12446.
  for (const dir of sign) {
    curve(
      g,
      m.gold,
      [
        [x, y + h, z],
        [x + dir * w * 0.12, y + h * 0.97, z],
        [x + dir * w * 0.32, y + h * 0.35, z],
        [x + dir * w * 0.5, y, z],
      ],
      0.013,
    )
    curve(
      g,
      m.bronze,
      [
        [x, y + h + 0.022, z - 0.004],
        [x + dir * w * 0.29, y + h * 0.62 + 0.023, z - 0.004],
        [x + dir * w * 0.5, y + 0.027, z - 0.004],
      ],
      0.006,
    )
    for (let k = 0; k < 5; k++) {
      const a = k / 4
      bead(
        g,
        m.gold,
        x + dir * (w * 0.425 + 0.027 * Math.sin(a * pi)),
        y + 0.038 - a * 0.105,
        z + 0.009,
        0.008,
        0.032,
        0.009,
      ).rotation.z = dir * (a - 0.6) * 1.52
    }
  }
  bead(g, m.gold, x, y + h - 0.004, z, 0.022, 0.034, 0.012)
}
function mirror(g, m, w, depth = 0.355) {
  shell(g, m, w, depth)
  block(g, m.ivory, 0, 1.91, depth - 0.032, w, 2.01, 0.034)
  panel(g, m.mirror, 0, 1.875, depth, w - 0.113, 1.728)
  mould(g, m, 0, 1.875, depth + 0.013, w - 0.056, 1.796)
  rect(g, m.decor, 0, 2.76, depth + 0.038, w - 0.054, 0.238, 392, 148, 555, 183)
  crest(g, m, 0, 2.673, depth + 0.049, w - 0.086, 0.092)
}
function cabinet(g, m, n) {
  const w = 1.48,
    d = 0.355
  const which = landauCases[n - 1]
  shell(g, m, w, d, 2)
  block(g, m.case, 0, 1.921, 0.009, w, 2.026, 0.016)
  const detail = n === 1 || n === 4
  const photo = n === 2 ? m.dial : n === 3 ? m.left : n === 5 ? m.survey : m.right
  for (const s of sign) {
    block(g, m.cloth, s * 0.722, 1.924, 0.18, 0.036, 2, 0.35)
    const x = s * 0.331
    block(g, m.ivory, s * 0.655, 1.93, d - 0.015, 0.166, 2.049, 0.04)
    rect(g, m.decor, s * 0.655, 1.93, d + 0.012, 0.151, 1.96, 812, 133, 853, 397)
    if (!detail) {
      // Panelling OA 12446 supplies the full panes. Smaller installation
      // views are available separately in the album at their original aspect.
      const p =
        n === 3
          ? s < 0
            ? [152, 171, 210, 380]
            : [251, 171, 309, 380]
          : n === 6
            ? s < 0
              ? [710, 195, 772, 394]
              : [813, 186, 874, 399]
            : null
      if (p) rect(g, photo, x, 1.868, 0.185, 0.55, 1.86, ...p, n === 6 ? 960 : 940, n === 6 ? 647 : 634)
      else if (n === 2) {
        if (s < 0) rect(g, m.dial, x, 1.793, 0.16, 0.545, 1.399, 119, 55, 255, 338, 280, 420)
        else rect(g, m.dialOther, x, 1.79, 0.16, 0.545, 1.42, ...m.dialRegion)
      } else {
        // Lower survey shelf and its companion are represented as two views.
        rect(
          g,
          m.right,
          x,
          2.121,
          0.174,
          0.54,
          1.32,
          ...(s < 0 ? [414, 215, 452, 376] : [462, 215, 502, 379]),
          960,
          647,
        )
        rect(g, m.survey, x, 1.178, 0.191, 0.544, 0.545, s < 0 ? 0 : 195, 0, s < 0 ? 195 : 390, 257, 390, 257)
      }
    }
    if (n === 4)
      rect(
        g,
        m.upper,
        x,
        2.406,
        0.126,
        0.54,
        0.625,
        ...(s < 0 ? [51, 104, 208, 262] : [305, 104, 466, 262]),
        520,
        759,
      )
    const pane = panel(g, m.glass, x, 1.867, d, 0.51, 1.904)
    if (!detail) pane.userData.roomCase = which
    for (const j of sign) {
      const a = x + j * 0.26
      block(g, m.bronze, a, 1.876, d + 0.009, 0.019, 1.906, 0.025)
      block(g, m.gold, a - 0.006 * j, 1.872, d + 0.023, 0.009, 1.822, 0.018)
      block(g, m.ivory, a + 0.019 * j, 1.865, d + 0.006, 0.023, 1.884, 0.031)
    }
    block(g, m.ivory, x, 2.838, d + 0.001, 0.548, 0.17, 0.023)
    const lu = s < 0 ? 135 : 230
    rect(g, m.decor, x, 2.801, d + 0.022, 0.55, 0.22, lu, 133, lu + 96, 169)
    crest(g, m, x, 2.7, d + 0.035, 0.512, 0.111)
    block(g, m.gold, x, 0.947, d + 0.021, 0.528, 0.019, 0.025)
    for (const t of sign) bead(g, m.gold, x + t * 0.247, 0.958, d + 0.038, 0.028, 0.031, 0.021)
  }
  block(g, m.ivory, 0, 1.87, d, 0.096, 1.94, 0.048)
  for (const t of sign) block(g, m.gold, 0.017 * t, 1.87, d + 0.022, 0.008, 1.94, 0.018)
  bead(g, m.bronze, 0.028, 1.624, d + 0.042, 0.023, 0.037, 0.009).userData.roomCase = which
  bead(g, m.dark, 0.028, 1.625, d + 0.05, 0.006, 0.013, 0.003).userData.roomCase = which
  const label = block(g, m.bronze, 0, 0.805, d + 0.027, 0.129, 0.052, 0.018)
  label.userData.roomCase = which
  for (let j = 0; j < n; j++)
    bead(g, m.gold, (j - (n - 1) / 2) * 0.017, 0.805, d + 0.037, 0.004, 0.011, 0.003).userData.roomCase =
      which
  if (n === 4)
    rect(g, m.upper, -0.333, 1.82, 0.122, 0.491, 0.492, 54, 306, 209, 462, 520, 759).userData.roomCase = which

  for (const h of n === 1
    ? [1.298]
    : n === 4
      ? [1.552, 2.085]
      : n === 2 || n === 6
        ? [1.463]
        : n === 3
          ? [1.475]
          : [1.45]) {
    block(g, m.cloth, 0, h - 0.014, 0.158, 1.418, 0.027, 0.31)
    block(g, m.base, 0, h - 0.026, 0.318, 1.419, 0.011, 0.025)
  }
  // The softly lit numbered plaque below the window is a separate
  // case shortcut, leaving all the instrument silhouettes selectable.
  const bulb = block(g, m.dark, 0, 3.135, 0.485, 0.048, 0.066, 0.105)
  bulb.rotation.x = 0.5
}
function wall609(g, m, width) {
  shell(g, m, width, 0.37)
  block(g, m.ivory, 0, 1.92, 0.308, width, 2.016, 0.128)
}
function door(g, m, w) {
  const h = 2.595
  block(g, m.ivory, 0, 2.904, 0.153, w, H - h, 0.34)
  for (const s of sign) {
    block(g, m.ivory, s * (w / 2 - 0.018), h / 2, 0.137, 0.041, h, 0.374)
    block(g, m.gold, s * (w / 2 - 0.047), h / 2, 0.336, 0.014, h, 0.02)
  }
  for (const z of [0.03, 0.33]) block(g, m.gold, 0, h, z, w, 0.019, 0.03)
}
function library(g, m) {
  const w = 1.69
  mirror(g, m, w, 0.077)
  for (const s of sign) {
    const bay = group(g, s * 1.849, 0, 0)
    block(bay, m.ivory, 0, H / 2, 0, 2.012, H, 0.059)
    // The library grilles occupy shallow, arched reveals.
    for (let k = 0; k < 30; k++) {
      const x = (k - 14.5) * 0.05
      const h = 1.946 + 0.29 * Math.sqrt(1 - (x / 0.772) ** 2)
      block(bay, k % 2 ? m.silk : m.base, x, h / 2 + 0.114, 0.043, 0.05, h, 0.044)
      block(bay, m.gold, x - 0.025, h / 2 + 0.114, 0.074, 0.007, h, 0.021)
    }
    for (let j = 0; j < 4; j++) block(bay, m.gold, 0, 0.35 + j * 0.498, 0.08, 1.54, 0.035, 0.039)
    for (const r of [-0.773, 0, 0.773]) {
      block(bay, m.gold, r, 1.22, 0.082, 0.039, 2.246, 0.041)
      block(bay, m.base, r, 1.22, 0.108, 0.008, 2.246, 0.009)
    }
    for (const j of sign) {
      block(bay, m.ivory, j * 0.879, 1.54, 0.087, 0.193, 3.082, 0.117)
      mould(bay, m, j * 0.879, 1.362, 0.151, 0.17, 2.438)
    }
    for (const [y, a, b] of [
      [2.03, 0.756, 0.316],
      [2.218, 0.868, 0.681],
    ]) {
      const pts = Array.from({ length: 25 }, (_, i) => [
        Math.cos((i * pi) / 24) * a,
        y + Math.sin((i * pi) / 24) * b,
        0.142,
      ])
      curve(bay, m.gold, pts, 0.02, 44)
    }
    const oval = add(bay, new T.TorusGeometry(0.197, 0.014, 6, 36), m.gold, 0, 2.62, 0.066)
    oval.scale.y = 1.178
    for (const k of [3.014, 3.111]) block(bay, m.gold, 0, k, 0.106, 2.025, 0.023, 0.077)
    for (const j of sign) bead(bay, m.bronze, 0.061 * j, 1.173, 0.136, 0.023, 0.023, 0.033)
  }
}
// When both apertures are outside the frustum, all visible geometry is
// inside the library envelope. Keep the adjacent salons on views through doors.
const openings = [
  [4.825, 6.225, -0.05],
  [4.825, 6.485, 5.32],
].map(
  ([l, r, z]) =>
    new T.Box3(
      new T.Vector3(landauOrigin[0] + l, 0, landauOrigin[1] + z),
      new T.Vector3(landauOrigin[0] + r, 2.72, landauOrigin[1] + z + 0.46),
    ),
)
const frustum = new T.Frustum(),
  cameraMatrix = new T.Matrix4()
export function libraryEnclosed(camera) {
  frustum.setFromProjectionMatrix(
    cameraMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  return !openings.some((door) => frustum.intersectsBox(door))
}
export function landauRoom(scene, cuts, texture) {
  const [x, z] = landauOrigin
  for (const [a, b, w, d] of landauCuts) cuts.push([x + a, z + b, w, d])
  if (!texture) return
  const root = new T.Group(),
    m = materials609(texture)
  const paint = (file, limit = 1440, col = 0xffffff) => mat({ map: texture(file, limit), color: col })
  m.decor = paint('/art/2216s.jpg')
  m.left = paint('/art/2216.jpg', 1500)
  m.left.color.multiplyScalar(2.04)
  m.right = paint('/views/cl010490418-1.jpg', 1500)
  m.dial = paint('/rooms/dial609.jpg', 960)
  m.dialOther = paint('/rooms/dialEast609.jpg', 960)
  m.dialRegion = [45, 0, 367, 567, 400, 600]
  m.upper = paint('/rooms/optic609.jpg', 960)
  m.survey = paint('/rooms/survey609.jpg', 960)
  // The wall sculpture and the visible clock are built separately below.
  panel(root, m.oak, 3.835, 0, 2.86, 7.671, 5.727).rotation.x = -q
  panel(root, m.ceiling, 3.835, H, 2.86, 7.671, 5.73).rotation.x = q
  bays609.forEach(([s, t, a], i) => cabinet(group(root, s, 0, t, a), m, i + 1))
  // A projecting return and a recessed mirror on each long wall.
  for (const side of sign) {
    const north = side < 0,
      az = north ? 0 : pi,
      t = north ? 0.05 : 5.67
    mirror(group(root, 2.73, 0, t, az), m, 1.034)
    const border = north ? 6.175 : 6.435
    door(group(root, (4.875 + border) * 0.5, 0, t, az), m, border - 4.875)
    wall609(group(root, 4.8, 0, t, az), m, 0.152)
    const other = group(root, (7.669 + border) * 0.5, 0, t, az)
    wall609(other, m, 7.669 - border)
    mould(other, m, 0, 1.891, 0.378, 7.669 - border - 0.175, 1.837)
    const corner = group(root, 0.393, 0, north ? 0.335 : 5.385, north ? q / 2 : pi - q / 2)
    mirror(corner, m, 0.504, 0.27)
  }
  mirror(group(root, 0.05, 0, 2.86, q), m, 1.521, 0.082)
  library(group(root, 7.62, 0, 2.86, -q), m)
  for (const s of sign) block(root, m.marble, 0.355, 1.49, 2.86 + 0.783 * s, 0.62, 2.99, 0.082)
  // Floor vitrine for the creation clock and clear housing for the table.
  for (const [a, b, w, d, h] of [
    [0.737, 2.86, 1.052, 1.066, 2.379],
    [7.104, 2.86, 0.846, 1.214, 1.076],
  ]) {
    const clock = a < 2,
      y = clock ? 0.727 : 0.041
    block(root, m.dark, a, 0.019, b, w + 0.033, 0.036, d + 0.033)
    if (clock) {
      for (let j = 0; j < 17; j++) {
        const t = j / 17,
          k = 0.983 - 0.062 * Math.sin(pi * t)
        block(root, m.marble, a, 0.067 + t * 0.619, b, w * k, 0.041, d * k)
      }
      block(root, m.marble, a, 0.695, b, w + 0.046, 0.079, d + 0.053)
      block(root, m.bronze, a, 0.761, b, w, 0.058, d)
    }
    for (const s of sign) {
      panel(root, m.glass, a, (h + y) / 2, b + (s * d) / 2, w, h - y).rotation.y = s === 1 ? 0 : pi
      panel(root, m.glass, a + (s * w) / 2, (h + y) / 2, b, d, h - y).rotation.y = s * q
      for (const t of sign)
        block(root, m.steel, a + (s * w) / 2, (h + y) / 2, b + (t * d) / 2, 0.004, h - y, 0.004)
    }
    panel(root, m.glass, a, h, b, w, d).rotation.x = -q
  }
  const links = []
  root.traverse((o) => {
    if (o.userData.roomCase) links.push(o)
  })
  for (const o of links) o.material = o.material.clone()
  batch(
    root,
    Object.values(m).filter((v, i, list) => v.isMaterial && !v.transparent && i === list.indexOf(v)),
  )
  root.position.set(x, floor609, z)
  scene.add(root)
}
