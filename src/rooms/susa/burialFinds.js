import * as T from 'three'

// The photographed face is the xy plane (y up). Coordinates in each
// silhouette are measured on a 200-unit square around the catalogue plate.
// Set relief before reorienting the whole piece to match the 2016 display.
const pi = Math.PI
const { clamp, smoothstep } = T.MathUtils
const point = ([x, y, z]) => new T.Vector3(x, y, z)
const contour = (a) => a.map(([x, y]) => new T.Vector2(x, -y))

function facing(include, laid, turn = 0, flip = false) {
  const rot = new T.Matrix4().makeRotationZ(turn)
  if (flip) rot.multiply(new T.Matrix4().makeRotationY(pi))
  if (laid) rot.premultiply(new T.Matrix4().makeRotationX(-pi / 2))
  const inv = rot.clone().invert()
  const p = new T.Vector3()
  return (g, map) => {
    // susaGeometry merges all components of an object into one pickable mesh.
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    g.applyMatrix4(rot)
    include(g, (x, y, z) => {
      p.set(x, y, z).applyMatrix4(inv)
      return map(p.x, -p.y, flip ? -p.z : p.z)
    })
  }
}

function curve(xyz, r, steps = 16, sides = 8) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(xyz.map(point)), steps, r, sides)
}

function oval(x, y, z, a, b, c) {
  return new T.SphereGeometry(1, 16, 10).scale(a, b, c).translate(x, -y, z)
}

function lathe(x, y, z, profile, sides = 24) {
  const pts = profile.map(([r, h]) => new T.Vector2(r, h))
  return new T.LatheGeometry(pts, sides).translate(x, -y, z)
}

function cast(shape, thickness, edge) {
  return new T.ExtrudeGeometry(new T.Shape(contour(shape)), {
    depth: thickness,
    bevelSize: edge,
    bevelThickness: edge,
    bevelSegments: 2,
  }).translate(0, 0, -thickness / 2)
}

// Joined sections with pointed ends and a continuous median ridge. The ends
// are closed by fans, so the tools can be viewed edge-on through the glass.
function relief(rows, sides, profile) {
  const pos = [],
    tris = []
  for (let j = 0; j < rows.length; j++) {
    const [v, left, right, depth] = rows[j]
    for (let i = 0; i < sides; i++) {
      const a = (i * 2 * pi) / sides
      const [x, z] = profile(i, j, a)
      pos.push(0.5 * (left + right + x * (right - left)), -v, z * depth)
      const q = j * sides + i,
        next = j * sides + ((i + 1) % sides)
      if (j) tris.push(q - sides, next - sides, q, q, next - sides, next)
    }
  }
  const low = (rows.length - 1) * sides
  for (let i = 1; i < sides - 1; i++) tris.push(0, i + 1, i)
  // Pair the two lips of the bottom edge instead of spanning a flint notch.
  for (let i = 0; i < sides / 2; i++) {
    if (i) tris.push(low + i, low + i + 1, low + sides - i)
    if (i + 1 < sides / 2) tris.push(low + sides - i - 1, low + ((sides - i) % sides), low + i + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setIndex(tris)
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.BufferAttribute(new Float32Array((2 * pos.length) / 3), 2))
  geo.computeVertexNormals()
  return geo
}

// Split tang, almond, plain tang and fine leaf, from left to right on the
// high shelf. The flake scars are modelled as irregular facets on both faces.
const flints = {
  20877: [
    [51, 95, 98, 1],
    [58, 86, 104, 4],
    [69, 78, 113, 6],
    [82, 70, 124, 8],
    [90, 67, 129, 8],
    [99, 63, 134, 9],
    [110, 60, 137, 10],
    [118, 59, 139, 9],
    [125, 60, 138, 7],
  ],
  20874: [
    [45, 99, 102, 1],
    [53, 91, 110, 3],
    [66, 81, 121, 5],
    [81, 71, 131, 6],
    [97, 63, 136, 7],
    [112, 58, 141, 8],
    [125, 55, 142, 9],
    [139, 56, 140, 8],
    [151, 60, 135, 6],
    [161, 70, 126, 4],
    [167, 84, 114, 2],
    [169, 94, 106, 1],
  ],
  20876: [
    [56, 96, 99, 1],
    [64, 90, 104, 2],
    [78, 84, 112, 4],
    [91, 79, 117, 5],
    [105, 78, 120, 6],
    [116, 79, 120, 6],
    [128, 80, 120, 5],
    [133, 82, 119, 4],
  ],
  20875: [
    [39, 102, 104, 1],
    [55, 97, 108, 3],
    [70, 92, 111, 4],
    [87, 89, 114, 5],
    [103, 87, 116, 5],
    [117, 86, 117, 6],
    [132, 86, 116, 6],
    [151, 89, 114, 5],
    [163, 92, 111, 4],
    [172, 96, 108, 3],
    [177, 100, 105, 1],
  ],
}

function flint(n, add) {
  const rows = flints[n]
  const tang = n === 20877 || n === 20876
  const shape = tang ? [...rows, [0, rows.at(-1)[1], rows.at(-1)[2], 3]] : rows
  const sides = 32
  const g = relief(shape, sides, (i, j, a) => {
    const faceted = 0.89 + 0.09 * Math.cos(13 * i + 7 * j + n)
    const r = 1 - 0.018 * Math.sin(5 * j + 4 * i)
    return [r * Math.cos(a), faceted * Math.sin(a)]
  })
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = -p.getY(i),
      z = p.getZ(i)
    const a = (2 * pi * (i % sides)) / sides
    const j = Math.floor(i / sides)
    if (tang && j === shape.length - 1) {
      // The wing tips flank two separate concavities at the base.
      const k = Math.min(i % sides, sides - (i % sides))
      const edge =
        n === 20877
          ? [138, 137, 132, 130, 130, 132, 134, 155, 158, 155, 135, 131, 132, 135, 139, 142, 142]
          : [136, 135, 134, 133, 134, 151, 154, 155, 156, 156, 155, 154, 134, 134, 135, 136, 137]
      y = edge[k]
      if (n === 20877 && k >= 6 && k <= 10) x = 100 + (8 - k) * 5
      if (n === 20876 && k >= 4 && k <= 12) x = 100 + (8 - k) * 2.32
      if (n === 20876 && (k === 5 || k === 11)) x += k === 5 ? 1.8 : -1.8
    } else if (j > 0 && j < shape.length - 1) {
      y += 1.8 * Math.cos(3 * a + 0.91 * j)
      x += 1.65 * Math.sin(a) * Math.cos(7 * a + 0.5 * j)
    }
    p.setXYZ(i, x, -y, z)
  }
  g.computeVertexNormals()
  add(g, (x, y, z) => [x, y, 0.16 + 0.83 * smoothstep(z, 0, 1.35)])
}

