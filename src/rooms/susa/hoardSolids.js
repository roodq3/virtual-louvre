import * as T from 'three'

// Outer radius and height from the foot to the lip. The interior returns to a raised floor.
// The painted jar and its inverted bowl have separate walls, including the concealed neck.
const profiles = {
  jar: [
    0.43, 0, 0.46, 0.011, 0.46, 0.041, 0.42, 0.054, 0.54, 0.094, 0.685, 0.173, 0.82, 0.29, 0.919, 0.46, 0.946,
    0.607, 0.938, 0.678, 0.994, 0.694, 1, 0.71, 0.97, 0.724, 0.921, 0.729, 0.724, 0.807, 0.59, 0.838, 0.55,
    0.866, 0.545, 0.934, 0.566, 0.954, 0.63, 0.981, 0.635, 0.997,
  ],
  cover: [
    0.34, 0, 0.34, 0.069, 0.39, 0.086, 0.46, 0.117, 0.61, 0.19, 0.75, 0.319, 0.839, 0.469, 0.887, 0.643,
    0.907, 0.807, 0.938, 0.888, 0.989, 0.933, 1, 0.959, 0.995, 0.992,
  ],
  bottle: [
    0.18, 0, 0.47, 0.07, 0.84, 0.246, 0.986, 0.468, 1, 0.582, 0.902, 0.695, 0.748, 0.756, 0.649, 0.796, 0.637,
    0.901, 0.83, 0.946, 0.86, 0.987,
  ],
  shoulder: [
    0.69, 0, 0.76, 0.06, 0.854, 0.36, 0.923, 0.53, 1, 0.63, 0.99, 0.657, 0.776, 0.716, 0.741, 0.78, 0.75,
    0.91, 0.84, 0.978, 0.834, 1,
  ],
  lowjar: [
    0.58, 0, 0.777, 0.11, 0.916, 0.284, 1, 0.536, 0.991, 0.574, 0.824, 0.77, 0.83, 0.919, 0.891, 0.983,
  ],
  carinated: [
    0.34, 0, 0.367, 0.043, 0.346, 0.117, 0.784, 0.497, 1, 0.636, 0.994, 0.665, 0.686, 0.728, 0.601, 0.779,
    0.595, 0.95, 0.696, 0.988,
  ],
  foot: [
    0.36, 0, 0.36, 0.085, 0.32, 0.112, 0.802, 0.437, 0.99, 0.686, 0.987, 0.734, 0.536, 0.824, 0.552, 0.922,
    0.678, 0.98,
  ],
  hourglass: [
    0.769, 0, 0.838, 0.023, 0.858, 0.083, 0.79, 0.351, 0.777, 0.729, 0.789, 0.89, 0.852, 0.917, 0.971, 0.95,
    1, 0.985,
  ],
  beaker: [0.58, 0, 0.638, 0.023, 0.68, 0.15, 0.744, 0.362, 0.879, 0.682, 1, 0.997],
  bevel: [0.11, 0, 0.325, 0.134, 0.685, 0.534, 0.787, 0.77, 0.975, 0.895, 1, 0.98],
  dish: [0.207, 0, 0.581, 0.218, 0.793, 0.441, 0.815, 0.716, 0.921, 0.815, 1, 0.91, 0.976, 0.989],
  tray: [0.56, 0, 0.699, 0.028, 0.89, 0.21, 0.934, 0.46, 0.962, 0.817, 1, 1],
  pan: [0.19, 0, 0.39, 0.092, 0.658, 0.339, 0.881, 0.705, 1, 1],
  bowl: [0.18, 0, 0.44, 0.102, 0.726, 0.375, 0.916, 0.699, 1, 1],
  pot: [0.32, 0, 0.67, 0.109, 0.884, 0.285, 0.98, 0.584, 1, 0.782, 0.969, 1],
  chip: [0.26, 0, 0.54, 0.155, 0.78, 0.409, 0.992, 0.956, 1, 1],
  spout: [0.19, 0, 0.67, 0.097, 0.86, 0.26, 0.991, 0.49, 0.99, 0.644, 0.925, 0.854, 0.879, 0.939, 0.939, 1],
}
// Centre, bottom, lip and half width within a square enclosing the original image.
const images = {
  0: [100, 177, 60, 46],
  69: [100, 156, 91, 53],
  18: [101, 119, 103, 62],
  20: [101, 138, 95, 39],
  23: [102, 140, 95, 39],
  25: [73, 141, 79, 38],
  26: [99, 149, 73, 37],
  27: [99, 142, 86, 34],
  28: [100, 149, 72, 42],
  29: [100, 152, 55, 42],
  31: [102, 124, 100, 62],
  32: [101, 125, 104, 54],
  33: [101, 150, 66, 46],
  34: [101, 125, 99, 51],
  37: [98, 124, 99, 42],
  43: [100, 167, 70, 39],
  44: [100, 167, 76, 40],
  45: [100, 152, 90, 43],
  46: [100, 151, 91, 40],
  47: [100, 148, 89, 47],
  48: [102, 135, 99, 59],
  49: [102, 136, 94, 49],
  50: [102, 144, 90, 46],
  51: [98, 129, 103, 48],
  52: [99, 126, 104, 51],
  53: [101, 125, 101, 54],
}
function vessel(f, include) {
  const kind = f.hoard,
    n = f.no
  const shape = profiles[kind],
    [cx, base, top, a] = images[n]
  const shell = [],
    inner = []
  const ratio = (2 * f.cm[0]) / (f.cm[1] - (kind === 'spout' ? 3.4 : 0))
  const thick = f.stone ? 0.1 : n === 0 || n === 69 ? 0.058 : 0.026
  for (let i = 0; i < shape.length; i += 2) {
    const r = shape[i],
      y = shape[i + 1] * ratio
    shell.push(new T.Vector2(r, y))
    if (y > ratio * 0.07) inner.unshift(new T.Vector2(r - thick, y))
  }
  const path = [new T.Vector2(0, 0), ...shell, ...inner, new T.Vector2(0, ratio * 0.08)]
  const g = new T.LatheGeometry(path, 72)
  const p = g.attributes.position
  if (kind === 'chip')
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getZ(i)
      if (v > 0.45 && u < -0.1) p.setY(i, p.getY(i) * (0.52 + 0.06 * Math.cos(37 * u)))
    }
  if (n === 69) g.rotateX(Math.PI)
  g.computeVertexNormals()
  include(g, (x, y, z) => {
    let level = T.MathUtils.clamp((n === 69 ? -y : y) / ratio, 0, 1)
    const r = Math.hypot(x, z)
    let i = 1
    while (i < shell.length - 1 && shell[i].y < level * ratio) i++
    const b = shell[i],
      a0 = shell[i - 1]
    const outer = T.MathUtils.mapLinear(level * ratio, a0.y, b.y, a0.x, b.x)
    const wall = T.MathUtils.smoothstep((r - outer) / thick, -0.9, -0.05)
    // Banded stone and terracotta are visible from either side of the open top shelf.
    const front = T.MathUtils.smoothstep(
      (n === 0 || n === 69 || f.stone ? Math.abs(z) : z) / Math.max(0.02, r),
      0.02,
      0.32,
    )
    return [cx + x * a * 0.945, base + (top - base) * level, (0.26 + 0.74 * front) * wall]
  })
  if (kind === 'spout') {
    const trough = new T.CylinderGeometry(0.131, 0.15, 0.883, 18, 1, true, Math.PI, Math.PI)
    trough.rotateZ(-Math.PI / 2).translate(-1.272, ratio * 0.88, 0)
    include(trough, (x, y, z) => [107 + (-x - 0.8) * 61, 76 + z * 21, 0.92])
  }
}

