import * as T from 'three'
import { centre, edge, inner, half, far, screens } from './sept.js'
import { group, plane, add, mat, post, box, label } from '../../core/scene.js'
import { finish } from '../grande/grandeScene.js'
const pi = Math.PI
// Match the continuous cream fabric, overhead rail and shadow gap visible in MH250278.
function panel(parent, width, finish) {
  add(parent, plane(width, 5.47), finish, 0, 2.935, 0)
  box(parent, 0, 0.104, -0.013, width, 0.208, 0.035, 0xbcb1a0)
  box(parent, 0, 0.218, -0.001, width, 0.02, 0.012, 0x675c50)
  box(parent, 0, 5.668, 0.006, width, 0.048, 0.03, 0x4e453b)
  box(parent, 0, 5.798, 0.004, width, 0.204, 0.049, 0xbcb4a7)
}
function rail(g, a, b, z) {
  const n = Math.ceil((b - a) / 1.38)
  for (let i = 0; i <= n; i++) post(g, a + ((b - a) * i) / n, 0.261, z, 0.012, 0.522, 0x988976)
  box(g, (a + b) / 2, 0.52, z, b - a + 0.021, 0.017, 0.019, 0xa1978a)
}
function displayCase(g, width, fabric) {
  const lip = 0x28211c
  for (const sign of [-1, 1]) {
    box(g, sign * (width / 2 - 0.012), 1.47, 0.089, 0.024, 1.318, 0.175, lip)
    box(g, 0, 1.47 + sign * 0.643, 0.084, width, 0.032, 0.18, lip)
    const lo = sign < 0 ? 0.209 : 2.127,
      hi = sign < 0 ? 0.811 : 5.65
    box(g, 0, (lo + hi) / 2, 0.067, width, hi - lo, 0.132, 0xc8b7a1)
    add(g, plane(width, hi - lo).translate(0, (lo + hi) / 2 - 2.935, 0), fabric, 0, 2.935, 0.134)
  }
  box(g, 0, 0.104, 0.057, width, 0.208, 0.148, 0xb2a48f)
  box(g, 0, 5.66, 0.079, width, 0.044, 0.152, lip)
  const glass = mat({ color: 0xf2f5eb, transparent: true, opacity: 0.044, depthWrite: false })
  add(g, plane(width - 0.036, 1.26), glass, 0, 1.47, 0.172)
}
export function septRoom(scene, cuts) {
  const g = group(scene, centre[0], 0, centre[1])
  const fabric = finish(`void main(){
 float h=p.y+2.735;
 float wash=.825+.141*smoothstep(.09,1.85,h)+.035*smoothstep(3.,5.55,h);
 float occ=.15*exp(-3.3*(5.5-h))+.29*exp(-1.6*h);
 vec2 q=p.xy;
 float fleck=.044*patina(3.1*q)-.023+.016*noise(vec2(q.x*280.,q.y*101.));
 gl_FragColor=vec4(vec3(.804,.739,.673)*(wash-occ+fleck),1.);}`)
  const cut = (x, z, a, b) => cuts.push([centre[0] + x, centre[1] + z, a, b])
  for (const s of [-1, 1]) {
    const wall = group(g, s * edge, 0, 0.56, (-s * pi) / 2)
    panel(wall, 30.3, fabric)
    box(wall, 0, 7.23, -0.026, 30.3, 2.72, 0.04, 0xf3ede5)
    box(wall, 0, 8.43, 0.071, 30.3, 0.129, 0.202, 0xe1d4bc)
    box(wall, 0, 8.54, 0.189, 30.3, 0.11, 0.346, 0xfff9ef)
    for (let i = -13; i <= 14; i++) post(wall, i, 5.687, 0.023, 0.018, 0.05, 0x322c29)
    const a = s === 1 ? 8.94 : 7.46,
      b = s === 1 ? 14.4 : 14.52
    rail(wall, a, b, 0.6)
    cut(s * (edge - 0.3), 0.56 + (s * (a + b)) / 2, 0.307, (b - a) / 2)
    if (s === 1) {
      rail(wall, -8.66, 2.86, 0.6)
      cut(edge - 0.3, -2.34, 0.307, 5.76)
    }
    const end = group(g, s * 2.18, 0, 15.74, pi)
    panel(end, 1.65, fabric)
    box(end, 0, 7.245, -0.013, 1.65, 2.74, 0.024, 0xeee5d8)
  }
  const north = group(g, -1.34, 0, far)
  panel(north, 3.34, fabric)
  rail(north, -1.61, 1.58, 0.59)
  cut(-1.34, far + 0.29, 1.62, 0.306)
  box(north, 0, 7.245, -0.014, 3.34, 2.74, 0.024, 0xece4dc)
  const span = edge - inner
  for (const [name, [s, z, caseSide]] of Object.entries(screens)) {
    const x = s * (inner + span * 0.5),
      q = group(g, x, 0, z)
    box(q, 0, 2.936, 0, span - 0.021, 5.86, half * 2 - 0.019, 0xb9aa99)
    box(q, (-s * span) / 2, 2.953, 0, 0.189, 5.907, 0.367, 0xb1a698)
    for (const side of [-1, 1]) {
      const wall = group(q, 0, 0, side * half, side < 0 ? pi : 0)
      panel(wall, span - 0.014, fabric)
      if (caseSide === side) displayCase(group(wall, -s * side * 0.073, 0, 0), span - 0.176, fabric)
      else if (
        (name === 'cross' && side === 1) ||
        (name === 'temple' && side === -1) ||
        (name === 'portrait' && side === -1)
      ) {
        rail(wall, -span * 0.5 + 0.22, span * 0.5 - 0.23, 0.613)
        cut(x, z + side * (half + 0.311), span * 0.5 - 0.216, 0.315)
      }
    }
    cut(x, z, span / 2 + 0.102, half + (caseSide ? 0.17 : 0))
  }
  // Linear roof light with paired glass panels and narrower secondary bars.
  box(g, 0, 8.71, 0.56, 6.18, 0.074, 30.38, 0xf3e9da)
  const glow = mat({ color: 0xfffdf8 })
  add(g, plane(3.23, 30.35), glow, 0, 8.629, 0.56).rotation.x = pi / 2
  for (let i = -4; i <= 4; i++)
    box(g, i * 0.403, 8.589, 0.56, i % 4 === 0 ? 0.058 : 0.019, 0.066, 30.37, 0xc1b6a7)
  for (let i = -31; i <= 32; i++)
    box(g, 0, 8.585, i * 0.477 + 0.309, 3.235, 0.071, i % 5 === 0 ? 0.045 : 0.016, 0xb5ad9f)
  for (const s of [-1, 1]) {
    box(g, s * 1.69, 8.528, 0.56, 0.143, 0.146, 30.36, 0xe4d8c9)
    box(g, s * 1.84, 8.591, 0.56, 0.184, 0.093, 30.36, 0xece0d2)
  }
}
// Normalized vertices traced on the original panels. Keep the full photograph
// in the viewer. Shape cropping is used on the wall only.
const shapes = {
  1221: [
    0.33, 0.051, 0.66, 0.051, 0.66, 0.156, 0.579, 0.156, 0.579, 0.243, 0.965, 0.243, 0.965, 0.44, 0.821, 0.44,
    0.821, 0.374, 0.79, 0.374, 0.79, 0.7, 0.593, 0.7, 0.593, 0.724, 0.67, 0.724, 0.67, 0.835, 0.595, 0.835,
    0.595, 0.968, 0.406, 0.968, 0.406, 0.835, 0.328, 0.835, 0.328, 0.724, 0.411, 0.724, 0.411, 0.7, 0.207,
    0.7, 0.207, 0.374, 0.179, 0.374, 0.179, 0.431, 0.032, 0.431, 0.032, 0.24, 0.42, 0.24, 0.42, 0.156, 0.33,
    0.156,
  ],
  1239: [
    0.023, 0.995, 0.023, 0.38, 0.071, 0.38, 0.084, 0.306, 0.117, 0.22, 0.172, 0.152, 0.26, 0.091, 0.37, 0.042,
    0.5, 0.009, 0.625, 0.046, 0.735, 0.092, 0.839, 0.16, 0.9, 0.231, 0.938, 0.322, 0.94, 0.38, 0.982, 0.38,
    0.982, 0.995,
  ],
  1276: [0.012, 0.995, 0.012, 0.152, 0.158, 0.005, 0.854, 0.005, 0.987, 0.154, 0.987, 0.995],
  1284: [0.009, 0.993, 0.009, 0.226, 0.198, 0.008, 0.816, 0.008, 0.988, 0.226, 0.988, 0.993],
  1294: [0.102, 0.97, 0.102, 0.105, 0.258, 0.007, 0.75, 0.007, 0.926, 0.106, 0.926, 0.97],
}
function contour(w, pts) {
  const us = pts.filter((_, i) => i % 2 === 0),
    vs = pts.filter((_, i) => i % 2)
  const a = Math.min(...us),
    b = Math.max(...us),
    c = Math.min(...vs),
    d = Math.max(...vs)
  const shape = new T.Shape(
    us.map(
      (u, i) => new T.Vector2(((u - a) / (b - a) - 0.5) * w.width, (0.5 - (vs[i] - c) / (d - c)) * w.height),
    ),
  )
  const geo = new T.ShapeGeometry(shape),
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++)
    geo.attributes.uv.setXY(
      i,
      a + (pos.getX(i) / w.width + 0.5) * (b - a),
      1 - c - (0.5 - pos.getY(i) / w.height) * (d - c),
    )
  return [geo, new T.ExtrudeGeometry(shape, { depth: 0.051, bevelEnabled: false })]
}
export function septArt(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  let geo
  if (typeof document !== 'undefined' && w.id !== 1201 && w.id !== 1202) label(g, w)
  if (!w.glazed) {
    const h = 5.657 - w.y
    for (const k of w.id === 1221 ? [0] : [-0.326, 0.326])
      box(g, k * w.fw, h / 2, 0.004, 0.005, h, 0.005, 0x534835)
  }
  if (shapes[w.id]) {
    const [face, back] = contour(w, shapes[w.id])
    geo = face
    add(g, back, mat({ color: 0x62432b }), 0, 0, 0.008)
  } else if (w.diameter) {
    const r = w.fw / 2
    geo = new T.CircleGeometry(r, 128)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++)
      geo.attributes.uv.setXY(i, 0.5 + (0.935 * pos.getX(i)) / w.fw, 0.5 + (0.927 * pos.getY(i)) / w.fh)
    for (const [dr, t, col] of [
      [0, 0.019, 0x543518],
      [0.018, 0.009, 0xb3814c],
    ])
      add(g, new T.TorusGeometry(r - dr, t, 8, 96), mat({ color: col }), 0, 0, 0.055)
  } else {
    geo = plane(w.width, w.height)
    box(g, 0, 0, 0.021, w.fw, w.fh, 0.049, w.glazed ? 0x362419 : 0x583723)
    const tone = w.glazed ? 0x795939 : 0xb68949
    for (const s of [-1, 1]) {
      box(g, 0, s * (w.height / 2 + 0.004), 0.053, w.width + 0.01, 0.008, 0.016, tone)
      box(g, s * (w.width / 2 + 0.004), 0, 0.053, 0.008, w.height + 0.01, 0.016, tone)
      if (!w.glazed) {
        box(g, 0, s * (w.fh / 2 - 0.014), 0.054, w.fw, 0.021, 0.028, tone)
        box(g, s * (w.fw / 2 - 0.014), 0, 0.054, 0.021, w.fh, 0.028, tone)
      }
    }
  }
  const face = add(g, geo, mat({ map: tex }), 0, 0, 0.061)
  face.userData.art = w.id
  return face
}
