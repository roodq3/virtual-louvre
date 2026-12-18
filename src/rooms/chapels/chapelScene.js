import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add, group, box, mat, plane } from '../../core/scene.js'
import { origins, chapelCuts } from './chapels.js'
import { chapelFinish } from './chapelFinish.js'

const pi = Math.PI,
  bronze = 0x534d45,
  steel = 0x282728,
  led = 0xffe3af
function roomShell(g, s, glass) {
  // CD201351: deep niche, upper lightbox and the two returns by the door.
  s(2.275, 4.22, 3.51, 4.55, 0.14, 7.02)
  s(4.515, 2.1, 3.51, 0.155, 4.2, 7.02)
  s(0.028, 2.1, 5.85, 0.185, 4.2, 2.34)
  s(0.028, 3.76, 3.61, 0.185, 0.842, 2.18)
  s(0.243, 2.08, 1.38, 0.655, 4.16, 2.78)
  s(3.811, 2.08, 1.38, 1.502, 4.16, 2.78)
  s(1.815, 3.865, 1.4, 2.51, 0.515, 2.8)
  box(g, 1.815, 3.615, 1.435, 2.49, 0.025, 2.67, 0x494033)
  for (const k of [-1, 1]) {
    box(g, 1.815 + 1.195 * k, 3.581, 1.445, 0.077, 0.038, 2.639, bronze)
    box(g, 1.815 + 1.195 * k, 3.559, 1.445, 0.056, 0.009, 2.632, led)
    box(g, 1.815 + 1.245 * k, 1.8, 2.77, 0.032, 3.6, 0.028, 0xb4a692)
  }
  box(g, 1.815, 3.58, 0.165, 2.47, 0.052, 0.072, steel)
  box(g, 1.815, 3.558, 0.206, 2.37, 0.013, 0.012, led)
  const win = group(g, 4.429, 2.41, 3.71, -pi / 2)
  box(win, 0, 0, 0, 1.38, 3.18, 0.019, 0xfbf5dc)
  for (const side of [-1, 1]) {
    box(win, 0.708 * side, 0, 0.045, 0.069, 3.29, 0.15, 0xb9ac97)
    box(win, 0, 1.616 * side, 0.045, 1.47, 0.083, 0.169, 0xb9ac97)
  }
  for (let i = -2; i <= 2; i++) box(win, 0.222 * i, 0, 0.021, 0.027, 3.12, 0.025, 0xcdc1a7)
  for (let i = -3; i <= 3; i++) box(win, 0, 0.441 * i, 0.02, 1.369, 0.043, 0.029, 0xbaa887)
  box(win, 0, -1.247, 0.052, 1.375, 0.656, 0.028, 0xd4c6af)
  box(win, 0, -1.574, 0.091, 1.453, 0.024, 0.097, bronze)
  s(1.003, 2.1, 6.814, 2.03, 4.2, 0.412)
  s(3.837, 2.1, 6.814, 1.47, 4.2, 0.412)
  s(2.56, 0.473, 6.814, 1.084, 0.946, 0.412)
  s(2.56, 3.305, 6.814, 1.084, 1.79, 0.412)
  const niche = group(g, 2.56, 1.678, 6.972, pi)
  const block = (x, y, z, w, h, d) => add(niche, new T.BoxGeometry(w, h, d), s.lining, x, y, z)
  block(0, 0, 0.02, 1.084, 1.474, 0.049)
  for (const side of [-1, 1]) {
    block(side * 0.533, 0, 0.191, 0.026, 1.46, 0.321)
    block(0, side * 0.72, 0.192, 1.06, 0.03, 0.32)
    box(niche, side * 0.28, 0.64, 0.244, 0.037, 0.138, 0.044, steel)
    box(niche, side * 0.28, 0.569, 0.244, 0.034, 0.009, 0.039, led)
    box(niche, side * 0.525, 0, 0.365, 0.009, 1.455, 0.012, bronze)
  }
  box(niche, 0, -0.666, 0.366, 0.828, 0.117, 0.026, steel)
  add(niche, plane(1.045, 1.431), glass, 0, 0, 0.371)
  box(niche, 0.271, 0, 0.372, 0.004, 1.443, 0.004, bronze)
  box(g, 2.795, 2.705, 6.595, 2.296, 0.294, 0.032, steel)
  box(g, 2.8, 2.723, 6.573, 2.206, 0.194, 0.014, 0x978872)
  for (let i = 0; i < 7; i++) box(g, 2.8, 2.636 + i * 0.028, 6.561, 2.194, 0.006, 0.012, bronze)
  for (const z of [4.884, 5.611, 6.323]) box(g, 0.124, 1.238, z, 0.017, 2.47, 0.008, bronze)
  box(g, 0.124, 2.471, 5.601, 0.014, 0.009, 1.456, bronze)
  // Rails and screw heads carrying the stone sky.
  for (const k of [-1, 1]) {
    const x = 1.78 + k * 1.299
    box(g, x, 3.156, 5.25, 0.069, 0.239, 2.672, bronze)
    box(g, x, 3.267, 5.25, 0.084, 0.025, 2.694, steel)
    box(g, x, 3.041, 5.25, 0.088, 0.018, 2.674, led)
    box(g, 1.78, 3.16, 5.25 + k * 1.308, 2.594, 0.234, 0.065, 0x514e4b)
    for (let j = 0; j < 11; j++)
      box(g, 0.598 + j * 0.236, 3.223, 5.25 + k * 1.344, 0.013, 0.013, 0.011, 0xbcae9b)
    for (const j of [-1, 1]) box(g, x, 3.718, 5.25 + j * 1.236, 0.027, 0.957, 0.026, steel)
  }
  box(g, 1.78, 3.145, 5.25, 2.53, 0.18, 2.55, 0x625340)
}
function templeCourt(g, s, glass) {
  for (const x of [0.026, 3.479]) {
    s(x, 3.08, 3.12, 0.145, 6.16, 6.25)
    box(g, x, 0.068, 3.12, 0.212, 0.132, 6.238, 0x62584b)
  }
  for (const z of [0.021, 6.219]) {
    s(0.302, 3.06, z, 0.678, 6.12, 0.157)
    s(3.129, 3.06, z, 0.78, 6.12, 0.157)
    s(1.69, 5.085, z, 2.105, 2.075, 0.157)
    for (const x of [0.575, 2.81]) s(x, 2.03, z, 0.159, 4.08, 0.279)
    s(1.69, 4.118, z, 2.146, 0.159, 0.279)
  }
  s(1.758, 6.071, 3.12, 3.52, 0.19, 6.26)
  const t = group(g, 2.7, 0, 1.94)
  box(t, 0, 0.066, 0, 0.829, 0.132, 1.364, steel)
  box(t, 0, 0.447, 0, 0.943, 0.706, 1.533, 0x35343a)
  box(t, 0, 0.812, 0, 1.175, 0.046, 1.79, 0x8f7049)
  box(t, 0, 0.837, 0, 1.158, 0.015, 1.777, 0xc3bf96)
  box(t, 0, 0.854, 0, 1.15, 0.029, 1.768, 0xb8c3aa)
  for (const k of [-1, 1]) {
    const side = group(t, k * 0.594, 1.099, 0, (k * pi) / 2)
    const face = group(t, 0, 1.099, k * 0.898, k < 0 ? pi : 0)
    for (const [p, w] of [
      [side, 1.796],
      [face, 1.188],
    ]) {
      box(p, 0, -0.265, 0, w, 0.061, 0.013, 0x95724e)
      box(p, 0, -0.234, 0, w, 0.006, 0.013, 0xc7a975)
      add(p, plane(w, 0.475), glass)
      box(p, 0, 0.238, 0, w, 0.006, 0.006, 0x677a70)
      box(p, w / 2, 0, 0, 0.005, 0.478, 0.005, 0x576057)
    }
  }
  add(t, plane(1.19, 1.8), glass, 0, 1.339).rotation.x = -pi / 2
}
export function chapelRoom(scene, cuts, texture) {
  for (const n of [325, 328]) {
    const [x, z] = origins[n]
    for (const [a, b, w, h] of chapelCuts[n]) cuts.push([x + a, z + b, w, h])
    if (!texture) continue
    const g = group(scene, x, 0, z)
    const wall = chapelFinish(n, texture, 'ASHLAR'),
      glass = chapelFinish(n, texture, 'GLASS')
    const stone = (a, y, b, w, h, d) => add(g, new T.BoxGeometry(w, h, d), wall, a, y, b)
    const [w, d] = n === 325 ? [4.55, 7.02] : [3.51, 6.24]
    add(g, plane(w, d), chapelFinish(n, texture, 'PAVING'), w / 2, 0.009, d / 2).rotation.x = -pi / 2
    if (n === 325) {
      stone.lining = chapelFinish(n, texture, 'NICHE')
      roomShell(g, stone, glass)
    } else templeCourt(g, stone, glass)
  }
}

