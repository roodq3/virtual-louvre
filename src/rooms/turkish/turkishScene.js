import * as T from 'three'
import { createSalon } from '../salonMirror/salonMirror.js'
import { add, group } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { turn, curve, bead, crop } from '../rocaille/rocaille.js'
import { turkishOrigin, glassLine, turkishSets } from './turkish.js'
import { furnish } from './turkishObjects.js'

const [X, Z] = turkishOrigin
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]
const { rooms, finishes, install, mirror } = createSalon(turkishOrigin, glassLine, true)
function wall(g, m, w, side) {
  block(g, m.wall, 0, 1.81, 0, w, 3.62, 0.031)
  for (const [y, h, d, mat] of [
    [0.066, 0.132, 0.05, m.trim],
    [0.148, 0.022, 0.056, m.cream],
    [3.505, 0.021, 0.043, m.gilt],
    [3.535, 0.055, 0.074, m.pale],
    [3.578, 0.026, 0.097, m.cream],
    [3.609, 0.026, 0.127, m.gilt],
  ]) {
    block(g, mat, 0, y, d / 2, w, h, d)
  }
  const door = (x) => {
    for (const k of signs) {
      block(g, m.trim, x + k * 0.508, 1.23, 0.046, 0.044, 2.45, 0.063)
      block(g, m.cream, x + k * 0.486, 1.227, 0.068, 0.018, 2.419, 0.022)
    }
    for (const [h, y] of [
      [0.77, 0.613],
      [0.87, 1.793],
      [0.121, 1.168],
    ]) {
      block(g, m.trim, x, y, 0.042, 0.774, h + 0.116, 0.038)
      frame(g, m.cream, x, y, 0.071, 0.713, h + 0.048, 0.024, 0.024)
      frame(g, m.bronze, x, y, 0.074, 0.678, h + 0.012, 0.005, 0.01)
    }
    const border = panel(g, m.front, x, 1.168, 0.082, 0.672, 0.116)
    crop(border.geometry, 0.178, 0.383, 0.104, 0.031)
    block(g, m.cream, x, 2.406, 0.054, 1.062, 0.082, 0.089)
    block(g, m.goldSilk, x, 2.443, 0.097, 1.067, 0.012, 0.02)
  }
  if (!side) {
    for (const s of signs) {
      door(1.705 * s)
      frame(g, m.trim, 2.516 * s, 1.75, 0.057, 0.414, 3.03, 0.033, 0.047)
    }
  } else {
    door(-0.733 * side)
    // The opposite view gives a partial second copy of this painted scheme.
    if (side === 1) {
      for (const [y, a, h] of [
        [1.793, 0.079, 0.87],
        [0.613, 0.454, 0.77],
      ]) {
        const o = panel(g, m.front, -0.733, y, 0.089, 0.66, h)
        crop(o.geometry, 0.72, a, 0.092, h * 0.29)
      }
    }
  }
  const center = side ? 0.625 * side : 0
  for (const s of signs) {
    const x = center + s * (side ? 0.832 : 0.971)
    frame(g, m.gilt, x, 1.735, 0.061, side ? 0.192 : 0.278, 3.3, 0.018, 0.026)
    const strip = panel(g, m.front, x, 1.728, 0.073, side ? 0.19 : 0.272, 3.29)
    crop(strip.geometry, 0.328, 0.001, 0.037, 0.422)
    block(g, m.cream, x, 0.517, 0.08, side ? 0.213 : 0.288, 0.703, 0.035)
    frame(g, m.trim, x, 0.51, 0.094, side ? 0.164 : 0.222, 0.571, 0.01, 0.014)
  }
  const size = side ? 1.411 : 1.445
  const bottom = side === -1 ? 1.062 : 0.101
  frame(g, m.gilt, center, (3.397 + bottom) / 2, 0.062, size, 3.397 - bottom, 0.012, 0.017)
  for (const y of [1.052, 2.114, 2.734]) block(g, m.trim, center, y, 0.104, size, 0.005, 0.006)
  block(g, m.trim, center, 2.23, 0.104, 0.005, 2.25, 0.006)
}
function canopy(g, m) {
  // Quarter ellipses from the cornice to the blue ceiling on the 2016 view.
  const W = 2.795,
    D = 1.827
  for (const s of signs) {
    for (const lateral of [false, true]) {
      const root = group(
        g,
        lateral ? s * W : 0,
        3.604,
        D + (lateral ? 0 : s * D),
        lateral ? -s * q : s === 1 ? pi : 0,
      )
      const length = 2 * (lateral ? D : W)
      const arch = (k, u) => {
        const a = k * q,
          depth = 0.804 * (1 - Math.cos(a))
        return [u * (length / 2 - depth), 0.949 * Math.sin(a), depth]
      }
      const skin = new T.PlaneGeometry(1, 1, 26, 12)
      const pos = skin.attributes.position
      for (let i = 0; i < pos.count; i++) pos.setXYZ(i, ...arch(pos.getY(i) + 0.5, pos.getX(i) * 2))
      skin.computeVertexNormals()
      add(root, skin, m.blue)
      const n = lateral ? 4 : 6
      for (let j = 0; j < n; j++) {
        const u = (2 * j) / n - 1
        curve(
          root,
          m.light,
          Array.from({ length: 10 }, (_, i) => arch(i / 9, u)),
          0.006,
        )
      }
      block(root, m.pale, 0, 0.955, 0.831, length - 1.54, 0.062, 0.075)
      block(root, m.gilt, 0, 0.941, 0.873, length - 1.67, 0.011, 0.014)
      // The blue valance steps down to embroidered pendants between scallops.
      const bays = lateral ? 3 : 5,
        span = length / bays
      block(root, m.blue, 0, -0.118, 0.064, length, 0.241, 0.061)
      for (let j = 0; j < bays; j++) {
        const x = span * (j - (bays - 1) * 0.5)
        const line = (u) => -0.236 - 0.171 * Math.cos(pi * u)
        const drape = new T.PlaneGeometry(span, 1, 20, 5)
        const p = drape.attributes.position
        for (let k = 0; k < p.count; k++) {
          const u = p.getX(k) / span,
            v = 0.5 - p.getY(k)
          p.setXYZ(k, p.getX(k), -0.19 + (line(u) + 0.19) * v, 0.136 + 0.029 * Math.cos(13 * u) * v)
        }
        drape.computeVertexNormals()
        add(root, drape, m.cream, x, 0, 0)
        const scallop = Array.from({ length: 19 }, (_, i) => {
          const u = i / 18 - 0.5
          return [x + span * u, line(u), 0.142 + 0.027 * Math.cos(13 * u)]
        })
        curve(root, m.gilt, scallop, 0.028, 24)
        curve(
          root,
          m.light,
          scallop.map(([a, b, c]) => [a, b - 0.034, c]),
          0.009,
          24,
        )
        for (let i = 1; i < 26; i++) {
          const u = i / 26 - 0.5
          block(
            root,
            m.goldSilk,
            x + u * span,
            line(u) - 0.046,
            0.144 + 0.026 * Math.cos(13 * u),
            span / 31,
            0.061,
            0.012,
          )
        }
        for (const v of [-1, 1]) {
          const a = x + 0.361 * span * v
          block(root, m.blue, a, -0.243, 0.171, 0.195, 0.322, 0.028)
          frame(root, m.goldSilk, a, -0.205, 0.189, 0.129, 0.244, 0.008, 0.013)
          curve(
            root,
            m.light,
            [
              [a - 0.055, -0.09, 0.2],
              [a, -0.178, 0.215],
              [a + 0.056, -0.09, 0.2],
            ],
            0.006,
          )
          turn(
            root,
            m.gilt,
            [
              [0.02, 0],
              [0.035, 0.015],
              [0.015, 0.115],
              [0.009, 0.157],
            ],
            a,
            -0.46,
            0.191,
            10,
          )
        }
      }
    }
  }
  panel(g, m.midnight, 0, 4.592, D, 4.042, 2.142).rotation.x = q
  for (let i = -8; i <= 8; i++)
    for (const s of signs) block(g, m.goldSilk, i * 0.229 + s * 0.018, 4.581, D, 0.011, 0.016, 2.02)
}

