import { label } from '../egypt/egyptLabel.js'
import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import { naqadaOrigin, naqada, cabinets, stands, naqadaSets } from './naqada.js'
import { finish633 } from './naqadaFinish.js'
const [X, Z] = naqadaOrigin
const pi = Math.PI,
  sides = [-1, 1]
const signs = {
  2: '2. Palettes à fard décorées en bas-relief',
  3: '3. Palettes à fard et petite sculpture',
}
function shell(g, m) {
  panel(g, m.floor, 0.065, 0.009, -2.79, 10.78, 5.35).rotation.x = -pi / 2
  panel(g, m.floor, 1.17, 0.009, -7.46, 2.72, 3.99).rotation.x = -pi / 2
  panel(g, m.floor, 0, 0.009, 0.22, 2.658, 0.66).rotation.x = -pi / 2
  panel(g, m.ceiling, 0.065, 4.903, -2.78, 10.78, 5.36).rotation.x = pi / 2
  panel(g, m.ceiling, 1.17, 4.903, -7.45, 2.72, 3.98).rotation.x = pi / 2
  // Offset return towards the north landing; the southern passage is on axis.
  for (const [x0, x1] of [
    [-5.312, -0.265],
    [2.606, 5.44],
  ]) {
    block(g, m.wall, (x0 + x1) / 2, 2.453, -5.422, x1 - x0, 4.906, 0.087)
    block(g, m.bronze, (x0 + x1) / 2, 0.066, -5.36, x1 - x0, 0.135, 0.032)
  }
  for (const [x0, x1] of [
    [-0.25, -0.135],
    [2.51, 2.597],
  ])
    block(g, m.wall, (x0 + x1) / 2, 2.45, -7.436, x1 - x0, 4.9, 4.03)
  for (const s of sides) {
    const x = s > 0 ? 5.397 : -5.268
    block(g, m.wall, x, 2.45, -2.78, 0.074, 4.9, 5.292)
    block(g, m.bronze, x - s * 0.05, 0.061, -2.78, 0.036, 0.127, 5.292)
    const light = group(g, x - s * 0.056, 3.16, -2.15, (-s * pi) / 2)
    block(light, m.edge, 0, 0, 0, 0.212, 0.197, 0.036)
    block(light, m.strip, 0, 0.013, 0.021, 0.174, 0.113, 0.008)
    block(light, m.case, 0, -0.069, 0.021, 0.182, 0.038, 0.01)
    // Illuminated aperture above the embedded cases, and the door reveals.
    const centre = 3.347 * s
    block(g, m.wall, centre, 3.802, -0.399, 4.04, 2.204, 0.48)
    block(g, m.wall, centre, 0.534, -0.397, 4.04, 0.79, 0.474)
    block(g, m.bronze, centre, 0.071, -0.297, 4.044, 0.141, 0.271)
    block(g, m.wall, s * 1.466, 1.816, -0.397, 0.275, 1.78, 0.474)
    block(g, m.wall, s * 5.01, 1.816, -0.393, 0.607, 1.78, 0.457)
    block(g, m.back, s * 3.154, 1.815, -0.181, 3.114, 1.78, 0.036)
    block(g, m.wall, s * 1.418, 2.448, -0.077, 0.181, 4.895, 1.069)
    block(g, m.panel, s * 1.386, 2.448, -0.623, 0.116, 4.895, 0.043)
    block(g, m.strip, s * 3.15, 2.693, -0.469, 2.968, 0.013, 0.056)
  }
  block(g, m.edge, -1.824, 3.276, -0.67, 0.427, 0.264, 0.041)
  label(g, m, '633', -1.824, 3.276, -0.692, 0.417, 0.256, true)
}
function panes(g, m, x, z, b, t, w, d) {
  const y = (b + t) / 2
  for (const s of sides) {
    panel(g, m.glass, x, y, z + (s * d) / 2, w, t - b)
    panel(g, m.glass, x + (s * w) / 2, y, z, d, t - b).rotation.y = pi / 2
    block(g, m.rim, x, t, z + (s * d) / 2, w, 0.009, 0.009)
    block(g, m.rim, x + (s * w) / 2, t, z, 0.009, 0.009, d)
    for (const a of sides) block(g, m.rim, x + (a * w) / 2, y, z + (s * d) / 2, 0.006, t - b, 0.006)
  }
  panel(g, m.glass, x, t, z, w, d).rotation.x = pi / 2
}
function freestanding(g, m, [n, x, z, w, d, top]) {
  const small = n === 1
  block(g, m.rubber, x, 0.037, z, w - 0.072, 0.063, d - 0.031)
  block(g, m.case, x, 0.169, z, w, 0.218, d)
  block(g, m.edge, x, 0.277, z, w - 0.095, 0.012, d - 0.052)
  const width = w - (small ? 0.211 : 0.222),
    depth = d - 0.043
  panes(g, m, x, z, 0.283, top, width, depth)
  for (const a of small ? [0] : [-1, 0, 1]) {
    const xx = x + a * (width / 2 - 0.035)
    block(g, m.case, xx, top + 0.025, z, 0.077, 0.042, depth - 0.01)
    block(g, m.strip, xx, top - 0.001, z, 0.048, 0.006, depth - 0.016)
  }
  // Low rails and the thin paper inventory slips on the foot of the glass.
  block(g, m.edge, x, 0.212, z - d / 2 - 0.007, width, 0.122, 0.019)
  if (!small) {
    const count = n === 3 ? 6 : 3
    for (let j = 0; j < count; j++) {
      const u = x + width * 0.78 * ((j + 0.5) / count - 0.5)
      block(g, m.ivory, u, 0.287, z - d * 0.277, 0.157, 0.002, 0.089)
      for (let k = 0; k < 5; k++)
        block(
          g,
          m.edge,
          u - 0.009,
          0.2883,
          z - d * 0.277 + 0.018 - k * 0.009,
          0.1 - 0.008 * (k % 3),
          0.0006,
          0.0018,
        )
    }
    label(g, m, signs[n], x + width / 2 - 0.527, top - 0.099, z - depth / 2 - 0.005, 0.944, 0.074)
  }
}
function standsAndClips(g, m) {
  for (const [n, x, z, w, d, h] of stands)
    if (n !== 3) block(g, m.ivory, x, (h + 0.284) / 2, z, w, h - 0.284, d)
  for (const w of naqada) {
    const { number: n, u: x, d: z, foot } = w
    if (n === 6 || w.id === 2682) continue
    if (n === 3 && foot < 1) {
      block(g, m.mount, x, foot + 0.018, z + 0.015, 0.016, 0.022, 0.035)
      continue
    }
    const start = n === 1 ? 1.201 : n === 2 ? 1.18 : 1.198
    const pin = w.id === 2672 ? x + 0.018 : x
    block(g, m.mount, pin, (start + foot) / 2, z, 0.008, foot - start + 0.003, 0.007)
    block(g, m.mount, pin, start + 0.0015, z, 0.036, 0.003, 0.024)
    const bracket = w.fw * 0.57
    block(g, m.mount, pin, foot - 0.001, z, bracket, 0.003, w.meshDepth + 0.004)
    for (const sign of sides) {
      const hook = block(
        g,
        m.mount,
        pin + (sign * bracket) / 2,
        foot + 0.007,
        z,
        0.003,
        0.019,
        w.meshDepth + 0.004,
      )
      hook.rotation.z = -sign * 0.3
    }
  }
}
// Neighbours that cannot be assigned an inventory number from CD201287
// alone. The silhouettes keep a shared case target, including from the side.
function smallObjects(art, m, photo) {
  for (const [n, x, z, w, d, h] of stands)
    if (n === 3) block(art, m.ivory, x, (h + 0.284) / 2, z, w, h - 0.284, d)
  const points = [
    [0, 0.4],
    [0.09, 0.43],
    [0.24, 0.18],
    [0.45, 0.035],
    [0.64, 0.02],
    [0.82, 0.21],
    [0.95, 0.49],
    [0.98, 0.68],
    [0.86, 0.82],
    [0.68, 0.95],
    [0.46, 0.975],
    [0.25, 0.83],
    [0.1, 0.62],
    [0, 0.72],
  ]
  for (const [l, t, r, b] of [
    [179, 756, 226, 784],
    [233, 758, 277, 784],
    [440, 761, 481, 783],
    [482, 758, 528, 783],
  ]) {
    const x = 0.073 + (1108 - (l + r) * 0.5) / 257.6,
      w = (r - l - 1) / 257.6,
      h = (b - t) / 257.6
    const shape = new T.Shape(points.map(([u, v]) => new T.Vector2((0.5 - u) * w, (1 - v) * h)))
    const geo = new T.ExtrudeGeometry(shape, { depth: 0.009, bevelEnabled: false })
    const { position, uv } = geo.attributes
    for (let j = 0; j < uv.count; j++)
      uv.setXY(
        j,
        ((l + r) * 0.5 - 0.79 * position.getX(j) * 257.6) / 2200,
        1 - (b - 3 - 0.79 * position.getY(j) * 257.6) / 1428,
      )
    add(art, geo, photo, x, 1.258, -3.545)
    block(art, m.mount, x, 1.23, -3.54, 0.008, 0.064, 0.008)
  }
  for (const [x, h, r] of [
    [3.127, 0.062, 0.012],
    [3.062, 0.082, 0.012],
    [2.991, 0.108, 0.016],
    [2.84, 0.045, 0.015],
    [2.774, 0.031, 0.017],
  ]) {
    const rows = [
      [0.64, 0],
      [0.77, 0.19],
      [0.68, 0.51],
      [1, 0.7],
      [0.77, 0.77],
      [0.41, 0.795],
      [0.55, 0.94],
      [0.29, 0.99],
      [0, 1],
    ]
    add(
      art,
      new T.LatheGeometry(
        rows.map(([a, b]) => new T.Vector2(a * r, b * h)),
        16,
      ),
      m.bone,
      x,
      0.748,
      -3.543,
    )
  }
}
function shelfObjects(art, m, photo, n, x) {
  // Approximate projected bounds in the 2200 px photograph. Separate
  // front and back rows at the lower level, like the overlapping outlines.
  const bowl = [
    [0.35, 0],
    [0.65, 0.17],
    [0.95, 0.43],
    [1, 0.66],
    [0.93, 0.82],
    [0.66, 0.94],
    [0.68, 0.98],
    [0.62, 1],
    [0.5, 0.975],
    [0.45, 0.88],
    [0, 0.83],
  ]
  const flask = [
    [0.37, 0],
    [0.51, 0.08],
    [0.85, 0.4],
    [1, 0.63],
    [0.95, 0.79],
    [0.62, 0.94],
    [0.63, 1],
    [0.48, 1],
    [0.43, 0.89],
    [0, 0.81],
  ]
  const centre = n === 6 ? 1422 : 812
  function pot(l, t, r, b, z, profile = bowl, wide = 1, tilt = 0) {
    const scale = n === 6 ? 135 : 130,
      radius = ((r - l) * 0.5) / scale,
      h = (b - t) / scale
    const geo = new T.LatheGeometry(
      profile.map(([a, b]) => new T.Vector2(a * radius, (b - 0.5) * h)),
      28,
    )
    const { position, uv } = geo.attributes
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        ((l + r) / 2 - position.getX(i) * 0.77 * scale) / 2200,
        1 - ((b + t) * 0.5 - position.getY(i) * 0.85 * scale) / 1428,
      )
    const base = b > 740 ? 0.991 : 1.348
    geo.scale(1, 1, wide)
    geo.rotateZ(tilt)
    geo.computeBoundingBox()
    add(art, geo, photo, x + (centre - (l + r) * 0.5) / scale, base - geo.boundingBox.min.y, z)
  }
  if (n === 6) {
    pot(1358, 696, 1377, 722, -0.368, flask)
    pot(1382, 701, 1400, 722, -0.372)
    pot(1407, 703, 1425, 722, -0.379)
    pot(1434, 710, 1445, 722, -0.376)
    pot(1430, 717, 1435, 722, -0.389, bowl, 0.65, 0.54)
    pot(1451, 705, 1462, 722, -0.355, flask)
    pot(1469, 704, 1485, 722, -0.401)
    pot(1349, 748, 1361, 775, -0.349, flask)
    pot(1362, 743, 1394, 775, -0.34)
    pot(1366, 768, 1372, 776, -0.532)
    pot(1380, 765, 1391, 776, -0.521)
    pot(1397, 759, 1422, 776, -0.391)
    pot(1430, 768, 1440, 776, -0.484)
    pot(1439, 761, 1451, 776, -0.341)
    // E 24732 sits behind the lower vessel at the right.
    pot(1477, 759, 1496, 776, -0.484, bowl, 0.86, 0.83)
  } else {
    pot(756, 749, 773, 776, -0.364, flask)
    for (const [u, h, w, z] of [
      [804, 6, 8, -0.337],
      [821, 6, 8, -0.337],
      [848, 4, 4, -0.452],
      [860, 3, 5, -0.47],
      [871, 8, 5, -0.458],
      [880, 5, 6, -0.474],
    ])
      pot(u - w * 0.5, 776 - h, u + w * 0.5, 776, z)
    pot(849, 713, 853, 721, -0.381, flask)
    pot(872, 716, 879, 721, -0.37)
  }
}
function grouped(scene, g, m, tex) {
  const photo = m.surface(tex('/rooms/naqadaCD201287.jpg', 2200))
  for (const site of naqadaSets) {
    const n = site.number
    const [, x, z, w, d, top] = cabinets.find((c) => c[0] === n)
    const art = new T.Group()
    if (n === 3) smallObjects(art, m, photo)
    else {
      block(g, m.edge, x, 0.958, z, w, 0.063, d)
      block(g, m.edge, x, top, z, w, 0.021, d)
      block(g, m.strip, x, top - 0.016, z + 0.031, w - 0.039, 0.008, 0.144)
      panel(g, m.glass, x, 1.344, z, w, d - 0.008).rotation.x = pi / 2
      block(g, m.rim, x, 1.343, z - d * 0.5 + 0.009, w, 0.006, 0.008)
      panes(g, m, x, z, 0.99, top, w - 0.012, d - 0.006)
      shelfObjects(art, m, photo, n, x)
      block(art, m.panel, x, 1.68, z + 0.187, w - 0.029, 1.381, 0.033)
    }
    batch(art, [m.ivory, m.mount, m.bone, photo])
    art.traverse((o) => {
      if (o.isMesh) o.userData.roomCase = site
    })
    art.position.set(X, 0, Z)
    scene.add(art)
  }
}
export function naqadaRoom(scene, cuts, texture) {
  for (const [, x, z, w, d] of cabinets) cuts.push([X + x, Z + z, w * 0.5, d * 0.5])
  for (const s of sides) cuts.push([X + s * 3.35, Z - 0.342, 2.032, 0.31])
  if (!texture) return
  const m = finish633(texture)
  const g = new T.Group()
  shell(g, m)
  for (const c of cabinets) if (c[0] < 6) freestanding(g, m, c)
  standsAndClips(g, m)
  grouped(scene, g, m, texture)
  batch(g, [
    m.wall,
    m.back,
    m.floor,
    m.ceiling,
    m.case,
    m.edge,
    m.glass,
    m.strip,
    m.mount,
    m.rim,
    m.ivory,
    m.bronze,
    m.rubber,
    m.panel,
  ])
  g.traverse((o) => {
    if (o.material === m.glass) {
      o.raycast = () => {}
      o.renderOrder = 4
    }
  })
  g.position.set(X, 0, Z)
  scene.add(g)
}
