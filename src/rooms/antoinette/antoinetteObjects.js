import * as T from 'three'
import { add, group } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { turn, bead, curve, crop } from '../rocaille/rocaille.js'
import { relief } from '../../shared/cabinetRelief.js'
import { base } from './antoinette.js'
const q = Math.PI / 2,
  sides = [-1, 1]
// Centroids and radii expressed in a 200 by 200 normalization of each
// catalogue plate. R 761 is the parrot, second from the left in the group.
const fields = {
  2581: [100, 104, 82, 92],
  2582: [75, 70, 20, 32],
  2583: [98.9, 100, 58, 81],
  2584: [100, 99.4, 85.8, 85.5],
  2585: [101, 99, 81, 61],
  2586: [105, 112, 85, 55],
  2587: [100, 104, 84, 72],
  2593: [102, 99, 83, 77],
  2594: [102, 110, 86, 65],
  2595: [100, 107, 78, 59],
  2597: [100, 97, 80, 84],
}
const image = (m, id) => m.picture('/art/' + id + 's.jpg')
function foot(g, m, x, y, z, r, h) {
  turn(
    g,
    m,
    [
      [0, 0],
      [r, 0],
      [r * 0.94, h * 0.22],
      [r * 0.51, h * 0.66],
      [r * 0.9, h],
      [0, h],
    ],
    x,
    y,
    z,
  )
}
function handle(g, m, x, y, width, height, r = 0.003) {
  for (const s of sides) {
    const a = group(g, s * x, y, 0, s < 0 ? Math.PI : 0)
    curve(
      a,
      m,
      [
        [0, 0, 0],
        [width * 0.77, height * 0.09, 0],
        [width, height * 0.53, 0],
        [width * 0.8, height, 0],
        [-width * 0.02, height * 0.84, 0],
      ],
      r,
    )
  }
}
function dish(g, m, w) {
  const id = w.id,
    stand = id === 2597,
    a = group(g, stand ? 0.196 : 0, stand ? -0.017 : 0, 0)
  if (!stand) a.rotation.x = id === 2593 ? 1.415 : q
  const [cx, cy, rx, ry] = fields[id],
    rad = (w.diameter || w.width) / 2,
    ryM = (w.diameter || w.depth) / 2,
    h = w.height || 0.026
  const k = stand ? 0.036 : h - 0.006
  const shell = turn(
    a,
    image(m, id),
    [
      [0, 0],
      [0.38, 0.01],
      [0.61, 0.062],
      [0.73, 0.224],
      [0.81, 0.672],
      [0.94, 0.927],
      [1, 1],
    ].map(([r, y]) => [r * rad, y * k]),
    0,
    0,
    0,
    96,
  )
  const { position: p, uv } = shell.geometry.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / rad,
      z = p.getZ(i) / rad,
      t = Math.atan2(x, z),
      r = Math.hypot(x, z)
    uv.setXY(i, (cx + rx * x) / 200, 1 - (cy + ry * z) / 200)
    const scale =
      1 -
      (id === 2595 || id === 2593 || stand ? 0.033 * (1 + Math.cos(t * (id === 2593 ? 8 : 10))) * r ** 5 : 0)
    p.setX(i, x * rad * scale)
    p.setZ(i, z * ryM * scale)
  }
  shell.geometry.computeVertexNormals()
  turn(
    a,
    m.china,
    [
      [0, -0.008],
      [rad * 0.54, -0.009],
      [rad * 0.76, 0.002],
      [rad * 0.86, k * 0.54],
      [rad * 0.936, k - 0.003],
    ],
    0,
    0,
    0,
    64,
  ).scale.z = ryM / rad
  const ring = add(a, new T.TorusGeometry(rad * 0.988, 0.0013, 7, 72), m.gold, 0, k, 0)
  ring.rotation.x = q
  ring.scale.y = ryM / rad
  if (stand) foot(g, m.china, 0.196, -0.044, 0, 0.127, 0.022)
  else {
    const shade = add(g, new T.CircleGeometry(1, 48), m.umber, -0.012, -0.021, -0.038)
    shade.scale.set(rad * 1.032, ryM * 1.018, 1)
  }
}
// Lathed porcelain bodies. Map the front from the straight-on photograph,
// preserving the undecorated inside lip and modelling the gilded scrolls.
const wares = {
  2588: [106, 111, 52, 40],
  2589: [101, 106, 63, 45],
  2590: [105, 108, 64, 43],
  2591: [95, 126, 67, 35],
  2592: [98, 101, 57, 40],
  2596: [101, 90, 48, 51],
}
function ceramic(g, m, w) {
  const id = w.id,
    ornate = id === 2592 || id === 2596,
    bowl = id === 2591,
    lid = id === 2588 || id === 2596,
    radius = w.diameter / 2 || 0.126,
    k = (w.depth || w.diameter) / (2 * radius),
    h = w.height
  const b = group(g, 0, -h / 2, 0),
    offset = ornate ? 0.255 : 0
  const profile = ornate
    ? [
        [0, 0.248],
        [0.482, 0.27],
        [0.883, 0.366],
        [1, 0.508],
        [0.938, 0.684],
        [0.876, 0.768],
        [0.91, 0.793],
      ]
    : bowl
      ? [
          [0, 0.026],
          [0.418, 0.021],
          [0.431, 0.117],
          [0.72, 0.336],
          [0.944, 0.682],
          [1, 0.951],
          [0.971, 0.998],
        ]
      : [
          [0, 0],
          [0.617, 0.005],
          [0.733, 0.056],
          [0.643, 0.117],
          [0.91, 0.195],
          [0.91, 0.599],
          [0.993, 0.903],
          [1, 0.953],
          [0.944, 1],
        ].map(([x, y]) => [x, y * (lid ? 0.786 : 1)])
  if (ornate && !lid) profile.splice(4, 3, [0.876, 0.909], [0.946, 0.978], [0.952, 1])
  if (lid) profile.push([0.967, 0.799], [0.885, 0.823], [0.46, 0.916], [0.212, 0.931], [0, 0.947])
  const top = lid ? 0.795 : 1,
    mesh = turn(
      b,
      image(m, id),
      profile.map(([r, f]) => [r * radius, f * h]),
      0,
      0,
      0,
      56,
    )
  mesh.scale.z = k
  const { position: p, uv } = mesh.geometry.attributes,
    [cx, cy, rx, ry] = wares[id]
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / radius,
      t = p.getY(i) / h
    uv.setXY(
      i,
      (cx + rx * x * 0.978) / 200,
      1 - (cy + ry * (1 - (2 * (t - offset)) / ((lid ? 0.924 : 1) - offset))) / 200,
    )
  }
  for (const [r, y] of [
    [0.95, top],
    [0.9, ornate ? 0.428 : 0.185],
  ]) {
    const band = add(b, new T.TorusGeometry(radius * r, 0.0014, 6, 54), m.gold, 0, y * h, 0)
    band.rotation.x = q
    band.scale.y = k
  }
  if (lid) {
    bead(b, m.gold, 0, h * 0.949, 0, h * 0.062)
    if (ornate)
      for (let j = 0; j < 8; j++) {
        const a = group(b, 0, 0, 0, (j * q) / 2)
        bead(a, m.gold, 0.013, h * 0.914, 0, 0.012, 0.007, 0.005)
      }
  } else
    turn(
      b,
      m.china,
      [
        [0, h * 0.351],
        [radius * 0.76, h * 0.554],
        [radius * 0.94, h * 0.996],
      ],
      0,
      0,
      0,
      48,
    ).scale.z = k
  if (ornate) {
    for (let s of sides)
      for (let t of sides) {
        const x = s * 0.067,
          z = t * 0.056
        foot(b, m.gold, x, 0, z, 0.014, 0.02)
        curve(
          b,
          m.china,
          [
            [x, 0.011, z],
            [x * 0.906, 0.023, z * 0.972],
            [x * 0.641, h * 0.32, z * 0.759],
            [x, h * 0.402, z],
          ],
          0.011,
        )
        curve(
          b,
          m.gold,
          [
            [x, 0.005, z],
            [x * 0.651, 0.041, z],
            [x * 0.8, 0.071, z],
          ],
          0.0038,
        )
      }
    handle(b, m.gold, radius * 0.911, h * 0.48, w.width / 2 - radius * 0.934, h * 0.28, 0.0059)
  } else if (id === 2589 || id === 2590)
    handle(b, m.china, radius * 0.93, h * 0.684, radius * 0.31, h * 0.196, 0.0047)
}
function trunk(g, m, w) {
  const timber = m.walnut
  block(g, timber, 0, -0.027, 0, 0.82, 0.169, 0.485)
  block(g, m.leather, 0, 0.061, 0, 0.798, 0.016, 0.469)
  for (const s of sides) {
    block(g, m.metal, 0, 0.011 * s - 0.043, 0.244, 0.812, 0.003, 0.004)
    block(g, m.metal, 0.39 * s, -0.018, 0.245, 0.037, 0.181, 0.008)
    block(g, m.gold, s * 0.409, -0.022, 0, 0.005, 0.153, 0.029)
    bead(g, m.gold, s * 0.323, -0.011, 0.252, 0.008)
  }
  frame(g, m.metal, 0, -0.011, 0.252, 0.094, 0.061, 0.008, 0.004)
  block(g, m.dark, 0, -0.006, 0.255, 0.008, 0.02, 0.003)
  const lid = group(g, 0, 0.29, -0.335)
  lid.rotation.x = -0.118
  block(lid, m.walnut, 0, 0, 0, 0.816, 0.455, 0.066)
  frame(lid, m.gold, 0, 0, 0.035, 0.782, 0.425, 0.009, 0.004)
  // The recesses in the open case and their lining are documented
  // together. The rectangular mirror is a separate mesh and target.
  const inside = panel(lid, image(m, w.id), 0, 0, 0.036, 0.784, 0.416)
  crop(inside.geometry, 0.26, 0.094, 0.482, 0.305)
  for (let i = 0; i < 7; i++) {
    const x = -0.302 + i * 0.098
    for (let j = 0; j < 2; j++) {
      const z = -0.142 + 0.091 * j
      block(g, m.leather, x, 0.077, z, 0.091, 0.024, 0.088)
      turn(
        g,
        m.silver,
        [
          [0.027, 0],
          [0.026, 0.026],
          [0.014, 0.038],
          [0.014, 0.052],
        ],
        x,
        0.077,
        z,
        12,
      )
      bead(g, m.gold, x, 0.132, z, 0.018, 0.009, 0.016)
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = 0.023 - j * 0.129
    turn(
      g,
      m.china,
      [
        [0.047, 0],
        [0.054, 0.008],
        [0.034, 0.013],
        [0.026, 0.018],
        [0.034, 0.079],
        [0.03, 0.078],
        [0.024, 0.019],
        [0, 0.017],
      ],
      x,
      0.075,
      0.092,
      24,
    )
    turn(
      g,
      m.gold,
      [
        [0.034, 0],
        [0.034, 0.002],
      ],
      x,
      0.152,
      0.092,
      24,
    )
  }
}
function ewer(g, m) {
  const b = group(g, 0, -0.11, 0)
  turn(
    b,
    m.silver,
    [
      [0, 0],
      [0.046, 0],
      [0.041, 0.008],
      [0.022, 0.018],
      [0.018, 0.043],
      [0.041, 0.066],
      [0.055, 0.098],
      [0.053, 0.123],
      [0.03, 0.15],
      [0.019, 0.164],
      [0.018, 0.197],
      [0.031, 0.207],
      [0.023, 0.209],
      [0.01, 0.205],
      [0.011, 0.168],
      [0, 0.133],
    ],
    0,
    0,
    0,
    54,
  )
  curve(
    b,
    m.silver,
    [
      [-0.015, 0.191, 0],
      [-0.069, 0.2, 0],
      [-0.081, 0.169, 0],
      [-0.059, 0.092, 0],
      [-0.031, 0.092, 0],
    ],
    0.0041,
  )
  bead(b, m.gold, 0.013, 0.21, 0, 0.012, 0.011, 0.012)
  block(b, m.silver, 0.034, 0.205, 0, 0.046, 0.005, 0.021).rotation.z = 0.221
}
function lidded(g, m) {
  turn(
    g,
    m.silver,
    [
      [0, -0.045],
      [0.063, -0.045],
      [0.076, -0.041],
      [0.08, -0.027],
      [0.08, 0.002],
      [0.085, 0.004],
      [0.079, 0.006],
      [0.071, 0.025],
      [0.056, 0.034],
      [0, 0.036],
    ],
    0,
    0,
    0,
    48,
  )
  for (const s of sides) {
    bead(g, m.silver, s * 0.013, 0.042, 0, 0.016, 0.01, 0.008)
    bead(g, m.silver, s * 0.004, 0.052, 0, 0.005)
  }
  handle(g, m.silver, 0.079, -0.026, 0.024, 0.032)
}
export function displayObject(g, m, w) {
  if (fields[w.id]) dish(g, m, w)
  else if (wares[w.id]) ceramic(g, m, w)
  else if (w.id === 2598) trunk(g, m, w)
  else if (w.id === 2599) ewer(g, m)
  else if (w.id === 2600) lidded(g, m)
  else if (w.id === 2601) {
    turn(
      g,
      m.silver,
      [
        [0, -0.005],
        [0.0725, -0.006],
        [0.0725, 0.003],
        [0.068, 0.006],
        [0.068, 0.002],
        [0, 0.002],
      ],
      0,
      0,
      0,
      60,
    )
    const b = group(g, 0.058, 0, 0.04, -0.55)
    turn(
      b,
      m.china,
      [
        [0.006, 0],
        [0.008, 0.012],
        [0.005, 0.057],
        [0.01, 0.084],
        [0.007, 0.101],
      ],
      0,
      0,
      0,
      12,
    ).rotation.z = -q
  } else {
    g.rotation.x = -0.118
    block(g, m.silver, 0, 0, 0.024, 0.163, 0.268, 0.006)
    panel(g, m.glass, 0, 0, 0.031, 0.161, 0.268)
    frame(g, m.gold, 0, 0, 0.029, 0.161, 0.268, 0.006, 0.011)
  }
}

// Outlines in normalized catalogue photographs. The two 8A objects open
// the same vitrine records while their relative order remains unresolved.
const silhouettes = [
  [
    49, 189, 48, 170, 64, 128, 58, 126, 58, 119, 51, 100, 48, 96, 51, 80, 58, 67, 65, 64, 68, 53, 74, 47, 84,
    44, 88, 31, 96, 26, 106, 27, 114, 31, 113, 41, 111, 46, 122, 58, 131, 61, 132, 73, 137, 76, 137, 91, 142,
    94, 141, 149, 149, 155, 148, 188,
  ],
  [
    64, 182, 74, 176, 89, 174, 91, 164, 78, 155, 53, 145, 37, 133, 34, 121, 40, 115, 38, 101, 50, 94, 71, 92,
    82, 85, 77, 78, 83, 71, 76, 66, 70, 48, 71, 32, 79, 28, 84, 22, 96, 18, 121, 17, 135, 23, 136, 36, 130,
    48, 134, 67, 125, 72, 131, 80, 122, 87, 146, 97, 160, 112, 165, 123, 159, 142, 134, 153, 110, 160, 109,
    174, 129, 180, 128, 188, 91, 191, 66, 187,
  ],
]
export function accessories(g, m, i) {
  if (i < 2) {
    const h = i ? 0.4 : 0.72
    const b = group(g, 0, -h / 2, 0)
    relief(
      b,
      { width: i ? 0.245 : 0.345, height: h },
      m.picture('/objects/' + (i ? 'cl010117025' : 'cl010104954') + '.jpg'),
      [200, 200, silhouettes[i]],
      i ? 0.092 : 0.151,
      m.china,
    )
    return
  }
  if (i === 2) {
    for (const x of [-0.145, 0]) {
      const a = group(g, x, -0.079, x === 0 ? 0 : 0.012)
      turn(a, m.china, [
        [0, 0],
        [0.065, 0.006],
        [0.067, 0.014],
        [0.031, 0.013],
        [0.029, 0.016],
        [0.036, 0.081],
        [0.032, 0.081],
        [0.028, 0.022],
        [0, 0.018],
      ])
      for (const y of [0.036, 0.068])
        turn(a, m.gold, [
          [0.035, y],
          [0.035, y + 0.002],
        ])
      handle(a, m.china, 0.032, 0.034, 0.018, 0.041, 0.0027)
    }
    for (const [x, r, h] of [
      [0.354, 0.038, 0.126],
      [0.485, 0.03, 0.066],
      [-0.305, 0.053, 0.071],
    ]) {
      turn(
        g,
        x < 0 ? m.silver : m.china,
        [
          [0, 0],
          [r, 0],
          [r, h],
          [r * 0.943, h + 0.006],
          [0, h + 0.011],
        ],
        x,
        -0.079,
        0,
      )
      bead(g, m.gold, x, h - 0.065, 0, 0.007, 0.007, 0.009)
    }
    const cup = group(g, 0.512, -0.079, 0.062)
    foot(cup, m.china, 0, 0, 0, 0.013, 0.024)
    turn(cup, m.china, [
      [0, 0.018],
      [0.019, 0.03],
      [0.022, 0.045],
      [0.019, 0.044],
      [0, 0.027],
    ]).scale.z = 0.68
  } else {
    for (const [x, z, r, h] of [
      [0, 0, 0.042, 0.135],
      [0.18, 0.064, 0.035, 0.056],
      [0.258, 0.056, 0.035, 0.056],
    ]) {
      turn(
        g,
        m.silver,
        [
          [0, 0],
          [r * 0.96, 0],
          [r, h * 0.83],
          [r * 0.935, h],
          [0, h],
        ],
        x,
        -0.081,
        z,
      )
      if (!x) {
        bead(g, m.silver, 0, 0.054, 0, 0.016, 0.006, 0.014)
        turn(
          g,
          m.dark,
          [
            [0.007, 0],
            [0.01, 0.027],
            [0.008, 0.058],
            [0.011, 0.086],
            [0, 0.09],
          ],
          -0.037,
          0.007,
          0,
        ).rotation.z = q
      }
    }
  }
}
