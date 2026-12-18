import * as T from 'three'
import { add, group } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, curve, turn, crop, rosette } from '../rocaille/rocaille.js'
const pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1],
  f = 0.03
function patch(g, m, x, y, z, w, h, uv) {
  const o = panel(g, m, x, y, z, w, h)
  crop(o.geometry, ...uv)
  return o
}
function ring(g, m, x, y, z, rx, ry, r) {
  const torus = new T.TorusGeometry(rx, r, 7, 50)
  torus.scale(1, ry / rx, 1)
  add(g, torus, m, x, y, z)
}
function canvas(g, m) {
  const c = group(g, 0, 2.424, 0.105)
  block(c, m.bronze, 0, 0, 0.01, 1.348, 1.637, 0.037)
  patch(c, m.plate('/art/2572s.jpg'), 0, 0, 0.04, 0.975, 1.295, [0.024, 0.018, 0.948, 0.974])
  // Widths of the profiles differ above and beside the canvas.
  for (const [x, y, z, d, mat] of [
    [0.641, 0.786, 0.036, 0.057, m.gold],
    [0.615, 0.765, 0.065, 0.018, m.bronze],
    [0.587, 0.736, 0.045, 0.04, m.gold],
    [0.556, 0.715, 0.046, 0.013, m.bronze],
    [0.53, 0.688, 0.052, 0.033, m.gold],
    [0.504, 0.666, 0.064, 0.015, m.gold],
    [0.491, 0.651, 0.044, 0.008, m.gold],
  ]) {
    frame(c, mat, 0, 0, z, x * 2, y * 2, d, d * 1.18)
  }
  for (const s of sides) {
    for (let j = -5; j <= 5; j++) rosette(c, m.gold, j * 0.113, 0.77 * s, 0.077, 0.026)
    for (let j = -6; j <= 6; j++) rosette(c, m.gold, s * 0.62, j * 0.109, 0.079, 0.023)
    for (const k of sides) rosette(c, m.gold, s * 0.61, k * 0.75, 0.081, 0.049)
  }
}
function oval(g, m, s) {
  const c = group(g, s * 3.461, 2.111, 1.883, -s * q)
  const geo = new T.CircleGeometry(1, 64).scale(0.329, 0.369, 1)
  crop(geo, 0.075, 0.038, 0.848, 0.894)
  add(c, geo, m.plate('/art/' + (s < 0 ? 2577 : 2578) + 's.jpg'), 0, 0, 0.028)
  for (const [rx, ry, d, t, mat] of [
    [0.337, 0.377, 0, 0.014, m.bronze],
    [0.338, 0.381, 0.026, 0.011, m.gold],
    [0.295, 0.336, 0.027, 0.006, m.bronze],
    [0.274, 0.308, 0.034, 0.008, m.gold],
    [0.266, 0.301, 0.028, 0.004, m.bronze],
  ])
    ring(c, mat, 0, 0, d, rx, ry, t)
  for (let j = 0; j < 47; j++) {
    const a = (j * 2 * pi) / 47
    bead(c, m.gold, Math.cos(a) * 0.289, Math.sin(a) * 0.324, 0.032, 0.0046)
  }
}
function leg(g, m, x, z, h, w) {
  const p = group(g, x, 0, z)
  turn(
    p,
    m.dark,
    [
      [w * 0.36, 0],
      [w * 0.56, h * 0.17],
      [w, h * 0.875],
      [w, h],
    ],
    0,
    0,
    0,
    12,
  )
  for (const y of [0.012, 0.19, 0.86, 0.93])
    turn(
      p,
      m.gold,
      [
        [w * 0.56, h * y],
        [w * (y > 0.7 ? 1.15 : 0.67), h * y + 0.007],
        [w * (y > 0.7 ? 1.15 : 0.67), h * y + 0.017],
      ],
      0,
      0,
      0,
      12,
    )
  for (let i = 0; i < 6; i++) {
    const j = group(p, 0, 0, 0, (i * pi) / 3)
    curve(
      j,
      m.bronze,
      [
        [0, 0.16 * h, w * 0.559],
        [0, 0.88 * h, w],
      ],
      0.0017,
      2,
    )
  }
}
function chest(g, m) {
  const c = group(g, 0, f, 0.369)
  block(c, m.dark, 0, 0.54, 0, 1.48, 0.779, 0.499)
  block(c, m.marble, 0, 0.947, 0, 1.525, 0.046, 0.542)
  block(c, m.gold, 0, 0.917, 0, 1.493, 0.013, 0.519)
  const image = m.plate('/rooms/weill145051360.jpg')
  patch(c, image, 0, 0.538, 0.253, 1.466, 0.759, [0.065, 0.137, 0.87, 0.674])
  for (const s of sides) {
    const side = group(c, 0.743 * s, 0, 0, s * q)
    patch(side, image, 0, 0.51, 0.001, 0.449, 0.57, [0.124, 0.281, 0.172, 0.44])
    frame(side, m.gold, 0, 0.51, 0.012, 0.45, 0.58, 0.007, 0.012)
    for (const x of [0.302, 0.699]) {
      for (const z of [-0.2, 0.214]) leg(c, m, x * s, z, 0.174, 0.034)
      turn(
        c,
        m.gold,
        [
          [0.027, 0.142],
          [0.038, 0.17],
          [0.029, 0.204],
          [0.023, 0.305],
          [0.016, 0.332],
          [0.028, 0.373],
          [0.016, 0.424],
          [0.016, 0.74],
          [0.029, 0.768],
          [0.029, 0.793],
          [0.021, 0.818],
        ],
        s * x,
        0,
        0.254,
        12,
      )
    }
    frame(c, m.gold, 0.492 * s, 0.478, 0.26, 0.315, 0.501, 0.007, 0.013)
    rosette(c, m.gold, s * 0.697, 0.858, 0.269, 0.048)
  }
  for (const y of [0.182, 0.803, 0.902]) block(c, m.gold, 0, y, 0.265, 1.466, 0.009, 0.014)
  frame(c, m.gold, 0, 0.478, 0.26, 0.515, 0.511, 0.008, 0.012)
  rosette(c, m.gold, 0, 0.166, 0.267, 0.069)
  for (const s of sides)
    curve(
      c,
      m.gold,
      [
        [0, 0.094, 0.267],
        [s * 0.101, 0.128, 0.267],
        [s * 0.164, 0.177, 0.267],
      ],
      0.009,
    )
}