// Rows are length, left and right edge, and half-thickness. On the chisels
// length runs horizontally in the object photograph. SB 6810 has one bevel.
const blades = {
  12202: [
    [19, 91, 104, 1.7],
    [21, 90, 105, 2.7],
    [31, 94, 101, 3.5],
    [50, 94, 101, 3.3],
    [59, 92, 103, 3.3],
    [65, 89, 106, 3],
    [74, 83, 113, 3.1],
    [81, 85, 112, 3],
    [99, 87, 110, 2.6],
    [132, 90, 108, 2.4],
    [150, 93, 106, 2.1],
    [174, 96, 103, 1.4],
    [183, 98, 101, 0.6],
  ],
  12199: [
    [27, 94, 109, 1.3],
    [30, 90, 113, 2.3],
    [41, 96, 105, 3.9],
    [82, 96, 105, 3.8],
    [93, 95, 107, 3.6],
    [101, 91, 113, 3.4],
    [107, 84, 120, 3.4],
    [114, 85, 119, 3.2],
    [134, 89, 114, 3],
    [151, 95, 110, 2.5],
    [173, 99, 104, 1.1],
    [181, 100, 102, 0.5],
  ],
  10206: [
    [38, 95, 107, 2.3],
    [46, 97, 105, 3.5],
    [66, 97, 105, 3.6],
    [76, 92, 110, 3.8],
    [82, 91, 112, 3.5],
    [85, 95, 108, 3.6],
    [100, 95, 109, 3.8],
    [131, 96, 107, 3],
    [153, 98, 105, 2.3],
    [169, 100, 103, 1.1],
  ],
  6810: [
    [26, 94, 100, 2.3],
    [31, 93, 101, 3.4],
    [70, 90, 103, 3.6],
    [115, 87, 105, 3.6],
    [157, 84, 107, 3.2],
    [171, 83, 109, 2.5],
    [176, 84, 107, 1.1],
    [179, 91, 101, 0.32],
  ],
  10773: [
    [26, 95, 100, 1],
    [37, 94, 101, 2.5],
    [95, 90, 104, 3],
    [142, 87, 106, 2.5],
    [168, 84, 108, 1.9],
    [173, 84, 109, 0.97],
    [176, 89, 104, 0.25],
  ],
  10765: [
    [30, 87, 107, 3.2],
    [34, 85, 108, 4.5],
    [82, 82, 111, 4.3],
    [125, 77, 114, 3.8],
    [160, 74, 119, 3],
    [169, 73, 120, 2],
    [172, 79, 115, 0.8],
    [173, 88, 105, 0.36],
  ],
}

