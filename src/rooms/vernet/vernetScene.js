import * as T from 'three'
import { add, group, plane, mat, batch } from '../../core/scene.js'
import { vernetOrigin, vernetCuts, medals, cases, vernet } from './vernet.js'
import {
  roomFinishes,
  block,
  panel,
  frame,
  pilaster,
  portal,
  display,
  windowBay,
  vault,
} from '../ramesside/ramessideScene.js'

const pi = Math.PI,
  q = pi / 2
export function glassTable(parent, m, entry, works = vernet) {
  const [number, x, z, w, d, deck, h] = entry
  const g = group(parent, x, 0, z)
  for (const sign of [-1, 1]) {
    const s = sign * (d / 2 - 0.045)
    block(g, m.iron, 0, deck / 2, s, w, deck, 0.09)
    block(g, m.dark, 0, 0.034, s, w - 0.024, 0.068, 0.084)
    panel(group(g, 0, 0, (sign * d) / 2, sign === 1 ? 0 : pi), m.glass, 0, (h + deck) / 2, 0, w, h - deck)
    panel(group(g, (sign * w) / 2, 0, 0, sign * q), m.glass, 0, (h + deck) / 2, 0, d, h - deck)
    for (const side of [-1, 1])
      block(g, m.edge, (sign * w) / 2, (h + deck) / 2, (side * d) / 2, 0.009, h - deck, 0.009)
    block(g, m.iron, sign * (w / 2 - 0.031), h, 0, 0.062, 0.057, d + 0.028)
    block(g, m.iron, 0, h, sign * (d / 2 - 0.025), w, 0.056, 0.05)
  }
  block(g, m.iron, 0, deck - 0.068, 0, w + 0.013, 0.135, d + 0.01)
  block(g, m.white, 0, deck - 0.01, 0, w - 0.03, 0.02, d - 0.03)
  block(g, m.glass, 0, h - 0.019, 0, w, 0.012, d)
  for (const side of [-1, 1]) {
    const r = side * d * 0.312
    block(g, m.iron, 0, h + 0.032, r, w, 0.064, 0.113)
    block(g, m.lamp, 0, h - 0.006, r, w - 0.065, 0.016, 0.103)
  }
  for (const piece of works.filter((v) => v.ramCase === number)) {
    const dx = piece.s - x,
      dz = piece.t - z
    const base = piece.y - piece.fh / 2
    if (piece.picot && (base > deck + 0.002 || piece.id === 1973)) {
      const h = piece.id === 1973 ? 0.065 : base - deck
      const thin = [1962, 1964, 1967, 1969, 1971].includes(piece.id)
      const surf = piece.id === 1965 ? m.red : thin ? m.iron : m.white
      const dxSize = Math.min(w - 0.05, piece.fd + 0.016),
        dzSize = piece.fw + 0.014
      block(g, surf, dx, deck + h * 0.5, dz, thin ? 0.01 : dxSize, h, thin ? 0.01 : dzSize)
      if (thin) {
        block(g, surf, dx, deck + 0.003, dz, dxSize, 0.006, dzSize)
        block(g, surf, dx, deck + h - 0.002, dz, dxSize * 0.73, 0.004, dzSize * 0.73)
      }
    } else if (piece.joseph && base > deck + 0.005) {
      const h = base - deck
      block(
        g,
        piece.id === 1941 ? m.dark : piece.id === 1945 ? m.red : m.white,
        dx,
        deck + h * 0.5,
        dz,
        Math.min(piece.fd + 0.03, w - 0.05),
        h,
        piece.fw + 0.035,
      )
    } else if (piece.id === 1905) {
      block(g, m.iron, dx - 0.012, deck + 0.006, dz - 0.045, 0.061, 0.012, 0.034)
      block(g, m.iron, dx - 0.017, deck + 0.104, dz - 0.046, 0.01, 0.206, 0.01)
    } else if (base > deck + 0.01)
      block(g, m.white, dx, (deck + base) / 2, dz, 0.14, base - deck, piece.fw + 0.042)
    // Soft contact on the illuminated platform.
    const shadow = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 st;void main(){vec2 d=st-.5;gl_FragColor=vec4(.21,.12,.03,.61*exp(-dot(d,d)*18.));}',
    })
    panel(
      g,
      shadow,
      dx,
      deck + 0.001,
      dz,
      Math.min(0.71, (piece.fd || piece.depth || 0.116) * 1.95),
      Math.min(0.74, piece.fw * 1.57),
    ).rotation.x = -q
  }
}

