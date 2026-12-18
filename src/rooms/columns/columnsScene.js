import * as T from 'three'
import { add, group, mat, plane, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { columnsOrigin, columnsCuts, columnsStands, columnsZone } from './columns.js'
import { columnsFinish } from './columnsFinish.js'
const pi = Math.PI,
  q = pi / 2
const cylinder = (g, m, x, y, z, r, h, n = 40) => add(g, new T.CylinderGeometry(r, r, h, n), m, x, y, z)
function ring(g, m, y, r, w) {
  add(g, new T.TorusGeometry(r, w, 6, 44), m, 0, y).rotation.x = q
}
// Each corner on the plan comprises three fluted columns on square plinths.
function column(parent, m, x, z) {
  const g = group(parent, x, 0, z)
  for (const [y, h, w, finish] of [
    [0.084, 0.144, 0.942, m.stone],
    [0.175, 0.052, 0.9, m.stone],
    [0.634, 0.883, 0.838, m.stone],
    [1.115, 0.088, 0.923, m.stone],
    [1.19, 0.081, 0.951, m.stone],
    [1.27, 0.08, 0.794, m.gold],
    [6.064, 0.107, 0.887, m.gold],
    [6.155, 0.082, 0.926, m.stone],
  ])
    block(g, finish, 0, y, 0, w, h, w)
  cylinder(g, m.gold, 0, 1.386, 0, 0.346, 0.169)
  for (const [h, r, b] of [
    [1.321, 0.367, 0.032],
    [1.381, 0.354, 0.019],
    [1.438, 0.348, 0.031],
    [1.497, 0.329, 0.026],
    [5.48, 0.301, 0.021],
    [5.534, 0.318, 0.028],
    [5.987, 0.407, 0.032],
  ])
    ring(g, m.gold, h, r, b)
  const shaft = new T.CylinderGeometry(0.299, 0.343, 4.01, 144, 4, true)
  const { position, uv } = shaft.attributes
  for (let i = 0; i < position.count; i++) {
    const s = uv.getX(i) * 48 * pi
    const flute = 1 - 0.042 * Math.sqrt(Math.max(0.001, 0.5 - 0.5 * Math.cos(s)))
    position.setXYZ(i, position.getX(i) * flute, position.getY(i), position.getZ(i) * flute)
  }
  shaft.computeVertexNormals()
  add(g, shaft, m.flute, 0, 3.49, 0)
  add(g, new T.CylinderGeometry(0.417, 0.298, 0.48, 32), m.gold, 0, 5.777, 0)
  for (let j = 0; j < 12; j++) {
    const leaf = group(g, 0, 0, 0, (j * pi) / 6)
    for (let tier = 0; tier < 2; tier++) {
      const o = add(
        leaf,
        new T.SphereGeometry(1, 7, 6),
        m.gold,
        0,
        5.685 + tier * 0.156,
        0.349 + tier * 0.055,
      )
      o.scale.set(0.061, 0.155, 0.041)
      o.rotation.x = 0.33
      o.rotation.z = (j % 2 ? 1 : -1) * 0.17
    }
    if (j % 3 === 0)
      for (const a of [-1, 1])
        add(leaf, new T.TorusGeometry(0.066, 0.018, 5, 14), m.gold, a * 0.3, 5.937, 0.381)
  }
}
function portal(g, m) {
  // The visible architectural arch is wider than the open pair of doors.
  const y = 3.825
  block(g, m.onyx, 0, 5.482, -0.017, 3.78, 3.338, 0.102)
  add(g, new T.CircleGeometry(1.623, 48, 0, pi), m.mirror, 0, y, 0.047)
  for (const r of [0.85, 1.575, 1.632, 1.71])
    add(
      g,
      new T.TorusGeometry(r, r === 0.85 ? 0.03 : 0.035, 7, 56, pi),
      r === 1.632 ? m.stone : m.gold,
      0,
      y,
      0.11,
    )
  for (let i = 1; i < 6; i++) {
    const a = (pi * i) / 6
    block(g, m.stone, Math.cos(a) * 1.181, y + 1.181 * Math.sin(a), 0.102, 0.76, 0.024, 0.03).rotation.z = a
  }
  block(g, m.stone, 0, 3.553, 0.03, 3.25, 0.554, 0.125)
  frame(g, m.gold, 0, 3.551, 0.105, 2.01, 0.375, 0.025)
  for (const s of [-1, 1]) {
    block(g, m.stone, s * 1.348, 1.68, 0.023, 0.637, 3.36, 0.15)
    for (const [h, b] of [
      [0.461, 0.622],
      [1.121, 0.296],
      [1.926, 1.025],
      [2.904, 0.609],
      [3.544, 0.384],
    ])
      frame(g, m.gold, s * 1.346, h, 0.117, 0.468, b, 0.026)
    for (const r of [1.577, 1.71]) block(g, m.gold, s * r, 1.919, 0.109, 0.062, 3.838, 0.086)
    block(g, m.onyx, s * 1.935, 3.13, 0, 0.352, 6.26, 0.1)
  }
}
function envelope(g, m) {
  for (const d of [-1, 1]) {
    const wall = group(g, d * 7.127, 0, 1.04, -d * q)
    portal(wall, m)
    for (const s of [-1, 1]) {
      const edge = 6.1 - s * d * 1.04
      const mid = (s * (edge + 1.05)) / 2
      block(wall, m.onyx, mid, 3.565, -0.072, edge - 1.05, 7.13, 0.096)
      block(wall, m.stone, mid, 0.558, 0.019, edge - 1.05, 1.116, 0.11)
      block(wall, m.gold, mid, 1.14, 0.073, edge - 1.05, 0.052, 0.092)
    }
    const end = group(g, 0, 0, d * 6.013, d > 0 ? pi : 0)
    block(end, m.onyx, 0, 3.565, -0.055, 14.36, 7.13, 0.096)
    block(end, m.stone, 0, 0.55, 0.014, 14.36, 1.1, 0.07)
    for (const x of [-4.74, 0, 4.74]) {
      const win = group(end, x, 0, 0)
      block(win, m.stone, 0, 2.567, 0.043, 2.87, 5.134, 0.1)
      for (let i = -1; i < 2; i++)
        for (let j = 0; j < 4; j++) {
          const y = 0.8 + 1.139 * j
          block(
            win,
            d > 0 ? (x === 0 ? m.reflection : m.shutter) : m.sky,
            0.846 * i,
            y,
            0.102,
            0.791,
            1.073,
            0.029,
          )
          frame(win, m.gold, 0.846 * i, y, 0.127, 0.773, 1.05, 0.014, 0.014)
        }
      frame(win, m.gold, 0, 2.532, 0.117, 2.746, 4.936, 0.044, 0.024)
    }
    for (const s of [-1, 1]) {
      for (const [x, z] of [
        [4.756, 3.664],
        [3.757, 3.664],
        [4.756, 2.671],
      ])
        column(g, m, d * x, s * z)
    }
  }
}
function entablature(parent, m, x, z, w, angle) {
  const g = group(parent, x, 0, z, angle)
  for (const [y, b, d, finish] of [
    [6.204, 0.122, 0.602, m.stone],
    [6.292, 0.056, 0.659, m.gold],
    [6.419, 0.211, 0.564, m.onyx],
    [6.571, 0.104, 0.643, m.gold],
    [6.683, 0.112, 0.742, m.stone],
    [6.768, 0.06, 0.824, m.gold],
    [6.871, 0.165, 0.902, m.onyx],
    [6.977, 0.055, 0.952, m.gold],
  ])
    block(g, finish, 0, y, 0, w, b, d)
  for (const s of [-1, 1]) {
    // Foliate frieze on the upper faces and under the beams.
    const o = panel(g, m.frieze, 0, 6.427, s * 0.285, w, 0.212)
    o.rotation.y = s < 0 ? pi : 0
  }
  panel(g, m.frieze, 0, 6.139, 0, w, 0.415).rotation.x = q
}
function ceiling(g, m) {
  panel(g, m.onyx, 0, 7.067, 0, 14.44, 12.29).rotation.x = q
  for (const s of [-1, 1]) {
    for (const [h, a, b, finish] of [
      [6.12, 0.086, 0.167, m.gold],
      [6.243, 0.173, 0.211, m.stone],
      [6.421, 0.183, 0.285, m.onyx],
      [6.548, 0.083, 0.31, m.gold],
      [6.741, 0.31, 0.386, m.onyx],
      [6.929, 0.08, 0.427, m.gold],
    ]) {
      block(g, finish, 0, h, s * 5.977, 14.237, a, b)
      block(g, finish, s * 7.12, h, 0, b, a, 11.96)
    }
    entablature(g, m, 0, s * 3.865, 14.41, 0)
    entablature(g, m, s * 3.855, 0, 12.27, q)
    entablature(g, m, s * 5.5, 1.98, 3.214, 0)
    entablature(g, m, s * 5.5, -1.98, 3.214, 0)
    const wall = group(g, s * 4.784, 6.874, 0)
    wall.rotation.x = q
    frame(wall, m.gold, 0, 0, 0.06, 2.54, 3.23, 0.086, 0.093)
    frame(wall, m.gold, 0, 0, 0.077, 2.781, 3.437, 0.025, 0.055)
    for (const k of [-1, 1]) {
      const spot = group(g, 3.292 * s, 6.632, k * 3.287)
      cylinder(spot, m.gold, 0, 0, 0, 0.097, 0.092, 18)
      cylinder(spot, m.lamp, 0, -0.056, 0, 0.081, 0.026, 18)
    }
  }
  const center = group(g, 0, 7.001, 0)
  center.rotation.x = q
  frame(center, m.gold, 0, 0, 0, 6.663, 6.663, 0.046, 0.08)
  for (const r of [1.902, 2.052]) add(center, new T.TorusGeometry(r, 0.023, 8, 96), m.gold)
}
function showcase(g, m, x, z, h, w, d, rise, back = false) {
  const holder = group(g, x, 0, z)
  block(holder, m.stone, 0, h - 0.05, 0, w, 0.1, d)
  block(holder, m.light, 0, h + 0.002, 0, w - 0.034, 0.01, d - 0.034)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      block(holder, m.trim, s * (w / 2 - 0.019), h * 0.485, t * (d / 2 - 0.019), 0.055, h * 0.97, 0.055)
      block(holder, m.trim, s * (w / 2 - 0.009), h + rise / 2, t * (d / 2 - 0.009), 0.014, rise, 0.014)
    }
  if (back) {
    block(holder, m.light, 0, h + rise / 2, Math.sign(z) * (d / 2 - 0.015), w - 0.07, rise, 0.023)
    for (const level of [0.33, 0.67])
      block(holder, m.glass, 0, h + rise * level, 0, w - 0.017, 0.027, d - 0.027)
  }
  block(holder, m.trim, 0, h + rise, 0, w, 0.033, d)
  block(holder, m.lamp, 0, h + rise - 0.019, 0, w * 0.77, 0.012, d * 0.72)
  block(holder, m.glass, 0, h + rise / 2, 0, w, rise, d)
  return holder
}
function furniture(g, m) {
  for (const [x, z, base, rot, a, b, n] of columnsStands) {
    const h = n === 5 ? 2.55 : 2.31
    const stand = showcase(g, m, x, z, 0.17, 0.713, 0.713, h - 0.17)
    block(stand, m.stone, 0, 0.101, 0, 0.735, 0.176, 0.735)
    block(stand, m.dark, 0, 0.218, 0, 0.461, 0.084, 0.461)
    block(stand, m.black, 0, (base + 0.254) / 2, 0, 0.33, base - 0.254, 0.33)
    block(stand, m.stone, 0, base - 0.026, 0, 0.377, 0.052, 0.377)
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) showcase(g, m, s * 5.888, t * 3.38, 0.948, 2.344, 0.976, 1.299, true)
    showcase(g, m, s * 4.77, -0.594, 0.926, 1.1, 2.817, 0.312)
  }
}

