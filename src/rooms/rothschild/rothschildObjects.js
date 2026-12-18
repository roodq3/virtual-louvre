import * as T from 'three'
import { group, add, mat, batch } from '../../core/scene.js'
import { block, frame } from '../ramesside/ramessideScene.js'
import { turn, bead, curve, rosette } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { contact, relief } from '../../shared/cabinetRelief.js'
import { rothschildFinish } from './rothschildFinish.js'
const sides = [-1, 1],
  Q = Math.PI / 2
const plates = {
  // Painted front, in 210ths of the first museum photograph. Height
  // fractions exclude the free-standing legs and the marble top.
  2420: [0.31, 0.886, [31, 47, 178, 47, 176, 145, 33, 145]],
  2427: [0.17, 0.922, [27, 41, 182, 41, 180, 163, 30, 163]],
  2434: [0.29, 0.92, [18, 42, 192, 42, 191, 132, 20, 132]],
  2437: [0.74, 0.96, [48, 42, 164, 42, 163, 79, 49, 79]],
  2439: [0.49, 0.965, [53, 48, 154, 48, 154, 90, 53, 90]],
  2441: [0.453, 0.955, [46, 29, 165, 29, 166, 119, 45, 119]],
  2444: [0.076, 0.94, [25, 41, 185, 41, 181, 169, 29, 169]],
  2460: [0.12, 0.963, [30, 32, 180, 32, 179, 170, 30, 170]],
  2461: [0.08, 0.955, [27, 60, 188, 60, 185, 184, 30, 184]],
}
function joinery(g, w, m, paint) {
  const n = w.id,
    W = w.fw,
    H = w.height,
    D = w.depth,
    r = D / 2
  const [start, end, pixels] = plates[n]
  const h = H * start,
    b = H * end
  const box = n === 2439,
    little = n === 2437,
    carlin = n === 2434,
    desk = n === 2441
  const wd = box ? W * 0.81 : W
  const depth = box ? D * 0.758 : D
  const top = n === 2420 || n === 2434 || n === 2427 || n >= 2460
  const face = group(g, 0, 0, depth * 0.5)
  block(g, m.wood, 0, (h + b) * 0.5, -0.004, wd - 0.018, b - h, depth - 0.018)
  mapped(face, paint, 0, (h + b) * 0.5, 0.001, wd - 0.026, b - h, pixels, 210, 210)
  frame(face, m.gold, 0, (h + b) * 0.5, 0.003, wd - 0.033, b - h - 0.018, 0.008, 0.012)
  for (const s of sides) {
    const side = group(g, s * wd * 0.5, 0, 0, s * Q)
    block(side, m.dark, 0, (b + h) / 2, -0.012, depth - 0.025, b - h, 0.021)
    frame(side, m.gold, 0, (b + h) / 2, 0.002, depth - 0.065, b - h - 0.053, 0.009, 0.012)
    if (n === 2420 || desk || little) {
      block(side, m.ivory, 0, (b + h) / 2, 0.003, depth * 0.66, (b - h) * 0.68, 0.01)
      mapped(
        side,
        paint,
        0,
        (b + h) / 2,
        0.009,
        depth * 0.65,
        (b - h) * 0.67,
        n === 2420
          ? [42, 73, 67, 73, 67, 133, 42, 133]
          : desk
            ? [50, 86, 69, 86, 69, 101, 50, 101]
            : [53, 44, 74, 44, 74, 54, 53, 54],
        210,
        210,
      )
    }
    for (const dir of sides) {
      const x = s * (W / 2 - 0.03),
        z = dir * (r - 0.027)
      if (n === 2427 || n >= 2444) {
        turn(
          g,
          m.gold,
          [
            [0.041, 0],
            [0.054, 0.026],
            [0.037, 0.043],
            [0.048, h * 0.55],
            [0.048, h + 0.013],
          ],
          x,
          0,
          z,
        )
      } else {
        const points = [
          [x, 0, z],
          [x - s * 0.018, h * 0.25, z],
          [x, h * 0.85, z],
          [x - s * 0.016, h, z],
          [x - s * 0.02, h + 0.033, z],
        ]
        curve(g, m.wood, points, little ? 0.014 : 0.022)
        curve(
          g,
          m.gold,
          points.map(([x, y, z]) => [x, y, z + dir * (little ? 0.014 : 0.022)]),
          0.004,
        )
        turn(
          g,
          m.gold,
          [
            [0.021, 0],
            [0.024, 0.011],
            [0.016, 0.047],
            [0.017, 0.06],
          ],
          x,
          0,
          z,
        )
      }
      contact(g, 0.058, 0.052, x, z)
    }
    if (!box) {
      block(g, m.gold, s * (wd * 0.5 - 0.012), (b + h) / 2, r, 0.011, b - h, 0.014)
      rosette(g, m.gold, s * (wd * 0.5 - 0.015), b - 0.047, r + 0.007, 0.024)
    }
  }
  if (box) {
    block(g, m.wood, 0, h - 0.026, 0, W, 0.058, D)
    mapped(g, paint, 0, h - 0.037, r + 0.002, W, 0.074, [49, 93, 156, 93, 155, 107, 49, 107], 210, 210)
  }
  if (little) {
    block(g, m.wood, 0, 0.361, 0, W - 0.049, 0.024, D - 0.046)
    block(g, m.gold, 0, 0.37, r - 0.022, W - 0.049, 0.008, 0.011)
  }
  if (carlin) {
    block(face, m.dark, 0, h - 0.022, -0.061, 0.395, 0.059, 0.128)
    block(face, m.gold, 0, h - 0.049, 0.003, 0.4, 0.012, 0.019)
  }
  for (const y of [h, b]) block(g, m.gold, 0, y, 0, wd + 0.002, 0.014, depth + 0.005)
  block(g, top ? m.stone : m.wood, 0, (H + b) / 2, 0, wd, H - b, depth)
  if (n === 2420 || little || desk) {
    block(g, m.gold, 0, H - 0.025, -r + 0.007, W, 0.041, 0.009)
    for (const s of sides) block(g, m.gold, s * (W / 2 - 0.006), H - 0.025, 0, 0.009, 0.04, D)
  }
  if (n === 2420 || n === 2427)
    for (let k = 0; k < 23; k++)
      bead(face, m.gold, ((k - 11) * W) / 24, b - 0.011, 0.011, 0.006, 0.006, 0.005)
}
// Project the measured round tabletop onto a disk. In the museum plate
// it is seen from above, with both axes foreshortened differently.
function tea(g, m, w, paint) {
  const d = w.diameter,
    h = w.height
  const top = new T.CircleGeometry(d * 0.5, 96)
  const uv = top.attributes.uv
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (24 + uv.getX(i) * 162) / 210, 1 - (9 + 117 * (1 - uv.getY(i))) / 210)
  add(g, top, paint, 0, h, 0).rotation.x = -Q
  turn(
    g,
    m.gold,
    [
      [0, h - 0.049],
      [0.388, h - 0.049],
      [0.399, h - 0.042],
      [0.399, h - 0.034],
      [0.396, h - 0.009],
      [0.4, h - 0.009],
      [0.4, h - 0.001],
      [0.393, h - 0.001],
    ],
    0,
    0,
    0,
    72,
  )
  turn(g, m.wood, [
    [0.075, 0.033],
    [0.082, 0.083],
    [0.043, 0.169],
    [0.034, 0.42],
    [0.041, 0.61],
    [0.09, 0.694],
    [0.15, 0.739],
    [0.18, h - 0.048],
  ])
  for (const y of [0.098, 0.182, 0.586, 0.634])
    turn(g, m.gold, [
      [0.034, y],
      [0.057, y + 0.012],
      [0.055, y + 0.023],
      [0.036, y + 0.033],
    ])
  for (let j = 0; j < 3; j++) {
    const b = group(g, 0, 0, 0, (j * 2 * Math.PI) / 3)
    curve(
      b,
      m.wood,
      [
        [0, 0.21, 0],
        [0, 0.128, 0.143],
        [0, 0.062, 0.251],
        [0, 0.045, 0.334],
      ],
      0.027,
    )
    curve(
      b,
      m.gold,
      [
        [0, 0.237, 0],
        [0, 0.155, 0.143],
        [0, 0.089, 0.251],
        [0, 0.072, 0.334],
      ],
      0.007,
    )
    bead(b, m.gold, 0, 0.037, 0.334, 0.027, 0.037, 0.04)
    contact(b, 0.072, 0.061, 0, 0.334)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    block(g, m.gold, 0.398 * Math.sin(a), h - 0.024, 0.398 * Math.cos(a), 0.005, 0.035, 0.005)
  }
}
function seat(g, m, w, paint) {
  const sofa = w.id === 2457,
    W = w.fw,
    H = w.height,
    D = w.depth
  const silk = sofa ? m.silk : m.ivory
  const y = 0.441
  for (const s of sides) {
    for (const t of sides) {
      const x = (W / 2 - 0.063) * s,
        z = (D / 2 - 0.058) * t
      turn(
        g,
        m.gold,
        [
          [0.019, 0],
          [0.022, 0.044],
          [0.033, y - 0.11],
          [0.029, y - 0.04],
          [0.037, y],
        ],
        x,
        0,
        z,
      )
      contact(g, 0.073, 0.073, x, z)
    }
    const x = s * (W * 0.5 - 0.043)
    curve(
      g,
      m.gold,
      [
        [x, 0.37, D * 0.36],
        [x, 0.611, D * 0.37],
        [x, 0.65, D * 0.29],
        [x, 0.64, -D * 0.21],
        [x * 0.85, 0.695, -D * 0.4],
      ],
      0.024,
    )
    bead(g, silk, x, 0.655, 0, 0.046, 0.039, D * 0.32)
  }
  block(g, m.gold, 0, 0.382, 0, W, 0.076, D - 0.04)
  if (sofa) {
    block(g, m.silk, 0, 0.456, 0, W - 0.064, 0.138, D - 0.038)
    block(g, m.gold, 0, 0.707, -0.327, W - 0.075, 0.568, 0.095)
    mapped(g, paint, 0, 0.71, -0.277, W - 0.11, 0.535, [22, 21, 183, 21, 185, 105, 21, 105], 190, 190)
    mapped(
      g,
      paint,
      0,
      0.455,
      D / 2 - 0.017,
      W - 0.063,
      0.116,
      [14, 124, 183, 124, 183, 137, 14, 137],
      190,
      190,
    )
  } else {
    bead(g, silk, 0, y, 0, W * 0.492, 0.091, D * 0.486)
    bead(g, m.gold, 0, H * 0.72, -D * 0.392, W * 0.443, H * 0.28, 0.051)
    bead(g, silk, 0, H * 0.72, -D * 0.367, W * 0.405, H * 0.26, 0.056)
    const disc = new T.CircleGeometry(1, 36)
    const uv = disc.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        ((w.id === 2452 ? 30 : 20) + uv.getX(i) * (w.id === 2452 ? 56 : 65)) / 190,
        1 - ((w.id === 2452 ? 57 : 19) + (w.id === 2452 ? 40 : 54) * (1 - uv.getY(i))) / 190,
      )
    paint.color.set(0xfbe3b2)
    add(g, disc, paint, 0, H * 0.73, -D * 0.367 + 0.058).scale.set(W * 0.359, H * 0.227, 1)
  }
}

