import * as T from 'three'
import { add, plane, group, box, batch, mat } from '../../core/scene.js'
import { writingOrigin, furniture, scribes, writingCases } from './scribes.js'
import { writingFinish } from './scribeFinish.js'

const half = Math.PI / 2,
  dark = 0x241e1c,
  metal = 0x242428,
  rust = 0xc77457
function block(g, m, x, y, z, w, h, d) {
  return add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
}
function fabric(g, m) {
  const ash = m.MASONRY
  const skin = (s, t, a, d, y = 0, H = 8.22) => block(g, ash, s, (H + y) / 2, t, a, H - y, d)
  block(g, m.PAVE, 2.707, -0.037, -1.859, 9.48, 0.089, 11.08)
  skin(2.704, -7.401, 9.5, 0.193)
  skin(-2.082, -1.793, 0.202, 6.5)
  skin(-2.082, -1.817, 0.201, 11.09, 3.84)
  skin(0.525, 3.727, 5.098, 0.156)
  skin(6.379, 3.727, 2.132, 0.156)
  skin(4.196, 3.727, 2.245, 0.156, 3.856)
  skin(7.481, -4.379, 0.211, 5.909)
  skin(7.481, 2.243, 0.211, 2.829)
  // Spring line in CD201329, just above the midpoint of the jamb.
  const r = 1.13,
    spring = 2.375
  const edge = new T.Shape()
  edge.moveTo(-r, 0)
  for (let i = 1; i <= 48; i++)
    edge.lineTo(-r * Math.cos((i * Math.PI) / 48), r * Math.sin((i * Math.PI) / 48))
  edge.lineTo(r, 5.85)
  edge.lineTo(-r, 5.85)
  edge.closePath()
  add(
    g,
    new T.ExtrudeGeometry(edge, { depth: 0.666, bevelEnabled: false }),
    ash.clone(),
    7.371,
    spring,
    -0.299,
    half,
  )
  for (const [t, b] of [
    [-4.374, 5.94],
    [2.251, 2.826],
  ]) {
    box(g, 7.348, 0.064, t, 0.067, 0.126, b, 0xad937c)
  }
  box(g, 2.688, 0.06, -7.269, 9.42, 0.122, 0.092, 0xa28c72)
  box(g, -1.956, 0.064, -1.796, 0.062, 0.126, 6.483, 0xb29b80)
  for (const [s, a] of [
    [0.525, 5.1],
    [6.379, 2.132],
  ])
    box(g, s, 0.062, 3.618, a, 0.121, 0.071, 0xaf9b82)
  for (const [s, t, a, d] of [
    [7.788, -0.299, 0.844, 2.241],
    [4.194, 3.87, 2.19, 0.494],
    [-2.523, -6.282, 1.017, 2.208],
    [-2.523, 2.57, 1.017, 2.108],
  ]) {
    box(g, s, -0.001, t, a, 0.024, d, 0xc6b69a)
  }
  skin(2.709, -1.865, 9.45, 11.068, 8.19, 8.27)
  // Diffusing blind and its recessed stone reveal.
  const u = 5.615
  for (const k of [-1, 1]) skin(u + k * 1.271, -7.21, 0.416, 0.37)
  box(g, u, 0.941, -7.054, 2.16, 0.112, 0.528, 0xe1c6a4)
  add(g, plane(2.133, 5.742), m.SCREEN, u, 3.814, -7.122)
  box(g, u, 1.042, -7.038, 2.135, 0.043, 0.084, 0x968a72)
  box(g, u, 4.573, -7.034, 2.135, 0.081, 0.154, 0xa69982)
  for (const k of [-1, 1]) box(g, u + k * 1.072, 3.824, -7.032, 0.046, 5.686, 0.167, 0xaa9780)
  // Position of the small illuminated sign immediately left of the east arch.
  box(g, 7.31, 2.153, -1.699, 0.113, 0.153, 0.269, metal)
  box(g, 7.247, 2.153, -1.699, 0.017, 0.118, 0.229, 0x679942)
  for (const [s, y, w, h] of [
    [-0.044, 0.006, 0.049, 0.084],
    [0.012, 0.003, 0.062, 0.014],
    [0.043, 0.005, 0.024, 0.04],
  ])
    box(g, 7.236, 2.153 + y, -1.699 + s, 0.005, h, w, 0xf9ffe2)
}
function badge(g, x, y, z, w, angle = 0) {
  const a = group(g, x, y, z, angle)
  a.rotation.order = 'YXZ'
  a.rotation.x = -0.134
  box(a, 0, 0.005, 0, w, 0.009, 0.052, 0xf1dfbe)
  for (let j = 0; j < 3; j++)
    box(a, -w * 0.047, 0.011, -0.012 + j * 0.009, w * (j ? 0.716 : 0.484), 0.002, 0.0025, 0x8e7964)
}
function lamp(g, x, y, z, w, d) {
  box(g, x, y, z, w, 0.068, d, metal)
  box(g, x, y - 0.036, z, w - 0.013, 0.009, d - 0.018, 0x928e76)
  box(g, x, y - 0.041, z, w - 0.025, 0.005, d - 0.034, 0xffefc4)
}
function furnitureAt(g, m, n, tex) {
  const [s, t, w, d, h, b] = furniture[n]
  const a = group(g, s, 0, t)
  if (n === 7) {
    box(a, 0, h / 2, 0, w, h, d, metal)
    box(a, 0, h - 0.012, 0, w + 0.026, 0.024, d + 0.016, 0x34323a)
    for (const k of [-1, 1]) box(a, 0.247 * k, 0.993, -0.106, 0.034, 0.039, 0.169, 0x514c4a)
    box(a, -0.596, 1.087, -0.194, 0.304, 0.269, 0.012, 0xbfb6a6)
    for (let j = 0; j < 8; j++)
      box(
        a,
        -0.601,
        1.18 - 0.021 * j,
        -0.186,
        j === 0 ? 0.125 : 0.221,
        j === 0 ? 0.008 : 0.003,
        0.003,
        0x6a5c51,
      )
    return
  }
  const solid = n === 5,
    rot = n === 6
  const u = group(a, 0, 0, 0, rot ? -half : 0)
  const L = rot ? d : w,
    D = rot ? w : d
  if (solid) box(u, 0, (h - 0.076) / 2, 0, L - 0.017, h - 0.076, D - 0.017, dark)
  else
    for (const k of [-1, 1]) {
      const x = (L / 2 - 0.077) * k
      box(u, x, (h - 0.083) / 2, 0, 0.098, h - 0.083, D - 0.035, dark)
      box(u, x, 0.025, 0, 0.111, 0.034, D - 0.04, 0x100e10)
      box(u, x, h - 0.14, 0, 0.123, 0.071, D - 0.034, metal)
    }
  box(u, 0, h - 0.047, 0, L + 0.018, 0.093, D + 0.018, metal)
  block(u, m.SHELF, 0, h - 0.008, 0, L - 0.019, 0.016, D - 0.02)
  for (const dir of [-1, 1]) {
    add(u, plane(L, b), m.GLASS, 0, h + b / 2, (dir * D) / 2, dir === 1 ? 0 : Math.PI)
    add(u, plane(D, b), m.GLASS, (dir * L) / 2, h + b / 2, 0, dir * half)
    for (const k of [-1, 1]) box(u, (dir * L) / 2, h + b / 2, (k * D) / 2, 0.004, b, 0.004, 0x6a806e)
    box(u, 0, h + b, (dir * D) / 2, L + 0.012, 0.024, 0.026, metal)
    box(u, (dir * L) / 2, h + b, 0, 0.023, 0.024, D, metal)
    lamp(u, 0, h + b + 0.038, dir * (D / 2 - 0.068), L - 0.028, 0.106)
  }
  add(u, plane(L, D), m.GLASS, 0, h + b + 0.002, 0).rotation.x = -half
  for (const v of scribes.filter((v) => v.number === n)) {
    if (v.stand > 0) {
      const wide = v.id === 1761 || v.id === 1770
      const width = wide ? v.fw + 0.022 : Math.max(0.096, v.fw + 0.035)
      const depth = wide ? v.modelDepth + 0.02 : Math.max(0.092, v.modelDepth + 0.025)
      const pedestal = box(
        a,
        v.s - s,
        v.base - v.stand / 2,
        v.t - t,
        width,
        v.stand,
        depth,
        v.id === 1767 ? metal : rust,
      )
      pedestal.rotation.y = v.angle
    }
  }
  if (n === 2) {
    for (const x of [-0.785, -0.548, -0.259, 0.176, 0.427, 0.722]) badge(u, x, h, -0.326, 0.202, Math.PI)
    for (const x of [-0.716, -0.388, 0.042, 0.372, 0.686]) badge(u, x, h, 0.335, 0.213)
    for (const z of [-0.076, 0.076]) box(u, 0.695, h + 0.094, -0.195 + z, 0.005, 0.169, 0.004, 0x413c33)
  } else if (n === 1 || n === 5) badge(u, 0.195, h, 0.285, 0.204)
  if (n === 6) {
    // The narrow strip of objects and mounts in the museum
    // photograph is selectable as one case. No assignment to individual weights.
    const p = plane(0.911, 0.405),
      uv = p.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (1962 + uv.getX(i) * 222) / 2200, 1 - (805 - uv.getY(i) * 99) / 1469)
    add(u, p, mat({ side: T.DoubleSide, map: tex('/rooms/writing335.jpg', 2048) }), 0, h + 0.203, 0.008)
  }
}
export function writingRoom(scene, cuts, tex) {
  const [x, z] = writingOrigin
  for (const [s, t, w, d] of Object.values(furniture)) cuts.push([x + s, z + t, w * 0.5, d * 0.5])
  cuts.push([x + 5.615, z - 7.247, 1.483, 0.226])
  if (!tex) return
  const g = group(scene, x, 0, z)
  const m = Object.fromEntries(
    ['MASONRY', 'GLASS', 'SCREEN', 'SHELF', 'PAVE'].map((k) => [k, writingFinish(tex, k)]),
  )
  fabric(g, m)
  for (const n of [1, 2, 5, 6, 7]) furnitureAt(g, m, n, tex)
  batch(scene, Object.values(m))
}
export function writingTargets(scene) {
  const [x, z] = writingOrigin
  return writingCases
    .filter((c) => c.view)
    .map((c) => {
      const [s, t, w, d, h, b] = furniture[c.number]
      const weight = c.number === 6
      const mesh = add(
        scene,
        new T.BoxGeometry(w, weight ? b + 0.109 : c.number === 7 ? h : 0.13, d),
        mat({ visible: false, transparent: true }),
        x + s,
        weight ? h + (b - 0.109) / 2 : c.number === 7 ? h * 0.5 : h - 0.067,
        z + t,
      )
      mesh.userData.cabinet = c
      mesh.userData.overview = true
      return mesh
    })
}