// Quadrilaterals in the uncropped Louvre plates. Interpolate in projective
// coordinates so the registers keep their height around both corners.
function panel(g, map, w, h, x, y, z, yaw, corners, ceiling = false) {
  const geometry = new T.PlaneGeometry(w, h, 96, 64)
  const { position: a, uv } = geometry.attributes
  const [l, tl, bl, r, tr, br] = corners,
    colors = []
  for (let i = 0; i < a.count; i++) {
    const u = uv.getX(i),
      v = 1 - uv.getY(i)
    const t = (u * (bl - tl)) / ((1 - u) * (br - tr) + u * (bl - tl))
    const screenY = (1 - t) * (tl * (1 - v) + bl * v) + t * (tr * (1 - v) + br * v)
    uv.setXY(i, l + (r - l) * t, 1 - screenY)
    const margin = Math.min(u, 1 - u)
    let light = 0.88 + 0.22 * v + 0.29 * Math.exp(-((v - 0.15) ** 2) * 42)
    light *= 0.7 + 0.3 * (1 - Math.exp(-margin * 23))
    if (ceiling) {
      const s = Math.max(0, (v - 0.626) / 0.374)
      uv.setX(i, uv.getX(i) + s * s * 0.054 * t)
      light = 1.25 + 0.93 * Math.exp(-margin * 15) + 0.28 * u
      a.setZ(i, 0.002 * Math.cos(v * 14 + u * 9) * Math.sin(u * 5))
    } else light *= 1 - 0.23 * Math.exp(-(1 - v) * 12)
    colors.push(light, light * 0.973, light * 0.923)
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const p = add(g, geometry, mat({ map, vertexColors: true }), x, y, z, yaw)
  if (ceiling) p.rotation.x = pi / 2
  return p
}
function ancestors(g, tex, w) {
  const plate = (i) => tex('/views/' + w.ark + '-' + i + '.jpg')
  return [
    panel(g, plate(10), w.width, w.height, 0, 0, 0, 0, [0.071, 0.003, 0.998, 0.896, 0.003, 0.998]),
    panel(
      g,
      plate(57),
      w.depth,
      w.height,
      -w.width / 2,
      0,
      w.depth / 2,
      pi / 2,
      [0.036, 0.013, 0.978, 0.35, 0.18, 0.804],
    ),
    panel(
      g,
      plate(58),
      w.depth,
      w.height,
      w.width / 2,
      0,
      w.depth / 2,
      -pi / 2,
      [0.635, 0.181, 0.802, 0.966, 0.008, 0.989],
    ),
  ]
}
function hathor(map, w) {
  // Profile sampled in a 300 × 400 reduction of N 384. Model only to the
  // recorded thickness, with the nose at the front and the slab behind.
  const bands = [
    [30, 14, 279],
    [39, 14, 279],
    [46, 19, 273],
    [52, 32, 263],
    [66, 38, 254],
    [85, 41, 251],
    [99, 44, 249],
    [102, 22, 271],
    [113, 16, 277],
    [134, 13, 279],
    [160, 18, 274],
    [202, 21, 268],
    [281, 23, 265],
    [343, 25, 264],
    [351, 31, 258],
    [356, 47, 249],
  ]
  const geo = new T.PlaneGeometry(1, 1, 100, 132)
  const { position: a, uv } = geo.attributes,
    colors = []
  for (let i = 0; i < a.count; i++) {
    const v = 30 + (1 - uv.getY(i)) * 326,
      u = uv.getX(i)
    let j = 1
    while (j < bands.length - 1 && v > bands[j][0]) j++
    const [ay, al, ar] = bands[j - 1],
      [by, bl, br] = bands[j],
      t = (v - ay) / (by - ay)
    const px = (al + (ar - al) * u) * (1 - t) + (bl + (br - bl) * u) * t
    const relief = (x, y, s, b) => Math.exp(-(((px - x) / s) ** 2 + ((v - y) / b) ** 2))
    const profile =
      0.22 +
      0.2 * relief(145, 135, 128, 65) +
      0.41 * relief(145, 209, 72, 77) +
      0.38 * relief(145, 218, 14, 37) +
      0.14 * (relief(77, 282, 42, 82) + relief(216, 282, 42, 82))
    const edge = Math.min(1, Math.min(u, 1 - u) * 25, Math.min(v - 30, 356 - v) * 0.25)
    a.setXYZ(
      i,
      ((px - 146) * w.width) / 266,
      ((193 - v) * w.height) / 326,
      w.depth * (Math.min(1, profile) * edge - 0.5),
    )
    uv.setXY(i, px / 300, 1 - v / 400)
    const l = (0.63 + 0.54 * edge) * (1.21 - (0.39 * v) / 400)
    colors.push(l, l * 0.956, l * 0.832)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return [geo, mat({ map, vertexColors: true, side: T.DoubleSide })]
}

// AF 13586, based on the elevated view (plate 3) and views 1 and 2.
// Dimensions other than the recorded overall length are model estimates.
function temple(g, oak, w) {
  const parts = []
  const shadow = new Uint8Array(384 * 576).fill(255)
  function occlude(x, z, a, b, h) {
    const left = (0.5 + (x - a / 2) / 1.053) * 384,
      right = (0.5 + (x + a / 2) / 1.053) * 384
    const top = (0.5 - (z + b / 2) / w.length) * 576,
      bottom = (0.5 - (z - b / 2) / w.length) * 576
    for (let v = Math.max(0, Math.floor(top) - 7); v < Math.min(576, bottom + 8); v++)
      for (let u = Math.max(0, Math.floor(left) - 7); u < Math.min(384, right + 13); u++) {
        const dx = Math.max(0, left - u, u - right),
          dy = Math.max(0, top - v, v - bottom)
        const k = Math.exp(-0.097 * (dx * dx + dy * dy))
        const shade = Math.max(
          k,
          0.59 * Math.exp(-0.077 * (Math.max(left - u, u - right - h * 91, 0) ** 2 + dy ** 2)),
        )
        shadow[v * 384 + u] = Math.min(shadow[v * 384 + u], 255 - 147 * shade)
      }
  }
  function part(x, z, a, d, h, kind = '', base = 0) {
    const cylinder = kind === 'shaft'
    const mesh = cylinder ? new T.CylinderGeometry(a * 0.45, a * 0.5, h, 12) : new T.BoxGeometry(a, h, d)
    const { position, normal, uv } = mesh.attributes,
      colors = []
    const grain = 0.92 + 0.071 * Math.cos(x * 73 + z * 55)
    for (let i = 0; i < position.count; i++) {
      if (kind === 'gate' && position.getY(i) > 0)
        position.setXYZ(i, position.getX(i) * 0.906, position.getY(i), position.getZ(i) * 0.63)
      const b = (position.getY(i) + h / 2) / h
      const light =
        grain *
        (0.691 - 0.328 * normal.getX(i) + 0.123 * normal.getZ(i) + 0.515 * normal.getY(i)) *
        (0.54 + 0.46 * b)
      colors.push(light * 0.789, light * 0.593, light * 0.395)
      uv.setXY(i, (x + position.getX(i)) * 2.51, (z + position.getZ(i) + position.getY(i)) * 1.14)
    }
    mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    mesh.translate(x, h / 2 + base, z)
    parts.push(mesh)
    if (!base) occlude(x, z, a, d, h)
  }
  const post = (x, z, h = 0.079) => {
    part(x, z, 0.023, 0.023, h, 'shaft')
    part(x, z, 0.026, 0.026, 0.008, '', h)
  }
  const axis = -0.04
  for (const k of [-1, 1]) {
    part(k * 0.52, 0, 0.013, w.length, 0.021)
    part(k * 0.267, 0.809, 0.514, 0.012, 0.017)
    part(k * 0.461, -0.09, 0.011, 1.325, 0.093)
    part(k * 0.241, 0.526, 0.442, 0.018, 0.085)
    part(k * 0.471, -0.075, 0.012, 1.23, 0.072)
    for (let j = 0; j < 40; j++) part(k * 0.491, -0.679 + 0.03 * j, 0.025, 0.011, 0.057)
    part(axis + k * 0.093, 0.535, 0.145, 0.073, 0.139, 'gate')
    part(axis + k * 0.093, 0.535, 0.135, 0.052, 0.009, '', 0.138)
    part(axis + k * 0.062, 0.535, 0.008, 0.011, 0.194)
    part(axis + k * 0.081, 0.535, 0.008, 0.011, 0.188)
    part(axis + k * 0.091, 0.257, 0.131, 0.057, 0.112, 'gate')
    part(axis + k * 0.091, 0.257, 0.12, 0.042, 0.008, '', 0.111)
    part(axis + k * 0.15, -0.093, 0.017, 0.679, 0.086)
    for (let row = 0; row < 6; row++) post(axis + k * 0.119, 0.207 - row * 0.038)
    for (let row = 0; row < 6; row++)
      for (let col = 0; col < 3; col++)
        post(axis + k * (0.021 + 0.038 * col), -0.069 - row * 0.043, col === 0 ? 0.097 : 0.077)
    for (let j = 0; j < 4; j++) post(axis + k * 0.118, 0.307 + 0.053 * j, 0.066)
    for (let row = 0; row < 5; row++) part(axis + k * 0.089, -0.299 - 0.054 * row, 0.107, 0.009, 0.052)
    part(axis + k * 0.093, -0.588, 0.154, 0.258, 0.046, 'gate')
    for (let j = 0; j < 9; j++) part(axis + k * 0.093, -0.704 + j * 0.028, 0.149, 0.006, 0.004, '', 0.046)
  }
  part(0, -0.808, 1.052, 0.014, 0.019)
  part(0, -0.75, 0.929, 0.013, 0.086)
  part(axis, 0.535, 0.069, 0.039, 0.018, '', 0.073)
  part(axis, -0.023, 0.31, 0.023, 0.091)
  part(axis, -0.431, 0.31, 0.023, 0.085)
  for (let j = 0; j < 8; j++) {
    const x = 0.171 + j * 0.036
    part(x, -0.235, 0.009, 0.417, 0.05)
    part(x, -0.542, 0.009, 0.139, 0.049)
  }
  for (const z of [-0.641, -0.463, -0.283, -0.026, 0.213]) part(0.303, z, 0.292, 0.014, 0.066)
  for (let j = 0; j < 5; j++) part(0.337, 0.007 + j * 0.032, 0.203, 0.009, 0.029)
  part(0.238, 0.378, 0.013, 0.317, 0.04)
  for (const z of [-0.58, -0.393, -0.187, 0.028, 0.242, 0.43]) part(-0.329, z, 0.257, 0.015, 0.056)
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) post(-0.404 + i * 0.039, -0.478 + j * 0.116, 0.037)
  for (let row = 0; row < 6; row++) part(-0.379, 0.263 + row * 0.043, 0.151, 0.008, 0.021)
  const model = mergeGeometries(parts)
  const tex = new T.DataTexture(shadow, 384, 576, T.RedFormat)
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  const base = add(
    g,
    plane(1.053, w.length),
    new T.ShaderMaterial({
      uniforms: { ao: { value: tex }, grain: { value: oak } },
      vertexShader: `varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D ao,grain; varying vec2 v;void main(){
      gl_FragColor=vec4(vec3(.697,.484,.302)*texture2D(ao,v).r*(.71+.67*texture2D(grain,v*vec2(2.,1.)).r),1.);
      #include <colorspace_fragment>
    }`,
    }),
    0,
    0,
    0,
  )
  base.rotation.x = -pi / 2
  return [base, add(g, model, mat({ vertexColors: true }))]
}

export function chapelObject(scene, w, texture) {
  const g = group(scene, w.x, w.id === 1876 ? 1.8 : w.templeModel ? 0.87 : w.y, w.z, w.id === 1875 ? pi : 0)
  const front = () => texture('/art/' + w.id + 's.jpg')
  let meshes
  if (w.id === 1876) meshes = ancestors(g, texture, w)
  else if (w.ceiling)
    meshes = [
      panel(g, front(), w.width, w.length, 0, 0, 0, 0, [0.078, 0.041, 0.951, 0.872, 0.046, 0.954], true),
    ]
  else if (w.templeModel) {
    meshes = temple(g, texture('/textures/oak.jpg'), w)
    // Le parvis du temple, the glazed interpretive sign at right in CD201347.
    const sign = group(g, 0.657, 0.909, -0.338, -pi / 2)
    const geom = plane(0.95, 1.434),
      { uv } = geom.attributes
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      uv.setXY(i, (818 + 133 * u) / 960, 1 - ((414 - 4 * u) * (1 - v) + (211 - 10 * u) * v) / 641)
    }
    add(sign, geom, mat({ map: texture('/rooms/court328.jpg', 1800) }))
    box(sign, 0, 0, -0.017, 0.973, 1.461, 0.029, 0x90a4a4)
    for (const side of [-1, 1]) box(sign, 0.463 * side, 0.708, 0.005, 0.022, 0.022, 0.012, bronze)
  } else meshes = [add(g, ...hathor(front(), w))]
  for (const m of meshes) m.userData.art = w.id
  return meshes
}
