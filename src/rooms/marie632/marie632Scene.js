import * as T from 'three'
import { group } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, rosette, turn } from '../rocaille/rocaille.js'
import { createSalon, salonWall } from '../salonMirror/salonMirror.js'
import { marie632Origin, glassLine, marie632Sets, mantelTop } from './marie632.js'
import { furnish } from './marie632Objects.js'

const [X, Z] = marie632Origin
const pi = Math.PI,
  q = pi / 2
const { rooms, finishes, install, mirror } = createSalon(marie632Origin, glassLine, false, true)
const sides = [-1, 1]

function moulding(g, m, x, y, w, h) {
  frame(g, m.bronze, x, y, 0.047, w + 0.058, h + 0.058, 0.016, 0.046)
  frame(g, m.giltWood, x, y, 0.066, w, h, 0.032, 0.033)
  frame(g, m.light, x, y, 0.086, w + 0.007, h + 0.007, 0.006, 0.008)
  frame(g, m.light, x, y, 0.079, w + 0.046, h + 0.046, 0.004, 0.01)
}
function silk(g, m, x, w) {
  const y = 2.51,
    h = 2.814
  moulding(g, m, x, y, w, h)
  const fabric = panel(g, m.picture('/rooms/marie63237213315.jpg', true), x, y, 0.044, w, h)
  // Project the right-hand panel in Dalbéra's view 37213315.
  // Stay inside the lit lower-left corner, clear of the candle and frame.
  const geom = new T.PlaneGeometry(w, h, 4, 12)
  fabric.geometry.dispose()
  fabric.geometry = geom
  const uv = geom.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const t = 1 - uv.getY(i),
      u = uv.getX(i)
    const start = 42 - 30 * u
    uv.setXY(i, (346 + u * (102 - 4 * t)) / 510, 1 - (start + (393 + 5 * u - start) * t) / 690)
  }
}
function hearth(g, m) {
  const p = group(g, 0, 0, 0.042)
  block(p, m.black, 0, 0.531, 0.009, 1.35, 1.037, 0.037)
  block(p, m.white, 0, 0.025, 0.314, 1.55, 0.024, 0.616)
  for (const s of sides) {
    block(p, m.white, s * 0.678, 0.536, 0.153, 0.164, 1.015, 0.293)
    block(p, m.marble, s * 0.674, 0.536, 0.297, 0.113, 0.887, 0.017)
    block(p, m.white, s * 0.676, 0.087, 0.159, 0.184, 0.102, 0.321)
    block(p, m.cream, s * 0.675, 1.004, 0.163, 0.194, 0.032, 0.33)
    for (let j = -2; j <= 2; j++) block(p, m.white, s * 0.676 + j * 0.019, 0.54, 0.308, 0.011, 0.78, 0.008)
  }
  block(p, m.marble, 0, 1.06, 0.151, 1.54, 0.143, 0.297)
  block(p, m.white, 0, 1.076, 0.303, 1.521, 0.117, 0.021)
  block(p, m.white, 0, mantelTop - 0.018, 0.182, 1.586, 0.036, 0.38)
  block(p, m.cream, 0, 1.131, 0.171, 1.552, 0.021, 0.343)
}
function rail(g, m) {
  for (const x of [-1.79, -0.584, 0.584, 1.79]) {
    turn(
      g,
      m.lapis,
      [
        [0.074, 0.014],
        [0.074, 0.03],
        [0.012, 0.045],
        [0.011, 0.51],
        [0.014, 0.535],
        [0, 0.541],
      ],
      x,
      0,
      4.971,
      12,
    )
  }
  block(g, m.lapis, 0, 0.515, 4.971, 3.62, 0.011, 0.013)
}
export function marie632Room(scene, cuts, texture) {
  cuts.push([X, Z + glassLine / 2, 1.949, glassLine / 2])
  if (!texture) return
  const proxy = new T.Scene()
  proxy.background = new T.Color(0x837366)
  rooms.set(scene, proxy)
  const m = finishes(texture),
    root = new T.Group()
  panel(root, m.floor, 0, 0.012, 4.132, 3.9, 8.27).rotation.x = -q
  panel(root, m.cream, 0, 4.498, 4.175, 3.9, 8.36).rotation.x = q
  salonWall(root, m, 3.9)
  mirror(scene, 0, 2.51, 0.058, 1.318, 2.814, 0)
  moulding(root, m, 0, 2.51, 1.318, 2.814)
  for (const s of sides) {
    silk(root, m, 1.319 * s, 1.11)
    const side = group(root, s * 1.95, 0, 2.942, -s * q)
    salonWall(side, m, 5.884)
    silk(side, m, -2.294 * s, 1.073)
    silk(side, m, 2.294 * s, 1.073)
    const h = s < 0 ? 2.711 : 2.814
    mirror(scene, 1.892 * s, 3.917 - h / 2, 2.942, 1.467, h, -s * q)
    moulding(side, m, 0, 3.917 - h / 2, 1.467, h)
    for (const k of sides) {
      frame(side, m.trim, 1.392 * k, 2.698, 0.024, 0.63, 2.348, 0.021, 0.018)
      frame(side, m.cream, 1.392 * k, 2.698, 0.043, 0.59, 2.309, 0.015, 0.015)
      frame(side, m.cream, 1.392 * k, 1.262, 0.041, 0.59, 0.287, 0.024, 0.028)
    }
    if (s < 0) hearth(side, m)
    block(root, m.cream, s * 1.912, 2.229, glassLine, 0.07, 4.473, 0.097)
    block(root, m.trim, s * 1.935, 2.203, glassLine + 0.059, 0.047, 4.39, 0.044)
    const chain = group(root, 0, 0, 2.872)
    for (let j = 0; j < 9; j++) bead(chain, m.gilt, s * 0.006, 3.763 + j * 0.083, 0, 0.009, 0.059, 0.01)
  }
  rail(root, m)
  block(root, m.cream, 0, 4.233, glassLine, 3.9, 0.56, 0.184)
  block(root, m.trim, 0, 3.946, glassLine, 3.9, 0.052, 0.22)
  panel(root, m.glass, 0, 1.975, glassLine, 3.79, 3.916)
  for (const x of [-0.632, 0.632]) block(root, m.glass, x, 1.964, glassLine, 0.008, 3.886, 0.01)
  block(root, m.bronze, 0, 0.03, glassLine, 3.786, 0.042, 0.026)
  const rose = group(root, 0, 4.475, 2.872)
  rose.rotation.x = q
  rosette(rose, m.gilt, 0, 0, 0, 0.075)
  install(scene, root)
  const back = group(proxy, X, 0, Z + 8.346, pi)
  salonWall(back, m, 5.4)
  for (const j of [-1, 0, 1]) {
    frame(back, m.trim, j * 1.68, 2.42, 0.058, 1.545, 2.7, 0.035, 0.035)
    frame(back, m.cream, j * 1.68, 2.42, 0.073, 1.485, 2.64, 0.024, 0.025)
  }
}
export function marie632Object(scene, w, texture) {
  const m = finishes(texture)
  const draw = (site) => {
    const root = new T.Group()
    furnish(group(root, site.u, site.foot, site.d, site.angle), m, site)
    return install(scene, root, site)
  }
  if (w.id === 2661) for (const v of marie632Sets) draw(v)
  return draw(w)
}