function pedestal(g, m, s) {
  const p = group(g, s * 1.047, f, 0.331)
  // The wall view supplies the two separate inlay fields. Neither field
  // is given one of the two accession numbers.
  const scan = m.plate('/rooms/291813.jpg')
  for (const [y, h, w, d, mat] of [
    [0.041, 0.082, 0.416, 0.358, m.dark],
    [0.094, 0.027, 0.405, 0.352, m.bronze],
    [0.114, 0.016, 0.411, 0.36, m.gold],
    [1.164, 0.042, 0.456, 0.39, m.gold],
    [1.201, 0.047, 0.493, 0.409, m.dark],
    [1.229, 0.018, 0.509, 0.414, m.gold],
    [1.248, 0.023, 0.492, 0.397, m.dark],
  ]) {
    block(p, mat, 0, y, 0, w, h, d)
  }
  const body = add(p, new T.CylinderGeometry(0.297, 0.205, 1.035, 4, 1, false, pi / 4), m.dark, 0, 0.634, 0)
  body.scale.z = 0.808
  const geo = new T.PlaneGeometry(1, 1)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5
    pos.setXYZ(i, pos.getX(i) * (0.279 + 0.126 * t), 0.122 + t * 1.034, 0.121 + t * 0.055)
  }
  crop(geo, s < 0 ? 0.315 : 0.634, 0.609, 0.046, 0.243)
  add(p, geo, scan)
  for (const k of sides) {
    curve(
      p,
      m.gold,
      [
        [k * 0.138, 0.121, 0.122],
        [k * 0.201, 1.145, 0.176],
      ],
      0.008,
      3,
    )
    curve(
      p,
      m.gold,
      [
        [k * 0.176, 0.761, 0.164],
        [k * 0.223, 0.81, 0.181],
        [k * 0.206, 1.103, 0.179],
      ],
      0.014,
    )
    bead(p, m.gold, k * 0.215, 0.796, 0.168, 0.025)
  }
  block(p, m.bronze, 0, 1.127, 0, 0.442, 0.043, 0.362)
  for (let i = -3; i <= 3; i++) rosette(p, m.gold, i * 0.055, 1.128, 0.193, 0.023)
}
function vase(g, m, s) {
  const c = group(g, s < 0 ? -0.46 : 0.453, 1, 0.369)
  turn(c, m.gold, [
    [0, 0],
    [0.073, 0],
    [0.074, 0.02],
    [0.052, 0.032],
    [0.029, 0.052],
    [0.024, 0.087],
    [0.063, 0.125],
    [0.074, 0.152],
  ])
  turn(c, m.celadon, [
    [0, 0.135],
    [0.064, 0.147],
    [0.099, 0.206],
    [0.111, 0.31],
    [0.108, 0.393],
    [0.085, 0.442],
    [0.056, 0.483],
    [0.062, 0.506],
    [0.057, 0.515],
    [0.046, 0.509],
    [0.045, 0.47],
  ])
  for (const [y, r] of [
    [0.145, 0.076],
    [0.172, 0.088],
    [0.195, 0.098],
    [0.442, 0.089],
    [0.484, 0.061],
    [0.513, 0.066],
  ]) {
    turn(c, m.gold, [
      [r - 0.008, y - 0.009],
      [r + 0.002, y],
      [r + 0.002, y + 0.008],
      [r - 0.008, y + 0.011],
    ])
  }
  for (let i = 0; i < 10; i++) {
    const t = group(c, 0, 0, 0, (i * pi) / 5)
    bead(t, m.gold, 0, 0.166, 0.082, 0.014, 0.041, 0.01).rotation.x = 0.55
    curve(
      t,
      m.gold,
      [
        [-0.032, 0.448, 0.079],
        [0, 0.419, 0.094],
        [0.032, 0.448, 0.079],
      ],
      0.0037,
      6,
    )
  }
  for (const k of sides) {
    curve(
      c,
      m.gold,
      [
        [k * 0.06, 0.536, 0],
        [k * 0.102, 0.487, 0],
        [k * 0.124, 0.425, 0],
        [k * 0.11, 0.344, 0],
      ],
      0.011,
    )
    bead(c, m.gold, k * 0.083, 0.539, 0, 0.021, 0.031, 0.019)
    bead(c, m.gold, k * 0.083, 0.48, 0, 0.022, 0.044, 0.02).rotation.z = k * 0.32
    for (const j of sides)
      curve(
        c,
        m.gold,
        [
          [k * 0.104, 0.444, 0],
          [k * 0.1, 0.405, j * 0.057],
          [k * 0.075, 0.379, j * 0.079],
          [k * 0.056, 0.396, j * 0.091],
        ],
        0.006,
      )
  }
}
function corner(g, m, s) {
  const c = group(g, s * 3.17, f, 0.408, (-s * pi) / 4)
  // Triangular top fits the junction of the return and the long wall.
  const shape = new T.Shape()
  shape.moveTo(-0.424, -0.109)
  shape.lineTo(0.424, -0.109)
  shape.lineTo(0, 0.315)
  shape.closePath()
  const slab = (mat, y, h, k) => {
    const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false })
    geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
    const mesh = add(c, geo, mat, 0, y, 0)
    mesh.scale.set(k, k, 1)
    mesh.rotation.x = -q
  }
  slab(m.marble, 0.92, 0.04, 1)
  slab(m.dark, 0.179, 0.742, 0.956)
  const face = m.plate('/objects/' + (s < 0 ? 'cl010103895' : 'cl010118030') + '.jpg')
  patch(c, face, 0, 0.548, 0.113, 0.783, 0.73, [0.17, 0.294, 0.68, 0.474])
  frame(c, m.gold, 0, 0.533, 0.117, 0.555, 0.47, 0.01, 0.011)
  for (const k of sides) {
    leg(c, m, k * 0.348, 0.072, 0.192, 0.035)
    turn(
      c,
      m.gold,
      [
        [0.034, 0.169],
        [0.017, 0.27],
        [0.033, 0.36],
        [0.013, 0.461],
        [0.014, 0.746],
        [0.023, 0.825],
      ],
      k * 0.353,
      0,
      0.116,
      12,
    )
  }
  leg(c, m, 0, -0.211, 0.198, 0.034)
  rosette(c, m.gold, 0, 0.19, 0.126, 0.062)
}

