import { sculptureSkin } from './piranesiSculpture.js'
import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, bead, curve, rosette } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { contact, relief } from '../../shared/cabinetRelief.js'
import { piranesiFinish } from './piranesiFinish.js'
const sides = [-1, 1],
  q = Math.PI / 2
// Traced in fractions of 1/200 of the first museum plate. These are
// separate stones even where the museum assigned the same inventory number.
const stones = {
  2386: [2, 106, 17, 59, 28, 47, 54, 54, 72, 34, 99, 39, 148, 5, 162, 53, 173, 110, 194, 194, 19, 191],
  2387: [4, 36, 27, 10, 168, 10, 197, 92, 180, 156, 125, 187, 21, 188],
  2388: [23, 59, 39, 39, 180, 40, 176, 88, 157, 147, 105, 175, 48, 177, 23, 124],
  2389: [6, 186, 7, 36, 16, 10, 190, 9, 193, 189],
  2390: [18, 26, 169, 24, 179, 59, 174, 186, 20, 185],
  2395: [
    24, 190, 40, 164, 36, 78, 21, 63, 24, 33, 50, 42, 76, 26, 98, 21, 124, 26, 148, 42, 174, 35, 173, 64, 161,
    77, 168, 98, 158, 167, 174, 184, 172, 193, 27, 193,
  ],
  2396: [
    3, 79, 16, 40, 35, 39, 58, 9, 113, 7, 123, 24, 155, 37, 188, 41, 197, 87, 182, 182, 155, 190, 79, 188, 35,
    141,
  ],
  2405: [60, 26, 149, 30, 156, 181, 139, 187, 39, 184, 32, 159, 54, 137, 49, 111, 61, 54],
  2406: [50, 33, 79, 31, 123, 65, 143, 58, 160, 75, 159, 187, 52, 186],
}
function cabinet(g, m, w, paint) {
  const n = w.id,
    W = w.width,
    H = w.height,
    d = w.depth,
    z = d / 2
  const medal = n <= 2381,
    low = n < 2401
  const y = medal ? 0.079 : 0.123
  block(g, m.dark, 0, (H + y) / 2, 0, W - 0.052, H - y, d - 0.032)
  for (const s of sides)
    for (const t of sides) {
      const x = s * (W / 2 - 0.08),
        a = t * (z - 0.066)
      turn(
        g,
        m.gold,
        [
          [0.021, 0],
          [0.031, 0.047],
          [0.028, y * 0.58],
          [0.053, y * 0.91],
          [0.048, y],
        ],
        x,
        0,
        a,
      )
      block(g, m.brass, x, y + 0.036, a, 0.104, 0.073, 0.1)
      contact(g, 0.084, 0.071, x, a)
    }
  for (const h of [y + 0.009, y + 0.063, H - 0.05, H - 0.025]) {
    block(g, m.gold, 0, h, 0, W, 0.012, d)
  }
  block(g, medal ? m.dark : m.stone, 0, H - 0.011, 0, W, 0.022, d)
  if (medal) {
    // The archive photograph is a monochrome elevation. Use its panel
    // divisions, with the blue ground and brass picked out in the 2021 view.
    const count = [-0.641, 0, 0.641]
    for (const x of count) {
      const b = group(g, x, 0.578, z)
      block(b, x === 0 ? m.green : m.dark, 0, 0, -0.021, 0.568, 0.793, 0.04)
      frame(b, m.brass, 0, 0, 0, 0.509, 0.723, 0.018, 0.032)
      frame(b, m.gold, 0, 0, 0.002, 0.475, 0.681, 0.006, 0.014)
      for (let j = 0; j < 38; j++) {
        const a = (j * Math.PI) / 19
        bead(b, m.gold, 0.19 * Math.cos(a), 0.242 * Math.sin(a), 0.027, 0.011, 0.012, 0.009)
      }
      bead(b, m.brass, 0, 0, 0.016, 0.182, 0.233, 0.034)
      const disk = new T.CircleGeometry(1, 48),
        uv = disk.attributes.uv
      const ix = x === 0 ? 84 : x < 0 ? 35 : 134
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (ix + 20 * (uv.getX(i) - 0.5)) / 200, 1 - (86 + 44 * (0.5 - uv.getY(i))) / 200)
      disk.scale(0.157, 0.209, 1)
      add(b, disk, paint, 0, 0, 0.053)
      rosette(b, m.gold, 0, 0.438, 0.01, 0.055)
    }
    for (const x of [-0.95, -0.32, 0.32, 0.95]) {
      block(g, m.brass, x, 0.585, z, 0.038, 0.84, 0.038)
      for (const y of [0.183, 0.948]) rosette(g, m.gold, x, y, z + 0.02, 0.056)
    }
  } else {
    const pts = {
      2399: [36, 50, 165, 50, 165, 160, 37, 160],
      2400: [40, 49, 122, 64, 122, 153, 40, 136],
      2401: [62, 41, 165, 41, 165, 135, 62, 146],
      2402: [34, 40, 135, 41, 136, 145, 35, 135],
    }[n]
    mapped(g, paint, 0, (H + y) / 2, z, W - 0.057, H - y - 0.041, pts, 200, 200)
    for (const s of sides) {
      const a = group(g, s * (W / 2 - 0.021), 0.0, 0, s * q)
      frame(a, m.brass, 0, 0.59, 0.001, d - 0.13, 0.65, 0.014, 0.023)
      frame(a, m.gold, 0, 0.59, 0.018, d - 0.18, 0.569, 0.007, 0.015)
      for (let i = 0; i < 3; i++) rosette(a, m.gold, 0, 0.42 + 0.169 * i, 0.014, 0.039)
    }
    if (low) {
      for (let j = 0; j < 5; j++)
        for (let k = -1; k <= 1; k++)
          bead(g, m.gold, k * 0.142, 0.331 + 0.114 * j, z + 0.008, 0.018, 0.013, 0.016)
    } else frame(g, m.gold, 0, 0.678, z + 0.01, 0.301, 0.436, 0.013, 0.023)
  }
}
function consoleTable(g, m, w) {
  const W = w.width,
    H = w.height,
    D = w.depth
  block(g, m.stone, 0, H - 0.031, 0, W, 0.062, D)
  block(g, m.brass, 0, H - 0.1, 0, W - 0.079, 0.082, D - 0.081)
  for (const y of [H - 0.069, H - 0.142]) block(g, m.gold, 0, y, 0, W - 0.061, 0.017, D - 0.055)
  for (const s of sides) {
    const x = s * (W * 0.5 - 0.116)
    for (const a of sides) {
      const z = a * (D / 2 - 0.095)
      turn(
        g,
        m.brass,
        [
          [0.025, 0],
          [0.031, 0.051],
          [0.023, 0.091],
          [0.032, 0.167],
          [0.051, H - 0.242],
          [0.074, H - 0.17],
          [0.067, H - 0.126],
        ],
        x,
        0,
        z,
        16,
      )
      for (let i = 0; i < 10; i++) {
        const t = (i * Math.PI) / 5
        curve(
          g,
          m.gold,
          [
            [x + 0.029 * Math.sin(t), 0.17, z + 0.029 * Math.cos(t)],
            [x + 0.051 * Math.sin(t), H - 0.19, z + 0.051 * Math.cos(t)],
          ],
          0.006,
          2,
        )
      }
      block(g, m.gold, x, H - 0.113, z, 0.125, 0.133, 0.121)
      rosette(g, m.brass, x, H - 0.108, z + 0.062, 0.04)
      contact(g, 0.078, 0.069, x, z)
      block(g, m.gold, x, 0.18, 0, 0.034, 0.031, D - 0.16)
    }
  }
  for (let i = -9; i <= 9; i++) bead(g, m.gold, (i * W) / 21, H - 0.102, D * 0.5 - 0.036, 0.019, 0.017, 0.01)
  block(g, m.brass, 0, 0.18, 0, W - 0.21, 0.032, 0.033)
}
function mirror(g, m, w, paint) {
  // The open garland is cut out from the paired photograph. Keep the
  // glass independent, behind the gilt surround, for a room-space reflection.
  const silver = new T.Shape()
  silver.moveTo(0, 1.384)
  silver.bezierCurveTo(-0.112, 1.233, -0.25, 1.187, -0.321, 1.177)
  silver.bezierCurveTo(-0.285, 0.904, -0.156, 0.838, -0.099, 0.544)
  silver.lineTo(0.099, 0.544)
  silver.bezierCurveTo(0.156, 0.838, 0.285, 0.904, 0.321, 1.177)
  silver.bezierCurveTo(0.25, 1.187, 0.112, 1.233, 0, 1.384)
  add(g, new T.ShapeGeometry(silver), m.mirror, 0, 0, 0.01)
  const alpha = new T.ShaderMaterial({
    uniforms: { plate: { value: paint.map } },
    vertexShader: `varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform sampler2D plate;
 void main(){
 vec3 d=texture2D(plate,vec2(.209+.586*v.x,.065+.88*v.y)).rgb;
 if(max(d.r,d.g)<.014||min(d.r,min(d.g,d.b))>.835)discard;
 gl_FragColor=vec4(d*1.21,1.);
 #include <colorspace_fragment>
 }`,
  })
  // Keep hit areas close to the frame rather than raycast against its
  // entire transparent bounding rectangle.
  const face = panel(g, alpha, 0, w.height / 2, 0.035, w.width, w.height)
  face.raycast = () => {}
  for (const s of sides) {
    const path = (points) => points.map(([x, y]) => [s * x, y, 0.047])
    curve(
      g,
      m.brass,
      path([
        [0.0, 1.42],
        [0.151, 1.266],
        [0.333, 1.185],
        [0.306, 1.016],
        [0.153, 0.711],
        [0.105, 0.547],
        [0.0, 0.518],
      ]),
      0.014,
    )
    curve(
      g,
      m.brass,
      path([
        [0, 2.651],
        [0.116, 2.198],
        [0.282, 2.141],
        [0.405, 1.72],
        [0.606, 1.303],
        [0.545, 0.84],
        [0.496, 0.576],
        [0.174, 0.458],
        [0, 0.164],
      ]),
      0.008,
    )
  }
  for (let i = 0; i < 3; i++) rosette(g, m.gold, 0, 1.51 + i * 0.498, 0.038, 0.041)
}

