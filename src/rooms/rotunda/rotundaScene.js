import * as T from 'three'
import { group, box, add, plane, mat } from '../../core/scene.js'
import { byId } from '../../catalog/gallery.js'
import { centres } from './rotunda.js'

const pi = Math.PI
const stone = 0xdac7ad,
  white = 0xf4e5cc,
  gilt = 0xd4a153,
  umber = 0x594035
const put = (map, id, m) => {
  m.userData.art = id
  map.set(id, m)
}
function surface(p, texture, pts, uv, faces, shade) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (shade) g.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  g.setIndex(faces)
  return add(p, g, mat({ map: texture, side: T.DoubleSide, vertexColors: !!shade }))
}
function patch(p, tex, x, y, z, w, h, l, t, r, b) {
  const geo = plane(w, h),
    uv = geo.attributes.uv
  for (let j = 0; j < 4; j++) uv.setXY(j, uv.getX(j) ? r : l, 1 - (uv.getY(j) ? t : b))
  return add(p, geo, mat({ map: tex }), x, y, z)
}
// Each field has its own hit area. All use a single continuous UV projection
// of the vault. Looking up with the Apollo door below reverses east and west.
function dome(g, texture, map) {
  const image = texture('/rooms/rotunda-vault.jpg')
  for (const [id, sectors] of [
    [331, [0]],
    [330, [pi]],
    [332, [pi / 2]],
    [333, [0]],
    [334, [-pi / 2]],
    [335, [pi / 4, (3 * pi) / 4, (5 * pi) / 4, (7 * pi) / 4]],
  ]) {
    const pts = [],
      uv = [],
      indices = []
    for (const axis of sectors) {
      const steps = id === 331 ? 112 : 28,
        half = id === 331 ? pi : id === 335 ? pi / 4 - 0.49 : 0.49
      for (let k = 0; k <= 12; k++) {
        const r = id === 331 ? (2.26 * k) / 12 : 2.26 + (3.51 * k) / 12
        for (let i = 0; i <= steps; i++) {
          const theta = axis + half * ((2 * i) / steps - 1),
            x = r * Math.sin(theta),
            z = r * Math.cos(theta)
          const a = pts.length / 3,
            prev = a - steps - 1
          pts.push(x, 8.64 - 0.028 * r * r, z)
          uv.push(0.503 - (x * 0.388) / 5.77, 0.527 - (z * 0.456) / 5.77)
          if (i && k) indices.push(a, prev, prev - 1, prev - 1, a - 1, a)
        }
      }
    }
    put(map, id, surface(g, image, pts, uv, indices))
  }
}
// Profile sections read from the main museum photographs. Rows are y, left,
// right (pixels at 332px reference height), optionally a shift toward the lens.
const profiles = {
  336: [
    209,
    [
      [23, 101, 112],
      [28, 96, 117],
      [42, 94, 120],
      [53, 99, 115],
      [61, 98, 111],
      [69, 83, 127],
      [86, 75, 134],
      [108, 73, 143],
      [128, 74, 148],
      [152, 73, 149],
      [197, 68, 149],
      [249, 65, 150],
      [264, 65, 129],
      [275, 67, 129],
      [287, 61, 128],
      [302, 56, 132],
      [304, 56, 131],
    ],
    [
      [54, 27, 31],
      [75, 32, 41],
      [91, 42, 47],
      [109, 45, 85],
      [123, 50, 79],
    ],
    [
      [91, 162, 166],
      [103, 156, 162],
      [112, 122, 163],
      [125, 138, 157],
      [157, 145, 156],
      [202, 145, 150],
    ],
  ],
  337: [
    171,
    [
      [27, 78, 89],
      [33, 72, 95],
      [45, 69, 96],
      [58, 76, 90],
      [64, 73, 87],
      [72, 58, 100],
      [84, 49, 106],
      [117, 46, 113],
      [133, 49, 114],
      [151, 44, 115],
      [200, 41, 114],
      [240, 37, 113],
      [270, 35, 119],
      [296, 23, 125],
      [303, 24, 126],
    ],
    [
      [126, 98, 120, 0.19],
      [134, 102, 126, 0.19],
      [143, 111, 145, 0.18],
      [148, 112, 135, 0.18],
      [151, 115, 124, 0.17],
    ],
  ],
  346: [
    221,
    [
      [24, 96, 108],
      [32, 87, 114],
      [48, 90, 119],
      [58, 92, 111],
      [65, 96, 107],
      [73, 82, 136],
      [92, 72, 146],
      [114, 63, 152],
      [134, 59, 146],
      [155, 53, 145],
      [184, 55, 146],
      [220, 62, 147],
      [254, 61, 148],
      [280, 52, 149],
      [295, 47, 149],
    ],
    [
      [49, 51, 53],
      [62, 42, 54],
      [69, 39, 54],
      [80, 47, 57],
      [104, 51, 63],
      [118, 54, 72],
      [124, 58, 68],
    ],
  ],
  350: [
    248,
    [
      [58, 119, 137],
      [64, 106, 146],
      [82, 94, 157],
      [99, 91, 159],
      [126, 94, 156],
      [140, 92, 158],
      [147, 72, 183],
      [161, 62, 194],
      [183, 54, 199],
      [206, 52, 181],
      [226, 62, 162],
      [237, 82, 149],
      [242, 107, 140],
    ],
  ],
  351: [
    248,
    [
      [49, 117, 142],
      [61, 110, 151],
      [82, 100, 159],
      [102, 98, 160],
      [123, 105, 151],
      [134, 101, 140],
      [145, 87, 142],
      [157, 75, 155],
      [173, 56, 176],
      [209, 40, 181],
      [230, 41, 179],
      [246, 58, 157],
      [256, 93, 145],
    ],
  ],
}
function sculpture(s, texture, map, id) {
  const w = byId(id),
    g = group(s, w.x, w.y - w.height / 2, w.z, w.angle)
  const [span, ...parts] = profiles[id]
  const bust = id >= 350,
    base = bust ? 0.135 : id === 346 ? 0.085 : 0.105
  const start = parts[0][0][0],
    end = parts[0].at(-1)[0]
  const width =
    Math.max(...parts.flat().map((row) => row[2])) - Math.min(...parts.flat().map((row) => row[1]))
  const pts = [],
    uv = [],
    indices = [],
    shade = []
  for (const rows of parts) {
    rows.forEach(([v, l, r, d = 0], k) => {
      const y = base + ((end - v) * (w.height - base)) / (end - start)
      for (let j = 0; j <= 36; j++) {
        const a = (2 * pi * j) / 36,
          u = (r + l + (r - l) * Math.sin(a)) / 2
        const half = ((r - l) * w.width) / width / 2
        const rad = Math.min(half * (bust ? 0.79 : 1.09), w.depth * 0.48)
        const index = pts.length / 3
        pts.push(((u - span / 2) * w.width) / width, y, d + rad * Math.cos(a))
        uv.push(u / span, 1 - v / 332)
        const light = 0.57 + 0.43 * Math.abs(Math.cos(a)) - 0.087 * Math.sin(a)
        shade.push(light, light * 0.978, light * 0.935)
        if (j && k) indices.push(index, index - 1, index - 38, index - 38, index - 37, index)
      }
    })
  }
  put(map, id, surface(g, texture('/art/' + id + 's.jpg'), pts, uv, indices, shade))
  if (bust) {
    for (const [y, r, h] of [
      [0.03, 0.112, 0.06],
      [0.084, 0.074, 0.073],
      [0.12, 0.103, 0.034],
    ])
      shaft(g, 0, y, 0, r, h, white)
  } else {
    box(g, 0, base / 2, 0, w.width * 0.89, base, w.depth, id === 346 ? 0x332d24 : stone)
    if (id !== 346) {
      box(g, 0, -0.51, 0, 1.15, 1.02, 0.98, 0x685e58)
      patch(g, texture('/rooms/291854.jpg'), 0, -0.51, 0.494, 1.148, 1.019, 0.193, 0.896, 0.295, 0.996)
      box(g, 0, -0.025, 0, 1.18, 0.055, 1, 0xa89b8e)
      box(g, 0, -0.114, 0.496, 0.2, 0.107, 0.012, white)
    }
  }
}
function shaft(p, x, y, z, r, h, color, marble) {
  const cyl = new T.CylinderGeometry(r * 0.96, r, h, 40, marble ? 22 : 1)
  const tint = [],
    v = cyl.attributes.position,
    uv = cyl.attributes.uv
  for (let i = 0; i < v.count; i++) {
    const a = v.getX(i) / r,
      b = v.getZ(i) / r
    const l = 0.42 + 0.54 * Math.abs(0.67 * a + 0.75 * b) + 0.53 * Math.exp(-95 * (a - 0.35) ** 2)
    const c = new T.Color(color).multiplyScalar(l)
    tint.push(...c)
    if (marble) {
      const [tex, u, v, du, dv] = marble
      uv.setXY(i, u + du * Math.abs(a), 1 - v - dv * uv.getY(i))
    }
  }
  cyl.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  return add(p, cyl, mat({ vertexColors: true, map: marble?.[0] || null }), x, y, z)
}
// One continuous course across the five facets between inscription panels.
// The light fall-off follows the recess and the shadows of the two plinths.
function stonePanel(p, texture, sector, sculpture, upper) {
  const height = upper ? 0.68 : 3.45,
    geo = new T.PlaneGeometry(0.79, height, 5, 14)
  const { uv, position } = geo.attributes
  const tint = []
  for (let i = 0; i < position.count; i++) {
    const y = uv.getY(i),
      x = sector - 6 + position.getX(i) / 0.79
    const edge = Math.min(y * height, (1 - y) * height, 2.5 - Math.abs(x))
    const shade =
      !upper && sculpture ? 0.38 * Math.exp(-1.83 * (x + 0.13) ** 2 - 9.85 * Math.max(0, y - 0.48) ** 2) : 0
    const light = 1.22 + 0.23 * Math.sin(y * pi) - 0.33 * Math.exp(-12 * edge) - shade
    tint.push(light, light * 0.943, light * 0.84)
    uv.setXY(i, 0.217 * x + 0.5, y * height * 0.307)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  add(
    p,
    geo,
    mat({ map: texture('/textures/plaster.jpg'), vertexColors: true }),
    0,
    upper ? 5.031 : 2.77,
    0.107,
  )
}
function rotunda(g, texture, map) {
  dome(g, texture, map)
  const photo = texture('/rooms/291854.jpg')
  for (let j = 0; j < 48; j++) {
    const a = (2 * pi * j) / 48,
      local = group(g, -5.86 * Math.sin(a), 0, -5.86 * Math.cos(a), a)
    const sector = j % 12,
      portal = sector < 3 || sector > 9
    if (!portal) {
      box(local, 0, 3.53, 0, 0.786, 5.04, 0.12, 0xb68648)
      patch(local, photo, 0, 0.515, 0.076, 0.79, 1.03, 0.231, 0.894, 0.301, 0.991)
      if (sector === 3 || sector === 9)
        patch(local, photo, 0, 3.33, 0.078, 0.646, 4.14, 0.669, 0.411, 0.725, 0.845)
      else {
        for (const upper of [true, false]) stonePanel(local, texture, sector, j > 12 && j < 36, upper)
        for (const y of [1.06, 4.51, 4.685, 5.381]) box(local, 0, y, 0.117, 0.799, 0.026, 0.043, 0xc9b797)
        if (sector === 4 || sector === 8) {
          const x = sector === 4 ? -0.37 : 0.37
          box(local, x, 2.778, 0.126, 0.038, 3.47, 0.033, 0xd7c2a3)
          box(local, x, 5.033, 0.126, 0.038, 0.705, 0.033, 0xd7c2a3)
        }
      }
    }
    box(local, 0, 6.87, 0, 0.787, 1.95, 0.12, 0xbe8b4c)
    for (const [y, d, h, c] of [
      [5.59, 0.23, 0.065, umber],
      [5.75, 0.28, 0.25, stone],
      [5.92, 0.38, 0.075, white],
      [6, 0.36, 0.064, 0xffe5a7],
      [7.7, 0.29, 0.126, gilt],
    ])
      box(local, 0, y, 0.065, 0.798, h, d, c)
    for (const x of [-0.25, 0, 0.25]) box(local, x, 5.765, 0.216, 0.115, 0.12, 0.08, white)
  }
  for (const s of [-1, 1]) {
    const door = group(g, 0, 0, s * 5.78, s < 0 ? 0 : pi)
    for (const x of [-1, 1]) {
      box(door, x * 1.705, 2.83, 0, 0.906, 5.69, 0.15, stone)
      box(door, x * 1.249, 2.46, 0.104, 0.108, 4.92, 0.196, umber)
    }
    box(door, 0, 5.22, 0, 2.51, 0.85, 0.18, stone)
    if (s === 1) {
      patch(door, photo, 0, 6.744, 0.313, 3.83, 1.272, 0.354, 0.216, 0.628, 0.353)
      patch(door, photo, 0, 5.148, 0.123, 2.47, 0.34, 0.407, 0.42, 0.574, 0.464)
      patch(door, photo, 0, 4.396, 0.126, 2.5, 1.107, 0.41, 0.469, 0.572, 0.668)
    }
  }
  for (const x of [-1.21, 1.21]) {
    box(g, x, 2.75, -5.75, 2.26, 5.5, 0.086, 0xfff8e5)
    for (const u of [-1.1, 0, 1.1]) box(g, x + u, 2.75, -5.65, 0.085, 5.51, 0.125, 0x47392c)
    for (let k = 1; k < 6; k++) box(g, x, k * 0.91, -5.66, 2.31, 0.077, 0.108, 0x47392c)
  }
  for (const id of [338, 339, 340, 341]) {
    const w = byId(id)
    const point = g.worldToLocal(new T.Vector3(w.x, 0, w.z))
    const p = group(g, point.x, 0, point.z)
    box(p, 0, 0.131, 0, 0.89, 0.262, 0.89, 0x675e59)
    for (const [y, r, h] of [
      [0.293, 0.454, 0.072],
      [0.359, 0.403, 0.069],
      [4.724, 0.386, 0.072],
    ])
      shaft(p, 0, y, 0, r, h, white)
    put(
      map,
      id,
      shaft(p, 0, w.y, 0, w.width / 2, w.height, 0xffffff, [
        texture('/art/338s.jpg'),
        0.36,
        0.051,
        0.21,
        0.795,
      ]),
    )
  }
}
// The painted bronze reliefs form four curved returns around the same central
// painting. They share a single catalogue entry and a single interaction mesh.
function percierVault(g, texture, map) {
  const image = texture('/rooms/percier-vault.jpg')
  const pts = [],
    uv = [],
    indices = []
  for (const [x, z, y, u, v] of [
    [1.835, 1.532, 7.35, 0.249, 0.272],
    [2.27, 1.836, 7.32, 0.315, 0.32],
    [3.46, 2.928, 6.86, 0.493, 0.487],
  ]) {
    const k = pts.length / 3
    for (const [sx, sz] of [
      [1, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
    ]) {
      pts.push(sx * x, y, sz * z - 2.48)
      uv.push(0.5 - sx * u, 0.515 - sz * v)
    }
    if (k)
      for (let i = 0; i < 4; i++) {
        const j = k + i,
          n = k + ((i + 1) % 4)
        indices.push(j, n, n - 4, n - 4, j - 4, j)
      }
  }
  put(map, 345, surface(g, image, pts, uv, indices))
  const main = add(
    g,
    plane(3.678, 3.072),
    mat({ map: texture('/art/342s.jpg'), side: T.DoubleSide }),
    0,
    7.35,
    -2.48,
  )
  main.rotation.x = pi / 2
  main.rotation.z = pi
  put(map, 342, main)
  box(g, 0, 7.52, 0, 7.59, 0.14, 12.23, 0xcaa275)
}
function percier(g, texture, map) {
  percierVault(g, texture, map)
  const photo = texture('/rooms/291856.jpg'),
    vault = texture('/rooms/percier-crossing.jpg')
  function pier(x, z, r) {
    box(g, x, 0.51, z, 0.83, 1.02, 0.83, stone)
    box(g, x, 0.066, z, 0.86, 0.13, 0.86, 0xbcab94)
    box(g, x, 1.051, z, 0.896, 0.084, 0.896, 0xc7aa85)
    shaft(g, x, 2.855, z, r, 3.19, 0xd8b7a8, [photo, 0.507, 0.321, 0.018, 0.403])
    for (const [y, radius, h] of [
      [1.134, r + 0.093, 0.085],
      [1.22, r + 0.04, 0.09],
      [4.495, r + 0.044, 0.107],
      [4.578, r + 0.11, 0.087],
    ])
      shaft(g, x, y, z, radius, h, white)
    box(g, x, 4.704, z, 0.84, 0.185, 0.84, stone)
  }
  for (const side of [-1, 1]) {
    pier(side * 1.39, -5.61, 0.25)
    pier(side * 1.48, 5.57, 0.224)
    for (const dx of [-0.514, 0.514])
      for (const dz of [-0.514, 0.514]) pier(side * (2.29 + dx), 1.51 + dz, 0.262)
    for (const segment of [-1, 1]) {
      const trim = group(g, side * 3.55, 0, segment * 3, (-side * pi) / 2)
      for (const height of [0.16, 4.76, 5.394])
        box(trim, 0, height, 0, 6, 0.067, 0.093, height > 5 ? white : 0xc9b69b)
    }
    box(g, 2.29 * side, 0.53, 1.51, 1.78, 1.04, 1.78, stone)
    box(g, 2.29 * side, 5.1, 1.51, 2.19, 0.72, 2.25, stone)
    for (const [y, w, h, c] of [
      [4.85, 2.28, 0.146, 0xb79b76],
      [5.17, 2.32, 0.074, 0x8b6a4f],
      [5.26, 2.43, 0.085, 0xf5deb9],
      [5.38, 2.54, 0.133, white],
      [5.48, 2.49, 0.051, 0xffedc8],
    ]) {
      box(g, 2.29 * side, y, 1.51, w, h, w, c)
      box(g, 3.63 * side, y, 0, w - 1.95, h, 12.02, c)
    }
    box(g, 3.569 * side, 0.61, 0, 0.092, 1.22, 12.05, stone)
    box(g, 3.575 * side, 1.235, 0, 0.129, 0.065, 12.05, 0xb19674)
    const wall = group(g, side * 3.46, 0, 0, (-side * pi) / 2)
    for (let k = 0; k < 3; k++)
      patch(wall, photo, -4.03 + k * 4.02, 6.153, 0, 4.025, 1.352, 0.208, 0.004, 0.385, 0.185)
    for (const z of [-5.82, 5.82]) {
      const niche = group(g, side * 2.5, 0, z, z < 0 ? 0 : pi)
      box(niche, 0, 1.0, 0.174, 1.35, 0.084, 0.678, white)
      box(niche, 0, 0.496, 0.1, 1.31, 0.97, 0.56, stone)
      box(niche, 0, 1.91, 0, 1.31, 1.827, 0.067, 0xb1977d)
      box(niche, 0, 1.79, 0.051, 1.019, 1.541, 0.072, 0xd2bba2)
      for (let i = 0; i <= 20; i++) {
        const a = (pi * i) / 20
        const rim = group(niche, 0.535 * Math.cos(a), 2.375 + 0.535 * Math.sin(a), 0.105)
        rim.rotation.z = a
        box(rim, 0, 0, 0, 0.154, 0.124, 0.075, 0xe6d5ba)
      }
      for (const s of [-1, 1]) box(niche, s * 0.58, 2.84, 0.05, 0.18, 3.55, 0.14, stone)
    }
  }
  for (const z of [-5.57, 5.57]) {
    const end = group(g, 0, 0, z, z < 0 ? 0 : pi)
    box(end, 0, 6.387, -0.04, 7.64, 2.03, 0.13, stone)
    patch(end, vault, 0, 6.14, 0.084, 7.32, 1.51, 0.003, 0.312, 0.995, 0.457)
    box(g, 0, 5.031, z, 7.42, 0.78, 0.804, stone)
    for (const y of [4.65, 4.83, 5.2, 5.39]) box(g, 0, y, z, 7.46, 0.081, 1.08, white)
  }
  const light = group(g, -3.552, 0, 3.766, pi / 2)
  box(light, 0, 2.713, 0, 2.12, 4.031, 0.04, 0xfffbef)
  for (const x of [-1, 0, 1]) box(light, x, 2.717, 0.044, 0.079, 4.03, 0.151, stone)
  box(light, 0, 3.555, 0.064, 2.17, 0.072, 0.148, stone)
  for (const s of [-1, 1]) {
    const frieze = group(g, 0, 0, s < 0 ? 0.36 : 2.67, s < 0 ? pi : 0)
    patch(frieze, vault, 0, 6.135, 0, 7.31, 1.614, 0.004, 0.31, 0.996, 0.471)
  }
  for (let j = 0; j < 25; j++) {
    const a = (pi * j) / 24
    const rib = group(g, 1.214 * Math.cos(a), 5.33 + 1.215 * Math.sin(a), 1.526)
    rib.rotation.z = a
    box(rib, 0, 0, 0, 0.157, 0.174, 2.351, 0xe1bd85)
    for (const z of [-0.99, -0.485, 0, 0.485, 0.99]) box(rib, -0.062, 0, z, 0.085, 0.19, 0.053, 0xfbe2bc)
  }
  for (const id of [307, 343]) {
    const w = byId(id),
      z = id === 307 ? -2.47 : 3.93
    const panel = group(g, 3.46, w.y, z, -pi / 2)
    const span = id === 307 ? 4.38 : 3.37
    box(panel, 0, 0.19, -0.06, span, w.height + 1.39, 0.107, 0xe7d5bc)
    box(panel, 0, 0, -0.008, w.width + 0.065, w.height + 0.065, 0.01, umber)
    put(map, id, add(panel, plane(w.width, w.height), mat({ map: texture('/art/' + id + 's.jpg') })))
    box(panel, 0, -w.y + 0.347, 0.67, span - 0.32, 0.017, 0.017, 0x453a32)
    for (const k of [-1, 0, 1])
      box(panel, (k * (span - 0.32)) / 2, -w.y + 0.17, 0.67, 0.014, 0.345, 0.016, 0x453a32)
    box(panel, w.width / 2 + 0.179, -0.648, 0.043, 0.234, 0.113, 0.062, white)
  }
}
export function buildRotunda(scene, texture) {
  const map = new Map()
  for (const [n, fn] of [
    [704, rotunda],
    [706, percier],
  ]) {
    const [x, z, a] = centres[n]
    fn(group(scene, x, 0, z, a), texture, map)
  }
  for (const id of [336, 337, 346, 350, 351]) sculpture(scene, texture, map, id)
  return map
}
