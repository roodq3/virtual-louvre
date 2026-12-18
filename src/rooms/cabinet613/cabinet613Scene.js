import * as T from 'three'
import { group, add, batch, mat } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, rosette } from '../rocaille/rocaille.js'
import {
  cabinet613Origin,
  cabinet613Cuts,
  half613 as W,
  floor613,
  rail613,
  ceiling613 as H,
} from './cabinet613.js'
import { finish613 } from './cabinet613Finish.js'
const q = Math.PI / 2,
  sides = [-1, 1]

function wall(g, m, L) {
  block(g, m.wall, 0, 2.74, -0.011, L, 3.81, 0.023)
  block(g, m.ivory, 0, 0.47, -0.004, L, 0.94, 0.038)
  const n = Math.round(L / 0.716),
    step = L / n
  for (let j = 0; j < n; j++) {
    const x = -L / 2 + (j + 0.5) * step
    frame(g, m.ivory, x, 0.497, 0.03, step - 0.093, 0.684, 0.033, 0.032)
    frame(g, m.gold, x, 0.497, 0.033, step - 0.148, 0.625, 0.006, 0.008)
  }
  block(g, m.stone, 0, 0.067, 0.014, L, 0.134, 0.046)
  block(g, m.ivory, 0, 0.929, 0.021, L, 0.06, 0.047)
  block(g, m.ivory, 0, 0.965, 0.038, L, 0.017, 0.052)
  block(g, m.gold, 0, 0.87, 0.018, L, 0.009, 0.023)
}
function cornice(g, m, L) {
  block(g, m.ivory, 0, H - 0.181, -0.021, L, 0.369, 0.049)
  for (let i = 0; i < 11; i++) {
    const t = i / 10
    block(
      g,
      i === 0 || i === 2 || i === 10 ? m.gold : m.ivory,
      0,
      H - 0.37 + 0.034 * i,
      0.018 + 0.204 * t * t,
      L,
      0.042,
      0.055,
    )
  }
  for (let j = 0.05; j < L; j += 0.073) bead(g, m.gold, j - L / 2, H - 0.338, 0.05, 0.021, 0.021, 0.014)
}
function stile(g, m, x, w) {
  block(g, m.ivory, x, 2.758, 0.014, w, 3.587, 0.043)
  frame(g, m.ivory, x, 2.754, 0.039, w * 0.76, 3.515, 0.013, 0.025)
  for (const y of [1.271, 2.789, 4.25]) {
    rosette(g, m.ivory, x, y, 0.064, w * 0.23)
    for (const i of sides) bead(g, m.ivory, x, y + i * 0.104, 0.062, 0.022, 0.065, 0.012)
  }
}
// The transom hangs over the opening. Nothing is filled across the passage below.
function opening(g, m) {
  const base = 3.17,
    h = H - 0.36 - base
  block(g, m.blind, 0, base + h / 2, -0.049, 1.31, h, 0.06)
  for (let j = -13; j <= 13; j++) {
    block(g, m.blind, j * 0.048, base + h / 2, -0.005, 0.035, h, 0.056).rotation.y = 0.53
  }
  for (const k of sides) {
    block(g, m.ivory, k * 0.637, base / 2, 0, 0.11, base, 0.115)
    block(g, m.ivory, k * 0.573, base / 2, 0.045, 0.021, base, 0.068)
  }
  for (let j = 0; j < 4; j++)
    block(g, m.ivory, 0, base - 0.018 - 0.032 * j, 0.042 - 0.018 * j, 1.362, 0.035, 0.055)
  const lamp = mat({ color: 0xffeed7 })
  for (let j = -3; j <= 3; j++) {
    const light = group(g, j * 0.171, 4.565, 0.116)
    light.rotation.x = 0.84
    block(light, m.black, 0, 0, 0, 0.133, 0.098, 0.142)
    panel(light, lamp, 0, 0, 0.072, 0.089, 0.047)
  }
}
export function cabinet613Room(scene, cuts, texture) {
  const [X, Z] = cabinet613Origin
  for (const [x, z, w, d] of cabinet613Cuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = new T.Group(),
    m = finish613(texture)
  panel(g, m.floor, 0, 0, 3.279, 2 * W + 0.018, 6.57).rotation.x = -q
  panel(g, m.ivory, 0, H + 0.012, 3.279, 2 * W + 0.018, 6.57).rotation.x = q
  const north = group(g, 0, 0, 0.001),
    west = group(g, -W, 0, 2.08, q),
    east = group(g, W, 0, 2.665, -q)
  wall(north, m, 2 * W)
  wall(west, m, 4.16)
  wall(east, m, 2.73)
  for (const k of sides) stile(north, m, k * (W - 0.108), 0.196)
  for (const x of [-1.965, 1.957]) stile(west, m, x, 0.195)
  for (const x of [-1.274, -0.431, 1.267]) stile(east, m, x, 0.179)
  block(east, m.ivory, 0.493, 2.818, 0.006, 1.768, 3.43, 0.05)
  opening(group(g, W, 0, 0.65, -q), m)
  const south = group(g, 0, 0, 6.55, Math.PI)
  wall(south, m, 5.684)
  for (let i = -2; i <= 2; i++) stile(south, m, i * 1.29, 0.157)
  for (const end of [north, south]) cornice(end, m, 2 * W)
  for (const k of sides) {
    cornice(group(g, k * W, 0, 3.273, -k * q), m, 6.546)
    block(g, m.ivory, k * W, H / 2, k > 0 ? 4.033 : 4.163, 0.104, H, 0.044)
  }
  const surround = group(g, 0, H - 0.006, 3.13)
  surround.rotation.x = q
  frame(surround, m.gold, 0, 0, 0, 4.425, 6.026, 0.02, 0.031)
  frame(surround, m.ivory, 0, 0, 0, 4.493, 6.095, 0.043, 0.065)
  // Marble hearth in front of the firebox.
  block(g, m.stone, 2.156, 0.009, 3.158, 1.122, 0.018, 2.045)
  for (const k of sides) block(g, m.wood, 2.155, 0.01, 3.158 + k * 1.045, 1.122, 0.019, 0.047)
  for (const x of [-2.439, 0, 2.439]) {
    block(g, m.bronze, x, 0.2, rail613, 0.016, 0.4, 0.019)
    block(g, m.bronze, x, 0.012, rail613, 0.114, 0.024, 0.135)
  }
  block(g, m.bronze, 0, 0.394, rail613, 4.893, 0.014, 0.017)
  block(g, m.gold, 0, 0.404, rail613, 4.893, 0.006, 0.018)
  batch(g, Object.values(m))
  g.position.set(X, floor613, Z)
  scene.add(g)
}
