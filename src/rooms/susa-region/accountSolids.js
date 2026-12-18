import * as T from 'three'

// Sample the photographed half of rounded seals. Rim and reverse remain
// unprinted. The relief on a cap faces upwards, towards the strip lights.
export function accountSolid(f, include) {
  const [cx, cy, a, b] = f.trace
  const mapped = (x, y, front) => [cx + a * x, cy - b * y, T.MathUtils.smoothstep(front, 0.07, 0.63)]
  if (f.kind === 'roll') {
    const radius = 0.46
    const profile = [
      [0, -0.5],
      [0.415, -0.5],
      [radius, -0.475],
      [0.477, -0.41],
      [0.47, -0.12],
      [0.475, 0.29],
      [0.46, 0.47],
      [0.42, 0.5],
      [0, 0.5],
    ]
    if (a !== 14) {
      // Small axial opening except on the solid heulandite cylinder.
      profile[0][0] = 0.094
      profile.at(-1)[0] = 0.094
      profile.push([0.094, -0.5])
    }
    const roll = new T.LatheGeometry(
      profile.map((v) => new T.Vector2(...v)),
      40,
    )
    include(roll, (x, y, z) => mapped(1.94 * x, y * 1.9, 2 * z))
  } else if (['cap', 'jar'].includes(f.kind)) {
    const cut =
      f.kind === 'cap'
        ? [
            [0, 0],
            [0.26, 0.006],
            [0.35, 0.107],
            [0.475, 0.31],
            [0.5, 0.47],
            [0.47, 0.71],
            [0.31, 0.91],
            [0.17, 0.98],
            [0.06, 0.997],
            [0, 1],
          ]
        : [
            [0, 0],
            [0.31, 0],
            [0.35, 0.032],
            [0.355, 0.32],
            [0.32, 0.42],
            [0.486, 0.55],
            [0.5, 0.69],
            [0.39, 0.86],
            [0.19, 0.98],
            [0, 1],
          ]
    const geo = new T.LatheGeometry(
      cut.map((v) => new T.Vector2(...v)),
      44,
    )
    include(geo, (x, y, z) =>
      f.kind === 'cap' ? mapped(1.88 * x, -1.88 * z, y) : mapped(x * 1.75, 1.91 * (y - 0.5), 2 * z),
    )
  } else if (['sphere', 'oval', 'ball', 'disk'].includes(f.kind)) {
    const g = new T.SphereGeometry(1, 36, 24)
    include(g, (x, y, z) => mapped(0.934 * x, 0.92 * y, z))
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const grain = 1 + 0.012 * Math.sin(6 * x + y) * Math.cos(7 * y + z) + 0.005 * Math.cos(13 * z - x)
      const ellipse = f.kind === 'oval' ? 1 - 0.27 * x * x : 1
      const depth = f.kind === 'disk' && z > 0 ? Math.min(0.44, z) : z
      p.setXYZ(i, x * grain, y * grain * ellipse, depth * grain * ellipse)
    }
    g.computeVertexNormals()
  } else {
    const border = []
    for (let i = 0; i < f.trace.length; i += 2) border.push([f.trace[i], f.trace[i + 1]])
    // Bevel the broken profile, with a dome on the writing face. Successive
    // rings are inset to leave the photographed background outside the UVs.
    const positions = [],
      uv = [],
      index = []
    const n = border.length
    const x0 = border.reduce((sum, p) => sum + p[0], 0) / n
    const y0 = border.reduce((sum, p) => sum + p[1], 0) / n
    const right = border.reduce(
      (sum, [x, y], i) => sum + x * border[(i + 1) % n][1] - y * border[(i + 1) % n][0],
      0,
    )
    if (right > 0) border.reverse()
    const rings = [
      [0.001, -0.49],
      [0.7, -0.48],
      [0.91, -0.43],
      [0.986, -0.26],
      [1, 0.085],
      [0.985, 0.25],
      [0.942, 0.39],
      [0.81, 0.456],
      [0.54, 0.485],
      [0.25, 0.498],
      [0.001, 0.5],
    ]
    for (const [j, [r, t]] of rings.entries()) {
      for (const [i, [x, y]] of border.entries()) {
        positions.push((x - x0) * r, (y0 - y) * r, t + 0.018 * r * Math.sin(x * 0.18 + y * 0.13))
        uv.push(0, 0)
        if (!j) continue
        const l = (j - 1) * n + i,
          m = (j - 1) * n + ((i + 1) % n)
        index.push(l, m, l + n, m, m + n, l + n)
      }
    }
    for (let i = 1, k = (rings.length - 1) * n; i < n - 1; i++) index.push(0, i + 1, i, k, k + i, k + i + 1)
    const geo = new T.BufferGeometry()
    geo.setIndex(index)
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    include(geo, (x, y, z) => [x0 + x * 0.963, y0 - y * 0.963, T.MathUtils.smoothstep(z, 0.09, 0.36)])
    geo.rotateZ((f.turn * Math.PI) / 180)
  }
}
