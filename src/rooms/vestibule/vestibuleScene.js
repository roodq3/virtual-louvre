import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { unit } from '../../core/palace.js'
import { north, west, east, south } from './vestibulePlan.js'
import { vestibuleFinish } from './vestibuleFinish.js'
const X = west * unit,
  Z = north * unit,
  W = (east - west) * unit,
  D = (south - north) * unit,
  C = D * 0.5,
  Q = Math.PI * 0.5
const sides = [-1, 1]
export const vestibuleOrigin = [X, Z]
export const vestibuleCuts = [
  [2.65, D - 0.329, 1.281, 0.235],
  [1.12, 0.02, 0.59, 0.083],
  ...[0, W].flatMap((x) => sides.map((t) => [x, C + t * 1.39, 0.57, 0.37])),
]
function mould(g, m, x, y, w, h) {
  frame(g, m.cream, x, y, 0.082, w + 0.053, h + 0.053, 0.03, 0.048)
  frame(g, m.gold, x, y, 0.115, w, h, 0.034, 0.039)
  frame(g, m.gold, x, y, 0.107, w + 0.111, h + 0.111, 0.009, 0.018)
}
function cornice(g, m, len) {
  for (const [y, h, d, f] of [
    [5.39, 0.039, 0.11, m.cream],
    [5.6, 0.044, 0.157, m.gold],
    [5.654, 0.024, 0.15, m.lamp],
    [5.821, 0.267, 0.126, m.cream],
    [5.977, 0.019, 0.156, m.gold],
    [6.109, 0.246, 0.173, m.cream],
    [6.247, 0.052, 0.21, m.gold],
    [6.296, 0.037, 0.25, m.cream],
  ])
    block(g, f, 0, y, d * 0.5, len, h, d)
}
function ends(g, m, westSide) {
  const a = group(g, westSide ? 0.07 : W - 0.07, 0, C, westSide ? Q : -Q)
  for (const k of sides) {
    block(a, m.cream, k * (C + 1.05) * 0.5, 3.19, -0.036, C - 1.05, 6.38, 0.196)
    const x = k * 2.012
    for (const [y, h] of [
      [0.681, 0.783],
      [2.728, 2.339],
      [4.759, 0.764],
    ])
      mould(a, m, x, y, 0.799, h)
    for (const b of [1.24, 4.17]) block(a, m.gold, (k * (C + 1.35)) / 2, b, 0.079, C - 1.35, 0.013, 0.024)
    block(a, m.cream, k * 1.172, 2.358, 0.046, 0.246, 4.69, 0.199)
    for (const j of [1.083, 1.256]) block(a, m.gold, k * j, 2.344, 0.156, 0.023, 4.716, 0.045)
    // Deep returns connect to the edge of 649 without a low lintel.
    block(a, m.cream, k * 1.111, 2.26, -0.53, 0.119, 4.52, 1.057)
    block(a, m.gold, k * 1.048, 2.26, -0.17, 0.021, 4.52, 0.047)
    if (westSide) block(a, m.dark, k * 1.032, 2.25, -0.664, 0.068, 4.48, 0.736)
  }
  block(a, m.cream, 0, 5.42, -0.033, 2.119, 1.752, 0.188)
  block(a, m.cream, 0, 4.663, 0.053, 2.586, 0.244, 0.181)
  for (const y of [4.573, 4.741]) block(a, m.gold, 0, y, 0.156, 2.53, 0.022, 0.031)
  block(a, m.cream, 0, 4.617, -0.544, 2.125, 0.158, 1.084)
  mould(a, m, 0, 5.054, 2.291, 0.193)
  cornice(a, m, D)
  if (westSide) {
    block(a, m.dark, 1.973, 1.796, 0.174, 0.398, 0.458, 0.035)
    for (const [j, n] of [
      [0, 3],
      [1, 2],
      [2, 3],
    ]) {
      for (let i = 0; i < n; i++) {
        block(a, m.letter, 1.972, 1.969 - 0.144 * j - i * 0.027, 0.195, 0.235 - i * 0.028, 0.008, 0.003)
      }
      block(a, j === 0 ? m.blue : m.red, 2.114, 1.937 - 0.144 * j, 0.196, 0.027, 0.041, 0.004)
    }
  }
}
function northDoors(g, m) {
  const a = group(g, 0, 0, 0.036)
  // Side passage and service doors seen to the right of the 660 entrance.
  block(a, m.cream, 3.77, 3.17, -0.04, 4.153, 6.34, 0.178)
  block(a, m.cream, 0.265, 3.17, -0.04, 0.578, 6.34, 0.178)
  block(a, m.cream, 1.122, 4.509, -0.04, 1.149, 3.661, 0.178)
  block(a, m.dark, 1.127, 1.324, -0.709, 1.142, 2.689, 0.122)
  for (const k of sides)
    block(a, k < 0 ? m.dark : m.cream, 1.12 + k * 0.57, 1.34, -0.332, 0.073, 2.693, 0.779)
  block(a, m.cream, 1.12, 2.716, -0.331, 1.148, 0.09, 0.772)
  const doors = group(a, 2.86, 0, 0.06)
  for (const k of sides) {
    block(doors, m.cream, k * 0.442, 1.521, 0.016, 0.871, 3.025, 0.096)
    for (const [y, h] of [
      [0.617, 0.824],
      [2.04, 1.612],
    ])
      mould(doors, m, k * 0.439, y, 0.591, h)
    block(doors, m.bronze, k * 0.061, 1.065, 0.154, 0.079, 0.447, 0.063)
    block(doors, m.bronze, k * 0.126, 1.064, 0.205, 0.195, 0.059, 0.066)
    for (const y of [0.394, 1.68, 2.752]) block(doors, m.bronze, k * 0.856, y, 0.074, 0.037, 0.184, 0.052)
  }
  frame(doors, m.gold, 0, 1.53, 0.064, 1.762, 3.058, 0.033, 0.053)
  mould(a, m, 2.86, 3.672, 1.604, 0.713)
  for (const [x, w] of [[4.785, 1.63]]) {
    for (const [y, h] of [
      [0.681, 0.783],
      [2.728, 2.339],
    ])
      mould(a, m, x, y, w, h)
  }
}
function sidesAndSeat(g, m) {
  northDoors(g, m)
  const a = group(g, W, 0, D - 0.035, Math.PI)
  block(a, m.cream, W / 2, 3.17, -0.041, W, 6.34, 0.168)
  const b = group(a, W - 1.119, 0, 0.063)
  for (const k of sides) block(b, m.lift, k * 0.244, 1.033, 0, 0.473, 2.025, 0.037)
  for (const k of sides) block(b, m.bronze, k * 0.522, 1.05, 0.023, 0.071, 2.1, 0.105)
  block(b, m.lift, 0, 2.166, 0.029, 1.122, 0.207, 0.11)
  block(b, m.display, 0, 2.153, 0.091, 0.169, 0.074, 0.018)
  for (const [y, h] of [
    [0.681, 0.783],
    [2.728, 2.339],
  ])
    mould(a, m, W - 3.71, y, 3.428, h)
  for (const sign of sides) {
    const face = sign < 0 ? group(g, 0, 0, 0.035) : a
    const u = (x) => (sign < 0 ? x : W - x)
    for (const [x, w] of [
      [1.12, 1.067],
      [2.86, 1.607],
      [4.799, 1.62],
    ])
      mould(face, m, u(x), 4.759, w, 0.764)
    if (sign > 0) mould(face, m, u(1.12), 3.26, 1.017, 1.373)
    for (const k of sides)
      for (const t of [0, 0.089])
        block(face, m.gold, u(1.12 + k * (0.681 + t)), 2.73, 0.073, 0.013, 5.376, 0.019)
    const lamp = group(face, u(1.12), 3.434, 0.216)
    block(lamp, m.bronze, 0, 0, 0, 0.285, 0.091, 0.222)
    for (const t of sides) block(lamp, m.lamp, 0, t * 0.051, 0, 0.247, 0.016, 0.198)
    cornice(group(g, W / 2, 0, sign < 0 ? 0.032 : D - 0.032, sign < 0 ? 0 : Math.PI), m, W)
  }
  const bench = group(g, 2.65, 0, D - 0.329)
  block(bench, m.bronze, 0, 0.37, 0, 2.53, 0.039, 0.465)
  block(bench, m.dark, 0, 0.414, 0, 2.562, 0.077, 0.469)
  for (const x of [-1.188, 0, 1.188])
    for (const k of sides) {
      add(bench, new T.CylinderGeometry(0.016, 0.018, 0.362, 10), m.lift, x, 0.195, k * 0.173)
      add(bench, new T.CylinderGeometry(0.021, 0.022, 0.023, 10), m.dark, x, 0.033, k * 0.173)
    }
}
export function vestibuleRoom(scene, cuts, texture) {
  for (const [x, z, w, d] of vestibuleCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z)
  const m = {
    gold: vestibuleFinish(texture, vestibuleOrigin, 'GILT'),
    cream: vestibuleFinish(texture, vestibuleOrigin, 'ENAMEL'),
    oak: vestibuleFinish(texture, vestibuleOrigin, 'PARQUET'),
    letter: mat({ color: 0xdbd4c5 }),
    red: mat({ color: 0xcb6252 }),
    blue: mat({ color: 0x91c1d5 }),
    lamp: mat({ color: 0xfff9de }),
    dark: mat({ color: 0x352922 }),
    lift: mat({ color: 0x978477 }),
    bronze: mat({ color: 0x765437 }),
    display: mat({ color: 0xb9dbea }),
  }
  panel(g, m.oak, W / 2, 0.021, D / 2, W + 0.025, D + 0.035).rotation.x = -Q
  panel(g, m.oak, 1.12, 0.021, -0.37, 1.176, 0.781).rotation.x = -Q
  for (const x of [-0.526, W + 0.408]) panel(g, m.oak, x, 0.02, C, 1.12, 2.154).rotation.x = -Q
  ends(g, m, true)
  ends(g, m, false)
  sidesAndSeat(g, m)
  block(g, m.cream, W / 2, 6.367, D / 2, W, 0.148, D)
  batch(scene, Object.values(m))
}