function blade(n, add) {
  const rows = blades[n],
    chisel = [6810, 10773, 10765].includes(n)
  const g = relief(rows, 18, (i, j, a) => {
    const bevel = n === 6810 && j > 4 ? 3.2 / rows[j][3] - 1 : 0
    const z =
      Math.sin(a) * (chisel ? 0.62 + 0.38 * Math.abs(Math.sin(a)) : 0.28 + 0.72 * Math.abs(Math.sin(a)))
    return [Math.cos(a), z + bevel]
  })
  add(g, (x, y, z) => {
    const v = chisel ? x : y
    const u = chisel ? y : x
    return [u, v, 0.05 + 0.9 * smoothstep(z, -0.15, 1.2)]
  })
}

// Keep the individual notches and shoulders, including the narrow, off-axis
// tang of SB 14355 and the possible three-toothed pin head SB 14340.
const prongs = {
  14353: [
    [89, 39],
    [93, 45],
    [98, 66],
    [100, 70],
    [103, 68],
    [109, 45],
    [111, 44],
    [110, 86],
    [104, 90],
    [101, 135],
    [102, 144],
    [100, 148],
    [92, 148],
    [94, 110],
    [96, 91],
    [87, 86],
  ],
  14319: [
    [84, 37],
    [87, 36],
    [90, 61],
    [95, 65],
    [99, 61],
    [105, 37],
    [108, 39],
    [112, 95],
    [101, 94],
    [98, 165],
    [92, 167],
    [92, 161],
    [95, 95],
    [80, 94],
  ],
  14355: [
    [89, 27],
    [92, 25],
    [95, 35],
    [99, 56],
    [102, 59],
    [104, 55],
    [106, 28],
    [109, 29],
    [113, 73],
    [111, 89],
    [108, 97],
    [109, 180],
    [103, 181],
    [98, 92],
    [91, 91],
  ],
  14347: [
    [83, 31],
    [86, 37],
    [89, 64],
    [94, 84],
    [99, 91],
    [102, 89],
    [107, 76],
    [112, 42],
    [114, 43],
    [114, 114],
    [100, 116],
    [99, 176],
    [95, 178],
    [94, 120],
    [92, 116],
    [82, 115],
  ],
  14373: [
    [84, 44],
    [89, 45],
    [98, 73],
    [101, 73],
    [113, 36],
    [116, 36],
    [116, 84],
    [114, 106],
    [107, 128],
    [106, 172],
    [99, 174],
    [95, 124],
    [86, 109],
  ],
  14340: [
    [82, 52],
    [94, 72],
    [99, 42],
    [106, 64],
    [119, 52],
    [115, 66],
    [107, 87],
    [106, 109],
    [100, 160],
    [97, 159],
    [94, 129],
    [91, 89],
  ],
}

function fork(n, add) {
  const g = cast(prongs[n], 4, 0.58)
  // Hammered head tapers out to the ends of the tines.
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = -p.getY(i),
      x = p.getX(i)
    const t = smoothstep(v, 32, 97)
    p.setZ(i, p.getZ(i) * (0.29 + 0.71 * t) + 0.6 * Math.sin(v * 0.072 + x * 0.16))
  }
  g.computeVertexNormals()
  add(g, (x, y, z) => [100 + 0.974 * (x - 100), y, 0.05 + 0.9 * smoothstep(z, -0.1, 1.6)])
}

// Top of stem, point, axis and radius in the original plate. Each pin lies
// with its head towards the rear, as in Darafsh's photograph 1225.
const stems = {
  13992: [25, 188, 103, 2.85, -2],
  9388: [31, 182, 94, 2.7, 3],
  13111: [62, 191, 98, 3.15, -0.4],
  15061: [13, 185, 101, 1.8, -1],
  13993: [26, 190, 101, 3, -0.6],
  13994: [11, 187, 98, 3.2, 1.3],
  13110: [24, 187, 103, 2.9, -1.9],
  14212: [14, 192, 102, 2.8, 2],
  14001: [53, 171, 99, 3.7, 0.8],
}

