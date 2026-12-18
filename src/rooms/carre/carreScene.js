import * as T from 'three'
import { add, box, frame, group, label, mat, plane, shade } from '../../core/scene.js'
import { byId } from '../../catalog/gallery.js'
import { couches, hangings, salon } from './carre.js'

const pi = Math.PI
const brass = 0xae8650,
  stone = 0xd5be9f,
  ivory = 0xf2e6ce,
  wood = 0x573520
const halfX = 9.58,
  halfZ = 7.106

// Model the changing slope of the cove and keep the photographed ornaments
// continuous across the four corner mitres. The final inner loop is open.
function skylight(g, texture) {
  const p = [],
    uv = [],
    ix = []
  const row = (x, z, h, u, v) => {
    const k = p.length / 3
    for (const [a, b] of [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ]) {
      p.push(a * x, h, b * z)
      uv.push(0.5 + b * u, 0.49 + a * v)
    }
    if (k)
      for (let i = 0; i < 4; i++) {
        const f = k + i,
          t = k + ((i + 1) % 4)
        ix.push(f, t, t - 4, f, t - 4, f - 4)
      }
  }
  row(9.72, 7.32, 7.369, 0.499, 0.488)
  row(9.554, 7.003, 7.67, 0.485, 0.468)
  row(9.21, 6.76, 8.069, 0.463, 0.451)
  row(8.376, 6.26, 8.658, 0.416, 0.411)
  row(7.366, 5.42, 9.127, 0.363, 0.365)
  row(6.266, 4.11, 9.427, 0.282, 0.314)
  row(5.168, 2.041, 9.583, 0.131, 0.257)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(ix)
  add(g, geo, mat({ map: texture('/rooms/carre-sky.jpg'), side: T.DoubleSide }))
  const sky = new T.PlaneGeometry(10.48, 4.16, 24, 12)
  const tint = []
  for (let j = 0; j < sky.attributes.position.count; j++) {
    const x = sky.attributes.uv.getX(j),
      y = sky.attributes.uv.getY(j)
    const l = 0.702 + 0.32 * Math.sin(pi * x) * Math.sin(pi * y)
    tint.push(0.918 * l, 0.997 * l, 1.098 * l)
  }
  sky.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  add(g, sky, mat({ vertexColors: true }), 0, 9.605, 0).rotation.x = pi / 2
  for (let i = -6; i <= 6; i++) box(g, (5.14 * i) / 6, 9.556, 0, 0.035, 0.071, 4.12, 0x655d51)
  for (let i = -3; i <= 3; i++) box(g, 0, 9.55, (2.031 * i) / 3, 10.311, 0.07, 0.028, 0x655d51)
  for (const side of [-1, 1]) {
    for (const [h, d, w, col] of [
      [7.33, 0.28, 0.09, 0xc9a363],
      [7.27, 0.19, 0.071, brass],
      [7.21, 0.15, 0.062, 0x815f3a],
      [6.52, 0.125, 0.085, brass],
      [6.445, 0.184, 0.064, 0xf2d193],
      [6.35, 0.129, 0.13, 0x997041],
      [6.24, 0.098, 0.043, 0x816246],
    ]) {
      box(g, 0, h, 7.122 * side, 19.401, w, d, col)
      box(g, 9.617 * side, h, 0, d, w, 14.474, col)
    }
    // Continuous suspended light line just inside the hanging walls.
    for (const [x, z, len, a] of [
      [0, 5.392 * side, 15.445, 0],
      [7.66 * side, 0, 10.79, pi / 2],
    ]) {
      const q = group(g, x, 5.431, z, a)
      box(q, 0, 0.057, 0, len, 0.123, 0.142, 0xe2cba3)
      box(q, 0, -0.006, 0, len, 0.021, 0.12, 0xfff9e6)
      for (const t of [-0.44, 0, 0.44]) box(q, t * len, 1.9, 0, 0.009, 3.72, 0.009, 0x8d7e66)
    }
  }
}
function rail(p, x, z, length, angle = 0) {
  const g = group(p, x, 0, z, angle)
  box(g, 0, 0.415, 0, length, 0.012, 0.012, 0x8c7247)
  const n = Math.ceil(length / 2.063)
  for (let i = 0; i <= n; i++) {
    const u = length * (i / n - 0.5)
    box(g, u, 0.212, 0, 0.018, 0.424, 0.018, brass)
    box(g, u, 0.015, 0, 0.217, 0.025, 0.141, stone)
  }
}
function lining(p, texture, w, h, lit = true) {
  const geo = new T.PlaneGeometry(w, h, Math.max(8, Math.round(w * 4)), 12)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv,
    tint = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i) + h / 2
    const edge = Math.min(w / 2 - Math.abs(x), y, h - y)
    const pool = 0.29 * Math.exp(-0.164 * (y - 2.91) ** 2) * (0.8 + 0.19 * Math.cos(2.72 * x))
    const light =
      (lit ? 1.129 + pool : 0.725 - 0.076 * Math.sin(y)) * (0.78 + 0.22 * (1 - Math.exp(-4.34 * edge)))
    tint.push(1.235 * light, 1.053 * light, 0.827 * light)
    uv.setXY(i, x / 3.2, y / 3.2)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  add(p, geo, mat({ map: texture('/textures/plaster.jpg'), vertexColors: true }), 0, h / 2, 0)
  if (!lit) return
  box(p, 0, 0.072, 0.009, w, 0.144, 0.067, wood)
  box(p, 0, 0.614, 0.007, w, 0.008, 0.015, 0xb3a28d)
  const n = Math.round(w / 0.876)
  for (let i = 1; i < n; i++)
    box(p, w * (i / n - 0.5), h / 2 + 0.067, 0.004, 0.006, h - 0.134, 0.007, 0xccbba3)
}
// The long walls are lined separately on each side of the two real thresholds.
function walls(g, texture) {
  const frieze = texture('/rooms/carre-room.jpg')
  for (const [x, z, rot, r, open] of [
    [0, -halfZ, 0, halfX, [4.91, 7.815]],
    [halfX, 0, -pi / 2, halfZ],
    [0, halfZ, pi, halfX],
    [-halfX, 0, pi / 2, halfZ, [-3.105, -0.94]],
  ]) {
    const w = group(g, x, 0, z, rot)
    for (const [a, b] of open
      ? [
          [-r, open[0]],
          [open[1], r],
        ]
      : [[-r, r]]) {
      const q = group(w, (a + b) / 2, 0, 0)
      lining(q, texture, b - a, 5.286)
    }
    if (open) {
      const [a, b] = open
      for (const i of [a, b]) {
        box(w, i, 2.65, -0.2, 0.116, 5.3, 0.57, stone)
        box(w, i, 2.65, 0.1, 0.047, 5.3, 0.038, brass)
      }
      box(w, (a + b) / 2, 5.185, -0.16, b - a, 0.197, 0.664, stone)
      box(w, (a + b) / 2, 5.403, -0.019, 0.246, 0.119, 0.058, 0x42634c)
      box(w, (a + b) / 2, 5.403, 0.014, 0.14, 0.041, 0.016, ivory)
    }
    lining(group(w, 0, 5.275, -0.112), texture, r * 2 + 0.33, 2.145, false)
    const band = plane(2 * r + 0.246, 0.81)
    for (let i = 0; i < 4; i++)
      band.attributes.uv.setXY(i, i % 2 === 0 ? 0.204 : 0.448, i < 2 ? 0.877 : 0.798)
    add(w, band, mat({ map: frieze }), 0, 6.876, -0.091)
  }
  // Timber double door on the eastern wall (photographed closed).
  const door = group(g, 9.539, 0, 3.57, -pi / 2)
  box(door, 0, 2.575, 0.023, 2.341, 5.15, 0.069, stone)
  for (const s of [-1, 1]) {
    box(door, s * 1.134, 2.59, 0.115, 0.1, 5.18, 0.235, 0xcaae8b)
    box(door, s * 0.524, 2.406, 0.079, 1.035, 4.81, 0.042, wood)
    for (let j = 0; j < 5; j++) {
      box(door, s * 0.524, 0.518 + j * 0.943, 0.113, 0.894, 0.804, 0.038, 0x926139)
      box(door, s * 0.524, 0.518 + j * 0.943, 0.149, 0.81, 0.718, 0.044, 0x724426)
    }
    box(door, s * 0.102, 1.121, 0.208, 0.04, 0.138, 0.074, brass)
  }
  box(door, 0, 5.16, 0.123, 2.416, 0.113, 0.19, stone)
  const island = group(g, 0, 0, -3.214)
  box(island, 0, 2.64, 0, 0.646, 5.28, 7.771, 0xb8aba0)
  for (const s of [-1, 1]) {
    lining(group(island, s * 0.33, 0, 0, (s * pi) / 2), texture, 7.766, 5.281)
    box(island, s * 0.31, 2.665, 3.873, 0.06, 5.271, 0.103, 0x8d8276)
    rail(g, s * 0.856, -3.428, 6.966, pi / 2)
  }
  rail(g, -8.887, -3.132, 8.054, pi / 2)
  rail(g, -8.887, 5.23, 3.934, pi / 2)
  rail(g, -4.975, -6.397, 7.982)
  rail(g, 2.779, -6.397, 3.61)
  rail(g, 8.864, 0, 13.254, pi / 2)
}
// Low, rippled two-sided seats visible in the museum's 2015 photograph.
// A closed section is swept through four padded lobes along the bench.
function bench(g, x, z) {
  const p = group(g, x, 0, z)
  const curve = new T.CatmullRomCurve3(
    [
      [-0.811, 0.033],
      [-0.803, 0.141],
      [-0.643, 0.415],
      [-0.432, 0.48],
      [-0.291, 0.471],
      [-0.13, 0.767],
      [0, 0.85],
      [0.13, 0.767],
      [0.291, 0.471],
      [0.432, 0.48],
      [0.643, 0.415],
      [0.803, 0.141],
      [0.811, 0.033],
      [0.715, 0.031],
      [0.523, 0.309],
      [0.324, 0.268],
      [0, 0.513],
      [-0.324, 0.268],
      [-0.523, 0.309],
      [-0.715, 0.031],
    ].map(([a, b]) => new T.Vector3(0, b, a)),
    true,
  )
  const v = [],
    sh = [],
    ix = [],
    n = 86,
    m = 78
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      axis = 2.686 * (t - 0.5),
      lobe = Math.sin(4 * t * pi) ** 2
    for (let j = 0; j <= m; j++) {
      const b = curve.getPoint(j / m),
        a = curve.getTangent(j / m)
      const y = b.y * (0.932 + 0.068 * lobe)
      const k = v.length / 3
      v.push(axis, y, b.z)
      const light = (0.246 + 0.874 * Math.max(0, a.z) + 0.096 * Math.abs(a.y)) * (0.625 + 0.38 * lobe)
      sh.push(0.077 * light, 0.089 * light, 0.216 * light)
      if (i && j) ix.push(k, k - 1, k - 1 - m - 1, k - 1 - m - 1, k - m - 1, k)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(sh, 3))
  geo.setIndex(ix)
  add(p, geo, mat({ vertexColors: true, side: T.DoubleSide }))
  for (const s of [-1, 1]) {
    const shape = new T.Shape(curve.getPoints(m).map((q) => new T.Vector2(-q.z, 0.932 * q.y)))
    add(p, new T.ShapeGeometry(shape), mat({ color: 0x3c4167, side: T.DoubleSide }), s * 1.343, 0, 0, pi / 2)
  }
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 st;void main(){float d=length(max(vec2(0.),abs(st)-vec2(.584,.415)));gl_FragColor=vec4(.082,.045,.031,.44*(1.-smoothstep(.0,.426,d)));}',
  })
  add(p, plane(3.734, 2.244), shadow, 0, 0.011, 0).rotation.x = -pi / 2
}
// Normalised contours follow the front views. Only the painted outlines are
// selectable. In particular a click beside a crucifix does not hit a rectangle.
const outlines = {
  485: [
    [0.401, 0.032],
    [0.599, 0.032],
    [0.599, 0.142],
    [0.559, 0.142],
    [0.559, 0.27],
    [0.841, 0.27],
    [0.841, 0.247],
    [0.967, 0.247],
    [0.967, 0.398],
    [0.841, 0.398],
    [0.841, 0.376],
    [0.637, 0.376],
    [0.637, 0.704],
    [0.574, 0.704],
    [0.574, 0.772],
    [0.603, 0.772],
    [0.603, 0.878],
    [0.574, 0.878],
    [0.574, 0.968],
    [0.426, 0.968],
    [0.426, 0.878],
    [0.397, 0.878],
    [0.397, 0.772],
    [0.426, 0.772],
    [0.426, 0.704],
    [0.363, 0.704],
    [0.363, 0.376],
    [0.159, 0.376],
    [0.159, 0.398],
    [0.033, 0.398],
    [0.033, 0.247],
    [0.159, 0.247],
    [0.159, 0.27],
    [0.441, 0.27],
    [0.441, 0.142],
    [0.401, 0.142],
  ],
  494: [
    [0.037, 0.236],
    [0.5, 0.018],
    [0.963, 0.236],
    [0.963, 0.984],
    [0.037, 0.984],
  ],
  495: [
    [0.019, 0.243],
    [0.5, 0.017],
    [0.981, 0.243],
    [0.981, 0.984],
    [0.019, 0.984],
  ],
  484: [
    [0.014, 0.217],
    [0.059, 0.163],
    [0.218, 0.079],
    [0.5, 0.01],
    [0.782, 0.079],
    [0.941, 0.163],
    [0.986, 0.217],
    [0.986, 0.986],
    [0.014, 0.986],
  ],
  477: [
    [0.012, 0.224],
    [0.105, 0.115],
    [0.241, 0.057],
    [0.762, 0.057],
    [0.902, 0.119],
    [0.988, 0.224],
    [0.988, 0.993],
    [0.012, 0.993],
  ],
  473: [
    [0.046, 0.23],
    [0, 0.211],
    [0.5, 0.008],
    [1, 0.211],
    [0.954, 0.23],
    [0.897, 0.23],
    [0.897, 0.924],
    [0.933, 0.926],
    [0.933, 0.992],
    [0.067, 0.992],
    [0.067, 0.926],
    [0.103, 0.924],
    [0.103, 0.23],
  ],
}
function panel(g, w, texture, gold) {
  const path = outlines[w.id]
  const tex = texture('/art/' + w.id + 's.jpg')
  if (!path) {
    shade(g, w.fw, w.fh)
    frame(g, w, gold)
    return add(g, plane(w.width, w.height), mat({ map: tex }), 0, 0, 0.156)
  }
  const left = Math.min(...path.map((t) => t[0])),
    top = Math.min(...path.map((t) => t[1]))
  const sw = 1 - 2 * left,
    sh = Math.max(...path.map((t) => t[1])) - top
  const sx = w.fw / sw,
    sy = w.fh / sh
  const shape = new T.Shape(path.map(([u, v]) => new T.Vector2((u - 0.5) * sx, (top + sh / 2 - v) * sy)))
  const geo = new T.ShapeGeometry(shape)
  const { uv, position } = geo.attributes
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, 0.5 + position.getX(i) / sx, 1 - top - sh / 2 + position.getY(i) / sy)
  const edge = new T.ExtrudeGeometry(shape, {
    depth: 0.106,
    bevelThickness: 0.009,
    bevelSize: 0.011,
    bevelSegments: 2,
  })
  add(g, edge, mat({ color: 0x785032 }), 0, 0, 0.031)
  if (w.id === 473) {
    add(g, geo, mat({ map: texture('/views/' + w.ark + '-1.jpg') }), 0, 0, 0.157)
    return add(g, plane(w.width, w.height), mat({ map: tex }), 0, -0.115, 0.16)
  }
  return add(g, geo, mat({ map: tex }), 0, 0, 0.159)
}
export function buildCarre(scene, texture, gold) {
  const [x, z, a] = salon
  const g = group(scene, x, 0, z, a)
  skylight(g, texture)
  walls(g, texture)
  for (const [u, v] of couches) bench(g, u, v)
  const pictures = new Map()
  for (const key of Object.keys(hangings)) {
    const w = byId(+key),
      p = group(scene, w.x, w.y, w.z, w.angle)
    const face = panel(p, w, texture, gold)
    face.userData.art = w.id
    pictures.set(w.id, face)
    if (typeof document !== 'undefined') label(p, w)
    for (const s of [-1, 1]) {
      const h = 5.252 - w.y - w.fh / 2
      if (h > 0 && ![470, 474, 482, 486, 488, 490].includes(w.id))
        box(p, s * w.fw * 0.34, (w.fh + h) / 2, 0.017, 0.006, h, 0.006, 0x9a8976)
    }
  }
  return pictures
}
