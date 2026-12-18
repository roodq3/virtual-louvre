import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add } from '../../core/scene.js'
import { reliefBlock, stonePigment } from '../../shared/reliefBlock.js'

// Contours digitised in the same 300 × 320 space as the pottery case.
// Row and horizontal limits for the carvings, row and radius for turned forms.
const figures = {
  1834: [
    [101, 127, 156],
    [106, 104, 172],
    [116, 86, 181],
    [128, 69, 204],
    [144, 56, 226],
    [164, 51, 215],
    [180, 51, 189],
    [198, 52, 178],
    [217, 52, 164],
    [236, 57, 153],
    [242, 101, 141],
  ],
  1835: [
    [65, 123, 146],
    [72, 95, 215],
    [83, 78, 222],
    [115, 63, 221],
    [138, 60, 197],
    [173, 68, 193],
    [201, 81, 187],
    [236, 99, 188],
    [253, 103, 165],
    [278, 113, 144],
  ],
  1836: [
    [84, 92, 115],
    [93, 86, 128],
    [119, 81, 160],
    [127, 63, 169],
    [146, 59, 174],
    [224, 57, 176],
    [238, 57, 189],
    [253, 57, 216],
    [272, 60, 222],
    [290, 102, 213],
    [305, 152, 176],
  ],
  1837: [
    [26, 142, 158],
    [34, 134, 164],
    [52, 131, 169],
    [70, 129, 171],
    [79, 123, 178],
    [101, 122, 186],
    [115, 122, 189],
    [120, 122, 168],
    [155, 121, 172],
    [177, 123, 169],
    [182, 133, 167],
    [260, 140, 163],
  ],
  1838: [
    [66, 142, 151],
    [76, 132, 164],
    [94, 127, 166],
    [109, 122, 151],
    [129, 113, 154],
    [153, 103, 137],
    [169, 87, 127],
    [177, 80, 145],
    [201, 63, 167],
    [221, 46, 182],
    [234, 47, 181],
    [245, 81, 188],
    [255, 80, 132],
  ],
  1839: [
    [28, 144, 153],
    [35, 135, 161],
    [60, 129, 166],
    [72, 121, 171],
    [100, 119, 173],
    [139, 127, 168],
    [228, 127, 169],
    [234, 139, 160],
    [260, 140, 161],
    [266, 124, 181],
    [306, 124, 182],
  ],
  1840: [
    [61, 128, 169],
    [78, 97, 192],
    [102, 84, 205],
    [137, 76, 216],
    [157, 82, 212],
    [170, 65, 227],
    [194, 60, 233],
    [232, 87, 238],
    [244, 100, 210],
    [261, 117, 151],
  ],
  1841: [
    [81, 101, 137],
    [88, 55, 245],
    [99, 31, 254],
    [123, 35, 272],
    [138, 42, 278],
    [162, 49, 276],
    [168, 52, 233],
    [184, 58, 244],
    [213, 68, 256],
    [245, 80, 272],
    [248, 107, 264],
  ],
  1842: [
    [21, 139, 160],
    [37, 134, 165],
    [66, 124, 176],
    [76, 136, 164],
    [101, 142, 165],
    [113, 119, 180],
    [153, 111, 189],
    [162, 117, 178],
    [183, 125, 183],
    [263, 123, 182],
  ],
  1844: [
    [30, 140, 151],
    [43, 131, 166],
    [51, 116, 182],
    [65, 112, 187],
    [101, 112, 186],
    [117, 122, 178],
    [126, 115, 179],
    [151, 108, 196],
    [239, 109, 196],
    [255, 104, 205],
    [297, 103, 201],
    [309, 114, 178],
  ],
  1845: [
    [37, 137, 150],
    [43, 120, 165],
    [63, 103, 182],
    [87, 96, 188],
    [106, 105, 183],
    [124, 123, 162],
    [137, 115, 174],
    [164, 103, 188],
    [213, 101, 191],
    [222, 88, 183],
    [240, 75, 148],
    [249, 90, 131],
    [259, 105, 111],
  ],
  1846: [
    [36, 70, 105],
    [43, 72, 144],
    [76, 42, 188],
    [119, 44, 242],
    [134, 48, 249],
    [180, 76, 235],
    [228, 121, 237],
    [287, 191, 199],
  ],
  1866: [
    [63, 159, 165],
    [86, 123, 196],
    [114, 55, 255],
    [133, 48, 266],
    [211, 44, 247],
    [241, 44, 237],
    [258, 49, 209],
  ],
  1870: [
    [65, 71, 249],
    [82, 48, 252],
    [137, 25, 283],
    [209, 35, 271],
    [248, 90, 222],
    [289, 161, 185],
  ],
}
const jars = {
  1847: [146, 61, 45, 68, 48, 73, 39, 79, 62, 92, 72, 120, 81, 150, 83, 189, 77, 228, 65, 272, 47, 291, 41],
  1848: [153, 82, 43, 87, 45, 93, 39, 118, 55, 148, 68, 178, 71, 222, 64, 260, 51, 302, 32, 308, 21],
  1849: [
    152, 49, 41, 54, 40, 59, 32, 92, 33, 99, 46, 115, 56, 140, 59, 166, 54, 194, 44, 231, 25, 239, 29, 245,
    18, 269, 19, 284, 26, 290, 37, 296, 35,
  ],
  1850: [
    151, 56, 37, 64, 40, 70, 24, 84, 23, 99, 34, 134, 43, 181, 48, 222, 50, 259, 49, 283, 43, 298, 31, 306,
    10,
  ],
  1851: [
    150, 71, 66, 79, 65, 86, 27, 123, 25, 131, 43, 148, 65, 171, 78, 202, 82, 222, 78, 252, 62, 278, 35, 289,
    13,
  ],
  1852: [150, 66, 51, 72, 49, 78, 41, 86, 64, 104, 78, 133, 85, 161, 84, 197, 76, 259, 55, 295, 39, 299, 28],
  1853: [143, 87, 57, 93, 58, 99, 47, 109, 64, 132, 74, 163, 78, 206, 73, 252, 58, 300, 43, 305, 31],
  1854: [151, 80, 82, 90, 80, 96, 66, 123, 56, 166, 47, 220, 44, 261, 45, 281, 48, 292, 44],
  1855: [
    147, 66, 46, 73, 44, 79, 37, 94, 53, 108, 62, 137, 75, 163, 80, 195, 79, 221, 74, 249, 62, 275, 41, 288,
    18, 290, 4,
  ],
  1856: [148, 90, 51, 96, 46, 103, 38, 119, 62, 145, 71, 172, 71, 201, 65, 225, 56, 264, 36, 278, 30],
  1857: [151, 99, 44, 108, 47, 114, 41, 128, 65, 149, 79, 173, 82, 197, 74, 217, 52, 226, 21],
  1858: [149, 110, 62, 120, 65, 135, 56, 143, 57, 155, 71, 179, 76, 205, 70, 251, 53, 269, 50, 278, 44],
  1859: [152, 139, 110, 151, 111, 167, 106, 185, 92, 203, 70, 219, 46, 224, 27],
  1860: [151, 154, 132, 166, 125, 186, 110, 204, 85, 217, 56, 224, 28],
  1867: [154, 135, 77, 146, 79, 154, 71, 199, 67, 227, 63, 234, 56],
  1869: [150, 94, 44, 101, 45, 107, 38, 125, 69, 147, 83, 182, 88, 211, 82, 243, 63, 267, 31, 271, 11],
}
const ears = {
  1847: [0.8, 0.444, 0x544438],
  1848: [0.73, 0.473, 0x4e4438],
  1849: [0.68, 0.51, 0x65563c],
  1850: [0.73, 0.39, 0xe6cd88],
  1852: [0.82, 0.46, 0x746043],
  1853: [0.81, 0.45, 0xbca481],
  1855: [0.77, 0.44, 0xa66843],
  1856: [0.78, 0.45, 0x887454],
  1857: [0.71, 0.468, 0x675846],
  1868: [0.65, 0.475, 0xdfc88e],
  1869: [0.72, 0.45, 0xdabc83],
}
// Capital outlines, including the separate ranks of leaves and stepped abacus.
const capitals = {
  1861: [149, 63, 50, 102, 78, 123, 91, 152, 76, 168, 85, 196, 76, 223, 80, 234, 74, 267, 70, 277, 60],
  1862: [
    152, 55, 33, 66, 46, 84, 46, 92, 72, 101, 83, 109, 73, 134, 62, 181, 47, 192, 42, 214, 41, 218, 39, 295,
    39,
  ],
  1863: [
    148, 29, 13, 41, 53, 54, 53, 59, 73, 72, 73, 82, 83, 100, 85, 112, 68, 126, 68, 133, 58, 145, 58, 160, 39,
    196, 37, 201, 39, 299, 38,
  ],
  1864: [
    149, 59, 72, 72, 94, 92, 103, 116, 88, 143, 74, 155, 87, 182, 73, 198, 60, 206, 57, 253, 56, 264, 58, 299,
    57,
  ],
  1865: [
    150, 34, 33, 42, 50, 67, 50, 76, 69, 85, 72, 105, 54, 131, 47, 155, 43, 159, 37, 195, 37, 202, 39, 236,
    38, 242, 37, 299, 39,
  ],
  1872: [
    149, 63, 37, 71, 55, 105, 55, 112, 72, 120, 84, 133, 72, 153, 61, 210, 47, 215, 40, 251, 40, 258, 42, 292,
    41, 298, 36,
  ],
  1873: [153, 63, 61, 75, 79, 95, 78, 134, 60, 147, 70, 159, 61, 177, 51, 185, 39, 224, 40, 235, 41, 278, 39],
}
function crown(w, trace) {
  const [cx, ...a] = trace,
    top = a[0],
    bottom = a.at(-2),
    radius = Math.max(...a.filter((_, i) => i % 2))
  const path = [new T.Vector2(0, -0.5 * w.fh)]
  for (let i = a.length - 2; i >= 0; i -= 2)
    path.push(new T.Vector2((0.5 * w.fw * a[i + 1]) / radius, w.fh * (0.5 - (a[i] - top) / (bottom - top))))
  path.push(new T.Vector2(0, 0.5 * w.fh))
  const g = new T.LatheGeometry(path, 96),
    p = g.attributes.position,
    uv = g.attributes.uv
  const [pw, ph] = w.pixels,
    fit = Math.min(300 / pw, 320 / ph)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = 0.5 - p.getY(i) / w.fh,
      theta = Math.atan2(x, z)
    const square = w.id === 1863 ? y < 0.47 : ![1861, 1864, 1873].includes(w.id) && y < 0.14
    const scale = square
      ? 1 / Math.max(Math.abs(Math.sin(theta)), Math.abs(Math.cos(theta)))
      : 1 -
        (y > 0.82 ? 0.005 : y > 0.55 ? 0.035 : 0.062) * (0.5 + 0.5 * Math.cos(theta * (y > 0.55 ? 16 : 8)))
    p.setXYZ(i, x * scale, p.getY(i), z * scale)
    uv.setXY(
      i,
      0.5 + (cx - 150 + (x * 1.86 * radius) / w.fw) / (pw * fit),
      0.5 - (top - 160 + y * (bottom - top)) / (ph * fit),
    )
  }
  g.computeVertexNormals()
  return g
}
function shape(id, u, v, x, y) {
  const arc = Math.sqrt(Math.max(0, 4 * u * (1 - u)))
  const bump = (a, b, r, s) => Math.exp(-(((x - a) / r) ** 2 + ((y - b) / s) ** 2))
  if (id === 1841 || id === 1846) return 0.93 + 0.07 * arc
  if (id === 1866)
    return Math.min(
      1,
      0.66 +
        0.32 *
          Math.max(
            bump(160, 129, 23, 24),
            bump(241, 129, 22, 22),
            bump(155, 216, 27, 21),
            +(x < 87 || y > 223),
          ),
    )
  if (id === 1870) return 0.993 - 0.51 * bump(102, 115, 42, 45) - 0.91 * bump(154, 203, 32, 39)
  if (id === 1844) return v > 0.82 ? 1 : 0.35 + arc * (0.28 + 0.37 * Math.min(1, v * 2.65))
  if (id === 1845 && y < 124) return 0.58 + 0.075 * arc
  if (id === 1839 && v > 0.39 && v < 0.7) return 0.93 + 0.07 * arc
  if (id === 1836) return 0.58 + 0.4 * arc
  return 0.46 + 0.46 * arc + 0.08 * Math.cos(6 * v)
}
function cores(w) {
  // Individual drill cores seen on the black plinth in P7160553.
  const pieces = [
    [0, 0, 1.58, 0.046],
    [-0.049, -0.014, 1.5, 0.046],
    [-0.029, 0.024, 1.4, 0.053],
    [0.036, 0.012, 2.1, 0.043],
    [0.02, -0.03, 0.62, 0.031],
    [0.054, -0.024, -0.63, 0.039],
    [-0.051, -0.045, 0.21, 0.032],
    [0.057, 0.034, 0.51, 0.03],
    [-0.018, -0.028, 2.73, 0.034],
  ]
  return mergeGeometries(
    pieces.map(([x, z, a, h]) => {
      const g = new T.CylinderGeometry(0.007, 0.008, h, 18)
      const q = g.attributes.uv
      for (let i = 0; i < q.count; i++) q.setXY(i, 0.284 + 0.052 * q.getX(i), 0.25 + 0.19 * q.getY(i))
      return g
        .rotateX(Math.PI / 2)
        .rotateY(a)
        .translate(x, -w.fh / 2 + 0.008, z)
    }),
  )
}
// The four heads have different heights. Trace each separately so that
// neither the tops of the wigs nor the gaps between them turn into stone.
function betchou(w, face, edge) {
  const assembly = new T.Group()
  const sx = w.fw / 228,
    sy = w.fh / 197
  const piece = (trace, d, centre, profile, round = false) => {
    const l = Math.min(...trace.map((r) => r[1])),
      r = Math.max(...trace.map((r) => r[2]))
    const a = trace[0][0],
      b = trace.at(-1)[0]
    const spec = { ...w, width: (r - l) * sx, height: (b - a) * sy, depth: d }
    const geo = reliefBlock(spec, trace, null, profile).translate(
      ((l + r - 304) * sx) / 2,
      (167.5 - (a + b) / 2) * sy,
      centre + d / 2,
    )
    if (round) {
      const p = geo.attributes.position
      for (let i = 0; i < p.count; i++) {
        const X = ((p.getX(i) / sx + 152 - (l + r) / 2) * 2) / (r - l)
        const Y = (167.5 - p.getY(i) / sy - a) / (b - a)
        const arc =
          Math.sqrt(Math.max(0.015, 1 - X * X)) *
          Math.sqrt(Math.max(0.003, 1 - Math.max(0, 1 - 2.5 * Y) ** 2))
        p.setZ(i, centre + (p.getZ(i) - centre) * arc)
      }
      geo.computeVertexNormals()
    }
    const m = add(assembly, geo, [face, edge])
    m.userData.art = w.id
  }
  piece(
    [
      [215, 43, 261],
      [223, 39, 264],
      [254, 41, 265],
      [265, 46, 240],
    ],
    0.3,
    0,
    () => 1,
  )
  piece(
    [
      [98, 62, 168],
      [107, 53, 169],
      [119, 51, 227],
      [156, 51, 249],
      [165, 45, 252],
      [204, 45, 252],
      [216, 41, 260],
    ],
    0.288,
    -0.006,
    (_, u, v, x, y) => {
      const mix = (t) => Math.max(0, Math.min(1, t))
      const seated = [76, 135, 195].reduce((sum, c) => sum + Math.exp(-(((x - c) / 24) ** 2)), 0)
      return x > 222
        ? 0.56 + 0.16 * Math.sin(Math.PI * u)
        : 0.34 + 0.216 * seated + (0.16 + 0.176 * seated) * mix((y - 133) / 25) + 0.1 * mix((y - 200) / 14)
    },
  )
  const bulb = (_, u, v) => 0.93 + 0.07 * Math.cos((v - 0.42) * 4)
  piece(
    [
      [69, 74, 83],
      [75, 67, 90],
      [87, 60, 95],
      [102, 57, 98],
      [111, 67, 86],
    ],
    0.106,
    -0.032,
    bulb,
    true,
  )
  piece(
    [
      [71, 130, 143],
      [79, 124, 148],
      [94, 122, 150],
      [106, 128, 144],
    ],
    0.101,
    -0.028,
    bulb,
    true,
  )
  piece(
    [
      [82, 191, 201],
      [90, 185, 205],
      [103, 183, 206],
      [115, 175, 212],
      [127, 168, 214],
      [146, 178, 210],
    ],
    0.101,
    -0.022,
    bulb,
    true,
  )
  piece(
    [
      [99, 232, 239],
      [104, 228, 243],
      [112, 227, 244],
      [118, 223, 245],
      [128, 216, 249],
      [154, 223, 249],
    ],
    0.087,
    -0.015,
    bulb,
    true,
  )
  return assembly
}
function roundSculpture(g, w) {
  if (w.id === 1841 || w.id > 1845) return
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = 0.5 - p.getY(i) / w.fh
    const arc = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - v * 9) ** 2))
    const depth = w.modelDepth
    let m = 1
    if (w.id === 1845) m = v < 0.4 ? 0.28 : 0.84
    else if (w.id === 1844) m = 0.38 + 0.62 * Math.min(1, v * 1.6)
    else if (w.id === 1839) m = 0.43 + 0.57 * Math.min(1, v * 2.3)
    // Pull the upper torso back towards the seat and soften the crown.
    p.setZ(i, depth * (m * 0.5 - 0.5) + p.getZ(i) * m * (0.05 + 0.95 * arc))
  }
  g.computeVertexNormals()
}