// Cross-sections follow the outlines on the frontal object photographs.
// Each station is [image y, image left, image right, depth radius, z shift].
// The camera-facing half retains the recorded drapery and facial details.
function carving(g, mat, sections, project, uv) {
  const pos = [],
    coords = [],
    ix = [],
    sides = 20
  for (let i = 0; i < sections.length; i++) {
    const [y, l, r, b, shift = 0] = sections[i]
    for (let j = 0; j <= sides; j++) {
      const t = (j * 2 * pi) / sides,
        u = (l + r + (r - l) * Math.sin(t)) * 0.5
      pos.push(...project(u, y, b * Math.cos(t) + shift))
      coords.push(...uv(u, y))
      if (i && j) {
        const k = i * (sides + 1) + j
        ix.push(k - sides - 2, k - 1, k, k - sides - 2, k, k - sides - 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  add(g, geo, mat)
}
function lamp(g, m, s) {
  const p = group(g, s * 1.047, f + 1.26, 0.331)
  block(p, m.gold, 0, 0.013, 0, 0.255, 0.026, 0.255)
  block(p, m.red, 0, 0.047, 0, 0.25, 0.047, 0.25)
  block(p, m.gold, 0, 0.075, 0, 0.247, 0.009, 0.247)
  turn(p, m.gold, [
    [0, 0.078],
    [0.119, 0.078],
    [0.119, 0.104],
    [0.106, 0.113],
    [0, 0.113],
  ])
  turn(p, m.marble, [
    [0, 0.107],
    [0.113, 0.107],
    [0.105, 0.129],
    [0, 0.144],
  ])
  const autumn = s < 0
  const photo = m.plate(autumn ? '/art/2575s.jpg' : '/art/2576s.jpg', 0xffffff, 7)
  const loft = (sections) =>
    carving(
      p,
      photo,
      sections,
      (x, y, z) => [
        (x - (autumn ? 151 : 117)) * 0.00148,
        0.126 + (autumn ? 563 - y : 574 - y) * 0.00148,
        z * 0.00148,
      ],
      (x, y) => [(364 + x / 0.74) / 1125, 1 - (552 + y / 0.74) / 1500],
    )
  if (autumn) {
    loft([
      [89, 174, 187, 7],
      [99, 164, 202, 22],
      [118, 156, 209, 27],
      [137, 158, 207, 25],
      [153, 165, 201, 18],
      [165, 158, 204, 23],
      [183, 138, 219, 39],
      [205, 138, 216, 45],
      [235, 137, 205, 43],
      [263, 141, 201, 37],
      [295, 115, 219, 53],
      [312, 106, 225, 55],
      [341, 112, 216, 53],
      [366, 120, 215, 52],
      [403, 121, 205, 46],
      [435, 123, 195, 39],
      [478, 109, 189, 34],
      [516, 96, 179, 31],
      [540, 92, 181, 39],
      [550, 111, 151, 34],
    ])
    loft([
      [337, 118, 167, 26, 39],
      [375, 120, 168, 22, 46],
      [414, 125, 160, 19, 58],
      [442, 124, 159, 20, 58],
      [480, 112, 138, 16, 45],
      [520, 103, 125, 11, 34],
      [537, 100, 122, 12, 37],
      [558, 89, 112, 24, 57],
      [565, 93, 109, 19, 61],
    ])
    loft([
      [409, 163, 199, 19, 7],
      [445, 168, 192, 14, 9],
      [477, 162, 189, 16, 4],
      [526, 158, 178, 10, 0],
      [549, 158, 185, 16, 8],
      [564, 167, 197, 21, 24],
    ])
    loft([
      [170, 201, 209, 7],
      [184, 199, 225, 16],
      [213, 201, 226, 14, 9],
      [242, 201, 222, 13, 32],
      [261, 186, 214, 14, 44],
      [272, 145, 198, 17, 54],
      [283, 119, 175, 15, 61],
      [292, 125, 152, 9, 56],
    ])
    loft([
      [5, 116, 124, 4],
      [26, 100, 125, 12],
      [48, 91, 107, 9],
      [96, 84, 105, 13],
      [119, 86, 112, 13],
      [159, 110, 145, 17],
      [175, 131, 163, 10],
    ])
  } else {
    loft([
      [93, 96, 117, 8],
      [104, 76, 131, 19],
      [128, 74, 135, 27],
      [147, 79, 125, 23],
      [162, 84, 132, 22],
      [176, 56, 146, 39],
      [197, 51, 153, 42],
      [236, 59, 153, 41],
      [257, 65, 153, 39],
      [288, 64, 155, 45],
      [326, 59, 164, 49],
      [362, 62, 168, 52],
      [400, 62, 174, 55],
      [427, 59, 170, 52],
      [477, 56, 155, 46],
      [519, 57, 143, 43],
      [557, 54, 164, 44],
      [574, 50, 136, 38],
    ])
    loft([
      [401, 142, 171, 18, 24],
      [442, 130, 168, 17, 24],
      [484, 126, 154, 15, 6],
      [524, 121, 144, 13, 7],
      [554, 131, 170, 21, 20],
    ])
    loft([
      [200, 52, 82, 18],
      [244, 65, 98, 21, 25],
      [266, 75, 127, 21, 43],
      [280, 67, 167, 22, 51],
      [298, 146, 173, 13, 58],
    ])
    loft([
      [14, 177, 183, 4],
      [26, 181, 199, 11],
      [50, 190, 207, 10],
      [86, 188, 208, 12],
      [111, 181, 205, 14],
      [139, 161, 187, 16],
      [157, 145, 169, 15],
      [178, 123, 146, 15],
    ])
  }
  const torch = group(p, autumn ? -0.035 : 0.069, 0.527, 0.071)
  turn(torch, m.gold, [
    [0.006, 0],
    [0.014, 0.014],
    [0.012, 0.046],
    [0.022, 0.119],
    [0.026, 0.36],
    [0.056, 0.391],
    [0.054, 0.426],
    [0.013, 0.462],
    [0.015, 0.687],
    [0.038, 0.728],
    [0.007, 0.832],
    [0, 0.864],
  ])
  for (let i = 0; i < 9; i++) {
    const leaf = group(torch, 0, 0, 0, (pi * 2 * i) / 9)
    curve(
      leaf,
      m.marble,
      [
        [0, 0.106, 0.018],
        [0, 0.276, 0.025],
        [0, 0.37, 0.031],
      ],
      0.004,
    )
    bead(leaf, m.gold, 0, 0.398, 0.05, 0.014, 0.039, 0.015).rotation.x = 0.47
  }
  // Gilt scrolls, three candle cups and the central finial.
  for (const a of [-1.68, 0.075, 1.68]) {
    const b = group(torch, 0, 0, 0, a)
    curve(
      b,
      m.gold,
      [
        [0, 0.469, 0.009],
        [0, 0.546, 0.059],
        [0, 0.5, 0.128],
        [0, 0.522, 0.18],
        [0, 0.605, 0.19],
      ],
      0.009,
    )
    curve(
      b,
      m.bronze,
      [
        [0, 0.457, 0.034],
        [0, 0.472, 0.106],
        [0, 0.522, 0.14],
        [0, 0.539, 0.123],
        [0, 0.52, 0.11],
      ],
      0.006,
    )
    for (const k of sides) bead(b, m.gold, 0.009 * k, 0.509, 0.118, 0.011, 0.036, 0.011).rotation.x = 0.83
    turn(
      b,
      m.gold,
      [
        [0.012, 0],
        [0.018, 0.017],
        [0.017, 0.046],
        [0.042, 0.056],
        [0.043, 0.066],
        [0.018, 0.072],
        [0.022, 0.103],
      ],
      0,
      0.58,
      0.19,
      14,
    )
    turn(
      b,
      m.pearl,
      [
        [0.014, 0],
        [0.011, 0.166],
        [0, 0.17],
      ],
      0,
      0.678,
      0.19,
      12,
    )
    bead(b, m.bronze, 0, 0.852, 0.19, 0.002, 0.009, 0.002)
  }
}
function clock(g, m) {
  const c = group(g, -0.012, 1, 0.376)
  block(c, m.gold, 0, 0.02, 0, 0.38, 0.04, 0.28)
  block(c, m.marble, 0, 0.098, 0, 0.361, 0.119, 0.263)
  block(c, m.stone, 0, 0.16, 0, 0.367, 0.013, 0.265)
  turn(
    c,
    m.marble,
    [
      [0, 0.162],
      [0.085, 0.166],
      [0.076, 0.193],
      [0.055, 0.207],
      [0.045, 0.461],
      [0.067, 0.492],
      [0.059, 0.553],
    ],
    0,
    0,
    -0.018,
  )
  const mat = m.plate('/art/2574s.jpg', 0xfffaf0, 7)
  const body = (secs) =>
    carving(
      c,
      mat,
      secs,
      (x, y, z) => [(x - 178) * 0.00206, 0.166 + (361 - y) * 0.00206, z * 0.00206],
      (x, y) => [x / 342, 1 - y / 456],
    )
  // The three supporting figures occupy different depths around the dial.
  body([
    [162, 121, 130, 5, -13],
    [177, 116, 138, 13, -13],
    [193, 121, 134, 8, -14],
    [212, 112, 138, 13, -10],
    [231, 115, 128, 10, -9],
    [251, 100, 130, 14, -8],
    [268, 99, 134, 15, -7],
    [292, 106, 127, 9, -5],
    [327, 116, 126, 6, 2],
    [355, 121, 132, 7, 2],
    [361, 123, 136, 8, 7],
  ])
  body([
    [163, 232, 237, 5, -18],
    [175, 223, 243, 12, -19],
    [190, 227, 238, 7, -20],
    [211, 215, 239, 13, -20],
    [234, 218, 235, 11, -24],
    [250, 218, 242, 12, -24],
    [268, 220, 243, 13, -26],
    [296, 228, 240, 9, -19],
    [338, 226, 237, 6, -16],
    [357, 222, 236, 7, -11],
  ])
  body([
    [166, 184, 193, 6, 30],
    [178, 179, 202, 12, 30],
    [194, 182, 198, 8, 32],
    [207, 173, 202, 14, 33],
    [233, 171, 203, 15, 35],
    [250, 178, 203, 12, 36],
    [267, 177, 208, 16, 34],
    [289, 182, 205, 12, 35],
    [323, 185, 197, 8, 34],
    [354, 191, 200, 6, 36],
    [362, 193, 213, 11, 41],
  ])
  for (const pts of [
    [
      [-0.12, 0.453, 0],
      [-0.132, 0.404, 0.032],
      [-0.056, 0.37, 0.059],
    ],
    [
      [-0.117, 0.469, -0.01],
      [-0.027, 0.539, -0.021],
      [-0.025, 0.552, -0.021],
    ],
    [
      [0.111, 0.466, -0.041],
      [0.08, 0.546, 0.012],
      [0.043, 0.611, 0.052],
    ],
    [
      [0.037, 0.487, 0.058],
      [0.057, 0.416, 0.084],
      [0.089, 0.339, 0.077],
    ],
    [
      [-0.002, 0.48, 0.074],
      [-0.043, 0.421, 0.088],
      [0.001, 0.378, 0.081],
    ],
    [
      [0.048, 0.335, 0.068],
      [0.065, 0.27, 0.05],
      [0.057, 0.181, 0.049],
      [0.073, 0.17, 0.08],
    ],
    [
      [0.113, 0.328, -0.031],
      [0.129, 0.28, 0.014],
      [0.174, 0.214, 0.015],
      [0.164, 0.171, 0.015],
    ],
    [
      [-0.109, 0.32, -0.028],
      [-0.084, 0.273, -0.047],
      [-0.106, 0.177, -0.029],
    ],
  ])
    curve(c, m.marble, pts, 0.012)
  turn(
    c,
    m.marble,
    [
      [0, 0.536],
      [0.036, 0.55],
      [0.054, 0.581],
      [0.077, 0.65],
      [0.079, 0.731],
      [0.04, 0.748],
      [0.018, 0.756],
      [0.019, 0.779],
      [0, 0.799],
    ],
    0,
    0,
    0,
    32,
  )
  for (const y of [0.65, 0.675, 0.697, 0.721, 0.735]) {
    turn(c, y === 0.721 || y === 0.697 ? m.dark : m.stone, [
      [0.081, y],
      [0.081, y + 0.004],
    ])
  }
  for (let i = 0; i < 24; i++) {
    const face = group(c, 0, 0.686, 0, (i * pi) / 12)
    block(face, m.dark, 0, 0, 0.08, 0.002, 0.012, 0.001)
  }
  for (const k of sides)
    curve(
      c,
      m.marble,
      [
        [k * 0.069, 0.713, 0],
        [k * 0.093, 0.712, 0],
        [k * 0.088, 0.666, 0],
        [k * 0.058, 0.618, 0],
      ],
      0.006,
    )
}

function desk(g, m) {
  const d = group(g, 1.86, f, 1.45, q + 0.071)
  block(d, m.dark, 0, 0.652, 0, 1.277, 0.156, 0.622)
  block(d, m.gold, 0, 0.739, 0, 1.305, 0.024, 0.655)
  block(d, m.green, 0, 0.754, 0, 1.286, 0.011, 0.634)
  const hide = group(d, 0, 0.762, 0)
  hide.rotation.x = -q
  frame(hide, m.bronze, 0, 0, 0, 1.185, 0.538, 0.006, 0.003)
  const photo = m.plate('/art/2579s.jpg')
  for (const s of sides) {
    const face = group(d, 0, 0.648, 0.312 * s, s > 0 ? 0 : pi)
    patch(face, photo, 0, 0, 0, 1.252, 0.114, [0.085, 0.318, 0.84, 0.069])
    for (let i = -1; i <= 1; i++) {
      frame(face, m.bronze, i * 0.307, 0.008, 0.003, 0.269, 0.071, 0.006, 0.007)
      bead(face, m.gold, i * 0.307, 0, 0.012, 0.01, 0.009, 0.011)
    }
    const end = group(d, s * 0.642, 0.657, 0, s * q)
    frame(end, m.gold, 0, 0, 0, 0.528, 0.112, 0.007, 0.009)
    for (const k of sides) {
      leg(d, m, 0.589 * s, 0.268 * k, 0.6, 0.031)
      block(d, m.bronze, 0.589 * s, 0.639, 0.309 * k, 0.052, 0.141, 0.015)
      rosette(d, m.gold, 0.587 * s, 0.655, 0.324 * k, 0.024)
    }
  }
}
function smallTable(g, m) {
  const t = group(g, 2.664, f, 0.669)
  for (const y of [0.212, 0.66]) {
    turn(t, m.gold, [
      [0, y],
      [0.169, y],
      [0.173, y + 0.012],
      [0.173, y + 0.023],
      [0, y + 0.023],
    ])
    for (let i = 0; i < 26; i++) {
      const b = group(t, 0, y + 0.022, 0, (i * pi) / 13)
      for (const k of sides)
        curve(
          b,
          m.gold,
          [
            [0, 0, 0.169],
            [0.012 * k, 0.018, 0.169],
            [0.021 * k, 0.014, 0.168],
          ],
          0.0016,
          4,
        )
    }
  }
  turn(t, m.marble, [
    [0, 0.227],
    [0.158, 0.228],
    [0.159, 0.242],
    [0, 0.242],
  ])
  turn(t, m.dark, [
    [0, 0.645],
    [0.168, 0.645],
    [0.168, 0.717],
    [0.18, 0.726],
    [0, 0.731],
  ])
  const top = new T.CircleGeometry(0.172, 52)
  crop(top, 0.188, 0.069, 0.559, 0.102)
  add(t, top, m.plate('/art/2580s.jpg'), 0, 0.732, 0).rotation.x = -q
  for (let i = 0; i < 32; i++) {
    const side = group(t, 0, 0.73, 0, (i * pi) / 16)
    for (const s of sides)
      curve(
        side,
        m.gold,
        [
          [0, 0.001, 0.174],
          [s * 0.017, 0.018, 0.174],
        ],
        0.002,
        3,
      )
    if (i % 4 === 0) rosette(side, m.bronze, 0, -0.033, 0.169, 0.016)
  }
  turn(t, m.gold, [
    [0.175, 0.746],
    [0.178, 0.746],
    [0.178, 0.75],
    [0.171, 0.75],
  ])
  for (let i = 0; i < 3; i++) {
    const j = group(t, 0, 0, 0, (i * 2 * pi) / 3 - 0.65)
    curve(
      j,
      m.dark,
      [
        [0, 0.01, 0.161],
        [0, 0.167, 0.147],
        [0, 0.29, 0.155],
        [0, 0.713, 0.156],
      ],
      0.012,
    )
    curve(
      j,
      m.gold,
      [
        [0, 0.217, 0.164],
        [0, 0.712, 0.168],
      ],
      0.003,
    )
    for (const y of [0.014, 0.215, 0.636]) bead(j, m.gold, 0, y, 0.164, 0.013, 0.014, 0.012)
  }
}
export function furniture(g, m, id) {
  switch (id) {
    case 2572:
      return canvas(g, m)
    case 2573:
      return chest(g, m)
    case 2574:
      return clock(g, m)
    case 2575:
    case 2576:
      return lamp(g, m, id === 2575 ? -1 : 1)
    case 2577:
    case 2578:
      return oval(g, m, id === 2577 ? -1 : 1)
    case 2579:
      return desk(g, m)
    case 2580:
      return smallTable(g, m)
    default:
      throw Error('Unknown David-Weill object')
  }
}
export function paired(g, m, i) {
  const s = i % 2 === 0 ? -1 : 1
  if (i < 2) pedestal(g, m, s)
  else if (i < 4) vase(g, m, s)
  else corner(g, m, s)
}
