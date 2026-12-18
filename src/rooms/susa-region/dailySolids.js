import * as T from 'three'
import { ornaments } from './dailyOrnaments.js'

// Photographic profiles in a 200 px square. Both shell and inner wall are
// surfaces of revolution. Each row stores (height, radius) in the local frame.
function pottery(f, include) {
  const basin = f.uruk === 'basin3',
    bottle = f.uruk === 'bottle',
    spool = f.uruk === 'spool'
  const profile = basin
    ? [
        [0, 0],
        [0, 13],
        [1, 17],
        [3, 21],
        [6, 25],
        [10, 29],
        [15, 33],
        [20, 36],
        [24, 38],
        [28, 39],
        [28.6, 38.7],
        [28.6, 37.4],
        [28, 37],
        [24, 36],
        [20, 34.2],
        [15, 31.1],
        [10, 26.6],
        [7, 22.3],
        [4, 16],
        [2.6, 10],
        [2.1, 0],
      ]
    : bottle
      ? [
          [0, 0],
          [0, 3.3],
          [4, 3.5],
          [18, 5.2],
          [36, 7.1],
          [56, 9.5],
          [65, 10],
          [69, 9.65],
          [72, 8.3],
          [74, 6.3],
          [75, 4.5],
          [76, 2.25],
          [79.6, 2.22],
          [80, 2.1],
          [80, 1.54],
          [79.5, 1.5],
          [72, 1.55],
          [68, 4],
          [61, 6],
          [39, 0],
        ]
      : spool
        ? [
            [0, 0.75],
            [0.1, 1.45],
            [0.26, 1.6],
            [0.64, 1.55],
            [0.82, 1.15],
            [2.36, 1.15],
            [2.6, 1.6],
            [3.1, 1.54],
            [3.2, 1.4],
            [3.2, 0.75],
            [3, 0.5],
            [0, 0.54],
            [0, 0.75],
          ]
        : [
            [0, 0],
            [0, 2.63],
            [0.5, 2.59],
            [4, 2.52],
            [11, 2.57],
            [17, 2.91],
            [21, 3.34],
            [24, 3.89],
            ...[0, 1, 2, 3, 4].flatMap((i) => [
              [24.5 + i, 4 + i * 0.21],
              [24.81 + i, 4.22 + i * 0.21],
              [25.09 + i, 4.06 + i * 0.21],
            ]),
            [30.4, 5.36],
            [30.9, 5.7],
            [31.2, 5.65],
            [31.2, 5.08],
            [29, 4.51],
            [24, 3.36],
            [17, 2.46],
            [7, 2.1],
            [1, 1.9],
            [1, 0],
          ]
  const rim = profile.findIndex(([y]) => y === f.cm[0])
  const g = new T.LatheGeometry(
    profile.map(([y, r]) => new T.Vector2(r, y)),
    basin ? 112 : 64,
  )
  // Vary the rim by a fraction of a millimetre, preserving both wall faces.
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getX(i), pos.getZ(i)),
      s = 1 + 0.003 * Math.cos(a * 3 + 0.15 * pos.getY(i)) + 0.002 * Math.sin(a * 7)
    pos.setX(i, pos.getX(i) * s)
    pos.setZ(i, pos.getZ(i) * s)
  }
  g.computeVertexNormals()
  let i = 0
  include(g, (x, y, z) => {
    const inner = i++ % profile.length > rim
    if (basin) {
      // Separate projection of the elliptical opening and the flanks.
      if (inner) return [100 + x * 1.75, 90 + z * 0.395, 0.92]
      return [100 + 1.8 * x, 147 - y * 1.94 + Math.max(z, 0) * 0.412, T.MathUtils.smoothstep(z, -4, 15)]
    }
    if (inner) return [100, 100, 2 + 0.9 * (y / f.cm[0])]
    if (bottle) return [101 - x * 1.46, 175 - y * 1.65, T.MathUtils.smoothstep(z, -1.5, 2.1)]
    if (spool) return [101 + x * 15, 130 - y * 19, 0.77]
    return [98 + x * 4.22, 180 - y * 4.87, T.MathUtils.smoothstep(z, -1, 1.3)]
  })
  if (bottle) {
    const path = new T.CatmullRomCurve3(
      [
        [5, 71, 0],
        [8, 73.8, 0],
        [10.3, 75, 0],
        [12.7, 74.7, 0],
        [17, 72.7, 0],
      ].map((a) => new T.Vector3(...a)),
    )
    for (const inside of [false, true]) {
      const spout = new T.TubeGeometry(path, 32, 1, 24, false)
      const p = spout.attributes.position
      for (let j = 0; j < p.count; j++) {
        const t = spout.attributes.uv.getX(j)
        const centre = path.getPointAt(t)
        const v = new T.Vector3()
          .fromBufferAttribute(p, j)
          .sub(centre)
          .multiplyScalar((2.86 - 1.89 * t) * (inside ? 0.63 : 1))
          .add(centre)
        p.setXYZ(j, v.x, v.y, v.z)
      }
      spout.computeVertexNormals()
      include(spout, () => [107, 67, inside ? 2.51 : 0.83])
    }
    const lip = new T.TorusGeometry(0.79, 0.186, 10, 28)
      .rotateY(Math.PI / 2)
      .rotateZ(-0.47)
      .translate(17, 72.7, 0)
    include(lip, () => [104, 62, 0.9])
  }
}

