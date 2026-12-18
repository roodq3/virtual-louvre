import * as T from 'three'

// The front face of each plaque shares its photo coordinates with the holes.
// Keep the apertures open for both the glass view and the visitor's pick ray.
function plaque(f, include) {
  const line = []
  for (let i = 0; i < f.silhouette.length; i += 2)
    line.push(new T.Vector2(f.silhouette[i], -f.silhouette[i + 1]))
  const outline = new T.Shape(line)
  for (const [x, y, a, b, square] of f.holes || []) {
    const cut = new T.Path()
    if (square) {
      cut.moveTo(x - a + 2, -y + b)
      cut.lineTo(x + a - 2, -y + b)
      cut.quadraticCurveTo(x + a, -y + b, x + a, -y + b - 2)
      cut.lineTo(x + a, -y - b + 2)
      cut.quadraticCurveTo(x + a, -y - b, x + a - 2, -y - b)
      cut.lineTo(x - a + 2, -y - b)
      cut.quadraticCurveTo(x - a, -y - b, x - a, -y - b + 2)
      cut.lineTo(x - a, -y + b - 2)
      cut.quadraticCurveTo(x - a, -y + b, x - a + 2, -y + b)
    } else cut.absellipse(x, -y, a, b, 0, Math.PI * 2, false)
    outline.holes.push(cut)
  }
  const wide = f.cm[1] > 0.75 * f.cm[0]
  const rounded = f.cm[1] > 50
  const g = new T.ExtrudeGeometry(outline, {
    depth: 24,
    bevelThickness: rounded ? 10 : wide ? 2 : 3,
    bevelSize: rounded ? 2.7 : 0.75,
    bevelSegments: 3,
    curveSegments: 20,
  })
  include(g, (x, y, z) => [
    100 + (x - 100) * 0.987,
    100 - (y + 100) * 0.984,
    T.MathUtils.smoothstep(z, 7, 24),
  ])
}

// Taper, socket, foot and raised bands of each bitumen stand.
// The lip returns towards an internal channel instead of a flat black disk.
function vessel(f, include) {
  const [cx, top, base, r1, r0, bands] = f.profile
  const cup = f.temple === 'cup'
  const socket = cup ? r1 * 0.918 : r1 * 0.395
  const line = [
    [0, 0],
    [r0 * 0.95, 0],
    [r0, 0.016],
    [r0, 0.036],
  ]
  if (!cup) line.push([r0 * 0.972, 0.057], [r0 * 0.965, 0.091])
  const trim = cup
    ? [0.8, 0.875]
    : bands === 1
      ? [0.395]
      : bands === 2
        ? [0.303, 0.72]
        : [0.106, 0.758, 0.834]
  for (const y of trim) {
    const r = r0 + (r1 - r0) * y
    line.push([r * 0.98, y - 0.025], [r * 1.016, y - 0.009], [r * 1.014, y + 0.006], [r * 0.98, y + 0.022])
  }
  line.push(
    [r1, 0.954],
    [r1, 0.99],
    [r1 * 0.965, 1],
    [socket * 1.06, 1],
    [socket, 0.982],
    [socket * 0.97, 0.91],
    [socket * 0.82, cup ? 0.14 : 0.66],
    [0, cup ? 0.11 : 0.62],
  )
  const g = new T.LatheGeometry(
    line.map(([r, h]) => new T.Vector2(r, h * 120)),
    48,
  )
  include(g, (x, y, z) => {
    const a = y / 120
    const along = z / (r0 + (r1 - r0) * a)
    const mark = T.MathUtils.smoothstep(along, 0.08, 0.42)
    const rim = Math.hypot(x, z) / (r0 + (r1 - r0) * a)
    return [cx + x * 0.95, base - 3 - (base - top - 6) * a, mark * T.MathUtils.smoothstep(rim, 0.87, 0.98)]
  })
}

// Nine lapis curls. The larger central curl has a transverse perforation.
export const curls = [
  [0, 0, 0, 1, 98, 60, 11, 19],
  [-5.4, 0, 1.9, 0.51, 26, 61, 5, 10],
  [-5.1, 0, 3.8, 0.52, 39, 95, 5, 9],
  [-3.5, 0, 5.8, 0.53, 63, 124, 5, 10],
  [-1.6, 0, 6.7, 0.63, 85, 149, 6, 11],
  [1, 0, 6.6, 0.63, 106, 151, 5, 10],
  [3.6, 0, 5.7, 0.56, 134, 127, 6, 10],
  [5.2, 0, 3.7, 0.52, 151, 95, 6, 10],
  [5.3, 0, 1.7, 0.49, 167, 63, 5, 10],
]
export function curlShape(part, include) {
  const [, , , s, cx, cy, a, b] = part
  const path = []
  for (let step = 0; step <= 33; step++) {
    const u = step / 33,
      t = u * 2.32 * Math.PI + 0.75
    const r = 0.004 + u * 0.0033
    path.push(new T.Vector3(Math.sin(t) * r, Math.cos(t) * r, 0.0045 - u * 0.009))
  }
  path.push(new T.Vector3(0.004, -0.003, -0.012))
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(path), 42, 0.00325, 10, false)
  g.scale(s, s, s)
  include(g, (x, y, z) => [
    cx + (x * a) / (0.011 * s),
    cy + (z * b) / (0.016 * s),
    T.MathUtils.smoothstep(y / s, -0.004, 0.002),
  ])
}
export function templeSolid(f, include) {
  if (f.temple === 'cut') plaque(f, include)
  else if (f.temple === 'curls') curlShape(curls[0], include)
  else vessel(f, include)
}