export function wainscot(g, m, width) {
  block(g, m.cream, 0, 2.77, -0.075, width, 5.56, 0.174)
  block(g, m.red, 0, 0.563, 0.056, width, 1.113, 0.096)
  for (const [y, h, d, finish] of [
    [0.073, 0.15, 0.18, m.dark],
    [0.234, 0.049, 0.141, m.gold],
    [1.044, 0.084, 0.18, m.cream],
    [1.129, 0.024, 0.169, m.gold],
    [3.662, 0.03, 0.106, m.gold],
    [4.714, 0.054, 0.16, m.gold],
  ]) {
    block(g, finish, 0, y, d * 0.43, width, h, d)
  }
}
export function vernetRoom(scene, cuts, texture) {
  const [X, Z] = vernetOrigin
  for (const [x, z, w, d] of vernetCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z)
  const m = roomFinishes(texture, vernetOrigin)
  m.iron = mat({ color: 0x201d1e })
  m.edge = mat({ color: 0x8f9997, transparent: true, opacity: 0.54 })
  m.white = mat({ color: 0xfff6df })
  panel(g, m.oak, 5.005, 0.018, 4.485, 10.018, 8.976).rotation.x = -q
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 0.064 : 9.946
    const yaw = sign * q
    panel(g, m.oak, x - sign * 0.54, 0.015, 4.94, 1.22, 2.092).rotation.x = -q
    wainscot(group(g, x, 0, 1.89, yaw), m, 3.82)
    wainscot(group(g, x, 0, 7.515, yaw), m, 2.96)
    portal(group(g, x, 0, 4.94, yaw), m, 1.059, 3.217)
    block(g, m.cream, x, 5.721, 4.48, 0.165, 0.771, 8.986)
    display(g, m, x + sign * 0.04, 7.492, yaw, 1.397, 1.312)
    display(g, m, x + sign * 0.04, 1.709, yaw, 1.528, 1.303)
  }
  wainscot(group(g, 5.003, 0, 0.061), m, 10.043)
  wainscot(group(g, 5.003, 0, 8.906, pi), m, 10.04)
  for (const x of [1.53, 5.01, 8.47]) windowBay(g, m, x)
  for (const x of [3.23, 6.78]) {
    pilaster(g, m, x)
    frame(g, m.gold, x, 2.411, 0.211, 1.011, 1.976, 0.033)
    panel(g, m.red, x, 2.411, 0.182, 1.011, 1.976)
  }
  for (const x of [1.866, 8.16]) display(g, m, x, 8.843, pi, 2.723, 1.303, [-0.02, 0.682])
  const pad = mat({ color: 0x994827 })
  block(g, pad, 8.82, 1.702, 8.38, 0.412, 0.534, 0.038)
  for (const x of [8.69, 8.95]) block(g, pad, x, 1.416, 8.38, 0.019, 0.141, 0.111)
  const mirror = group(g, 5.02, 0, 8.84, pi)
  frame(mirror, m.gold, 0, 2.4, 0.136, 2.52, 2.29, 0.085, 0.074)
  frame(mirror, m.gold, 0, 2.4, 0.159, 2.424, 2.194, 0.026, 0.039)
  panel(mirror, m.cream, 0, 2.4, 0.119, 2.426, 2.198)
  for (const [k, x, y, z, angle, w, h] of medals) {
    const rail = group(g, x, y, z, angle)
    frame(rail, m.gold, 0, 0, 0, w, h, 0.038, 0.04)
    frame(rail, m.cream, 0, 0, -0.018, w + 0.092, h + 0.092, 0.025, 0.033)
    frame(rail, m.gold, 0, 0, -0.026, w + 0.151, h + 0.151, 0.018, 0.037)
  }
  for (const entry of cases) glassTable(g, m, entry)
  const bands = [2, 5, 3, 1].map((k) =>
    mat({
      map: texture('/views/cl010061991-' + k + '.jpg', 1500),
      side: T.DoubleSide,
    }),
  )
  vault(g, m, bands)
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.iron, m.white, m.trim, m.lamp], 35)
}
