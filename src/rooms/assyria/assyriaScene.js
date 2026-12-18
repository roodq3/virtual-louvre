import * as T from 'three'
import { assyria } from './assyria.js'
import { add, group, box, plane, mat } from '../../core/scene.js'
import { unit } from '../../core/palace.js'

const pi = Math.PI
const charcoal = 0x4e4540
function base(g, width, h, d, color = 0xdbc7b3) {
  box(g, 0, h / 2 + 0.022, 0, width, h - 0.044, d, color)
  box(g, 0, 0.023, 0, width - 0.026, 0.046, d - 0.026, color === charcoal ? 0x262222 : 0x947f6f)
  box(g, 0, h - 0.008, 0, width + 0.004, 0.017, d + 0.004, color)
  const shade = add(
    g,
    plane(width + 0.62, d + 0.62),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;void main(){vec2 a=abs(p-.5);gl_FragColor=vec4(.09,.05,.02,.52*(1.-smoothstep(.28,.5,a.x))*(1.-smoothstep(.28,.5,a.y)));}',
    }),
    0,
    0.014,
    0,
  )
  shade.rotation.x = -pi / 2
}
// Each relief has an independent outline and an unmirrored projected face.
// Coordinates here are fractions of the photographed stone, top left first.
const edges = {
  672: [
    [0.47, 0.04],
    [0.58, 0],
    [0.69, 0.07],
    [0.69, 0.12],
    [0.91, 0.19],
    [1, 0.38],
    [0.85, 0.41],
    [0.81, 0.86],
    [0.88, 1],
    [0.12, 1],
    [0.19, 0.87],
    [0.17, 0.41],
    [0, 0.38],
    [0.08, 0.17],
    [0.29, 0.13],
    [0.32, 0.06],
  ],
  673: [
    [0, 0.19],
    [0.21, 0.02],
    [0.92, 0],
    [1, 0.15],
    [0.98, 1],
    [0.03, 0.98],
  ],
  674: [
    [0, 0.21],
    [0.07, 0.03],
    [0.44, 0],
    [0.91, 0.03],
    [1, 0.17],
    [1, 0.96],
    [0.05, 1],
  ],
  675: [
    [0, 0.05],
    [0.19, 0],
    [0.82, 0.03],
    [0.95, 0.12],
    [1, 1],
    [0.03, 1],
  ],
  676: [
    [0.17, 0],
    [0.81, 0],
    [1, 0.12],
    [0.99, 0.74],
    [0.7, 1],
    [0.03, 0.99],
    [0, 0.14],
  ],
  677: [
    [0.06, 0],
    [0.74, 0.02],
    [0.98, 0.12],
    [1, 1],
    [0, 1],
  ],
  680: [
    [0, 0.04],
    [0.76, 0],
    [0.84, 0.28],
    [0.84, 0.61],
    [1, 0.62],
    [1, 1],
    [0, 1],
  ],
  681: [
    [0, 0.17],
    [0.075, 0.016],
    [0.55, 0.05],
    [0.64, 0],
    [0.98, 0.04],
    [1, 1],
    [0, 1],
    [0.04, 0.42],
  ],
  682: [
    [0.03, 0.06],
    [0.21, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 0.45],
    [0.11, 0.42],
  ],
  683: [
    [0, 0.29],
    [0.24, 0.31],
    [0.43, 0.41],
    [0.47, 0.15],
    [0.93, 0.08],
    [1, 0],
    [1, 1],
    [0.07, 1],
    [0, 0.9],
  ],
  684: [
    [0, 0],
    [1, 0],
    [1, 1],
    [0.37, 1],
    [0.21, 0.93],
    [0.32, 0.84],
    [0, 0.83],
  ],
  686: [
    [0, 0],
    [0.54, 0],
    [0.67, 0.27],
    [1, 0.47],
    [0.76, 0.92],
    [0.43, 1],
    [0, 0.96],
  ],
  687: [
    [0, 0],
    [0.94, 0],
    [1, 0.4],
    [0.99, 0.98],
    [0.04, 1],
  ],
  688: [
    [0.04, 0.35],
    [0.26, 0.26],
    [0.46, 0],
    [0.86, 0],
    [1, 0.27],
    [0.5, 0.81],
    [0.06, 1],
    [0, 0.84],
    [0.13, 0.64],
  ],
  690: [
    [0.02, 0.56],
    [0.09, 0.31],
    [0.38, 0.04],
    [0.7, 0],
    [0.77, 0.22],
    [0.68, 0.39],
    [0.85, 0.47],
    [1, 1],
    [0.74, 0.99],
    [0.69, 0.87],
    [0.31, 0.91],
    [0.16, 0.71],
    [0.2, 0.63],
  ],
  691: [
    [0, 0.2],
    [0.09, 0.03],
    [0.67, 0.045],
    [0.69, 0.22],
    [0.96, 0.21],
    [1, 0.28],
    [1, 1],
    [0, 0.97],
  ],
}
const crops = {
  672: [0.22, 0.04, 0.75, 0.94],
  673: [0.08, 0.08, 0.94, 0.96],
  674: [0.09, 0.105, 0.92, 0.95],
  675: [0.22, 0.08, 0.79, 0.92],
  676: [0.14, 0.12, 0.88, 0.95],
  677: [0.245, 0.08, 0.75, 0.95],
  680: [0.034, 0.04, 0.966, 0.956],
  681: [0.03, 0.04, 0.98, 0.98],
  682: [0.05, 0.045, 0.95, 0.98],
  683: [0.03, 0.046, 0.98, 0.964],
  684: [0.017, 0.009, 0.98, 0.99],
  686: [0.06, 0.04, 0.93, 0.94],
  687: [0.08, 0.075, 0.95, 0.94],
  688: [0.05, 0.02, 0.97, 0.96],
  689: [0.045, 0.022, 0.96, 0.98],
  690: [0.046, 0.032, 0.96, 0.96],
  691: [0.05, 0.17, 0.94, 0.91],
  692: [0.03, 0.015, 0.98, 0.96],
}
function slab(g, w, map) {
  const { width: W, height: H, id } = w
  const d = w.depth || 0.082
  const path = edges[id] || [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]
  const shape = new T.Shape(path.map(([x, y]) => new T.Vector2((x - 0.5) * W, (0.5 - y) * H)))
  const geo = new T.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - 0.016),
    bevelSize: 0.006,
    bevelThickness: 0.008,
    bevelSegments: 2,
  })
  const side = id < 679 ? 0x827563 : 0xb9a78a
  const body = add(g, geo, mat({ color: side }), 0, 0, -d / 2 + 0.007)
  const face = new T.ShapeGeometry(shape)
  const { position, uv } = face.attributes
  const [l, t, r, b] = crops[id] || [0, 0, 1, 1]
  for (let j = 0; j < uv.count; j++) {
    const u = position.getX(j) / W + 0.5,
      v = 0.5 - position.getY(j) / H
    const a = id === 691 ? 0.18 * u : 0
    uv.setXY(j, l + u * (r - l), 1 - t - (v + a) * (b - t))
  }
  return [add(g, face, mat({ map }), 0, 0, d / 2 + 0.001), body]
}
// Stone animal profiles are lofted in cross sections. Each exposed side
// and the front have separate source photographs from the same ARK.
// Section height, forward and rear limits, half-width at the front,
// front corner setback, half-width at the rear. The nose overhang is
// described by the two close sections at the lower lip.
function animal(g, w, tex) {
  const lion = w.id === 678,
    left = w.id === 670,
    dir = left ? 1 : -1
  const W = lion ? w.depth : w.width,
    D = lion ? w.width : w.depth,
    H = w.height
  const a = group(g, 0, 0, 0, lion ? pi / 2 : 0)
  const sections = lion
    ? [
        [0, 0.26, 0.97, 0.37, 0.046, 0.4],
        [0.15, 0.18, 1, 0.39, 0.06, 0.47],
        [0.28, 0.11, 0.99, 0.42, 0.075, 0.48],
        [0.38, 0.06, 0.98, 0.38, 0.07, 0.49],
        [0.42, 0.12, 0.97, 0.37, 0.078, 0.49],
        [0.51, 0.054, 0.96, 0.36, 0.04, 0.48],
        [0.61, 0, 0.94, 0.36, 0.06, 0.46],
        [0.74, 0.03, 0.92, 0.42, 0.076, 0.42],
        [0.88, 0.15, 0.82, 0.42, 0.085, 0.39],
        [0.98, 0.31, 0.66, 0.36, 0.05, 0.33],
        [1, 0.43, 0.57, 0.13, 0.05, 0.14],
      ]
    : [
        [0, 0.015, 1, 0.476, 0.009, 0.45],
        [0.045, 0, 1, 0.48, 0.006, 0.453],
        [0.072, 0.017, 0.991, 0.469, 0.006, 0.45],
        [0.084, 0.105, 0.96, 0.424, 0.024, 0.398],
        [0.15, 0.139, 0.963, 0.421, 0.023, 0.39],
        [0.25, 0.17, 0.961, 0.395, 0.021, 0.394],
        [0.34, 0.16, 0.969, 0.415, 0.02, 0.42],
        [0.427, 0.15, 0.975, 0.435, 0.026, 0.427],
        [0.51, 0.134, 0.977, 0.45, 0.038, 0.438],
        [0.601, 0.136, 0.975, 0.418, 0.042, 0.434],
        [0.649, 0.152, 0.974, 0.383, 0.048, 0.431],
        [0.667, 0.123, 0.972, 0.265, 0.045, 0.42],
        [0.678, 0.047, 0.968, 0.169, 0.027, 0.417],
        [0.71, 0.007, 0.961, 0.19, 0.036, 0.419],
        [0.747, 0, 0.959, 0.227, 0.047, 0.408],
        [0.81, 0.029, 0.92, 0.269, 0.046, 0.39],
        [0.861, 0.047, 0.819, 0.317, 0.044, 0.362],
        [0.893, 0.048, 0.616, 0.342, 0.034, 0.299],
        [0.923, 0.061, 0.35, 0.331, 0.033, 0.266],
        [0.958, 0.077, 0.231, 0.313, 0.032, 0.23],
        [0.989, 0.096, 0.207, 0.26, 0.026, 0.172],
        [1, 0.116, 0.186, 0.152, 0.018, 0.129],
      ]
  const photo = (i) => tex(i === 0 ? '/art/' + w.id + 's.jpg' : '/views/' + w.ark + '-' + i + '.jpg')
  const res = []
  // Adjacent surfaces share every boundary vertex, even where a front
  // view and a profile have quite different photographic perspectives.
  function strip(n, m, vertex, map, tint) {
    const pos = [],
      uv = [],
      indices = []
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const [x, y, z, u, v] = vertex(j, i / n)
        pos.push(dir * (x - 0.5) * W, (y - 0.5) * H, z * D)
        uv.push(u, 1 - v)
        const k = uv.length / 2 - 1
        if (i && j) indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    res.push(add(a, geo, mat({ side: T.DoubleSide, map, color: tint })))
  }
  const N = sections.length - 1
  const ink = 0xe6d9c9
  const front = (i, t) => {
    const [y, f, , r, c] = sections[i],
      k = 2 * t - 1
    let x = f + c * k * k
    if (!lion && y > 0.08 && y < 0.44) x += 0.051 * Math.exp(-18 * k * k)
    return [
      x,
      y,
      r * k,
      (lion ? 0.505 : left ? 0.525 : 0.494) + dir * k * r * (lion ? 0.643 : left ? 0.424 : 0.438),
      (lion ? 0.864 : left ? 0.943 : 0.949) - y * (lion ? 0.661 : left ? 0.857 : 0.885),
    ]
  }
  strip(32, N, front, photo(1), ink)
  const flank = (sign, i, t) => {
    const [y, f, b, r, c, tail] = sections[i]
    const x = f + c + (b - f - c) * t
    let width = r + (tail - r) * t
    if (!lion && y > 0.082 && y < 0.57 && sign > 0) {
      const legs = Math.max(...[0.234, 0.401, 0.668, 0.899].map((l) => Math.exp(-(((x - l) / 0.058) ** 2))))
      width -= 0.125 * (1 - legs) * Math.sin(pi * t) * Math.min(1, (0.57 - y) * 8)
    }
    if (y > 0.5 && y < 0.9) width += 0.041 * Math.sin(pi * t)
    let u, v
    if (lion) {
      u = sign > 0 ? 0.867 - 0.755 * x : 0.15 + 0.7 * x
      v = 0.87 - y * 0.66
    } else {
      const near = sign > 0 === left
      const hi = left || sign < 0
      u = near ? 0.144 + x * 0.676 : 0.822 - x * 0.653
      v = hi ? 0.935 - 0.135 * x - y * (0.8 - 0.112 * x) : 0.952 - 0.081 * x - y * (0.683 - 0.009 * x)
      if (y > 0.66 && x < 0.258) {
        const p = Math.max(0, Math.min(1, (0.258 - x) * 9))
        u = u * (1 - p) + p * (near ? 0.139 + 0.694 * x : 0.834 - 0.65 * x)
      }
      // Keep the top sampling line inside the stone at the sloping rump.
      if (x > 0.274)
        v = Math.max(v, hi ? 0.192 + 0.125 * x : 0.306 + 0.017 * x) + 0.056 * Math.max(0, y - 0.79)
    }
    return [x, y, width * sign, u, v]
  }
  for (const side of [1, -1])
    strip(44, N, (i, t) => flank(side, i, t), photo(lion ? (side === 1 ? 2 : 0) : side === 1 ? 0 : 2), ink)
  strip(
    8,
    N,
    (i, t) => {
      const [y, , b, , , r] = sections[i]
      return [b, y, (2 * t - 1) * r, 0.52 + 0.06 * t, 0.54 - y * 0.11]
    },
    photo(2),
    0xc6b4a4,
  )
  for (const i of [0, N])
    strip(
      32,
      1,
      (back, t) => {
        const p = back ? flank(2 * t - 1, i, 1) : front(i, t)
        return [...p.slice(0, 3), 0.43 + 0.09 * t, 0.45 + back * 0.05]
      },
      photo(0),
      0xecdece,
    )
  return res
}
export function assyriaObject(s, w, tex) {
  const g = group(s, w.x, w.y, w.z, w.angle)
  if (w.id === 692) {
    g.rotation.set(-pi / 2, 0, 0)
    w = { ...w, width: w.height, height: w.width }
  }
  const all = [670, 671, 678].includes(w.id) ? animal(g, w, tex) : slab(g, w, tex('/art/' + w.id + 's.jpg'))
  for (const p of all) p.userData.art = w.id
  return all
}
export function assyriaRoom(s, cuts, bay) {
  for (const w of assyria) {
    const { id, x, y, z, angle, width, height, depth } = w
    const g = group(s, x, 0, z, angle)
    const bull = id < 672,
      flat = id === 692,
      standing = id < 679
    const dx = flat ? width + 0.78 : width + (bull ? 0.27 : 0.18),
      dz = flat ? height + 0.52 : (depth || 0.08) + (bull ? 0.23 : 0.14)
    if (standing || flat) {
      const h = flat ? y - 0.031 : y - height * 0.5
      base(g, dx, h, dz, bull || id === 677 ? charcoal : 0xdcc8af)
      if (bull) {
        box(g, 0, 0.174, 0, dx + 0.003, 0.016, dz + 0.005, 0x25211e)
        box(g, (id === 670 ? -1 : 1) * (width * 0.5 + 0.055), h + 0.011, 0.15, 0.13, 0.02, 0.19, 0x282521)
      }
      cuts.push([x, z, (Math.abs(w.nx) > 0.5 ? dz : dx) / 2, (Math.abs(w.nx) > 0.5 ? dx : dz) / 2])
    } else {
      box(g, 0, y, -(depth || 0.082) / 2 - 0.032, width + 0.045, height + 0.045, 0.053, 0x847460)
    }
  }
  for (const [x, z] of [
    [690.56, 94.9],
    [690.76, 103.54],
    [691.08, 112.98],
    [691.32, 123.2],
  ]) {
    bay(s, x * unit, z * unit, -pi / 2, 1.58, 4.27, 0.4)
  }
  bay(s, 676.6 * unit, 86 * unit, 0, 1.63, 4.29, 0.46)
  const lights = (x, z, w, d) => {
    const a = group(s, x * unit, 6.36, z * unit)
    box(a, 0, 0.07, 0, w + 0.98, 0.1, d + 0.94, 0xf6eddf)
    for (const k of [-1, 1]) {
      box(a, (k * w) / 2, 0, 0, 0.18, 0.045, d + 0.18, 0x635d54)
      box(a, 0, 0, (k * d) / 2, w, 0.045, 0.18, 0x635d54)
      for (let j = 0.17; j < d; j += 0.94)
        box(a, (k * w) / 2, -0.026, j - d / 2, 0.071, 0.024, 0.079, 0xfffdf6)
      for (let j = 0.38; j < w; j += 0.79)
        box(a, j - w / 2, -0.026, (k * d) / 2, 0.073, 0.024, 0.075, 0xfffdf6)
    }
  }
  for (const [x, z, wide, long] of [
    [676.6, 94, 3.94, 6.58],
    [676.85, 105.5, 4.11, 6.09],
    [677.37, 117.28, 4.28, 7.18],
    [677.72, 130.22, 4.18, 7.7],
    [685.66, 94.86, 5.64, 3.54],
    [685.89, 103.52, 5.65, 2.15],
    [686.56, 133.59, 5.24, 3.96],
    [687.63, 117.88, 3.4, 11.5],
  ])
    lights(x, z, wide, long)
  // Plaster ceiling, pier and the two high horizontal reveals at Nineveh.
  for (const [x, z, w, d] of [
    [676.76, 112.47, 5.78, 32.31],
    [686.31, 114.04, 6.85, 30.52],
  ])
    box(s, x * unit, 6.58, z * unit, w, 0.18, d, 0xf5efdf)
  for (const y of [0.28, 2.17, 3.91]) box(s, 691.77 * unit, y, 133.48 * unit, 0.095, 0.045, 5.24, 0xb6a58e)
  const door = group(s, 680.37 * unit, 0, 137.84 * unit, pi)
  for (const k of [-1, 1]) box(door, k * 1.565, 1.95, 0, 0.12, 3.9, 0.16, 0xbca48b)
  box(door, 0, 5.24, 0, 3.22, 2.91, 0.2, 0xe1cfb9)
  box(door, 0, 3.82, 0, 3.24, 0.13, 0.27, 0xbfa88b)
}
