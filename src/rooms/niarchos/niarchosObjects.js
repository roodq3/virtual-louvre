import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { panel, block, frame } from '../ramesside/ramessideScene.js'
import { printed } from '../dange/dangeScene.js'
import { turn } from '../rocaille/rocaille.js'
import { relief } from '../chagoury/chagouryObjects.js'
import { finish } from './niarchosFinish.js'
const pi = Math.PI,
  q = pi * 0.5
function framed(g, m, p, w) {
  const ceiling = w.ceiling,
    a = ceiling ? w.fw : w.width,
    b = ceiling ? w.fh : w.height
  const s = group(g, 0, 0, 0)
  if (ceiling) {
    s.rotation.x = q
    s.rotation.z = pi
  }
  panel(s, p, 0, 0, 0.008, a, b)
  const layers = ceiling
    ? [
        [0.0, 0.09, 0.081],
        [0.1, 0.16, 0.05],
        [0.281, 0.08, 0.122],
        [0.376, 0.144, 0.059],
      ]
    : [
        [0, 0.036, 0.058],
        [0.037, 0.042, 0.032],
        [0.079, 0.028, 0.071],
        [0.11, 0.06, 0.04],
      ]
  for (const [d, k, z] of layers) frame(s, m.gilt, 0, 0, 0.009, a + 2 * d, b + 2 * d, k, z)
  block(s, m.slate, 0, 0, -0.056, a + (ceiling ? 1 : 0.34), b + (ceiling ? 1 : 0.34), 0.102)
  const r = ceiling ? 0.249 : 0.059,
    n = ceiling ? 74 : 28
  for (const d of [-1, 1])
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5
      block(s, m.gilt, (a + 2 * r) * t, d * (b * 0.5 + r), 0.036, r * 0.82, r * 0.74, 0.026).rotation.z = 0.41
      block(s, m.gilt, d * (a * 0.5 + r), (b + 2 * r) * t, 0.036, r * 0.74, r * 0.82, 0.026).rotation.z = 0.41
    }
}
// Horizontal silhouette measurements on the catalogue photographs at 300 x 400.
// Columns are image row, left edge and right edge. Seams curve away from the eye.
const bustProfiles = [
  [
    [396, 62, 238],
    [375, 46, 255],
    [363, 51, 249],
    [347, 64, 236],
    [341, 111, 194],
    [314, 138, 171],
    [303, 128, 177],
    [292, 128, 176],
    [276, 95, 193],
    [253, 54, 231],
    [221, 41, 252],
    [190, 51, 244],
    [165, 69, 230],
    [151, 96, 214],
    [127, 104, 204],
    [106, 99, 202],
    [80, 99, 198],
    [53, 112, 183],
    [40, 122, 168],
    [31, 125, 136],
  ],
  [
    [396, 39, 264],
    [371, 50, 253],
    [364, 63, 233],
    [355, 109, 190],
    [339, 124, 181],
    [331, 138, 171],
    [323, 126, 179],
    [311, 116, 176],
    [295, 94, 201],
    [272, 72, 223],
    [258, 59, 268],
    [226, 48, 262],
    [196, 51, 246],
    [174, 52, 227],
    [156, 72, 194],
    [139, 102, 188],
    [121, 109, 198],
    [91, 106, 194],
    [75, 103, 196],
    [56, 115, 178],
    [46, 124, 165],
    [35, 134, 144],
  ],
  [
    [398, 44, 278],
    [378, 58, 263],
    [364, 79, 245],
    [357, 114, 200],
    [340, 132, 176],
    [334, 132, 184],
    [323, 134, 185],
    [310, 113, 204],
    [287, 88, 229],
    [262, 49, 265],
    [240, 36, 264],
    [215, 53, 260],
    [185, 63, 249],
    [169, 74, 223],
    [156, 102, 184],
    [146, 124, 177],
    [131, 120, 183],
    [110, 115, 193],
    [91, 103, 205],
    [69, 109, 205],
    [50, 120, 192],
    [38, 147, 188],
    [34, 173, 180],
  ],
  [
    [398, 42, 264],
    [380, 56, 251],
    [367, 85, 228],
    [361, 119, 196],
    [347, 131, 169],
    [335, 133, 173],
    [326, 126, 181],
    [310, 117, 192],
    [291, 87, 224],
    [270, 61, 248],
    [250, 46, 254],
    [220, 36, 246],
    [201, 45, 236],
    [184, 73, 215],
    [169, 93, 199],
    [151, 116, 182],
    [135, 125, 174],
    [112, 111, 182],
    [93, 103, 189],
    [72, 107, 189],
    [57, 123, 179],
    [40, 127, 158],
    [33, 128, 140],
  ],
]
function contour(g, photo, rows, iw, ih, axis, width, height, depth, pedestal) {
  const ring = pedestal ? 8 : 36,
    geo = new T.PlaneGeometry(1, 1, ring, rows.length - 1)
  const { position, uv } = geo.attributes
  const max = Math.max(...rows.map(([, l, r]) => r - l))
  const square = [
    [-1, 0.58],
    [-0.71, 1],
    [0.71, 1],
    [1, 0.58],
    [1, -0.58],
    [0.71, -1],
    [-0.71, -1],
    [-1, -0.58],
  ]
  for (const [i, [row, l, r]] of rows.entries()) {
    const t = (rows[0][0] - row) / (rows[0][0] - rows.at(-1)[0])
    const span = (r - l) / max
    for (let j = 0; j <= ring; j++) {
      const k = i * (ring + 1) + j,
        angle = (2 * pi * j) / ring
      const [x, z] = pedestal ? square[j % ring] : [Math.sin(angle), Math.cos(angle)]
      const centre = (l + r) / 2
      const size = pedestal ? span : Math.sqrt(span)
      position.setXYZ(k, ((centre - axis) / max + x * span * 0.5) * width, t * height, z * depth * size * 0.5)
      uv.setXY(k, (centre + x * (r - l) * 0.487) / iw, 1 - row / ih)
    }
  }
  geo.computeVertexNormals()
  add(g, geo, photo)
}
function season(g, m, p, w, texture) {
  const i = w.id - 2132
  const stem = group(g, 0, -w.height * 0.5, 0)
  const pedestal = mat({ map: texture('/views/' + w.ark + '-1.jpg', 1500), side: T.DoubleSide })
  // Paired images show Winter with Summer and Autumn with Spring.
  const centre = [103, 97, 253, 248][i],
    first = i % 2 === 0
  const outline = [
    [0, 31],
    [0.05, 31],
    [0.081, 29],
    [0.102, 24],
    [0.128, 22],
    [0.16, 21],
    [0.81, 38],
    [0.84, 40],
    [0.86, 40],
    [0.912, 40],
    [0.943, 43],
    [0.967, 49],
    [0.985, 46],
    [1, 38],
  ]
  const start = first ? 424 : 436,
    end = first ? 176 : 190
  const rows = outline.map(([t, r]) => [start + (end - start) * t, centre - r, centre + r])
  contour(stem, pedestal, rows, 340, first ? 453 : 463, centre, 0.558, 1.38, 0.29, true)
  contour(
    group(stem, 0, 1.38, 0),
    p,
    bustProfiles[i],
    300,
    400,
    [150, 153, 159, 153][i],
    w.width,
    w.height - 1.38,
    w.depth,
    false,
  )
  for (const [y, r, d] of [
    [0.004, 0.346, 0.194],
    [1.378, 0.428, 0.245],
  ])
    block(stem, m.gilt, 0, y, 0, r, 0.007, d)
}
function platter(g, m, p, w) {
  const d = w.diameter,
    h = w.height
  const [cx, cy, dx, dy] = [
    [0.488, 0.53, 0.364, 0.385],
    [0.461, 0.502, 0.276, 0.449],
    [0.491, 0.533, 0.408, 0.391],
  ][w.id - 2136]
  const seg = 72,
    geo = new T.PlaneGeometry(1, 1, seg, 6)
  const bands = [
    [0, -0.25],
    [0.53, -0.25],
    [0.64, -0.21],
    [0.704, -0.02],
    [0.775, 0.208],
    [0.947, 0.43],
    [1, 0.5],
  ]
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const [r, z] = bands[Math.floor(i / (seg + 1))],
      a = ((i % (seg + 1)) * 2 * pi) / seg
    const x = r * Math.cos(a),
      y = r * Math.sin(a)
    geo.attributes.position.setXYZ(i, x * d * 0.5, y * d * 0.5, z * h)
    geo.attributes.uv.setXY(i, cx + dx * x, 1 - cy + dy * y)
  }
  geo.computeVertexNormals()
  add(g, geo, p)
  add(g, new T.TorusGeometry(d * 0.498, 0.0031, 8, 72), m.ceramic, 0, 0, h * 0.495)
  turn(
    g,
    m.ceramic,
    [
      [0, -0.48 * h],
      [0.243 * d, -0.48 * h],
      [0.349 * d, -0.223 * h],
      [0.496 * d, 0.44 * h],
    ],
    0,
    0,
    0,
    64,
  ).rotation.x = q
}
function bottle(g, m, p, w, texture) {
  const p1 = w.id === 2139,
    a = w.id === 2144
  const profile = p1
    ? [
        [0, 0.245],
        [0.065, 0.333],
        [0.238, 0.44],
        [0.369, 0.469],
        [0.434, 0.402],
        [0.518, 0.191],
        [0.572, 0.143],
        [0.91, 0.128],
        [0.982, 0.181],
        [1, 0.158],
      ]
    : [
        [0, 0.26],
        [0.042, 0.318],
        [0.08, 0.282],
        [0.133, 0.39],
        [0.264, 0.466],
        [0.38, 0.477],
        [0.457, 0.415],
        [0.574, 0.3],
        [0.598, 0.196],
        [0.668, 0.135],
        [0.84, 0.116],
        [0.859, 0.128],
        [0.87, 0.121],
        [0.934, 0.122],
        [0.958, 0.086],
        [0.971, 0.034],
        [1, 0.025],
      ]
  if (p1) p = mat({ map: texture('/views/' + w.ark + '-1.jpg', 1500), side: T.DoubleSide })
  const uv = p1 ? [0.239, 0.141, 0.741, 0.96] : a ? [0.145, 0.125, 0.423, 0.92] : [0.51, 0.071, 0.909, 0.965]
  const pts = profile.map(([y, r]) => [r * w.fw, (y - 0.5) * w.fh])
  const mesh = turn(g, p, pts, 0, 0, 0, 56)
  const geo = mesh.geometry
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const x = geo.attributes.position.getX(i) / w.fw + 0.5,
      y = geo.attributes.position.getY(i) / w.fh + 0.5
    geo.attributes.uv.setXY(i, uv[0] + x * (uv[2] - uv[0]), 1 - uv[3] + y * (uv[3] - uv[1]))
  }
  if (!p1) mesh.scale.z = w.depth / w.fw
  for (const [y, r] of [pts[0], pts.at(-1)].map(([r, y]) => [y, r]))
    add(g, new T.CircleGeometry(r, 32), m.ceramic, 0, y, 0).rotation.x = q
}
function application(g, m, p, w, texture) {
  const form = {
    2140: [
      [0.202, 0.153, 0.765, 0.873],
      [
        [0, 0.304],
        [0.123, 0.384],
        [0.167, 0.47],
        [0.33, 0.49],
        [0.806, 0.458],
        [0.87, 0.364],
        [1, 0.302],
      ],
    ],
    2141: [
      [0.132, 0.286, 0.866, 0.932],
      [
        [0, 0.189],
        [0.064, 0.256],
        [0.115, 0.344],
        [0.269, 0.476],
        [0.687, 0.477],
        [0.78, 0.36],
        [0.846, 0.291],
        [0.949, 0.208],
        [1, 0.179],
      ],
    ],
    2142: [
      [0.104, 0.15, 0.781, 0.922],
      [
        [0, 0.19],
        [0.083, 0.304],
        [0.15, 0.442],
        [0.327, 0.469],
        [0.428, 0.41],
        [0.661, 0.398],
        [0.74, 0.293],
        [0.872, 0.219],
        [0.927, 0.141],
        [1, 0.072],
      ],
    ],
    2143: [
      [0.054, 0.061, 0.933, 0.886],
      [
        [0, 0.201],
        [0.092, 0.332],
        [0.122, 0.442],
        [0.305, 0.479],
        [0.411, 0.456],
        [0.59, 0.456],
        [0.69, 0.475],
        [0.881, 0.433],
        [0.914, 0.285],
        [1, 0.214],
      ],
    ],
  }[w.id]
  if (w.id === 2143) p = mat({ map: texture('/views/' + w.ark + '-1.jpg', 1500), side: T.DoubleSide })
  relief(
    g,
    p,
    m.ceramic,
    w.fw,
    w.fh,
    w.id === 2142 ? 0.058 : 0.017,
    form[0],
    form[1].map(([y, t]) => [y, t, w.id === 2142 && y < 0.4 ? 0.081 : 0.006]),
  )
}
export function niarchosObject(scene, w, texture) {
  const root = new T.Group(),
    id = w.id,
    cache = {}
  const m = new Proxy(cache, { get: (o, k) => (o[k] ??= finish(texture, k)) })
  const p = printed(texture, id)
  if (id < 2132) framed(root, m, p, w)
  else if (id < 2136) season(root, m, p, w, texture)
  else if (id < 2139) platter(root, m, p, w)
  else if (id === 2139 || id >= 2144) bottle(root, m, p, w, texture)
  else application(root, m, p, w, texture)
  batch(root, Object.values(cache))
  root.position.set(w.x, w.y, w.z)
  root.rotation.y = w.angle
  scene.add(root)
  const targets = []
  root.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = id
      targets.push(o)
    }
  })
  return targets
}
