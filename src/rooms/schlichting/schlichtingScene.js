import * as T from 'three'
import { group, add, batch, mat } from '../../core/scene.js'
import { frame, block, panel } from '../ramesside/ramessideScene.js'
import { bead, turn, curve, crop, rosette } from '../rocaille/rocaille.js'
import { relief, contact } from '../../shared/cabinetRelief.js'
import { schlichtingOrigin, schlichtingCuts, rohanTarget, rohanSites } from './schlichting.js'
import { schlichtingFinish } from './schlichtingFinish.js'

const [X, Z] = schlichtingOrigin,
  q = Math.PI / 2,
  sides = [-1, 1]
function merge(g, m) {
  batch(
    g,
    Object.values(m).filter((a) => a?.isMaterial && !a.transparent),
  )
}
function windowBay(g, m, z, angle) {
  const b = group(g, 0, 0, z, angle)
  block(b, m.plaster, 0, 2.08, -0.074, 5.93, 4.16, 0.14)
  frame(b, m.shade, 0, 1.838, 0.032, 2.206, 3.33, 0.085, 0.08)
  frame(b, m.ivory, 0, 1.838, 0.093, 2.21, 3.33, 0.047, 0.07)
  for (const s of sides) {
    const door = group(b, 0.55 * s, 0, 0.047)
    block(door, m.ivory, 0, 1.782, 0, 1.093, 3.374, 0.038)
    frame(door, m.shade, 0, 0.469, 0.031, 0.85, 0.546, 0.014, 0.02)
    block(door, m.plaster, 0, 0.468, 0.025, 0.786, 0.496, 0.017)
    frame(door, m.plaster, 0, 2.126, 0.036, 0.926, 2.53, 0.041, 0.047)
    for (let k = 0; k < 3; k++) panel(door, k === 2 ? m.sky : m.day, 0, 1.275 + k * 0.85, 0.046, 0.924, 0.827)
    block(door, m.gold, -0.48 * s, 1.197, 0.08, 0.021, 0.33, 0.018)
    bead(door, m.gold, -0.48 * s, 1.188, 0.11, 0.034)
  }
  for (const s of sides) block(b, m.ivory, s * 1.241, 1.877, 0.129, 0.174, 3.75, 0.246)
  block(b, m.ivory, 0, 3.606, 0.121, 2.64, 0.125, 0.24)
  block(b, m.shade, 0, 0.092, 0.073, 5.448, 0.184, 0.124)
}
function bay(g, m, side, a, b, kind = 'panel') {
  const w = b - a,
    mid = (b + a) / 2
  const h = group(g, side * 1.303, 0, mid, -side * q)
  const high = kind === 'porcelain' ? 0.72 : kind === 'furniture' ? 0.212 : 0.516
  const top = 3.378,
    span = top - high
  block(h, m.plaster, 0, 2.094, -0.916, w, 4.188, 0.126)
  block(h, m.ivory, 0, 0.069, -0.448, w, 0.138, 0.897)
  block(h, m.plaster, 0, high / 2, -0.415, w, high, 0.83)
  block(h, m.plaster, 0, 3.772, -0.411, w, 4.17 - top, 0.822)
  block(h, m.shade, 0, high - 0.022, -0.008, w, 0.009, 0.023)
  block(h, m.shade, 0, top + 0.024, -0.008, w, 0.009, 0.023)
  for (const s of sides) {
    block(h, m.plaster, s * (w / 2 - 0.069), 1.83, -0.396, 0.135, 3.39, 0.797)
    block(h, m.ivory, s * (w / 2 - 0.067), 1.839, 0.008, 0.021, 3.376, 0.014)
    block(h, m.shade, s * (w / 2 - 0.122), 1.839, 0.003, 0.012, 3.376, 0.007)
  }
  if (kind === 'panel') {
    block(h, m.plaster, 0, 1.919, -0.072, w - 0.263, 2.93, 0.092)
    frame(h, m.ivory, 0, 1.957, -0.014, w - 0.434, 2.5, 0.032, 0.026)
    frame(h, m.shade, 0, 1.957, -0.012, w - 0.512, 2.419, 0.008, 0.012)
    return
  }
  block(h, m.plaster, 0, (high + top) / 2, -0.842, w - 0.243, span, 0.026)
  panel(h, m.moss, 0, (high + top) / 2, -0.825, w - 0.252, span)
  for (const s of sides) {
    panel(h, m.silk, s * (w / 2 - 0.141), high + span * 0.5, -0.424, 0.806, span).rotation.y = -s * q
    for (let k = 0; k < 19; k++)
      bead(
        h,
        m.bronze,
        s * (w / 2 - 0.154),
        high + 0.09 + (k * (span - 0.18)) / 18,
        -0.046,
        0.013,
        0.011,
        0.016,
      )
  }
  for (let j = 0; j < Math.floor(w / 0.132) - 2; j++)
    bead(h, m.lamp, -w / 2 + 0.211 + 0.132 * j, top - 0.015, -0.068, 0.023, 0.012, 0.018)
  const n = kind === 'porcelain' ? 1 : Math.max(1, Math.round((w - 0.254) / 1.162))
  for (let k = 1; k < n; k++)
    block(h, m.edge, (w - 0.26) * (k / n - 0.5), high + span / 2, -0.013, 0.006, span, 0.009)
  if (kind === 'porcelain') {
    block(h, m.lite, 0, 1.487, -0.664, 1.016, 0.021, 0.318)
    block(h, m.edge, 0, 1.487, -0.504, 1.022, 0.015, 0.006)
    for (const s of sides) block(h, m.bronze, 0.456 * s, 1.466, -0.736, 0.029, 0.043, 0.162)
  }
  const front = panel(h, m.glass, 0, high + span * 0.5, -0.007, w - 0.245, span)
  // The transparent pane must never swallow a curatorial pick.
  front.raycast = () => {}
  front.renderOrder = 2
}
function lintel(g, m, z, length, x = 0, angle = 0) {
  const a = group(g, x, 0, z, angle)
  block(a, m.plaster, 0, 3.897, 0, length, 0.587, 0.42)
  block(a, m.shade, 0, 3.572, 0, length, 0.055, 0.438)
  block(a, m.ivory, 0, 3.607, 0, length, 0.061, 0.471)
  for (const s of sides) {
    block(a, m.plaster, s * (length * 0.5 - 0.065), 1.808, 0, 0.13, 3.619, 0.407)
    block(a, m.ivory, s * (length * 0.5 - 0.066), 0.066, 0, 0.156, 0.132, 0.417)
    block(a, m.ivory, s * (length * 0.5 - 0.066), 3.492, 0, 0.147, 0.093, 0.426)
  }
}
export function schlichtingRoom(scene, cuts, texture) {
  for (const [x, z, w, d] of schlichtingCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = new T.Group(),
    m = schlichtingFinish(texture)
  Object.assign(m, {
    edge: mat({ color: 0x78817a }),
    day: mat({ color: 0xf0f6ff }),
    sky: mat({ color: 0xfffffa }),
    lamp: mat({ color: 0xffefb9 }),
    lite: mat({ color: 0xbabfa9 }),
  })
  panel(g, m.floor, 0, 0.025, 6.944, 4.838, 13.871).rotation.x = -q
  panel(g, m.plaster, 0, 4.171, 6.944, 5.91, 13.89).rotation.x = q
  windowBay(g, m, 0.14, 0)
  windowBay(g, m, 13.731, Math.PI)
  for (const side of sides) {
    bay(g, m, side, 0.155, 2.716)
    lintel(g, m, 3.564, 1.766, side * 1.414, q)
    for (const z of [2.717, 4.421]) block(g, m.plaster, side * 1.842, 1.845, z, 1.053, 3.69, 0.056)
    for (const [i, y, x, w] of [
      [0, 4.039, 1.281, 0.141],
      [1, 3.929, 1.317, 0.124],
      [2, 3.969, 1.304, 0.145],
      [3, 4.101, 1.228, 0.16],
    ]) {
      block(g, i % 2 ? m.ivory : m.plaster, x * side, y, 7.008, w, 0.069, 13.401)
    }
    if (side === 1) for (const z of [0.25, 13.59]) block(g, m.ivory, 0, 4.043, z, 2.57, 0.124, 0.152)
    for (const z of [1.382, 5.418, 7.771, 9.517, 12.766]) {
      const light = group(g, side * 0.849, 3.986, z)
      block(light, m.ivory, 0, 0.082, 0, 0.179, 0.229, 0.212)
      add(light, new T.CylinderGeometry(0.065, 0.068, 0.092, 18), m.dark, 0, -0.061, 0)
      add(light, new T.CylinderGeometry(0.054, 0.056, 0.006, 18), m.lamp, 0, -0.108, 0)
    }
  }
  bay(g, m, -1, 4.424, 6.559, 'porcelain')
  bay(g, m, -1, 6.559, 8.479)
  bay(g, m, -1, 8.479, 11.304)
  bay(g, m, 1, 4.424, 7.175)
  bay(g, m, 1, 7.175, 11.304, 'furniture')
  lintel(g, m, 11.235, 2.389)
  block(g, m.plaster, -2.355, 2.021, 12.474, 0.28, 4.061, 2.53)
  block(g, m.plaster, 0, 3.918, 11.324, 4.629, 0.521, 0.373)
  for (const s of sides) {
    block(g, m.plaster, s * 1.518, 1.825, 11.317, 0.8, 3.65, 0.145)
    block(g, m.ivory, s * 1.518, 0.075, 11.317, 0.812, 0.15, 0.188)
  }
  merge(g, m)
  service(g, m)
  g.position.set(X, 0, Z)
  scene.add(g)
}

// Lathed, recessed well of OA 7195. Apply the photographed face in polar
// projection, avoiding a flat floating rectangle at the rim.
function plate(g, m, image) {
  const profile = [
    [0, 0],
    [0.045, 0.001],
    [0.074, 0.004],
    [0.085, 0.006],
    [0.093, 0.013],
    [0.1, 0.02],
    [0.114, 0.024],
    [0.122, 0.026],
  ]
  const geo = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    72,
  )
  const { uv, position: p } = geo.attributes
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * 3.685, 0.496 - p.getZ(i) * 3.64)
  image.side = T.DoubleSide
  const b = group(g, 0, 1.212, -0.011)
  b.rotation.x = q
  add(b, geo, image)
  turn(
    b,
    m.china,
    [
      [0, -0.015],
      [0.065, -0.013],
      [0.085, -0.006],
      [0.1, 0.009],
      [0.12, 0.021],
      [0.122, 0.026],
    ],
    0,
    0,
    0,
    64,
  )
  add(b, new T.TorusGeometry(0.1216, 0.0012, 6, 72), m.gold, 0, 0.026, 0).rotation.x = q
}
function smallTable(g, m) {
  const b = group(g, 0, 0.212, 0)
  for (let i = 0; i < 4; i++) {
    const a = group(b, 0, 0, 0, (Math.PI * (i + 0.5)) / 2)
    curve(
      a,
      m.wood,
      [
        [0, 0, 0.196],
        [0, 0.114, 0.16],
        [0, 0.262, 0.166],
        [0, 0.61, 0.166],
      ],
      0.012,
    )
    for (const [y, z] of [
      [0.014, 0.192],
      [0.245, 0.165],
      [0.612, 0.166],
    ]) {
      turn(
        a,
        m.gold,
        [
          [0.012, 0],
          [0.017, 0.008],
          [0.014, 0.017],
          [0.015, 0.026],
        ],
        0,
        y - 0.011,
        z,
      )
    }
  }
  for (const y of [0.24, 0.728]) {
    const r = y > 0.5 ? 0.19 : 0.172
    turn(b, m.wood, [
      [0, y - 0.024],
      [r, y - 0.024],
      [r, y],
      [0, y],
    ])
    turn(b, m.china, [
      [r - 0.005, y],
      [r - 0.005, y + 0.009],
      [0, y + 0.009],
    ])
    for (const off of [-0.02, 0.012])
      turn(b, m.gold, [
        [r, y + off],
        [r + 0.003, y + off + 0.004],
        [r, y + off + 0.007],
      ])
  }
  turn(b, m.wood, [
    [0.174, 0.615],
    [0.181, 0.626],
    [0.181, 0.699],
    [0.19, 0.709],
  ])
  for (const y of [0.615, 0.631, 0.691, 0.71, 0.761])
    turn(b, m.gold, [
      [0.181, y],
      [0.19, y + 0.003],
      [0.19, y + 0.008],
    ])
  for (let i = 0; i < 60; i++) {
    const part = group(b, 0, 0, 0, (i * Math.PI) / 30)
    block(part, m.gold, 0, 0.752, 0.187, 0.005, 0.025, 0.004)
    bead(part, m.gold, 0, 0.662 + 0.016 * Math.cos((i * Math.PI) / 5), 0.181, 0.011, 0.005, 0.004)
  }
  contact(g, 0.21, 0.187, 0, 0, 0.212)
}
function lacquer(g, m, image) {
  const b = group(g, 0, 0.212, 0)
  block(b, m.wood, 0, 0.553, 0, 1.725, 0.589, 0.386)
  for (const s of sides) {
    for (const t of sides) {
      const leg = group(b, 0.839 * s, 0, t * 0.159)
      turn(leg, m.dark, [
        [0.018, 0.025],
        [0.032, 0.181],
        [0.04, 0.23],
        [0.042, 0.264],
      ])
      turn(leg, m.gold, [
        [0.018, 0],
        [0.021, 0.046],
        [0.017, 0.051],
      ])
      turn(leg, m.gold, [
        [0.043, 0.216],
        [0.048, 0.23],
        [0.041, 0.261],
      ])
    }
    turn(
      b,
      m.dark,
      [
        [0.082, 0.261],
        [0.09, 0.302],
        [0.09, 0.865],
        [0.081, 0.9],
      ],
      s * 0.823,
    )
    for (const y of [0.265, 0.485, 0.674, 0.858]) {
      turn(
        b,
        m.gold,
        [
          [0.092, y],
          [0.095, y + 0.009],
          [0.092, y + 0.018],
        ],
        s * 0.823,
      )
    }
  }
  for (const y of [0.262, 0.296, 0.86, 0.901]) block(b, m.gold, 0, y, 0, 1.781, 0.015, 0.44)
  block(b, m.dark, 0, 0.932, 0, 1.84, 0.062, 0.465)
  const geo = new T.PlaneGeometry(1.79, 0.652)
  crop(geo, 0.061, 0.194, 0.745, 0.476)
  add(b, geo, image, 0, 0.594, 0.224)
  for (const s of sides)
    for (const x of [0.252, 0.645]) {
      block(b, m.gold, s * x, 0.553, 0.229, 0.011, 0.518, 0.011)
    }
  for (const y of [0.296, 0.796, 0.859]) block(b, m.gold, 0, y, 0.231, 1.713, 0.011, 0.007)
  for (const x of [-0.835, -0.666, 0.666, 0.835]) rosette(b, m.gold, x, 0.798, 0.23, 0.035)
  contact(g, 0.963, 0.234, 0, 0, 0.213)
}
function giltFrame(g, m, image) {
  const b = group(g, 0, 1.542, 0)
  // The frame is hollow. Leave the lining visible through it.
  for (const [r, w, d] of [
    [0, 0.082, 0.04],
    [0.072, 0.008, 0.064],
    [-0.008, 0.009, 0.046],
  ]) {
    frame(b, m.gold, 0, 0.288, 0.012, 0.53 + r * 2, 0.422 + r * 2, w, d)
  }
  const outer = [
    28, 79, 40, 74, 35, 62, 55, 69, 70, 56, 65, 40, 90, 47, 97, 30, 110, 20, 129, 18, 146, 29, 151, 48, 169,
    43, 164, 58, 183, 63, 196, 58, 208, 78, 210, 222, 28, 222,
  ]
  const hole = [51, 102, 188, 102, 188, 201, 51, 201]
  relief(b, { width: 0.695, height: 0.789 }, image, [240, 240, outer, hole], 0.069, m.bronze)
  for (const s of sides) {
    curve(
      b,
      m.gold,
      [
        [0, 0.593, 0.042],
        [0.081 * s, 0.66, 0.049],
        [0.085 * s, 0.748, 0.029],
        [0, 0.779, 0.04],
      ],
      0.009,
    )
    for (let i = 0; i < 14; i++) bead(b, m.gold, 0.327 * s, 0.049 + i * 0.037, 0.036, 0.006, 0.009, 0.006)
  }
}
function clock(g, m, image) {
  const b = group(g, 0, 1.175, 0)
  // Individual silhouette and base traced in the museum plate.
  turn(b, m.bronze, [
    [0, 0],
    [0.105, 0.007],
    [0.11, 0.019],
    [0.085, 0.034],
    [0.084, 0.137],
    [0.09, 0.15],
    [0, 0.156],
  ])
  bead(b, m.blue, 0, 0.349, -0.008, 0.063, 0.071, 0.068)
  const profile = [
    46, 235, 50, 212, 54, 198, 54, 161, 60, 149, 65, 137, 52, 122, 51, 111, 67, 96, 77, 97, 78, 81, 84, 75,
    77, 63, 83, 48, 92, 42, 94, 25, 105, 23, 112, 32, 106, 46, 116, 61, 115, 72, 124, 82, 124, 103, 141, 112,
    136, 118, 146, 120, 137, 132, 126, 131, 126, 150, 132, 154, 134, 207, 143, 232, 132, 235, 108, 235, 87,
    238, 58, 236,
  ]
  relief(b, { width: 0.243, height: 0.535 }, image, [188, 250, profile], 0.125, m.gold)
  contact(g, 0.127, 0.091, 0, 0, 1.176)
}
function shellBowl(g, m) {
  const b = group(g, 0, 1.175, 0)
  b.scale.z = 0.69
  turn(b, m.bronze, [
    [0, 0.008],
    [0.076, 0.008],
    [0.086, 0.019],
    [0.063, 0.03],
    [0.065, 0.042],
    [0, 0.042],
  ])
  turn(
    b,
    m.blue,
    [
      [0.044, 0.024],
      [0.088, 0.046],
      [0.109, 0.076],
      [0.122, 0.117],
      [0.116, 0.127],
      [0.086, 0.147],
      [0.024, 0.155],
      [0, 0.155],
    ],
    0,
    0,
    0,
    48,
  )
  for (let i = 0; i < 40; i++) {
    const a = group(b, 0, 0, 0, (i * Math.PI) / 20)
    curve(
      a,
      m.blue,
      [
        [0, 0.034, 0.063],
        [0.008, 0.069, 0.104],
        [0.023, 0.116, 0.12],
      ],
      0.003,
      6,
    )
  }
  turn(
    b,
    m.gold,
    [
      [0.12, 0.11],
      [0.125, 0.116],
      [0.122, 0.124],
      [0.114, 0.126],
    ],
    0,
    0,
    0,
    48,
  )
  bead(b, m.blue, 0, 0.176, 0, 0.025, 0.024, 0.02)
  for (const s of sides)
    for (const t of sides) bead(b, m.gold, s * 0.065, 0.014, t * 0.046, 0.009, 0.014, 0.009)
  contact(g, 0.094, 0.086, 0, 0, 1.176)
}
export function schlichtingObject(scene, w, texture) {
  const g = new T.Group(),
    m = schlichtingFinish(texture)
  const image = () => m.photo('/art/' + w.id + 's.jpg', w.id === 2557 ? 0xfff4d9 : 0xffffff)
  if (w.id === 2557 || w.id === 2558) {
    const sketch =
      w.id === 2557
        ? [
            157,
            250,
            [
              30, 240, 33, 224, 47, 221, 47, 154, 54, 141, 43, 140, 39, 122, 34, 113, 41, 89, 67, 74, 68, 60,
              76, 40, 88, 33, 101, 37, 104, 52, 96, 73, 111, 83, 118, 107, 116, 118, 127, 131, 123, 157, 112,
              166, 108, 207, 104, 220, 116, 223, 116, 240,
            ],
          ]
        : [
            240,
            205,
            [
              57, 188, 60, 167, 75, 154, 62, 138, 66, 127, 60, 121, 75, 107, 87, 113, 84, 98, 94, 82, 106, 70,
              102, 56, 111, 46, 119, 48, 121, 33, 132, 30, 144, 39, 143, 53, 153, 66, 155, 84, 175, 94, 165,
              106, 175, 113, 166, 133, 168, 148, 183, 131, 192, 126, 201, 131, 194, 143, 188, 152, 198, 163,
              195, 179, 151, 191, 137, 197, 91, 197,
            ],
          ]
    const b = group(g, 0, 1.498, 0)
    relief(b, w, image(), sketch, w.depth * 0.76, m.china)
    contact(g, w.width * 0.52, w.depth * 0.54, 0, 0, 1.498)
  } else if (w.id === 2559) plate(g, m, image())
  else if (w.id === 2560) giltFrame(g, m, image())
  else if (w.id === 2561) smallTable(g, m)
  else if (w.id === 2562) lacquer(g, m, image())
  else if (w.id === 2563) clock(g, m, image())
  else if (w.id === 2564) shellBowl(g, m)
  merge(g, m)
  g.position.set(w.x, 0, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (!o.isMesh) return
    if (o.material.transparent) {
      o.raycast = () => {}
      return
    }
    o.userData.art = w.id
    hits.push(o)
  })
  return hits
}

