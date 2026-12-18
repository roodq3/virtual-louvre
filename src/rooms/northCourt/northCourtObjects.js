import * as T from 'three'
import { add, group, mat } from '../../core/scene.js'
import { courtOrigin, flight } from './northCourt.js'

// Project the front plate over a closed, varying section. The same
// silhouette points delimit the texture and the space used by the picker.
function section(g, map, w, h, d, outline, vertical, depth, base) {
  const front = new T.PlaneGeometry(1, 1, 140, 92)
  const { position: a, uv } = front.attributes,
    colors = []
  const [W, H, rows] = outline,
    first = rows[0][0],
    last = rows.at(-1)[0]
  const min = Math.min(...rows.map((v) => v[1])),
    max = Math.max(...rows.map((v) => v[2]))
  for (let j = 0; j < a.count; j++) {
    const u = uv.getX(j),
      v = uv.getY(j)
    const p = first + (last - first) * (vertical ? 1 - v : u)
    let i = 1
    while (i < rows.length - 1 && p > rows[i][0]) i++
    const [pa, la, ra] = rows[i - 1],
      [pb, lb, rb] = rows[i]
    const t = (p - pa) / (pb - pa),
      f = vertical ? u : 1 - v
    const q = (la * (1 - t) + lb * t) * (1 - f) + (ra * (1 - t) + rb * t) * f
    const px = vertical ? q : p,
      py = vertical ? p : q
    const x = vertical ? (q - min) / (max - min) : u,
      y = vertical ? v : 1 - (q - min) / (max - min)
    const rim = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 22)
    const field = depth(px, py, x, y)
    a.setXYZ(j, (x - 0.5) * w, (y - 0.5) * h, d * (Math.min(1, field) * Math.sqrt(rim) - 0.5))
    uv.setXY(j, px / W, 1 - py / H)
    const light = (0.59 + 0.46 * Math.sqrt(rim)) * (0.82 + 0.23 * y)
    colors.push(light, light * 0.978, light * 0.932)
  }
  // A sampled ridge need not hit the maximum of its analytical profile.
  // Fit the actual silhouette to the catalogue extents before closing the back.
  front.computeBoundingBox()
  const bounds = front.boundingBox
  const span = bounds.getSize(new T.Vector3())
  const mid = bounds.getCenter(new T.Vector3())
  front.translate(-mid.x, -mid.y, -mid.z)
  front.scale(w / span.x, h / span.y, d / span.z)
  front.computeVertexNormals()
  front.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const back = front.clone()
  const points = back.attributes.position
  for (let i = 0; i < points.count; i++) points.setZ(i, -d / 2)
  back.computeVertexNormals()
  return [
    add(g, front, mat({ map, vertexColors: true })),
    add(g, back, mat({ color: base, side: T.BackSide })),
  ]
}
const bell = (x, y, a, b) => Math.exp(-((x / a) ** 2 + (y / b) ** 2))
function sphinx(g, map, w) {
  // At the top the uraeus stands proud of the nemes. At the bottom
  // separate the bright plinth from the small remaining neck.
  const outline = [
    426,
    284,
    [
      [22, 211, 216],
      [25, 207, 218],
      [32, 196, 220],
      [37, 173, 245],
      [49, 155, 275],
      [66, 134, 298],
      [86, 127, 305],
      [156, 104, 329],
      [181, 96, 323],
      [194, 97, 319],
      [199, 133, 289],
      [203, 159, 268],
      [219, 173, 253],
      [234, 195, 232],
      [241, 209, 216],
    ],
  ]
  return section(
    g,
    map,
    w.fw,
    w.height,
    0.464,
    outline,
    true,
    (x, y) => {
      const face = bell(x - 215, y - 148, 78, 113),
        brow = bell(x - 212, y - 76, 103, 62)
      return (
        0.28 +
        0.47 * face +
        0.24 * brow +
        0.22 * bell(x - 214, y - 163, 16, 24) +
        0.14 * bell(x - 214, y - 206, 41, 38)
      )
    },
    0x584f43,
  )
}
function baboons(g, map, w) {
  // The four forms rise from a single granite block. Each figure has
  // a projecting head, a pair of raised forelimbs and bent knees.
  return section(
    g,
    map,
    w.width,
    w.height,
    w.depth,
    [
      528,
      349,
      [
        [22, 128, 161],
        [26, 121, 184],
        [35, 114, 203],
        [40, 111, 214],
        [44, 93, 228],
        [57, 82, 298],
        [70, 80, 314],
        [112, 81, 313],
        [208, 84, 315],
        [315, 83, 314],
        [409, 83, 314],
        [450, 87, 313],
        [459, 99, 275],
        [471, 126, 197],
        [476, 139, 176],
      ],
    ],
    false,
    (x, y) => {
      let r = 0.275 + 0.65 * Math.min(1, Math.max(0, (y - 262) / 27))
      for (const center of [71, 202, 320, 439]) {
        const u = x - center
        r += 0.56 * bell(u - 1, y - 101, 37, 30) + 0.385 * bell(u, y - 162, 50, 50)
        for (const k of [-1, 1])
          r += 0.29 * bell(u - k * 36, y - 144, 16, 29) + 0.362 * bell(u - k * 23, y - 210, 19, 50)
      }
      return r
    },
    0x826a59,
  )
}
function lion(g, map, w) {
  return section(
    g,
    map,
    w.length,
    w.height,
    w.width,
    [
      480,
      270,
      [
        [72, 191, 215],
        [76, 186, 224],
        [86, 184, 229],
        [91, 168, 232],
        [104, 152, 234],
        [134, 138, 234],
        [149, 130, 235],
        [152, 100, 235],
        [154, 78, 235],
        [158, 63, 235],
        [165, 57, 235],
        [188, 51, 235],
        [206, 50, 235],
        [223, 56, 235],
        [229, 66, 235],
        [231, 83, 235],
        [234, 115, 235],
        [255, 107, 235],
        [286, 112, 235],
        [320, 119, 236],
        [340, 117, 236],
        [360, 119, 235],
        [386, 133, 235],
        [406, 152, 234],
        [419, 170, 232],
        [433, 188, 223],
        [437, 196, 215],
      ],
    ],
    false,
    (x, y) => {
      const foot = Math.min(1, Math.max(0, (y - 175) / 17))
      return (
        0.29 +
        0.44 * foot +
        0.57 * bell(x - 189, y - 99, 48, 64) +
        0.17 * bell(x - 177, y - 88, 23, 18) +
        0.425 * bell(x - 269, y - 148, 120, 39) +
        0.344 * bell(x - 364, y - 145, 53, 35) +
        0.28 * bell(x - 144, y - 168, 46, 22) +
        0.24 * bell(x - 367, y - 207, 71, 12)
      )
    },
    0xb6a894,
  )
}
// N 420 is a pair of stone jambs. Plate 1 faces the stair, plate 2
// faces the temple. The inner faces are visible from both directions.
function gateway(scene, w, texture) {
  const [x, z] = courtOrigin
  const g = group(scene, x + flight.axis, 0, z + w.t)
  const front = texture('/art/' + w.id + 's.jpg'),
    back = texture('/views/' + w.ark + '-1.jpg')
  const out = []
  for (const sign of [-1, 1]) {
    const body = group(g, sign * 1.454, 0, 0)
    for (const [bottom, top, width, d] of [
      [0, 0.13, 0.566, 0.702],
      [0.13, 3.062, 0.556, 0.7],
      [3.062, 3.159, 0.583, 0.741],
      [3.159, 3.244, 0.625, 0.76],
      [3.244, 3.28, 0.658, 0.78],
    ]) {
      const geom = new T.BoxGeometry(width, top - bottom, d, 3, 8, 3)
      const { uv, normal } = geom.attributes,
        colors = []
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i),
          y = (bottom + (top - bottom) * uv.getY(i)) / w.height
        const n = normal.getX(i),
          b = normal.getZ(i) > 0
        let a, c, py
        if (b) {
          ;[a, c] = sign < 0 ? [68, 117] : [352, 411]
          py = (344 - y * 276) / 376
        } else if (n) {
          ;[a, c] = sign > 0 ? [105, 116] : [365, 374]
          py = (468 - y * 320) / 558
        } else {
          ;[a, c] = sign > 0 ? [39, 103] : [376, 439]
          py = (484 - y * 352) / 558
        }
        uv.setXY(i, (a + u * (c - a)) / 472, 1 - py)
        const light = (0.67 + 0.42 * y) * (n ? 0.73 : 1.028) * (bottom > 3.06 ? 1.092 : 1)
        colors.push(light, light * 0.987, light * 0.957)
      }
      geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      const stone = mat({ map: front, vertexColors: true })
      const reverse = mat({ map: back, vertexColors: true })
      out.push(add(body, geom, [stone, stone, stone, stone, reverse, stone], 0, (bottom + top) / 2, 0))
    }
  }
  return out
}
export function northCourtObject(scene, w, texture) {
  let parts
  if (w.id === 1880) parts = gateway(scene, w, texture)
  else {
    const g = group(scene, w.x, w.y, w.z, w.angle)
    parts = { 1878: sphinx, 1879: baboons, 1881: lion }[w.id](g, texture('/art/' + w.id + 's.jpg'), w)
  }
  for (const part of parts) part.userData.art = w.id
  return parts
}