// Split long edges before bending, including edges shared with the fracture surface.
function subdivideWall(geometry) {
  const position = geometry.attributes.position
  const result = []
  function triangle(a, b, c) {
    const ab = a.distanceToSquared(b),
      bc = b.distanceToSquared(c),
      ca = c.distanceToSquared(a)
    if (Math.max(ab, bc, ca) <= 49) {
      result.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
      return
    }
    if (bc > ab && bc >= ca) [a, b, c] = [b, c, a]
    else if (ca > ab && ca > bc) [a, b, c] = [c, a, b]
    const mid = a.clone().lerp(b, 0.5)
    triangle(a, mid, c)
    triangle(mid, b, c)
  }
  const point = (i) => new T.Vector3().fromBufferAttribute(position, i)
  for (let i = 0; i < position.count; i += 3) triangle(point(i), point(i + 1), point(i + 2))
  return new T.BufferGeometry()
    .setAttribute('position', new T.Float32BufferAttribute(result, 3))
    .setAttribute('uv', new T.BufferAttribute(new Float32Array((result.length * 2) / 3), 2))
}

function tool(f, include) {
  const n = f.no
  const pts = []
  for (let i = 0; i < f.path.length; i += 2) pts.push(new T.Vector2(f.path[i], -f.path[i + 1]))
  let geo = new T.ExtrudeGeometry(new T.Shape(pts), {
    depth: 9,
    bevelSize: 0.67,
    bevelThickness: 1,
    bevelSegments: 3,
  })
  const a = [9, 10, 15, 16, 30].includes(n) ? Math.PI / 2 : n === 19 ? Math.PI : 0
  const flip = [1, 2, 7, 8].includes(n)
  const flat = f.hoard === 'laid' || n === 54
  const centre = new T.Box3().setFromBufferAttribute(geo.attributes.position).getCenter(new T.Vector3())
  const rot = new T.Matrix4().makeRotationZ(a)
  if (flip) rot.multiply(new T.Matrix4().makeScale(-1, 1, -1))
  if (flat) rot.premultiply(new T.Matrix4().makeRotationX(n === 54 ? -0.78 : -Math.PI / 2))
  const inv = rot.clone().invert()
  geo.translate(-centre.x, -centre.y, -centre.z)
  // The glaze follows a curved vessel wall. Invert its sag when projecting the photograph.
  const sag = (x, y) => 0.013 * x * x + 0.008 * y * y
  if (n === 54) {
    geo = subdivideWall(geo)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.43 - sag(p.getX(i), p.getY(i)))
    geo.computeVertexNormals()
  }
  geo.applyMatrix4(rot)
  include(geo, (x, y, z) => {
    const pt = new T.Vector3(x, y, z).applyMatrix4(inv)
    if (n === 54) pt.z = (pt.z + sag(pt.x, pt.y)) / 0.43
    const u = centre.x + pt.x * (n === 12 ? 0.85 : 0.972),
      v = -centre.y - pt.y * 0.972
    return [u, v, T.MathUtils.smoothstep(flip ? -pt.z : pt.z, -1, 4)]
  })
  if (n === 14) {
    const fold = new T.BoxGeometry(92, 6, 10, 16, 2, 2)
    fold.rotateZ(0.32).translate(-4, 18, 0)
    include(fold.toNonIndexed(), (x, y, z) => [94 + x * 0.96, 101 - y * 0.22, z > 0 ? 0.91 : 0])
  }
}