function pin(n, add) {
  const [top, end, cx, r, bend] = stems[n]
  const axis = (t) => cx + bend * t + (n === 13994 ? 2.7 : n === 13992 ? -1.2 : -0.5) * Math.sin(pi * t)
  const stem = Array.from({ length: 16 }, (_, i) => {
    const t = i / 15,
      x = axis(t)
    const radius = r * (1 - 0.57 * t) * (n === 14001 ? 1 : i === 15 ? 0.09 : i === 14 ? 0.76 : 1)
    return [top + t * (end - top), x - radius, x + radius, radius]
  })
  const g = relief(stem, n === 14212 ? 8 : 12, (_, __, a) => [Math.cos(a), Math.sin(a)])
  add(g, (x, y, z) => {
    const a = axis((y - top) / (end - top))
    return [a + (x - a) * 0.55, y, 0.09 + 0.76 * smoothstep(z, -0.4, 0.91)]
  })
  const tip = (x, y, z) => [cx + (x - cx) * 0.77, y, 0.17 + 0.81 * smoothstep(z, -0.71, 1.5)]
  if (n === 13111) {
    const palm = cast(
      [
        [81, 41],
        [84, 45],
        [88, 43],
        [86, 15],
        [88, 10],
        [90, 11],
        [91, 32],
        [94, 34],
        [96, 14],
        [99, 17],
        [100, 32],
        [103, 33],
        [104, 16],
        [108, 15],
        [109, 27],
        [107, 38],
        [112, 41],
        [115, 38],
        [116, 41],
        [111, 51],
        [101, 64],
        [100, 68],
        [95, 68],
        [94, 62],
        [85, 53],
      ],
      2.4,
      0.45,
    )
    add(palm, (x, y, z) => [x, y, 0.15 + 0.8 * smoothstep(z, -0.5, 1.1)])
  } else if (n === 9388) {
    add(oval(93.8, 26, 0, 10.1, 9.7, 7.2), tip)
    add(oval(92.3, 29.1, 6.4, 4.6, 5.2, 2.1), tip)
    for (const s of [-1, 1]) {
      const neck = 94 + s * 8
      add(
        curve(
          [
            [neck, -23, 0],
            [neck + 3 * s, -18, 0],
            [neck + 2 * s, -14, 0],
            [neck - s, -11, 0.55],
          ],
          2.1,
        ),
        tip,
      )
      add(oval(94 + 10 * s, 30, 0, 2.9, 2.3, 2.1), tip)
      add(oval(92.3 + s * 3.8, 25, 6.5, 1.75, 1.15, 1.1), tip)
    }
  } else if (n === 15061) {
    const path = Array.from({ length: 33 }, (_, i) => {
      const a = i * 0.175
      return [99 + 3.34 * Math.cos(a), -13 + 3.4 * Math.sin(a), 0]
    })
    add(curve(path, 1.05, 32), (x, y) => [x, y, 0.81])
  } else if (n === 14212) {
    add(
      lathe(
        cx,
        15,
        0,
        [
          [0, 0],
          [1.67, 0],
          [1.1, 6.7],
          [1.8, 8.6],
          [0, 8.8],
        ],
        8,
      ),
      tip,
    )
  } else if (n === 13994) {
    add(
      lathe(
        cx,
        12,
        0,
        [
          [0, 0],
          [5, 0.2],
          [5, 5.1],
          [1.9, 5.5],
          [1.7, 8],
          [0, 8.5],
        ],
        24,
      ),
      tip,
    )
  } else if (n === 14001) {
    add(oval(cx, 47, 0, 9.1, 8.1, 8.2), tip)
    const wire = new T.TorusGeometry(8.18, 0.83, 7, 30)
    wire.rotateX(-0.89).rotateZ(0.64).translate(cx, -47, 0)
    add(wire, (x, y) => [98 + 0.26 * (x - cx), 38.8 + 0.11 * (y - 47), 0.85])
  } else if (n === 13110) {
    // Ribbed lapis and the silver cup below it.
    const bead = new T.SphereGeometry(1, 60, 18)
    const p = bead.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i)
      const radius = 6.47 + 0.36 * Math.cos(12 * Math.atan2(z, x))
      p.setXYZ(i, cx + x * radius, -18.2 + p.getY(i) * 7.1, z * radius)
    }
    bead.computeVertexNormals()
    add(bead, tip)
    add(
      lathe(cx, 26, 0, [
        [0, 0],
        [3.2, 0.65],
        [5.85, 3.7],
        [6.2, 4.8],
        [5.6, 4.8],
        [3.6, 2.6],
        [0, 2.6],
      ]),
      tip,
    )
  } else {
    const small = n === 13992
    add(oval(cx, small ? 22.2 : 20.3, 0, small ? 4.7 : 7.25, small ? 3.8 : 7.6, small ? 4.7 : 7.25), tip)
    if (!small) add(oval(cx, 12.7, 0, 2.6, 1.8, 2.6), tip)
  }
}

function folded(add) {
  // SB 11382. Unequal legs meet at the fold. The pointed end stays free.
  const bend = new T.CatmullRomCurve3(
    [
      [53, -73, 0],
      [53, -105, 0],
      [55, -145, 0.6],
      [60, -147, 0.5],
      [79, -137, 0],
      [119, -101, -1],
      [146, -81, -1],
      [165, -71, -0.5],
    ].map(point),
  )
  const path = new T.TubeGeometry(bend, 50, 1, 10)
  const p = path.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / 11) / 50
    const v = bend.getPointAt(t)
    const r = 4.8 - 3.85 * t * t
    p.setXYZ(i, v.x + (p.getX(i) - v.x) * r, v.y + (p.getY(i) - v.y) * r, v.z + (p.getZ(i) - v.z) * r)
  }
  path.computeVertexNormals()
  add(path, (x, y, z) => [x, y, 0.25 + 0.68 * smoothstep(z, -0.25, 1.6)])
  add(oval(54.6, 65, 0, 7.7, 7.1, 7.7), (x, y, z) => [
    54 + (x - 54) * 0.83,
    y,
    0.49 + 0.48 * smoothstep(z, 0, 2),
  ])
  add(
    lathe(54.6, 73, 0, [
      [0, 0],
      [5, 0.4],
      [7.4, 2.9],
      [7.5, 4],
      [0, 4],
    ]),
    (x, y) => [54 + 0.55 * (x - 54), 70.5, 0.95],
  )
}

