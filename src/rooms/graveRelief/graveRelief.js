import * as T from 'three'
import { add, group, box, mat } from '../../core/scene.js'

// The frontal plates projected to a 260 × 290 grid. Edge points follow
// the remaining stone, including chips and the two missing upper corners.
const traces = {
  1681: [
    [14, 74],
    [26, 72],
    [32, 69],
    [36, 72],
    [72, 72],
    [79, 70],
    [84, 72],
    [196, 72],
    [201, 69],
    [206, 72],
    [244, 72],
    [246, 82],
    [244, 88],
    [246, 210],
    [241, 214],
    [19, 213],
    [15, 210],
    [15, 90],
    [13, 86],
  ],
  1682: [
    [4, 14],
    [77, 14],
    [79, 34],
    [96, 36],
    [101, 33],
    [105, 15],
    [255, 13],
    [255, 273],
    [252, 281],
    [6, 280],
    [4, 268],
  ],
  1683: [
    [77, 288],
    [86, 111],
    [89, 57],
    [87, 53],
    [88, 40],
    [93, 47],
    [120, 27],
    [124, 15],
    [130, 15],
    [135, 26],
    [166, 47],
    [170, 41],
    [168, 55],
    [166, 59],
    [169, 211],
    [171, 288],
  ],
  1684: [
    [27, 271],
    [36, 56],
    [28, 43],
    [77, 29],
    [108, 25],
    [135, 23],
    [182, 8],
    [201, 11],
    [228, 37],
    [234, 48],
    [224, 55],
    [232, 276],
    [69, 277],
    [37, 274],
  ],
  1685: [
    [85, 33],
    [91, 34],
    [131, 16],
    [139, 16],
    [181, 35],
    [183, 33],
    [181, 61],
    [179, 69],
    [179, 273],
    [100, 272],
    [90, 258],
    [87, 67],
    [84, 60],
  ],
  1686: [
    [51, 48],
    [76, 40],
    [90, 38],
    [105, 40],
    [136, 54],
    [141, 68],
    [160, 79],
    [164, 62],
    [174, 62],
    [199, 69],
    [212, 69],
    [228, 251],
    [213, 255],
    [208, 264],
    [166, 261],
    [115, 261],
    [75, 257],
    [59, 254],
    [55, 230],
  ],
  1687: [
    [58, 117],
    [67, 110],
    [77, 110],
    [96, 58],
    [109, 51],
    [119, 35],
    [132, 28],
    [146, 12],
    [171, 14],
    [188, 17],
    [189, 83],
    [188, 251],
    [179, 270],
    [160, 274],
    [73, 271],
    [60, 256],
  ],
  1688: [
    [32, 62],
    [39, 52],
    [46, 53],
    [112, 36],
    [121, 20],
    [129, 19],
    [137, 35],
    [201, 53],
    [215, 52],
    [220, 44],
    [221, 57],
    [216, 74],
    [217, 234],
    [214, 261],
    [201, 269],
    [36, 275],
    [31, 272],
  ],
  1689: [
    [41, 36],
    [46, 44],
    [125, 26],
    [130, 13],
    [137, 13],
    [143, 26],
    [223, 46],
    [220, 55],
    [218, 65],
    [221, 238],
    [211, 250],
    [112, 260],
    [61, 259],
    [45, 252],
    [47, 66],
    [41, 44],
  ],
}
export function graveRelief(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  const q = traces[w.id]
  const x = q.map((p) => p[0]),
    y = q.map((p) => p[1])
  const l = Math.min(...x),
    r = Math.max(...x),
    a = Math.min(...y),
    b = Math.max(...y)
  const shape = new T.Shape(
    q.map(
      ([u, v]) => new T.Vector2(((u - l) / (r - l) - 0.5) * w.width, (0.5 - (v - a) / (b - a)) * w.height),
    ),
  )
  const geo = new T.ExtrudeGeometry(shape, {
    depth: w.depth - 0.008,
    bevelSize: 0.0035,
    bevelThickness: 0.004,
    bevelSegments: 3,
  })
  geo.translate(0, 0, -w.depth + 0.004)
  const { position, uv } = geo.attributes
  // The slab of MND 1013 is narrow. Its vessel projects from it in high relief.
  const bottle = w.id === 1683
  if (bottle) {
    for (let j = 0; j < position.count; j++) {
      if (position.getZ(j) > -w.depth * 0.5) position.setZ(j, position.getZ(j) - 0.186)
    }
    // Replace the central portion of the face by a gently rounded profile,
    // keeping the full thickness at the foot, shoulder and rim of the vessel.
    const p = [],
      t = [],
      tri = []
    for (let j = 0; j <= 105; j++)
      for (let i = 0; i <= 44; i++) {
        const v = 0.133 + (0.797 * j) / 105,
          u = 0.19 + (0.63 * i) / 44,
          bulge = Math.exp(-(((v - 0.64) / 0.166) ** 4)),
          lip = Math.exp(-(((v - 0.301) / 0.027) ** 2))
        const radius = 0.085 + 0.21 * bulge + 0.168 * lip
        const d =
          Math.min(1, 0.095 + 0.9 * bulge + 0.81 * lip) *
          Math.sqrt(Math.max(0, 1 - ((u - 0.5) / radius) ** 2))
        p.push((u - 0.5) * w.width, (0.5 - v) * w.height, -0.185 + 0.185 * d)
        t.push((l + u * (r - l)) / 260, 1 - (a + v * (b - a)) / 290)
        const k = p.length / 3 - 1
        if (j && i) tri.push(k - 46, k - 1, k, k - 46, k, k - 45)
      }
    const detail = new T.BufferGeometry()
    detail.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    detail.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
    detail.setIndex(tri)
    detail.computeVertexNormals()
    const body = add(g, detail, mat({ map: tex('/art/1683s.jpg', 1450), side: T.DoubleSide }))
    body.userData.art = w.id
  }
  for (let j = 0; j < position.count; j++) {
    const u = position.getX(j) / w.width + 0.5,
      v = 0.5 - position.getY(j) / w.height
    uv.setXY(j, (l + u * (r - l)) / 260, 1 - (a + v * (b - a)) / 290)
  }
  const face = mat({ map: tex('/art/' + w.id + 's.jpg', 1450), color: 0xfff8ec })
  const side = mat({ map: tex('/textures/plaster.jpg'), color: 0xdecbb3 })
  const mesh = add(g, geo, [face, side])
  mesh.userData.art = w.id
  if (w.bay === 2) {
    add(
      g,
      new T.ShapeGeometry(shape),
      mat({ color: 0x100a08, transparent: true, opacity: 0.59, depthWrite: false }),
      -0.018,
      -0.04,
      -0.095,
    )
    for (const sign of [-1, 1]) {
      const h = w.id === 1682 ? w.height / 2 - 0.021 : -w.height / 2 + 0.01
      box(g, sign * w.width * 0.39, h, -0.045, 0.029, 0.024, 0.121, 0x493726)
      box(g, sign * w.width * 0.39, h, 0.014, 0.027, 0.056, 0.014, 0x534237)
    }
  }
  return mesh
}