// The adzes have open sockets with separate inner walls and a tapered, asymmetric blade.
function adze(f, include) {
  const n = f.no
  const mirror = n !== 3
  const r = n === 6 ? 0.182 : n === 5 ? 0.112 : 0.144
  const sleeve = new T.LatheGeometry(
    [
      [r * 0.65, 0],
      [r * 0.9, 0],
      [r, 0.13],
      [r * 0.95, 0.74],
      [r, 1],
      [r * 0.68, 1],
      [r * 0.65, 0],
    ].map((p) => new T.Vector2(...p)),
    36,
  )
  const cx = mirror ? r : 1 - r
  sleeve.scale(1, n === 5 ? 0.52 : 1, 1).translate(cx, n === 5 ? 0.48 : 0, 0)
  const map = (x, y, z) => [
    n === 6 ? 48 + 103 * x : 36 + 124 * (mirror ? 1 - x : x),
    [0, 0, 0, 135, 138, 121, 131][n] - [0, 0, 0, 49, 47, 32, 43][n] * y,
    0.33 + 0.65 * T.MathUtils.smoothstep(z, -0.06, 0.043),
  ]
  include(sleeve, map)
  const blade = new T.CylinderGeometry(0.022, 0.097, 0.8, 18, 12, false)
  const p = blade.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = (p.getY(i) + 0.4) / 0.8
    const y = 0.689 + u * 0.085 + Math.sin(u * Math.PI) * 0.078 + p.getX(i) * (n === 4 ? 3 : 2.25)
    const x = r * 1.68 + u * (1 - r * 1.68)
    p.setXYZ(i, mirror ? x : 1 - x, y, p.getZ(i) * (1 + u * 1.8))
  }
  blade.computeVertexNormals()
  include(blade, map)
}