function grooming(n, add) {
  if (n === 9389) {
    const txt = (x, y, z) => [100 + 0.78 * (x - 100), y, 0.2 + 0.69 * smoothstep(z, 0, 3)]
    add(
      lathe(100, 181, 0, [
        [0, 0],
        [3.3, 0.5],
        [6, 26],
        [11, 69],
        [14.5, 121],
        [11.4, 121],
        [7.6, 86],
        [0, 31],
      ]),
      txt,
    )
    for (let i = 0; i < 4; i++) {
      const x = 96 + i * 3.6,
        offset = i === 1 ? -8 : i === 2 ? 1 : 2
      const turn = i === 0 ? -6 : i === 3 ? 1 : -1.7
      const z = i % 2 === 0 ? 2.5 : -3.9
      add(
        curve(
          [
            [x, -72, z],
            [x, -51, z],
            [x + turn, -39 + offset * 0.3, z],
            [x + turn * 1.22, -38 + offset * 0.32, z],
          ],
          1.88,
        ),
        txt,
      )
      add(oval(x + turn * 1.22, 38 - offset * 0.32, z, 3.28, 2.96, 3.45), txt)
    }
    add(new T.TorusGeometry(4.32, 1.61, 8, 20).translate(92, -38, 2.8), txt)
  } else {
    // Three projecting rods slide into the same tapered sheath, bent near the foot.
    const rows = [
      [101, 95, 106, 5.5],
      [114, 95, 105, 5],
      [139, 96, 103, 4],
      [151, 97, 103, 3.2],
      [164, 102, 106, 2.5],
      [176, 108, 110, 1.6],
    ]
    add(
      relief(rows, 16, (_, __, a) => [Math.cos(a), Math.sin(a)]),
      (x, y, z) => [x, y, 0.18 + 0.73 * smoothstep(z, 0, 0.9)],
    )
    for (const [x, dx, y, r] of [
      [96, 1, 53, 1.24],
      [100, 0.4, 43, 1.22],
      [103, 4, 30, 1],
    ]) {
      add(
        curve(
          [
            [x, -108, 0],
            [x, -82, 0.3],
            [x + 0.36 * dx, -62, 0],
            [x + dx, -y, 0],
          ],
          r,
        ),
        (u, v) => [u, Math.max(y + 1, v), 0.86],
      )
    }
  }
}

// Both sockets appear on the left in the case, opposite the photographed
// side. Fold the bottom rim around the bore, leaving the opening clear.
function axe(n, add) {
  const bronze = n === 6814
  const paint = (x, y, z) => [x, y, 0.14 + 0.81 * smoothstep(z, -0.25, 2.8)]
  const rows = bronze
    ? [
        [11, 72, 76, 0.33],
        [13, 68, 87, 0.8],
        [18, 58, 101, 1.12],
        [29, 58, 99, 1.76],
        [81, 62, 88, 3.5],
        [107, 62, 86, 4.8],
        [122, 61, 86, 5.4],
        [134, 63, 88, 6.8],
        [159, 63, 92, 9.8],
      ]
    : [
        [21, 60, 65, 0.36],
        [24, 57, 73, 0.86],
        [31, 58, 84, 1.1],
        [42, 58, 91, 1.88],
        [55, 58, 94, 2.34],
        [66, 58, 93, 2.9],
        [78, 59, 89, 3.51],
        [92, 59, 81, 4.1],
        [106, 59, 76, 4.42],
        [121, 58, 76, 5.8],
        [134, 58, 79, 7.1],
        [146, 58, 87, 10.3],
      ]
  const blade = relief(
    rows.map(([x, y0, y1, d]) => [x, -y1, -y0, d]),
    16,
    (_, __, a) => [Math.cos(a), Math.sin(a)],
  )
  add(blade.rotateZ(pi / 2), paint)
  const socket = lathe(
    0,
    0,
    0,
    [
      [0.81, 0],
      [0.98, 0],
      [1, 0.025],
      [1, 0.94],
      [1.012, 0.99],
      [1, 1],
      [0.81, 1],
      [0.81, 0],
    ],
    36,
  )
  const p = socket.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      t = 1 - p.getY(i),
      b = p.getZ(i)
    const x = bronze ? 174 - 3 * t + 17 * a : 155 - 5 * t + (14 - 8.5 * t) * a
    const v = bronze ? 59 + 2 * a + t * (80 - 15 * a) : 57 + t * (74 + 24 * a)
    p.setXYZ(i, x, -v, (bronze ? 16 : 14) * b * (1 - 0.12 * t))
  }
  socket.computeVertexNormals()
  add(socket, paint)
  if (bronze) {
    add(
      cast(
        [
          [123, 78],
          [157, 67],
          [154, 123],
          [150, 117],
          [145, 112],
          [138, 110],
          [132, 113],
          [129, 122],
          [124, 122],
        ],
        9,
        1.5,
      ),
      paint,
    )
    add(
      curve(
        [
          [156, -151, 0],
          [156, -126, 8],
          [157, -98, 12],
          [158, -77, 10],
          [161, -56, 8],
        ],
        2.18,
      ),
      paint,
    )
    add(new T.TorusGeometry(16.3, 1.84, 7, 32).rotateX(pi / 2).translate(173, -92, 0), paint)
  }
}