// The clocks and the biscuit figures have irregular profiles. The
// vertices follow the individual photograph in a normalized square.
const contours = {
  2421: [
    68, 3, 119, 3, 131, 13, 124, 27, 151, 40, 153, 63, 136, 77, 128, 89, 127, 144, 140, 155, 111, 159, 101,
    176, 83, 176, 74, 162, 51, 155, 58, 143, 60, 84, 29, 67, 24, 40, 60, 28, 56, 14,
  ],
  2428: [
    92, 20, 114, 27, 111, 44, 123, 53, 142, 70, 136, 107, 114, 125, 118, 149, 103, 183, 78, 180, 75, 152, 66,
    123, 54, 110, 51, 73, 68, 55,
  ],
  2443: [
    96, 15, 106, 21, 109, 29, 113, 38, 133, 43, 138, 60, 148, 69, 154, 98, 139, 106, 140, 116, 119, 126, 128,
    133, 112, 139, 101, 156, 102, 167, 98, 172, 90, 168, 87, 154, 72, 147, 75, 134, 72, 114, 57, 111, 63, 106,
    41, 102, 34, 98, 42, 69, 58, 59, 60, 43, 75, 47, 93, 49, 95, 33, 85, 29,
  ],
  2445: [
    16, 178, 20, 150, 35, 124, 59, 118, 64, 108, 59, 91, 63, 72, 82, 55, 84, 32, 91, 20, 107, 31, 115, 45,
    119, 68, 125, 80, 119, 116, 146, 122, 160, 142, 170, 154, 170, 178,
  ],
  2462: [
    90, 13, 96, 13, 98, 23, 105, 27, 106, 38, 99, 41, 99, 48, 115, 52, 120, 66, 131, 75, 143, 78, 142, 101,
    134, 111, 124, 119, 123, 145, 110, 156, 99, 161, 106, 175, 96, 182, 82, 175, 90, 161, 69, 149, 66, 119,
    52, 110, 45, 99, 46, 79, 58, 75, 67, 62, 72, 51, 88, 49, 87, 42, 80, 38, 82, 28, 89, 23,
  ],
  2463: [
    91, 13, 96, 13, 99, 24, 105, 29, 104, 39, 97, 47, 111, 52, 117, 64, 130, 75, 143, 79, 142, 101, 126, 115,
    123, 144, 110, 155, 99, 159, 106, 173, 95, 179, 81, 173, 90, 158, 72, 148, 66, 119, 53, 111, 44, 98, 45,
    79, 59, 75, 72, 54, 89, 51, 89, 42, 82, 38, 82, 29, 89, 24,
  ],
  2438: [
    96, 29, 108, 34, 106, 48, 121, 54, 131, 84, 127, 101, 127, 123, 151, 128, 156, 155, 141, 174, 103, 179,
    60, 174, 60, 163, 88, 152, 83, 133, 83, 101, 74, 76, 92, 53, 98, 50,
  ],
  2466: [
    82, 16, 102, 16, 113, 29, 111, 53, 136, 65, 165, 92, 148, 120, 114, 129, 107, 142, 118, 153, 115, 164, 76,
    164, 75, 154, 84, 143, 75, 128, 52, 119, 21, 96, 31, 80, 54, 69, 82, 55,
  ],
}
// Radii at successive heights in the paired plates. The UV projection uses
// only the body of each vessel. Handles remain a separate gilt casting.
const bachelier = [
  [11, 178],
  [13, 174],
  [13, 168],
  [8, 164],
  [6, 155],
  [7, 151],
  [16, 143],
  [20, 133],
  [24, 120],
  [26, 98],
  [27, 74],
  [29, 54],
  [22, 51],
  [18, 43],
  [12, 38],
  [6, 37],
  [5, 32],
  [0, 21],
]
const covered = [
  [21, 177],
  [22, 165],
  [14, 161],
  [13, 149],
  [21, 141],
  [26, 129],
  [30, 116],
  [31, 96],
  [27, 87],
  [21, 68],
  [22, 63],
  [31, 60],
  [26, 53],
  [15, 43],
  [5, 41],
  [4, 30],
  [0, 23],
]
const pots = {
  2446: [54, 35, bachelier],
  2447: [139, 35, bachelier],
  2458: [52, 38, covered],
  2459: [139, 38, covered],
  2442: [
    95,
    78,
    [
      [39, 174],
      [43, 162],
      [39, 149],
      [20, 143],
      [19, 131],
      [29, 124],
      [33, 114],
      [44, 103],
      [51, 85],
      [54, 68],
      [50, 54],
      [37, 46],
      [23, 33],
      [8, 30],
      [6, 24],
      [0, 22],
    ],
  ],
}
function fired(g, w, m, paint) {
  const [axis, half, profile] = pots[w.id]
  const tall = w.id === 2446 || w.id === 2447,
    ewer = w.id === 2442
  const D = w.depth ?? w.fw,
    H = w.height,
    R = 0.5 * w.fw
  const xScale = R / half,
    yScale = H / (profile[0][1] - profile.at(-1)[1])
  const body = turn(
    g,
    paint,
    profile.map(([r, y]) => [r * xScale, (profile[0][1] - y) * yScale]),
    0,
    0,
    0,
    48,
  )
  const { position, uv } = body.geometry.attributes
  for (let j = 0; j < position.count; j++) {
    const u = position.getX(j) / xScale,
      v = position.getY(j) / yScale
    uv.setXY(j, (axis + u * 0.96) / 190, 1 - (profile[0][1] - v) / 190)
  }
  body.scale.z = Math.min(1, D / w.fw)
  for (const s of sides) {
    const points = tall
      ? [
          [0.52, 0.8],
          [0.7, 0.87],
          [0.92, 0.86],
          [0.96, 0.795],
          [0.81, 0.69],
          [0.76, 0.6],
        ]
      : ewer
        ? [
            [0.52, 0.8],
            [0.79, 0.88],
            [0.95, 0.843],
            [0.906, 0.748],
            [0.848, 0.623],
            [0.62, 0.565],
          ]
        : [
            [0.5, 0.69],
            [0.71, 0.737],
            [0.91, 0.68],
            [0.957, 0.55],
            [0.85, 0.4],
            [0.56, 0.29],
          ]
    curve(
      g,
      m.gold,
      points.map(([x, y]) => [s * x * R, H * y, 0]),
      R * 0.049,
    )
    rosette(g, m.gold, s * R * (tall ? 0.79 : 0.78), H * (tall ? 0.82 : ewer ? 0.79 : 0.675), 0.005, R * 0.15)
  }
  for (const [r, y] of tall
    ? [
        [0.38, 0.071],
        [0.755, 0.507],
        [0.81, 0.785],
      ]
    : ewer
      ? [
          [0.56, 0.13],
          [0.69, 0.755],
        ]
      : [
          [0.58, 0.08],
          [0.54, 0.274],
          [0.82, 0.76],
        ]) {
    turn(
      g,
      m.gold,
      [
        [r * R * 0.931, y * H - 0.007],
        [r * R, y * H - 0.0025],
        [r * R, y * H + 0.0025],
        [r * R * 0.931, y * H + 0.007],
      ],
      0,
      0,
      0,
      44,
    ).scale.z = body.scale.z
  }
}
// OA 10556 is a square Kangxi bottle with a French mount.
function square(g, w, m, paint) {
  const large = w.id === 2464
  const r = w.fw * 0.4
  const [x1, x2] = large ? [65, 122] : [30, 72]
  block(g, m.aqua, 0, 0.215, 0, 2 * r, 0.25, 2 * r)
  for (let i = 0; i < 4; i++) {
    const side = group(g, 0, 0, 0, i * Q)
    mapped(side, paint, 0, 0.215, r + 0.0005, 2 * r, 0.25, [x1, 62, x2, 62, x2, 149, x1, 149], 190, 190)
    for (const s of sides) block(side, m.gold, s * r * 0.98, 0.215, r, 0.002, 0.247, 0.003)
  }
  for (const [width, y, h] of [
    [1, 0.037, 0.024],
    [0.91, 0.069, 0.05],
    [0.89, 0.349, 0.027],
    [0.98, 0.366, 0.02],
  ]) {
    block(g, m.gold, 0, y, 0, w.fw * width, h, w.fw * width)
  }
  for (const s of sides) for (const t of sides) bead(g, m.gold, s * r, 0.016, t * r, 0.014, 0.016, 0.014)
  turn(g, m.gold, [
    [0.073, 0.368],
    [0.062, 0.384],
    [0.051, 0.394],
    [0.022, 0.401],
    [0.02, 0.423],
    [0, 0.45],
  ])
}
function porcelain(g, w, m, paint) {
  const n = w.id,
    wid = w.fw,
    H = w.height
  const china = n === 2467 || n === 2468
  const gilt = n === 2431 || n === 2432
  const aqua = n >= 2424 && n <= 2426
  const skin = gilt ? m.gold : m.aqua
  const r = (w.diameter ?? w.depth ?? wid) * 0.49
  const profile = china
    ? [
        [0.53, 0.239],
        [0.72, 0.27],
        [0.9, 0.64],
        [0.84, 0.73],
      ]
    : [
        [0.27, 0.225],
        [0.58, 0.346],
        [0.88, 0.476],
        [0.96, 0.59],
        [0.91, 0.657],
        [0.82, 0.681],
        [0.85, 0.73],
      ]
  const lo = profile[0][1],
    hi = profile[profile.length - 1][1]
  const lathe = (material, points) =>
    turn(
      g,
      material,
      points.map(([a, h]) => [a * r, h * H]),
      0,
      0,
      0,
      32,
    )
  lathe(m.gold, [
    [0.66, 0],
    [0.68, 0.046],
    [0.5, 0.063],
    [0.32, lo * 0.71],
    [0.43, lo - 0.021],
    [0.38, lo + 0.012],
  ])
  lathe(skin, profile)
  for (const [width, y] of [profile[0], profile.at(-1)])
    lathe(m.gold, [
      [width, y - 0.018],
      [width + 0.065, y],
      [width + 0.047, y + 0.024],
      [width - 0.05, y + 0.027],
    ])
  const rim = profile.at(-1)[0]
  lathe(skin, [
    [rim, hi],
    [rim * 0.99, hi + 0.039],
    [rim * 0.86, 0.871],
    [0.22, 0.916],
    [0.17, 0.956],
    [0, 0.982],
  ])
  lathe(m.gold, [
    [rim + 0.056, hi + 0.029],
    [rim + 0.059, hi + 0.056],
    [rim * 0.83, hi + 0.067],
  ])
  bead(g, m.gold, 0, H * 0.958, 0, r * 0.153, H * 0.042, r * 0.153)

  // The polychrome flower panel in the OA 10939 plate is shared between
  // the two side vessels. The other catalogue plate is monochrome.
  if (aqua) {
    const geo = new T.CircleGeometry(1, 32),
      uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.382 + 0.199 * uv.getX(i), 0.404 + 0.116 * uv.getY(i))
    add(g, geo, paint, 0, 0.52 * H, 0.959 * r).scale.set(0.52 * r, 0.087 * H, 1)
  }
  if (gilt || aqua) {
    for (let j = 0; j < 2; j++) {
      const y = 0.49 + j * 0.153
      const rad = 0.955
      lathe(m.gold, [
        [rad - 0.065, y - 0.012],
        [rad + 0.017, y - 0.008],
        [rad + 0.017, y + 0.009],
        [rad - 0.07, y + 0.014],
      ])
    }
  }

  for (const s of sides) {
    const R = wid * 0.478
    curve(
      g,
      m.gold,
      [
        [s * r * 0.79, H * 0.718, 0],
        [s * R * 0.944, H * 0.805, 0],
        [s * R, H * 0.681, 0],
        [s * r * 0.846, H * 0.49, 0],
      ],
      Math.min(0.013, r * 0.069),
    )
    bead(g, m.gold, s * R * 0.955, H * 0.78, 0, r * 0.097, r * 0.136, r * 0.09)
  }
  if (china)
    for (const s of sides)
      for (const t of sides) {
        curve(
          g,
          m.gold,
          [
            [s * r * 0.693, 0, t * r * 0.585],
            [s * r * 0.567, H * 0.13, t * r * 0.44],
            [s * r * 0.6, H * 0.29, t * r * 0.5],
          ],
          0.011,
        )
      }
  if (gilt)
    for (let j = 0; j < 5; j++) {
      const y = 0.653
      curve(
        g,
        m.gold,
        Array.from({ length: 7 }, (_, i) => {
          const a = ((j + i / 6) * Math.PI * 2) / 5
          return [
            r * 0.92 * Math.sin(a),
            H * (y - 0.091 * Math.sin((Math.PI * i) / 6)),
            r * 0.92 * Math.cos(a),
          ]
        }),
        0.0055,
        7,
      )
    }
}
function light(g, m, w) {
  const W = w.fw,
    H = w.height,
    n = w.id
  const stand = n === 2435 || n === 2436,
    five = n === 2422 || n === 2423
  const z = stand ? 0 : n >= 2450 ? -0.025 : -(w.depth ?? 0.22) * 0.415
  const base = group(g, 0, 0, z)
  turn(base, m.gold, [
    [0.004, 0],
    [0.013, H * 0.08],
    [0.021, H * 0.247],
    [0.042, H * 0.43],
    [0.021, H * 0.62],
    [0.013, H * 0.86],
    [0.002, H],
  ])
  if (stand)
    turn(base, m.gold, [
      [0.072, 0],
      [0.074, 0.012],
      [0.049, 0.035],
      [0.022, 0.069],
    ])
  const count = five ? 5 : 3
  const tip = five ? 0.54 : n >= 2469 ? 0.759 : 0.853
  for (let i = 0; i < count; i++) {
    const t = (2 * i + 1 - count) / (count - 1),
      x = t * (W * 0.5 - 0.025)
    const d = stand ? 0.059 * Math.cos(t * Math.PI) : w.depth * (0.87 - 0.343 * Math.abs(t))
    const h = H * (tip - (1 - Math.cos(Math.PI * t)) * 0.069)
    curve(
      base,
      m.gold,
      [
        [0, H * 0.331, 0.01],
        [x * 0.66, H * 0.319, d * 0.43],
        [x, H * 0.36, d * 0.953],
        [x, h - 0.045, d],
      ],
      0.012,
    )
    turn(
      base,
      m.gold,
      [
        [0.007, -0.048],
        [0.018, -0.032],
        [0.035, -0.026],
        [0.034, -0.019],
        [0.015, -0.01],
        [0.022, 0.007],
        [0.023, 0.031],
        [0, 0.031],
      ],
      x,
      h,
      d,
      12,
    )
    bead(base, m.gold, x * 0.75, H * 0.326, d * 0.59, 0.016, 0.03, 0.015)
  }
  for (let j = 0; j < 4; j++) rosette(base, m.gold, 0, H * (0.27 + j * 0.16), 0.025, 0.025)
  if (five)
    for (const s of sides)
      curve(
        base,
        m.gold,
        [
          [s * 0.059, H * 0.55, 0.014],
          [s * 0.032, H * 0.763, 0.006],
          [0, H, 0],
        ],
        0.006,
      )
}
export function rothschildObject(scene, w, texture) {
  const id = w.id,
    g = new T.Group(),
    m = rothschildFinish(texture),
    W = w.fw,
    H = w.height
  const print = (n = id) =>
    mat({
      map: texture('/art/' + n + '.jpg', n === 2433 || n === 2456 ? 1500 : 840),
    })
  if (plates[id]) joinery(g, w, m, print())
  else if (id === 2440) tea(g, m, w, print())
  else if (id === 2457 || (id >= 2452 && id <= 2455)) seat(g, m, w, print())
  else if (id === 2433 || id === 2456) {
    block(g, m.dark, 0, H * 0.5, 0, W, H, 0.018)
    const sheet = mapped(
      g,
      print(),
      0,
      H / 2,
      0.012,
      W,
      H,
      id === 2433 ? [20, 9, 192, 10, 190, 202, 19, 202] : [15, 10, 194, 10, 190, 197, 17, 197],
      210,
      210,
    )
    const P = sheet.geometry.attributes.position
    for (let j = 0; j < P.count; j++) P.setZ(j, 0.003 * Math.sin(P.getX(j) * 36) * Math.cos(P.getY(j) * 0.76))
  } else if (contours[id]) {
    const porcelain = id === 2438 || id === 2466
    relief(
      g,
      w,
      print(),
      [190, 190, contours[id]],
      w.depth ?? 0.12,
      porcelain ? m.ivory : id === 2445 ? m.dark : m.gold,
    )
    if (id === 2445) {
      for (const y of [0.017, 0.091, 0.151, 0.201])
        block(g, m.gold, 0, y, 0, W - 0.014, 0.008, w.depth - 0.002)
      for (const s of sides) {
        const x = s * 0.252
        curve(
          g,
          m.gold,
          [
            [s * 0.109, 0.303, 0],
            [x, 0.282, 0],
            [s * 0.298, 0.361, 0.009],
            [s * 0.309, 0.404, 0],
          ],
          0.01,
        )
        bead(g, m.gold, s * 0.309, 0.411, 0, 0.024, 0.03, 0.024)
      }
    }
    if (id === 2445 || porcelain) contact(g, W * 0.6, w.depth * 0.56)
  } else if (id === 2448 || id === 2449) {
    block(g, m.black, 0, H * 0.5, 0, 0.279, H - 0.052, w.depth * 0.894)
    for (const y of [0.079, H - 0.099]) {
      block(g, m.black, 0, y, 0, W, 0.152, w.depth)
      frame(g, m.gold, 0, y, 0.14, W - 0.032, 0.141, 0.008, 0.01)
    }
    for (const s of sides) block(g, m.gold, s * 0.131, H / 2, 0.123, 0.007, H - 0.294, 0.009)
    const front = print()
    front.color.set(0xd7b274)
    const p = id === 2448 ? [60, 65, 97, 66, 91, 153, 64, 152] : [65, 65, 107, 65, 104, 153, 70, 153]
    mapped(g, front, 0, H * 0.5, w.depth * 0.448, 0.246, H - 0.288, p, 190, 190)
    rosette(g, m.gold, 0, 1.014, 0.135, 0.065)
    contact(g, 0.304, 0.267)
  } else if ([2422, 2423, 2429, 2430, 2435, 2436, 2450, 2451, 2469, 2470].includes(id)) light(g, m, w)
  else if (pots[id]) fired(g, w, m, print())
  else if (id === 2464 || id === 2465) square(g, w, m, print())
  else porcelain(g, w, m, id >= 2424 && id <= 2426 ? print(2424) : null)
  if ([2424, 2425, 2426, 2431, 2432, 2442, 2446, 2447, 2458, 2459, 2464, 2465, 2467, 2468].includes(id))
    contact(g, W * 0.42, W * 0.39)
  batch(g, Object.values(m))
  g.position.set(w.x, w.foot, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