function ornament(f, include) {
  const kind = f.hoard
  if (kind === 'tokens') {
    const pebble = (x, z, cx, cy, large) => {
      const g = new T.SphereGeometry(1, 20, 12).scale(large ? 0.94 : 0.49, 0.5, large ? 0.75 : 0.99)
      if (large) g.rotateY(-0.47)
      include(g.translate(x, 0, z), (u, y, v) => [cx + (u - x) * 6, cy + (v - z) * 8, 0.94])
    }
    pebble(0, -3, 100, 49, true)
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 4; col++)
        pebble((col - 1.5) * 1.74, row * 2.3 - 1.09, 56 + col * 29, 79 + row * 31, false)
  } else if (kind === 'frog') {
    const part = (x, z, a, b, c) =>
      include(new T.SphereGeometry(1, 16, 10).scale(a, b, c).translate(x, 0, z), (u, y, v) => [
        119 + u * 10,
        127 + v * 12,
        0.82,
      ])
    part(0, 0, 0.36, 0.32, 0.51)
    for (const s of [1, -1]) {
      part(0.32 * s, 0.24, 0.19, 0.13, 0.216)
      part(0.22 * s, -0.23, 0.16, 0.23, 0.19)
    }
  } else if (kind === 'beads') {
    // Gold bead group and lapis frog have separate archive records.
    for (const [x, z, cx, cy, rad, len, turn] of [
      [-2, -0.4, 57, 92, 0.29, 0.47, -0.26],
      [-1.86, 0.22, 58, 112, 0.27, 0.32, 0.31],
      [-1.24, 0.64, 79, 143, 0.155, 0.486, 0.78],
      [-0.55, 0.87, 100, 154, 0.24, 0.32, 1.52],
      [0.71, 0.79, 130, 139, 0.24, 0.34, -0.8],
      [1.32, 0.49, 136, 120, 0.14, 0.5, -0.3],
      [1.58, 0.01, 139, 102, 0.28, 0.32, 0.12],
      [1.66, -0.64, 137, 78, 0.3, 0.44, -0.35],
    ]) {
      const g =
        len === 0.44 || len === 0.47
          ? new T.CylinderGeometry(rad, rad, len * 1.25, 24).rotateX(Math.PI / 2)
          : new T.SphereGeometry(1, 20, 14).scale(rad, rad, len)
      include(g.rotateY(turn).translate(x, 0, z), (u, y, v) => [cx + (u - x) * 11, cy + (v - z) * 11, 0.82])
    }
  } else {
    const ring = (x, z, r, t, cx, cy, rad, span, coils = 1) => {
      const path = []
      for (let i = 0; i <= 90; i++) {
        const a = (i * span) / 90
        path.push(
          new T.Vector3(x + r * Math.sin(a), coils > 1 ? (t * 2.1 * coils * i) / 90 : 0, z + r * Math.cos(a)),
        )
      }
      const geo = new T.TubeGeometry(new T.CatmullRomCurve3(path), 84, t, 10, span === Math.PI * 2)
      include(geo, (u, y, v) => [cx + ((u - x) * rad) / r, cy + ((v - z) * rad) / r, 0.76])
    }
    if (kind === 'rings') {
      for (const [x, z, r, cx, cy] of [
        [-2.1, 0, 1.15, 42, 99],
        [0.4, -1.4, 1, 101, 58],
        [0.4, 1.25, 0.94, 154, 101],
        [3.1, 1.3, 0.95, 95, 136],
      ])
        ring(x, z, r, 0.09, cx, cy, 16, 2 * Math.PI)
    } else if (kind === 'bangle') ring(0, 0, 3.19, 0.2, 98, 103, 34, 6.12)
    else ring(0, 0, 2.08, 0.2, 97, 99, 36, Math.PI * 5.35, 2.67)
  }
}

