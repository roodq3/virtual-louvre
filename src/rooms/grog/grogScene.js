import * as T from 'three'
import { group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { grogOrigin, glassLine, grogSets, deskZ } from './grog.js'
import { grogFinish } from './grogFinish.js'
import { furnishing } from './grogObjects.js'
const [X, Z] = grogOrigin,
  q = Math.PI * 0.5,
  signs = [-1, 1]
function install(scene, parent, site) {
  const materials = new Set()
  parent.traverse((o) => {
    if (o.isMesh) materials.add(o.material)
  })
  batch(parent, materials)
  const flat = parent.children.filter((o) => o.isMesh)
  for (const o of flat) {
    if (o.material.transparent) {
      o.raycast = () => {}
      o.renderOrder = 4
    } else if (site?.ref) o.userData.roomCase = site
    else if (site) o.userData.art = site.id
  }
  parent.position.set(X, 0, Z)
  scene.add(parent)
  return flat
}
function boiserie(g, m, width, back) {
  panel(g, m.wall, 0, 2.697, 0.018, width, 5.394)
  // Plinth, dado, chair rail, cornice and a row of dentils.
  for (const [y, h, d, paint] of [
    [0.076, 0.152, 0.061, m.putty],
    [0.153, 0.022, 0.069, m.pale],
    [0.971, 0.019, 0.037, m.pale],
    [1.014, 0.066, 0.038, m.wall],
    [1.053, 0.015, 0.041, m.putty],
    [1.078, 0.031, 0.063, m.pale],
    [1.107, 0.023, 0.043, m.wall],
    [4.988, 0.028, 0.041, m.pale],
    [5.023, 0.036, 0.084, m.pale],
    [5.075, 0.023, 0.064, m.putty],
    [5.131, 0.088, 0.098, m.wall],
    [5.187, 0.022, 0.124, m.pale],
    [5.223, 0.028, 0.146, m.shadow],
    [5.276, 0.075, 0.182, m.pale],
    [5.334, 0.074, 0.222, m.wall],
    [5.375, 0.023, 0.292, m.pale],
  ])
    block(g, paint, 0, y, d / 2, width, h, d)
  const count = Math.floor(width / 0.054)
  for (let i = 0; i < count; i++)
    block(g, m.pale, width * ((i + 0.5) / count - 0.5), 5.211, 0.133, 0.029, 0.041, 0.039)
  const n = back ? 5 : 3
  for (let i = 0; i < n; i++)
    frame(g, m.pale, width * ((i + 0.5) / n - 0.5), 0.574, 0.032, width / n - 0.129, 0.668, 0.019, 0.019)
  for (const s of signs) {
    const x = s * (back ? 2.199 : 1.405),
      w = back ? 0.539 : 0.165
    block(g, m.putty, x, 3.027, 0.022, w + 0.09, 3.627, 0.012)
    panel(g, m.wall, x, 3.027, 0.033, w + 0.033, 3.573)
    frame(g, m.pale, x, 3.027, 0.043, w, 3.545, 0.032, 0.019)
    frame(g, m.pale, x, 3.027, 0.058, w - 0.049, 3.49, 0.011, 0.012)
    if (back) {
      block(g, m.wall, s * 1.856, 3.023, 0.068, 0.124, 3.844, 0.109)
      for (const a of signs) block(g, m.pale, s * 1.856 + a * 0.05, 3.023, 0.129, 0.013, 3.844, 0.016)
    }
  }
}
export function grogRoom(scene, cuts, texture) {
  // The south edge is a shared open route from room 623 to 630.
  cuts.push([X, Z + glassLine * 0.5, 2.723, glassLine * 0.5])
  if (!texture) return
  const m = grogFinish(texture),
    root = new T.Group()
  panel(root, m.floor, 0, 0.011, 2.855, 5.46, 5.71).rotation.x = -q
  panel(root, m.pale, 0, 5.382, 2.844, 5.48, 5.75).rotation.x = q
  boiserie(root, m, 5.46, true)
  for (const s of signs) {
    boiserie(group(root, 2.73 * s, 0, 1.566, -s * q), m, 3.132, false)
    panel(
      group(root, s * 2.711, 0, (3.12 + glassLine) / 2, -s * q),
      m.glass,
      0,
      2.65,
      0,
      glassLine - 3.12,
      5.3,
    )
    block(root, m.pale, s * 2.706, 2.65, glassLine, 0.048, 5.3, 0.074)
    block(root, m.shadow, s * 2.672, 2.645, glassLine, 0.009, 5.29, 0.021)
    block(root, m.wall, s * 2.675, 4.784, 4.396, 0.12, 1.213, 2.569)
    block(root, m.pale, s * 2.674, 4.18, 4.396, 0.171, 0.091, 2.569)
  }
  for (const x of [-0.95, 0.95]) block(root, m.glass, x, 2.594, glassLine, 0.004, 5.2, 0.009)
  panel(root, m.glass, 0, 2.592, glassLine, 5.382, 5.133)
  block(root, m.shadow, 0, 0.025, glassLine, 5.44, 0.026, 0.056)
  block(root, m.pale, 0, 5.296, glassLine, 5.44, 0.17, 0.225)
  // Red fabric suspension visible in _MG_6236 and both side views.
  const drop = group(root, 0, 0, deskZ)
  for (let i = -3; i <= 3; i++) {
    block(drop, m.satin, i * 0.019, 4.32, 0.008 * Math.cos(i * 3), 0.023, 2.127, 0.065)
  }
  install(scene, root)
}
export function grogObject(scene, w, texture) {
  const m = grogFinish(texture)
  function draw(site) {
    const root = new T.Group()
    furnishing(group(root, site.u, site.foot, site.d, site.angle), m, site)
    return install(scene, root, site)
  }
  if (w.id === 2624) for (const pair of grogSets) draw(pair)
  return draw(w)
}
