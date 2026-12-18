import * as T from 'three'
import { group, batch, mat, add } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn } from '../rocaille/rocaille.js'
import { rothschildFinish } from './rothschildFinish.js'
import { portals617, south617 as S, north617 as N } from './rothschildPlan.js'
import { rothschildOrigin, rothschildCuts, floor617 } from './rothschild.js'

const Q = Math.PI / 2,
  H = 4.46,
  sides = [-1, 1]
function rail(g, m, x, y, z, n, length) {
  block(g, m.black, x, y, z, length, 0.021, 0.032)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * length
    const lamp = group(g, u, y - 0.071, z)
    lamp.rotation.x = -0.52
    block(lamp, m.black, 0, 0.045, 0, 0.061, 0.114, 0.077)
    add(lamp, new T.CylinderGeometry(0.041, 0.048, 0.087, 12), m.black)
    add(lamp, new T.CylinderGeometry(0.037, 0.035, 0.005, 12), m.bulb, 0, -0.044, 0)
  }
}
function display(g, m, p) {
  const { glass: w, base, head } = p
  const h = head - base,
    y = (head + base) / 2
  const depth = 0.822
  block(g, m.slate, 0, y, -depth - 0.014, w + 0.08, h + 0.07, 0.028)
  for (const side of sides) {
    block(g, m.lime, side * (w * 0.5 + 0.028), y, -depth * 0.5, 0.055, h + 0.064, depth)
    block(g, m.black, side * w * 0.5, y, -depth + 0.002, 0.008, h, 0.01)
    block(g, m.edge, side * w * 0.32, y, 0.011, 0.008, h, 0.012)
    block(g, m.stone, side * (w * 0.5 + 0.071), y, -0.012, 0.143, h + 0.25, 0.079)
  }
  block(g, m.wood, 0, base - 0.023, -depth * 0.5, w, 0.046, depth)
  block(g, m.stone, 0, base / 2 - 0.005, -0.03, w, base, 0.069)
  block(g, m.lime, 0, head + 0.024, -depth * 0.5, w, 0.048, depth)
  block(g, m.lime, 0, head + (H - head) * 0.5, -0.05, w + 0.4, H - head, 0.1)
  block(g, m.stone, 0, head + 0.066, -0.007, w + 0.22, 0.132, 0.067)
  rail(g, m, 0, head - 0.017, -0.112, 5, w * 0.88)
  for (const sy of [head - 0.044, base + 0.044]) {
    block(g, m.edge, 0, sy, 0.013, w * 0.64, 0.088, 0.015)
    for (const s of sides) block(g, m.black, s * (w * 0.32 - 0.064), sy, 0.022, 0.012, 0.032, 0.006)
  }
  panel(g, m.glass, 0, y, 0.004, w, h)
}
function chamber(parent, m, p) {
  const { sign, lip, height, edge, back, depth } = p
  const g = group(parent, sign * back, 0, 0, -sign * Q)
  const d = back - edge - depth,
    B = 1.938
  block(g, m.slate, 0, H * 0.5, -0.022, 2 * B + 0.05, H, 0.044)
  block(g, m.stone, 0, 0.069, 0.014, 2 * B, 0.138, 0.028)
  panel(g, m.parquet, 0, 0, d * 0.5, 2 * B, d + 0.02).rotation.x = -Q
  panel(g, m.lime, 0, H, d * 0.5, 2 * B, d).rotation.x = Q
  for (const s of sides) {
    block(g, m.slate, s * (B + 0.015), H * 0.5, d * 0.5, 0.03, H, d + 0.015)
    block(g, m.stone, s * (B - 0.014), 0.069, d * 0.5, 0.028, 0.138, d)
    block(g, m.slate, (s * (B + lip / 2)) / 2, H * 0.5, d + 0.027, B - lip / 2, H, 0.054)
  }
  block(g, m.slate, 0, (height + H) / 2, d + 0.025, lip, H - height, 0.05)
  if (sign < 0)
    for (const x of [-1.71, 1.72]) {
      block(g, m.black, x, 0.5645, 0.193, 0.314, 1.129, 0.32)
      block(g, m.black, x, 0.01, 0.193, 0.315, 0.02, 0.325)
      block(g, m.black, x, 1.115, 0.193, 0.332, 0.028, 0.334)
      block(g, m.edge, x, 1.093, 0.193, 0.323, 0.011, 0.331)
    }
  rail(g, m, 0, H - 0.037, d * 0.63, 6, 3.25)
  const opening = group(g, 0, 0, d + depth)
  for (const s of sides) {
    block(opening, m.stone, s * (lip / 2 + 0.064), height / 2, -depth * 0.5, 0.128, height, depth)
    block(opening, m.black, s * (lip / 2 - 0.009), height / 2, -depth + 0.02, 0.018, height, 0.03)
  }
  block(opening, m.stone, 0, height + 0.055, -depth * 0.5, lip, 0.11, depth)
  block(opening, m.stone, 0, 0.007, -depth * 0.5, lip, 0.015, depth)
  block(opening, m.wood, 0, 0.022, -depth + 0.02, lip, 0.034, 0.051)
  block(opening, m.black, 0, height - 0.011, -depth + 0.02, lip, 0.022, 0.03)
  frame(opening, m.stone, 0, height / 2, 0.017, lip, height, 0.142, 0.045)
  panel(opening, m.glass, 0, height / 2, -depth + 0.008, lip, height)
  const lo = sign === 1 ? N : -S,
    hi = sign === 1 ? S : -N
  for (const [a, b] of [
    [lo, -lip * 0.5],
    [lip * 0.5, hi],
  ]) {
    block(opening, m.lime, (a + b) / 2, H / 2, -0.053, b - a, H, 0.106)
    block(opening, m.stone, (a + b) / 2, 0.188, 0.004, b - a, 0.376, 0.022)
  }
  block(opening, m.lime, 0, (height + H) * 0.5, -0.045, lip, H - height, 0.09)
}
function door(g, m, w, h, d) {
  for (const sign of sides) {
    block(g, m.stone, sign * (w / 2 + 0.078), h / 2, -d / 2, 0.15, h, d)
    block(g, m.stone, sign * (w / 2 + 0.062), h / 2, 0.014, 0.124, h, 0.041)
  }
  block(g, m.stone, 0, h + 0.059, -d / 2, w + 0.294, 0.118, d + 0.062)
  block(g, m.lime, 0, (H + h) * 0.5, -0.06, w + 0.24, H - h, 0.12)
  panel(g, m.floor, 0, 0, -d * 0.5, w, d + 0.011).rotation.x = -Q
}
export function rothschildRoom(scene, cuts, texture) {
  const [x, z] = rothschildOrigin
  for (const [s, t, w, h] of rothschildCuts) cuts.push([x + s, z + t, w, h])
  if (!texture) return
  const g = new T.Group(),
    m = rothschildFinish(texture)
  m.bulb = mat({ color: 0xfffde3 })
  m.edge = mat({ color: 0x938d81 })
  panel(g, m.floor, -0.038, 0, (S + N) / 2, 7.156, S - N).rotation.x = -Q
  panel(g, m.lime, -0.038, H, (S + N) / 2, 7.156, S - N).rotation.x = Q
  door(group(g, 0, 0, S, Math.PI), m, 1.61, 3.09, 0.862)
  door(group(g, 0.2, 0, N), m, 1.73, 3.51, 0.601)
  for (const p of portals617) {
    const { sign, edge, bay, glass } = p
    display(group(g, sign * bay, 0, S, Math.PI), m, p)
    for (const [a, b] of [
      [0.805, bay - glass / 2],
      [bay + glass / 2, edge],
    ]) {
      block(g, m.lime, (sign * (a + b)) / 2, H / 2, S + 0.058, b - a, H, 0.116)
      block(g, m.stone, (sign * (a + b)) / 2, 0.182, S - 0.008, b - a, 0.364, 0.016)
    }
    const near = 0.865 + sign * 0.2
    block(g, m.lime, (sign * (near + edge)) / 2, H / 2, N - 0.043, edge - near, H, 0.086)
    block(g, m.stone, (sign * (near + edge)) / 2, 0.178, N + 0.01, edge - near, 0.356, 0.02)
    chamber(g, m, p)
  }
  batch(
    g,
    Object.values(m).filter((item) => !item.transparent),
  )
  g.position.set(x, floor617, z)
  scene.add(g)
}