function strainer(include) {
  const pts = [
    [0.26, -0.36],
    [0.46, -0.21],
    [0.57, -0.02],
    [0.62, 0],
    [0.96, 0],
    [1, 0.04],
    [0.97, 0.067],
    [0.6, 0.067],
    [0.545, 0.035],
    [0.48, -0.1],
    [0.26, -0.27],
  ]
  const bowl = new T.LatheGeometry(
    pts.map((v) => new T.Vector2(...v)),
    52,
  ).rotateX(Math.PI / 2)
  include(bowl, (x, y, z) => [70 + x * 40, 97 - y * 25, 0.9])
  // Simplify the perforations to two concentric rings.
  const base = new T.Shape()
  base.absarc(0, 0, 0.26, 0, 2 * Math.PI)
  for (const [count, r] of [
    [1, 0],
    [7, 0.091],
    [13, 0.185],
  ]) {
    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count
      const hole = new T.Path()
      hole.absarc(r * Math.cos(angle), r * Math.sin(angle), 0.026, 0, 2 * Math.PI, true)
      base.holes.push(hole)
    }
  }
  const plate = new T.ExtrudeGeometry(base, { depth: 0.09, bevelEnabled: false, curveSegments: 10 })
  plate.translate(0, 0, -0.36)
  plate.setIndex(Array.from({ length: plate.attributes.position.count }, (_, i) => i))
  include(plate, (x, y, z) => [70 + x * 40, 97 - y * 25, z > -0.3 ? 0.85 : 0.3])
  const handle = new T.TubeGeometry(
    new T.CatmullRomCurve3(
      [
        [0, 0.94, 0],
        [0, 1.21, 0.06],
        [0, 2.18, 0.07],
        [0, 2.57, 0.2],
      ].map((p) => new T.Vector3(...p)),
    ),
    30,
    0.037,
    10,
    false,
  )
  include(handle, (x, y, z) => [110 + 37 * (y - 0.93), 110 + x * 15, 0.91])
}
export function hoardSolid(f, include) {
  const k = f.hoard
  if (profiles[k]) vessel(f, include)
  else if (f.path) tool(f, include)
  else if (k === 'axe') adze(f, include)
  else if (k === 'sieve') strainer(include)
  else if (k === 'rod')
    include(new T.CylinderGeometry(0.12, 0.2, 28, 12).rotateZ(Math.PI / 2), (x, y, z) => [
      102 + y * 3,
      100 + x * 5.7,
      0.85,
    ])
  else if (k === 'disk') {
    const s = new T.Shape()
    s.absarc(0, 0, 1, 0, 2 * Math.PI)
    for (const x of [-0.22, 0.22]) {
      const hole = new T.Path()
      hole.absarc(x, 0.82, 0.044, 0, 2 * Math.PI, true)
      s.holes.push(hole)
    }
    include(new T.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.01, bevelThickness: 0.01 }), (x, y, z) => [
      99 + x * 41,
      104 - y * 40,
      z > 0 ? 0.96 : 0,
    ])
  } else if (k === 'ingot') {
    const g = new T.SphereGeometry(1, 48, 24)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const u = 1 + 0.017 * Math.sin(x * 19 + f.no) * Math.cos(z * 16)
      p.setXYZ(i, x * u, Math.max(-0.07, y * u), z * u)
    }
    g.computeVertexNormals()
    const [cx, cy, a, b] = {
      65: [96, 106, 53, 31],
      66: [100, 103, 49, 25],
      67: [87, 94, 45, 23],
      68: [88, 115, 44, 25],
    }[f.no]
    include(g, (x, y, z) => [
      cx + x * a,
      cy + b * (z * 0.85 - y * 0.6),
      T.MathUtils.smoothstep(y + 0.6 * z, -0.05, 0.36),
    ])
  } else ornament(f, include)
}