function column(g, m, w, paint) {
  const n = w.id,
    H = w.height,
    W = w.width,
    R = (w.diameter || W * 0.63) / 2
  const cap = n > 2406
  block(g, m.dark, 0, 0.056, 0, W, 0.112, W)
  turn(g, m.brass, [
    [W * 0.465, 0.111],
    [W * 0.446, 0.145],
    [R * 1.146, 0.158],
    [R * 1.214, 0.189],
    [R * 1.14, 0.213],
    [R, 0.216],
  ])
  // Project the long stone strip of the catalogue image onto the shaft,
  // mirroring at the back. The lit edge is kept out of the crop.
  const geo = new T.CylinderGeometry(R * 0.881, R, H - 0.372, 36, 1, true)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i)
    const cx = n === 2410 ? 0.483 : 0.5
    const span = n === 2410 ? 0.078 : 0.187
    uv.setXY(i, cx + span * (Math.abs(4 * u - 2) - 1) * 0.86, 0.162 + uv.getY(i) * 0.633)
  }
  add(g, geo, paint, 0, (H + 0.054) / 2, 0)
  turn(g, m.gold, [
    [R * 0.86, H - 0.174],
    [R * 1.1, H - 0.144],
    [R, H - 0.119],
    [R * 1.214, H - 0.045],
    [R * 1.34, H - 0.032],
    [0, H - 0.032],
  ])
  block(g, m.brass, 0, H - 0.017, 0, W * 0.914, 0.034, W * 0.914)
  if (cap)
    for (let i = 0; i < 12; i++) {
      const k = (i * q) / 3
      const f = group(g, 0, H - 0.129, 0, k)
      bead(f, m.gold, 0, 0.021, R * 0.982, 0.019, 0.059, 0.024).rotation.x = 0.431
    }
}
function vase(g, m, w) {
  const n = w.id,
    H = w.height,
    R = (w.diameter || w.width) / 2
  const body = (surface, pts) =>
    turn(
      g,
      surface,
      pts.map(([r, y]) => [r * R, y * H]),
      0,
      0,
      0,
      36,
    )
  const ring = (y, r, h = 0.032) =>
    body(m.gold, [
      [r * 0.94, y - h],
      [r, y],
      [r * 0.97, y + h],
    ])
  if (n === 2385) {
    block(g, m.brass, 0, 0.106, 0, w.width, 0.087, w.width)
    for (const s of sides)
      for (const t of sides) bead(g, m.gold, s * 0.084, 0.041, t * 0.084, 0.028, 0.043, 0.028)
    for (const z of sides) for (let i = -2; i <= 2; i++) rosette(g, m.gold, i * 0.039, 0.1, z * 0.11, 0.017)
    body(m.gold, [
      [0.832, 0.78],
      [0.84, 0.89],
      [0.722, 1],
      [0, 1],
    ])
    return
  }
  if (n === 2384) {
    body(m.red, [
      [0, 0],
      [0.38, 0],
      [0.42, 0.091],
      [0.35, 0.15],
      [0.63, 0.27],
      [0.84, 0.49],
      [0.974, 0.77],
      [1, 1],
      [0.919, 0.97],
      [0.73, 0.49],
      [0.43, 0.33],
      [0, 0.28],
    ])
    return
  }
  if (n <= 2383) {
    block(g, m.brass, 0, H * 0.084, 0, 0.132, 0.168 * H, 0.132)
    body(m.red, [
      [0.537, 0.16],
      [0.589, 0.214],
      [0.276, 0.276],
      [0.21, 0.341],
      [0.305, 0.403],
      [0.56, 0.477],
      [0.676, 0.54],
      [0.647, 0.74],
      [0.724, 0.899],
      [1, 0.962],
      [0.989, 1],
      [0.82, 1],
      [0.582, 0.803],
      [0.553, 0.591],
      [0, 0.463],
    ])
    ring(0.167, 0.63)
    return
  }
  const covered = n < 2415 || n >= 2418
  const stone = n === 2397 ? m.red : n === 2398 ? m.green : n < 2417 ? m.jade : m.dark
  body(
    stone,
    covered
      ? [
          [0.599, 0],
          [0.599, 0.078],
          [0.337, 0.143],
          [0.257, 0.201],
          [0.324, 0.244],
          [0.751, 0.37],
          [0.918, 0.53],
          [0.937, 0.687],
          [0.84, 0.782],
          [0.631, 0.839],
          [0.609, 0.88],
          [0.24, 0.943],
          [0, 0.95],
        ]
      : [
          [0.68, 0],
          [0.697, 0.136],
          [0.45, 0.223],
          [0.54, 0.311],
          [0.739, 0.39],
          [0.829, 0.591],
          [0.907, 0.878],
          [0.987, 0.921],
          [0.957, 0.963],
          [0.852, 0.963],
          [0.713, 0.535],
          [0, 0.423],
        ],
  )
  for (const [y, r] of covered
    ? [
        [0.036, 0.623],
        [0.241, 0.342],
        [0.628, 0.969],
        [0.854, 0.664],
      ]
    : [
        [0.061, 0.716],
        [0.196, 0.611],
        [0.329, 0.665],
        [0.852, 0.954],
        [0.939, 1],
      ])
    ring(y, r)
  if (covered) bead(g, m.gold, 0, H * 0.955, 0, R * 0.092, H * 0.045, R * 0.092)
  for (const s of sides) {
    const a = w.width * 0.473
    curve(
      g,
      n === 2398 ? m.green : m.gold,
      [
        [s * R * 0.67, H * 0.393, 0],
        [s * a, 0.69 * H, 0],
        [s * a, 0.83 * H, 0],
        [s * R * 0.79, H * (covered ? 0.839 : 0.967), 0],
        [s * R * 0.616, H * 0.759, 0],
      ],
      R * 0.073,
    )
    if (n >= 2415) rosette(g, m.gold, s * a, H * 0.699, 0.01, R * 0.168)
  }
  if (n >= 2415)
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10
      bead(
        g,
        m.gold,
        R * 0.929 * Math.sin(a),
        H * (covered ? 0.614 : 0.852),
        R * 0.929 * Math.cos(a),
        0.009,
        0.018,
        0.009,
      )
    }
}
function lightStand(g, m, w) {
  const H = w.height,
    R = w.width / 2,
    n = w.id,
    large = n === 2378
  const s = group(g, 0, 0, 0)
  s.scale.set(R, H, R)
  const stone = m.stone
  for (let j = 0; j < 3; j++) {
    const a = group(s, 0, 0, 0, (j * Math.PI * 2) / 3)
    const k = large ? 0.762 : 0.66
    block(a, stone, 0, 0.028, 0.41, 1.14, 0.056, 0.497)
    bead(a, m.cream, 0, 0.061, k, 0.159, 0.018, 0.18)
    bead(a, stone, 0, 0.117, k * 0.948, 0.139, 0.064, 0.124).rotation.x = -0.17
    bead(a, stone, 0, 0.162, k, 0.217, 0.023, 0.229)
    if (large) {
      for (const t of sides) bead(a, m.shade, t * 0.135, 0.165, k + 0.081, 0.069, 0.019, 0.063)
      for (let i = 0; i < 3; i++) bead(a, m.cream, 0, 0.222 + i * 0.044, 0.695, 0.114, 0.022, 0.061)
    }
  }
  turn(s, stone, [
    [0, 0],
    [0.631, 0.004],
    [0.637, 0.041],
    [0.321, 0.072],
    [0.379, 0.154],
    [0.89, 0.17],
    [0.894, 0.184],
    [0.689, 0.202],
    [0.652, 0.273],
    [0.78, 0.294],
    [0.747, 0.305],
    [0.51, 0.316],
    [0.48, 0.35],
    [0.399, 0.399],
    [0.321, 0.45],
    [0.272, 0.649],
    [0.34, 0.679],
    [0.258, 0.695],
    [0.248, 0.84],
    [0.293, 0.87],
    [0.263, 0.909],
    [0.331, 0.948],
    [0.596, 0.972],
    [0.626, 0.994],
    [0.613, 1],
    [0, 1],
  ])
  for (const [h, r] of [
    [0.195, 0.825],
    [0.3, 0.768],
    [0.365, 0.501],
    [0.395, 0.416],
    [0.641, 0.36],
    [0.689, 0.373],
    [0.838, 0.333],
    [0.925, 0.3],
    [0.971, 0.551],
  ])
    turn(s, m.shade, [
      [r * 0.88, h - 0.008],
      [r, h],
      [r, h + 0.006],
      [r * 0.87, h + 0.01],
    ])
  for (let i = 0; i < (large ? 12 : 8); i++) {
    const a = (i * Math.PI) / 6,
      f = group(s, 0, 0, 0, a)
    bead(f, m.cream, 0, 0.36, 0.404, 0.118, 0.032, 0.118)
    bead(f, m.cream, 0, 0.959, 0.366, 0.092, 0.022, 0.092).rotation.x = 0.2
    if (!large) continue
    const branch = group(g, 0, 0, 0, a)
    curve(
      branch,
      m.cream,
      [
        [0, H * 0.431, 0.228],
        [0.092, H * 0.493, 0.169],
        [0.034, H * 0.546, 0.194],
        [-0.047, H * 0.618, 0.165],
      ],
      0.027,
      10,
    )
    bead(f, stone, 0, 0.741, 0.293, 0.109, 0.048, 0.084).rotation.x = 0.13
    if (i % 3 === 0) {
      curve(
        branch,
        stone,
        [
          [0, H * 0.792, 0.114],
          [0, H * 0.881, 0.243],
          [0, H * 0.899, 0.399],
          [0, H * 0.875, 0.437],
        ],
        0.048,
        9,
      )
      rosette(branch, m.cream, 0, H * 0.811, 0.204, 0.081)
    }
  }
}

