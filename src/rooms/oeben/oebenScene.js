import * as T from 'three'
import { group, mat, batch, add } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import {
  oebenOrigin,
  oebenCuts,
  axis,
  rear,
  sideWall as S,
  edge,
  glass,
  plinth,
  end,
  floor611,
} from './oeben.js'
import { cabinetFinish } from '../queen610/queen610Finish.js'

const q = Math.PI / 2,
  H = 3.17
export const oebenFinish = (texture, objects = false) =>
  cabinetFinish(texture, objects, [oebenOrigin[0] + axis, floor611, oebenOrigin[1] + rear], true)
export function oebenRoom(scene, cuts, texture) {
  const [X, Z] = oebenOrigin
  for (const [a, b, w, d] of oebenCuts) cuts.push([X + a, Z + b, w, d])
  if (!texture) return
  const root = new T.Group(),
    m = oebenFinish(texture)
  function deck(x, z, width, depth) {
    block(root, m.stone, x, plinth / 2 - 0.01, z, width, plinth - 0.02, depth)
    block(root, m.oak, x, plinth - 0.01, z, width, 0.02, depth)
    block(root, m.ceiling, x, H - 0.026, z, width, 0.052, depth)
  }
  function pane(x, z, yaw, width, n) {
    const g = group(root, x, 0, z, yaw)
    panel(g, m.glass, 0, (plinth + H) / 2, 0, width, H - plinth)
    for (let i = 0; i <= n; i++) {
      const u = width * (i / n - 0.5)
      block(g, m.steel, u, (plinth + H) / 2, 0, 0.004, H - plinth, 0.006)
      block(g, m.bronze, u - 0.002, (plinth + H) / 2, 0.003, 0.002, H - plinth, 0.002)
    }
    for (const y of [plinth + 0.009, H - 0.054]) block(g, m.steel, 0, y, 0, width, 0.017, 0.019)
    block(g, m.bronze, 0, 0.028, 0.003, width, 0.032, 0.017)
  }
  // The visitor corridor continues through both openings in the raster.
  panel(root, m.stone, 0, 0, rear * 0.5, 5.39, rear).rotation.x = -q
  panel(root, m.ivory, 0, H + 0.003, rear * 0.5, 5.39, rear).rotation.x = q
  panel(root, m.stone, 0.135, H / 2, rear - 0.05, 5.12, H).rotation.y = Math.PI
  block(root, m.stone, 0.135, 0.055, rear - 0.083, 5.12, 0.11, 0.062)
  deck(0, glass * 0.5, S * 2, glass)
  deck((edge + S) / 2, (glass + end) / 2, S - edge, end - glass)
  block(root, m.plum, 0, H / 2, -0.024, 2 * S, H, 0.048)
  for (const s of [-1, 1]) {
    const d = s < 0 ? glass : end
    block(root, m.plum, s * S, H / 2, d / 2, 0.04, H, d)
    block(root, m.ivory, s * (S + 0.034), H / 2, d / 2, 0.032, H, d)
  }
  // Rectangular inset behind the Burgundy mechanism, visible in both views.
  const inset = group(root, 1.667, plinth, 0)
  block(inset, m.stand, 0, 0.98, 0.003, 0.588, 1.96, 0.006)
  for (const sign of [-1, 1]) block(inset, m.ceiling, sign * 0.306, 0.987, 0.008, 0.022, 1.974, 0.015)
  block(inset, m.ceiling, 0, 1.985, 0.008, 0.634, 0.036, 0.015)
  pane((edge - S) / 2, glass, 0, S + edge, 4)
  pane(edge, (glass + end) / 2, -q, end - glass, 1)
  pane((edge + S) / 2, end, 0, S - edge, 1)
  const bulb = mat({ color: 0xffedc4 })
  for (const [u, d] of [
    [-1.24, 0.78],
    [0, 0.89],
    [1.24, 0.78],
    [-1.12, 1.77],
    [1.12, 1.77],
  ]) {
    const g = group(root, u, H - 0.059, d)
    add(g, new T.CylinderGeometry(0.073, 0.066, 0.029, 24), m.black)
    add(g, new T.CylinderGeometry(0.043, 0.043, 0.004, 24), bulb, 0, -0.017, 0)
  }
  batch(root, Object.values(m))
  root.position.set(X + axis, floor611, Z + rear)
  root.rotation.y = Math.PI
  scene.add(root)
}
