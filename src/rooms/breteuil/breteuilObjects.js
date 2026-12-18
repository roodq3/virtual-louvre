import * as T from 'three'
import { group, add, batch, mat } from '../../core/scene.js'
import { turn, curve, bead } from '../rocaille/rocaille.js'
import { breteuilFinish } from './breteuilFinish.js'
import { reflectInterior } from './breteuilScene.js'
import { radius618 as R, half618 as B } from './breteuilPlan.js'
import { floor618 } from './breteuil.js'
const pi = Math.PI,
  tau = pi * 2

// The central painted surface and the springing over eight arches use
// the same museum plate. Its +x axis points north, +image-y points east.
// Use the eight measured crown and jamb positions, not a generic hemisphere.
function paintedVault(g, texture) {
  // High-resolution centre registered to the full plate. Keep the
  // original window and all eight arches outside the overlap.
  const paint = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: {
      overview: { value: texture('/art/2471.jpg') },
      detail: { value: texture('/rooms/s618_71634267.jpg') },
    },
    vertexShader: `varying vec2 U;varying vec3 light;
    void main(){
      light=color;U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec2 U;varying vec3 light;
    uniform sampler2D overview,detail;
    void main(){
      vec2 p=vec2(U.x,1.-U.y)*vec2(584.,650.);
      vec3 q=vec3(p,1.);
      float w=dot(q,vec3(.00003095037,.00003697673,1.));
      vec2 patchUv=vec2(dot(q,vec3(1.259539,-2.051723,782.58793)),dot(q,vec3(2.083415,1.258702,-605.385613)))/w;
      float edge=min(min(patchUv.x,960.-patchUv.x),min(patchUv.y,822.-patchUv.y));
      float mask=smoothstep(6.,27.,edge)*(1.-smoothstep(151.,166.,length(p-vec2(291.17,324.))));
      vec3 a=texture2D(overview,U).rgb*vec3(1.,.952,.862);
      vec3 b=texture2D(detail,vec2(patchUv.x/960.,1.-patchUv.y/822.)).rgb;
      gl_FragColor=vec4(light*mix(a,b*vec3(.916,.815,.737),mask),1.);
      #include <colorspace_fragment>
    }`,
  })
  const pos = [],
    uv = [],
    tri = [],
    colors = []
  function point(x, y, z, s, t, light) {
    pos.push(x, y, z)
    uv.push(s / 584, 1 - t / 650)
    colors.push(light, light, light)
  }
  function strip(n, rows, fn) {
    let i = pos.length / 3
    for (let j = 0; j <= rows; j++)
      for (let k = 0; k <= n; k++, i++) {
        fn(k / n, j / rows, j)
        if (j && k) tri.push(i - n - 2, i - n - 1, i, i - n - 2, i, i - 1)
      }
  }
  const hoops = [
    [0, 6.187, 0],
    [0.41, 6.164, 36],
    [0.739, 6.11, 64],
    [0.807, 6.106, 71],
    [0.841, 6.062, 74],
    [0.907, 6.046, 79],
    [1.135, 5.95, 102],
    [1.366, 5.826, 126],
    [1.553, 5.683, 143],
    [1.75, 5.484, 161],
    [1.793, 5.43, 164],
    [1.863, 5.424, 168],
    [1.915, 5.369, 172],
    [2.095, 5.242, 184],
    [2.198, 5.205, 188],
    [2.263, 5.183, 191],
    [2.288, 5.133, 194],
    [2.358, 5.107, 197],
  ]
  const facets = [
    [518, 324, 535, 244, 535, 408],
    [455, 485, 538, 440, 439, 548],
    [287, 551, 347, 591, 224, 590],
    [124, 484, 141, 556, 52, 439],
    [60, 324, 39, 406, 39, 244],
    [125, 164, 52, 208, 141, 96],
    [290, 95, 230, 63, 349, 63],
    [455, 164, 437, 98, 540, 210],
  ]
  const d = (R - B) / Math.SQRT2
  const knots = []
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4,
      c = Math.cos(a),
      s = Math.sin(a)
    const w = i % 2 ? d : B,
      dist = i % 2 ? (R + B) / Math.SQRT2 : R
    const gap = i % 2 ? d - 0.0635 : i === 4 ? 0.994 : i === 0 ? 0.94 : 0.736
    const [ax, ay, bx, by, cx, cy] = facets[i]
    // Use a cosine distribution to follow the steep ends of each arch.
    const samples = []
    for (let k = 0; k < 12; k++) samples.push(-w + ((w - gap) * k) / 12)
    for (let k = 0; k < 49; k++) samples.push(-gap * Math.cos((pi * k) / 48))
    for (let k = 1; k <= 12; k++) samples.push(gap + ((w - gap) * k) / 12)
    const span = samples.length - 1
    const map = samples.map((x) => {
      const theta = a + Math.atan2(x, dist)
      const ex = Math.sin(theta),
        ez = -Math.cos(theta)
      const h = Math.sqrt(Math.max(0, gap * gap - x * x))
      const u = (x / gap + 1) / 2
      let px = bx + (cx - bx) * u + ((ax - (bx + cx) / 2) * h) / gap
      let py = by + (cy - by) * u + ((ay - (by + cy) / 2) * h) / gap
      if (Math.abs(x) > gap) {
        const rp = i % 2 ? 273 : i % 4 === 0 ? 257 : 271
        const edge = Math.min(1, (Math.abs(x) - gap) / (w - gap))
        px = T.MathUtils.lerp(x < 0 ? bx : cx, 291.17 - ez * rp, edge)
        py = T.MathUtils.lerp(x < 0 ? by : cy, 324 + ex * rp, edge)
      }
      if (x < w - 1e-6) knots.push([ex, ez])
      return {
        ex,
        ez,
        x: x * c + dist * s,
        z: x * s - dist * c,
        y: 3.594 + h,
        px,
        py,
      }
    })
    strip(span, 12, (u, t) => {
      const p = map[Math.round(u * span)],
        { ex, ez } = p
      const f = t + 0.13 * Math.sin(t * pi)
      const x = T.MathUtils.lerp(ex * 2.358, p.x, f),
        z = T.MathUtils.lerp(ez * 2.358, p.z, f)
      point(
        x,
        5.107 + (p.y - 5.107) * t,
        z,
        T.MathUtils.lerp(291.17 - ez * 197, p.px, t),
        T.MathUtils.lerp(324 + ex * 197, p.py, t),
        1.08 - 0.22 * t + 0.09 * Math.sin(7 * u) * t,
      )
    })
  }
  strip(knots.length, hoops.length - 1, (u, t, j) => {
    const [ex, ez] = knots[Math.round(u * knots.length) % knots.length]
    const [r, y, rho] = hoops[j]
    point(ex * r, y, ez * r, 291.17 - ez * rho, 324 + ex * rho, 1.055 + 0.043 * ez - 0.081 * t)
  })
  const geo = new T.BufferGeometry()
  for (const [a, v, size] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['color', colors, 3],
  ])
    geo.setAttribute(a, new T.Float32BufferAttribute(v, size))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  add(g, geo, paint)
  // The three doors have blind lunettes. The diagonal lunettes reflect
  // the interior and the fourth axial opening admits daylight.
  for (const i of [0, 2, 6]) {
    const a = (i * pi) / 4,
      r = i === 0 ? 0.94 : 0.736
    const bay = group(g, R * Math.sin(a), 3.594, -R * Math.cos(a), -a)
    const disk = new T.CircleGeometry(r + 0.006, 54, 0, pi)
    let surface
    if (i === 6) {
      // A painted drape above the west opening. In 2019 the apex is
      // (308,469), with spring points at (218,575) and (394,579).
      const { position, uv } = disk.attributes
      for (let j = 0; j < position.count; j++) {
        const x = position.getX(j) / r,
          y = position.getY(j) / r
        uv.setXY(j, (306 + 88 * x + 2 * y) / 960, 1 - (577 + 2 * x - 108 * y) / 1280)
      }
      surface = mat({ map: texture('/rooms/s618_77243334.jpg'), color: 0xfff9ea })
    } else surface = mat({ color: 0xd6cab5 })
    add(bay, disk, surface, 0, 0, -0.029)
    for (const [h, k, v] of [
      [0, 0.034, 0xe1d3b9],
      [0.057, 0.012, 0xad884d],
      [0.08, 0.019, 0xebe0d1],
    ])
      add(bay, new T.TorusGeometry(r + h, k, 6, 52, pi), mat({ color: v }), 0, 0, 0.025)
  }
}

