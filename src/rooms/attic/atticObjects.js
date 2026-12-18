import * as T from 'three'
import { add, group, box, mat } from '../../core/scene.js'

// Measured on the lead catalogue plates, with the long side normalised
// to 310 units. Keep lost corners, broken mouldings and the retaining tenon.
// [horizontal crop in the original plate, top and bottom, traced points]
const outlines = {
  1676: [
    300,
    23,
    287,
    [
      [19, 24],
      [102, 23],
      [199, 23],
      [275, 25],
      [276, 31],
      [274, 42],
      [274, 148],
      [275, 229],
      [273, 247],
      [276, 267],
      [275, 284],
      [260, 286],
      [24, 284],
      [20, 278],
      [17, 266],
      [20, 205],
      [20, 44],
    ],
  ],
  1674: [
    289,
    17,
    299,
    [
      [12, 17],
      [256, 19],
      [267, 22],
      [276, 36],
      [276, 92],
      [277, 118],
      [274, 141],
      [277, 158],
      [276, 177],
      [276, 258],
      [272, 270],
      [229, 270],
      [208, 267],
      [193, 272],
      [190, 290],
      [178, 296],
      [158, 298],
      [102, 298],
      [97, 293],
      [93, 272],
      [70, 270],
      [35, 271],
      [13, 274],
      [11, 262],
      [12, 166],
      [11, 100],
    ],
  ],
  1673: [
    300,
    45,
    288,
    [
      [16, 48],
      [30, 45],
      [136, 46],
      [143, 48],
      [147, 56],
      [156, 57],
      [161, 48],
      [172, 45],
      [276, 46],
      [283, 48],
      [284, 66],
      [282, 142],
      [284, 232],
      [285, 285],
      [255, 288],
      [21, 286],
      [16, 283],
      [15, 260],
      [17, 170],
    ],
  ],
  1669: [
    217,
    14,
    294,
    [
      [38, 16],
      [54, 13],
      [75, 20],
      [104, 24],
      [141, 23],
      [159, 33],
      [171, 49],
      [184, 56],
      [187, 86],
      [202, 99],
      [207, 148],
      [206, 220],
      [210, 265],
      [211, 288],
      [164, 292],
      [55, 293],
      [12, 291],
      [8, 270],
      [16, 207],
      [24, 188],
      [32, 154],
      [28, 127],
      [32, 61],
    ],
  ],
  1675: [
    301,
    16,
    276,
    [
      [83, 49],
      [87, 43],
      [92, 42],
      [96, 50],
      [139, 35],
      [145, 23],
      [150, 16],
      [158, 18],
      [163, 24],
      [166, 37],
      [186, 46],
      [205, 56],
      [219, 71],
      [222, 101],
      [221, 225],
      [221, 275],
      [84, 275],
    ],
  ],
  1667: [
    300,
    51,
    269,
    [
      [30, 149],
      [35, 138],
      [62, 141],
      [79, 139],
      [98, 105],
      [115, 84],
      [140, 63],
      [157, 61],
      [162, 54],
      [170, 57],
      [181, 51],
      [189, 56],
      [209, 58],
      [226, 78],
      [240, 101],
      [256, 136],
      [265, 146],
      [267, 159],
      [260, 172],
      [241, 178],
      [217, 214],
      [213, 228],
      [195, 247],
      [182, 243],
      [174, 260],
      [165, 267],
      [151, 268],
      [131, 258],
      [103, 240],
      [79, 246],
      [59, 242],
      [30, 245],
      [34, 186],
      [29, 168],
    ],
  ],
  1671: [
    256,
    16,
    303,
    [
      [83, 16],
      [173, 17],
      [175, 22],
      [175, 288],
      [172, 302],
      [86, 302],
      [83, 298],
    ],
  ],
  1661: [
    261,
    26,
    281,
    [
      [58, 65],
      [68, 48],
      [92, 33],
      [125, 26],
      [151, 29],
      [174, 36],
      [189, 48],
      [193, 66],
      [177, 89],
      [167, 98],
      [170, 125],
      [201, 176],
      [224, 217],
      [231, 244],
      [221, 265],
      [196, 275],
      [164, 281],
      [98, 281],
      [65, 277],
      [43, 269],
      [31, 255],
      [29, 242],
      [38, 211],
      [58, 177],
      [84, 134],
      [87, 109],
      [75, 96],
    ],
  ],
  1659: [
    234,
    35,
    293,
    [
      [88, 58],
      [94, 47],
      [106, 38],
      [118, 35],
      [133, 37],
      [143, 43],
      [147, 55],
      [144, 75],
      [139, 89],
      [143, 113],
      [145, 137],
      [153, 175],
      [159, 200],
      [153, 205],
      [141, 204],
      [137, 242],
      [144, 259],
      [156, 289],
      [150, 292],
      [75, 292],
      [71, 289],
      [79, 258],
      [79, 244],
      [81, 219],
      [82, 173],
      [80, 151],
      [84, 134],
      [89, 118],
      [92, 87],
    ],
  ],
}
function carving(parent, w, tex) {
  const [span, top, bottom, outline] = outlines[w.id]
  const lo = Math.min(...outline.map(([x]) => x)),
    hi = Math.max(...outline.map(([x]) => x))
  const depth = w.depth
  const edge = Math.min(0.004, w.width * 0.011)
  const shape = new T.Shape(
    outline.map(
      ([x, y]) =>
        new T.Vector2(
          ((x - lo) / (hi - lo) - 0.5) * (w.width - 2 * edge),
          (0.5 - (y - top) / (bottom - top)) * (w.height - 2 * edge),
        ),
    ),
  )
  const geo = new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * edge,
    bevelSegments: 3,
    bevelSize: edge,
    bevelThickness: edge,
  })
  geo.translate(0, 0, -depth + edge)
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    const a = position.getX(i) / w.width + 0.5,
      b = 0.5 - position.getY(i) / w.height
    uv.setXY(i, (lo + 1 + a * (hi - lo - 2)) / span, 1 - (top + 1 + b * (bottom - top - 2)) / 310)
  }
  const side = mat({ color: 0x998265 })
  const face = mat({ map: tex('/art/' + w.id + 's.jpg', 1024), color: 0xfaf4ec })
  const mesh = add(parent, geo, [face, side])
  if (w.s < 14) {
    // contact shadow on the textile, offset below the relief
    const shadow = new T.ShapeGeometry(shape)
    add(
      parent,
      shadow,
      mat({ transparent: true, opacity: 0.46, color: 0x180d08, depthWrite: false }),
      -0.012,
      -0.027,
      -0.104,
    )
    for (const k of [-1, 1]) {
      const offset = k * w.width * 0.31,
        height = w.id === 1674 ? 0.035 : 0
      box(parent, offset, -w.height / 2 + height, -0.052, 0.025, 0.014, 0.125, 0x36302b)
      box(parent, offset, -w.height / 2 + height + 0.009, 0.006, 0.022, 0.026, 0.009, 0x55473b)
    }
  } else {
    const base = w.y - w.height / 2,
      shelf = w.y > 1.46 ? 1.46 : 0.674
    if (base - shelf > 0.02) {
      const h = base - shelf
      box(parent, 0, -w.height / 2 - h / 2, -w.depth - 0.026, 0.029, h + 0.003, 0.024, 0x483e33)
      box(parent, 0, -w.height / 2 - 0.006, -w.depth * 0.54, w.width * 0.58, 0.012, w.depth + 0.06, 0x635747)
    }
  }
  return mesh
}
// Horizontal sections follow the outer edges on CA 1914 and CA 944.
// Back curvature is estimated from the recorded depth, with a flattened
// reverse for the pierced bust and a flared rectangular base for the woman.
function terracotta(parent, w, tex) {
  const woman = w.id === 1659
  const [span, top, bottom] = outlines[w.id]
  const rows = woman
    ? [
        [35, 117, 121],
        [37, 105, 132],
        [42, 96, 139],
        [54, 90, 144],
        [67, 90, 144],
        [78, 93, 141],
        [89, 92, 138],
        [98, 92, 138],
        [118, 91, 141],
        [151, 84, 144],
        [178, 83, 150],
        [200, 83, 157],
        [204, 82, 156],
        [208, 82, 140],
        [239, 81, 138],
        [245, 80, 138],
        [251, 79, 141],
        [287, 73, 152],
        [291, 78, 150],
      ]
    : [
        [26, 123, 131],
        [30, 102, 151],
        [37, 84, 171],
        [48, 71, 183],
        [61, 63, 191],
        [69, 62, 190],
        [82, 70, 183],
        [94, 79, 174],
        [105, 87, 165],
        [118, 87, 165],
        [133, 85, 167],
        [156, 72, 184],
        [178, 59, 199],
        [201, 47, 214],
        [224, 36, 224],
        [241, 32, 229],
        [254, 34, 225],
        [265, 45, 215],
        [274, 63, 197],
        [279, 95, 171],
        [281, 124, 133],
      ]
  const sides = 72,
    vertices = [],
    uv = [],
    indices = []
  const left = Math.min(...rows.map((r) => r[1])),
    right = Math.max(...rows.map((r) => r[2]))
  for (const [j, [y, a, b]] of rows.entries()) {
    const f = (y - top) / (rows.at(-1)[0] - top),
      h = (0.5 - f) * w.height
    const scale = woman ? (y > 245 ? 1 : Math.min(1, (b - a) / 55)) : Math.min(1, (b - a) / 93)
    for (let i = 0; i <= sides; i++) {
      const theta = (2 * Math.PI * i) / sides
      const profile = (t) => (woman && y > 245 ? Math.sign(t) * Math.pow(Math.abs(t), 0.29) : t)
      const t = (a + b) / 2 + (profile(Math.sin(theta)) * (b - a)) / 2
      const x = ((t - left) / (right - left) - 0.5) * w.width
      const cos = profile(Math.cos(theta))
      const d = woman ? 0.5 + 0.5 * cos : 0.39 + 0.61 * Math.max(0, cos) + 0.39 * Math.min(0, cos)
      vertices.push(x, h, (scale * (d - 0.5) - 0.5) * w.depth)
      uv.push(t / span, 1 - y / 310)
      const k = j * (sides + 1) + i
      if (i && j) indices.push(k - sides - 2, k - 1, k, k - sides - 2, k, k - sides - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const clay = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { plate: { value: tex('/art/' + w.id + 's.jpg', 1024) } },
    vertexShader: `varying vec2 st;varying vec3 n;
   void main(){n=normal;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;varying vec3 n;uniform sampler2D plate;
   void main(){
    vec3 image=texture2D(plate,st).rgb;
    vec3 clay=mix(vec3(.26,.157,.082),image,smoothstep(-.07,.41,n.z));
    gl_FragColor=vec4(clay*(.82+.194*n.y+.159*n.z+.092*n.x),1.);
    #include <colorspace_fragment>
   }`,
  })
  if (!woman) {
    box(parent, 0, -0.202, -0.06, 0.024, 0.055, 0.022, 0x382d23)
    box(parent, 0, -0.181, -0.06, 0.177, 0.012, 0.109, 0x73624c)
  }
  return add(parent, geo, clay)
}

// MND 955. The vessel has a trefoil lip, a short foot and a single handle.
// The banquet runs across the front, the separate profile shows the handle.
function jug(parent, w, tex) {
  const profile = [
    [0.001, 0],
    [0.032, 0],
    [0.036, 0.012],
    [0.036, 0.032],
    [0.056, 0.04],
    [0.071, 0.058],
    [0.091, 0.09],
    [0.104, 0.126],
    [0.105, 0.151],
    [0.101, 0.18],
    [0.092, 0.205],
    [0.065, 0.235],
    [0.049, 0.253],
    [0.042, 0.274],
    [0.043, 0.291],
    [0.049, 0.308],
    [0.056, 0.322],
    [0.053, 0.329],
    [0.049, 0.331],
    [0.046, 0.326],
    [0.035, 0.301],
    [0.035, 0.27],
    [0.01, 0.243],
    [0.001, 0.243],
  ]
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    96,
  )
  const { position, uv } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      z = position.getZ(i),
      y = position.getY(i),
      theta = Math.atan2(x, z)
    const factor = Math.max(0, (y - 0.26) / 0.071) ** 2
    const lobe = Math.cos(3 * theta)
    const r = 1 + 0.225 * factor * lobe
    position.setXYZ(i, x * r, y - 0.1675 + 0.004 * factor * lobe, z * r)
    uv.setXY(i, 0.51 + (0.473 * x) / w.width, 0.099 + (0.739 * y) / w.height)
  }
  g.computeVertexNormals()
  const material = new T.ShaderMaterial({
    uniforms: { plate: { value: tex('/art/1665s.jpg') } },
    side: T.DoubleSide,
    vertexShader: `varying vec3 n;varying vec2 st;
 void main(){n=normal;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n;varying vec2 st;uniform sampler2D plate;
 void main(){vec3 c=texture2D(plate,st).rgb;
 c=mix(vec3(.44,.35,.244),c,smoothstep(-.05,.31,n.z)*smoothstep(.008,.074,dot(c,vec3(1.))));
 gl_FragColor=vec4(c*(.79+.25*n.y+.11*n.x),1.);
 #include <colorspace_fragment>
 }`,
  })
  const jug = add(parent, g, material, 0, 0, -0.105)
  const handle = new T.CatmullRomCurve3(
    [
      [0, 0.144, -0.039],
      [0, 0.153, -0.077],
      [0, 0.121, -0.096],
      [0, 0.082, -0.09],
      [0, 0.044, -0.076],
    ].map((v) => new T.Vector3(...v)),
  )
  add(jug, new T.TubeGeometry(handle, 24, 0.011, 10, false), mat({ color: 0xb59d79 }))
  box(parent, 0, -0.175, -0.105, 0.128, 0.016, 0.123, 0x392e26)
  return jug
}
export function atticObject(scene, w, tex) {
  const root = group(scene, w.x, w.y, w.z)
  const mesh =
    w.id === 1665
      ? jug(root, w, tex)
      : [1659, 1661].includes(w.id)
        ? terracotta(root, w, tex)
        : carving(root, w, tex)
  mesh.userData.art = w.id
  return mesh
}