// Loft elliptic sections around the load-bearing axis of the torso,
// the drapery and the separate limbs. Dimensions below use the bronze
// figures' 1.8 m reference height, scaled locally for the statuettes.
function loft(g, m, rows, fold = 0) {
  const geo = new T.PlaneGeometry(1, 1, 32, rows.length - 1)
  const p = geo.attributes.position
  for (let j = 0; j < rows.length; j++) {
    const [y, x, z, rx, rz] = rows[j]
    for (let i = 0; i <= 32; i++) {
      const a = (i * Math.PI) / 16,
        k = 1 + fold * Math.sin(10 * a + y * 6)
      p.setXYZ(j * 33 + i, x + Math.sin(a) * rx * k, y, z + Math.cos(a) * rz * k)
    }
  }
  geo.computeVertexNormals()
  add(g, geo, m)
}
function limb(g, m, points) {
  // A continuous sweep keeps the silhouette smooth at the elbows and knees.
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const segments = points.length * 6,
    geo = new T.TubeGeometry(curve, segments, 1, 16, false)
  const pos = geo.attributes.position
  for (let i = 0; i <= segments; i++) {
    const t = curve.getUtoTmapping(i / segments),
      u = t * (points.length - 1)
    const j = Math.min(points.length - 2, Math.floor(u))
    const radial = T.MathUtils.lerp(points[j][3], points[j + 1][3], T.MathUtils.smootherstep(u - j, 0, 1))
    const center = curve.getPoint(t)
    for (let a = 0; a <= 16; a++) {
      const k = i * 17 + a
      const v = new T.Vector3().fromBufferAttribute(pos, k).sub(center).multiplyScalar(radial).add(center)
      pos.setXYZ(k, v.x, v.y, v.z)
    }
  }
  geo.computeVertexNormals()
  add(g, geo, m)
  const [x, y, z, r] = points.at(-1)
  bead(g, m, x, y, z, r)
}
function figure(g, m, w, plate) {
  const n = w.id,
    mars = n === 2377,
    spear = n === 2379,
    amazon = n === 2392,
    apollo = n === 2417
  const b = group(g, 0, 0, 0),
    k = w.height / 1.8
  b.scale.setScalar(k)
  const bronze = apollo ? m.stone : m.bronze,
    skin = spear ? m.stone : bronze
  const d = spear ? m.brass : bronze
  const hip = mars ? 0.867 : 0.941
  const z = mars ? -0.078 : -0.034,
    lead = mars ? 0.095 : 0.012
  block(b, bronze, 0, 0.032, 0, Math.min(0.68, w.width / k), 0.064, mars ? 0.625 : 0.381)
  if (mars) {
    loft(
      b,
      d,
      [
        [0.935, 0, -0.107, 0.181, 0.156],
        [0.744, 0, -0.083, 0.247, 0.199],
        [0.512, 0.025, -0.113, 0.223, 0.158],
        [0.251, -0.045, -0.116, 0.206, 0.184],
        [0.064, 0, -0.069, 0.29, 0.234],
      ],
      0.108,
    )
    const shield = group(b, -0.289, 0.414, -0.015, -1.26)
    shield.rotation.x = -0.17
    for (const [r, a] of [
      [0.344, 0],
      [0.321, 0.024],
      [0.058, 0.055],
    ])
      add(shield, new T.CylinderGeometry(r, r, 0.038, 38), bronze, 0, 0, a).rotation.x = q
    for (let i = 0; i < 14; i++)
      bead(
        shield,
        bronze,
        0.284 * Math.cos((i * Math.PI) / 7),
        0.284 * Math.sin((i * Math.PI) / 7),
        0.056,
        0.017,
      )
  }
  if (mars)
    loft(b, bronze, [
      [1.55, 0.008, lead, 0.075, 0.056],
      [1.487, 0, lead * 0.84, 0.182, 0.115],
      [1.437, 0, lead * 0.775, 0.232, 0.136],
      [1.354, -0.013, lead * 0.59, 0.216, 0.148],
      [1.255, -0.016, lead * 0.334, 0.174, 0.131],
      [1.141, 0, z * 0.5, 0.142, 0.121],
      [1.029, 0.009, z * 0.8, 0.158, 0.122],
      [hip, 0, z, 0.189, 0.145],
      [hip - 0.069, 0, z, 0.084, 0.074],
    ])
  for (const t of sides) {
    if (mars) bead(b, bronze, 0.099 * t, 1.369, lead * 0.69 + 0.094, 0.107, 0.082, 0.071)
    bead(b, bronze, t * 0.201, 1.414, lead * 0.61, 0.088, 0.101, 0.097)
    const high = t > 0
    const knee = mars
      ? [t * 0.147, high ? 0.987 : 0.753, high ? 0.286 : 0.261, 0.102]
      : [t * 0.108, high ? 0.516 : 0.55, high ? 0.081 : 0.034, 0.069]
    const ankle = mars
      ? [t * 0.147, high ? 0.393 : 0.157, high ? 0.147 : 0.264, 0.056]
      : [t * 0.113, 0.132, high ? -0.078 : 0.014, 0.043]
    limb(b, bronze, [
      [t * 0.088, hip, z, 0.111],
      [t * 0.117, (knee[1] + hip) * 0.5, (knee[2] + z) * 0.5, 0.126],
      knee,
      [t * 0.137, knee[1] * 0.7 + ankle[1] * 0.3, ankle[2] * 0.4 + knee[2] * 0.6, 0.082],
      ankle,
    ])
    bead(b, bronze, ankle[0], ankle[1] - 0.038, ankle[2] + 0.054, 0.061, 0.05, 0.111).rotation.y = t * 0.174
    const elbow = mars
      ? [t * 0.266, 1.186, 0.215, 0.063]
      : amazon && !high
        ? [-0.253, 1.724, 0.046, 0.061]
        : [t * 0.234, apollo && high ? 1.401 : 1.182, 0.034, 0.051]
    const hand = mars
      ? [0.108 + (high ? 0.013 : 0), high ? 1.15 : 1.083, 0.383, 0.044]
      : amazon && !high
        ? [0.147, 1.767, 0.044, 0.04]
        : spear
          ? [t * 0.355, high ? 1.175 : 0.979, 0.252, 0.048]
          : high && !amazon
            ? [apollo ? 0.439 : 0.331, apollo ? 1.444 : 1.141, 0.163, 0.04]
            : [t * 0.26, 0.932, 0.136, 0.04]
    limb(b, skin, [
      [t * 0.207, 1.427, lead * 0.71, 0.074],
      [(elbow[0] + t * 0.213) * 0.5, (elbow[1] + 1.377) * 0.5, elbow[2] * 0.5 + 0.057, 0.078],
      elbow,
      [
        0.73 * elbow[0] + 0.27 * hand[0],
        0.71 * elbow[1] + 0.29 * hand[1],
        0.77 * elbow[2] + 0.23 * hand[2],
        0.063,
      ],
      hand,
    ])
    const [a, h, c] = hand
    bead(b, skin, a, h - 0.023, c + 0.025, 0.044, 0.059, 0.042)
    for (let j = 0; j < 4; j++)
      bead(b, skin, a + 0.015 * (j - 1.5), h - 0.069, c + 0.044, 0.009, 0.035, 0.013)
  }
  const head = group(b, 0.007, 1.642, lead + 0.027, mars ? -0.431 : spear ? 0.42 : -0.347)
  head.rotation.x = mars ? 0.197 : 0.139
  limb(b, skin, [
    [0, 1.47, lead, 0.081],
    [0.007, 1.59, lead + 0.014, 0.068],
  ])
  sculptureSkin(b, head, n, plate, lead, hip, z)
  for (const side of sides) bead(head, skin, side * 0.096, -0.008, -0.002, 0.014, 0.032, 0.018)
  if (spear) {
    bead(head, m.stone, 0, 0.064, -0.069, 0.121, 0.1, 0.134)
    bead(head, m.stone, 0, 0.057, 0.063, 0.138, 0.027, 0.132).rotation.x = 0.299
  }
  if (apollo) {
    turn(
      b,
      m.stone,
      [
        [0.13, 0],
        [0.117, 0.139],
        [0.054, 0.333],
        [0.071, 0.548],
        [0.09, 0.693],
        [0.17, 0.773],
        [0.173, 0.824],
        [0, 0.84],
      ],
      0.344,
    )
    for (const s of sides)
      curve(
        b,
        m.stone,
        [
          [0.34, 0.789, 0.054],
          [0.343 + s * 0.144, 0.956, 0.04],
          [0.345 + s * 0.119, 1.225, 0.026],
          [0.345 + s * 0.161, 1.382, 0.024],
        ],
        0.027,
      )
    block(b, m.stone, 0.345, 1.331, 0.023, 0.31, 0.038, 0.051)
  }
}
export function piranesiObject(scene, w, texture) {
  const g = new T.Group(),
    m = piranesiFinish(texture),
    n = w.id
  const photo = () => mat({ map: texture('/art/' + n + '.jpg', 1500) })
  if (w.mountHeight) block(g, m.dark, 0, -w.mountHeight / 2, 0, 0.598, w.mountHeight, 0.495)
  if (stones[n]) relief(g, w, photo(), [200, 200, stones[n]], w.thickness)
  else if ([2377, 2379, 2391, 2392, 2417].includes(n)) figure(g, m, w, photo())
  else if ([2378, 2393, 2394].includes(n)) lightStand(g, m, w)
  else if ([2380, 2381, 2399, 2400, 2401, 2402].includes(n)) {
    const paint = photo()
    if (n <= 2381) paint.color.set(0xe9bd68)
    cabinet(g, m, w, paint)
  } else if (n >= 2403 && n <= 2410) column(g, m, w, photo())
  else if (n === 2411 || n === 2412) consoleTable(g, m, w)
  else if (n === 2413 || n === 2414) mirror(g, m, w, photo())
  else vase(g, m, w)
  if (!w.mountHeight && !stones[n] && n !== 2413 && n !== 2414)
    contact(g, w.fw * 0.56, (w.depth || w.diameter || w.thickness || w.width) * 0.57)
  batch(g, Object.values(m))
  g.position.set(w.x, w.foot, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = n
      hits.push(o)
    }
  })
  return hits
}