function mace(add) {
  const x = 96.7
  const paint = (u, v, z) => [x + 0.68 * (u - x), clamp(v, 36.8, 174), 0.22 + 0.71 * smoothstep(z, -2, 4)]
  add(
    lathe(
      x,
      175,
      0,
      [
        [7.6, 0],
        [13, 0],
        [14.5, 2],
        [14.3, 3.4],
        [10.9, 5],
        [10.9, 8],
        [13, 9],
        [13, 11],
        [11, 13],
        [10.5, 56],
        [11, 62],
        [12.6, 64],
        [12, 65],
        [12.6, 66],
        [11.7, 68],
        [13, 132],
        [15.1, 134],
        [14, 136],
        [14.9, 138],
        [13.7, 140],
        [7.6, 140],
        [7.6, 0],
      ],
      32,
    ),
    paint,
  )
  // Alternating columns of bosses and narrow zigzag fillets.
  for (let j = 0; j < 4; j++) {
    const a = pi / 8 + (j * pi) / 2
    const place = (r, y, da = 0) => [x + r * Math.sin(a + da), -y, r * Math.cos(a + da)]
    for (let k = 0; k < 5; k++) {
      const y = 49 + k * 12.4
      const g = lathe(
        0,
        0,
        0,
        [
          [0, 0],
          [4.48, 0],
          [4.18, 2.43],
          [3.16, 4.29],
          [1, 5.73],
          [0, 5.88],
        ],
        10,
      )
      add(
        g
          .rotateX(pi / 2)
          .rotateY(a)
          .translate(...place(11.67, y)),
        paint,
      )
    }
    for (const da of [0.47, 1.1])
      add(curve([place(13, 42, da), place(12.1, 74, da), place(11.67, 108, da)], 0.98, 12, 6), paint)
    const path = Array.from({ length: 13 }, (_, i) => place(13 - 0.1 * i, 43 + 5.2 * i, i % 2 ? 0.51 : 1.06))
    add(curve(path, 0.83, 36, 6), paint)
  }
}

function mirror(add) {
  const paint = (x, v, z) => [x, v, 0.12 + 0.83 * smoothstep(z, -2.1, 1.72)]
  const disc = lathe(
    0,
    0,
    0,
    [
      [0, -1.2],
      [23, -1.44],
      [39, -2.1],
      [52, -3.1],
      [54, -2.6],
      [54, 0.63],
      [53, 1],
      [40, 2.3],
      [23, 3.33],
      [0, 3.66],
    ],
    54,
  )
  add(disc.rotateX(pi / 2).translate(99, -84, 0), paint)
  add(
    cast(
      [
        [76, 131],
        [121, 131],
        [110, 139],
        [107, 145],
        [107, 155],
        [111, 175],
        [87, 175],
        [91, 155],
        [91, 145],
        [88, 140],
      ],
      3.3,
      0.95,
    ),
    paint,
  )
}

function wheelNails(add) {
  // Each nail has a conical head and a narrower tang. Pick them as one set.
  const samples = [
    [34, 150],
    [24, 109],
    [39, 74],
    [69, 50],
    [104, 38],
    [139, 52],
    [160, 80],
    [172, 117],
    [164, 150],
  ]
  const profile = [
    [0, 0],
    [0.46, 0.3],
    [1.13, 6],
    [1.93, 15.3],
    [6.8, 16.3],
    [6.64, 17.6],
    [3.93, 23.9],
    [1.37, 27.2],
    [0, 27.6],
  ]
  for (const [i, [u, v]] of samples.entries()) {
    const a = 0.17 + i * 0.053
    const x = 9 + 23 * i - 0.28 * i * i
    const z = 20 - 1.14 * Math.max(i - 1, 0) ** 2
    const standing = i < 2
    const g = lathe(0, 0, 0, profile, 12)
    if (!standing)
      g.translate(0, -16.3, 0)
        .rotateX(pi / 2 - 0.394)
        .rotateY(a)
    add(g.translate(x, standing ? 0 : 6.31, z), (p, q, r) => [
      u + 0.32 * (p - x),
      v + 0.19 * (q + 8) + 0.1 * (r - z),
      0.9,
    ])
  }
}