function figure(g, m, side) {
  // The drapery is built around the displaced hips and weight-bearing
  // leg of the figure. The ridges follow the twist of the cloth.
  const body = group(g, 0, 0, 0)
  body.scale.x = side
  const folds = [
    [0.05, 0.103, 0.096, -0.024],
    [0.087, 0.113, 0.104, -0.021],
    [0.22, 0.088, 0.089, -0.022],
    [0.34, 0.094, 0.089, -0.011],
    [0.463, 0.091, 0.085, 0.008],
    [0.559, 0.113, 0.097, 0.028],
    [0.64, 0.111, 0.091, 0.026],
    [0.716, 0.082, 0.07, 0.008],
    [0.786, 0.087, 0.08, -0.004],
    [0.847, 0.105, 0.083, -0.022],
    [0.921, 0.106, 0.061, -0.02],
    [0.95, 0.069, 0.061, -0.026],
  ]
  const pos = [],
    idx = [],
    uv = []
  for (let k = 0; k <= 54; k++) {
    const j = Math.min(folds.length - 2, Math.floor((k * (folds.length - 1)) / 54)),
      t = (k * (folds.length - 1)) / 54 - j
    const [y, a, b, x] = folds[j].map((v, i) => T.MathUtils.lerp(v, folds[j + 1][i], t))
    for (let l = 0; l <= 56; l++) {
      const u = (l * tau) / 56,
        theta = u - 0.92 * y - 0.61 * Math.sin(5.4 * y + u)
      const relief =
        0.008 * Math.cos(11 * theta) + 0.005 * Math.sin(19 * u + 9 * y) + 0.005 * Math.sin(46 * y + 5 * u)
      const i = pos.length / 3
      pos.push(x + (a + relief) * Math.sin(u), y, (b + relief) * Math.cos(u))
      uv.push(l / 56, k / 54)
      if (k && l) idx.push(i - 58, i - 57, i, i - 58, i, i - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  add(body, geo, m.bronze)
  for (let i = 0; i < 4; i++)
    curve(
      body,
      m.bronze,
      [
        [-0.085, 0.796 - 0.04 * i, 0.029],
        [-0.042, 0.723 - 0.038 * i, 0.081],
        [0.045, 0.689 - 0.044 * i, 0.088],
        [0.131, 0.65 - 0.063 * i, 0.028],
      ],
      0.0085,
    )
  curve(
    body,
    m.bronze,
    [
      [-0.106, 0.897, 0.007],
      [-0.078, 1.023, -0.043],
      [-0.031, 1.144, 0.021],
      [0.097, 1.109, 0.077],
    ],
    0.032,
  )
  curve(
    body,
    m.bronze,
    [
      [0.058, 0.893, 0],
      [0.091, 0.768, 0.016],
      [0.072, 0.688, 0.081],
      [0.101, 0.748, 0.084],
    ],
    0.027,
  )
  bead(body, m.bronze, -0.023, 0.956, 0.008, 0.041, 0.068, 0.042)
  const head = group(body, -0.023, 1.029, 0.019, 0.68)
  head.rotation.z = -0.148
  bead(head, m.bronze, 0, 0, 0, 0.061, 0.084, 0.065)
  bead(head, m.bronze, 0, 0.028, -0.017, 0.071, 0.074, 0.074)
  bead(head, m.bronze, 0, 0.049, -0.077, 0.045, 0.039, 0.052)
  bead(head, m.bronze, 0, -0.011, 0.064, 0.011, 0.022, 0.012)
  for (const s of [-1, 1]) {
    bead(head, m.bronze, s * 0.02, 0.01, 0.055, 0.019, 0.007, 0.008)
    bead(body, m.bronze, 0.099, s < 0 ? 0.747 : 1.109, 0.079, 0.021, 0.026, 0.027)
    for (let j = 0; j < 6; j++)
      bead(
        head,
        m.bronze,
        s * 0.052,
        0.025 + 0.042 * Math.cos(j * 0.65),
        0.06 - 0.022 * j,
        0.018,
        0.025,
        0.017,
      )
  }
}
function candelabrum(g, m, w) {
  const body = group(g, 0, 0, 0)
  body.scale.y = w.height / 1.43
  const side = [2472, 2475].includes(w.id) ? 1 : -1
  turn(body, m.gold, [
    [0.1525, 0],
    [0.1525, 0.02],
    [0.145, 0.029],
    [0.142, 0.047],
    [0.125, 0.061],
    [0, 0.061],
  ])
  figure(body, m, side)
  const x = 0.099 * side,
    z = 0.079
  const rod = group(body, x, 0, z)
  turn(rod, m.gold, [
    [0, 0.419],
    [0.009, 0.44],
    [0.012, 0.638],
    [0.011, 1.122],
    [0.032, 1.157],
    [0.083, 1.186],
    [0.084, 1.201],
    [0.033, 1.207],
    [0.014, 1.242],
    [0.012, 1.393],
    [0.029, 1.404],
    [0.028, 1.43],
    [0, 1.43],
  ])
  for (let i = 0; i < 9; i++)
    bead(
      rod,
      m.gold,
      0.012 * Math.sin(i * 3),
      0.634 + 0.044 * i,
      0.012 * Math.cos(i * 3),
      0.012,
      0.017,
      0.009,
    )
  // Eight outer branches, three inner ones, one central light.
  for (let j = 0; j < 12; j++) {
    const ring = j < 8,
      a = ring ? (j * pi) / 4 + 0.21 : ((j - 8) * tau) / 3,
      r = ring ? 0.257 : j < 11 ? 0.14 : 0
    const y = ring ? 1.236 + 0.021 * (j % 2) : j < 11 ? 1.346 : 1.43
    const arm = group(rod, 0, 0, 0, a)
    if (r) {
      curve(
        arm,
        m.gold,
        [
          [0.028, 1.191, 0],
          [r * 0.46, 1.203, 0.033],
          [r * 0.75, 1.129, 0.025],
          [r, 1.144, 0],
          [r, y - 0.046, 0],
        ],
        0.011,
        15,
      )
      curve(
        arm,
        m.gold,
        [
          [r * 0.73, 1.137, 0.017],
          [r * 0.74, 1.182, 0.023],
          [r * 0.615, 1.167, 0.015],
          [r * 0.65, 1.155, 0.013],
        ],
        0.006,
        9,
      )
      turn(
        arm,
        m.gold,
        [
          [0.007, -0.073],
          [0.016, -0.047],
          [0.039, -0.04],
          [0.038, -0.035],
          [0.017, -0.031],
          [0.022, -0.008],
          [0.026, 0],
          [0, 0],
        ],
        r,
        y,
        0,
        14,
      )
    }
    turn(
      arm,
      m.wax,
      [
        [0.0165, 0],
        [0.014, 0.289],
        [0, 0.289],
      ],
      r,
      y,
      0,
      10,
    )
    bead(arm, m.light, r, y + 0.319, 0, 0.012, 0.032, 0.012)
  }
}
export function breteuilObject(scene, w, texture) {
  const g = new T.Group()
  if (w.ceiling) paintedVault(g, texture)
  else {
    const m = breteuilFinish(texture)
    m.wax = mat({ color: 0xf4e3c3 })
    m.light = mat({ color: 0xfffbe6 })
    candelabrum(g, m, w)
    batch(g, [m.bronze, m.gold, m.wax, m.light])
  }
  g.position.set(w.x, w.ceiling ? floor618 : w.foot, w.z)
  g.rotation.y = w.angle
  reflectInterior(g)
  scene.add(g)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