export function atelierObject(scene, w, tex, turned) {
  let mesh
  const spec = { ...w, height: w.fh, width: w.fw, depth: w.modelDepth }
  if (w.id === 1843) {
    const edge = stonePigment(spec, tex, null, true)
    edge.uniforms.base.value.set(0xb29975)
    mesh = betchou(spec, stonePigment(spec, tex, null), edge)
    mesh.position.set(w.x, w.y, w.z)
    mesh.rotation.y = w.angle
    scene.add(mesh)
    return mesh
  }
  if (jars[w.id]) mesh = turned(scene, spec, tex, jars[w.id])
  else if (w.id === 1868) {
    // Two surviving fragments on the same mount, with an open fracture.
    const upper = [160, 33, 28, 46, 28, 53, 38, 75, 59, 102, 64, 132, 63]
    const lower = [153, 202, 61, 222, 60, 250, 52, 282, 36, 299, 17, 303, 4]
    mesh = turned(scene, { ...spec, height: 0.05, y: w.y - 0.035 }, tex, lower)
    const top = turned(scene, { ...spec, height: 0.05, y: w.y + 0.035 }, tex, upper)
    mesh.add(top)
    top.position.set(0, 0.07, 0)
    top.rotation.y = 0
    top.userData.art = w.id
  } else {
    const relief = figures[w.id]
    const geo = relief
      ? reliefBlock(spec, relief, null, shape).translate(0, 0, w.modelDepth * 0.5)
      : w.id === 1871
        ? cores(w)
        : crown(w, capitals[w.id])
    const face = stonePigment(spec, tex, null)
    let material = face
    if (relief) {
      roundSculpture(geo, w)
      const edge = stonePigment(spec, tex, null, true)
      edge.uniforms.base.value.set(
        { 1839: 0x5d544b, 1840: 0x84725b, 1842: 0x816035, 1844: 0x3b3736, 1845: 0x47413b, 1846: 0x463c34 }[
          w.id
        ] ?? 0xd2bb91,
      )
      material = [face, edge]
    }
    mesh = add(scene, geo, material, w.x, w.y, w.z, w.angle)
    mesh.rotateX(-w.tilt)
  }
  if (ears[w.id]) {
    const [level, x, color] = ears[w.id]
    for (const s of [-1, 1]) {
      const lug = add(
        mesh,
        new T.TorusGeometry(w.fw * 0.065, w.fw * 0.04, 12, 32),
        new T.MeshBasicMaterial({ color }),
        s * x * w.fw,
        (level - 0.5) * w.fh + (w.id === 1868 ? 0.035 : 0),
        0,
      )
      lug.userData.art = w.id
    }
  }
  mesh.userData.art = w.id
  return mesh
}
