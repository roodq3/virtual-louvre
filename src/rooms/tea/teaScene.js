import * as T from 'three'
import { add, mat, group, batch } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, turn, curve } from '../rocaille/rocaille.js'
import { teaWorks, teaOrigin } from './tea.js'

// Measured on a 157 × 145 sampling grid of each catalogue plate.
// [cup left, top, right, foot, saucer centre, centre, rx, ry].
const crops = [
  [98, 81, 133, 126, 47, 76, 37, 49],
  [73, 70, 102, 114, 56, 67, 26, 40],
  [96, 83, 131, 131, 46, 81, 36, 50],
  [67, 84, 101, 123, 49, 77, 30, 44],
  [51, 50, 110, 106, 76, 78, 63, 44],
  [90, 83, 127, 131, 59, 70, 39, 51],
  [70, 82, 96, 129, 52, 76, 29, 44],
  [73, 79, 101, 123, 55, 69, 32, 47],
  [72, 87, 99, 126, 56, 76, 28, 41],
  [65, 80, 96, 128, 54, 72, 29, 44],
  [74, 76, 103, 123, 56, 65, 29, 45],
  [96, 81, 128, 121, 61, 73, 37, 42],
  [103, 80, 136, 129, 61, 70, 36, 52],
  [95, 76, 137, 125, 60, 71, 42, 50],
  [99, 81, 134, 121, 61, 68, 39, 45],
  [46, 51, 83, 95],
  [47, 91, 102, 119],
  [50, 59, 85, 110],
  [100, 91, 131, 122, 49, 80, 36, 49],
  [0, 0, 0, 0, 78, 75, 66, 53],
  [0, 0, 0, 0, 80, 72, 64, 60],
  [56, 45, 100, 102],
  [49, 55, 105, 118],
  [39, 68, 103, 109],
  [96, 91, 129, 119],
  [50, 75, 99, 126],
]
const q = Math.PI / 2
// The service plate for OA 11360 shows the cup sitting on its saucer.
// Use the separate, upright saucer in the 2025 installation photograph.
const separate = 2521
function glaze(color, map = null) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { PRINTED: map ? 1 : 0 },
    uniforms: { tint: { value: new T.Color(color) }, plate: { value: map } },
    vertexShader: `
      varying vec3 N,V;
      varying vec2 t;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        t=uv;
        N=mat3(modelMatrix)*normal;
        V=cameraPosition-p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 N,V;
      varying vec2 t;
      uniform sampler2D plate;
      uniform vec3 tint;
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(V);
        vec3 key=normalize(vec3(.42,.74,.51)),fill=normalize(vec3(.34,.3,-.88));
        vec3 base=tint;
        #if PRINTED==1
          base*=texture2D(plate,t).rgb;
        #endif
        float warm=max(0.,dot(n,key)),cool=max(0.,dot(n,fill));
        float spec=pow(max(0.,dot(n,normalize(v+key))),85.);
        float rim=pow(clamp(1.-dot(v,n),0.,1.),4.);
        vec3 c=base*(.57+.63*warm+.36*cool);
        c+=vec3(1.,.91,.72)*(.49*spec+.065*rim);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}
function dish(g, w, m, gilt, plate) {
  const [, , , , cx, cy, rx, ry] = crops[w.id - 2517]
  const r = w.tray ? w.fw / 2 : w.diameter / 2
  const h = w.tray ? w.depth / 2 : r
  const depth = w.tray ? 0.023 : 0.013
  const geo = new T.CircleGeometry(1, 64, Math.PI / 2)
  const p = geo.attributes.position,
    t = geo.attributes.uv
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      y = p.getY(j),
      theta = Math.atan2(y, x)
    const rounded =
      w.id === 2537 ? 1 / Math.pow(Math.pow(Math.abs(x), 1.33) + Math.pow(Math.abs(y), 1.33), 1 / 1.33) : 1
    const scale = j === 0 ? 0 : rounded * (w.id === 2536 ? 1 + 0.065 * Math.cos(4 * theta) : 1)
    if (w.id === separate) {
      const [u, v] = w.pins[0]
      t.setXY(j, (u + 26 * x) / 2816, 1 - (v - 31 * y) / 2112)
    } else t.setXY(j, (cx + rx * x * scale) / 157, 1 - (cy - ry * y * scale) / 145)
    p.setXYZ(j, r * x * scale, h * y * scale, j === 0 ? 0 : depth)
  }
  const b = group(g, plate.s, plate.h, 0.069)
  add(b, geo, m)
  const outline = []
  for (let j = 1; j <= 65; j++) outline.push([p.getX(j), p.getY(j), depth])
  curve(b, gilt, outline, 0.00145, 64)
  const foot = turn(
    b,
    gilt,
    [
      [0.004, 0],
      [r * 0.47, 0],
      [r * 0.48, 0.0016],
      [0.003, 0.0016],
    ],
    0,
    0,
    -0.002,
  )
  foot.rotation.x = q
}
function form(g, w, paint, gold, porcelain) {
  const { id } = w
  const wide = id === 2542 ? 0.046 : w.diameter && w.measuredCm.length === 1 ? w.diameter / 2 : w.fw / 2
  const covered = [2522, 2534, 2535, 2540, 2542].includes(id),
    jug = id === 2538
  const pot = id === 2542 || id === 2540,
    round = pot || id === 2539
  const z = w.dx,
    base = w.stack ? 0.013 : 0
  const height = w.height - base,
    R = wide,
    H = height * (covered ? 0.74 : 1)
  const b = group(g, w.s, w.foot + base, z)
  if (w.stack) {
    const a = w.diameter / 2
    turn(
      b,
      porcelain,
      [
        [0.004, -0.013],
        [0.5 * a, -0.013],
        [0.52 * a, -0.009],
        [a, -0.002],
        [a, 0],
        [0.024, -0.002],
        [0.002, 0],
      ],
      0,
      0,
      0,
      40,
    )
    turn(
      b,
      gold,
      [
        [a, -0.003],
        [a, -0.001],
      ],
      0,
      0,
      0,
      40,
    )
  }
  const shape = round
    ? [
        [0.52, 0],
        [0.62, 0.055],
        [0.62, 0.12],
        [0.92, 0.34],
        [1, 0.57],
        [0.96, 0.74],
        [0.87, 0.93],
        [0.88, 1],
      ]
    : jug
      ? [
          [0.39, 0],
          [0.73, 0.04],
          [0.96, 0.22],
          [1, 0.41],
          [0.7, 0.74],
          [0.58, 0.88],
          [0.68, 1],
        ]
      : [
          [0.63, 0],
          [0.7, 0.043],
          [0.72, 0.091],
          [0.86, 0.166],
          [0.955, 0.315],
          [0.976, 0.69],
          [0.99, 0.95],
          [1, 1],
        ]
  const ware = turn(
    b,
    paint,
    shape.map(([a, h]) => [a * R, h * H]),
    0,
    0,
    0,
    40,
  )
  const [l, t, r, d] = crops[id - 2517]
  const { position, uv } = ware.geometry.attributes
  for (let j = 0; j < position.count; j++) {
    const x = position.getX(j) / R,
      y = position.getY(j) / H
    uv.setXY(j, ((l + r) / 2 + 0.5 * (r - l) * x) / 157, 1 - (d - (d - t) * y) / 145)
  }
  const lip = R * shape.at(-1)[0]
  turn(
    b,
    porcelain,
    [
      [lip, H],
      [lip - 0.002, H],
      [0.85 * lip, 0.36 * H],
      [0.003, 0.11 * H],
    ],
    0,
    0,
    0,
    40,
  )
  for (const [r, y] of [
    [lip, H],
    [shape[1][0] * R, 0.056 * H],
  ]) {
    const ring = add(b, new T.TorusGeometry(r, 0.0011, 6, 40), gold, 0, y, 0)
    ring.rotation.x = q
  }
  if (covered) {
    turn(
      b,
      porcelain,
      [
        [lip * 1.02, H],
        [lip * 0.96, H + 0.04 * height],
        [lip * 0.5, H + 0.136 * height],
        [0.002, H + 0.15 * height],
      ],
      0,
      0,
      0,
      32,
    )
    bead(b, gold, 0, H + 0.2 * height, 0, 0.19 * R, 0.06 * height, 0.19 * R)
  }
  if (jug || (pot && id === 2542)) {
    curve(
      b,
      porcelain,
      [
        [-0.65 * R, H * 0.46, 0],
        [-1.14 * R, H * 0.55, 0],
        [-1.53 * R, H * 0.92, 0],
        [-1.68 * R, H * 0.98, 0],
      ],
      R * 0.135,
    )
  }
  if (![2539, 2540].includes(id))
    for (const s of [2532, 2535].includes(id) ? [-1, 1] : [1]) {
      curve(
        b,
        porcelain,
        [
          [s * 0.9 * R, H * 0.84, 0],
          [s * 1.49 * R, H * 0.88, 0],
          [s * 1.55 * R, H * 0.65, 0],
          [s * 0.94 * R, H * 0.27, 0],
        ],
        0.069 * R,
      )
      bead(b, gold, s * R, H * 0.84, 0, 0.0026)
    }
}
export function teaObject(scene, w, texture) {
  const g = new T.Group()
  const image = glaze(0xffffff, texture('/art/' + w.id + 's.jpg', 768))
  const gold = glaze(0xd4ab66),
    china = glaze(0xe7e0d2)
  const saucer = w.id === separate ? glaze(0xfaffff, texture('/rooms/tea159447503.jpg')) : image
  if (w.dish || w.tray) dish(g, w, saucer, gold, w.tray ? { s: w.s, h: w.y } : w.dish)
  if (!w.tray) form(g, w, image, gold, china)
  batch(g, [gold, china])
  g.rotation.y = q
  g.position.set(teaOrigin[0], 0, teaOrigin[1])
  const hits = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  scene.add(g)
  return hits
}
export function teaCabinet(g, m) {
  const b = group(g, -1.664, 0, -2.32, q)
  const width = 1.39,
    lo = 0.47,
    hi = 3.24,
    cy = (lo + hi) / 2
  const gold = mat({ color: 0xac874d })
  const lining = new T.ShaderMaterial({
    vertexShader: `varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 t;
    void main(){
      vec2 edge=min(t,1.-t);
      float s=exp(-21.*edge.x)*(.65+.35*cos(104.*t.y))+.73*exp(-18.*edge.y)*(.5+.5*cos(59.*t.x));
      vec3 c=vec3(.36,.255,.11)*(.57+.57*t.y)+vec3(.8,.61,.33)*s;
      c*=.72+.28*smoothstep(0.,.07,edge.x);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
  panel(b, lining, 0, cy, 0, width, hi - lo)
  for (const sign of [-1, 1]) {
    block(b, m.wall, sign * 0.937, 1.86, 0.2, 0.484, 3.72, 0.093)
    block(b, m.shelf, sign * 0.698, cy, 0.12, 0.016, hi - lo, 0.24)
    for (let j = 0; j < 26; j++)
      block(b, m.strip, sign * 0.686, lo + 0.06 + j * 0.103, 0.184, 0.01, 0.01, 0.018)
  }
  for (const [y, h] of [
    [lo / 2, lo],
    [(3.72 + hi) / 2, 3.72 - hi],
  ]) {
    block(b, m.wall, 0, y, 0.2, width, h, 0.095)
    block(b, m.shelf, 0, y > 1 ? hi : lo, 0.122, width, 0.023, 0.244)
  }
  for (let j = -4; j <= 4; j++) block(b, m.light, j * 0.147, hi - 0.019, 0.16, 0.022, 0.01, 0.027)
  frame(b, m.strip, 0, cy, 0.247, width, hi - lo, 0.008, 0.011)
  frame(b, m.marble, 0, cy, 0.245, width + 0.025, hi - lo + 0.025, 0.043, 0.037)
  panel(b, m.glass, 0, cy, 0.251, width, hi - lo).renderOrder = 4
  function support(s, y, w, h, depth = 0.197) {
    block(b, m.shelf, s, y - 0.005, depth / 2, w + 0.014, 0.01, depth)
    block(b, m.edge, s, y - 0.004, depth + 0.001, w + 0.015, 0.004, 0.004)
    panel(b, m.shadow, s + 0.017, y + h * 0.48, 0.003, w * 1.5, h * 1.4)
    panel(b, m.shadow, s, y - 0.024, 0.004, w * 1.72, 0.069)
    panel(b, m.shadow, s, y + 0.0007, depth * 0.66, w * 0.97, depth * 0.61).rotation.x = -q
    block(b, gold, s, y - 0.013, 0.045, 0.027, 0.012, 0.089)
  }
  for (const w of teaWorks) {
    support(w.s, w.foot, w.stack ? w.diameter : w.fw, w.fh, w.tray ? 0.108 : undefined)
    if (w.dish) support(w.dish.s, w.dish.h - w.diameter * 0.5, w.diameter, w.diameter, 0.115)
  }
}
