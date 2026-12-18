import * as T from 'three'
import { add, plane, group, box } from '../../core/scene.js'
import { aigai, aigaiOrigin, stands } from './aigai.js'
import { caption } from '../monuments/monumentScene.js'
const metal = 0x242225,
  brass = 0x79644b,
  slate = 0x3b3939,
  pi = Math.PI
function plinth(g, x, z, w, d, h) {
  box(g, x, h / 2, z, w - 0.103, h - 0.014, d - 0.115, 0x454449)
  box(g, x, h - 0.089, z, w - 0.034, 0.038, d - 0.051, 0x252427)
  box(g, x, h - 0.041, z, w, 0.076, d, 0x534e48)
  box(g, x, h - 0.003, z, w, 0.006, d, 0x786f64)
}
export function showcase(g, m, x, z, width, d, shelf, base = 0.686, h = 2.383, angle = -pi / 2) {
  const c = group(g, x, 0, z, angle),
    side = width / 2,
    end = d / 2
  const mid = (base + h - 0.135) * 0.5,
    span = h - base - 0.135
  box(c, 0, (base + 0.222) / 2, 0, width, base - 0.278, d, slate)
  box(c, 0, base - 0.015, 0, width, 0.027, d, 0x27262a)
  box(c, 0, base - 0.003, 0, width - 0.081, 0.01, d - 0.074, 0x998568)
  for (const sign of [-1, 1]) {
    for (const b of [-1, 1]) {
      box(c, sign * (side - 0.022), mid, b * (end - 0.023), 0.042, span + 0.038, 0.046, metal)
      box(c, sign * (side - 0.045), mid, b * (end - 0.032), 0.005, span, 0.009, brass)
    }
    add(c, plane(d - 0.079, span), m.glass, sign * (side - 0.023), mid, 0, pi / 2)
    add(c, plane(width - 0.071, span), m.glass, 0, mid, sign * (end - 0.023))
    for (let i = 0; i < 5; i++)
      box(c, sign * (side - 0.044), base + 0.144 + i * 0.291, end - 0.063, 0.018, 0.013, 0.017, 0xaf9674)
    box(c, 0, base + 0.002, sign * (end - 0.017), width, 0.037, 0.034, metal)
    box(c, 0, h - 0.109, sign * (end - 0.017), width, 0.069, 0.034, metal)
    box(c, 0, h - 0.139, sign * (end - 0.083), width - 0.088, 0.023, 0.077, brass)
    add(c, plane(width - 0.103, 0.066), m.lamp, 0, h - 0.151, sign * (end - 0.084)).rotation.x = pi / 2
  }
  box(c, 0, h - 0.087, 0, width, 0.083, d, metal)
  box(c, 0, h - 0.03, 0, width - 0.087, 0.06, d - 0.079, slate)
  if (!shelf) return c
  add(c, plane(width - 0.076, d - 0.095), m.glass, 0, shelf, 0).rotation.x = pi / 2
  for (const sign of [-1, 1]) {
    box(c, 0, shelf - 0.006, sign * (end - 0.044), width - 0.078, 0.008, 0.005, 0x79988b)
    box(c, 0, shelf, sign * (end - 0.044), width - 0.077, 0.002, 0.009, 0xc4ddd1)
    box(c, sign * (side - 0.056), shelf - 0.015, 0, 0.034, 0.023, d - 0.117, brass)
  }
  return c
}
function mount(g, x, z, y, top, width, d) {
  const h = top - y
  box(g, x, top - 0.008, z, width, 0.016, d, slate)
  for (const sign of [-1, 1])
    box(
      g,
      x + sign * width * 0.325,
      y + h * 0.49,
      z,
      Math.min(0.09, width * 0.176),
      h * 0.98,
      d * 0.85,
      metal,
    )
}
function softContact() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;void main(){
   vec2 delta=max(abs(q)-.191,vec2(0.));
   float k=dot(delta,delta);
   gl_FragColor=vec4(.033,.023,.02,.31*exp(-k*79.)+.27*exp(-k*299.));
 }`,
  })
}
export function aigaiRoom(scene, cuts, m) {
  const [a, b] = aigaiOrigin,
    g = group(scene, a, 0, b)
  for (const [x, z, u, v] of stands) cuts.push([a + x, b + z, u, v])
  const captionAt = (x, z, y, angle, ids, width) => caption(g, x, z, y, angle, ids, width, aigai)
  plinth(g, 3.05, 0, 1.7, 2.73, 0.249)
  showcase(g, m, 2.607, 0.626, 1.488, 0.789, 1.806)
  showcase(g, m, 2.607, -0.933, 0.858, 0.789, 1.296)
  showcase(g, m, 3.493, 0.626, 1.488, 0.789, 1.565)
  showcase(g, m, 3.493, -0.933, 0.858, 0.789, 1.147)
  // The dark backing beneath the palmettes holds two volutes.
  box(g, 2.84, 1.155, 0.463, 0.063, 0.924, 0.72, 0x3f3329)
  box(g, 2.783, 0.694, 0.463, 0.182, 0.016, 0.756, metal)
  for (const [z, y] of [
    [0.283, 1.241],
    [0.652, 1.454],
  ])
    box(g, 2.73, y, z, 0.207, 0.026, 0.012, brass)
  mount(g, 2.617, 1.002, 0.685, 1.182, 0.181, 0.268)
  for (const z of [0.426, 0.794]) {
    for (const s of [-1, 1]) box(g, 2.437, 1.816, z + 0.078 * s, 0.092, 0.02, 0.008, brass)
  }
  mount(g, 2.524, -1.132, 1.294, 1.326, 0.068, 0.046)
  box(g, 2.699, 1.506, -0.89, 0.021, 0.418, 0.361, 0xc5b89e)
  captionAt(2.334, 0.61, 0.726, -pi / 2, [1698, 1699, 1700, 1701, 1702], 1.308)
  captionAt(2.334, -0.949, 0.726, -pi / 2, [1708], 0.492)
  captionAt(3.771, 0.24, 0.726, pi / 2, [1709], 0.51)
  plinth(g, 2.742, -4.777, 2.81, 1.324, 0.33)
  mount(g, 2.047, -4.706, 0.33, 1.84, 0.728, 0.394)
  mount(g, 3.32, -4.73, 1.023, 1.687, 0.942, 0.473)
  captionAt(2.047, -4.215, 0.377, 0, [1695], 0.599)
  captionAt(3.32, -4.215, 0.377, 0, [1696, 1697], 0.947)
  plinth(g, 3.05, 4.438, 5.896, 0.97, 0.469)
  box(g, 3.05, 0.558, 4.015, 5.76, 0.012, 0.011, metal)
  for (let i = 0; i <= 9; i++) box(g, 0.17 + 0.64 * i, 0.513, 4.015, 0.013, 0.09, 0.013, metal)
  for (const w of aigai.filter((w) => w.bay === 6)) {
    box(g, w.s, 0.47 + w.height * 0.375, w.t + w.depth + 0.048, 0.061, w.height * 0.75, 0.094, metal)
    if (w.id <= 1706) captionAt(w.s, 4.052, 0.581, pi, [w.id], 0.54)
  }
  captionAt(0.847, 4.045, 0.581, pi, [1710, 1712, 1711], 1.243)
  plinth(g, 5.625, 3.085, 0.692, 1.438, 0.249)
  showcase(g, m, 5.625, 3.085, 1.434, 0.673, null, 0.729, 2.06)
  box(g, 5.56, 0.774, 3.1, 0.358, 0.092, 0.965, 0x9d907a)
  captionAt(5.344, 3.1, 0.773, -pi / 2, [1707], 0.56)
  const pad = softContact()
  for (const w of aigai) {
    const urn = w.id === 1709
    const x = w.s - (urn ? 0 : w.depth * 0.5 * w.nx),
      z = w.t - (urn ? 0 : w.depth * 0.5 * w.nz)
    add(g, plane(w.width * 1.7, w.depth * 1.83), pad, x, w.base + 0.0012, z, w.angle).rotation.x = -pi / 2
    if (w.bay === 6) {
      const shade = add(g, plane(w.width * 1.69, w.height * 1.48), pad, x - 0.019, w.y - 0.07, 4.903, pi)
      shade.renderOrder = 1
    }
  }
}
