import * as T from 'three'
import { group, add, box, post, plane, mat, colored } from '../../core/scene.js'
import { salons } from './cabinetGallery.js'
import { exhibits } from '../../catalog/gallery.js'
import { loft, stone } from '../susa/susaScene.js'
const pi = Math.PI
const timber = 0x241e1d
const dark = 0x171616
// Wall coordinates run from left to right as seen by the visitor.
// Simulate the short throw from the suspended tracks without adding lights
// to the rest of the palace. The darkest band is immediately under the cornice.
function plaster(p, width, h, arr, start, passage) {
  const g = new T.PlaneGeometry(width, h, Math.ceil(width * 10), 46)
  const attr = g.attributes.position,
    tints = []
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i) + width / 2 + start,
      y = attr.getY(i) + h / 2
    let glow = 0
    for (const [a, b, m] of arr)
      glow = Math.max(glow, Math.exp(-(((x - a) / (0.67 + m * 0.42)) ** 2 + ((y - b) / 1.5) ** 2)))
    const f = passage
      ? 0.78 + (0.27 * y) / h + 0.13 * Math.sin(x * 1.49)
      : 0.275 + 0.46 * Math.sin((y / h) * pi) + 0.79 * glow - 0.124 * (y / h) ** 4
    const s = new T.Color(passage ? 0xb86049 : 0x9a3c2a).multiplyScalar(
      f * (0.68 + 0.32 * Math.min(1, (width * 0.5 - Math.abs(attr.getX(i))) * 2.15)),
    )
    tints.push(s.r, s.g, s.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  box(p, start + width / 2, h / 2, -0.025, width, h, 0.23, passage ? 0xb45c48 : 0x6d291e)
  add(p, g, colored, start + width / 2, h / 2, 0.097)
}
function dado(p, a, b, passage) {
  const w = b - a,
    x = (a + b) / 2
  if (passage) {
    box(p, x, 0.064, 0.108, w, 0.128, 0.041, 0x362b29)
    return
  }
  box(p, x, 0.547, 0.105, w, 1.094, 0.033, 0x231e1c)
  for (const [y, height, tone, d] of [
    [0.067, 0.134, 0x100f11, 0.07],
    [0.18, 0.051, 0x382c27, 0.063],
    [0.227, 0.024, 0x4a4037, 0.047],
    [0.931, 0.03, 0x3c2f2b, 0.04],
    [0.993, 0.085, 0x171311, 0.075],
    [1.064, 0.043, 0x332d27, 0.092],
    [1.098, 0.018, 0x625246, 0.111],
  ]) {
    box(p, x, y, 0.119, w, height, d, tone)
  }
  const n = Math.max(1, Math.round(w / 1.17)),
    span = w / n
  if (span > 0.4)
    for (let i = 0; i < n; i++) {
      const m = a + span * (i + 0.5)
      box(p, m, 0.577, 0.125, span - 0.16, 0.56, 0.009, 0x1a1618)
      for (const j of [-1, 1]) {
        box(p, m + j * (span / 2 - 0.08), 0.577, 0.14, 0.033, 0.617, 0.032, 0x302724)
        box(p, m, 0.577 + j * 0.297, 0.14, span - 0.14, 0.031, 0.034, 0x382d29)
      }
    }
}
function opening(p, a, b, h, passage) {
  const height = passage ? 4.46 : 3.12,
    w = b - a,
    x = (a + b) / 2
  box(p, x, (h + height) / 2, 0.012, w, h - height, 0.171, passage ? 0xb86148 : 0x63261d)
  for (const [d, thick, tone] of [
    [0.089, 0.18, timber],
    [0.148, 0.125, dark],
    [0.189, 0.036, 0x453935],
  ]) {
    for (const k of [-1, 1]) box(p, x + (k * (w + thick)) / 2, height / 2, d, thick, height, 0.068, tone)
    box(p, x, height + thick / 2, d, w + thick * 2, thick, 0.076, tone)
  }
  for (const k of [-1, 1]) box(p, x + (k * (w + 0.04)) / 2, height / 2, -0.14, 0.08, height, 0.57, dark)
  box(p, x, height + 0.032, -0.14, w, 0.064, 0.57, timber)
}
function shutter(p, x, width, passage) {
  const top = passage ? 5.57 : 5.07
  const colour = passage ? 0x3b2922 : 0x171413
  box(p, x, top / 2, 0.178, width, top, 0.128, colour)
  for (const k of [-1, 1]) {
    box(p, x + k * (width / 2 - 0.043), top / 2, 0.265, 0.137, top, 0.12, colour)
    box(p, x + k * (width / 2 - 0.087), top / 2, 0.335, 0.019, top, 0.012, 0x564235)
  }
  box(p, x, top, 0.22, width + 0.09, 0.142, 0.225, colour)
  const pane = (width - 0.31) / 2
  for (let i = 0; i < 4; i++)
    for (const k of [-1, 1]) {
      const z = (top / 4) * (i + 0.5),
        cx = x + k * pane * 0.506
      box(p, cx, z, 0.246, pane - 0.044, top / 4 - 0.062, 0.021, passage ? 0xfff9e8 : 0x0f0e0f)
      if (!passage) box(p, cx, z - top / 8 + 0.032, 0.27, pane - 0.022, 0.027, 0.021, 0x2f2724)
    }
  if (passage) box(p, x, 0.61, 0.347, width - 0.189, 1.22, 0.09, colour)
}
function rails(p, a, b) {
  const length = b - a - 0.09
  if (length < 0.54) return
  const n = Math.ceil(length / 1.69)
  box(p, (a + b) / 2, 0.39, 0.62, length, 0.014, 0.013, 0x3c3227)
  for (let j = 0; j <= n; j++) {
    const u = a + 0.045 + (length * j) / n
    post(p, u, 0.194, 0.62, 0.011, 0.39, 0x584634)
    box(p, u, 0.013, 0.62, 0.09, 0.026, 0.124, 0x2e2722)
  }
}
function walls(g, r, n, cuts) {
  const passage = n === '715'
  for (const [side, x, z, yaw, len, doors] of [
    ['N', 0, 0, 0, r.w, r.north],
    ['E', r.w, 0, -pi / 2, r.d, []],
    ['S', r.w, r.d, pi, r.w, r.south.map(([a, b]) => [r.w - b, r.w - a]).reverse()],
    ['W', 0, r.d, pi / 2, r.d, []],
  ]) {
    const p = group(g, x, 0, z, yaw),
      h = r.h
    const art = exhibits.filter((w) => w.n === n && w.portraitBay === side)
    const spots = art.map((w) => [
      side === 'N' ? w.x - r.x : side === 'S' ? r.w - w.x + r.x : side === 'W' ? r.d - w.z + r.z : w.z - r.z,
      w.y,
      w.fw,
    ])
    let start = 0
    for (const [a, b] of [...doors, [len, len]]) {
      const wide = a - start
      if (wide > 0.008) {
        plaster(p, wide, h, spots, start, passage)
        dado(p, start, a, passage)
        const guard = !passage && ((side !== 'E' && side !== 'W') || art.length)
        if (guard) rails(p, start + 0.105, a - 0.105)
        const mid = (a + start) / 2,
          offset = guard ? 0.335 : 0.065
        if (side === 'N' || side === 'S')
          cuts.push([r.x + x + mid * Math.cos(yaw), r.z + z + offset * Math.cos(yaw), wide / 2, offset])
        else cuts.push([r.x + x + offset * Math.sin(yaw), r.z + z - mid * Math.sin(yaw), offset, wide / 2])
      }
      if (a !== b) opening(p, a, b, h, passage)
      start = b
    }
    if ((n === '713' && side === 'W') || (n === '714' && side === 'E') || (passage && side === 'E')) {
      for (const a of passage ? [2.04, 7.92] : [2.31, len - 2.31])
        shutter(p, a, passage ? 1.84 : 1.76, passage)
    }
    if (n === '714' && side === 'W') {
      box(p, 1.64, 2.12, 0.396, 2.18, 4.24, 0.56, 0x6d291c)
      cuts.push([r.x + 0.41, r.z + 7.33, 0.42, 1.09])
    }
    for (const [a, y, width] of spots)
      if (!passage)
        for (const j of [-1, 1]) {
          const hh = h - y - 0.12
          box(p, a + j * 0.372 * width, y + hh / 2, 0.112, 0.008, hh, 0.011, 0x50241d)
        }
  }
}
function cornice(g, r, passage) {
  const { w, d, h } = r
  const tint = passage ? 0xefdbc8 : 0x74533a
  box(g, w / 2, h + 0.025, d / 2, w, 0.062, d, passage ? 0xfff8e6 : 0x986e4d)
  for (const j of [-1, 1])
    for (const [p, x, dep] of [
      [group(g, w / 2, 0, d / 2, j > 0 ? pi : 0), w, d],
      [group(g, w / 2, 0, d / 2, (pi / 2) * j), d, w],
    ]) {
      for (const [y, th, dz, c] of [
        [0.43, 0.04, 0.143, tint],
        [0.35, 0.15, 0.18, passage ? 0xefe3d8 : 0x533722],
        [0.257, 0.043, 0.236, tint],
        [0.2, 0.056, 0.286, tint],
        [0.097, 0.144, 0.357, passage ? 0xffead0 : 0x664831],
        [0.035, 0.046, 0.446, tint],
      ])
        box(p, 0, h - y, -(dep - dz) / 2, x, th, dz, c)
      const total = passage ? 1 : 3
      for (let i = 1; i <= total; i++) {
        const offset = 0.55 + ((i - 1) * (dep - 1.1)) / total
        for (const k of [0, 0.074]) box(p, 0, h - 0.037, offset - dep / 2 + k, x - 1.1, 0.051, 0.043, tint)
      }
      if (passage) continue
      const height = h - 0.916,
        back = 1.12 - dep / 2
      box(p, 0, height, back, x - 2.16, 0.158, 0.171, 0x151313)
      box(p, 0, height - 0.075, back, x - 2.16, 0.018, 0.056, 0x655948)
      for (const j of [-0.364, -0.175, 0.0, 0.175, 0.364]) {
        const s = j * (x - 2.16) * 2.25
        box(p, s, height - 0.084, back, 0.231, 0.021, 0.103, 0xfff5d6)
        box(p, s, height + 0.45, back, 0.019, 0.902, 0.019, 0x181510)
        box(p, s + 0.081, height + 0.45, back, 0.015, 0.902, 0.015, 0x2b2620)
      }
    }
}
function table(g, r, cuts) {
  const [x, z] = r.table
  const a = group(g, x, 0, z)
  cuts.push([r.x + x, r.z + z, 0.91, 0.74])
  for (const i of [-1, 1])
    for (const j of [-1, 1]) box(a, i * 0.85, 0.418, j * 0.685, 0.083, 0.835, 0.083, 0x191613)
  box(a, 0, 0.787, 0, 1.8, 0.147, 1.47, 0x1a1817)
  for (const j of [-1, 1]) {
    box(a, 0, 0.885, j * 0.349, 1.717, 0.046, 0.627, 0x392e26)
    box(a, j * 0.867, 0.882, 0, 0.067, 0.068, 1.47, 0x171616)
    box(a, 0, 0.882, j * 0.701, 1.727, 0.068, 0.068, 0x171616)
    for (const k of [-1, 1]) {
      box(a, j * 0.57, 0.91, k * 0.576, 0.243, 0.005, 0.114, 0xe4d5b1)
      box(a, j * 0.375, 0.91, k * 0.298, 0.573, 0.006, 0.307, 0x796450)
      box(a, j * 0.375, 0.914, k * 0.298, 0.48, 0.004, 0.224, 0xcbb598)
    }
  }
  box(a, 0, 0.883, 0, 1.767, 0.068, 0.051, 0x131210)
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec3 pt;void main(){vec4 w=modelMatrix*vec4(position,1.);pt=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 pt;void main(){
 vec3 r=normalize(pt-cameraPosition);r.y=-r.y;
 float stripe=pow(max(0.,cos((r.x+r.z)*9.)),17.);
 float fleck=pow(max(0.,cos(r.z*19.)*cos(r.x*12.)),18.);
 vec3 c=mix(vec3(.17,.092,.065),vec3(.93,.7,.495),stripe*.6+fleck);
 gl_FragColor=vec4(c,clamp(.15+stripe*.29+fleck*.54+.45*pow(1.-abs(r.y),4.),.13,.91));
 #include <colorspace_fragment>
 }`,
  })
  add(a, plane(1.752, 1.41), m, 0, 0.923, 0).rotation.x = -pi / 2
}
export function smallGalleries(scene, cuts) {
  for (const [n, r] of Object.entries(salons)) {
    const g = group(scene, r.x, 0, r.z)
    walls(g, r, n, cuts)
    cornice(g, r, n === '715')
    if (r.table) table(g, r, cuts)
  }
}
// Outline stations traced on the four object photographs. Each row is a
// transverse slice with a left/right and a rear/front outline. The depth
// dimension is independent of the width, including at the nose and collar.
const profiles = {
  945: {
    front: [29, 216, 30, 279, 0, 145],
    views: [
      [1, 30, 31, 215, 278, 245, 294],
      [4, 33, 25, 175, 290, 196, 294],
      [5, 30, 21, 142, 289, 196, 294],
      [6, 9, 38, 178, 252, 196, 294],
    ],
    rows: [
      [30, 128, 136, 71, 75],
      [34, 115, 149, 53, 96],
      [42, 105, 159, 44, 104],
      [51, 98, 166, 39, 117],
      [68, 94, 172, 37, 119],
      [82, 94, 171, 37, 113],
      [94, 97, 169, 43, 115],
      [103, 99, 166, 44, 123],
      [110, 101, 164, 47, 111],
      [120, 106, 160, 50, 112],
      [135, 113, 156, 54, 109],
      [144, 97, 166, 45, 99],
      [155, 89, 174, 39, 102],
      [164, 74, 183, 35, 116],
      [175, 53, 198, 23, 121],
      [190, 41, 207, 14, 129],
      [211, 32, 215, 7, 139],
      [226, 29, 216, 0, 144],
      [235, 31, 211, 4, 145],
      [245, 45, 201, 14, 141],
      [254, 61, 199, 28, 138],
      [261, 66, 187, 38, 135],
      [267, 68, 187, 41, 132],
      [278, 76, 178, 45, 127],
      [279, 78, 177, 46, 124],
    ],
  },
  946: {
    front: [8, 188, 14, 246, 0, 128],
    views: [
      [0, 8, 15, 187, 246, 196, 294],
      [2, 46, 20, 173, 249, 196, 294],
      [3, 11, 12, 162, 252, 196, 294],
      [4, 11, 21, 188, 199, 196, 294],
    ],
    rows: [
      [14, 88, 115, 64, 95],
      [18, 76, 120, 53, 109],
      [25, 66, 128, 45, 113],
      [37, 57, 132, 41, 121],
      [53, 51, 134, 36, 121],
      [67, 51, 130, 35, 115],
      [77, 57, 130, 38, 120],
      [90, 61, 129, 42, 128],
      [100, 68, 124, 44, 118],
      [112, 72, 118, 47, 118],
      [123, 75, 109, 45, 111],
      [135, 61, 132, 39, 92],
      [144, 45, 153, 24, 100],
      [154, 32, 173, 16, 103],
      [166, 23, 181, 9, 111],
      [184, 14, 185, 3, 119],
      [197, 8, 188, 0, 124],
      [211, 15, 180, 2, 127],
      [224, 28, 169, 17, 125],
      [235, 48, 151, 31, 124],
      [243, 70, 128, 52, 118],
      [246, 85, 111, 60, 106],
    ],
  },
}
export function portraitBust(scene, w, tex) {
  const base = w.y - w.height / 2
  const a = group(scene, w.x, base, w.z, w.angle)
  const spec = profiles[w.id]
  const views = spec.views.map(([i, ...v]) => [
    tex(i ? '/views/' + w.ark + '-' + i + '.jpg' : '/art/' + w.id + 's.jpg'),
    ...v,
  ])
  const marble = stone(
    w,
    tex,
    views,
    `
  vec3 f=view0(vec2(.5+(x-.5)*.962,y));
  vec3 b=view3(vec2(.5+(.5-x)*.925,y));
  vec3 flank=N.x>0.?view2(vec2(.5+(.5-z)*.84,y)):view1(vec2(.5+(z-.5)*.84,y));
  c=mix(flank,N.z>0.?f:b,smoothstep(.16,.65,abs(N.z)));
  c=max(c,vec3(.16,.13,.1));`,
    w.id === 946 ? 1.4 : 1.17,
  )
  const stoneTexture = tex('/textures/plaster.jpg')
  const pedestal = mat({ map: stoneTexture, color: 0xb6887d })
  add(a, new T.BoxGeometry(0.448, base - 0.112, 0.418), pedestal, 0, -base / 2, 0)
  for (const y of [-base + 0.038, -base + 0.098, -0.045]) {
    box(a, 0, y, 0, 0.5, 0.077, 0.47, 0x65514c)
    box(a, 0, y + 0.028, 0, 0.488, 0.021, 0.455, 0x947067)
  }
  box(a, 0, -0.197, 0.217, 0.19, 0.096, 0.009, 0xe5d4ac)
  return loft(a, w, marble, spec.front, spec.rows, 0.925)
}
