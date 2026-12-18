import * as T from 'three'
import { add, group, plane, mat } from '../../core/scene.js'
import { profiledObject } from '../../shared/profiledObject.js'
// Plate coordinates 120 x 150. The backs use the rear views from the same notices.
const bronze = 0x69674c
const profiles = {
  1975: [
    0,
    bronze,
    [
      [16, 41, 45, 0.15, -0.1],
      [18, 37, 49, 0.52, -0.1],
      [22, 35, 52, 0.66, -0.07],
      [26, 37, 53, 0.73],
      [31, 41, 55, 0.61],
      [34, 43, 65, 0.6],
      [39, 40, 67, 0.89],
      [45, 37, 69, 0.97],
      [51, 41, 74, 1],
      [59, 43, 79, 0.88],
      [71, 41, 78, 0.89],
      [83, 38, 79, 1],
      [95, 41, 78, 0.96],
      [110, 44, 77, 0.89],
      [126, 46, 79, 0.92],
      [136, 46, 82, 1],
      [138, 77, 82, 0.56],
    ],
    [3, 35, 84, 16, 138],
  ],
  1977: [
    1,
    0x6e6049,
    [
      [24, 53, 61, 0.38],
      [27, 46, 68, 0.68],
      [32, 40, 74, 0.86],
      [42, 34, 80, 0.96],
      [50, 32, 82, 1],
      [58, 35, 80, 0.92],
      [66, 41, 75, 0.83],
      [76, 45, 72, 0.78],
      [83, 45, 72, 0.67],
      [91, 33, 86, 0.7],
      [95, 30, 88, 0.77],
      [102, 33, 86, 0.68],
      [108, 42, 82, 0.55],
      [113, 61, 74, 0.32],
    ],
    [3, 24, 86, 24, 110],
  ],
}
const eros = [
  4,
  0x998578,
  [
    [10, 37, 43, 0.29],
    [13, 31, 48, 0.57],
    [19, 26, 52, 0.67],
    [26, 26, 52, 0.63],
    [31, 28, 49, 0.61],
    [36, 30, 47, 0.53],
    [39, 29, 58, 0.62],
    [45, 28, 59, 0.72],
    [52, 31, 59, 0.74],
    [62, 33, 59, 0.79],
    [69, 32, 58, 0.75],
    [79, 26, 58, 0.86],
    [88, 27, 57, 0.81],
    [96, 29, 54, 0.74],
    [106, 35, 51, 0.61],
    [116, 41, 50, 0.56],
    [127, 39, 50, 0.52],
    [134, 36, 49, 0.61],
    [141, 36, 45, 0.51],
  ],
  [5, 67, 102, 16, 136],
]
const psyche = [
  4,
  0xa69285,
  [
    [12, 75, 89, 0.38],
    [15, 72, 96, 0.57],
    [20, 70, 99, 0.66],
    [27, 70, 97, 0.67],
    [34, 74, 92, 0.54],
    [38, 70, 96, 0.68],
    [44, 66, 99, 0.7],
    [51, 63, 97, 0.78],
    [57, 60, 96, 0.86],
    [65, 65, 94, 0.78],
    [74, 68, 97, 0.76],
    [88, 65, 102, 0.89],
    [102, 63, 102, 0.98],
    [123, 62, 102, 0.98],
    [137, 62, 102, 0.99],
    [141, 82, 93, 0.81],
  ],
  [5, 24, 67, 16, 134],
]
const cornucopia = [
  0,
  bronze,
  [
    [26, 71, 72, 0.21],
    [30, 69, 73, 0.56],
    [33, 65, 80, 0.93],
    [35, 65, 80, 1],
    [40, 69, 80, 0.88],
    [56, 72, 81, 0.58],
    [67, 74, 81, 0.32],
    [68, 76, 80, 0.12],
  ],
]
const arm = [
  4,
  0xaa9588,
  [
    [48, 54, 57, 0.17],
    [51, 52, 60, 0.46],
    [58, 55, 87, 0.83],
    [61, 58, 85, 0.86],
    [64, 63, 81, 0.61],
    [65, 70, 78, 0.34],
  ],
]
function bronzes(g, w, texture) {
  const part = (profile, fw, fh, fd, x, y, z) =>
    profiledObject(group(g, x, y, z), { ...w, fw, fh, fd }, texture, { [w.id]: profile })
  if (w.id === 1976) {
    part(eros, 0.159, 0.678, 0.217, -0.085, 0.013, 0.008)
    part(psyche, 0.166, 0.668, 0.223, 0.085, 0.008, 0)
    part(
      [
        4,
        0x998578,
        [
          [35, 67, 77, 0.62],
          [37, 55, 87, 0.96],
          [41, 49, 83, 0.94],
          [44, 51, 73, 0.8],
          [46, 54, 64, 0.31],
        ],
      ],
      0.165,
      0.058,
      0.063,
      0.004,
      0.187,
      -0.036,
    )
    part(arm, 0.133, 0.082, 0.078, 0.02, 0.109, 0.087)
    add(g, new T.BoxGeometry(0.35, 0.036, 0.3), mat({ color: 0x52483f }), 0, -0.344, 0)
  } else {
    profiledObject(g, w, texture, profiles)
    if (w.id === 1975) part(cornucopia, 0.057, 0.195, 0.052, 0.066, 0.145, 0.046)
  }
}
// The full view includes the garland surround. Crop at the rail on all
// four sides, leaving the frame itself in relief on the room mesh.
export const canvases = [
  [1, 0, 6.74, 6.74, 0.188, 0.159, 0.812, 0.999],
  [3, 4.784, 2.53, 3.22, 0, 0, 1, 1],
  [5, -4.784, 2.53, 3.22, 0, 0, 1, 1],
]
export function columnsObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (!w.ceiling) bronzes(g, w, texture)
  else
    for (const [k, x, a, b, u, v, r, s] of canvases) {
      const geo = plane(a, b),
        uv = geo.attributes.uv
      for (let j = 0; j < uv.count; j++) uv.setXY(j, u + (r - u) * uv.getX(j), v + (s - v) * uv.getY(j))
      const m = mat({ map: texture('/views/' + w.ark + '-' + k + '.jpg', 1500), side: T.DoubleSide })
      const layer = add(g, geo, m, x, x ? -0.176 : 0, 0)
      layer.rotation.set(Math.PI / 2, 0, Math.PI)
    }
  const hits = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
