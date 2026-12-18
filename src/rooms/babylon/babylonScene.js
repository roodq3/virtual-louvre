import { akkadObject } from '../akkad/akkadScene.js'
import * as T from 'three'
import { box, add, plane, group, mat } from '../../core/scene.js'
import { unit as u } from '../../core/palace.js'
import { codeSite, babylon, skew } from './babylon.js'

// Four independent museum photographs. Each profile row traces the
// narrowing of the crown, the relief and the swelling at the foot.
// Distance down, west/east, back/front as fractions of full width/depth.
const sections = [
  [0, -0.005, 0.005, -0.015, 0.05],
  [0.003, -0.076, 0.064, -0.077, 0.112],
  [0.011, -0.191, 0.179, -0.178, 0.194],
  [0.022, -0.262, 0.262, -0.248, 0.241],
  [0.042, -0.325, 0.323, -0.311, 0.293],
  [0.068, -0.351, 0.343, -0.338, 0.3],
  [0.119, -0.371, 0.368, -0.369, 0.347],
  [0.179, -0.38, 0.381, -0.409, 0.362],
  [0.227, -0.387, 0.386, -0.436, 0.366],
  [0.25, -0.391, 0.393, -0.442, 0.383],
  [0.257, -0.39, 0.395, -0.443, 0.457],
  [0.304, -0.393, 0.404, -0.456, 0.464],
  [0.42, -0.411, 0.431, -0.475, 0.462],
  [0.506, -0.431, 0.462, -0.485, 0.474],
  [0.58, -0.43, 0.46, -0.497, 0.479],
  [0.664, -0.438, 0.476, -0.5, 0.489],
  [0.79, -0.463, 0.47, -0.49, 0.48],
  [0.91, -0.471, 0.475, -0.47, 0.499],
  [0.97, -0.494, 0.5, -0.47, 0.5],
  [1, -0.5, 0.491, -0.466, 0.48],
]
// Pixel coordinates in 252-pixel-high reference prints.
const cameras = [
  [0, 162, 44, 25, 105, 235],
  [7, 161, 55.5, 10, 103, 244],
  [1, 162, 47, 21, 110, 240],
  [8, 151, 52, 12, 97, 239],
]
function monolith(parent, w, texture) {
  const meshes = [],
    N = 22
  const power = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.79)
  for (let side = 0; side < 4; side++) {
    const [idx, width, L, T0, R, B] = cameras[side]
    const pos = [],
      uv = [],
      color = [],
      indices = []
    for (const [j, [v, l, r, b, f]] of sections.entries()) {
      for (let i = 0; i <= N; i++) {
        const angle = ((side + i / N - 0.5) * Math.PI) / 2
        const x = (l + r + (r - l) * power(Math.sin(angle))) / 2
        let z = (b + f + (f - b) * power(Math.cos(angle))) / 2
        if (v > 0.04 && v < 0.25 && Math.cos(angle) > 0.64) {
          const bust = (a, h, rx, ry) => Math.exp(-(((x - a) / rx) ** 2 + ((v - h) / ry) ** 2))
          z += 0.044 * bust(-0.219, 0.133, 0.093, 0.078) + 0.049 * bust(0.173, 0.147, 0.134, 0.075)
        }
        pos.push(x * w.width, (0.5 - v) * w.height, z * 0.47)
        const t = [x, -z, -x, z][side]
        uv.push((L + (R - L) * (0.5 + t * (side % 2 ? 0.824 : 1))) / width, 1 - (T0 + (B - T0) * v) / 252)
        const lit =
          (0.71 + 0.29 * Math.sin((Math.PI * i) / N)) * (side % 2 ? 0.63 : 1.04) * (1 - 0.25 * v ** 9)
        color.push(lit * 0.868, lit * 0.959, lit * 1.1)
        const k = j * (N + 1) + i
        if (i && j) indices.push(k - N - 2, k - 1, k, k - N - 2, k, k - N - 1)
      }
    }
    const geo = new T.BufferGeometry()
    for (const [name, data, size] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['color', color, 3],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(data, size))
    geo.setIndex(indices)
    const map = texture('/views/' + w.ark + '-' + idx + '.jpg')
    meshes.push(add(parent, geo, mat({ map, vertexColors: true, side: T.DoubleSide })))
  }
  return meshes
}
// The Mardin relief has an irregular, fractured perimeter. Use the back
// photograph for the rear of the fragment, reversing its horizontal axis.
function relief(g, w, texture) {
  const mardin = w.id === 765
  const [W, H, D] = [w.width, w.height, w.depth]
  const points = mardin
    ? [
        [43, 38],
        [52, 26],
        [79, 13],
        [112, 17],
        [131, 24],
        [152, 42],
        [177, 48],
        [226, 80],
        [259, 85],
        [301, 85],
        [305, 123],
        [279, 142],
        [252, 148],
        [227, 187],
        [181, 234],
        [150, 225],
        [118, 192],
        [84, 151],
        [44, 131],
      ]
    : [
        [14, 113],
        [19, 75],
        [34, 41],
        [56, 25],
        [83, 16],
        [105, 15],
        [135, 24],
        [158, 41],
        [178, 72],
        [183, 122],
        [185, 211],
        [15, 213],
      ]
  const L = mardin ? 43 : 14,
    R = mardin ? 305 : 185,
    Y = mardin ? 13 : 15,
    B = mardin ? 234 : 213
  const shape = new T.Shape(
    points.map(([x, y]) => new T.Vector2(((x - L) / (R - L) - 0.5) * W, (0.5 - (y - Y) / (B - Y)) * H)),
  )
  const geo = new T.ExtrudeGeometry(shape, { depth: D, bevelEnabled: false })
  const centre = add(g, geo, mat({ color: mardin ? 0x655346 : 0xb4a492 }), 0, 0, -D / 2)
  const faces = [centre]
  for (const rev of mardin ? [false, true] : [false]) {
    const surface = new T.ShapeGeometry(shape)
    const { position, uv } = surface.attributes
    for (let k = 0; k < uv.count; k++) {
      const x = position.getX(k) / W + 0.5,
        v = 0.5 - position.getY(k) / H
      uv.setXY(
        k,
        rev ? (298 - 267 * x) / 336 : (L + x * (R - L)) / (mardin ? 335 : 200),
        1 - (Y + v * (B - Y)) / 252,
      )
    }
    const map = texture(rev ? '/views/' + w.ark + '-1.jpg' : '/art/' + w.id + 's.jpg')
    faces.push(
      add(
        g,
        surface,
        mat({ map, side: rev ? T.BackSide : T.FrontSide }),
        0,
        0,
        (rev ? -1 : 1) * (D / 2 + 0.002),
      ),
    )
  }
  return faces
}
export function babylonObject(scene, w, texture) {
  if (w.id === 761) return akkadObject(scene, w, texture)
  const g = group(scene, w.x, w.y, w.z, w.angle)
  let meshes
  if (w.id === 116) meshes = monolith(g, w, texture)
  else if (w.id === 763) {
    for (const [th, d, color] of [
      [0.081, -0.034, 0x28251e],
      [0.057, -0.021, 0x776858],
      [0.035, -0.011, 0x403b33],
    ])
      box(g, 0, 0, d, w.width + th, w.height + th, 0.018, color)
    meshes = [add(g, plane(w.width, w.height), mat({ map: texture('/art/763s.jpg') }))]
  } else meshes = relief(g, w, texture)
  for (const mesh of meshes) mesh.userData.art = w.id
  return meshes
}
const glass = (g, width, h, d, y) => {
  const m = mat({ color: 0xa9cfd1, opacity: 0.048, side: T.DoubleSide, transparent: true, depthWrite: false })
  add(g, new T.BoxGeometry(width, h, d), m, 0, y + h / 2, 0)
  for (const k of [-1, 1]) {
    for (const t of [-1, 1]) box(g, (k * width) / 2, y + h / 2, (t * d) / 2, 0.013, h, 0.013, 0x55646a)
    box(g, (k * width) / 2, y + h, 0, 0.015, 0.016, d, 0x637075)
    box(g, 0, y + h, (k * d) / 2, width, 0.016, 0.016, 0x637075)
  }
}
function shadow(g, w, d, y = 0.009) {
  const mesh = add(
    g,
    plane(w * 1.65, d * 1.65),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;void main(){vec2 a=abs(p-.5);gl_FragColor=vec4(.055,.04,.026,.52*(1.-smoothstep(.24,.48,a.x))*(1.-smoothstep(.24,.48,a.y)));}',
    }),
    0,
    y,
    0,
  )
  mesh.rotation.x = -Math.PI / 2
}
export function babylonRoom(scene, cuts, window) {
  const [x, z, , angle] = codeSite
  const platform = group(scene, x * u, 0, z * u, angle)
  cuts.push([x * u, z * u, 1.152, 1.036])
  shadow(platform, 2.2, 1.96)
  box(platform, 0, 0.025, 0, 2.169, 0.05, 1.89, 0x695d4c)
  box(platform, 0, 0.088, 0, 2.24, 0.116, 1.96, 0xe7e0d8)
  box(platform, 0, 0.153, 0, 2.23, 0.021, 1.954, 0xfffbeb)
  for (const k of [-1, 1]) {
    box(platform, k * 0.421, 0.164, 0, 0.004, 0.002, 1.93, 0xc1b9a7)
    box(platform, 0, 0.164, k * 0.49, 2.205, 0.002, 0.004, 0xc1b9a7)
  }
  shadow(platform, 0.723, 0.411, 0.166)
  glass(platform, 2.216, 0.255, 1.927, 0.163)
  box(platform, 0.83, 0.173, 0.717, 0.23, 0.018, 0.127, 0x6a6054)
  box(platform, 0.83, 0.184, 0.717, 0.21, 0.006, 0.11, 0xc9c1ad)
  for (const v of babylon) {
    const a = group(scene, v.x, 0, v.z, v.angle)
    if (v.id === 761) {
      shadow(a, 0.92, 0.944)
      box(a, 0, 0.041, 0, 0.854, 0.082, 0.862, 0x958575)
      box(a, 0, 0.197, 0, 0.894, 0.302, 0.918, 0xd0b99b)
      box(a, 0, 0.344, 0, 0.897, 0.018, 0.924, 0xf4e7d1)
      shadow(a, 0.547, 0.532, 0.355)
      cuts.push([v.x, v.z, 0.475, 0.482])
    } else if (v.id === 763) {
      box(a, 0, 3.018, -0.176, 2.638, 6.036, 0.249, 0xbe9a72)
      box(a, 0, 0.062, -0.045, 2.644, 0.124, 0.04, 0xd6cdbd)
      cuts.push([v.x, v.z + 0.147, 1.316, 0.2])
    } else if (v.id === 765) {
      box(a, 0, 0.045, 0, 0.884, 0.09, 0.59, 0x3c3730)
      box(a, 0, 0.115, 0, 1.047, 0.049, 0.69, 0x6c625a)
      box(a, 0, 0.563, 0, 0.606, 0.85, 0.483, 0x756f66)
      box(a, 0, 0.993, 0, 0.638, 0.022, 0.49, 0x35322f)
      glass(a, 1.019, 1.89, 0.674, 0.14)
      shadow(a, 1.047, 0.69)
      cuts.push([v.x, v.z, 0.36, 0.54])
    } else {
      box(a, 0, 0.996, -0.276, 1.491, 1.992, 0.115, 0x434141)
      box(a, 0, 0.303, 0, 1.485, 0.606, 0.45, 0x514d46)
      for (const k of [-1, 1]) box(a, k * 0.717, 1.243, 0, 0.061, 1.536, 0.448, 0x494744)
      box(a, 0, 1.955, 0, 1.459, 0.091, 0.448, 0x373839)
      glass(a, 1.394, 1.293, 0.421, 0.61)
      cuts.push([v.x, v.z, 0.761, 0.282])
    }
  }
  // Return wall and two openings behind SB 7. The openings themselves
  // stay walkable, matching the plan between the projecting wall ends.
  const rear = group(scene, 640.099 * u, 0, 98.422 * u, skew)
  box(rear, 0, 3.015, 0, 4.163, 6.03, 0.22, 0xd2c9bc)
  box(rear, 0, 0.086, -0.12, 4.172, 0.172, 0.051, 0xc6bbaa)
  box(rear, 0, 4.905, 0.07, 10.238, 2.25, 0.312, 0xe4ddd2)
  cuts.push([640.099 * u, 98.422 * u, 2.058, 0.231])
  for (const sign of [-1, 1]) {
    box(rear, 2.079 * sign, 1.897, 0.043, 0.044, 3.794, 0.414, 0xd9d2c8)
    box(rear, 3.438 * sign, 3.775, 0.06, 2.71, 0.055, 0.414, 0xc5ae92)
  }
  // Bay boundaries follow the three pier outlines in room 291726.
  const track = group(scene, 645.52 * u, 0, 89.66 * u, skew)
  box(track, -0.05, 6.16, 0.67, 23.82, 0.22, 10.64, 0xfff7e9)
  for (const [px, pz] of [
    [634.19, 88.69],
    [645.48, 89.64],
    [654.57, 90.5],
  ]) {
    const pier = group(scene, px * u, 0, pz * u, skew)
    box(pier, 0, 2.999, 0, 1.017, 5.998, 1.109, 0xb7916d)
    box(pier, 0, 0.094, 0, 1.056, 0.188, 1.155, 0xddd0b8)
    for (const side of [-1, 1]) {
      const frame = group(pier, side * 0.513, 1.832, 0, (side * Math.PI) / 2)
      for (const k of [-1, 1]) {
        box(frame, 0, k * 1.556, 0, 0.793, 0.009, 0.011, 0x5c4d3c)
        box(frame, k * 0.395, 0, 0, 0.009, 3.119, 0.011, 0x5c4d3c)
      }
    }
    box(pier, 0, 5.855, 0, 1.04, 0.451, 6.263, 0xc7a682)
    box(pier, 0, 5.616, 0, 0.784, 0.035, 1.25, 0x524a3f)
    for (const sign of [-1, 1])
      for (const pos of [-0.389, 0, 0.389]) box(pier, sign * 0.175, 5.589, pos, 0.103, 0.04, 0.126, 0xfff7da)
    cuts.push([px * u, pz * u, 0.542, 0.566])
  }
  for (const [px, pz] of [
    [641.012, 71.914],
    [651.8, 72.811],
    [661.19, 73.594],
  ])
    window(scene, px * u, pz * u, skew, 2.51, 4.5, 0.19)
  for (const d of [-8.6, -2.96, 2.96, 8.6]) {
    box(track, d, 6.028, 0, 0.102, 0.06, 8.086, 0x887665)
    for (let j = -7; j <= 7; j++) box(track, d, 5.987, j * 0.516, 0.081, 0.023, 0.118, 0xfffdf4)
  }
}