// AE240817 is projected only on the three visible tray surfaces. The far
// compartments are not inferred by mirroring jewels or reusing earlier photos.
function octagon(g, m, tex) {
  const oct = (r, y, h, finish, rt = r) =>
    add(
      g,
      new T.CylinderGeometry(rt / Math.cos(pi / 8), r / Math.cos(pi / 8), h, 8, 1, false, pi / 8),
      finish,
      0,
      y,
      0,
    )
  oct(0.438, 0.423, 0.804, m.stone)
  oct(0.475, 0.113, 0.136, m.stone)
  oct(0.449, 0.216, 0.086, m.stone)
  oct(1.429, 0.855, 0.091, m.trim)
  oct(1.414, 0.895, 0.035, m.light)
  oct(0.395, 1.045, 0.291, m.stone)
  oct(0.407, 1.205, 0.035, m.trim)
  const tray = mat({ map: tex('/rooms/columns645.jpg', 1482), side: T.DoubleSide })
  const target = {
    zone: columnsZone,
    ref: 'octagon',
    id: 'octagon',
    title: ['八角展柜 · 古代首饰', 'Octagonal case · Ancient jewellery'],
    ramesside: true,
    columns: true,
    x: columnsOrigin[0],
    z: columnsOrigin[1],
    view: [columnsOrigin[0], columnsOrigin[1] - 2.3],
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    const sector = group(g, 0, 0, 0, a)
    const leg = group(sector, 0.566, 0, 1.366)
    block(leg, m.stone, 0, 0.085, 0, 0.151, 0.126, 0.149)
    for (const x of [-0.044, 0, 0.044])
      cylinder(leg, m.stone, x, 0.163, 0.046, 0.028, 0.174, 8).rotation.x = -0.28
    for (const y of [0.211, 0.731, 0.79]) block(leg, m.stone, 0, y, 0, 0.144, 0.043, 0.144)
    for (const x of [-0.044, 0, 0.044]) cylinder(leg, m.flute, x, 0.468, 0.04, 0.023, 0.502, 8)
    block(leg, m.stone, 0, 0.47, 0, 0.119, 0.532, 0.098)
    block(sector, m.trim, 0, 0.949, 1.423, 1.189, 0.071, 0.038)
    const bar = group(sector, 0, 0, 0, pi / 8)
    block(bar, m.trim, 0, 1.083, 0.993, 0.043, 0.024, 1.143).rotation.x = 0.236
    block(bar, m.lamp, 0, 1.057, 0.993, 0.024, 0.019, 1.123).rotation.x = 0.236
    const slope = new T.PlaneGeometry(1, 1, 8, 8)
    const { position, uv } = slope.attributes
    for (let k = 0; k < position.count; k++) {
      const f = uv.getY(k),
        z = 0.399 + f * 1.025,
        x = (2 * uv.getX(k) - 1) * z * Math.tan(pi / 8)
      position.setXYZ(k, x, 1.2 - f * 0.237, z)
      const u = x * Math.cos(a) + z * Math.sin(a),
        v = z * Math.cos(a) - x * Math.sin(a)
      const scale = 938 / (5.252 + v)
      uv.setXY(k, (745.16 - u * scale) / 1482, 1 - (223.17 + (0.612 + 0.26 * f) * scale) / 750)
    }
    slope.computeVertexNormals()
    const surface = add(sector, slope, i >= 3 && i <= 5 ? tray : m.light)
    surface.material.side = T.DoubleSide
    surface.userData.roomCase = target
    add(sector, slope.clone(), m.glass, 0, 0.022, 0)
  }
}
export function columnsRoom(scene, cuts, tex) {
  const [X, Z] = columnsOrigin
  for (const [x, z, w, h] of columnsCuts) cuts.push([X + x, Z + z, w, h])
  if (!tex) return
  const g = group(scene, X, 0, Z)
  const finish = (k, c) => columnsFinish(tex, k, c)
  const m = {
    gold: finish('METAL', 0xcb994b),
    flute: finish('FLUTE', 0xefe1cb),
    onyx: finish('ONYX', 0xc79764),
    stone: finish('STONE', 0xf2dfcb),
    black: finish('STONE', 0x4d4841),
    reflection: finish('MIRROR', 0x71604b),
    shutter: finish('STONE', 0xd3bea3),
    mirror: finish('STONE', 0x887561),
    trim: finish('METAL', 0x967760),
    dark: mat({ color: 0x473832 }),
    sky: mat({ color: 0xfff7dc }),
    light: mat({ color: 0xffe8cb }),
    lamp: mat({ color: 0xfffbee }),
    glass: mat({ color: 0xb4dee6, opacity: 0.075, transparent: true, depthWrite: false, side: T.DoubleSide }),
  }
  // The strip along the lower edge of the beam above the roundel.
  const beam = tex('/rooms/east645.jpg', 1390)
  m.frieze = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { photo: { value: beam } },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D photo;void main(){
 float u=abs(fract(st.x*2.)*2.-1.);
 vec3 c=texture2D(photo,vec2(.137+.545*u,.948-.046*u+.02*st.y)).rgb;
 gl_FragColor=vec4(c*1.18,1.);
 #include <colorspace_fragment>
 }`,
  })
  panel(g, finish('FLOOR', 0xffffff), 0, 0.022, 0, 14.42, 12.22).rotation.x = -q
  envelope(g, m)
  ceiling(g, m)
  furniture(g, m)
  // Keep ray targets out of the static batches.
  batch(scene, Object.values(m), 35)
  octagon(g, m, tex)
}
