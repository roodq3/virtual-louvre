import * as T from 'three'
import { add, box, plane, group, mat, batch } from '../../core/scene.js'
import {
  fieldOrigin,
  fieldCases,
  fields,
  fieldCuts,
  casesOnWall,
  axis,
  entry,
  rear,
  island,
  paperWall,
} from './fields.js'
import { fieldFinish } from './fieldsFinish.js'
const pi = Math.PI,
  half = pi / 2,
  iron = 0x262626,
  bone = 0xf9f1d0
function block(g, m, x, y, z, w, h, d) {
  return add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
}
function pane(g, m, x, y, z, w, h, r = 0) {
  add(g, plane(w, h), m, x, y, z, r)
  for (const k of [-1, 1]) {
    box(g, x + (Math.cos(r) * k * w) / 2, y, z - (Math.sin(r) * k * w) / 2, 0.006, h, 0.006, 0x84a696)
  }
}
// A crop of a particular installation photograph, on the surface it depicts.
// Bounds are [left, right, top left, top right, bottom left, bottom right].
function projection(g, photo, rect, x, y, z, w, h, r = 0, color = 0xffffff, feather = false) {
  const [l, b, t, u, d, e] = rect
  const geo = new T.PlaneGeometry(w, h, 16, 12),
    uv = geo.attributes.uv
  const fade = feather ? [] : null
  for (let j = 0; j < uv.count; j++) {
    const i = uv.getX(j),
      a = uv.getY(j)
    if (fade) {
      const margin = Math.min(a, 1 - a, i, 1 - i)
      fade.push(1, 1, 1, 0.762 * Math.min(1, margin * 6.8))
    }
    uv.setXY(j, l + (b - l) * i, 1 - ((1 - i) * (t * a + d * (1 - a)) + i * (u * a + e * (1 - a))))
  }
  if (fade) geo.setAttribute('color', new T.Float32BufferAttribute(fade, 4))
  return add(
    g,
    geo,
    mat({ map: photo, color, vertexColors: !!fade, transparent: !!fade, depthWrite: !fade }),
    x,
    y,
    z,
    r,
  )
}
function vaultedOpening(g, m, s, t, width) {
  const a = group(g, s, 0, t, half)
  const r = width / 2,
    y = 4.545
  const shape = new T.Shape()
  shape.moveTo(-r, 0)
  for (let i = 1; i <= 42; i++) {
    const v = (pi * i) / 42
    shape.lineTo(-r * Math.cos(v), r * Math.sin(v))
  }
  shape.lineTo(r, 4.41)
  shape.lineTo(-r, 4.41)
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.596, bevelEnabled: false })
  add(a, geo, m.clone(), 0, y, -0.298)
}
function fabric(g, m) {
  const { ASHLAR: w, VAULT: v, PAVING: p } = m
  block(g, p, 0, -0.036, 0, 8.86, 0.087, 10.105)
  block(g, p, -8.175, -0.035, 0, 7.535, 0.087, 10.105)
  const skin = (x, z, l, d, y = 0, H = 9.185) => block(g, w, x, (H + y) / 2, z, l, H - y, d)
  // Through opening to 336, and the two different arches leading east and west.
  skin(1.191, -5.061, 6.441, 0.142)
  skin(-3.173, -5.061, 2.302, 0.142, 3.79)
  skin(0, 5.07, 8.87, 0.164)
  skin(4.282, -1.974, 0.145, 6.18)
  skin(4.313, 4.707, 0.14, 0.727)
  vaultedOpening(g, w, 4.543, 2.735, 3.255)
  skin(-4.771, -3.828, 0.91, 2.493)
  skin(-4.771, 2.661, 0.91, 4.786)
  vaultedOpening(g, w, -4.617, -1.158, 2.852)
  const hood = new T.CylinderGeometry(4.338, 4.338, 10.08, 64, 1, true, 0, pi)
  hood.rotateZ(half)
  hood.rotateY(half)
  add(g, hood, v, 0, 4.583, 0)
  skin(-11.886, 0, 0.15, 10.041)
  for (const k of [-1, 1]) {
    skin(-8.546, 5.082 * k, 6.815, 0.16)
    box(g, 4.179 * k, 0.069, -1.954, 0.081, 0.133, k < 0 ? 1.221 : 6.084, 0xa9927f)
    box(g, 0, 0.076, k * 4.95, k < 0 ? 3.889 : 8.384, 0.137, 0.067, 0xb69e88)
  }
  const barrel = new T.CylinderGeometry(3.382, 3.382, 10.193, 48, 1, true, 0, pi)
  barrel.rotateZ(half)
  barrel.rotateY(half)
  add(g, barrel, w, -8.526, 4.947, 0)
  // Daylight from the tall recess seen to the left of the chapel facade.
  box(g, -7.22, 3.672, 4.967, 2.087, 6.117, 0.089, 0xfff4df)
  for (let k = -2; k <= 2; k++) box(g, -7.22 + k * 0.411, 3.672, 4.886, 0.046, 6.098, 0.081, 0xc1bcad)
  for (let k = -3; k <= 3; k++) box(g, -7.22, 3.672 + k * 0.97, 4.881, 2.074, 0.041, 0.082, 0xb2aea0)
  box(g, -7.22, 0.566, 4.82, 2.199, 0.106, 0.34, 0xd8c7ac)
}
function label(g, x, y, z, w) {
  box(g, x, y, z, w, 0.008, 0.091, bone).rotation.x = 0.31
  for (let j = -1; j <= 1; j++)
    box(g, x, y + 0.006 - 0.004 * j, z + j * 0.012, w * (j === -1 ? 0.62 : 0.87), 0.002, 0.003, 0xa2957e)
}
function papers(g, m) {
  for (const [num, t, length] of casesOnWall) {
    const a = group(g, paperWall, 0, t, half)
    box(a, 0, 1.527, -0.174, length, 1.458, 0.063, iron)
    const lining = new T.ShaderMaterial({
      vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;void main(){
     float top=smoothstep(.6,1.,p.y);
     float bright=.8+.23*p.y+.083*cos((p.x-.5)*5.);
     vec3 col=vec3(.377,.125,.075)*bright+vec3(.555,.348,.20)*top;
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`,
    })
    add(a, plane(length - 0.026, 1.422), lining, 0, 1.531, -0.138)
    for (const k of [-1, 1]) {
      box(a, 0, 1.523 + k * 0.716, 0, length, 0.043, 0.401, iron)
      pane(a, m.GLAZING, k * (length / 2 - 0.011), 1.524, 0, 0.349, 1.397, k * half)
      pane(a, m.GLAZING, k * length * 0.248, 1.525, 0.186, length * 0.496, 1.398)
    }
    box(a, 0, 2.279, 0.019, length * 0.919, 0.063, 0.161, iron)
    box(a, 0, 2.206, 0.037, length * 0.901, 0.021, 0.142, 0xffe8af)
    const n = num === 3 ? 4 : 3
    for (let i = 0; i < n; i++) label(a, (i - (n - 1) * 0.5) * 0.235, 0.872, 0.103, 0.216)
    for (const w of fields.filter((v) => v.number === num)) {
      for (const k of num === 4 ? [0, 1] : [0]) {
        const y = w.y - k * 0.474,
          s = t - w.t,
          wide = num === 4 ? (k ? 2.4 : 2.45) : w.width + 0.049,
          h = num === 4 ? 0.31 : w.height + 0.041
        box(a, s + 0.012, y - 0.014, -0.119, wide + 0.037, h + 0.036, 0.024, 0x67392a)
        box(a, s, y, -0.061, wide + 0.015, h + 0.018, 0.11, 0xd6b585)
        box(a, s, y, -0.003, wide, h, 0.005, 0xfff4da)
      }
    }
  }
}
function islands(g, m, tex) {
  const [x, t, b, d] = island
  for (const k of [-1, 1]) {
    const a = group(g, x * k, 0, t, -k * half)
    const slab = (y, z, w, h, depth) => block(a, m.CASE, 0, y, z, w, h, depth)
    slab(2.32, -b / 2, d * 2, 4.626, b)
    slab(0.462, 0.283, d * 2, 0.762, 0.292)
    slab(3.35, 0.286, d * 2, 1.631, 0.286)
    box(a, 0, 0.073, 0.021, d * 2 - 0.059, 0.136, 0.765, 0x857058)
    for (const j of [-1, 1]) {
      block(a, m.CASE, j * (d - 0.053), 2.144, 0.227, 0.106, 4.206, 0.429)
      box(a, 0, 1.55 + j * 0.681, 0.232, 2 * d - 0.179, 0.103, 0.388, iron)
      const lamp = group(a, j * (d - 0.232), 4.662, 0)
      box(lamp, 0, 0, 0, 0.165, 0.144, 0.163, iron)
      const tube = new T.CylinderGeometry(0.049, 0.054, 0.221, 22)
      tube.rotateX(half)
      add(lamp, tube, mat({ color: iron }), 0, 0.062, 0.105)
      add(lamp, new T.CircleGeometry(0.035, 16), mat({ color: 0xfffaee }), 0, 0.062, 0.216)
    }
    box(a, 0, 1.498, 0.021, 2 * d - 0.23, 1.724, 0.023, k === 1 ? 0xb89977 : 0xcabd9f)
    box(a, 0, 2.565, 0.26, 2 * d - 0.17, 0.019, 0.173, 0xffe0a9)
    for (let j = -1; j <= 1; j++) {
      pane(a, m.GLAZING, j * 1.34, 1.547, 0.419, 1.337, 1.293)
      box(a, j * 1.34, 2.493, 0.228, 1.189, 0.053, 0.219, iron)
      box(a, j * 1.34, 2.46, 0.228, 1.122, 0.014, 0.129, 0xfff0c0)
    }
    // Cabinet lighting varies continuously across the homogeneous lining.
    const wash = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q;
    void main(){
      float beam=.59+.33*cos(18.85*(q.x-.5));
      float light=smoothstep(.53,1.,q.y);
      float dim=.52*pow(1.-q.y,4.)+.215*pow(abs(q.x-.5)*2.,5.);
      gl_FragColor=vec4(mix(vec3(.21,.104,.055),vec3(1.,.83,.532),light),.38*beam*light+.55*dim);
      #include <colorspace_fragment>
    }`,
    })
    add(a, plane(2 * d - 0.231, 1.634), wash, 0, 1.553, 0.051)
    if (k === 1) {
      // Only the oblique side view is identified. The painted fragments
      // open the whole case, without individual positions inferred from order.
      const image = tex('/rooms/fields333.jpg', 2000)
      projection(a, image, [0.609, 0.677, 0.58, 0.548, 0.701, 0.72], 0, 1.548, 0.04, 2 * d - 0.26, 1.261)
      for (let i = -2; i <= 2; i++) label(a, i * 0.76, 0.952, 0.291, 0.364)
    } else {
      projection(
        a,
        tex('/rooms/fields333.jpg', 2000),
        [0.415, 0.435, 0.56, 0.584, 0.717, 0.7],
        0,
        1.548,
        0.04,
        2 * d - 0.26,
        1.261,
      )
    }
  }
  const a = group(g, 0, 0, -2.115)
  box(a, 0, 0.069, 0, 0.864, 0.124, 0.713, 0x27201b)
  box(a, 0, 0.544, 0, 0.932, 0.963, 0.775, 0x3f2b1f)
  box(a, 0, 1.022, 0, 0.824, 0.016, 0.728, 0xb5784c)
  box(a, 0, 2.171, 0, 0.807, 0.094, 0.729, iron)
  box(a, 0, 2.117, 0, 0.721, 0.014, 0.685, bone)
  for (const k of [-1, 1]) {
    pane(a, m.GLAZING, 0, 1.565, k * 0.361, 0.802, 1.115, k === 1 ? 0 : pi)
    pane(a, m.GLAZING, k * 0.402, 1.565, 0, 0.722, 1.115, k * half)
  }
  const shade = mat({ transparent: true, opacity: 0.43, color: 0x281b10, depthWrite: false })
  const shadow = add(a, new T.CircleGeometry(1, 36), shade, 0, 1.032, 0)
  shadow.scale.set(0.351, 0.305, 1)
  shadow.rotation.x = -half
  label(a, 0, 1.062, 0.295, 0.222)
}
function chapel(g, m, tex) {
  const a = group(g, entry, 0, axis, half),
    back = rear - entry
  const stone = (x, y, z, w, h, d) => block(a, m.CHAPEL, x, y, z, w, h, d)
  const view = (i) => tex('/views/cl010077681-' + i + '.jpg', i === 45 ? 1800 : 1280)
  stone(0, 2.16, back - 0.315, 4.83, 4.32, 0.63)
  stone(0, 3.555, -0.484, 1, 1.53, 0.968)
  stone(0, 4.152, back / 2, 4.83, 0.336, -back)
  // Outer stone courses and the return leading down to the glazed walls.
  for (const k of [-1, 1]) {
    stone(k * 1.4575, 2.16, -0.484, 1.915, 4.32, 0.968)
    stone(k * 2.199, 2.16, back / 2, 0.432, 4.32, -back)
    stone(0.571 * k, 1.394, 0.026, 0.139, 2.79, 0.056)
    stone(0.511 * k, 1.39, -0.464, 0.016, 2.776, 0.895)
    projection(
      a,
      view(k === 1 ? 42 : 39),
      k === 1 ? [0.224, 0.326, 0.186, 0.113, 0.846, 0.86] : [0.691, 0.813, 0.023, 0.046, 0.84, 0.911],
      k * 0.497,
      1.465,
      -0.488,
      0.929,
      2.544,
      -k * half,
      0xfff4e0,
    )
    box(a, k * 0.493, 1.382, -0.107, 0.009, 2.748, 0.016, 0xfff6d4)
    // The doorway is unobstructed. Use the view looking along each
    // stone return, preserving the narrow slit on the right wall.
    const side = k === -1 ? 39 : 42
    projection(
      a,
      view(side),
      k === -1 ? [0.36, 0.583, 0, 0, 0.696, 0.696] : [0.458, 0.682, 0.097, 0.054, 0.707, 0.737],
      k * 1.981,
      2.017,
      back / 2 - 0.476,
      2.21,
      3.68,
      -k * half,
    )
    // Photograph taken from the opposite end of the chapel.
    projection(
      a,
      view(k === 1 ? 39 : 42),
      k === 1 ? [0.841, 0.992, 0.051, 0.015, 0.84, 0.915] : [0.005, 0.16, 0.081, 0.083, 0.753, 0.696],
      k * 1.241,
      1.961,
      -0.971,
      1.475,
      3.504,
      pi,
    )
    pane(a, m.GLAZING, k * 1.851, 1.277, back / 2 - 0.543, 1.987, 1.906, k * half)
    pane(a, m.GLAZING, k * 1.166, 1.276, -1.072, 1.37, 1.907, pi)
    pane(a, m.GLAZING, k * 0.476, 1.277, -0.727, 0.681, 1.909, k * half)
    box(a, k * 1.851, 0.296, back / 2 - 0.543, 0.061, 0.109, 2.044, iron)
    box(a, k * 1.174, 0.296, -1.068, 1.387, 0.109, 0.064, iron)
    box(a, k * 0.474, 0.296, -0.724, 0.049, 0.109, 0.694, iron)
    for (const j of [-1, 1]) {
      box(a, k * 1.904, 2.079, -2.092 + j * 0.876, 0.163, 0.021, 0.033, 0x504e4b)
      box(a, k * 1.181 + j * 0.531, 2.08, -1.031, 0.031, 0.028, 0.123, 0x4a4b46)
    }
  }
  // Paired false doors. The mouldings and stepped lintels project at
  // different depths, with the same registration across all of the faces.
  const map = view(45)
  function faced(x, y, w, h, d) {
    stone(x, y, back + d / 2, w, h, d)
    const s = (x + 1.983) / 3.966,
      t = (y - 0.143) / 3.55
    projection(
      a,
      map,
      [s - w / 7.932, s + w / 7.932, 1 - t - h / 7.1, 1 - t - h / 7.1, 1 - t + h / 7.1, 1 - t + h / 7.1],
      x,
      y,
      back + d + 0.001,
      w,
      h,
    )
  }
  faced(0, 1.918, 3.966, 3.55, 0.011)
  faced(0, 1.918, 0.128, 3.55, 0.215)
  for (const k of [-1, 1]) {
    const mid = k * 0.821
    for (const side of [-1, 1]) {
      for (const [dx, w, h, d] of [
        [0.208, 0.084, 2.756, 0.041],
        [0.309, 0.104, 2.961, 0.077],
        [0.445, 0.137, 3.077, 0.122],
        [0.589, 0.133, 3.248, 0.151],
        [0.737, 0.128, 3.548, 0.196],
      ]) {
        faced(mid + side * dx, 0.143 + h / 2, w, h, d)
      }
    }
    for (const [h, w, d] of [
      [2.982, 0.491, 0.042],
      [3.181, 0.733, 0.085],
      [3.377, 1.036, 0.134],
      [3.573, 1.318, 0.167],
    ])
      faced(mid, h, w, 0.191, d)
    pane(a, m.GLAZING, k * 0.941, 1.282, back + 0.284, 1.879, 1.901)
  }
  box(a, 0, 0.296, back + 0.284, 3.752, 0.119, 0.061, iron)
  box(a, 0, 3.913, -2.063, 0.139, 0.116, 1.968, iron)
  for (const k of [-1, 1]) box(a, k * 0.041, 3.845, -2.063, 0.033, 0.033, 1.92, 0xfffbe3)
  // Weathered traces on the outer lintel, cropped directly from the entrance.
  const facade = tex('/rooms/mastaba.jpg', 1460)
  projection(
    a,
    facade,
    [0.582, 0.884, 0.305, 0.214, 0.346, 0.269],
    0,
    2.947,
    0.007,
    3.017,
    0.302,
    0,
    0xffffff,
    true,
  )
  stone(0, 2.831, 0.042, 1.315, 0.082, 0.098)
  for (const k of [-1, 1]) {
    projection(
      a,
      facade,
      k < 0 ? [0.581, 0.662, 0.362, 0.332, 0.671, 0.666] : [0.779, 0.895, 0.294, 0.28, 0.583, 0.561],
      k * 0.902,
      2.049,
      0.002,
      0.649,
      1.337,
      0,
      0xfff9ee,
      true,
    )
  }
  stone(-2.823, 2.197, -0.54, 0.831, 4.388, 1.209)
}
export function fieldRoom(scene, cuts, tex) {
  const [x, z] = fieldOrigin
  for (const [s, t, b, d] of fieldCuts) cuts.push([x + s, z + t, b, d])
  if (!tex) return
  const g = group(scene, x, 0, z)
  const m = Object.fromEntries(
    ['PAVING', 'CASE', 'ASHLAR', 'VAULT', 'CHAPEL', 'GLAZING'].map((k) => [k, fieldFinish(tex, k)]),
  )
  fabric(g, m)
  papers(g, m)
  islands(g, m, tex)
  chapel(g, m, tex)
  batch(scene, Object.values(m))
}
export function fieldTargets(scene) {
  const [x, z] = fieldOrigin
  return [
    [1, 1.31, 1.55, island[1], 0.21, 1.41, island[3] * 2 - 0.178],
    [2, 0, 0.51, -2.115, 0.94, 1.022, 0.775],
    [3, paperWall - 0.092, 1.523, 3.825, 0.047, 1.435, 1.272],
    [4, paperWall - 0.092, 1.523, 1.735, 0.047, 1.435, 2.769],
  ].map(([num, s, y, t, w, h, d]) => {
    const mesh = add(
      scene,
      new T.BoxGeometry(w, h, d),
      mat({ visible: false, transparent: true }),
      x + s,
      y,
      z + t,
    )
    mesh.userData.cabinet = fieldCases[num - 1]
    mesh.userData.overview = true
    return mesh
  })
}