// Starting from the measured outline, refine triangles with shared vertices.
// Distance to the nearest boundary sets the volume on either side, so the
// spindly stems of the pins stay thin and the heads remain rounded.
function carved(f, include) {
  const boundary = []
  const sign = f.flip ? -1 : 1
  for (let j = 0; j < f.silhouette.length; j += 2)
    boundary.push(new T.Vector2(sign * (f.silhouette[j] - 100), 100 - f.silhouette[j + 1]))
  const vertex = boundary.slice()
  let faces = T.ShapeUtils.triangulateShape(boundary, [])
  const edges = boundary.map((v, i) => {
    const b = boundary[(i + 1) % boundary.length]
    const dx = b.x - v.x,
      dy = b.y - v.y
    return [v.x, v.y, dx, dy, Math.max(1, dx * dx + dy * dy)]
  })
  for (let n = 0; n < (f.copper ? 2 : 3); n++) {
    const cache = new Map(),
      next = []
    const midpoint = (i, j) => {
      const k = Math.min(i, j) * 65536 + Math.max(i, j)
      if (!cache.has(k)) {
        cache.set(k, vertex.length)
        vertex.push(vertex[i].clone().lerp(vertex[j], 0.5))
      }
      return cache.get(k)
    }
    for (const [a, b, c] of faces) {
      const ab = midpoint(a, b),
        bc = midpoint(b, c),
        ca = midpoint(c, a)
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca])
    }
    faces = next
  }
  const depth = [],
    links = vertex.map(() => []),
    U = [],
    indices = []
  const front = [],
    back = []
  const dist = vertex.map(({ x, y }) => {
    let ds = Infinity
    for (const [a, b, u, v, l] of edges) {
      const t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / l))
      ds = Math.min(ds, (x - a - t * u) ** 2 + (y - b - t * v) ** 2)
    }
    return Math.sqrt(ds)
  })
  const radius = Math.max(...dist, 0.01)
  const max = Math.min(radius, f.cm[2] < 1 ? 6 : radius)
  for (const [i, s] of dist.entries()) {
    const q = Math.max(0, 1 - s / max)
    depth[i] = Math.sqrt(Math.max(0, 1 - q * q))
  }
  for (const [a, b, c] of faces) {
    links[a].push(b, c)
    links[b].push(a, c)
    links[c].push(a, b)
  }
  for (let k = 0; k < 4; k++) {
    const prev = depth.slice()
    for (const [i, l] of links.entries()) {
      if (l.length && dist[i] > 0.01)
        depth[i] = prev[i] * 0.44 + (0.56 * l.reduce((s, j) => s + prev[j], 0)) / l.length
    }
  }
  for (const [i, { x, y }] of vertex.entries()) {
    const z = depth[i]
    front.push(U.length / 3)
    U.push(x, y, z)
    back.push(dist[i] < 0.01 ? front[i] : U.length / 3)
    if (back[i] !== front[i]) U.push(x, y, -z)
  }
  for (const [a, b, c] of faces) indices.push(front[a], front[b], front[c], back[a], back[c], back[b])
  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new T.Float32BufferAttribute(U, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((U.length / 3) * 2), 2))
  geo.computeVertexNormals()
  include(geo, (x, y, z) => [100 + x * sign, 100 - y, T.MathUtils.smoothstep(z, 0.035, 0.41)])
}

export function dailySolid(form, include) {
  if (form.uruk === 'body') carved(form, include)
  else if (['chain', 'chain10', 'crosses'].includes(form.uruk)) ornaments(form, include)
  else pottery(form, include)
}
