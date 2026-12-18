import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { group, batch, mat, add } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, bead, curve } from '../rocaille/rocaille.js'
import { breteuilFinish } from './breteuilFinish.js'
import { breteuilOrigin, breteuilCuts, floor618 } from './breteuil.js'
import {
  radius618 as R,
  half618 as B,
  sideDoor618,
  northDoor618,
  lamp618,
  offset618,
  base618,
} from './breteuilPlan.js'

const Q = Math.PI / 2,
  S = 3.594,
  D = (R - B) * Math.SQRT2,
  signs = [-1, 1]
// Only interior geometry is reflected. The virtual camera cannot see
// the four mirrors themselves or the other wings on this floor.
const mirrorLayer = 4
export function reflectInterior(g) {
  g.traverse((o) => {
    if (o.isMesh && !o.isReflector) o.layers.enable(mirrorLayer)
  })
}
function mirror(root, x, y, width, height, depth) {
  const shape = mergeGeometries([
    new T.PlaneGeometry(width, height),
    new T.CircleGeometry(width / 2, 42, 0, Math.PI).translate(0, S - y, 0),
  ])
  const mirror = new Reflector(shape, {
    textureWidth: 928,
    textureHeight: 632,
    color: 0x7d7973,
    multisample: 0,
  })
  // Slight silvering and a narrow low-pass filter suppress specular
  // sparkle on the thin candle arms reflected at half resolution.
  mirror.material.fragmentShader = mirror.material.fragmentShader
    .replace(
      'vec4 base = texture2DProj( tDiffuse, vUv );',
      `
  vec2 q=vUv.xy/vUv.w;
  vec2 offset=vec2(.42/928.,.42/632.);
  vec4 base=.25*(texture2D(tDiffuse,q+offset)+texture2D(tDiffuse,q-offset)
    +texture2D(tDiffuse,q+vec2(-offset.x,offset.y))+texture2D(tDiffuse,q+vec2(offset.x,-offset.y)));
 `,
    )
    .replace('blendOverlay( base.rgb, color )', 'mix(base.rgb*vec3(.83,.839,.85),vec3(.616,.622,.635),.12)')
  mirror.camera.layers.set(mirrorLayer)
  mirror.position.set(x, y, depth)
  // Reuse the last reflection at a distance, including when walking
  // through the other salons. Clip the reflected scene at the mirror.
  const draw = mirror.onBeforeRender
  mirror.onBeforeRender = function (renderer, scene, camera) {
    if (camera.position.distanceToSquared(this.getWorldPosition(pos)) < 110)
      draw.call(this, renderer, scene, camera)
  }
  root.add(mirror)
}
const pos = new T.Vector3()
function cornice(g, m, w) {
  for (const [y, h, d, color] of [
    [-0.118, 0.067, 0.047, m.wall],
    [-0.071, 0.024, 0.071, m.gold],
    [-0.04, 0.038, 0.09, m.white],
    [-0.012, 0.017, 0.113, m.gold],
    [0.009, 0.027, 0.13, m.white],
  ])
    block(g, color, 0, S + y, d * 0.44, w + d * 0.72, h, d)
}
function plinth(g, m) {
  block(g, m.rock, 0, 0.029, 0, 0.454, 0.058, 0.454)
  turn(g, m.rock, [
    [0.184, 0.058],
    [0.217, 0.063],
    [0.22, 0.085],
    [0.196, 0.099],
    [0.205, 0.134],
    [0.169, 0.16],
    [0.168, 0.185],
    [0, 0.185],
  ])
  turn(
    g,
    m.amber,
    [
      [0.165, 0.16],
      [0.174, 0.179],
      [0.167, 0.197],
      [0.149, 1.235],
      [0.152, 1.259],
      [0.15, 1.273],
      [0, 1.274],
    ],
    0,
    0,
    0,
    36,
  )
  turn(g, m.gold, [
    [0.144, 1.236],
    [0.166, 1.245],
    [0.163, 1.252],
    [0.159, 1.258],
    [0.16, base618],
    [0, base618],
  ])
}
function portal(g, m, north, east) {
  const w = north ? northDoor618 : sideDoor618,
    h = north ? 3.09 : 3.152,
    d = north ? 1.471 : east ? 1.19 : 1.066
  for (const s of signs) {
    const a = (B + w / 2) * 0.5,
      span = B - w / 2
    block(g, m.wall, s * a, S * 0.5, -0.054, span + 0.012, S, 0.108)
    block(g, m.white, s * a, 0.201, 0.013, span, 0.402, 0.026)
    if (!north) {
      const x = s * offset618
      frame(g, m.wall, x, 1.953, 0.02, 0.69, 2.773, 0.058, 0.043)
      frame(g, m.gold, x, 1.953, 0.015, 0.632, 2.695, 0.016, 0.029)
      frame(g, m.white, x, 1.953, 0.008, 0.566, 2.629, 0.012, 0.017)
      plinth(group(g, x, 0, R - lamp618), m)
    }
    block(g, m.wall, s * (w * 0.5 + 0.041), h * 0.5, -d * 0.5, 0.082, h, d)
    block(g, m.white, s * (w * 0.5 + 0.041), 0.201, -d * 0.5, 0.085, 0.402, d)
    block(g, m.white, s * (w * 0.5 + 0.027), h * 0.5, 0.009, 0.054, h, 0.018)
  }
  block(g, m.wall, 0, (h + S) / 2, -0.04, w + 0.03, S - h, 0.08)
  block(g, m.white, 0, h + 0.035, -d * 0.5 + 0.01, w + 0.15, 0.07, d + 0.02)
  panel(g, m.white, 0, 0, -d * 0.5, w, d + 0.002).rotation.x = -Q
  // Light bouncing in from the adjoining doorways as seen in the glass.
  const bounce = panel(g, m.reflectedDoor, 0, h / 2, -d, w, h)
  bounce.userData.mirrorOnly = true
}
function reveal(g, m, width, height, depth) {
  const r = width / 2
  const arch = add(
    g,
    new T.CylinderGeometry(r, r, depth, 42, 1, true, -Q, Math.PI),
    m.reveal,
    0,
    height,
    -depth / 2,
  )
  arch.rotation.x = -Q
  for (const [k, d, size, material] of [
    [0, 0, 0.018, m.gold],
    [0.035, 0.012, 0.014, m.white],
    [0.063, 0.014, 0.009, m.gold],
    [0.095, 0.017, 0.022, m.wall],
    [0.137, 0.01, 0.013, m.gold],
  ]) {
    add(g, new T.TorusGeometry(r + k, size, 7, 54, Math.PI), material, 0, height, d)
  }
}
function daylight(g, m) {
  const width = 1.988,
    r = width / 2
  for (const s of signs) {
    block(g, m.wall, (s * (B + r)) / 2, S / 2, -0.053, B - r, S, 0.106)
    block(g, m.white, (s * (B + r)) / 2, 0.2, 0.01, B - r, 0.4, 0.026)
    block(g, m.wall, s * (r + 0.027), S / 2, -0.172, 0.054, S, 0.345)
    const pillar = group(g, s * 1.093, 0, 0.31)
    block(pillar, m.rock, 0, 0.039, 0, 0.342, 0.078, 0.342)
    turn(pillar, m.gold, [
      [0.149, 0.078],
      [0.187, 0.091],
      [0.172, 0.118],
      [0.156, 0.131],
      [0.168, 0.153],
      [0.141, 0.171],
      [0, 0.174],
    ])
    turn(pillar, m.rock, [
      [0.146, 0.161],
      [0.129, 2.237],
      [0.14, 2.255],
      [0, 2.26],
    ])
    turn(pillar, m.gold, [
      [0.132, 2.225],
      [0.152, 2.247],
      [0.135, 2.276],
      [0.156, 2.394],
      [0.187, 2.466],
      [0.182, 2.493],
      [0.211, 2.501],
      [0.21, 2.52],
      [0, 2.52],
    ])
    for (let i = 0; i < 12; i++) {
      const h = group(pillar, 0, 0, 0, (i * Math.PI) / 6)
      bead(h, m.gold, 0, 2.347, 0.154, 0.031, 0.06, 0.013).rotation.x = 0.28
      curve(
        h,
        m.gold,
        [
          [0, 2.278, 0.133],
          [0, 2.375, 0.161],
          [0.024, 2.454, 0.19],
          [0.052, 2.449, 0.19],
          [0.041, 2.428, 0.19],
        ],
        0.009,
        10,
      )
    }
  }
  panel(g, m.curtain, 0, S / 2, -0.342, width, S + 0.002)
  add(g, new T.CircleGeometry(r, 48, 0, Math.PI), m.curtain, 0, S, -0.342)
  block(g, m.white, 0, (S + r) / 2, -0.335, 0.023, S + r, 0.012)
  reveal(g, m, width, S, 0.341)
}
function oblique(g, m) {
  const w = D - 0.127,
    h = S - 0.633
  block(g, m.wall, 0, S / 2, -0.056, D + 0.024, S, 0.112)
  block(g, m.white, 0, 0.202, 0.019, D, 0.404, 0.038)
  frame(g, m.white, 0, 0.447 + h / 2, 0.022, w, h, 0.041, 0.035)
  frame(g, m.gold, 0, 0.447 + h / 2, 0.042, w, h, 0.012, 0.012)
  mirror(g, 0, 0.447 + h / 2, w, h, 0.029)
  block(g, m.edge, 0, 0.447 + h / 2, 0.034, 0.004, h, 0.004)
  for (const a of [0.333, 0.666]) block(g, m.edge, 0, 0.447 + h * a, 0.034, w, 0.004, 0.004)
  reveal(g, m, w, S, 0.083)

  for (const x of [-0.74, 0.74]) {
    const lamp = group(g, x, S + 0.068, 0.161)
    lamp.rotation.x = 0.54
    block(lamp, m.edge, 0, -0.04, 0, 0.044, 0.112, 0.043)
    add(lamp, new T.CylinderGeometry(0.044, 0.056, 0.085, 12), m.edge)
    add(lamp, new T.CylinderGeometry(0.037, 0.04, 0.004, 12), m.bulb, 0, 0.043, 0)
  }
}
export function breteuilRoom(scene, cuts, texture) {
  const [x, z] = breteuilOrigin
  for (const [s, t, w, h] of breteuilCuts) cuts.push([x + s, z + t, w, h])
  if (!texture) return
  const g = new T.Group(),
    m = breteuilFinish(texture)
  m.edge = mat({ color: 0x4a4239 })
  m.bulb = mat({ color: 0xfff9e5 })
  m.reflectedDoor = mat({ color: 0xe7dbca })
  m.reveal = mat({ color: 0xe1ceae, side: T.DoubleSide })
  panel(g, m.floor, 0, 0, 0, 2 * R + 0.002, 2 * R + 0.002).rotation.x = -Q
  for (let i = 0; i < 8; i++) {
    const a = (i * Q) / 2,
      r = i % 2 ? (R + B) / Math.SQRT2 : R
    const bay = group(g, r * Math.sin(a), 0, -r * Math.cos(a), -a)
    if (i !== 4) cornice(bay, m, i % 2 ? D : 2 * B)
    else for (const k of signs) cornice(group(bay, (k * (B + 1.008)) / 2, 0, 0), m, B - 1.008)
    if (i % 2) oblique(bay, m)
    else if (i === 4) daylight(bay, m)
    else portal(bay, m, !i, i === 2)
  }
  batch(
    g,
    Object.values(m).filter((v) => v !== m.reflectedDoor),
  )
  reflectInterior(g)
  g.traverse((o) => {
    if (o.userData.mirrorOnly) o.layers.set(mirrorLayer)
  })
  g.position.set(x, floor618, z)
  scene.add(g)
}
