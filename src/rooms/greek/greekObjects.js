import * as T from 'three'
import { group, add, mat } from '../../core/scene.js'
import { mounts } from './greek.js'
const tau = Math.PI * 2
// Tracings on the catalogue plates, in a normalised 200 by 200 reference
// frame. Shared plates are partitioned into different inventories.
const outlines = {
  1378: '7,166 12,142 16,142 17,114 26,97 65,72 79,58 85,58 95,73 97,68 103,108 110,72 131,64 136,55 147,52 161,43 168,50 176,97 186,125 170,160 141,173 101,176 97,170 90,175 61,178 53,172 48,176 13,176',
  1379: '28,89 32,58 54,43 84,32 115,31 136,39 149,55 156,78 161,125 166,158 159,165 139,165 98,158 70,147 58,123 43,114 37,96',
  1380: '49,45 60,37 83,31 136,29 138,69 144,99 141,168 104,174 73,168 68,146 57,124 57,65',
  1381: '25,61 68,27 90,64 146,105 155,110 164,166 161,178 121,176 59,180 43,170 33,137 35,96',
  1382: '15,135 19,110 48,76 55,58 72,39 94,24 115,27 149,43 171,73 182,105 181,157 174,169 131,176 118,169 107,147 66,136 31,139',
  1383: '11,73 45,53 91,36 119,34 164,35 171,40 171,49 184,59 182,72 176,78 176,106 154,110 114,113 106,157 97,160 37,92',
  1384: '83,21 91,13 97,16 96,34 89,31 83,27',
  1385: '38,106 45,81 71,75 103,69 123,56 158,44 164,47 133,135 129,143 47,137',
  1389: '18,109 34,87 45,82 50,56 64,35 70,15 81,10 92,14 91,27 98,47 104,76 102,91 110,103 102,124 92,146 95,184 78,189 17,187 17,168 27,143 22,134',
  1390: '150,13 157,7 166,9 170,13 167,32 154,33 151,28',
  1391: '105,74 119,68 128,57 134,54 136,58 131,66 124,73 109,79',
  1392: '17,60 33,46 46,43 65,32 75,37 86,51 132,29 161,25 174,42 166,72 173,105 163,110 152,96 133,108 108,95 89,113 71,137 21,136 16,95',
  1393: '83,115 106,96 113,77 141,57 164,61 183,74 188,103 181,120 158,140 119,150 100,153 94,138',
  1394: '63,126 70,114 78,115 83,126 76,136 66,137',
  1395: '42,89 54,81 62,84 64,104 47,103',
  1396: '8,45 27,20 172,20 190,45 190,182 9,182',
  1397: '10,62 21,33 52,34 69,40 140,46 150,24 177,28 186,72 181,161 19,161 12,136',
  1399: '12,54 16,40 43,41 65,36 75,43 98,45 111,54 164,55 173,87 185,102 181,118 164,133 140,136 126,144 104,166 74,179 51,178 29,166 16,123',
  1400: '30,65 36,53 73,34 108,36 129,40 143,43 155,55 150,109 153,142 142,162 64,153 62,138 68,112 44,90',
}
const shared = { 1390: 1389, 1391: 1389, 1394: 1393, 1395: 1393 }
function relief(g, w, texture) {
  const v = outlines[w.id].split(' ').map((p) => new T.Vector2(...p.split(',').map(Number)))
  const shape = new T.Shape(v)
  const depth = Math.min(w.projection - 0.01, w.depth || w.projection)
  const base = new T.ExtrudeGeometry(shape, { depth, steps: 1, bevelEnabled: false })
  const a = base.attributes.position,
    uv = base.attributes.uv
  const bounds = new T.Box2().setFromPoints(v),
    dim = bounds.getSize(new T.Vector2()),
    mid = bounds.getCenter(new T.Vector2())
  const tint = w.id >= 1399 ? 0x998266 : 0xbba688
  const colors = []
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i)
    uv.setXY(i, x / 200, 1 - y / 200)
    a.setXYZ(i, ((x - mid.x) * w.fw) / dim.x, ((mid.y - y) * w.fh) / dim.y, z - depth)
    const color = new T.Color(tint).multiplyScalar(0.46 + 0.42 * (z / depth))
    colors.push(color.r, color.g, color.b)
  }
  base.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  base.computeVertexNormals()
  const old = base.groups[0].count
  base.clearGroups()
  base.addGroup(0, old, 0)
  base.addGroup(old, a.count - old, 1)
  const ink = mat({
    map: texture('/art/' + (shared[w.id] || w.id) + 's.jpg'),
    side: T.DoubleSide,
    color: w.id < 1386 ? 0xfff2db : 0xffffff,
  })
  const edge = mat({ vertexColors: true, side: T.DoubleSide })
  const face = add(g, base, [ink, edge])
  const shade = mat({
    color: 0x291914,
    transparent: true,
    opacity: 0.25,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const shadow = add(g, base, shade, 0.022, -0.036, -w.projection + 0.005)
  shadow.scale.z = 0.002
  shadow.renderOrder = 1
  return face
}

// A rotational profile with independent front and back UVs. Only the
// photographed side bears the painted scene. Handles use curved tubes.
function skin(g, material, n, m, vertex) {
  const a = [],
    uv = [],
    ix = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y, z, s, t] = vertex(i / n, j / m, j)
      a.push(x, y, z)
      uv.push(s / 200, 1 - t / 200)
      if (i && j) {
        const k = j * (n + 1) + i
        ix.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(ix)
  return add(g, geo, material)
}
function loop(g, points, r, color) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  return add(g, new T.TubeGeometry(path, 28, r, 8, false), mat({ color }))
}
function ceramics(g, w, texture) {
  const dark = 0x261c1b
  const ink = mat({ map: texture('/art/' + w.id + 's.jpg'), side: T.DoubleSide })
  const objects = []
  if (w.id === 1386) {
    const R = 0.1175
    const disc = skin(g, ink, 64, 12, (u, v) => {
      const x = Math.cos(tau * u) * v,
        y = Math.sin(tau * u) * v
      return [R * x, R * y, v * v * 0.042, 100 + 67 * x, 99 - 94 * y]
    })
    objects.push(disc)
    for (const s of [-1, 1])
      objects.push(
        loop(
          g,
          [
            [s * 0.107, 0.022, 0.03],
            [s * 0.145, 0.024, 0.023],
            [s * 0.15, 0, 0.02],
            [s * 0.145, -0.024, 0.023],
            [s * 0.107, -0.022, 0.03],
          ],
          0.005,
          dark,
        ),
      )
    const base = add(g, new T.CylinderGeometry(0.036, 0.031, 0.043, 32), mat({ color: dark }), 0, 0, -0.021)
    base.rotation.x = Math.PI / 2
    objects.push(base)
    g.rotation.x = -0.157
  } else {
    const black = w.id === 1388
    const profile = black
      ? [
          [0.48, 0],
          [0.54, 0.05],
          [0.43, 0.11],
          [0.65, 0.18],
          [0.87, 0.3],
          [1, 0.53],
          [0.955, 0.67],
          [0.82, 0.765],
          [0.47, 0.82],
          [0.435, 0.9],
          [0.59, 1],
        ]
      : [
          [0.52, 0],
          [0.58, 0.04],
          [0.86, 0.23],
          [1, 0.45],
          [0.945, 0.553],
          [0.827, 0.623],
          [0.59, 0.69],
          [0.49, 0.824],
          [0.422, 0.917],
          [0.433, 1],
        ]
    for (const side of [-1, 1]) {
      const obj = skin(
        g,
        side === 1 ? ink : mat({ color: 0x2d221e, side: T.DoubleSide }),
        40,
        profile.length - 1,
        (t, b, j) => {
          const [r, h] = profile[j],
            a = Math.PI * (t - 0.5),
            x = r * Math.sin(a),
            z = side * r * Math.cos(a)
          return [
            (x * w.width) / 2,
            (h - 0.5) * w.height,
            (z * w.width) / 2,
            black ? 102 + x * 71 : 102 + x * 69,
            (black ? 181 : 189) - (black ? 152 : 159) * h,
          ]
        },
      )
      objects.push(obj)
    }
    const lip = add(
      g,
      new T.CircleGeometry((w.width * profile.at(-1)[0]) / 2, 36),
      mat({ color: 0x171310, side: T.DoubleSide }),
      0,
      w.height / 2 - 0.001,
      0,
    )
    lip.rotation.x = Math.PI / 2
    objects.push(lip)
    if (!black)
      objects.push(
        loop(
          g,
          [
            [-0.031, 0.072, 0],
            [-0.071, 0.057, 0],
            [-0.089, 0.015, 0],
            [-0.06, -0.018, 0],
          ],
          0.007,
          dark,
        ),
      )
  }
  return objects
}
// Irregular cross sections guided by the 0, 90 and 180 degree catalogue plates.
// Interpolate four independent views instead of turning a cutout to face the visitor.
function head(g, texture) {
  const rings = [
    [0, 0.073, 0.075, -0.031],
    [0.1, 0.079, 0.087, -0.035],
    [0.15, 0.08, 0.124, 0.001],
    [0.22, 0.09, 0.153, 0.012],
    [0.36, 0.11, 0.167, 0.011],
    [0.48, 0.126, 0.179, 0.005],
    [0.57, 0.145, 0.169, -0.004],
    [0.67, 0.147, 0.162, -0.006],
    [0.76, 0.138, 0.149, -0.002],
    [0.86, 0.12, 0.126, -0.004],
    [0.94, 0.08, 0.086, -0.004],
    [0.99, 0.037, 0.045, 0.001],
    [1, 0, 0, 0],
  ]
  return [1, 5, 14, 2].map((id, side) => {
    const ink = mat({
      map: texture('/views/cl010279038-' + id + '.jpg'),
      side: T.DoubleSide,
      color: [0xfffdf2, 0xf8efdc, 0xeee0c6, 0xfffbe7][side],
    })
    return skin(g, ink, 24, rings.length - 1, (u, v, j) => {
      const a = ((side + u - 0.5) * tau) / 4,
        [h, rx, rz, dz] = rings[j]
      const x = Math.sin(a) * rx,
        z = Math.cos(a) * rz + dz
      const tip =
        0.014 * Math.exp(-((x / 0.024) ** 2) - ((h - 0.424) / 0.071) ** 2) * Math.max(0, Math.cos(a))
      const [s, t] = [
        [94 + 373 * x, 149 - 117 * h],
        [96 - 389 * z, 150 - 126 * h],
        [104 - 410 * x, 157 - 126 * h],
        [95 + 315 * z, 141 - 101 * h],
      ][side]
      return [x, 0.4 * (h - 0.5), z + tip, s, t]
    })
  })
}

export function greekObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  let parts
  if (w.lunette) {
    const ink = mat({ map: texture('/art/' + w.id + 's.jpg'), side: T.DoubleSide })
    parts = [
      skin(g, ink, 84, 8, (u, v) => {
        const x = -Math.cos(Math.PI * u),
          y = Math.sin(Math.PI * u) * v
        return [x * w.fw * 0.5, (y - 0.5) * w.fh, 0, 100 + x * 94.25, 182.2 - 168.1 * y]
      }),
    ]
  } else if (w.ceiling) {
    g.rotation.y = 0
    const ink = mat({ map: texture('/art/1398s.jpg'), side: T.DoubleSide })
    parts = [
      skin(g, ink, 32, 12, (u, v) => {
        const z = (u - 0.5) * w.width
        return [(v - 0.5) * w.height, -0.139 * z * z, z, 23 + 154 * u, 22 + 155 * v]
      }),
    ]
  } else if (w.id === 1401) {
    g.position.z = mounts.head[1]
    parts = head(g, texture)
  } else if (w.mount === 'cup') parts = ceramics(g, w, texture)
  else parts = [relief(g, w, texture)]
  for (const o of parts) o.userData.art = w.id
  return parts
}
