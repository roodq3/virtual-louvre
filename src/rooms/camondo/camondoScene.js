import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { frame, block, panel } from '../ramesside/ramessideScene.js'
import { camondoOrigin, camondoCuts, top } from './camondo.js'
import { camondoFinish } from './camondoFinish.js'
const pi = Math.PI
function rail(g, m, len, y, h, d) {
  block(g, m, 0, y, d * 0.5, len, h, d)
}
function cornice(g, m, len) {
  for (const [y, h, d] of [
    [4.81, 0.052, 0.064],
    [4.86, 0.049, 0.113],
    [4.99, 0.228, 0.08],
    [5.115, 0.063, 0.173],
    [5.171, 0.052, 0.226],
    [5.23, 0.066, 0.282],
    [5.272, 0.032, 0.336],
  ])
    rail(g, m.moulding, len, y, h, d)
  const count = Math.round(len / 0.576)
  for (let i = 0; i < count; i++) {
    const x = len * ((i + 0.5) / count - 0.5)
    for (const s of [-1, 1]) {
      block(g, m.moulding, x + 0.038 * s, 5.005, 0.106, 0.042, 0.147, 0.098).rotation.x = 0.29
      add(g, new T.TorusGeometry(0.028, 0.01, 5, 12), m.moulding, x + 0.036 * s, 4.951, 0.146)
    }
    block(g, m.moulding, x, 5.073, 0.148, 0.168, 0.039, 0.11)
  }
}
function bay(g, m, len, count) {
  block(g, m.ivory, 0, 2.64, -0.029, len, 5.28, 0.104)
  for (const [y, h, d] of [
    [0.082, 0.16, 0.079],
    [0.174, 0.027, 0.052],
    [0.838, 0.051, 0.054],
    [0.88, 0.034, 0.075],
    [0.916, 0.04, 0.054],
  ])
    rail(g, y < 0.1 ? m.marble : m.moulding, len, y, h, d)
  const pitch = len / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * pitch - len / 2
    for (const [y, h] of [
      [0.51, 0.459],
      [2.837, 3.603],
    ]) {
      frame(g, m.moulding, x, y, 0.035, pitch - 0.23, h, 0.024, 0.033)
      frame(g, m.moulding, x, y, 0.036, pitch - 0.141, h + 0.089, 0.012, 0.022)
    }
    if (i) block(g, m.moulding, x - pitch * 0.5, 2.86, 0.044, 0.043, 3.838, 0.043)
  }
  cornice(g, m, len)
}
function opening(g, m, width) {
  block(g, m.ivory, 0, 4.225, -0.069, width, 2.11, 0.195)
  for (const s of [-1, 1]) {
    block(g, m.moulding, s * (width / 2 - 0.024), 1.61, -0.088, 0.067, 3.22, 0.363)
    block(g, m.moulding, s * (width / 2 - 0.056), 1.58, 0.099, 0.029, 3.16, 0.028)
  }
  rail(g, m.moulding, width, 3.181, 0.105, 0.128)
  rail(g, m.moulding, width, 3.266, 0.044, 0.164)
  frame(g, m.moulding, 0, 4.024, 0.04, width - 0.38, 1.102, 0.038, 0.042)
  frame(g, m.moulding, 0, 4.024, 0.041, width - 0.235, 1.237, 0.018, 0.028)
  cornice(g, m, width)
}
function curtain(g, m) {
  const geo = new T.PlaneGeometry(2.24, 4.63, 200, 36)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      a = 39.5 * x + 0.47 * Math.sin(2.8 * x + y) + 0.175 * Math.sin(y * 3.6 + x)
    pos.setXYZ(
      i,
      x * (0.981 - 0.009 * y),
      y + 0.011 * Math.sin(3.3 * a) * Math.pow(Math.abs(y / 2.315), 12),
      0.058 * Math.cos(a) +
        0.024 * Math.sin(2 * a + 0.61) +
        0.012 * Math.sin(a * 3.14) +
        0.007 * Math.sin(y * 4.7 + x * 2),
    )
  }
  geo.computeVertexNormals()
  add(g, geo, m.velvet, 5.065, 2.358, 13.566)
  block(g, m.gilt, 5.065, 4.712, 13.565, 2.295, 0.028, 0.028)
  for (let i = 0; i < 25; i++)
    add(g, new T.TorusGeometry(0.034, 0.005, 5, 10), m.gilt, 4.009 + 0.088 * i, 4.686, 13.561, pi / 2)
}
export function camondoRoom(scene, cuts, texture) {
  const [x, z] = camondoOrigin
  for (const [s, t, a, b] of camondoCuts) cuts.push([x + s, z + t, a, b])
  if (!texture) return
  const g = group(scene, x, 0, z)
  const m = Object.fromEntries(
    ['ivory', 'moulding', 'paving', 'velvet', 'marble', 'gilt', 'ceiling'].map((k) => [
      k,
      camondoFinish(texture, k),
    ]),
  )
  for (const [cx, cz, w, d] of [
    [2.598, 7.02, 5.221, 14.04],
    [5.832, 1.815, 1.25, 3.63],
    [5.832, 12.874, 1.25, 2.332],
  ]) {
    panel(g, m.paving, cx, top, cz, w, d).rotation.x = -pi / 2
    panel(g, m.ceiling, cx, 5.28, cz, w, d).rotation.x = pi / 2
  }
  bay(group(g, 3.2, 0, 0.071), m, 6.43, 5)
  bay(group(g, 3.2, 0, 13.781, pi), m, 6.43, 6)
  bay(group(g, 5.165, 0, 7.6, -pi / 2), m, 7.59, 5)
  for (const [a, b, n] of [
    [0, 2.34, 2],
    [2.34, 5.07, 0],
    [5.07, 7.54, 2],
    [7.54, 10.27, 0],
    [10.27, 14.04, 3],
  ]) {
    const side = group(g, 0.164, 0, (a + b) / 2, pi / 2)
    if (n) bay(side, m, b - a, n)
    else opening(side, m, b - a)
  }
  for (const [a, b] of [
    [0.071, 3.805],
    [11.395, 13.781],
  ]) {
    opening(group(g, 6.302, 0, (a + b) / 2, -pi / 2), m, b - a)
    const end = a < 1 ? b : a
    bay(group(g, 5.737, 0, end, a < 1 ? pi : 0), m, 1.176, 1)
    block(g, m.ceiling, 5.786, 5.28, (a + b) * 0.5, 1.282, 0.031, b - a)
    block(g, m.ivory, 6.432, 4.193, (a + b) * 0.5, 0.162, 2.21, b - a)
  }
  curtain(g, m)
  for (const r of [0.178, 0.263, 0.473])
    add(g, new T.TorusGeometry(r, 0.023, 7, 44), m.moulding, 2.54, 5.268, 7.6).rotation.x = pi / 2
  batch(scene, Object.values(m), 8)
}