// The gold band twists between the two broad free ends. Cross sections
// retain a flattened face on the inside of the coil.
function earring(add) {
  const rows = Array.from({ length: 49 }, (_, j) => {
    const t = j / 48
    const a = t * 3.05 * pi - 0.51 * pi
    const r = 24 + 1.2 * Math.sin(a)
    const w = (0.14 + 0.86 * Math.sin(pi * t) ** 0.36) * (1 + 0.28 * Math.cos(4 * pi * t - 1.2))
    const v = 102 + 33 * smoothstep(t, 0.21, 0.74)
    return [v, 97 + r * Math.sin(a), r * Math.cos(a), w, a]
  })
  const g = relief(
    rows.map(([v, x]) => [v, x - 1, x + 1, 1]),
    20,
    (_, __, a) => [Math.cos(a), Math.sin(a)],
  )
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [v, x, z, w, a] = rows[Math.floor(i / 20)]
    const b = (-2 * pi * (i % 20)) / 20
    const radial = 13 * w * Math.max(-0.63, Math.cos(b))
    const height = 16 * w * Math.sin(b)
    const roll = 0.21 * a - 0.5
    const d = radial * Math.cos(roll) - height * Math.sin(roll)
    p.setXYZ(
      i,
      x + d * Math.sin(a),
      -v + height * Math.cos(roll) + radial * Math.sin(roll),
      z + d * Math.cos(a),
    )
  }
  g.computeVertexNormals()
  add(g, (x, v, z) => [
    97 + 0.76 * (x - 97),
    v < 118 ? 102 + 0.79 * (v - 102) : 136 + 0.74 * (v - 136),
    0.26 + 0.7 * smoothstep(z, -5, 14),
  ])
}

// The necklaces hang differently from their catalogue photographs.
// Sample each bead independently, along the local axis of the string.
function stringBeads(add, points, beads, col) {
  const line = new T.CatmullRomCurve3(points.map(point))
  add(new T.TubeGeometry(line, 40, 0.49, 6), (x, v) => [...col, 0.53])
  const total = beads.reduce((a, b) => a + b[2], 0)
  let t = 0
  for (const [u, v, w, r, kind, scale = 0.69] of beads) {
    const next = t + w / total
    const p = line.getPointAt(t),
      q = line.getPointAt(next)
    const h = p.distanceTo(q)
    const axis = q.clone().sub(p).normalize()
    const row =
      kind === 'cone'
        ? [
            [0, 0],
            [0.48, 0.03],
            [1, 0.45],
            [1, 0.55],
            [0.49, 0.98],
            [0, 1],
          ]
        : kind === 'triangle'
          ? [
              [0, 0],
              [0.99, 0.02],
              [1, 0.12],
              [0.2, 0.99],
              [0, 1],
            ]
          : [
              [0, 0],
              [0.83, 0.04],
              [1, 0.16],
              [0.99, 0.83],
              [0.85, 0.98],
              [0, 1],
            ]
    const g = lathe(0, 0, 0, row, 12).scale(r, h, kind === 'triangle' ? r * 0.33 : r)
    g.rotateZ(Math.atan2(-axis.x, axis.y)).translate(p.x, p.y, p.z)
    add(g, (x, y, z) => [
      u + scale * (x - p.x - (axis.x * h) / 2),
      v + scale * (y + p.y + (axis.y * h) / 2),
      0.42 + 0.53 * smoothstep(z, -r, r * 0.4),
    ])
    t = next
  }
}

