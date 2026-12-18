import * as T from 'three'
import { add, group, mat, plane } from '../../core/scene.js'
import { profiledObject } from '../../shared/profiledObject.js'
import { heimOrigin, grisaille } from './heim.js'

// Plate coordinates use the 120 by 150 reference grid. All mesh
// dimensions are metres. Disjoint parts have their own surface profiles.
const profiles = {
  2009: [
    0,
    0xb69263,
    [
      [20, 53, 61, 0.18],
      [23, 46, 68, 0.44],
      [29, 50, 65, 0.42],
      [49, 51, 65, 0.38],
      [54, 47, 68, 0.47],
      [58, 26, 86, 0.54],
      [65, 22, 92, 0.62],
      [68, 26, 89, 0.65],
      [81, 22, 93, 0.84],
      [100, 16, 98, 1],
      [102, 21, 94, 0.966],
    ],
  ],
  2012: [
    0,
    0x422d25,
    [
      [10, 55, 63, 0.21],
      [14, 51, 68, 0.49],
      [32, 51, 68, 0.45],
      [36, 45, 73, 0.53],
      [44, 36, 81, 0.68],
      [52, 41, 77, 0.695],
      [67, 45, 74, 0.57],
      [73, 49, 70, 0.54],
      [78, 40, 78, 0.78],
      [109, 39, 80, 0.79],
      [127, 35, 84, 0.94],
      [138, 31, 87, 1],
      [140, 38, 81, 0.96],
    ],
  ],
  2013: [
    0,
    0xbe905e,
    [
      [7, 51, 57, 0.24],
      [10, 47, 61, 0.42],
      [17, 47, 65, 0.54],
      [25, 51, 63, 0.42],
      [28, 50, 70, 0.55],
      [33, 43, 79, 0.68],
      [47, 37, 91, 0.92],
      [62, 40, 94, 1],
      [80, 44, 93, 0.83],
      [100, 39, 90, 0.82],
      [120, 33, 83, 0.76],
      [124, 33, 73, 0.71],
      [137, 23, 79, 0.86],
      [142, 21, 85, 1],
    ],
    [2, 28, 96, 10, 146],
  ],
}
// Small modelled additions use baked vertex tones. The renderer has no
// global lights and the case light is immediately above the objects.
function terracotta(g) {
  const finish = mat({ vertexColors: true })
  const piece = (geometry, hex, x = 0, y = 0, z = 0) => {
    const normal = geometry.attributes.normal
    const color = new T.Color(hex),
      tones = []
    for (let i = 0; i < normal.count; i++) {
      const f =
        0.73 +
        0.27 * normal.getY(i) +
        0.13 * normal.getX(i) +
        0.17 * normal.getZ(i) +
        0.057 * Math.cos(37 * i)
      tones.push(f * color.r, f * color.g, f * color.b)
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
    return add(g, geometry, finish, x, y, z)
  }
  return {
    oval: (x, y, z, w, h, d, c) =>
      piece(new T.SphereGeometry(1, 20, 14).scale(w / 2, h / 2, d / 2), c, x, y, z),
    tube: (points, r, c) =>
      piece(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), 18, r, 10), c),
  }
}
function plough(g) {
  const { tube, oval } = terracotta(g)
  const buff = 0xc2a27c,
    earth = 0x89674c,
    dark = 0x714739
  const patch = new T.BoxGeometry(0.21, 0.006, 0.142, 18, 1, 12)
  const xyz = patch.attributes.position
  for (let i = 0; i < xyz.count; i++) {
    const x = xyz.getX(i),
      z = xyz.getZ(i)
    xyz.setX(i, x * (0.986 + 0.044 * Math.cos(161 * z)))
    xyz.setZ(i, z * (0.96 + 0.039 * Math.sin(x * 141) - 0.29 * Math.max(0, x * 10)))
  }
  add(g, patch, mat({ color: 0xad906d }), 0, -0.057, 0)
  for (const s of [-1, 1]) {
    const z = 0.045 * s
    oval(-0.029, 0.012, z, 0.105, 0.029, 0.027, buff)
    oval(-0.076, 0.026, z, 0.031, 0.04, 0.033, earth)
    oval(-0.089, 0.016, z, 0.032, 0.036, 0.019, buff).rotation.z = -0.343
    oval(-0.096, 0.002, z, 0.015, 0.012, 0.013, earth)
    for (const a of [-1, 1]) {
      const side = z + a * 0.012
      tube(
        [
          [-0.082, 0.031, side],
          [-0.093, 0.044, side + 0.006 * a],
          [-0.099, 0.046, side + 0.008 * a],
        ],
        0.0029,
        buff,
      )
      oval(-0.094, 0.022, side - a * 0.004, 0.006, 0.006, 0.004, dark)
      oval(-0.076, 0.037, side, 0.013, 0.008, 0.015, buff)
      for (const b of [-1, 1]) {
        const x = b === 1 ? 0.01 : -0.065,
          end = x + b * 0.01
        tube(
          [
            [x, 0.015, side],
            [x + b * 0.008, -0.002, side],
            [end, -0.027, side + a * 0.004],
            [end + b * 0.004, -0.05, side + a * 0.006],
          ],
          0.0057,
          buff,
        )
        oval(end + b * 0.004, -0.051, side + a * 0.006, 0.018, 0.007, 0.012, earth)
      }
    }
    for (const x of [-0.05, -0.041, -0.036]) oval(x, 0.018, z + 0.011, 0.004, 0.011, 0.003, dark)
  }
  tube(
    [
      [-0.073, 0.044, -0.066],
      [-0.072, 0.04, 0],
      [-0.072, 0.044, 0.066],
    ],
    0.0034,
    buff,
  )
  tube(
    [
      [-0.071, 0.039, 0],
      [0.012, 0.006, 0],
      [0.058, -0.045, 0],
    ],
    0.0033,
    earth,
  )
  tube(
    [
      [0.053, -0.045, 0],
      [0.057, 0.011, 0],
      [0.057, 0.032, 0],
    ],
    0.0028,
    buff,
  )
  oval(0.077, 0.001, 0, 0.028, 0.083, 0.029, buff).rotation.z = -0.17
  oval(0.084, 0.047, 0, 0.022, 0.026, 0.022, buff)
  oval(0.074, 0.045, 0, 0.012, 0.01, 0.011, earth)
  for (const s of [-1, 1]) {
    tube(
      [
        [0.08, 0.027, 0.011 * s],
        [0.074, 0.014, 0.023 * s],
        [0.057, 0.019, 0.002 * s],
      ],
      0.0038,
      buff,
    )
    tube(
      [
        [0.071, -0.023, s * 0.005],
        [0.069, -0.039, s * 0.007],
        [0.065, -0.052, s * 0.007],
      ],
      0.005,
      earth,
    )
  }
}
function clay(g, w, texture) {
  const { oval, tube } = terracotta(g)
  const part = (rows, fw, fh, fd, x, y, z, k = 0) => {
    profiledObject(group(g, x, y, z), { ...w, fw, fh, fd }, texture, { [w.id]: [k, 0xb88a62, rows] })
  }
  if (w.id === 2010) return plough(g)
  if (w.id === 2011) {
    // The open ends and the gap between the row of figures and the
    // kneading board can be seen in catalogue photographs 3, 4 and 5.
    const sand = 0xc69265
    part(
      [
        [82, 19, 110, 0.69],
        [88, 17, 112, 0.92],
        [115, 17, 113, 1],
        [119, 16, 113, 0.98],
      ],
      0.156,
      0.04,
      0.018,
      0.01,
      -0.024,
      0.022,
      7,
    )
    add(g, new T.BoxGeometry(0.158, 0.006, 0.05), mat({ color: sand }), 0.01, -0.006, 0)
    add(g, new T.BoxGeometry(0.168, 0.005, 0.06), mat({ color: 0xac8255 }), 0.003, -0.0435, 0)
    for (const [i, u] of [36, 56, 75, 95].entries()) {
      const x = -0.037 + i * 0.033
      part(
        [
          [40, u - 3, u + 2, 0.62],
          [45, u - 5, u + 4, 0.97],
          [56, u - 4, u + 4, 0.91],
          [62, u - 2, u + 2, 0.55],
          [66, u - 6, u + 6, 0.85],
          [77, u - 5, u + 5, 1],
          [82, u - 5, u + 4, 0.81],
        ],
        0.027,
        0.042,
        0.024,
        x,
        0.016,
        -0.009,
        7,
      )
      oval(x, -0.018, -0.019, 0.021, 0.054, 0.025, sand)
      oval(x, -0.001, 0.014, 0.027, 0.008, 0.017, 0xdeb480)
      for (const s of [-1, 1])
        tube(
          [
            [x + 0.008 * s, 0.011, -0.009],
            [x + 0.012 * s, 0.008, 0.004],
            [x + 0.006 * s, 0.002, 0.016],
          ],
          0.0034,
          sand,
        )
    }
    part(
      [
        [30, 11, 16, 0.65],
        [35, 9, 18, 1],
        [49, 10, 19, 0.91],
        [54, 12, 15, 0.71],
        [65, 9, 14, 0.88],
        [81, 8, 14, 1],
        [110, 10, 13, 0.73],
        [116, 9, 16, 0.9],
      ],
      0.024,
      0.089,
      0.022,
      -0.076,
      0,
      0,
      7,
    )
    tube(
      [
        [-0.072, 0.018, 0.007],
        [-0.061, 0.01, 0.012],
        [-0.05, 0.024, 0.007],
      ],
      0.0042,
      sand,
    )
    for (const s of [-1, 1])
      tube(
        [
          [-0.068, 0.029, 0],
          [-0.049, 0.024, 0.006 * s],
          [-0.043, 0.022, 0.008 * s],
        ],
        0.0019,
        0x946442,
      )
    return
  }
  if (w.id === 2009) {
    profiledObject(group(g, 0, 0.043, 0), { ...w, fh: 0.219 }, texture, profiles)
    for (const s of [-1, 1]) {
      const a = s < 0 ? 44 : 74
      part(
        [
          [103, a - 5, a + 5, 0.94],
          [109, a - 4, a + 4, 1],
          [123, a - 3, a + 4, 0.71],
          [131, a - 3, a + 4, 0.69],
          [133, a - 4, a + 4, 0.88],
        ],
        0.022,
        0.091,
        0.022,
        0.029 * s,
        -0.107,
        0,
      )
      oval(0.029 * s, -0.146, 0.004, 0.019, 0.013, 0.026, 0xbc966d)
    }
    return
  }
  profiledObject(g, w, texture, profiles)
  if (w.id === 2012)
    for (const s of [-1, 1]) {
      tube(
        [
          [s * 0.018, 0.04, 0],
          [s * 0.036, 0.054, 0.002],
          [s * 0.027, 0.071, 0.007],
          [s * 0.009, 0.087, 0.003],
        ],
        0.0064,
        0xcfaf92,
      )
      oval(s * 0.034, 0.051, 0, 0.015, 0.017, 0.015, 0x95765e)
      oval(s * 0.008, 0.087, 0.003, 0.015, 0.009, 0.012, 0xc4a486)
    }
}
export function heimObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (w.ceiling) {
    const geo = plane(w.width, w.height)
    const uv = geo.attributes.uv
    // INV 5301 carries a black photographic surround and frame on two
    // sides. Map only the canvas. The gilded frame has its own geometry.
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i),
        y = uv.getY(i)
      uv.setXY(i, (48 + x * 674) / 768, 1 - ((1 - y) * (513 - x * 6) + y * (118 - x * 5)) / 632)
    }
    const p = add(g, geo, mat({ map: texture('/art/2007.jpg', 1024), side: T.DoubleSide }))
    g.rotation.y = 0
    p.rotation.set(Math.PI / 2, 0, Math.PI)
  } else if (w.id === 2008) {
    g.position.set(heimOrigin[0], 0, heimOrigin[1])
    g.rotation.y = 0
    for (const [k, x, z, yaw, width] of grisaille) {
      const path = k ? '/views/' + w.ark + '-' + k + '.jpg' : '/art/2008.jpg'
      add(g, plane(width, 0.65), mat({ map: texture(path, 1500) }), x, 4.179, z, yaw)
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