export function turkishRoom(scene, cuts, texture) {
  cuts.push([X, Z + glassLine / 2, 2.794, glassLine / 2])
  if (!texture) return
  const proxy = new T.Scene()
  proxy.background = new T.Color(0x3c4b58)
  rooms.set(scene, proxy)
  const root = new T.Group(),
    m = finishes(texture)
  m.front = m.picture('/rooms/turkish291817.jpg', true)
  panel(root, m.floor, 0, 0.012, 2.849, 5.59, 5.7).rotation.x = -q
  panel(root, m.cream, 0, 4.704, 4.704, 5.61, 2.162).rotation.x = q
  wall(root, m, 5.59, 0)
  mirror(scene, 0, 1.749, 0.084, 1.445, 3.296, 0)
  for (const s of signs) {
    const side = group(root, s * 2.795, 0, 1.56, -q * s)
    wall(side, m, 3.12, s)
    const start = s === -1 ? 1.062 : 0.101
    mirror(scene, s * 2.711, (3.397 + start) / 2, 2.185, 1.411, 3.397 - start, -s * q)
    panel(root, m.glass, s * 2.75, 2.234, (3.12 + glassLine) / 2, glassLine - 3.12, 4.47).rotation.y = q
    block(root, m.trim, s * 2.745, 2.226, glassLine, 0.053, 4.45, 0.052)
    block(root, m.trim, s * 2.742, 4.376, 4.404, 0.17, 0.842, 2.54)
    block(root, m.putty, s * 2.742, 3.952, 4.404, 0.186, 0.048, 2.54)
  }
  canopy(root, m)
  panel(root, m.glass, 0, 1.834, glassLine, 5.47, 3.65)
  block(root, m.bronze, 0, 0.036, glassLine, 5.49, 0.052, 0.029)
  for (const x of [-0.91, 0.91]) block(root, m.glass, x, 1.829, glassLine, 0.007, 3.651, 0.008)
  block(root, m.trim, 0, 4.145, glassLine, 5.51, 1.125, 0.189)
  block(root, m.cream, 0, 3.593, glassLine, 5.5, 0.083, 0.256)
  for (let i = 0; i < 12; i++) bead(root, m.gilt, 0, 3.516 + i * 0.089, 1.794, 0.009, 0.067, 0.009)
  install(scene, root)
  // The 2019 reflection shows a blue return with narrow gilt vertical stripes.
  // This only appears in the glass. The transverse public aisle remains open.
  const backdrop = group(proxy, X, 0, Z + 5.68, pi)
  block(backdrop, m.midnight, 0, 2.251, 0, 8, 4.5, 0.032)
  for (let i = -14; i <= 14; i++) block(backdrop, m.light, i * 0.274, 1.98, 0.031, 0.011, 3.7, 0.008)
}
export function turkishObject(scene, w, texture) {
  const m = finishes(texture)
  function draw(site) {
    const root = new T.Group()
    furnish(group(root, site.u, site.foot, site.d, site.angle), m, site)
    return install(scene, root, site)
  }
  if (w.id === 2636) for (const v of turkishSets) draw(v)
  return draw(w)
}
