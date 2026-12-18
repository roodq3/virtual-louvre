import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, curve, bead, rosette } from '../rocaille/rocaille.js'
import { mapped, printed } from '../dange/dangeScene.js'
import { allegories, finishes601 } from './histoireScene.js'
import { weft } from '../bavaria/bavariaObjects.js'
import { floor601 } from './histoire.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
// Use the diffuse colour of each individual photographed stone. Spread a
// front strip around the shaft without baking the studio highlight twice.
function porphyry(photo, from, to, light) {
  return new T.ShaderMaterial({
    uniforms: {
      source: { value: photo.map },
      region: { value: new T.Vector4(...from, ...to) },
      bright: { value: light },
    },
    vertexShader: `varying vec3 N,V; varying vec2 U;
  void main(){
   U=uv; vec4 p=modelMatrix*vec4(position,1.);
   N=mat3(modelMatrix)*normal; V=cameraPosition-p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform sampler2D source;uniform vec4 region;uniform float bright;
  varying vec3 N,V; varying vec2 U;
  void main(){
    vec3 v=normalize(V),n=normalize(N);
    vec3 r=reflect(-v,n);
    vec3 c=texture2D(source,mix(region.xy,region.zw,vec2(abs(2.*U.x-1.),U.y))).rgb;
    float day=pow(max(0.,-r.x),18.)*.19+pow(max(0.,r.y),27.)*.09;
    float key=.31+.4*max(0.,n.y)+.32*max(0.,dot(n,normalize(vec3(-.76,.3,.62))));
    float edge=.082*pow(1.-min(1.,abs(dot(n,v))),3.);
    vec3 speck=mix(vec3(.22,.106,.103),c,.56);
    gl_FragColor=vec4(speck*bright*key+vec3(.87,.89,1.)*(day+edge),1.);
    #include <colorspace_fragment>
  }`,
  })
}
function foot(g, m, w, high) {
  const h = w.y - w.fh / 2 - floor601
  const a = high ? (w.id === 2200 ? 0.646 : 0.56) : 0.52
  const base = group(g, 0, -h, 0)
  const marble = high ? m.marble : m.slate
  block(base, marble, 0, h / 2, 0, a - 0.09, h - 0.04, a - 0.09)
  for (const [y, k, d, f] of [
    [0.045, a, 0.09, m.white],
    [0.106, a - 0.027, 0.038, marble],
    [h - 0.023, a - 0.065, 0.046, marble],
  ])
    block(base, f, 0, y, 0, k, d, k)
  if (high)
    for (const angle of [0, q, pi, -q]) {
      const side = group(base, 0, 0, 0, angle)
      mapped(
        side,
        m.veins,
        0,
        (h + 0.105) / 2,
        (a - 0.09) / 2 + 0.001,
        a - 0.091,
        h - 0.15,
        [269, 492, 305, 491, 306, 603, 269, 612],
        960,
        720,
      )
    }
  panel(base, m.shadow, 0, 0.003, 0, a * 2.04, a * 1.92).rotation.x = -q
}
function column(g, m, p, w) {
  const r = w.diameter / 2,
    h = w.height,
    plinth = w.fh - h
  const a = r * 2 + 0.201
  block(g, m.white, 0, plinth * 0.248, 0, a, 0.496 * plinth, a)
  turn(
    g,
    m.marble,
    [
      [r + 0.082, plinth * 0.496],
      [r + 0.083, plinth * 0.62],
      [r + 0.075, plinth * 0.664],
      [r + 0.051, plinth * 0.71],
      [r + 0.038, plinth * 0.8],
      [r + 0.032, plinth * 0.99],
      [0, plinth],
    ],
    0,
    0,
    0,
    42,
  )
  const [u, v, b, t] = {
    2197: [0.371, 0.122, 0.568, 0.923],
    2198: [0.401, 0.158, 0.523, 0.935],
    2204: [0.337, 0.135, 0.482, 0.937],
    2205: [0.361, 0.139, 0.526, 0.885],
  }[w.id]
  const stone = porphyry(p, [u, v], [b, t], w.id === 2197 ? 1.84 : 2.21)
  turn(
    g,
    stone,
    [
      [0, 0],
      [r + 0.013, 0],
      [r + 0.014, 0.038],
      [r + 0.006, 0.054],
      [r, 0.062],
      [r, 0.32 * h],
      [r * 0.934, h - 0.051],
      [r * 0.982, h - 0.046],
      [r * 1.006, h - 0.012],
      [r * 0.96, h],
      [0, h],
    ],
    0,
    plinth,
    0,
    56,
  )
  panel(g, m.shadow, 0, 0.002, 0, a * 2, a * 2).rotation.x = -q
}
// Carve the helical flutes into the silhouette, including the rise toward the
// lid, and wind the two handles separately. The relief changes with view angle.
function vase(g, m, p, w) {
  const tall = w.id >= 2206,
    wide = w.id === 2200
  const R = wide ? 0.28 : tall ? 0.172 : 0.151,
    H = w.height
  const a = tall
    ? [0.373, 0.386, 0.566, 0.512]
    : wide
      ? [0.378, 0.313, 0.612, 0.484]
      : w.id === 2199
        ? [0.19, 0.414, 0.321, 0.548]
        : [0.66, 0.297, 0.805, 0.404]
  const stone = porphyry(p, a.slice(0, 2), a.slice(2), 1.64)
  const profile = [
    [0, 0],
    [0.416, 0.002],
    [0.426, 0.025],
    [0.397, 0.05],
    [0.294, 0.058],
    [0.297, 0.072],
    [0.204, 0.099],
    [0.181, 0.148],
    [0.208, 0.175],
    [0.253, 0.189],
    [0.26, 0.201],
    [tall ? 0.28 : 0.432, 0.218],
    [wide ? 0.725 : tall ? 0.6 : 0.611, 0.287],
    [wide ? 0.898 : tall ? 0.797 : 0.661, 0.374],
    [wide ? 0.992 : tall ? 0.933 : 0.797, 0.481],
    [1, 0.578],
    [0.968, 0.625],
    [0.792, 0.653],
    [0.682, 0.69],
    [0.646, 0.742],
    [0.706, 0.755],
    [0.715, 0.785],
    [0.662, 0.811],
    [0.547, 0.829],
    [0.561, 0.854],
    [0.355, 0.913],
    [0.167, 0.93],
    [0.14, 0.943],
    [0.152, 0.96],
    [0.089, 0.978],
    [0, 1],
  ]
  const points = []
  for (let i = 1; i < profile.length; i++) {
    const [r0, t0] = profile[i - 1],
      [r1, t1] = profile[i],
      n = Math.max(1, Math.ceil((t1 - t0) * 94))
    for (let j = 0; j < n; j++) points.push([(r0 + ((r1 - r0) * j) / n) * R, (t0 + ((t1 - t0) * j) / n) * H])
  }
  points.push([0, H])
  const body = turn(g, stone, points, 0, 0, 0, 144)
  const { position: xyz, uv } = body.geometry.attributes
  for (let i = 0; i < xyz.count; i++) {
    const y = xyz.getY(i) / H,
      a = uv.getX(i) * pi * 2
    const mask =
      y < 0.75
        ? Math.min(1, Math.max(0, Math.min(y - 0.18, 0.753 - y) * 19))
        : Math.min(1, Math.max(0, Math.min(y - 0.82, 0.93 - y) * 44))
    const k =
      1 -
      mask *
        0.091 *
        Math.pow(0.5 + 0.5 * Math.cos((wide ? 22 : 18) * (a + (w.id === 2199 ? -1 : 1) * y * 1.8)), 2)
    xyz.setXYZ(i, k * xyz.getX(i), xyz.getY(i), k * xyz.getZ(i))
    uv.setY(i, y)
  }
  body.geometry.computeVertexNormals()
  for (const s of sign) {
    const centre = w.width / 2 - 0.051,
      y = H * (tall ? 0.696 : 0.576)
    const r = tall ? 0.029 : 0.035
    const handle = [
      [s * R * 0.79, H * 0.424, 0],
      [s * (centre - 0.012), y - 0.042, 0],
    ]
    for (let j = 0; j <= 21; j++) {
      const angle = -pi * 0.31 + j * 0.267
      const size = (0.051 - r * 0.48) * (1 - (0.64 * j) / 21)
      handle.push([s * (centre + size * Math.cos(angle)), y + size * Math.sin(angle), 0.003 * j])
    }
    curve(g, stone, handle, r * 0.735, 36)
    bead(g, stone, s * centre, y, 0.031, 0.033, 0.034, 0.028)
  }
}
function jewel(g, m, p, w) {
  const a = w.width,
    b = w.height,
    d = w.depth
  const face = (side, x, y, z, l, h, points) => mapped(side, p, x, y, z, l, h, points, 248, 182)
  for (const s of sign) {
    for (const t of sign)
      bead(g, m.gilt, (a / 2 - 0.031) * s, 0.019, (d / 2 - 0.029) * t, 0.017, 0.019, 0.017)
    const side = group(g, 0, 0, 0, s === 1 ? 0 : pi)
    face(side, 0, 0.138, d / 2, a, 0.223, [31, 54, 155, 81, 155, 150, 36, 116])
    const narrow = group(g, 0, 0, 0, s * q)
    face(narrow, 0, 0.138, a / 2, d, 0.223, [157, 81, 217, 51, 214, 113, 158, 149])
    for (const y of [0.033, 0.204, 0.245]) {
      block(side, m.gilt, 0, y, d / 2, 0.477, 0.005, 0.005)
      block(narrow, m.gilt, 0, y, a / 2, d, 0.005, 0.005)
    }
  }
  block(g, m.book, 0, 0.137, 0, a - 0.003, 0.222, d - 0.003)
  face(g, 0, b, 0, a, d, [92, 31, 215, 48, 155, 78, 32, 51]).rotation.x = -q
}
function cabinet(g, m, p, w) {
  const a = w.width,
    d = w.depth,
    b = w.height
  const face = (r, x, y, z, l, h, pts) => mapped(r, p, x, y, z, l, h, pts, 248, 395)
  block(g, m.hide, 0, 0.768, 0, a - 0.082, 0.784, d - 0.066)
  block(g, m.book, 0, 0.319, 0, a, 0.114, d)
  face(g, 0, 0.767, (d - 0.066) / 2 + 0.003, a - 0.08, 0.779, [38, 89, 225, 83, 225, 228, 38, 255])
  face(g, 0, 0.318, d / 2 + 0.002, a - 0.013, 0.11, [36, 266, 230, 237, 229, 259, 37, 291])
  for (const s of sign) {
    const side = group(g, 0, 0, 0, s * q)
    face(side, 0, 0.768, (a - 0.082) / 2 + 0.002, d - 0.064, 0.778, [12, 82, 35, 91, 35, 247, 11, 219])
    for (const t of sign) {
      const x = s * (a / 2 - 0.086),
        z = t * (d / 2 - 0.067)
      turn(
        g,
        m.hide,
        [
          [0.039, 0],
          [0.039, 0.04],
          [0.032, 0.05],
          [0.051, 0.213],
          [0.061, 0.219],
          [0.062, 0.26],
        ],
        x,
        0,
        z,
        8,
      )
      for (const [h, r] of [
        [0.04, 0.05],
        [0.203, 0.057],
        [0.236, 0.073],
      ])
        turn(
          g,
          m.gilt,
          [
            [r, h],
            [r, h + 0.012],
          ],
          x,
          0,
          z,
          12,
        )
      for (const h of [0.303, 0.368]) block(g, m.gilt, 0, h, (t * d) / 2, a, 0.008, 0.008)
    }
  }
}
function roundTable(g, m, p, w) {
  const r = w.diameter / 2,
    h = w.height
  turn(
    g,
    m.gilt,
    [
      [0, h - 0.17],
      [r - 0.11, h - 0.17],
      [r - 0.074, h - 0.142],
      [r - 0.068, h - 0.13],
      [r - 0.107, h - 0.12],
      [r - 0.094, h - 0.095],
      [r - 0.032, h - 0.083],
      [r, h - 0.057],
      [r, h - 0.04],
    ],
    0,
    0,
    0,
    72,
  )
  const surface = mat({ color: 0x552f31 })
  turn(
    g,
    surface,
    [
      [r, h - 0.041],
      [r, h - 0.014],
      [r - 0.02, h],
      [0, h],
    ],
    0,
    0,
    0,
    72,
  )
  const top = new T.CircleGeometry(r - 0.014, 72)
  const uv = top.attributes.uv
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.509 + 0.687 * (uv.getX(i) - 0.5), 1 - 0.196 + 0.083 * (uv.getY(i) - 0.5))
  add(g, top, p, 0, h + 0.001, 0).rotation.x = -q
  for (let j = 0; j < 4; j++) {
    const side = group(g, 0, 0, 0, pi * 0.25 + j * q)
    const foot = group(side, 0, 0, 0.524)
    turn(
      foot,
      m.gilt,
      [
        [0.086, 0],
        [0.099, 0.044],
        [0.054, 0.098],
        [0.038, 0.161],
        [0.061, 0.264],
        [0.076, 0.498],
        [0.096, 0.606],
        [0.08, 0.684],
        [0.117, 0.727],
        [0.133, 0.748],
        [0.117, 0.776],
      ],
      0,
      0,
      0,
      16,
    )
    for (let k = -2; k <= 2; k++) bead(foot, m.gilt, k * 0.031, 0.034, 0.069, 0.021, 0.027, 0.061)
    bead(foot, m.gilt, 0, 0.568, 0.083, 0.062, 0.076, 0.045)
    rosette(foot, m.gilt, 0, 0.682, 0.068, 0.046)
    for (const s of sign) {
      curve(
        foot,
        m.gilt,
        [
          [0.013 * s, 0.311, 0.01],
          [0.076 * s, 0.466, 0.048],
          [0.088 * s, 0.554, 0.041],
          [0.161 * s, 0.696, 0.034],
          [0.24 * s, 0.744, -0.05],
        ],
        0.028,
      )
      curve(
        foot,
        m.gilt,
        [
          [0, 0.429, 0],
          [s * 0.16, 0.329, -0.094],
          [s * 0.345, 0.321, -0.184],
          [s * 0.489, 0.417, -0.514],
        ],
        0.015,
      )
      curve(
        foot,
        m.gilt,
        [
          [0, 0.152, 0],
          [s * 0.096, 0.227, -0.17],
          [s * 0.049, 0.206, -0.35],
          [0, 0.25, -0.524],
        ],
        0.022,
      )
    }
    const portrait = mapped(
      foot,
      p,
      0,
      0.432,
      0.097,
      0.206,
      0.658,
      [53, 67, 78, 67, 78, 158, 52, 158],
      248,
      186,
    )
    const pos = portrait.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / 0.103,
        y = pos.getY(i) / 0.329
      pos.setX(i, x * (0.069 + 0.038 * y))
      pos.setZ(i, -x * x * 0.073)
    }
  }
  turn(g, m.gilt, [
    [0.006, 0.112],
    [0.043, 0.146],
    [0.057, 0.201],
    [0.081, 0.24],
    [0.052, 0.268],
    [0, 0.301],
  ])
  for (let i = 0; i < 48; i++)
    bead(group(g, 0, h - 0.133, 0, (2 * pi * i) / 48), m.gilt, 0, 0, r - 0.086, 0.028, 0.031, 0.022)
}
// The museum provides one photograph of MR 3262. Cross sections are traced
// on a 360 × 480 study of that view. Only the front surface is documented.
// The depth of each volume is bounded by the inventory's overall 53.5 cm.
function jupiter(g, p, w) {
  p.vertexColors = true
  function volume(rows, depth, z = 0) {
    const geo = new T.PlaneGeometry(1, 1, 32, rows.length - 1)
    const { position: pos, uv } = geo.attributes,
      colors = []
    for (let i = 0; i < uv.count; i++) {
      const [y, l, r, f = 1, b = 0] = rows[Math.floor(i / 33)]
      const a = uv.getX(i) * 2 * pi
      const x = (l + r) / 2 - 0.49 * (r - l) * Math.cos(a)
      const light = 0.55 + 0.42 * Math.max(0, Math.sin(a)) + 0.15 * Math.cos(a)
      colors.push(light, light, light)
      pos.setXYZ(
        i,
        ((x - 162.5) / 213) * w.width,
        ((451 - y) / 435) * w.height,
        z + b + Math.sin(a) * depth * f,
      )
      uv.setXY(i, x / 360, 1 - y / 480)
    }
    geo.computeVertexNormals()
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    add(g, geo, p)
  }
  volume(
    [
      [381, 96, 230, 0.77],
      [390, 73, 253, 0.89],
      [398, 63, 259, 0.94],
      [411, 59, 266, 1],
      [426, 58, 267, 0.98],
      [441, 135, 197, 0.855],
      [451, 157, 166, 0.77],
    ],
    w.depth / 2,
  )
  volume(
    [
      [267, 117, 154, 0.36],
      [281, 105, 239, 0.6],
      [304, 123, 216, 0.85],
      [320, 107, 224, 0.91],
      [333, 122, 209, 0.72],
      [349, 110, 227, 0.72],
      [367, 83, 233, 0.8],
      [382, 86, 238, 0.83],
      [396, 77, 248, 0.8],
      [404, 110, 219, 0.82],
    ],
    0.201,
  )
  for (const s of sign) {
    const flip = (rows) => rows.map(([y, l, r, f]) => (s < 0 ? [y, l, r, f] : [y, 332 - r, 332 - l, f]))
    volume(
      flip([
        [264, 104, 121, 0.48],
        [274, 95, 130],
        [293, 105, 134, 0.78],
        [309, 99, 126],
        [321, 90, 134, 0.63],
        [328, 99, 120, 0.45],
      ]),
      0.064,
      0.073,
    )
    volume(
      flip([
        [343, 85, 93, 0.23],
        [354, 80, 122],
        [369, 82, 132],
        [381, 84, 99, 0.61],
        [391, 74, 98, 0.71],
      ]),
      0.052,
      0.058,
    )
  }
  volume(
    [
      [222, 155, 170, 0.2],
      [232, 145, 188, 0.73],
      [246, 134, 194, 0.94],
      [263, 134, 196],
      [277, 140, 190, 0.81],
      [291, 162, 170, 0.18],
    ],
    0.088,
  )
  volume(
    [
      [129, 235, 241, 0.04],
      [149, 173, 225, 0.3],
      [163, 96, 219, 0.37],
      [178, 102, 202, 0.67],
      [201, 123, 181],
      [218, 130, 194, 0.72],
      [233, 154, 174, 0.3],
    ],
    0.076,
    -0.034,
  )
  volume(
    [
      [23, 158, 168, 0.27],
      [32, 148, 177, 0.8],
      [45, 148, 174],
      [55, 152, 176, 0.87],
      [63, 145, 182, 0.87],
      [70, 126, 198, 0.97],
      [90, 133, 210],
      [111, 144, 194, 0.91],
      [126, 137, 194, 0.78],
      [137, 124, 205, 0.83],
      [149, 126, 194, 0.94],
      [166, 119, 170, 0.68],
      [179, 122, 159, 0.61],
      [194, 125, 153, 0.45],
      [205, 131, 147, 0.34],
    ],
    0.097,
    0.021,
  )
  volume(
    [
      [141, 160, 185, 0.68],
      [151, 154, 179],
      [169, 145, 167, 0.87],
      [186, 140, 161, 0.78],
      [206, 135, 155, 0.64],
      [226, 131, 148, 0.6],
      [244, 138, 147, 0.33],
    ],
    0.038,
    0.107,
  )
  volume(
    [
      [68, 190, 196, 0.25],
      [87, 185, 211],
      [108, 201, 215, 0.64],
      [133, 209, 217, 0.55],
      [145, 212, 225, 0.47],
    ],
    0.03,
    0.03,
  )
  volume(
    [
      [43, 77, 81, 0.2],
      [51, 76, 114, 0.67],
      [55, 88, 144, 0.95],
      [64, 118, 145, 0.66],
      [75, 127, 147, 0.63],
    ],
    0.038,
    0.003,
  )
  volume(
    [
      [16, 74, 76, 0.19],
      [36, 70, 78, 0.69],
      [52, 73, 82],
      [78, 82, 85, 0.36],
    ],
    0.019,
    0.025,
  )
}
export function histoireObject(scene, w, texture) {
  const root = new T.Group(),
    { m, cache } = finishes601(texture)
  const p = printed(w.wall === 'hanging' || w.ceiling ? texture : (path) => texture(path, 1024), w.id)
  if (w.wall === 'ceiling') {
    mapped(root, p, 0, 0, 0, w.fw, w.fh, [92, 44, 474, 110, 474, 269, 94, 352], 551, 391).rotation.x = q
  } else if (w.wall === 'cove') allegories(root, w, p, m, texture)
  else if (w.wall === 'hanging') {
    const trim = {
      2194: [0.031, 0.024, 0.938, 0.947],
      2195: [0.046, 0.019, 0.9, 0.943],
      2196: [0.061, 0.029, 0.884, 0.924],
      2203: [0.023, 0.035, 0.957, 0.922],
    }
    weft(root, m, p, w, trim[w.id])
  } else {
    const base = group(root, 0, -w.fh / 2, 0)
    if (w.wall === 'column' || w.wall === 'urn') {
      cache.white = mat({ color: 0xe3ded4 })
      cache.marble = mat({ color: 0xbfb3a2 })
      if (w.wall === 'column') column(base, m, p, w)
      else {
        if (w.id < 2202) cache.veins = mat({ map: texture('/rooms/arms601.jpg', 2048), color: 0xe7dccb })
        foot(base, m, w, w.id < 2202)
        vase(base, m, p, w)
      }
    }
    if (w.wall === 'casket') jewel(base, m, p, w)
    if (w.wall === 'lacquer') cabinet(base, m, p, w)
    if (w.wall === 'table') roundTable(base, m, p, w)
    if (w.wall === 'bronze') jupiter(base, p, w)
    if (w.wall === 'table' || w.wall === 'lacquer')
      panel(base, m.shadow, 0, 0.002, 0, w.fw * 1.77, (w.depth ?? w.fw) * 1.77).rotation.x = -q
  }
  batch(root, Object.values(cache))
  root.position.set(w.x, w.y, w.z)
  root.rotation.y = w.angle
  scene.add(root)
  const hits = []
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