function necklace(n, add) {
  if (n === 14264) {
    const lapis = [
      [48, 54],
      [52, 49],
      [58, 45],
      [65, 41],
      [72, 36],
      [78, 33],
      [85, 30],
      [92, 28],
      [99, 25],
      [108, 23],
      [116, 26],
      [124, 29],
      [131, 34],
      [138, 40],
      [146, 49],
      [152, 57],
      [155, 65],
    ]
    stringBeads(
      add,
      [
        [-66, 0, 0],
        [-35, -4, 0],
        [0, -6, 0],
        [35, -4, 0],
        [66, 0, 0],
      ],
      lapis.map(([u, v], i) => [u, v, i % 4 === 1 ? 5 : 8, 2.9, 'barrel', 0.54]),
      [102, 24],
    )
    const left = [
      [44, 58],
      [45, 64],
      [45, 74],
      [45, 84],
      [45, 90],
      [45, 94],
      [45, 99],
      [46, 106],
      [46, 110],
      [46, 114],
      [46, 119],
      [46, 124],
      [47, 128],
      [47, 132],
      [48, 137],
      [50, 142],
      [52, 149],
      [58, 157],
    ]
    const right = [
      [155, 72],
      [155, 79],
      [155, 84],
      [155, 89],
      [155, 95],
      [155, 101],
      [155, 107],
      [155, 114],
      [155, 119],
      [155, 123],
      [154, 127],
      [153, 132],
      [152, 138],
      [150, 142],
      [147, 148],
      [144, 154],
      [138, 157],
      [133, 162],
    ]
    for (const s of [-1, 1]) {
      const beads = (s < 0 ? left : right).map(([u, v], i) => {
        const r = 3.32 + (2.29 * i) / 17
        return [u, v, i < 4 ? 7.5 : 5.5, r, i < 4 ? 'barrel' : 'cone', 0.62]
      })
      stringBeads(
        add,
        [
          [s * 66, 0, 0],
          [s * 73, -36, 0],
          [s * 68, -66, 0],
          [s * 52, -91, 0],
          [s * 31, -102, 0],
        ],
        beads,
        [48, 135],
      )
    }
    const stone = lathe(0, 0, 0, [
      [0, -32],
      [11, -31],
      [14, -28],
      [17, -18],
      [18, 0],
      [16, 19],
      [13, 29],
      [10, 32],
      [0, 32],
    ])
    add(
      stone
        .scale(1, 1, 0.35)
        .rotateZ(pi / 2)
        .translate(0, -103, 0),
      (x, y, z) => [96 + x * 0.96, 162 + 0.94 * (y - 103), 0.45 + 0.53 * smoothstep(z, -0.2, 3)],
    )
    return
  }
  // SB 6626. Two banded stones, silver fittings with dotted circles,
  // paired triangular pendants and a small dark coil.
  const row = [
    [46, 127, 8, 4.8],
    [48, 113, 12, 5.65, 'cone'],
    [55, 95, 18, 4.1, 'cone'],
    [66, 76, 16, 7.3, 'triangle'],
    [83, 68, 9, 2.3],
    [92, 61, 11, 6.1, 'cone'],
  ]
  const opposite = [
    [154, 125, 8, 4.65],
    [152, 112, 11, 5.76, 'cone'],
    [151, 100, 6, 3.4],
    [142, 88, 16, 5, 'cone'],
    [125, 77, 16, 7.4, 'triangle'],
    [116, 70, 8, 2.7],
    [106, 61, 11, 5.93, 'cone'],
  ]
  for (const s of [-1, 1]) {
    stringBeads(
      add,
      [
        [s * 42, -10, 0],
        [s * 44, -24, 0],
        [s * 31, -52, 0],
        [s * 14, -71, 0],
        [s * 2, -78, 0],
      ],
      s < 0 ? row : opposite,
      [92, 61],
    )
    const u = s < 0 ? 72 : 134
    add(oval(s * 26, 10, 0, 16.85, 14.64, 7.55), (x, y, z) => [
      u + 0.98 * (x - s * 26),
      136 + 0.87 * (y - 10),
      0.51 + 0.45 * smoothstep(z, -1, 3),
    ])
  }
  stringBeads(
    add,
    [
      [-10, -10, 0],
      [0, -11, 0],
      [10, -10, 0],
    ],
    [
      [95, 136, 3, 2],
      [101, 136, 13, 4.7, 'cone'],
      [113, 136, 4, 2],
    ],
    [100, 136],
  )
  for (let i = 0; i < 3; i++) {
    add(new T.TorusGeometry(5.55, 1.48, 7, 20).rotateX(pi / 2).translate(0, -79 - i * 2.48, 0), (x, v) => [
      103 + x * 0.86,
      49 + (v - 81) * 0.73,
      0.94,
    ])
  }
}

export function burialFind(f, include) {
  const n = f.no
  if (flints[n]) flint(n, facing(include, false))
  else if (blades[n]) blade(n, facing(include, true, n === 10206 ? pi / 2 : 0))
  else if (prongs[n]) fork(n, facing(include, true))
  else if (stems[n]) pin(n, facing(include, true))
  else if (n === 11382) folded(facing(include, true, 0.76))
  else if (n === 9389 || n === 11383) grooming(n, facing(include, true, n === 11383 ? pi / 2 : 0))
  else if (n === 6814 || n === 6809) axe(n, facing(include, n === 6814, n === 6814 ? -0.42 : 0, true))
  else if (n === 2744) mace(facing(include, false))
  else if (n === 11373) mirror(facing(include, true, pi / 2))
  else if (n === 6626 || n === 14264) necklace(n, facing(include, false, 0, n === 6626))
  else if (n === 5693) earring(facing(include, false))
  else if (n === 15557) wheelNails(facing(include, false))
  else throw new Error('Unknown burial object SB ' + n)
}
