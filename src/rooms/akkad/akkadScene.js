import * as T from 'three'
import { add, box, group, mat, plane } from '../../core/scene.js'
import { akkad } from './akkad.js'
import { unit as u } from '../../core/palace.js'

// Bounding rectangles traced on the four museum views. Coordinates use
// thumbnails with a height of 170, without the white stands or photo scales.
// The four views are front, right in gallery coordinates, back and left.
const crops = [
  [
    [39, 17, 103, 162],
    [32, 21, 104, 156],
    [25, 12, 97, 165],
    [10, 8, 93, 162],
  ],
  [
    [16, 14, 84, 162],
    [7, 16, 103, 162],
    [22, 14, 95, 162],
    [23, 20, 107, 155],
  ],
  [
    [21, 11, 105, 160],
    [18, 9, 100, 159],
    [14, 10, 102, 163],
    [20, 12, 103, 160],
  ],
  [
    [23, 16, 105, 161],
    [23, 12, 106, 153],
    [17, 14, 102, 161],
    [13, 11, 99, 154],
  ],
  [
    [29, 13, 82, 150],
    [40, 17, 81, 159],
    [21, 8, 77, 164],
    [34, 14, 79, 161],
  ],
  [
    [26, 17, 80, 161],
    [26, 11, 70, 159],
    [15, 7, 74, 163],
    [30, 12, 72, 161],
  ],
  [
    [27, 19, 85, 164],
    [39, 21, 73, 156],
    [24, 19, 78, 161],
    [40, 12, 74, 160],
  ],
  [
    [28, 19, 86, 165],
    [44, 16, 81, 155],
    [22, 14, 79, 162],
    [31, 11, 81, 159],
  ],
  [
    [24, 20, 98, 156],
    [36, 23, 88, 158],
    [6, 10, 112, 165],
    [37, 26, 89, 162],
  ],
  [
    [28, 13, 78, 149],
    [32, 20, 66, 156],
    [23, 22, 72, 158],
    [30, 17, 69, 152],
  ],
  [
    [32, 28, 104, 137],
    [28, 25, 115, 121],
    [16, 13, 105, 128],
    [23, 25, 109, 120],
  ],
  [
    [14, 24, 110, 127],
    [18, 14, 117, 114],
    [15, 25, 106, 116],
    [9, 15, 110, 115],
  ],
  [
    [27, 17, 95, 162],
    [13, 18, 111, 161],
    [28, 16, 100, 160],
    [15, 16, 113, 160],
  ],
  [
    [25, 14, 65, 162],
    [28, 25, 61, 163],
    [20, 27, 58, 159],
    [21, 30, 51, 162],
  ],
]
// Fraction of height down from top, breadth, near and far limits in local depth.
// The recess between the hem and toes is independent of the rear of the seat.
const seated = [
  [0, 0.59, 0.15, 0.49],
  [0.035, 0.9, 0.09, 0.52],
  [0.13, 0.98, 0.1, 0.55],
  [0.21, 1, 0.1, 0.64],
  [0.29, 0.86, 0.105, 0.58],
  [0.32, 0.82, 0.1, 0.56],
  [0.34, 0.9, 0.09, 0.88],
  [0.4, 0.91, 0.08, 0.91],
  [0.45, 0.94, 0.045, 0.93],
  [0.49, 0.94, 0.045, 0.94],
  [0.5, 0.97, 0.01, 0.94],
  [0.54, 0.93, 0.03, 0.96],
  [0.659, 0.97, 0.045, 0.99],
  [0.675, 0.88, 0.045, 0.99],
  [0.694, 0.84, 0.045, 0.81],
  [0.739, 0.82, 0.045, 0.77],
  [0.81, 0.86, 0.04, 0.85],
  [0.842, 0.9, 0.04, 0.99],
  [0.873, 1, 0, 1],
  [0.966, 0.98, 0, 1],
  [1, 0.87, 0.05, 0.94],
]
const upright = [
  [0, 0.45, 0.21, 0.67],
  [0.018, 0.79, 0.14, 0.74],
  [0.049, 0.94, 0.09, 0.74],
  [0.126, 0.99, 0.08, 0.77],
  [0.165, 1, 0.08, 0.88],
  [0.202, 0.96, 0.08, 0.97],
  [0.24, 0.9, 0.08, 0.87],
  [0.263, 0.79, 0.085, 0.78],
  [0.4, 0.75, 0.08, 0.807],
  [0.7, 0.83, 0.08, 0.915],
  [0.79, 0.886, 0.08, 0.951],
  [0.806, 0.88, 0.08, 0.95],
  [0.829, 0.821, 0.08, 0.78],
  [0.881, 0.82, 0.08, 0.8],
  [0.912, 0.907, 0.047, 0.96],
  [0.936, 1, 0, 1],
  [0.978, 0.98, 0.008, 0.99],
  [1, 0.889, 0.071, 0.95],
]
const portrait = [
  [0, 0.21, 0.38, 0.6],
  [0.023, 0.5, 0.24, 0.72],
  [0.07, 0.72, 0.12, 0.85],
  [0.21, 0.94, 0.01, 0.94],
  [0.34, 1, 0, 0.96],
  [0.47, 0.967, 0.03, 0.929],
  [0.58, 0.948, 0.08, 1],
  [0.61, 0.937, 0.11, 0.966],
  [0.65, 0.9, 0.176, 0.935],
  [0.79, 0.825, 0.258, 0.898],
  [0.92, 0.65, 0.36, 0.848],
  [0.978, 0.43, 0.464, 0.798],
  [1, 0.265, 0.51, 0.72],
]
const crowned = [
  [0, 0.28, 0.37, 0.61],
  [0.03, 0.56, 0.18, 0.72],
  [0.125, 0.82, 0.056, 0.887],
  [0.211, 0.886, 0.026, 0.93],
  [0.238, 0.982, 0, 0.968],
  [0.356, 1, 0.029, 1],
  [0.405, 0.976, 0.046, 0.973],
  [0.426, 0.8, 0.061, 0.856],
  [0.48, 0.747, 0.084, 0.82],
  [0.635, 0.715, 0.13, 0.92],
  [0.7, 0.675, 0.184, 0.846],
  [0.9, 0.51, 0.344, 0.802],
  [1, 0.35, 0.377, 0.727],
]
const top = (y, s, d, off) => crowned.map(([h, w, b, f]) => [y * h, w * s, b * d + off, f * d + off])
const profiles = {
  718: upright.slice(0, 12).map(([t, w, b, f]) => [t / 0.806, w, b, f]),
  719: [
    [0, 0.52, 0.2, 0.65],
    [0.052, 0.9, 0.09, 0.91],
    [0.115, 0.93, 0.09, 0.81],
    [0.31, 0.85, 0.1, 0.802],
    [0.733, 0.89, 0.094, 0.93],
    [0.832, 0.742, 0.14, 0.946],
    [1, 0.35, 0.339, 0.744],
  ],
  720: portrait,
  721: crowned,
  722: [
    ...top(0.267, 0.56, 0.44, 0.06),
    ...seated.slice(1).map(([h, w, b, f]) => [0.27 + 0.73 * h, w, b, f]),
  ],
  723: [
    ...top(0.19, 0.538, 0.67, 0.117),
    ...upright.slice(1, 12).map(([h, w, b, f]) => [0.19 + 0.732 * h, w, b, f]),
    [0.8, 0.93, 0.046, 0.93],
    [0.815, 1, 0, 1],
    [1, 1, 0, 1],
  ],
  728: [
    [0, 0.737, 0.083, 0.92],
    [0.026, 0.864, 0.07, 0.927],
    [0.26, 0.971, 0.035, 0.977],
    [0.321, 0.972, 0.035, 0.979],
    [0.448, 1, 0, 1],
    [0.559, 0.961, 0.053, 0.96],
    [0.789, 0.95, 0.049, 0.92],
    [0.86, 0.82, 0.125, 0.888],
    [0.926, 0.58, 0.183, 0.82],
    [1, 0.255, 0.3, 0.68],
  ],
  754: [
    [0, 0.24, 0.37, 0.634],
    [0.048, 0.353, 0.315, 0.686],
    [0.33, 0.58, 0.204, 0.792],
    [0.991, 1, 0, 1],
    [1, 1, 0, 1],
  ],
}
// A closed cross-section is shared by the four cameras. Each sector has
// its own UV projection, keeping the inscriptions readable on both sides.
// SB 61, gabbro, room 227. The damaged neck, robe and square seat
// follow the shoulder, seat and foot in views 0, 2, 5 and 4.
const rulerViews = [
  [24, 31, 97, 159],
  [28, 29, 107, 158],
  [27, 30, 102, 158],
  [22, 29, 98, 161],
]
const ruler = [
  [0, 0.37, 0.22, 0.46],
  [0.024, 0.74, 0.19, 0.48],
  [0.069, 0.86, 0.14, 0.51],
  [0.166, 0.94, 0.13, 0.55],
  [0.214, 0.99, 0.125, 0.65],
  [0.294, 0.98, 0.12, 0.67],
  [0.338, 0.95, 0.12, 0.59],
  [0.365, 0.816, 0.12, 0.69],
  [0.408, 0.882, 0.13, 0.9],
  [0.476, 0.917, 0.116, 0.966],
  [0.521, 0.928, 0.116, 0.98],
  [0.53, 0.978, 0.025, 0.982],
  [0.71, 0.99, 0.017, 0.991],
  [0.816, 0.995, 0.009, 0.993],
  [0.837, 0.95, 0.006, 0.914],
  [0.88, 0.967, 0.004, 0.823],
  [0.924, 1, 0, 1],
  [0.98, 0.985, 0, 0.98],
  [1, 0.884, 0.035, 0.95],
]
export function akkadObject(s, w, texture) {
  const g = group(s, w.x, w.y, w.z, w.angle)
  const id = w.id,
    king = id === 761,
    flat = id > 723 && !king,
    rows = king ? ruler : profiles[id] || (id < 714 ? seated : upright)
  const faces = [],
    divisions = 14
  const power = (n, p) => Math.sign(n) * Math.abs(n) ** p
  for (let side = 0; side < 4; side++) {
    const verts = [],
      uv = [],
      indices = [],
      colors = []
    const bounds = king
      ? rulerViews[side]
      : flat
        ? id === 728
          ? [16, 14, 89, 155]
          : [30, 15, 68, 119]
        : crops[id - 710][side]
    const [x0, y0, x1, y1] = bounds
    const map = king
      ? texture(side ? '/views/' + w.ark + '-' + [0, 2, 5, 4][side] + '.jpg' : '/art/761s.jpg')
      : texture('/art/' + id + ['s', 'l', 'b', 'r'][flat ? 0 : side] + '.jpg')
    for (const [i, [v, breadth, lo, hi]] of rows.entries()) {
      const e = flat ? 0.115 : ((king || id < 714) && v > 0.34) || (id === 722 && v > 0.53) ? 0.46 : 0.832
      for (let k = 0; k <= divisions; k++) {
        const angle = ((side - 0.5 + k / divisions) * Math.PI) / 2,
          x = (power(Math.sin(angle), e) * breadth) / 2,
          z = (hi + lo - 1) / 2 + (power(Math.cos(angle), e) * (hi - lo)) / 2
        verts.push(x * w.width, (0.5 - v) * w.height, z * w.depth)
        // Keep projected profiles inside the photographed shoulder and neck.
        const shoulder = ((king || id < 714) && v < 0.34) || (id === 722 && v < 0.53)
        let t = [x, -z, -x, z][side]
        if (side % 2 && !flat) {
          const mid = (lo + hi - 1) / 2
          const inset = shoulder ? 0.61 : id <= 719 ? 0.782 : 0.858
          t = ((z - mid) * inset + mid + (shoulder ? -0.026 : 0)) * (side === 1 ? -1 : 1)
        }
        const photoHeight =
          id === 710 && side === 1
            ? 164
            : id === 720 && side === 1
              ? 162
              : id === 720 && side === 3
                ? 161
                : 170
        const width = king
          ? [121, 125, 126, 123][side]
          : flat
            ? id === 728
              ? 105
              : 103
            : photoWidths[id - 710][side]
        uv.push(
          (x0 + (x1 - x0) * (0.5 + (side % 2 ? 0.983 : 0.902) * t)) / width,
          1 - (y0 + (y1 - y0) * v) / photoHeight,
        )
        const brightness =
          (side === 0 ? 1.02 : side === 1 ? 0.636 : side === 3 ? 0.755 : 0.78) *
          (0.8 + 0.2 * Math.cos((k / divisions - 0.5) * Math.PI))
        colors.push(brightness, brightness * 0.98, brightness * 0.945)
        const a = i * (divisions + 1) + k
        if (i && k) indices.push(a - divisions - 2, a - 1, a, a - divisions - 2, a, a - divisions - 1)
      }
    }
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geom.setIndex(indices)
    const stone = id === 728 ? 0xb6a38b : id === 723 ? 0xa39479 : 0x383737
    faces.push(
      add(
        g,
        geom,
        mat(
          flat && side
            ? { color: stone, vertexColors: true, side: T.DoubleSide }
            : { map, vertexColors: true, side: T.DoubleSide },
        ),
      ),
    )
    for (const last of [false, true]) {
      const m = last ? (rows.length - 1) * (divisions + 1) : 0
      const [v, , lo, hi] = last ? rows.at(-1) : rows[0],
        cap = []
      for (let j = m; j < m + divisions; j++)
        cap.push(0, (0.5 - v) * w.height, ((hi + lo - 1) * w.depth) / 2, ...verts.slice(j * 3, j * 3 + 6))
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(cap, 3))
      faces.push(add(g, geo, mat({ side: T.DoubleSide, color: last ? 0x211d1a : stone })))
    }
  }
  for (const obj of faces) obj.userData.art = w.id
  return faces
}
const photoWidths = [
  [133, 137, 121, 108],
  [102, 110, 122, 128],
  [118, 118, 118, 118],
  [119, 119, 119, 119],
  [110, 107, 105, 107],
  [113, 107, 91, 105],
  [121, 117, 104, 114],
  [120, 111, 104, 114],
  [119, 126, 121, 125],
  [102, 96, 96, 93],
  [137, 137, 127, 137],
  [124, 125, 122, 124],
  [127, 127, 127, 127],
  [89, 84, 87, 77],
]
function platform(g, width, h, d) {
  const stone = 0xe3cfb3
  box(g, 0, 0.047, 0, width - 0.103, 0.094, d - 0.103, 0xad967d)
  box(g, 0, (h + 0.094) / 2, 0, width, h - 0.094, d, stone)
  box(g, 0, h - 0.009, 0, width + 0.006, 0.018, d + 0.006, 0xf3e4ce)
  const shadow = add(
    g,
    plane(width + 0.65, d + 0.65),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;void main(){vec2 d=abs(p-.5);gl_FragColor=vec4(.09,.04,.02,.56*(1.-smoothstep(.29,.5,d.x))*(1.-smoothstep(.29,.5,d.y)));}',
    }),
    0,
    0.016,
    0,
  )
  shadow.rotation.x = -Math.PI / 2
}
function label(g, x, h, z) {
  const stand = box(g, x, h + 0.024, z, 0.155, 0.035, 0.114, 0x473a30)
  stand.rotation.x = 0.19
  const card = box(g, x, h + 0.044, z, 0.142, 0.003, 0.098, 0xdacdba)
  card.rotation.x = 0.19
}
export function akkadRoom(s, cuts, tex) {
  const half = Math.PI / 2,
    metal = 0x39332d
  for (const w of akkad) {
    const { x, z, angle, id, height, depth, width } = w
    const g = group(s, x, 0, z, angle),
      b = w.y - height / 2
    if (id === 720 || id === 721) {
      if (id === 720) {
        const a = group(s, x, 0, z - 0.22)
        platform(a, 0.826, 0.437, 1.04)
        cuts.push([x, z - 0.22, 0.413, 0.52])
        label(a, -0.25, 0.437, 0.32)
      }
      box(g, 0, (b + 0.376) / 2, 0, id === 720 ? 0.327 : 0.375, b - 0.506, 0.32, 0xddcdb7)
      box(g, 0, b - 0.049, 0, 0.041, 0.105, 0.041, metal)
      continue
    }
    const small = id === 722 || id === 723
    const W = small ? 0.665 : Math.max(width + 0.236, 0.727),
      D = small ? 0.665 : Math.max(depth + 0.22, 0.64)
    const sill = b - (id === 719 ? 0.14 : 0)
    platform(g, W, sill, D)
    label(g, W * 0.32, sill, D * 0.39)
    if (id === 719) {
      box(g, 0, sill + 0.008, 0, 0.424, 0.015, 0.318, metal)
      box(g, 0, sill + 0.097, 0, 0.062, 0.19, 0.054, metal)
    }
    if (small) {
      const y = b + height + 0.14,
        m = mat({ transparent: true, depthWrite: false, opacity: 0.055, side: T.DoubleSide, color: 0x8fb1b9 })
      add(g, new T.BoxGeometry(W - 0.012, y - b, D - 0.012), m, 0, (b + y) / 2, 0)
      for (const k of [-1, 1]) {
        for (const l of [-1, 1])
          box(g, k * (W / 2 - 0.007), (b + y) / 2, l * (D / 2 - 0.007), 0.007, y - b, 0.007, 0x736b53)
        box(g, 0, y, k * (D / 2 - 0.008), W, 0.008, 0.008, 0x6a6148)
        box(g, k * (W / 2 - 0.008), y, 0, 0.008, 0.008, D, 0x6a6148)
      }
    }
    cuts.push([x, z, (Math.abs(w.nx) > 0.5 ? D : W) / 2, (Math.abs(w.nx) > 0.5 ? W : D) / 2])
  }
  // The four piers carry the transversely mounted double-sided cases.
  // The view of the glazed court comes from the west edge of _E1A7944-HDR.
  const wall = group(s, 626.94 * u, 0, 0, half)
  const detail = tex?.('/rooms/291727-full.jpg')
  if (detail) {
    detail.repeat.set(0.187, 0.718)
    detail.offset.set(0.045, 0.257)
  }
  for (const z of [100.94, 109.75, 118.85, 127.85, 136.11]) {
    const a = group(wall, -z * u, 0, 0)
    const W = z === 100.94 || z === 136.11 ? 2.2 : 2.71
    box(a, 0, 2.933, 0.015, W + 0.57, 5.88, 0.1, 0xe6d3bc)
    add(a, plane(W, 5.385), mat(detail ? { map: detail } : { color: 0xf0f5fc }), 0, 2.998, 0.075)
    box(a, 0, 0.218, 0.142, W + 0.167, 0.285, 0.346, 0xe7d3b8)
    for (const k of [-1, 1]) box(a, k * (W / 2 + 0.082), 2.99, 0.135, 0.16, 5.56, 0.21, 0xf6e3cb)
  }
  const center = 635.2 * u
  box(s, center, 6.52, 118.28 * u, 10.7, 0.17, 25.84, 0xfff6e9)
  for (const z of [105.19, 114.29, 123.41, 132.03]) {
    const a = group(s, center, 0, z * u)
    box(a, 0, 6.024, 0, 10.73, 0.89, 1.11, 0xf5ebdf)
    box(a, 0, 5.574, 0, 7.983, 0.04, 0.253, 0x75675b)
    box(a, 0, 5.548, 0, 7.911, 0.024, 0.188, 0xc4b5a2)
    for (let j = -5; j <= 5; j++)
      for (const k of [-1, 1]) box(a, j * 0.735 + k * 0.082, 5.523, 0, 0.12, 0.025, 0.108, 0xfffef7)
  }
}
