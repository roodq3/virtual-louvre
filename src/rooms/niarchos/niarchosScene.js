import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { niarchosOrigin, niarchosCuts, mid, floor605 } from './niarchos.js'
import { finish } from './niarchosFinish.js'
const pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1]
// North, west, south, east. Coordinates run left to right when facing the wall.
function wall(g, m, w, doors, windows = false) {
  const left = -w * 0.5
  const head = 3.71
  let last = left
  for (const centre of [...doors, w * 0.5 + 1.365]) {
    const end = centre - 1.365,
      span = end - last,
      x = (last + end) / 2
    block(g, m.navy, x, 3.08, 0, span, 6.16, 0.055)
    block(g, m.slate, x, 0.117, 0.054, span, 0.234, 0.079)
    for (let i = 1; i < span / 1.8; i++) block(g, m.navy, last + 1.8 * i, 3.13, 0.037, 0.025, 5.78, 0.043)
    if (centre > w / 2) break
    block(g, m.navy, centre, (6.16 + head) / 2, 0, 2.731, 6.16 - head, 0.055)
    for (const dir of sides) {
      block(g, m.stone, centre + dir * 1.436, head * 0.5, 0.034, 0.144, head, 0.138)
      block(g, m.gilt, centre + dir * 1.39, head * 0.5, 0.107, 0.018, head, 0.018)
    }
    block(g, m.stone, centre, head + 0.08, 0.033, 3.012, 0.16, 0.14)
    block(g, m.gilt, centre, head + 0.034, 0.109, 2.81, 0.017, 0.016)
    last = centre + 1.365
  }
  if (windows)
    for (const x of [-5.1, 0, 5.1]) {
      panel(g, m.day, x, 3.042, 0.079, 2.18, 5.42)
      frame(g, m.stone, x, 3.042, 0.089, 2.18, 5.42, 0.092, 0.119)
      frame(g, m.gilt, x, 3.042, 0.147, 2.27, 5.51, 0.016, 0.012)
      for (const u of [-1, 0, 1]) block(g, m.stone, x + u * 0.544, 3.04, 0.103, 0.034, 5.42, 0.052)
      for (let j = -3; j <= 3; j++) block(g, m.stone, x, 3.04 + j * 0.698, 0.102, 2.18, 0.033, 0.046)
      block(g, m.stone, x, 0.273, 0.138, 2.48, 0.108, 0.27)
    }
  for (const [y, dep, h, material] of [
    [5.978, 0.128, 0.056, m.black],
    [6.061, 0.153, 0.048, m.gilt],
    [6.119, 0.225, 0.076, m.stone],
    [6.191, 0.246, 0.082, m.gilt],
    [6.253, 0.296, 0.043, m.stone],
    [6.289, 0.323, 0.027, m.gilt],
  ])
    block(g, material, 0, y, dep * 0.5, w, h, dep)
  for (let i = left + 0.14; i < w / 2; i += 0.133) block(g, m.stone, i, 6.18, 0.241, 0.072, 0.088, 0.063)
  for (let x = left + 0.62; x < w * 0.5 - 0.25; x += 1.65) {
    for (const d of [-0.078, 0.078]) {
      const s = group(g, x + d, 5.92, 0.121)
      s.rotation.x = 1.02
      block(s, m.black, 0, 0, 0, 0.094, 0.102, 0.134)
      panel(s, m.lamp, 0, 0, 0.069, 0.064, 0.068)
    }
  }
  // Joined quarter coves, cut at 45 degrees on the four corner diagonals.
  const mesh = new T.PlaneGeometry(w, 1, 1, 20),
    pos = mesh.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const theta = (Math.floor(i / 2) * q) / 20,
      depth = 0.302 + 1.95 * (1 - Math.cos(theta))
    pos.setXYZ(i, (i % 2 ? 1 : -1) * (w / 2 - depth), 6.28 + 1.846 * Math.sin(theta), depth)
  }
  mesh.computeVertexNormals()
  add(g, mesh, m.cove)
}
function niche(g, m) {
  block(g, m.stone, 0, 1.732, -0.92, 2.425, 3.464, 0.563)
  // The curved surround is open at the bottom. The shoulders and the
  // barrel of the arch are cut from one piece to avoid a visible seam.
  const a = new T.Shape()
  a.moveTo(-1.197, 0)
  a.lineTo(-0.615, 0)
  a.lineTo(-0.615, 2.066)
  a.absarc(0, 2.066, 0.615, pi, 0, true)
  a.lineTo(0.615, 0)
  a.lineTo(1.197, 0)
  a.lineTo(1.197, 3.36)
  a.lineTo(-1.197, 3.36)
  a.closePath()
  const surround = new T.ExtrudeGeometry(a, { depth: 0.635, bevelEnabled: false, curveSegments: 24 })
  // Extrusion has split face normals. Keep them separate while matching the indexed joinery batch.
  surround.setIndex(Array.from({ length: surround.attributes.position.count }, (_, i) => i))
  add(g, surround, m.stone, 0, 0, -0.638)
  // Recess with a curved back, spring line, paired pilasters and stepped cap.
  for (let i = 0; i < 26; i++) {
    const theta = ((i + 0.5) * pi) / 26
    const x = -Math.cos(theta) * 0.61,
      y = -Math.sin(theta)
    block(g, m.shade, x, 1.023, -0.138 + 0.478 * y, 0.075, 2.04, 0.021).rotation.y = q - theta
  }
  for (const r of [0.617, 0.646, 0.826])
    add(g, new T.TorusGeometry(r, r === 0.826 ? 0.01 : 0.015, 7, 44, pi), m.stone, 0, 2.066, 0.006)
  for (const d of sides) {
    block(g, m.stone, d * 1.013, 1.682, 0.004, 0.37, 3.338, 0.059)
    for (const [y, h, r] of [
      [0.078, 0.156, 0.062],
      [0.188, 0.038, 0.055],
      [3.142, 0.034, 0.05],
      [3.236, 0.127, 0.044],
      [3.314, 0.026, 0.059],
    ])
      block(g, m.stone, d * 1.012, y, r * 0.56, 0.388, h, r)
    block(g, m.stone, d * 0.714, 1.985, -0.151, 0.225, 0.033, 0.357)
    block(g, m.stone, d * 0.713, 0.101, -0.171, 0.227, 0.201, 0.366)
  }
  for (const [y, h, ext] of [
    [0.083, 0.166, 0],
    [3.355, 0.047, 0.016],
    [3.409, 0.061, 0.039],
    [3.47, 0.035, 0.052],
    [3.505, 0.049, 0.066],
  ])
    block(g, y < 0.1 ? m.slate : m.stone, 0, y, -0.584, 2.425 + ext * 2, h, 1.242 + ext)
  block(g, m.stone, 0, 0.055, -0.241, 1.246, 0.103, 0.568)
}
function island(g, m, z) {
  niche(group(g, 10.68, 0, z, q), m)
  niche(group(g, 4.66, 0, z, -q), m)
  block(g, m.stone, 7.67, 1.623, z, 3.64, 3.246, 0.931)
  for (const d of sides) {
    const a = group(g, 7.67, 0, z + d * 0.475, d > 0 ? 0 : pi)
    // Keep the side cases closed until the contents can be located.
    for (const x of [-0.875, 0.875]) {
      panel(a, m.silk, x, 1.943, 0, 1.58, 2.064)
      frame(a, m.stone, x, 1.943, 0.013, 1.58, 2.064, 0.072, 0.064)
      frame(a, m.gilt, x, 1.943, 0.024, 1.539, 2.019, 0.014, 0.018)
      for (const y of [1.46, 1.98, 2.51]) block(a, m.stone, x, y, 0.013, 1.53, 0.016, 0.014)
      panel(a, m.glass, x, 1.943, 0.034, 1.57, 2.023)
    }
    block(a, m.slate, 0, 0.105, 0, 3.611, 0.21, 0.104)
    block(a, m.stone, 0, 3.217, 0, 3.65, 0.094, 0.103)
  }
}
function vitrine(g, m) {
  block(g, m.stone, 0, 1.837, -0.311, 1.868, 3.674, 0.206)
  block(g, m.red, 0, 1.933, -0.196, 1.71, 3.128, 0.04)
  for (const s of sides) {
    block(g, m.stone, s * 0.89, 1.84, 0, 0.087, 3.68, 0.804)
    block(g, m.red, s * 0.839, 1.93, 0.102, 0.021, 3.119, 0.597)
    block(g, m.lamp, s * 0.462, 3.503, 0.219, 0.28, 0.016, 0.08)
    block(g, m.gilt, s * 0.852, 1.937, 0.406, 0.011, 3.128, 0.014)
  }
  block(g, m.stone, 0, 0.175, 0, 1.88, 0.35, 0.812)
  block(g, m.stone, 0, 3.598, 0, 1.88, 0.164, 0.812)
  block(g, m.red, 0, 0.369, 0.096, 1.686, 0.043, 0.611)
  for (const [y, w, depth] of [
    [0.411, 1.28, 0.423],
    [0.878, 0.379, 0.416],
    [1.268, 0.25, 0.284],
    [1.786, 0.254, 0.368],
  ]) {
    block(g, m.red, 0, y - 0.013, 0.049, w, 0.026, depth)
    block(g, m.gilt, 0, y, 0.053, w, 0.006, depth)
  }
  for (const [x, y, r] of [
    [0, 2.515, 0.203],
    [-0.566, 2.015, 0.131],
    [0.579, 2.009, 0.131],
    [-0.579, 1.392, 0.138],
    [0, 1.444, 0.081],
    [0, 0.646, 0.131],
  ])
    add(g, new T.CylinderGeometry(r, r, 0.236, 24), m.red, x, y, -0.068).rotation.x = q
  panel(g, m.glass, 0, 1.922, 0.409, 1.7, 3.17)
}
export function niarchosRoom(scene, cuts, texture) {
  const [x, z] = niarchosOrigin
  for (const [s, t, w, h] of niarchosCuts) cuts.push([x + s, z + t, w, h])
  if (!texture) return
  const g = group(scene, x, floor605, z)
  const m = Object.fromEntries(
    [
      'stone',
      'navy',
      'gilt',
      'oak',
      'cove',
      'slate',
      'silk',
      'red',
      'day',
      'black',
      'lamp',
      'shade',
      'glass',
    ].map((k) => [k, finish(texture, k)]),
  )
  panel(g, m.oak, 7.67, 0, mid, 15.36, 13.93).rotation.x = -q
  wall(group(g, 7.67, 0, 0.035), m, 15.34, [], true)
  wall(group(g, 7.67, 0, 13.875, pi), m, 15.34, [-4.81, 2.21])
  wall(group(g, 0.035, 0, mid, q), m, 13.91, [-3.185])
  wall(group(g, 15.305, 0, mid, -q), m, 13.91, [-1.885, 3.315])
  panel(g, m.cove, 7.67, 8.119, mid, 11.041, 9.64).rotation.x = q
  for (const z of [4.52, 9.39]) island(g, m, z)
  vitrine(group(g, 7.14, 0, mid, q), m)
  batch(scene, Object.values(m), 9)
}
