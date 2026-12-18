import { bead, curve, turn, crop, rosette, candle, pendant } from '../rocaille/rocaille.js'
import * as T from 'three'
import { add, group, batch, mat } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { camondoFinish } from './camondoFinish.js'
import profiles from './camondoProfiles.json' with { type: 'json' }

const pi = Math.PI,
  signs = [-1, 1]
function plate(texture, id, limit = 1024) {
  return mat({ map: texture('/art/' + id + '.jpg', limit), side: T.DoubleSide })
}
// Elliptical sections through the catalogue silhouettes. For the bronze, the
// centre and radius of each side section come from a second photograph.
function smooth(rows) {
  return rows.map((_, j) =>
    [0, 1].map((k) => {
      const at = (d) => rows[Math.max(0, Math.min(rows.length - 1, j + d))][k]
      return (at(-2) + 3 * at(-1) + 5 * at(0) + 3 * at(1) + at(2)) / 13
    }),
  )
}
function relief(g, m, w, texture, key) {
  const bronze = key === 'front',
    p = profiles[key],
    N = 32
  const [l, t, r, b] = p.box,
    rows = smooth(p.rows),
    profile = bronze ? smooth(profiles.depth.rows) : null
  const pos = [],
    uv = [],
    ids = []
  const h = bronze ? 0.666 : w.height
  const zScale = w.depth ?? (key === 'cartel' ? 0.212 : 0.156)
  for (let j = 0; j < rows.length; j++) {
    const [a, d] = rows[j],
      v = j / (rows.length - 1)
    const [lo, hi] = bronze ? profile[j] : [33, 222]
    for (let i = 0; i <= N; i++) {
      const theta = (2 * pi * i) / N,
        u = (a + (d - a) * (0.5 + 0.5 * Math.sin(theta))) / 255
      const z = (lo + hi) / 510 - 0.5 + (0.5 * Math.cos(theta) * (hi - lo)) / 255
      pos.push((u - 0.5) * w.width, w.height / 2 - h * v, z * zScale)
      uv.push(l + (r - l) * u, 1 - t - (b - t) * v)
      const k = j * (N + 1) + i
      if (j && i) ids.push(k - N - 2, k - 1, k, k - N - 2, k, k - N - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(ids)
  geo.computeVertexNormals()
  const surf = plate(texture, key === 'right' ? 2069 : w.id, 768)
  if (bronze) {
    const metal = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { front: { value: surf.map }, sideView: { value: texture('/views/cl010099566-1.jpg', 884) } },
      vertexShader: `varying vec3 L,D,N;varying vec2 U;
      void main(){L=position;N=normal;U=uv;
        D=(vec4(cameraPosition-modelMatrix[3].xyz,0.)*modelMatrix).xyz-position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 L,D,N;varying vec2 U;uniform sampler2D front,sideView;
      void main(){
       vec3 n=normalize(N),v=normalize(D);
       float a=texture2D(front,U).r;
       float b=texture2D(sideView,vec2(.568+.514*L.z/.335,.758-.603*(.395-L.y)/.666)).r;
       float weight=smoothstep(.288,.849,abs(v.x));
       if((a>.59&&weight<.29)||(b>.64&&weight>.71))discard;
       a=a>.49?.064:a;b=b>.52?.087:b;
       float gray=mix(a,b,weight);
       float rim=pow(1.-abs(dot(n,v)),3.);
       float point=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.38,.93,.69)))),9.);
       vec3 c=vec3(1.054,.761,.547)*(.011+min(.302,gray)*(.69+.26*n.y)+.086*rim+.13*point);
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
      }`,
    })
    add(g, geo, metal)
  } else {
    surf.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        `
 #include <map_fragment>
 float v=diffuseColor.r+diffuseColor.g+diffuseColor.b;
 float chroma=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
 float lum=.59+.41*abs(normalize(vNormal607).z);
 if(chroma<.062 && v>.58 && v<1.81)diffuseColor.rgb=vec3(.396,.233,.076);
 diffuseColor.rgb*=lum;`,
      )
      s.vertexShader =
        'varying vec3 vNormal607;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNormal607=normal;')
      s.fragmentShader = 'varying vec3 vNormal607;\n' + s.fragmentShader
    }
    surf.customProgramCacheKey = () => 'camondo-ormolu'
    add(g, geo, surf)
  }
  if (bronze) {
    turn(
      g,
      m.patina,
      [
        [0.01, -0.395],
        [0.166, -0.395],
        [0.169, -0.372],
        [0.152, -0.366],
        [0.153, -0.304],
        [0.165, -0.291],
        [0.157, -0.267],
        [0, -0.255],
      ],
      0,
      0,
      0,
      8,
    )
    for (const y of [-0.377, -0.352, -0.311, -0.287])
      turn(
        g,
        m.gilt,
        [
          [0.163, y],
          [0.166, y + 0.007],
          [0.163, y + 0.012],
        ],
        0,
        0,
        0,
        8,
      )
  }
}
function picture(g, m, w, texture) {
  block(g, m.ivory, 0, 0, -0.022, w.fw, w.fh, 0.054)
  frame(g, m.moulding, 0, 0, 0.012, w.width, w.height, (w.fw - w.width) / 2, 0.042)
  frame(g, m.gilt, 0, 0, 0.033, w.width, w.height, 0.008, 0.009)
  frame(g, m.moulding, 0, 0, 0.032, w.width + 0.054, w.height + 0.054, 0.012, 0.015)
  panel(g, plate(texture, w.id, 1500), 0, 0, 0.012, w.width, w.height)
}
function hearth(g, m) {
  for (const k of signs) {
    block(g, m.marble, k * 0.694, -0.047, 0, 0.219, 0.996, 0.284)
    for (const x of [0.597, 0.732, 0.766]) block(g, m.marble, k * x, -0.047, 0.142, 0.022, 0.991, 0.023)
    bead(g, m.marble, k * 0.698, 0.382, 0.128, 0.104, 0.109, 0.031)
    rosette(g, m.marble, k * 0.698, 0.382, 0.157, 0.078)
    block(g, m.iron, k * 0.572, -0.076, -0.047, 0.035, 0.939, 0.176)
  }
  block(g, m.iron, 0, -0.06, -0.126, 1.213, 0.966, 0.017)
  block(g, m.marble, 0, 0.508, 0, 1.64, 0.073, 0.31)
  block(g, m.marble, 0, 0.458, 0.011, 1.588, 0.038, 0.279)
  block(g, m.marble, 0, 0.396, 0.014, 1.365, 0.125, 0.235)
  for (const k of signs) {
    for (let j = 0; j < 3; j++) {
      curve(
        g,
        m.marble,
        [
          [0, 0.321 + j * 0.036, 0.131],
          [k * 0.24, 0.358 + j * 0.036, 0.13],
          [k * 0.49, 0.333 + j * 0.036, 0.13],
          [k * 0.596, 0.206 + j * 0.046, 0.13],
          [k * 0.601, 0.16 + j * 0.067, 0.12],
        ],
        0.026,
      )
    }
  }
  rosette(g, m.marble, 0, 0.392, 0.147, 0.084)
}
function vase(g, m, texture) {
  const p = turn(g, plate(texture, 2065, 840), [
    [0.079, -0.177],
    [0.054, -0.143],
    [0.056, -0.064],
    [0.103, 0.041],
    [0.1, 0.064],
    [0.06, 0.135],
    [0.065, 0.18],
    [0.078, 0.197],
  ])
  const geo = p.geometry,
    uv = geo.attributes.uv,
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.269 + 1.44 * pos.getX(i), 0.46 + 1.56 * pos.getY(i))
  for (const y of [-0.185, 0.193]) {
    turn(g, m.gilt, [
      [0.081, y],
      [0.104, y + 0.008],
      [0.087, y + 0.02],
      [0.073, y + 0.023],
    ])
    for (let i = 0; i < 10; i++) {
      const a = (i * pi) / 5
      bead(g, m.gilt, 0.089 * Math.sin(a), y + 0.007, 0.089 * Math.cos(a), 0.012)
    }
  }
  turn(
    g,
    m.gilt,
    [
      [0, -0.225],
      [0.105, -0.224],
      [0.091, -0.198],
      [0.093, -0.18],
      [0, -0.18],
    ],
    0,
    0,
    0,
    8,
  )
  turn(g, m.porcelain, [
    [0.077, 0.196],
    [0.062, 0.207],
    [0.05, 0.173],
    [0, 0.159],
  ])
}
function sconce(g, m) {
  turn(
    g,
    m.gilt,
    [
      [0.002, -0.366],
      [0.032, -0.287],
      [0.018, -0.23],
      [0.047, -0.166],
      [0.034, -0.073],
      [0.059, -0.023],
      [0.046, 0.106],
      [0.014, 0.166],
      [0.037, 0.212],
      [0, 0.26],
    ],
    0,
    0,
    -0.079,
  )
  for (const k of signs) {
    curve(
      g,
      m.gilt,
      [
        [0, -0.136, -0.066],
        [k * 0.074, -0.126, -0.026],
        [k * 0.176, -0.084, 0.003],
        [k * 0.202, -0.026, 0.028],
        [k * 0.167, -0.024, 0.024],
        [k * 0.18, -0.056, 0.025],
      ],
      0.013,
    )
    candle(g, m, k * 0.203, -0.007, 0.031, 0.873)
    rosette(g, m.gilt, 0.05 * k, 0.034, -0.063, 0.046)
  }
  rosette(g, m.gilt, 0, 0, -0.005, 0.051)
  curve(
    g,
    m.gilt,
    [
      [0, -0.066, -0.051],
      [0, -0.047, 0.085],
      [0, 0.087, 0.106],
      [0, 0.173, 0.093],
    ],
    0.013,
  )
  candle(g, m, 0, 0.169, 0.094, 0.898)
}
function chandelier(g, m) {
  block(g, m.velvet, 0, 1.047, 0, 0.043, 1.144, 0.047)
  turn(g, m.gilt, [
    [0.003, -0.445],
    [0.054, -0.396],
    [0.032, -0.347],
    [0.137, -0.247],
    [0.118, -0.185],
    [0.076, -0.135],
    [0.044, 0.089],
    [0.077, 0.166],
    [0.034, 0.241],
    [0.042, 0.391],
    [0.008, 0.461],
  ])
  turn(g, m.velvet, [
    [0, 0.403],
    [0.071, 0.439],
    [0.046, 0.464],
    [0.074, 0.502],
    [0.017, 0.536],
  ])
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6,
      high = j % 2 === 1,
      d = high ? 0.293 : 0.391,
      h = high ? 0.137 : -0.036
    const arm = group(g, 0, 0, 0, a)
    curve(
      arm,
      m.gilt,
      [
        [0.044, h - 0.087, 0],
        [0.137, h - 0.157, 0],
        [d * 0.74, h - 0.162, 0],
        [d, h - 0.122, 0],
        [d, h, 0],
      ],
      0.011,
    )
    candle(arm, m, d, h, 0, high ? 1.07 : 0.95)
    curve(
      arm,
      m.gilt,
      [
        [0.017, 0.346, 0],
        [0.094, 0.262, 0],
        [0.19, 0.263, 0],
        [0.227, 0.193, 0],
        [0.177, 0.179, 0],
      ],
      0.007,
    )
    for (let i = 0; i < 7; i++)
      bead(arm, m.crystal, 0.067 + i * 0.028, 0.316 - i * 0.073, 0, 0.019, 0.029, 0.022)
    pendant(arm, m, d * 0.865, h - 0.216, 0, 0.81)
    pendant(arm, m, 0.157, -0.34, 0, 1.02)
    pendant(arm, m, 0.223, 0.113, 0, 0.92)
  }
  pendant(g, m, 0, -0.393, 0, 1.02)
}

