import * as T from 'three'

// Model in the same 200 px photographic frame as the pottery profiles.
// Signed z faces the visitor, positive y points up.
export function plainSolid(f, include, oval) {
  if (f.whorl) {
    const [cx, cy, r, lobes] = f.whorl
    const [h, w, depth] = f.cm
    const height = f.cone ? h : depth
    const profile = f.cone
      ? [
          [0.17, 0],
          [0.98, 0],
          [1, 0.08],
          [0.93, 0.15],
          [0.32, 0.92],
          [0.24, 1],
          [0.17, 1],
          [0.17, 0],
        ]
      : [
          [0.16, 0],
          [0.92, 0],
          [1, 0.21],
          [1, 0.73],
          [0.88, 1],
          [0.16, 1],
          [0.16, 0],
        ]
    const g = new T.LatheGeometry(
      profile.map(([t, v]) => new T.Vector2(t * w * 0.5, height * v)),
      96,
    )
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i)
      const a = Math.atan2(x, z)
      const tooth = lobes === 6 ? 0.25 : 0.055
      const factor = lobes
        ? 1 -
          tooth *
            T.MathUtils.smoothstep((Math.hypot(x, z) * 2) / w, 0.32, 0.89) *
            T.MathUtils.smoothstep(Math.cos(lobes * a), -0.5, 0.56)
        : 1
      p.setXYZ(i, x * factor, p.getY(i), z * factor)
    }
    g.computeVertexNormals()
    include(g, (x, y, z) => [
      cx + (x * r * 1.91) / w,
      cy + (z * r * 1.91) / w,
      T.MathUtils.smoothstep(y / height, 0.08, 0.22),
    ])
    if (!f.cone) g.rotateX(Math.PI / 2)
    return
  }
  if (f.pebble) {
    const [u, v, xr, yr] = f.pebble
    oval(0, 0, 0, 1, 1, 0.54, (x, y, z) => [u + x * xr, v - y * yr, T.MathUtils.smoothstep(z, 0.01, 0.18)])
    return
  }
  const patch = (x, y, z) => [x, 200 - y, T.MathUtils.smoothstep(z, -0.02, 2)]
  const mass = (x, y, z, rx, ry, rz, angle = 0) => oval(x, 200 - y, z, rx, ry, rz, patch, angle)
  if (f.labret) {
    mass(100, 100, 0, 35, 6.3, 8)
    mass(100, 100, 0, 20, 17, 18)
  } else if (f.figure) {
    // SB 5842. The shallow waist separates torso and folded knees.
    mass(101, 119, 0, 27, 16, 20)
    mass(96, 96, 0, 19, 21, 16, -0.35)
    mass(103, 83, 0, 14, 11, 10)
    for (const sign of [-1, 1]) {
      mass(102, 120, sign * 12, 24, 12, 12, -0.13)
      mass(117, 108, sign * 11, 8, 14, 8, 0.38)
    }
  } else {
    const striped = f.animal === 1
    for (const sign of [-1, 1]) {
      if (striped) {
        mass(71, 113, sign * 8, 6, 10, 5.8)
        mass(104, 113, sign * 8, 6, 12, 6, 0.18)
      } else {
        mass(94, 118, sign * 7, 6, 13, 6, -0.22)
        mass(129, 123, sign * 8, 7, 12, 6, 0.35)
      }
    }
    if (striped) {
      mass(89, 101, 0, 25, 14, 15)
      mass(73, 101, 0, 9, 18, 14, -0.13)
      mass(111, 101, 0, 7.5, 16, 9, 0.33)
      mass(121, 93, 0, 14, 9, 9, -0.48)
      mass(129, 101, 0, 6, 4.5, 4, -0.52)
      for (const sign of [-1, 1]) mass(115, 91, sign * 7, 5, 7, 3, 0.28)
    } else {
      mass(108, 106, 0, 26, 14, 15, -0.24)
      mass(130, 111, 0, 11, 17, 13, 0.29)
      mass(86, 99, 0, 17, 10, 10, -0.37)
      mass(70, 89, 0, 12, 8, 9)
      for (const sign of [-1, 1]) mass(75, 88, sign * 7, 6, 8, 4, 0.25)
    }
  }
}

// Split wide triangles before bending an extruded sherd horizontally.
// Adjacent faces split shared edges at exactly the same coordinates.
export function refineClay(g) {
  const coords = []
  function triangle(a, b, c) {
    const x = Math.abs(a.x - b.x),
      y = Math.abs(b.x - c.x),
      z = Math.abs(c.x - a.x)
    if (Math.max(x, y, z) < 0.023) {
      coords.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
      return
    }
    if (y > x && y >= z) [a, b, c] = [b, c, a]
    else if (z > x && z > y) [a, b, c] = [c, a, b]
    const ab = a.clone().lerp(b, 0.5)
    triangle(a, ab, c)
    triangle(ab, b, c)
  }
  const position = g.attributes.position
  const at = (i) => new T.Vector3().fromBufferAttribute(position, i)
  for (let i = 0; i < position.count; i += 3) triangle(at(i), at(i + 1), at(i + 2))
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  out.setAttribute('uv', new T.BufferAttribute(new Float32Array((coords.length * 2) / 3), 2))
  return out
}
