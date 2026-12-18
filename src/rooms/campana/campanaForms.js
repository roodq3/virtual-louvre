import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import covers from '../../catalog/roomImages.json' with { type: 'json' }

// Catalogue photographs fitted in a 432 × 480 frame. Axis, then
// [row, radius] from lip to foot. The inner walls are modelled separately.
const profiles = {
  cooler: [
    214,
    [
      [49, 83],
      [57, 85],
      [66, 78],
      [72, 68],
      [81, 65],
      [107, 62],
      [118, 66],
      [127, 89],
      [140, 104],
      [160, 117],
      [185, 134],
      [209, 142],
      [239, 147],
      [258, 144],
      [276, 137],
      [293, 119],
      [306, 96],
      [324, 71],
      [336, 63],
      [354, 61],
      [399, 62],
      [414, 67],
      [418, 77],
      [425, 80],
      [439, 80],
      [450, 74],
    ],
  ],
  krater: [
    217,
    [
      [95, 171],
      [105, 184],
      [115, 186],
      [121, 181],
      [124, 173],
      [138, 171],
      [151, 165],
      [169, 153],
      [204, 141],
      [271, 121],
      [278, 124],
      [284, 122],
      [287, 118],
      [326, 100],
      [344, 84],
      [363, 53],
      [373, 52],
      [382, 59],
      [391, 86],
      [402, 86],
      [409, 97],
      [417, 98],
    ],
  ],
  kotyle: [
    216,
    [
      [176, 123],
      [183, 124],
      [198, 122],
      [226, 117],
      [257, 108],
      [287, 94],
      [302, 82],
      [322, 71],
      [328, 69],
      [336, 80],
      [344, 80],
    ],
  ],
  animal: [
    211,
    [
      [120, 60],
      [134, 57],
      [140, 50],
      [153, 47],
      [172, 46],
      [182, 51],
      [204, 72],
      [230, 89],
      [248, 96],
      [271, 96],
      [292, 91],
      [317, 81],
      [341, 67],
      [377, 36],
      [388, 32],
      [393, 43],
      [401, 49],
      [408, 49],
    ],
  ],
  lion: [
    222,
    [
      [53, 77],
      [62, 74],
      [72, 68],
      [74, 59],
      [91, 56],
      [112, 57],
      [126, 66],
      [153, 97],
      [174, 112],
      [199, 124],
      [228, 131],
      [248, 132],
      [273, 130],
      [304, 120],
      [335, 106],
      [372, 81],
      [421, 43],
      [427, 47],
      [436, 62],
      [445, 63],
    ],
  ],
  broken: [
    214,
    [
      [130, 56],
      [147, 55],
      [172, 55],
      [180, 59],
      [189, 82],
      [201, 101],
      [218, 120],
      [235, 129],
      [252, 131],
      [275, 128],
      [299, 119],
      [339, 96],
      [365, 78],
      [392, 54],
      [403, 39],
      [411, 47],
      [420, 48],
    ],
  ],
  band: [
    218,
    [
      [116, 85],
      [124, 84],
      [131, 73],
      [143, 68],
      [181, 60],
      [196, 60],
      [210, 79],
      [225, 101],
      [240, 120],
      [257, 130],
      [273, 132],
      [301, 125],
      [331, 112],
      [377, 83],
      [402, 58],
      [418, 37],
      [429, 45],
      [436, 43],
    ],
  ],
  jug: [
    212,
    [
      [182, 57],
      [192, 52],
      [211, 39],
      [229, 37],
      [254, 41],
      [263, 56],
      [281, 81],
      [301, 100],
      [321, 107],
      [342, 104],
      [361, 98],
      [379, 87],
      [403, 72],
      [432, 49],
      [440, 48],
      [449, 45],
    ],
  ],
  dinos: [
    215,
    [
      [108, 152],
      [117, 153],
      [122, 143],
      [129, 129],
      [154, 122],
      [192, 124],
      [201, 137],
      [219, 158],
      [241, 172],
      [260, 173],
      [281, 169],
      [311, 157],
      [338, 143],
      [369, 114],
      [392, 74],
      [407, 28],
      [410, 3],
    ],
  ],
}
const outlines = {
  furnace: [
    [
      [39, 149],
      [66, 135],
      [383, 131],
      [396, 138],
      [402, 388],
      [397, 395],
      [32, 398],
      [28, 387],
    ],
    [
      [57, 156, 6],
      [377, 159, 5],
      [48, 378, 6],
      [379, 375, 5],
    ],
  ],
  duel: [
    [
      [79, 106],
      [88, 71],
      [101, 54],
      [122, 46],
      [183, 42],
      [249, 43],
      [320, 56],
      [338, 69],
      [347, 98],
      [355, 230],
      [343, 393],
      [333, 421],
      [310, 433],
      [213, 445],
      [120, 438],
      [97, 429],
      [84, 403],
      [72, 299],
    ],
    [
      [204, 65, 7],
      [245, 64, 6],
    ],
  ],
  kiln: [
    [
      [100, 43],
      [117, 39],
      [174, 39],
      [204, 44],
      [236, 39],
      [319, 40],
      [316, 179],
      [316, 425],
      [311, 439],
      [129, 444],
      [116, 435],
      [109, 220],
    ],
    [
      [187, 66, 8],
      [241, 62, 7],
    ],
  ],
  warrior: [
    [
      [91, 32],
      [108, 30],
      [240, 34],
      [345, 30],
      [333, 126],
      [322, 253],
      [305, 442],
      [135, 446],
      [121, 439],
      [106, 382],
      [94, 249],
    ],
    [],
  ],
}
const vec = (x, y, z = 0) => new T.Vector3(x, -y, z)
const tau = Math.PI * 2
function warp(geo, fn) {
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(p, i)
    fn(v)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  return geo
}
// Construct all parts in photo coordinates. A model has one mesh and one
// picking identity even if it includes detached handles or an irregular foot.
export function islandGeometry(item) {
  const { ark, form, h, w, d, depth } = item
  const [W, H] = covers[ark],
    fit = Math.min(432 / W, 480 / H)
  const parts = []
  let diameter,
    axis = 216
  const cup = form === 'cup'
  function include(g, side = 'surface') {
    const { position: p, uv } = g.attributes,
      cover = []
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i)
      const col = axis + (x - axis) * 0.985,
        row = cup ? 241 + z * 0.99 : -y
      uv.setXY(i, 0.5 + (col - 216) / (fit * W), 0.5 + (240 - row) / (fit * H))
      const facing = z / Math.max(1, Math.hypot(x - axis, z))
      cover.push(
        side === 'bare'
          ? 0
          : side === 'front'
            ? 1
            : side === 'local'
              ? T.MathUtils.smoothstep(g.attributes.normal.getZ(i), -0.17, 0.25)
              : T.MathUtils.smoothstep(facing, 0.05, 0.35),
      )
    }
    g.setAttribute('coverage', new T.Float32BufferAttribute(cover, 1))
    parts.push(g)
  }
  function lathe(x, profile, side = 'surface', shape = null, z = 0) {
    const points = profile.map(([row, r]) => new T.Vector2(r, -row)).reverse()
    const g = new T.LatheGeometry(points, 64)
    if (shape) warp(g, shape)
    include(g.translate(x, 0, z), side)
  }
  function bulb(x, y, z, rx, ry, rz, ang = 0, side = 'local') {
    include(new T.SphereGeometry(1, 24, 16).scale(rx, ry, rz).rotateZ(ang).translate(x, -y, z), side)
  }
  function tube(points, r, side = 'local') {
    const path = new T.CatmullRomCurve3(points.map((a) => vec(...a)))
    include(new T.TubeGeometry(path, 24, r, 12, false), side)
  }
  function handle(trace, r) {
    for (const sign of [-1, 1])
      tube(
        trace.map(([x, y, z]) => [axis + sign * x, y, z]),
        r,
      )
  }
  if (profiles[form]) {
    const [a, profile] = profiles[form]
    axis = a
    const [[top, rim]] = profile,
      [base, foot] = profile.at(-1)
    diameter = Math.max(...profile.map(([, r]) => r)) * 2
    const shape =
      form === 'broken'
        ? (v) => {
            if (v.y < -174) return
            const t = Math.atan2(v.z, v.x)
            v.y -=
              ((v.y + 174) / 44) * (8 * Math.sin(t * 2 + 0.66) + 4 * Math.sin(5 * t) + 3 * Math.cos(t * 7))
          }
        : form === 'jug'
          ? (v) => {
              const t = Math.atan2(v.z, v.x),
                k = T.MathUtils.smoothstep(v.y, -223, -182)
              const r = 1 + 0.128 * k * Math.cos(3 * t)
              v.x *= r
              v.z *= r
              v.y += k * (6 * Math.cos(3 * t) - 4)
            }
          : null
    lathe(axis, profile, 'surface', shape)
    lathe(
      axis,
      [
        [Math.min(top + 64, base - 5), 0],
        [top + 40, rim * 0.72],
        [top + 9, rim * 0.9],
        [top, rim * 0.946],
        [top, rim],
      ],
      'bare',
      shape,
    )
    lathe(
      axis,
      [
        [base, foot],
        [base, 0],
      ],
      'bare',
    )
    if (form === 'lion')
      handle(
        [
          [54, 118],
          [73, 98],
          [96, 100],
          [110, 119],
          [115, 154],
          [114, 194],
        ],
        9,
      )
    if (form === 'animal')
      handle(
        [
          [46, 174],
          [63, 159],
          [81, 158],
          [95, 172],
          [100, 207],
          [95, 248],
        ],
        5.8,
      )
    if (form === 'band')
      handle(
        [
          [94, 218, 35],
          [104, 198, 25],
          [108, 190, 3],
          [105, 199, -23],
          [93, 218, -40],
        ],
        8,
      )
    if (form === 'broken')
      handle(
        [
          [102, 226, 46],
          [113, 171, 32],
          [119, 153, 0],
          [114, 168, -28],
          [106, 212, -42],
        ],
        9,
      )
    if (form === 'kotyle')
      handle(
        [
          [119, 204, 21],
          [146, 192, 17],
          [170, 189, 4],
          [155, 190, -14],
          [116, 191, -19],
        ],
        6.7,
      )
    if (form === 'jug')
      tube(
        [
          [48 + axis, 183, 0],
          [281, 159, 0],
          [302, 152, 0],
          [318, 161, 0],
          [319, 204, 0],
          [303, 282, 0],
        ],
        7.4,
      )
    if (form === 'krater') {
      handle(
        [
          [101, 312, 46],
          [140, 303, 32],
          [165, 282, 0],
          [168, 251, -21],
          [154, 286, -44],
          [99, 306, -33],
        ],
        12,
      )
      tube(
        [
          [208, 350, 83],
          [206, 368, 104],
          [202, 375, 108],
        ],
        13,
      )
      bulb(202, 375, 111, 15, 12, 8)
      lathe(
        axis,
        [
          [73, 0],
          [76, 43],
          [85, 51],
          [94, 45],
          [97, 156],
          [104, 174],
          [106, 0],
        ],
        'surface',
      )
    }
    if (form === 'dinos') {
      handle(
        [
          [129, 130, 22],
          [155, 133, 20],
          [166, 146, 14],
          [158, 179, 0],
          [144, 177, -23],
          [133, 137, -23],
        ],
        8.5,
      )
      tube(
        [
          [176, 134, 117],
          [172, 170, 130],
          [185, 190, 134],
          [213, 197, 140],
          [252, 185, 137],
          [255, 135, 120],
        ],
        8,
      )
    }
  } else if (item.plaque) {
    const [rim, holes] = outlines[form]
    const shape = new T.Shape(rim.map(([x, y]) => new T.Vector2(x, -y)))
    for (const [x, y, r] of holes) shape.holes.push(new T.Path().absarc(x, -y, r, 0, tau, true))
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 15,
      bevelSegments: 3,
      bevelThickness: 2,
      bevelSize: 1.6,
      curveSegments: 14,
    })
    include(geo.translate(0, 0, -7.5), 'local')
  } else if (cup) {
    // Interior is a top view. Model the profile upright, then cradle it on edge.
    diameter = 302
    lathe(
      216,
      [
        [0, 151],
        [9, 148],
        [23, 138],
        [49, 106],
        [67, 63],
        [75, 33],
        [86, 31],
        [99, 55],
        [108, 59],
        [109, 0],
      ],
      'bare',
    )
    lathe(
      216,
      [
        [68, 0],
        [64, 45],
        [57, 76],
        [42, 103],
        [21, 132],
        [0, 144],
        [0, 151],
      ],
      'front',
    )
    for (const sign of [-1, 1])
      tube(
        [
          [138, -19],
          [164, -24],
          [181, -13],
          [182, 5],
          [169, 22],
          [137, 25],
        ].map(([x, z]) => [216 + sign * x, 11, z]),
        6.2,
        'front',
      )
  } else {
    // Loft through hand-traced cross sections, rather than flattening
    // the head and animal vessels into the plane of their photographs.
    function loft(rows, horizontal = false) {
      const points = [],
        indices = [],
        uv = []
      const N = 40
      for (let j = 0; j < rows.length; j++) {
        const [pos, mid, r, deep, z = 0] = rows[j]
        for (let i = 0; i < N; i++) {
          const angle = (tau * i) / N
          const across = mid + r * Math.cos(angle)
          points.push(horizontal ? pos : across, horizontal ? -across : -pos, z + deep * Math.sin(angle))
          uv.push(i / N, j / (rows.length - 1))
          if (!j) continue
          const a = (j - 1) * N + i,
            b = (j - 1) * N + ((i + 1) % N)
          if (horizontal) indices.push(a, b + N, b, b + N, a, a + N)
          else indices.push(a, b, b + N, b + N, a + N, a)
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(indices)
      g.computeVertexNormals()
      include(g, 'local')
    }
    if (form === 'bird') {
      loft(
        [
          [41, 323, 0, 0],
          [48, 320, 6, 7],
          [80, 308, 10, 11],
          [108, 301, 13, 18],
          [160, 287, 22, 35],
          [214, 268, 31, 44],
          [247, 260, 39, 45],
          [262, 252, 40, 43],
          [277, 238, 35, 39],
          [291, 228, 28, 30],
          [309, 221, 21, 24],
          [322, 225, 17, 15],
          [331, 228, 7, 10],
          [349, 227, 1, 1],
          [350, 227, 0, 0],
        ],
        true,
      )
      for (const s of [-1, 1]) bulb(169, 277, 30 * s, 107, 15, 13, 0.317)
      lathe(199, [
        [305, 14],
        [317, 16],
        [322, 31],
        [329, 32],
        [332, 0],
      ])
    } else if (form === 'ram') {
      loft([
        [146, 199, 1, 1],
        [154, 195, 53, 51],
        [171, 192, 77, 69],
        [195, 191, 89, 78],
        [226, 189, 99, 89],
        [271, 177, 97, 86],
        [310, 170, 98, 78],
        [364, 172, 99, 82],
        [373, 172, 94, 78],
        [374, 172, 0, 0],
      ])
      loft(
        [
          [154, 220, 0, 0],
          [173, 215, 59, 58],
          [202, 208, 65, 73],
          [246, 214, 61, 68],
          [273, 222, 48, 54],
          [306, 227, 47, 42],
          [335, 243, 41, 39],
          [354, 246, 25, 32],
          [357, 247, 1, 1],
        ],
        true,
      )
      tube(
        [
          [140, 187, 0],
          [128, 156, 0],
        ],
        20,
      )
      bulb(119, 141, 0, 42, 7, 33, 0.33)
      for (const s of [-1, 1]) {
        tube(
          [
            [198, 168, 42 * s],
            [142, 183, 63 * s],
            [114, 225, 87 * s],
            [125, 252, 89 * s],
            [162, 261, 91 * s],
            [187, 241, 91 * s],
            [177, 225, 94 * s],
          ],
          15,
        )
        bulb(156, 215, 99 * s, 24, 9, 10, -0.72)
      }
    } else if (form === 'bull') {
      loft([
        [106, 281, 0, 0],
        [111, 273, 49, 40],
        [127, 251, 94, 65],
        [159, 246, 98, 84],
        [208, 246, 94, 88],
        [257, 243, 90, 89],
        [291, 240, 82, 76],
        [305, 247, 70, 64],
        [324, 278, 37, 30],
        [351, 305, 2, 2],
        [352, 305, 0, 0],
      ])
      for (const s of [-1, 1]) {
        const x = s === 1 ? 201 : 145
        tube(
          [
            [x + 16, 152, s * 49],
            [x, 143, s * 72],
            [x - 26, 130, s * 103],
            [x - 40, 126, s * 107],
          ],
          13,
        )
        bulb(x - 41, 126, s * 107, 6, 12, 12)
        bulb(184, 281, s * 24, 29, 26, 37)
      }
      lathe(295, [
        [77, 0],
        [78, 31],
        [86, 29],
        [93, 19],
        [116, 20],
      ])
    } else if (form === 'fruit') {
      for (const sign of [-1, 1]) {
        bulb(215 + sign * 81, 326, 27, 84, 91, 91, sign * -0.62)
        bulb(215 + sign * 150, 368, 28, 13, 18, 17, sign * -0.66)
        tube(
          [
            [222, 394, -41],
            [215 + sign * 12, 361, 98],
            [215 + sign * 22, 282, 97],
            [215 + sign * 58, 238, 63],
            [215 + sign * 107, 242, 4],
          ],
          9,
        )
      }
      bulb(210, 312, -92, 93, 87, 88)
      bulb(218, 189, -6, 98, 74, 89)
      lathe(219, [
        [93, 0],
        [94, 12],
        [116, 16],
        [122, 26],
      ])
    } else if (form === 'bust') {
      lathe(209, [
        [70, 0],
        [72, 37],
        [81, 37],
        [89, 21],
        [109, 21],
        [128, 34],
        [243, 34],
        [267, 45],
        [289, 80],
        [307, 90],
        [343, 92],
        [382, 88],
        [391, 80],
        [392, 0],
      ])
      bulb(206, 185, 7, 55, 79, 56)
      bulb(207, 189, 59, 6, 15, 8)
      for (const sign of [-1, 1]) {
        tube(
          [
            [207, 135, -30],
            [206 + sign * 40, 168, -27],
            [207 + sign * 43, 236, -20],
            [208 + sign * 60, 309, 19],
          ],
          12,
        )
        bulb(207 + sign * 23, 166, 55, 13, 4, 3)
      }
    } else if (form === 'bearer') {
      diameter = 182
      // Bowl, head, arms, feet and circular base of the cup bearer.
      lathe(
        217,
        [
          [336, 0],
          [339, 93],
          [347, 96],
          [379, 97],
          [392, 95],
          [398, 0],
        ],
        'surface',
        null,
        -28,
      )
      bulb(220, 152, -104, 35, 49, 37)
      bulb(220, 149, -69, 6, 10, 7)
      bulb(220, 239, -107, 50, 65, 40)
      for (const s of [-1, 1]) {
        tube(
          [
            [221 + s * 23, 153, -119],
            [222 + s * 38, 195, -132],
            [222 + s * 52, 226, -115],
          ],
          11,
        )
        tube(
          [
            [221 + s * 39, 199, -105],
            [220 + s * 76, 226, -82],
            [219 + s * 117, 248, -27],
            [219 + s * 115, 246, -2],
          ],
          11,
        )
        tube(
          [
            [216 + s * 30, 279, -88],
            [216 + s * 63, 285, -75],
            [216 + s * 65, 341, -62],
          ],
          13,
        )
        bulb(216 + s * 64, 341, -48, 15, 10, 23)
      }
      lathe(
        216,
        [
          [222, 90],
          [234, 88],
          [264, 86],
          [288, 75],
          [323, 51],
          [345, 35],
          [353, 37],
          [358, 0],
        ],
        'surface',
        null,
        5,
      )
      lathe(
        216,
        [
          [316, 0],
          [301, 53],
          [247, 82],
          [222, 85],
          [222, 90],
        ],
        'bare',
        null,
        5,
      )
      handle(
        [
          [84, 223, 9],
          [123, 222, 4],
          [111, 261, 6],
          [85, 271, 9],
        ],
        5.5,
      )
    } else throw Error('Missing form ' + form)
  }
  // When two horizontal dimensions are recorded, leave the lathed
  // diameter fixed and adjust the arcs outside the shoulder. Keep the UVs
  // from the original tracing. Handle roots stay embedded in the clay.
  if (w && d) {
    const loops = parts.filter((g) => g.type === 'TubeGeometry')
    const envelope = new T.Box3()
    for (const g of loops) {
      g.computeBoundingBox()
      envelope.union(g.boundingBox)
    }
    for (const g of loops)
      warp(g, (v) => {
        const dx = v.x - axis,
          sgn = Math.sign(dx)
        const far = dx > 0 ? envelope.max.x - axis : axis - envelope.min.x
        const joint = diameter * 0.385
        if (Math.abs(dx) > joint)
          v.x =
            axis + sgn * (joint + ((Math.abs(dx) - joint) * ((diameter * w) / d / 2 - joint)) / (far - joint))
      })
  }
  const geo = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  geo.computeBoundingBox()
  const ext = geo.boundingBox.getSize(new T.Vector3())
  const horizontal = d ? d / diameter : h / ext.y
  geo.center()
  geo.scale((w ? w / ext.x : horizontal) / 100, h / ext.y / 100, (depth ? depth / ext.z : horizontal) / 100)
  // Profile depth is preserved even when the handles extend past the body.
  if (cup) geo.rotateX(1.125)
  geo.center()
  return geo
}