function table(g, m, w, texture) {
  const small = w.id === 2074,
    f = small ? m.gilt : m.wood,
    W = w.width / 2,
    H = w.height,
    D = w.depth / 2
  const face = group(g, 0, -H / 2, 0)
  block(face, small ? m.porcelain : m.marble, 0, H - 0.032, 0, 2 * W, 0.064, 2 * D)
  block(face, f, 0, H - 0.091, 0, 2 * W - 0.096, 0.074, 2 * D - 0.093)
  for (const s of signs) {
    const front = group(face, 0, 0, 0, s < 0 ? pi : 0)
    block(front, m.marble, 0, H - 0.049, D - 0.009, 2 * W - 0.009, 0.029, 0.024)
    for (const k of signs) {
      const x = (W - 0.098) * k,
        z = D - 0.096
      curve(
        front,
        f,
        [
          [x, H - 0.111, z],
          [x + 0.034 * k, H - 0.22, z + 0.021],
          [x - 0.044 * k, H * 0.41, z - 0.043],
          [x, 0.131, z],
          [x - k * 0.016, 0.036, z],
        ],
        small ? 0.025 : 0.044,
      )
      for (const j of signs) {
        curve(
          front,
          f,
          [
            [x, H - 0.106, z + 0.044],
            [x + 0.04 * j, H - 0.139, z + 0.048],
            [x + 0.048 * j, H - 0.218, z + 0.056],
            [x, H - 0.256, z + 0.046],
            [x + 0.018 * j, H - 0.206, z + 0.045],
          ],
          0.012,
        )
      }
      bead(front, f, x, 0.043, z, 0.058, 0.039, 0.059)
      bead(front, f, x, H - 0.179, z, 0.068, 0.096, 0.063)
      curve(
        front,
        f,
        [
          [0, H - 0.167, D - 0.062],
          [k * 0.23 * W, H - 0.22, D - 0.072],
          [k * 0.47 * W, H - 0.161, D - 0.066],
          [x * 0.931, H - 0.219, D - 0.085],
          [x, H - 0.273, z],
        ],
        0.026,
      )
      curve(
        front,
        f,
        [
          [x, 0.131, z],
          [x * 0.496, 0.18, z * 0.52],
          [x * 0.287, 0.13, z * 0.153],
          [0, 0.137, 0],
        ],
        0.032,
      )
      rosette(front, f, k * W * 0.251, H - 0.167, D - 0.058, 0.054)
    }
    rosette(front, f, 0, H - 0.171, D - 0.05, 0.094)
    if (!small) {
      const apron = panel(front, plate(texture, 2072), 0, H - 0.119, D - 0.03, 1.884, 0.104)
      crop(apron.geometry, 0.099, 0.401, 0.802, 0.051)
    }
  }
  if (!small) {
    turn(face, f, [
      [0.07, 0.047],
      [0.159, 0.093],
      [0.154, 0.16],
      [0.127, 0.177],
      [0.106, 0.297],
      [0.069, 0.389],
      [0.004, 0.421],
    ])
    bead(face, f, 0, 0.49, 0, 0.077, 0.094, 0.076)
    for (const s of signs) {
      curve(
        face,
        f,
        [
          [s * 0.049, 0.385, 0.003],
          [s * 0.168, 0.336, 0.016],
          [s * 0.211, 0.262, 0.033],
          [s * 0.266, 0.293, 0.032],
        ],
        0.034,
      )
      rosette(face, f, s * 0.166, 0.209, 0.031, 0.093)
      const side = group(face, 0, 0, 0, (s * pi) / 2)
      curve(
        side,
        f,
        [
          [-0.409, 0.115, 0],
          [0, 0.136, 0.021],
          [0.409, 0.115, 0],
        ],
        0.034,
      )
      rosette(side, f, 0, H - 0.159, W - 0.047, 0.083)
    }
  }
}
function chair(g, m, w) {
  const h = w.height,
    d = w.depth * 0.5 - 0.086,
    x = w.width * 0.5 - 0.08
  const seat = group(g, 0, -h * 0.5, 0),
    y = 0.403
  for (const s of signs) {
    for (const a of signs) {
      const p = x * s,
        z = d * a
      curve(
        seat,
        m.gilt,
        [
          [p, y, z],
          [p * 1.09, y * 0.84, z * 1.087],
          [p * 0.94, 0.147, z * 0.942],
          [p, 0.038, z],
          [p * 0.962, 0.015, z * 1.03],
        ],
        0.022,
      )
      bead(seat, m.gilt, p, 0.331, z, 0.039, 0.056, 0.037)
    }
    const arm = group(seat, 0, 0, 0, s < 0 ? pi : 0)
    curve(
      arm,
      m.gilt,
      [
        [-x, 0.379, d],
        [0, 0.357, d + 0.041],
        [x, 0.379, d],
      ],
      0.027,
    )
    rosette(arm, m.gilt, 0, 0.362, d + 0.053, 0.044)
    curve(
      seat,
      m.gilt,
      [
        [s * x, 0.372, -d],
        [s * x, 0.357, 0],
        [s * x, 0.376, d],
      ],
      0.028,
    )
    curve(
      seat,
      m.gilt,
      [
        [s * x, 0.411, d * 0.738],
        [s * (x + 0.022), 0.571, d * 0.632],
        [s * (x + 0.021), 0.629, d * 0.841],
        [s * x, 0.645, -d],
      ],
      0.019,
    )
    bead(seat, m.damask, s * (x + 0.016), 0.65, 0, 0.04, 0.027, d * 0.619)
    curve(
      seat,
      m.gilt,
      [
        [s * x, 0.394, -d],
        [s * 0.91 * x, 0.604, -d],
        [s * 0.94 * x, h - 0.118, -d - 0.047],
        [s * 0.762 * x, h - 0.072, -d - 0.052],
        [0, h - 0.029, -d - 0.057],
      ],
      0.029,
    )
  }
  bead(seat, m.damask, 0, 0.439, 0, x + 0.057, 0.082, d + 0.039)
  block(seat, m.damask, 0, 0.417, 0, 2 * x, 0.071, 2 * d)
  const back = group(seat, 0, (h + 0.467) / 2, -d - 0.016)
  back.rotation.x = -0.156
  const height = h - 0.531
  block(back, m.damask, 0, 0, 0, 1.82 * x, height, 0.072)
  bead(back, m.damask, 0, 0, 0.029, x * 0.924, 0.543 * height, 0.034)
  rosette(seat, m.gilt, 0, h - 0.036, -d - 0.04, 0.034)
}
export function camondoObject(scene, w, texture) {
  const g = new T.Group()
  const cache = {}
  const m = new Proxy(cache, {
    get: (o, k) => (o[k] ??= k === 'flame' ? mat({ color: 0xfffbe6 }) : camondoFinish(texture, k)),
  })
  const id = w.id
  if (id <= 2060) picture(g, m, w, texture)
  else if (id === 2061) hearth(g, m)
  else if (id === 2062) {
    block(g, m.ivory, 0, 0, -0.028, 1.54, 3.7, 0.088)
    panel(g, m.glass, 0, 0, 0.027, 1.54, 3.7)
    frame(g, m.moulding, 0, 0, 0.034, 1.454, 3.616, 0.042, 0.036)
  } else if (id === 2063) {
    block(g, m.iron, 0, 0, -0.012, 0.872, 0.753, 0.031)
    const p = panel(g, plate(texture, 2063), 0, 0, 0.012, 0.87, 0.75)
    crop(p.geometry, 0.124, 0.089, 0.733, 0.824)
  } else if (id === 2064) relief(g, m, w, texture, 'clock')
  else if (id <= 2066) vase(g, m, texture)
  else if (id <= 2068) sconce(g, m)
  else if (id <= 2070) relief(g, m, w, texture, id === 2069 ? 'left' : 'right')
  else if (id === 2071) chandelier(g, m)
  else if (id === 2073) relief(g, m, w, texture, 'front')
  else if (id === 2072 || id === 2074) table(g, m, w, texture)
  else if (id === 2075) relief(g, m, w, texture, 'cartel')
  else chair(g, m, w)
  batch(g, Object.values(cache))
  g.position.set(w.x, w.y, w.z)
  g.rotation.y = w.angle
  scene.add(g)
  const targets = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = id
      targets.push(o)
    }
  })
  return targets
}
