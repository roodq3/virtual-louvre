import * as T from 'three'
import { add, group, mat, plane } from '../../core/scene.js'
const pi = Math.PI,
  q = pi / 2
// All radii and rails below are in metres. Front and reverse exposures
// share a profile. An open arch over the neck keeps the handle hollow.
function pipe(g, m, nodes, r, closed = false) {
  const path = new T.CatmullRomCurve3(
    nodes.map((p) => new T.Vector3(...p)),
    closed,
  )
  return add(g, new T.TubeGeometry(path, Math.max(24, nodes.length * 3), r, 8, closed), m)
}
function turned(g, m, profile, y0 = 0) {
  return add(
    g,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      72,
    ),
    m,
    0,
    y0,
    0,
  )
}
function metal(texture, w, channel = 0) {
  const path = channel ? '/views/' + w.ark + '-' + channel + '.jpg' : '/art/' + w.id + '.jpg'
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { plate: { value: texture(path, 1300) } },
    vertexShader: `varying vec3 N,V;varying vec2 st;
 void main(){st=uv;N=mat3(modelMatrix)*normal;vec4 P=modelMatrix*vec4(position,1.);V=cameraPosition-P.xyz;gl_Position=projectionMatrix*viewMatrix*P;}`,
    fragmentShader: `uniform sampler2D plate;varying vec3 N,V;varying vec2 st;
 void main(){vec3 n=normalize(N),v=normalize(V);
 vec3 col=texture2D(plate,st).rgb;
 float facing=abs(dot(n,v)), sheen=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.38,.85,.24)))),15.);
 col*=.77+.24*facing+.18*n.y;
 col+=vec3(.21,.166,.099)*sheen+vec3(.051,.071,.09)*pow(1.-facing,4.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  })
}
function flask(g, w, tex, m) {
  // MND 2070. The two embossed circular faces are separate from the
  // taper at the edge. The reverse has a different pattern of bosses.
  for (const s of [1, -1]) {
    const d = new T.SphereGeometry(0.105, 56, 40, 0, pi)
    const { position: p, uv } = d.attributes
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i)
      p.setZ(i, p.getZ(i) * 0.548)
      uv.setXY(i, (s > 0 ? 0.5 : 0.491) + x * 2.97, 0.303 + y * 2.38)
    }
    d.computeVertexNormals()
    add(g, d, metal(tex, w, s === 1 ? 0 : 3), 0, -0.055, 0, s === 1 ? 0 : pi)
  }
  add(g, new T.TorusGeometry(0.104, 0.00167, 8, 80), m, 0, -0.055)
  const throat = mat({ color: 0x3d3d2e, side: T.DoubleSide })
  turned(g, throat, [
    [0.013, 0.041],
    [0.011, 0.115],
    [0.012, 0.123],
    [0.01, 0.124],
    [0.009, 0.12],
    [0.009, 0.106],
  ])
  add(g, new T.CircleGeometry(0.01, 26), mat({ color: 0x141b18 }), 0, 0.108, 0).rotation.x = -q
  pipe(
    g,
    m,
    [
      [-0.045, 0.03, 0],
      [-0.036, 0.069, 0],
      [-0.033, 0.143, 0],
      [-0.021, 0.156, 0],
      [0.023, 0.156, 0],
      [0.034, 0.142, 0],
      [0.036, 0.065, 0],
      [0.044, 0.03, 0],
    ],
    0.00182,
  )
  for (const s of [1, -1]) {
    for (const j of [1, -1])
      pipe(
        g,
        m,
        [
          [s * 0.028, 0.005, j * 0.048],
          [s * 0.043, 0.034, j * 0.024],
          [s * 0.051, 0.067, j * 0.002],
          [s * 0.06, 0.059, 0],
        ],
        0.00179,
      )
    add(g, new T.SphereGeometry(0.0049, 12, 8), m, s * 0.028, 0.005, 0.048)
  }
}
function pail(g, w, tex, rim) {
  // MND 2073. The flared foot is pierced between the vertical stays.
  const shape = [
    [0.003, -0.064],
    [0.036, -0.059],
    [0.083, -0.017],
    [0.128, 0.032],
    [0.144, 0.067],
    [0.145, 0.081],
    [0.132, 0.091],
    [0.1, 0.101],
    [0.098, 0.118],
  ]
  const cup = turned(g, metal(tex, w), shape)
  const { position: p, uv } = cup.geometry.attributes
  const v = [0.754, 0.749, 0.603, 0.451, 0.365, 0.304, 0.27, 0.219, 0.182]
  for (let i = 0; i < p.count; i++) {
    const k = i % shape.length
    uv.setXY(i, 0.506 + 2.78 * p.getX(i), 1 - v[k])
  }
  const patina = mat({ color: 0x332f22, side: T.DoubleSide })
  turned(g, patina, [
    [0.001, 0.051],
    [0.088, 0.056],
    [0.096, 0.102],
    [0.095, 0.121],
  ])
  for (const [radius, y, r] of [
    [0.097, 0.121, 0.003],
    [0.064, -0.123, 0.002],
    [0.038, -0.065, 0.0022],
  ]) {
    add(g, new T.TorusGeometry(radius, r, 10, 64), rim, 0, y, 0).rotation.x = q
  }
  const foot = turned(g, metal(tex, w), [
    [0.063, -0.123],
    [0.055, -0.112],
    [0.052, -0.107],
    [0.039, -0.068],
    [0.038, -0.052],
  ])
  const fa = foot.geometry.attributes
  for (let i = 0; i < fa.position.count; i++)
    fa.uv.setXY(i, 0.5 + fa.position.getX(i) * 2.7, 1 - [0.913, 0.891, 0.868, 0.8, 0.747][i % 5])
  const idx = foot.geometry.index.array,
    keep = []
  for (let i = 0; i < idx.length; i += 6) {
    const k = i / 6
    if (k % 4 === 2 && Math.floor(k / 4) % 6 < 3) continue
    keep.push(...idx.slice(i, i + 6))
  }
  foot.geometry.setIndex(keep)
  for (const s of [1, -1]) {
    pipe(
      g,
      rim,
      [
        [-0.103, 0.117, 0],
        [-0.073, 0.12, 0.076 * s],
        [0, 0.117, 0.107 * s],
        [0.073, 0.12, 0.076 * s],
        [0.103, 0.117, 0],
      ],
      0.0027,
    )
    add(g, new T.TorusGeometry(0.008, 0.0024, 10, 28), rim, 0.103 * s, 0.116, 0).rotation.y = q
  }
}
function throne(g, w, tex, rim) {
  // MND 2302. A separate curved back, seat and two-part taper.
  const base = turned(g, metal(tex, w), [
    [0.359, -0.465],
    [0.367, -0.451],
    [0.332, -0.195],
    [0.333, -0.184],
    [0.291, 0.056],
    [0.287, 0.071],
  ])
  const a = base.geometry.attributes
  for (let i = 0; i < a.position.count; i++)
    a.uv.setXY(i, 0.5 + 0.91 * a.position.getX(i), 1 - [0.926, 0.899, 0.702, 0.674, 0.51, 0.502][i % 6])
  const top = mat({ color: 0x60533a })
  add(g, new T.CylinderGeometry(0.286, 0.29, 0.019, 64), top, 0, 0.07)
  for (const [r, h] of [
    [0.366, -0.451],
    [0.331, -0.189],
    [0.289, 0.073],
  ])
    add(g, new T.TorusGeometry(r, 0.004, 8, 72), rim, 0, h).rotation.x = q
  const geo = new T.PlaneGeometry(1, 1, 60, 24)
  const { position: p, uv } = geo.attributes
  const rail = []
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i),
      t = (u - 0.5) * 2.926
    const r = 0.291 + 0.085 * v ** 2.6
    const x = r * Math.sin(t),
      z = -r * Math.cos(t)
    const y = 0.068 + v * (0.397 - 0.052 * Math.pow(Math.abs(2 * u - 1), 3))
    p.setXYZ(i, x, y, z)
    uv.setXY(i, 0.058 + 0.884 * u, 0.106 + 0.745 * v)
    if (i < 61) rail.push([x, y, z])
  }
  geo.computeVertexNormals()
  add(g, geo, metal(tex, w, 1))
  pipe(g, rim, rail, 0.005)
}
export function henriObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (w.ceiling) {
    const m = mat({ map: texture('/art/' + w.id + '.jpg', 1500) })
    if (w.id === 2029) add(g, plane(w.fw, w.fh), m).rotation.x = q
    else {
      const oval = new T.CircleGeometry(1, 96)
      const u = oval.attributes.uv
      for (let i = 0; i < u.count; i++) u.setXY(i, 0.052 + 0.896 * u.getX(i), 0.055 + 0.89 * u.getY(i))
      const painting = add(g, oval, m)
      painting.scale.set(w.fw / 2, w.fh / 2, 1)
      painting.rotation.x = q
    }
  } else {
    const rim = mat({ color: 0x847454, side: T.DoubleSide })
    const build = { 2032: throne, 2033: flask, 2034: pail }
    build[w.id](g, w, texture, rim)
  }
  const hits = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
