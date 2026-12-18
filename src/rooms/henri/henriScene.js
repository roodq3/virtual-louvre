import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { detail } from '../myrina/myrinaScene.js'
import { caseCaption } from '../meynier/meynierScene.js'
import { henriFinish } from './henriFinish.js'
import { henriOrigin, henriZone, henriCuts, W, D, C, B, H, north, south, spans } from './henri.js'
const q = Math.PI / 2,
  signs = [-1, 1]
function elevation(g, m, len, door, width = 0) {
  const wall = (a, b) => {
    const x = (a + b) / 2,
      w = b - a
    block(g, m.ASHLAR, x, 3.21, 0.006, w, 6.42, 0.136)
    block(g, m.DARK, x, 0.106, 0.062, w, 0.209, 0.088)
    block(g, m.ASHLAR, x, 0.245, 0.083, w, 0.064, 0.105)
  }
  if (door == null) wall(-len / 2, len / 2)
  else {
    wall(-len / 2, door - width / 2)
    wall(door + width / 2, len / 2)
    const portal = group(g, door, 0, 0.079)
    block(portal, m.ASHLAR, 0, 5.153, -0.057, width + 0.001, 2.545, 0.126)
    for (const k of signs) {
      const s = k * (width / 2 + 0.08)
      block(portal, m.ASHLAR, s, 1.972, 0, 0.157, 3.944, 0.282)
      block(portal, m.ASHLAR, s + k * 0.097, 2.009, 0.06, 0.057, 4.018, 0.251)
      block(portal, m.ASHLAR, s, 0.212, 0.045, 0.269, 0.424, 0.33)
      block(portal, m.ASHLAR, s, 3.836, 0.038, 0.301, 0.133, 0.342)
      block(portal, m.DARK, k * (width / 2 - 0.012), 1.913, -0.36, 0.054, 3.825, 0.811)
    }
    block(portal, m.DARK, 0, 3.836, -0.36, width, 0.089, 0.811)
    for (const [y, h, a, d] of [
      [3.946, 0.187, 0.334, 0.324],
      [4.062, 0.074, 0.521, 0.427],
      [4.15, 0.103, 0.635, 0.458],
    ]) {
      block(portal, m.ASHLAR, 0, y, 0.018, width + a, h, d)
    }
  }
  for (const [y, h, d, c] of [
    [5.787, 0.068, 0.192, m.ASHLAR],
    [5.842, 0.042, 0.208, m.LEAF],
    [5.974, 0.223, 0.177, m.DARK],
    [6.109, 0.061, 0.219, m.LEAF],
    [6.208, 0.147, 0.331, m.ASHLAR],
    [6.316, 0.091, 0.453, m.LEAF],
    [6.442, 0.18, 0.56, m.DARK],
    [6.526, 0.05, 0.637, m.LEAF],
  ]) {
    block(g, c, 0, y, d / 2, len, h, d)
  }
  // Continue the narrow gilded border below the return.
  const count = Math.ceil(len / 1.913)
  for (let i = 0; i < count; i++)
    panel(g, m.border, -len / 2 + ((i + 0.5) * len) / count, 5.976, 0.181, len / count + 0.001, 0.218)
}
// Convert the three measured apertures to surface coordinates. Keep each
// panel at its recorded size instead of stretching it with the trim.
function interpolate(x, xs, ys) {
  let i = 1
  while (i < xs.length - 1 && xs[i] < x) i++
  return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1])
}
function vault(g, m) {
  const xRef = [0, 28, 145, 295, 563, 721, 832, 843],
    zRef = [49, 182, 368, 503]
  const xs = [
    0,
    C - 6.318 - 1.06,
    C - 6.318 + 1.06,
    C - 2.525,
    C + 2.525,
    C + 6.411 - 1.035,
    C + 6.411 + 1.035,
    W,
  ]
  const geo = new T.PlaneGeometry(1, 1, 166, 84)
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    const x = uv.getX(i) * W,
      z = uv.getY(i) * D
    const u = interpolate(x, xs, xRef),
      v = interpolate(D - z, [0, B - 1.73, B + 1.73, D], zRef)
    const rim = Math.max(0, 1 - Math.min(x, z, W - x, D - z) / 0.604)
    const line = Math.min(Math.abs(u - 175), Math.abs(u - 681))
    const rise =
      0.029 * Math.exp((-line * line) / 108) + 0.014 * Math.max(0, Math.cos((u - 174) * 0.068)) ** 8
    position.setXYZ(i, x, H + 0.051 - 0.169 * rim * rim - rise, z)
    uv.setXY(i, u / 843, 1 - v / 546)
  }
  geo.computeVertexNormals()
  add(g, geo, m.COFFERS)
  const crown = group(g, C, H, B)
  crown.rotation.x = q
  for (const [w, h, r, d, y] of [
    [5.05, 3.46, 0.031, 0.046, 0.007],
    [5.137, 3.543, 0.056, 0.045, 0.04],
    [5.336, 3.744, 0.023, 0.018, 0.021],
    [5.824, 4.204, 0.066, 0.084, 0.024],
    [6.017, 4.367, 0.032, 0.046, 0.042],
  ])
    frame(crown, m.LEAF, 0, 0, y, w, h, r, d)
  for (const [u, w, h] of [
    [-6.318, 2.12, 2.7],
    [6.411, 2.07, 2.81],
  ]) {
    for (const [b, r] of [
      [0.021, 0.031],
      [0.091, 0.026],
      [0.205, 0.042],
    ]) {
      const ring = add(crown, new T.TorusGeometry(1, r, 10, 112), m.LEAF, u, 0, 0.019)
      ring.scale.set(w / 2 + b, h / 2 + b, 1)
    }
  }
  for (const k of signs)
    for (const delta of [-0.244, 0.232]) {
      block(crown, m.LEAF, k * 4.731 + delta, 0, 0.004, 0.031, D - 0.89, 0.082)
    }
}
function daylight(g, m) {
  // The 2016 photograph records bright vertical bays in the glazing.
  const wall = group(g, W - 0.099, 0, B, -q)
  for (const s of signs) {
    const t = s * 1.457
    block(wall, m.ASHLAR, t, 2.427, 0.069, 2.116, 4.695, 0.169)
    block(wall, m.DAY, t, 2.57, 0.178, 1.703, 3.79, 0.04)
    frame(wall, m.DARK, t, 2.571, 0.21, 1.72, 3.796, 0.087, 0.133)
    frame(wall, m.ASHLAR, t, 2.571, 0.16, 1.925, 4.034, 0.107, 0.216)
    block(wall, m.DARK, t, 2.57, 0.237, 0.053, 3.807, 0.062)
    for (const y of [1.492, 2.395, 3.423]) block(wall, m.DARK, t, y, 0.237, 1.71, 0.056, 0.079)
    block(wall, m.ASHLAR, t, 0.583, 0.193, 2.303, 0.139, 0.361)
  }
}
function installation(g, m, texture) {
  const b = group(g, 0, 0, 0, q)
  // Looking into the display, increasing local X is north.
  for (const [n, a, z] of spans) {
    const width = z - a,
      x = -(a + z) / 2
    const id = 'shelf662_' + n
    const link = {
      zone: henriZone,
      id,
      ref: id,
      title: ['展柜 ' + n, 'Case ' + n],
      henri: true,
      ramesside: true,
      nx: 1,
      nz: 0,
      x: henriOrigin[0] + 1.03,
      z: henriOrigin[1] - x,
      view: [henriOrigin[0] + 2, henriOrigin[1] - x],
    }
    block(b, m.DARK, x, 0.174, 0.479, width, 0.294, 0.794)
    block(b, m.OAK, x, 0.401, 0.538, width, 0.167, 0.91)
    block(b, m.OAK, x, 1.402, 0.169, width - 0.05, 1.976, 0.079)
    block(b, m.DARK, x, 2.563, 0.546, width, 0.051, 0.976)
    block(b, m.DAY, x, 2.522, 0.553, width - 0.063, 0.028, 0.816)
    panel(b, m.PANE, x, 1.471, 1.027, width, 2.107)
    for (const k of signs) {
      block(b, m.OAK, x + (k * (width - 0.059)) / 2, 1.465, 0.358, 0.056, 1.977, 0.428)
      panel(b, m.PANE, x + (k * width) / 2, 1.466, 0.581, 0.874, 2.11).rotation.y = q
      block(b, m.glint, x + (k * width) / 2, 1.471, 1.023, 0.006, 2.106, 0.012)
      for (const h of [0.478, 2.358])
        block(b, m.bracket, x + k * (width / 2 - 0.019), h, 1.038, 0.043, 0.038, 0.018)
    }
    const label = panel(b, caseCaption([n, 0, 0, 0, 0.572], texture), x, 0.379, 1.032, 0.517, 0.099)
    label.userData.roomCase = link
    // Leave unresolved neighbours in the source photograph in the guide.
    if (n === 17) {
      block(b, m.OAK, -4.47, 1.652, 0.499, 2.647, 0.077, 0.539)
      block(b, m.OAK, -4.479, 0.535, 0.527, 2.414, 0.075, 0.731)
      block(b, m.OAK, -6.455, 1.911, 0.432, 0.474, 0.043, 0.441)
      block(b, m.OAK, -5.585, 1.531, 0.415, 0.58, 0.05, 0.45)
      block(b, m.bracket, -4.971, 1.55, 0.644, 0.006, 0.164, 0.007)
    } else block(b, m.OAK, -2.281, 0.496, 0.55, 1.42, 0.024, 0.87)
  }
}
export function henriRoom(scene, cuts, texture) {
  const [x, z] = henriOrigin
  for (const [a, b, c, d] of henriCuts) cuts.push([x + a, z + b, c, d])
  if (!texture) return
  const g = group(scene, x, 0, z)
  const m = Object.fromEntries(
    ['ASHLAR', 'LEAF', 'PAVING', 'OAK', 'DARK', 'DAY', 'PANE', 'COFFERS'].map((k) => [
      k,
      henriFinish(texture, k),
    ]),
  )
  m.glint = mat({ color: 0x789593, transparent: true, opacity: 0.53, depthWrite: false })
  m.bracket = mat({ color: 0x77716a })
  m.border = detail(texture, 'vault662', 0.237, 0.099, 0.21, 0.044)
  panel(g, m.PAVING, C, 0.025, B, W, D).rotation.x = -q
  for (const [a, b, w, d] of [
    [north, -0.675, 2.29, 1.37],
    [south, D + 0.914, 2.05, 1.846],
  ])
    panel(g, m.PAVING, a, 0.023, b, w, d).rotation.x = -q
  elevation(group(g, C, 0, 0, 0), m, W, north - C, 2.108)
  elevation(group(g, C, 0, D, Math.PI), m, W, C - south, 1.924)
  for (const k of signs) elevation(group(g, C - k * C, 0, B, k * q), m, D)
  daylight(g, m)
  vault(g, m)
  installation(g, m, texture)
  batch(
    scene,
    Object.values(m).filter((t) => !t.transparent),
  )
}
