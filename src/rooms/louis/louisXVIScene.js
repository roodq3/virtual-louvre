import * as T from 'three'
import { group } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, curve, rosette } from '../rocaille/rocaille.js'
import { createSalon, salonWall as wall } from '../salonMirror/salonMirror.js'
import { louisXVIOrigin, glassLine, louisXVISets, mantelTop } from './louisXVI.js'
import { furnish } from './louisXVIObjects.js'
const [X, Z] = louisXVIOrigin
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const { rooms, finishes, install, mirror } = createSalon(louisXVIOrigin, glassLine)

function fireplace(g, m) {
  const fire = group(g, 0, 0, 0.32)
  block(fire, m.black, 0, 0.538, 0.008, 1.421, 1.041, 0.055)
  block(fire, m.umber, 0, 0.477, 0.052, 1.236, 0.866, 0.017)
  for (const s of signs) {
    curve(
      fire,
      m.black,
      [
        [0, 0.169, 0.067],
        [s * 0.32, 0.411, 0.068],
        [s * 0.302, 0.681, 0.067],
        [s * 0.14, 0.65, 0.068],
        [s * 0.162, 0.556, 0.069],
      ],
      0.02,
    )
    for (let i = 0; i < 8; i++)
      bead(fire, m.black, s * (0.23 + 0.024 * i), 0.272 + i * 0.051, 0.074, 0.048, 0.023, 0.022).rotation.z =
        s * 0.918
    block(fire, m.black, s * 0.615, 0.53, 0.196, 0.124, 1.01, 0.382)
    block(fire, m.marble, s * 0.78, 0.557, 0.192, 0.239, 1.07, 0.411)
    block(fire, m.white, s * 0.779, 0.547, 0.402, 0.169, 0.781, 0.021)
    for (let i = -2; i <= 2; i++)
      block(fire, m.marble, s * 0.778 + i * 0.028, 0.56, 0.418, 0.014, 0.784, 0.018)
    for (const y of [0.103, 0.989]) block(fire, m.marble, s * 0.78, y, 0.211, 0.268, 0.131, 0.463)
    rosette(fire, m.white, s * 0.78, 1.077, 0.429, 0.062)
  }
  block(fire, m.black, 0, 1.009, 0.194, 1.29, 0.155, 0.364)
  block(fire, m.marble, 0, 1.098, 0.209, 1.793, 0.161, 0.42)
  block(fire, m.white, 0, 1.157, 0.221, 1.833, 0.035, 0.448)
  block(fire, m.marble, 0, mantelTop - 0.022, 0.218, 1.888, 0.044, 0.471)
  block(fire, m.marble, 0, 0.028, 0.516, 1.87, 0.036, 0.651)
}
function recess(g, m, s) {
  // A blue-grey return is visible beyond the right leaf in _ES_4861.
  // Keep the entire reveal behind glass, with no portal through the plan wall.
  const bay = group(g, 1.663 * s, 0, 0),
    paint = s > 0 ? m.blueGrey : m.cream
  block(bay, paint, 0, 1.632, 0.026, 0.803, 3.24, 0.018)
  for (const y of [0.533, 2.091]) {
    const h = y < 1 ? 0.69 : 2.152
    frame(bay, m.trim, 0, y, 0.043, 0.698, h, 0.018, 0.019)
    frame(bay, paint, 0, y, 0.055, 0.652, h - 0.044, 0.019, 0.016)
  }
  block(bay, m.wall, 0, 3.639, 0.146, 0.86, 0.76, 0.321)
  frame(bay, m.cream, 0, 3.64, 0.316, 0.704, 0.532, 0.034, 0.025)
  for (const x of [-0.403, 0.403]) block(bay, m.cream, x, 1.628, 0.172, 0.043, 3.256, 0.322)
  block(bay, m.trim, 0, 3.271, 0.165, 0.842, 0.037, 0.355)
  if (s === 1) {
    for (let i = 0; i < 8; i++) {
      const x = 0.133 + i * 0.029
      block(bay, i % 2 ? m.sage : m.blueGrey, x, 1.652, 0.068 + (i % 2) * 0.028, 0.044, 3.141, 0.054)
    }
  }
}
export function louisXVIRoom(scene, cuts, texture) {
  cuts.push([X, Z + glassLine / 2, 2.274, glassLine / 2])
  if (!texture) return
  const proxy = new T.Scene()
  proxy.background = new T.Color(0x736453)
  rooms.set(scene, proxy)
  const m = finishes(texture),
    root = new T.Group()
  m.blueGrey = m.material(0x8b9a99)
  m.sage = m.material(0x506359, 10)
  panel(root, m.floor, 0, 0.012, 2.849, 4.55, 5.7).rotation.x = -q
  panel(root, m.cream, 0, 4.498, 2.846, 4.55, 5.711).rotation.x = q
  wall(group(root, 0, 0, 0.288), m, 2.528, 4.488)
  block(root, m.wall, 0, 4.237, 0.253, 4.47, 0.471, 0.063)
  fireplace(root, m)
  mirror(scene, 0, mantelTop + 1.022, 0.35, 1.482, 1.953, 0)
  for (const s of signs) {
    const side = group(root, 2.275 * s, 0, glassLine / 2, -q * s)
    wall(side, m, glassLine)
    const w = s < 0 ? 2.45 : 2.805
    const c = s * (s < 0 ? 1.965 : 1.978) - (s * glassLine) / 2
    frame(side, m.trim, c, 2.473, 0.044, w + 0.024, 2.89, 0.031, 0.022)
    frame(side, m.cream, c, 2.473, 0.059, w + 0.006, 2.869, 0.021, 0.022)
    recess(root, m, s)
    const angle = group(root, 2.125 * s, 0, 0.395, -s * 1.214)
    wall(angle, m, 0.84)
    frame(angle, m.cream, 0, 2.438, 0.035, 0.738, 2.775, 0.035, 0.031)
    frame(root, m.cream, s * 1.079, 2.518, 0.319, 0.346, 2.84, 0.019, 0.016)
    block(root, m.trim, s * 2.232, 2.216, glassLine, 0.068, 4.435, 0.091)
    block(root, m.cream, s * 2.21, 2.216, glassLine + 0.045, 0.022, 4.435, 0.047)
  }
  panel(root, m.glass, 0, 1.954, glassLine, 4.441, 3.892)
  block(root, m.bronze, 0, 0.03, glassLine, 4.49, 0.04, 0.03)
  for (const x of [-0.747, 0.747]) block(root, m.glass, x, 1.961, glassLine, 0.008, 3.92, 0.009)
  block(root, m.wall, 0, 4.214, glassLine, 4.5, 0.574, 0.156)
  block(root, m.cream, 0, 3.924, glassLine, 4.5, 0.085, 0.208)
  for (let i = 0; i < 9; i++) bead(root, m.gilt, -0.075, 3.836 + i * 0.079, 2.277, 0.01, 0.061, 0.01)
  install(scene, root)
  const back = group(proxy, X, 0, Z + 5.68, pi)
  wall(back, m, 6.56)
  for (let j = -2; j <= 2; j++) {
    frame(back, m.trim, j * 1.261, 2.49, 0.045, 1.111, 2.792, 0.028, 0.033)
    frame(back, m.cream, j * 1.261, 2.49, 0.058, 1.042, 2.723, 0.015, 0.022)
  }
}
export function louisXVIObject(scene, w, texture) {
  const m = finishes(texture)
  const draw = (site) => {
    const root = new T.Group()
    furnish(group(root, site.u, site.foot, site.d, site.angle), m, site)
    return install(scene, root, site)
  }
  if (w.id === 2645) for (const v of louisXVISets) draw(v)
  return draw(w)
}
