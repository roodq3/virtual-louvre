import * as T from 'three'
import { group, add, plane, box, mat, batch } from '../../core/scene.js'
import { crypt, cryptAxis, egyptOrigin, rise, stairFoot, stairHead } from './crypt.js'
import { cryptObject } from './cryptObjects.js'
import { egyptFinish } from './cryptFinish.js'
const pi = Math.PI,
  half = pi / 2
const block = (g, m, x, y, z, w, h, d) => add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
function vault(g, m, r, h, start, end) {
  const barrel = new T.CylinderGeometry(r, r, end - start, 64, 1, true, -half, pi)
  barrel.rotateX(-half)
  add(g, barrel, m, 0, h, (end + start) * 0.5)
}
function portal(g, m, r, h, outer, z, depth) {
  const a = new T.Shape()
  a.moveTo(-r, 0)
  a.absarc(0, 0, r, pi, 0, true)
  a.lineTo(outer, 0)
  a.lineTo(outer, 4.9)
  a.lineTo(-outer, 4.9)
  a.lineTo(-outer, 0)
  a.closePath()
  for (const k of [-1, 1]) {
    add(g, new T.ShapeGeometry(a, 44), m, 0, h, z + (k * depth) / 2)
    block(g, m, (k * (r + outer)) / 2, h / 2, z, outer - r, h, depth)
  }
  vault(g, m, r, h, z - depth / 2, z + depth / 2)
}
const metal = 0x332820
function panels(g, stone) {
  const glazing = mat({
    color: 0xe2edef,
    transparent: true,
    opacity: 0.047,
    depthWrite: false,
    side: T.DoubleSide,
  })
  for (const k of [-1, 1]) {
    const bay = group(g, 2.69 * k, 0, -5.205, -half * k)
    block(bay, stone, 0, 0.445, -0.107, 1.924, 0.89, 0.54)
    box(bay, 0, 0.888, -0.15, 1.953, 0.034, 0.611, 0x6d513c)
    box(bay, 0, 0.787, 0.169, 1.921, 0.136, 0.026, metal)
    block(bay, stone, 0, 1.454, -0.23, 1.896, 1.176, 0.192)
    add(bay, plane(1.936, 1.637), glazing, 0, 1.7, 0.19)
    box(bay, 0, 2.513, 0.19, 1.94, 0.006, 0.011, 0xc3b18d)
    for (const j of [-1, 1]) {
      box(bay, j * 0.966, 1.701, 0.19, 0.008, 1.632, 0.012, 0x777562)
      box(bay, j * 0.779, 2.418, -0.032, 0.012, 0.016, 0.461, 0x574233)
    }
  }
}
// The dome is a quarter sphere over a semicircular plan. Its throat
// faces the stair. Do not continue the upper plan as a second collection.
function undercroft(scene, f, cuts, tex) {
  const origin = cryptAxis(f),
    [x, z] = origin
  const stop = (s, t, a, b) => cuts.push([x + s, z + t, a, b])
  stop(0, 1.1, 4.37, 4.674)
  for (const k of [-1, 1]) {
    stop(k * 3.725, -5.063, 0.777, 1.538)
    stop(k * 2.954, -5.205, 0.462, 0.986)
    stop(k * 3.278, -8.365, 1.113, 1.867)
  }
  if (!tex) return
  const g = group(scene, x, rise, z)
  const [wall, ceiling, apse, floor, base] = ['WALL', 'BARREL', 'APSE', 'PAVING', 'BASALT'].map((k) =>
    egyptFinish(tex, origin, rise, k),
  )
  const lighting = mat({ color: 0xfff4c7 })
  const top = 1.015,
    R = 3.054
  vault(g, ceiling, R, top, -6.69, 2.26)
  for (const k of [-1, 1]) {
    block(g, wall, k * (R + 0.25), top / 2 - 1, -2.23, 0.5, top + 2, 8.97)
    block(g, wall, k * (R + 0.236), 0.071, -2.2, 0.522, 0.142, 8.97)
  }
  portal(g, wall, 2.412, top, 3.116, 2.292, 0.666)
  const rear = group(g, 0, 0, 2.204)
  add(rear, new T.CylinderGeometry(2.943, 2.943, top, 76, 1, true, -half, pi), apse, 0, top / 2, 0)
  add(rear, new T.SphereGeometry(2.943, 76, 32, 0, pi, 0, half), apse, 0, top, 0)
  block(g, floor, 0, -0.099, -0.821, 6.13, 0.202, 11.858)
  block(g, base, 0, 0.196, 0, 1.853, 0.386, 5.152)
  block(g, base, 0, 0.397, 0, 1.881, 0.016, 5.176)
  box(g, 0, 0.385, 0, 1.863, 0.006, 5.166, 0x8e765d)
  box(g, 0, 0.039, 0, 1.855, 0.068, 5.157, 0x64442b)
  for (const k of [-1, 1]) {
    for (const [a, b] of [
      [1.55, 4.128],
      [2.085, 3.425],
    ]) {
      add(g, new T.CylinderGeometry(0.089, 0.091, 0.028, 24), mat({ color: 0x574637 }), k * a, 0.008, b)
      add(g, new T.CircleGeometry(0.058, 28), lighting, k * a, 0.023, b).rotation.x = -half
    }
    box(g, k * 0.128, 3.223, 1.935, 0.182, 0.301, 0.086, 0x302018)
    for (const t of [-4.786, -1.979]) {
      const lamp = group(g, 1.785 * k, 3.438, t)
      lamp.rotation.z = -k * 0.74
      for (const j of [-1, 1]) {
        add(lamp, new T.CylinderGeometry(0.061, 0.069, 0.165, 12), mat({ color: 0x30241c }), 0, 0, j * 0.082)
        add(lamp, new T.CircleGeometry(0.052, 12), lighting, 0, -0.083, j * 0.082).rotation.x = half
      }
    }
  }
  for (let i = -3; i <= 3; i++) {
    for (const k of [-1, 1]) box(g, i * 0.809 + k * 0.016, 0.222, -3.565, 0.009, 0.441, 0.014, metal)
    box(g, i * 0.809, 0.015, -3.565, 0.058, 0.023, 0.041, metal)
  }
  box(g, 0, 0.45, -3.565, 6.09, 0.021, 0.019, metal)
  box(g, 0, 0.463, -3.565, 6.09, 0.004, 0.014, 0x907459)
  panels(g, base)
  // Nine risers. Collision follows a continuous incline, so the eye does
  // not bounce at every nosing or cut into the first tread.
  const step = (stairHead - stairFoot) / 9
  for (let i = 0; i < 9; i++) {
    const y = ((i + 1) * rise) / 9 - rise,
      t = stairFoot + step * (i + 0.5)
    block(g, base, 0, y - 0.1, t, 4.526, 0.2, step)
    box(g, 0, y - 0.013, t - step * 0.5, 4.53, 0.023, 0.03, 0x68513e)
  }
  const spring = 0.908
  vault(g, ceiling, 2.239, spring, -10.465, -6.359)
  for (const t of [-10.218, -6.485]) portal(g, wall, 2.207, spring, 4.368, t, 0.257)
  for (const k of [-1, 1]) {
    block(g, wall, 2.85 * k, (spring - 1.56) / 2, -8.283, 1.233, spring + 1.56, 4.01)
    const r = box(
      g,
      2.086 * k,
      0.903 - rise / 2,
      (stairHead + stairFoot) / 2,
      0.061,
      0.061,
      Math.hypot(3.015, rise),
      metal,
    )
    r.rotation.x = -Math.atan2(rise, 3.015)
    for (const v of [0, 0.5, 1])
      box(g, 2.149 * k, 0.855 - rise * (1 - v), stairFoot + v * 3.015, 0.203, 0.038, 0.035, metal)
  }
  batch(scene, [wall, ceiling, apse, floor, base])
  if (f === 0) {
    for (const w of crypt.slice(0, 3)) {
      // The sightline is shared across floors. The walking transition at
      // the foot of the stair precedes every interactive position.
      const a = cryptObject(scene, { ...w, x: x + w.s, z: z + w.t }, tex)
      delete a.userData.art
    }
  }
}
function inscription(g) {
  if (typeof document === 'undefined') return
  const art = document.createElement('canvas')
  art.width = 2048
  art.height = 148
  const ctx = art.getContext('2d')
  ctx.font = '99px "Times New Roman",serif'
  ctx.fillStyle = '#43382a'
  const title = 'ANTIQUITÉS ÉGYPTIENNES'
  for (const [i, c] of [...title].entries()) {
    ctx.textAlign = 'center'
    ctx.fillText(c, 53 + i * 92, 109)
  }
  const map = new T.CanvasTexture(art)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  add(g, plane(3.074, 0.222), mat({ map, transparent: true, depthWrite: false }), 0.225, 4.177, 0, -half)
}
function windowBay(g) {
  const a = group(g, -2.16, 0, -5.424)
  const pane = mat({ color: 0xfffcf5 })
  add(a, plane(2.185, 3.81), pane, 0, 3.25, 0.014)
  add(a, new T.CircleGeometry(1.092, 48, 0, pi), pane, 0, 5.147, 0.014)
  for (let k = 0; k <= 5; k++) {
    const r = 1.09 + k * 0.039
    add(
      a,
      new T.RingGeometry(r, r + 0.04, 56, 1, 0, pi),
      mat({ color: [0xac9a82, 0xefe7d9, 0xfcf7ed, 0xe5d9c7, 0xd6c4aa, 0xd5caba][k] }),
      0,
      5.15,
      0.04 + k * 0.031,
    )
    for (const j of [-1, 1]) box(a, j * (r + 0.017), 3.237, 0.033 + k * 0.031, 0.041, 3.833, 0.057, 0xe9dfd0)
  }
  for (let j = -2; j <= 2; j++) {
    const top = 5.15 + Math.sqrt(1.19 - (j * 0.39) ** 2)
    box(a, j * 0.39, (top + 1.34) / 2, 0.046, 0.022, top - 1.347, 0.048, 0xd8d2c7)
  }
  for (const y of [1.34, 2.47, 3.85, 5.15]) box(a, 0, y, 0.054, 2.262, 0.057, 0.068, 0xc3b8ab)
  box(a, 0, 1.297, 0.109, 2.636, 0.105, 0.22, 0xd5c8b4)
}
function displayHall(scene, cuts, tex) {
  const [x, z] = egyptOrigin
  cuts.push([x + 0.364, z, 0.58, 3.288], [x - 0.315, z, 0.371, 1.661])
  if (!tex) return
  const g = group(scene, x, 0, z)
  const [stone, screen, floor] = ['DAY', 'SCREEN', 'DAYFLOOR'].map((k) => egyptFinish(tex, egyptOrigin, 0, k))
  block(g, floor, -4.95, -0.046, 2.147, 11.75, 0.101, 6.508)
  block(g, floor, -1.722, -0.046, -3.296, 5.32, 0.101, 4.405)
  block(g, stone, -4.95, 4.26, 5.455, 11.75, 8.52, 0.16)
  block(g, stone, -1.722, 4.26, -5.517, 5.32, 8.52, 0.149)
  block(g, stone, -7.65, 0.472, -1.222, 6.543, 0.946, 0.186)
  block(g, stone, -7.65, 0.47, -2.215, 6.543, 0.94, 0.162)
  block(g, stone, -4.432, 0.469, -1.721, 0.19, 0.942, 1.157)
  block(g, stone, -7.651, 0.079, -1.72, 6.53, 0.158, 0.91)
  for (const z of [-1.419, -2.031]) {
    const hand = box(g, -5.976, 0.85, z, 3.25, 0.044, 0.038, 0x423830)
    hand.rotation.z = 0.306
    box(g, -4.446, 0.941, z, 0.032, 0.816, 0.038, 0x443b33)
    box(g, -6.086, 0.508, z, 0.032, 0.603, 0.038, 0x443b33)
  }
  block(g, stone, -8.698, 4.26, -5.517, 8.737, 8.52, 0.149)
  block(g, stone, -10.947, 4.26, -1.751, 0.181, 8.52, 1.036)
  block(g, stone, -4.425, 4.26, -3.85, 0.16, 8.52, 3.33)
  block(g, stone, 0.69, 4.06, 0, 0.514, 8.12, 6.58)
  block(g, stone, 0.65, 6.04, 0, 0.796, 4.183, 10.79)
  block(g, stone, -4.82, 7.511, 0, 11.89, 0.47, 10.954)
  block(g, screen, 0.305, 2.492, 0, 0.148, 4.904, 3.429)
  box(g, -0.222, 0.091, 0, 0.851, 0.171, 3.183, 0x433834)
  box(g, -0.198, 0.458, 0, 0.949, 0.687, 3.137, 0xc0aa90)
  box(g, -0.193, 0.799, 0, 0.978, 0.022, 3.161, 0xe7dacc)
  for (const k of [-1, 1]) {
    box(g, -0.674, 0.454, k * 0.591, 0.009, 0.675, 0.007, 0x978069)
    box(g, 0.407, 5.415, 3.866 * k, 0.101, 0.326, 0.208, 0x4b3425)
    box(g, 0.351, 5.404, 3.85 * k, 0.015, 0.112, 0.071, 0xf7deaf)
  }
  box(g, -4.986, 0.082, 5.306, 11.715, 0.166, 0.171, 0x96836c)
  windowBay(g)
  inscription(g)
  batch(scene, [stone, screen, floor])
}
export function egyptHalls(scene, f, cuts, tex) {
  undercroft(scene, f, cuts, tex)
  if (f === 0) displayHall(scene, cuts, tex)
}
