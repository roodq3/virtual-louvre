import { add, group, mat, plane } from '../../core/scene.js'
import * as T from 'three'
import { profiledObject } from '../../shared/profiledObject.js'
import { grisaille, meynierOrigin } from './meynier.js'
// Profile coordinates on 120 × 150 plate grids. Several objects face
// away from the visitor in the dated installation photographs.
const profiles = {
  2001: [
    0,
    0xc59673,
    [
      [8, 48, 54, 0.14],
      [15, 45, 55, 0.19],
      [24, 48, 54, 0.15],
      [29, 42, 57, 0.25],
      [38, 42, 53, 0.22],
      [40, 21, 54, 0.34],
      [45, 23, 51, 0.49],
      [53, 28, 49, 0.48],
      [62, 23, 57, 0.65],
      [65, 22, 87, 0.71],
      [76, 15, 104, 0.86],
      [89, 10, 110, 0.97],
      [103, 10, 108, 0.95],
      [122, 16, 99, 0.82],
      [136, 19, 96, 0.74],
      [139, 24, 90, 0.64],
    ],
  ],
  2002: [
    2,
    0xcaba9e,
    [
      [19, 59, 66, 0.115],
      [23, 58, 65, 0.14],
      [29, 59, 65, 0.11],
      [32, 51, 70, 0.24],
      [37, 45, 73, 0.35],
      [43, 48, 71, 0.29],
      [49, 52, 68, 0.29],
      [59, 50, 70, 0.35],
      [64, 44, 78, 0.56],
      [70, 34, 87, 0.77],
      [83, 24, 96, 0.94],
      [95, 23, 100, 0.99],
      [109, 27, 94, 0.9],
      [122, 34, 88, 0.69],
      [131, 36, 85, 0.61],
      [139, 36, 83, 0.6],
    ],
    [1, 17, 99, 17, 139],
  ],
  2003: [
    0,
    0xc29071,
    [
      [9, 58, 62, 0.09],
      [12, 55, 64, 0.14],
      [19, 56, 64, 0.15],
      [24, 54, 67, 0.18],
      [31, 51, 69, 0.25],
      [45, 54, 69, 0.23],
      [61, 52, 66, 0.26],
      [66, 51, 67, 0.32],
      [68, 41, 82, 0.45],
      [75, 44, 79, 0.57],
      [82, 37, 84, 0.74],
      [93, 36, 86, 0.93],
      [103, 40, 81, 0.83],
      [109, 46, 73, 0.73],
      [121, 45, 77, 0.81],
      [141, 40, 84, 0.96],
      [144, 44, 81, 0.94],
    ],
    [2, 35, 82, 7, 143],
  ],
  2004: [
    0,
    0xb97b5c,
    [
      [44, 56, 63, 0.3],
      [48, 49, 65, 0.47],
      [53, 47, 69, 0.52],
      [62, 49, 66, 0.51],
      [66, 50, 67, 0.49],
      [73, 43, 75, 0.82],
      [83, 40, 73, 0.83],
      [90, 45, 73, 0.68],
      [98, 40, 76, 0.85],
      [112, 37, 77, 0.99],
      [118, 39, 76, 0.94],
    ],
  ],
  2005: [
    0,
    0xb9a185,
    [
      [48, 43, 48, 0.13],
      [51, 38, 52, 0.39],
      [61, 32, 57, 0.72],
      [75, 28, 61, 0.95],
      [89, 26, 62, 1.0],
      [102, 28, 60, 0.94],
      [114, 32, 56, 0.76],
      [121, 37, 52, 0.45],
      [123, 41, 49, 0.18],
    ],
  ],
  2006: [
    0,
    0x867766,
    [
      [8, 55, 61, 0.12],
      [20, 54, 62, 0.18],
      [36, 53, 65, 0.25],
      [59, 42, 78, 0.75],
      [81, 36, 82, 1.0],
      [94, 39, 78, 0.83],
      [113, 47, 70, 0.52],
      [137, 56, 62, 0.12],
      [140, 58, 60, 0.05],
    ],
  ],
}
function clay(g, w, texture) {
  const id = w.id
  const sculpt = (h = 1, top = 0, width = 1, depth = 1) => {
    const p = group(g, 0, w.fh * (0.5 - top - h * 0.5), 0)
    profiledObject(p, { ...w, fh: w.fh * h, fw: w.fw * width, fd: w.fd * depth }, texture, profiles)
  }
  const part = (rows, fw, fh, fd, x, y, z, k = 0) => {
    profiledObject(group(g, x, y, z), { ...w, fw, fh, fd }, texture, { [id]: [k, profiles[id][1], rows] })
  }
  const tube = (pts, r, c) => {
    const line = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
    add(g, new T.TubeGeometry(line, 32, r, 12), mat({ color: c }))
  }
  const mouth = (x, y, z, r, tint) => {
    const lip = add(g, new T.TorusGeometry(r, 0.0035, 10, 42), mat({ color: tint }), x, y, z)
    lip.rotation.x = Math.PI / 2
    const well = add(g, new T.CircleGeometry(r, 40), mat({ color: 0x563c30 }), x, y - 0.0004, z)
    well.rotation.x = -Math.PI / 2
  }
  if (id === 2001) mouth(-0.047, 0.08, 0.022, 0.025, 0xddcab2)
  if (id === 2002) mouth(0, 0.146, 0.028, 0.031, 0xdbceb4)
  if (id === 2004) {
    // The loop and the articulated legs stand free of the body.
    sculpt(0.56, 0.247, 0.704)
    tube(
      [
        [0, 0.065, -0.003],
        [0, 0.083, -0.022],
        [0, 0.107, -0.021],
        [0, 0.12, 0.008],
        [0, 0.095, 0.006],
        [0, 0.065, 0.002],
      ],
      0.009,
      0x986747,
    )
    for (const a of [-1, 1]) {
      const u = a > 0 ? 62 : 54
      part(
        [
          [116, u - 4, u + 4, 0.9],
          [128, u - 3, u + 3, 0.71],
          [137, u - 3, u + 3, 0.55],
          [141, u - 3, u + 6, 0.96],
          [143, u - 2, u + 5, 0.98],
        ],
        0.015,
        0.057,
        0.025,
        a * 0.009,
        -0.1015,
        0.004,
      )
    }
    part(
      [
        [70, 75, 77, 0.38],
        [75, 71, 84, 0.94],
        [79, 76, 90, 0.98],
        [82, 80, 92, 0.92],
        [86, 82, 88, 0.68],
      ],
      0.034,
      0.033,
      0.02,
      0.034,
      0.002,
      0.013,
    )
    part(
      [
        [71, 43, 45, 0.64],
        [81, 36, 43, 0.95],
        [95, 35, 41, 0.82],
        [98, 38, 42, 0.63],
      ],
      0.017,
      0.055,
      0.021,
      -0.034,
      -0.015,
      0.01,
    )
    return
  }
  if (id === 2003) {
    sculpt(1, 0, 1, 0.79)
    tube(
      [
        [0, -0.035, -0.047],
        [0, 0.021, -0.087],
        [0, 0.147, -0.087],
        [0, 0.176, -0.061],
        [0, 0.151, -0.008],
      ],
      0.009,
      0x714c3b,
    )
    part(
      [
        [56, 76, 79, 0.52],
        [61, 74, 80, 0.88],
        [65, 75, 79, 0.61],
        [70, 70, 82, 0.92],
      ],
      0.025,
      0.046,
      0.022,
      0.04,
      0.043,
      0.001,
    )
  } else if (id === 2002) {
    sculpt()
    for (const s of [-1, 1]) {
      const u = s === 1 ? 82 : 39
      part(
        [
          [28, u - 2, u + 2, 0.36],
          [41, u - 3, u + 3, 0.8],
          [58, u - 3, u + 3, 0.89],
          [66, u - 4, u + 5, 1],
        ],
        0.025,
        0.129,
        0.061,
        s * 0.065,
        0.102,
        -0.03,
        2,
      )
    }
  } else {
    sculpt()
    if (id === 2001)
      tube(
        [
          [-0.023, 0.021, -0.044],
          [0.013, 0.072, -0.061],
          [0.047, 0.05, -0.051],
          [0.051, 0.014, -0.035],
        ],
        0.009,
        0x87664a,
      )
  }
}
export function meynierObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (w.ceiling) {
    const p = add(
      g,
      plane(4.58, 5.63),
      mat({
        map: texture('/art/1999.jpg', 1500),
        side: T.DoubleSide,
      }),
    )
    g.rotation.y = 0
    p.rotation.set(Math.PI / 2, 0, Math.PI)
  } else if (w.id === 2000) {
    g.position.set(meynierOrigin[0], 0, meynierOrigin[1])
    g.rotation.y = 0
    for (const [k, x, z, yaw, width] of grisaille) {
      const file = k ? '/views/cl010065700-' + k + '.jpg' : '/art/2000.jpg'
      add(g, plane(width, 0.65), mat({ map: texture(file, 1280) }), x, 4.179, z, yaw)
    }
  } else clay(g, w, texture)
  const hits = []
  g.traverse((m) => {
    if (m.isMesh) {
      m.userData.art = w.id
      hits.push(m)
    }
  })
  return hits
}