// Register the visible decoration of each group member directly against the
// 2019 gallery view. These are intentionally not individual accession targets.
function service(g, m) {
  const paint = m.photo('/rooms/291810.jpg')
  paint.side = T.DoubleSide
  for (const [cx, cy, sx, sy, offset, dy] of rohanSites) {
    const link = rohanTarget(offset, dy)
    const p = group(g, link.x - X, link.y, link.z - Z, q)
    const geo = new T.LatheGeometry(
      [
        [0, 0],
        [0.074, 0.002],
        [0.09, 0.011],
        [0.103, 0.02],
        [0.12, 0.024],
        [0.123, 0.026],
      ].map(([x, y]) => new T.Vector2(x, y)),
      48,
    )
    const { uv, position: v } = geo.attributes
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i) / 0.246,
        y = v.getZ(i) / 0.246
      uv.setXY(i, (cx + sx * x) / 950, 1 - (cy + sy * y - 4 * x) / 500)
    }
    const disc = add(p, geo, paint)
    disc.rotation.x = q
    disc.userData.roomCase = link
    const band = add(p, new T.TorusGeometry(0.122, 0.0022, 6, 48), m.gold, 0, 0, 0.026)
    band.userData.roomCase = link
    const foot = add(p, new T.CylinderGeometry(0.087, 0.084, 0.021, 32), m.china, 0, 0, -0.012)
    foot.rotation.x = q
    foot.userData.roomCase = link
  }
}
