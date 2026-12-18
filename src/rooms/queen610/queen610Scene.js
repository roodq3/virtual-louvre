import * as T from 'three'
import { group, mat, batch, add } from '../../core/scene.js'
import { block, panel } from '../ramesside/ramessideScene.js'
import {
  queen610Origin,
  queen610Cuts,
  queen610,
  axis,
  rear,
  sideWall,
  returnEdge,
  glass,
  plinth,
  end,
  sideCentre,
  floor610,
} from './queen610.js'
import { finish610 } from './queen610Finish.js'
const pi = Math.PI,
  q = pi * 0.5,
  H = 3.14,
  S = sideWall,
  R = returnEdge
export function queen610Room(scene, cuts, texture) {
  const [X, Z] = queen610Origin
  for (const [a, b, w, d] of queen610Cuts) cuts.push([X + a, Z + b, w, d])
  if (!texture) return
  const root = new T.Group(),
    m = finish610(texture)
  function deck(x, d, w, l) {
    block(root, m.stone, x, plinth * 0.49, d, w, plinth * 0.98, l)
    block(root, m.oak, x, plinth - 0.008, d, w, 0.016, l)
    block(root, m.ceiling, x, H - 0.026, d, w, 0.052, l)
  }
  function window(g, w, count) {
    panel(g, m.glass, 0, (plinth + H) / 2, 0, w, H - plinth)
    for (let i = 0; i <= count; i++) block(g, m.steel, w * (i / count - 0.5), H * 0.5, 0, 0.003, H, 0.004)
    for (const y of [plinth + 0.006, H - 0.064]) block(g, m.bronze, 0, y, 0, w, 0.012, 0.015)
  }
  // The alcove and its two projecting returns have a common raised floor.
  panel(root, m.stone, 0, 0, rear * 0.5, 5.17, rear).rotation.x = -q
  panel(root, m.ivory, 0, H + 0.003, rear * 0.5, 5.17, rear).rotation.x = q
  panel(root, m.stone, 0.08, H * 0.5, rear - 0.048, 5.96, H).rotation.y = pi
  block(root, m.stone, 0.08, 0.052, rear - 0.091, 5.96, 0.104, 0.078)
  deck(0, glass / 2, S * 2, glass)
  block(root, m.plum, 0, H / 2, -0.029, 2 * S, H, 0.058)
  window(group(root, 0, 0, glass), R * 2, 3)
  for (const sign of [-1, 1]) {
    const x = S * sign,
      mid = (end + glass) / 2
    deck(sign * (R + S) * 0.5, mid, S - R, end - glass)
    block(root, m.plum, x, H / 2, end / 2, 0.056, H, end)
    block(root, m.ivory, x + 0.046 * sign, H / 2, end / 2, 0.043, H, end + 0.02)
    block(root, m.stone, sign * (S + R) * 0.5, H * 0.5, end + 0.012, S - R + 0.126, H, 0.056)
    block(root, m.steel, sign * (R - 0.009), H * 0.5, end + 0.046, 0.013, H, 0.013)
    window(group(root, sign * R, 0, mid, -q * sign), end - glass, 3)
    const y = 1.173
    block(root, m.stand, sign * 1.34, (plinth + y) / 2, 0.295, 0.418, y - plinth, 0.438)
    block(root, m.plum, sign * 1.34, y - 0.009, 0.295, 0.42, 0.018, 0.44)
    block(root, m.stand, sign * 1.34, y - 0.042, 0.295, 0.426, 0.008, 0.446)
  }
  for (const w of queen610.filter((w) => [2252, 2253, 2254, 2255, 2264, 2265].includes(w.id))) {
    const side = w.wall === 'right'
    const u = side ? S : axis - w.s,
      d = side ? rear - w.t : 0,
      span = w.fw + 0.034,
      l = side ? 0.267 : 0.206
    const shelf = group(root, u, w.foot, d, side ? -q : 0)
    block(shelf, m.plum, 0, -0.009, l * 0.5, span, 0.018, l)
    // Shelf shadows have parallel sides and a slight offset from the overhead rail.
    const sh = panel(
      shelf,
      mat({
        color: 0x0b050d,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
      0.018,
      -l * 0.63,
      0.032,
      span,
      l * 1.24,
    )
    sh.rotation.z = 0.125
  }
  const lamp = mat({ color: 0xffefcb })
  for (const [u, d] of [
    [-1.38, 0.68],
    [0, 0.77],
    [1.38, 0.68],
    [-1.96, 2.09],
    [1.95, sideCentre],
  ]) {
    const track = group(root, u, H - 0.056, d)
    add(track, new T.CylinderGeometry(0.086, 0.069, 0.037, 18), m.black)
    add(track, new T.CylinderGeometry(0.051, 0.051, 0.003, 18), lamp, 0, -0.02, 0)
  }
  batch(root, Object.values(m))
  root.position.set(X + axis, floor610, Z + rear)
  root.rotation.y = pi
  scene.add(root)
}
