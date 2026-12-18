import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { group, add, mat, plane } from '../../core/scene.js'
import covers from '../../catalog/roomImages.json' with { type: 'json' }
import notes from '../campana/campanaNotes.json' with { type: 'json' }

// Heights, body diameters and overall widths in cm. The profile is traced on
// the catalogue image fitted inside a centred 432 × 480 frame, from lip to
// base. Each pair gives the row and the distance from the central axis in px.
// The measured diameter excludes handles and refers to the body of CA 453.
// Offsets in metres refer to the 2019 photograph, not a current installation.
export const vessels652 = [
  {
    ark: 'cl010269716',
    inv: 'MN 1532',
    bay: 6,
    cm: [52, 28.3],
    at: [-1.19, 0.66, 0.424],
    axis: 214,
    profile: [
      [69, 94],
      [74, 101],
      [84, 101],
      [89, 93],
      [91, 63],
      [102, 57],
      [130, 51],
      [163, 50],
      [169, 78],
      [179, 109],
      [193, 124],
      [211, 129],
      [243, 128],
      [283, 121],
      [319, 110],
      [348, 99],
      [376, 84],
      [404, 60],
      [419, 40],
      [432, 33],
      [436, 33],
      [438, 52],
      [444, 61],
      [455, 60],
      [465, 49],
    ],
    handles: [
      [117, 213, 12],
      [134, 203, 11],
      [143, 190, 10],
      [143, 178, 8],
    ],
    back: [
      [0, 89, 43],
      [0, 62, 66],
      [0, 27, 72],
      [0, 22, 96],
      [0, 69, 114],
      [0, 183, 98],
    ],
  },
  {
    ark: 'cl010270262',
    inv: 'MN 143',
    bay: 6,
    cm: [44, 33, 39.7],
    at: [-1.19, 0, 0.69],
    axis: 216,
    profile: [
      [55, 98],
      [60, 111],
      [70, 113],
      [75, 106],
      [78, 73],
      [85, 67],
      [107, 59],
      [137, 55],
      [165, 55],
      [170, 81],
      [180, 116],
      [192, 139],
      [209, 145],
      [236, 144],
      [269, 140],
      [317, 128],
      [357, 112],
      [392, 90],
      [421, 59],
      [447, 30],
    ],
    handles: [
      [134, 211, 13],
      [152, 202, 12],
      [162, 191, 12],
      [162, 184, 10],
    ],
  },
  {
    ark: 'cl010270280',
    inv: 'Cp 723',
    bay: 6,
    cm: [32.8, 31.7],
    at: [-0.32, 0.64, 0.424],
    axis: 217,
    profile: [
      [129, 94],
      [134, 98],
      [139, 91],
      [148, 90],
      [153, 76],
      [170, 75],
      [177, 98],
      [186, 116],
      [207, 130],
      [232, 137],
      [259, 136],
      [285, 132],
      [319, 121],
      [349, 106],
      [376, 87],
      [400, 64],
      [410, 46],
      [413, 24],
    ],
    stubs: true,
  },
  {
    ark: 'cl010270498',
    inv: 'Cp 709',
    bay: 6,
    cm: [39.4, 27.5],
    at: [-0.36, 0, 0.694],
    axis: 229,
    profile: [
      [23, 86],
      [28, 96],
      [36, 95],
      [42, 87],
      [46, 68],
      [70, 64],
      [102, 63],
      [123, 70],
      [148, 87],
      [183, 111],
      [212, 126],
      [246, 139],
      [280, 144],
      [310, 142],
      [345, 135],
      [370, 121],
      [396, 96],
      [410, 72],
      [418, 79],
      [424, 90],
      [438, 94],
      [450, 88],
      [462, 65],
    ],
    handles: [
      [110, 198, 11],
      [107, 159, 10],
      [115, 97, 9],
      [108, 77, 8],
      [91, 70, 7],
      [75, 76, 7],
      [61, 107, 9],
    ],
  },
  {
    ark: 'cl010269688',
    inv: 'Cp 190',
    bay: 7,
    cm: [53, 40],
    at: [0.18, 0.197, 0.475],
    axis: 216,
    profile: [
      [78, 41],
      [104, 39],
      [119, 42],
      [133, 51],
      [151, 81],
      [168, 113],
      [188, 133],
      [209, 142],
      [240, 147],
      [268, 145],
      [299, 139],
      [332, 129],
      [369, 110],
      [405, 85],
      [433, 56],
      [446, 36],
      [450, 17],
    ],
    handles: [
      [76, 152, 10],
      [81, 125, 10],
      [83, 94, 10],
      [73, 82, 10],
      [58, 82, 9],
      [38, 92, 9],
    ],
  },
  {
    ark: 'cl010261508',
    inv: 'CA 453',
    bay: 7,
    cm: [81.7, 23.9, 30.3],
    at: [0.835, 0.416, 0.431],
    axis: 217,
    profile: [
      [17, 77],
      [23, 81],
      [29, 79],
      [43, 62],
      [49, 57],
      [55, 60],
      [63, 37],
      [83, 31],
      [112, 27],
      [166, 27],
      [199, 29],
      [205, 43],
      [214, 52],
      [229, 58],
      [253, 62],
      [278, 60],
      [321, 52],
      [369, 39],
      [412, 23],
      [422, 21],
      [427, 22],
      [433, 36],
      [442, 44],
      [450, 42],
      [454, 29],
    ],
    handles: [
      [40, 211, 4],
      [43, 171, 4],
      [43, 123, 5],
      [49, 99, 5],
      [64, 84, 5],
      [67, 71, 5],
      [59, 63, 5],
      [44, 65, 5],
      [34, 75, 4],
      [28, 99, 4],
    ],
  },
  {
    ark: 'cl010270401',
    inv: 'LP 69',
    bay: 7,
    cm: [31.8, 30.2, 37.5],
    at: [1.145, 0, 0.672],
    axis: 213,
    profile: [
      [95, 101],
      [98, 111],
      [105, 110],
      [107, 100],
      [123, 94],
      [145, 94],
      [150, 119],
      [160, 136],
      [177, 147],
      [197, 152],
      [226, 151],
      [260, 144],
      [286, 134],
      [319, 119],
      [351, 99],
      [378, 78],
      [392, 57],
      [403, 59],
      [408, 62],
    ],
    handles: [
      [139, 235, 13],
      [163, 221, 12],
      [178, 205, 10],
    ],
  },
]

// Use the photograph once on the visible side. The reverse and interior
// are undecorated. There is no evidence to repeat or invent the reverse.
export function vesselGeometry(item) {
  const { ark, axis, profile, cm } = item
  const h = cm[0] / 100,
    radius = cm[1] / 200
  const base = profile.at(-1)[0],
    top = profile[0][0]
  const ky =
    h / (base - (item.volute ? item.volute[1] - item.volute[2] : item.back ? item.back[3][1] - 10 : top))
  const kx = radius / Math.max(...profile.slice(item.inv === 'CA 453' ? 8 : 0).map(([, r]) => r))
  const [w, hp] = covers[ark],
    fit = Math.min(432 / w, 480 / hp)
  const Y = (y) => (base - y) * ky - h / 2
  const parts = []
  function mapFront(geo, front, ornament = false) {
    const { position: p, uv } = geo.attributes
    const weights = []
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        row = base - (p.getY(i) + h / 2) / ky
      const u = 0.5 + (axis - 216 + (x / kx) * 0.979) / (fit * w)
      const v = 0.5 + (240 - row) / (fit * hp)
      uv.setXY(i, u, v)
      const facing = z / Math.max(0.0001, Math.hypot(x, z))
      weights.push(!front ? 0 : ornament ? 0.65 : T.MathUtils.smoothstep(facing, 0.06, 0.34))
    }
    geo.setAttribute('coverage', new T.Float32BufferAttribute(weights, 1))
    parts.push(geo)
  }
  const curve = profile.map(([y, r]) => new T.Vector2(Math.min(kx * r, (cm[2] || 100) / 200), Y(y))).reverse()
  mapFront(new T.LatheGeometry(curve, 80), true)
  const rim = curve.at(-1).x,
    bottom = curve[0].x
  const inner = [
    [rim, Y(top)],
    [rim * 0.935, Y(top)],
    [rim * 0.86, Y(top) - 0.012],
    [rim * 0.62, h * 0.21],
    [0, h * 0.18],
  ]
  mapFront(
    new T.LatheGeometry(
      inner.map(([x, y]) => new T.Vector2(x, y)),
      80,
    ),
    false,
  )
  mapFront(new T.LatheGeometry([new T.Vector2(0, -h / 2), new T.Vector2(bottom, -h / 2)], 80), false)
  if (item.handles) {
    const scale =
      cm[2] && !item.volute ? cm[2] / 200 / Math.max(...item.handles.map(([x, , r]) => x + r)) : kx
    for (const sign of [-1, 1]) {
      const path = new T.CatmullRomCurve3(
        item.handles.map(([x, y]) => new T.Vector3(x * scale * sign, Y(y), 0)),
      )
      const r = item.handles[1][2] * scale
      const handle = new T.TubeGeometry(path, 36, r, 12, false)
      mapFront(handle, true, true)
      const cap = new T.SphereGeometry(r, 12, 8)
      cap.translate(...path.getPoint(1).toArray())
      mapFront(cap, true, true)
    }
  }
  if (item.volute) {
    const [x, y, r] = item.volute
    for (const sign of [-1, 1]) {
      const disc = new T.CylinderGeometry(r * kx, r * kx, 0.068, 48)
      disc.rotateX(Math.PI / 2)
      disc.translate(sign * x * kx, Y(y), 0)
      mapFront(disc, true, true)
      const border = new T.TorusGeometry(r * kx * 0.955, 0.0042, 8, 48)
      border.translate(sign * x * kx, Y(y), 0.033)
      mapFront(border, true, true)
    }
  }
  if (item.stubs)
    for (const sign of [-1, 1])
      mapFront(
        new T.SphereGeometry(0.014, 12, 8).scale(0.65, 1, 0.74).translate(sign * (radius - 0.003), Y(237), 0),
        false,
      )
  if (item.back) {
    const path = new T.CatmullRomCurve3(item.back.map(([x, y, z]) => new T.Vector3(x * kx, Y(y), -z * kx)))
    mapFront(new T.TubeGeometry(path, 36, 0.012, 12, false), false)
  }
  const geometry = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  geometry.computeBoundingBox()
  const box = geometry.boundingBox
  const size = box.getSize(new T.Vector3())
  geometry.translate(0, -(box.min.y + box.max.y) / 2, 0)
  geometry.scale(cm[2] ? cm[2] / 100 / size.x : 1, h / size.y, 1)
  return geometry
}

export function glaze(image) {
  return new T.ShaderMaterial({
    uniforms: { plate: { value: image } },
    vertexShader: `
      attribute float coverage;
      varying vec2 tex;
      varying vec3 axis, point;
      varying float paint;
      void main(){
        tex=uv;
        paint=coverage;
        point=(modelMatrix*vec4(position,1.)).xyz;
        axis=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader: `
      varying vec2 tex;
      varying vec3 axis,point;
      varying float paint;
      uniform sampler2D plate;
      void main(){
        vec3 n=normalize(axis),v=normalize(cameraPosition-point);
        vec3 r=reflect(-v,n);
        vec3 pigment=texture2D(plate,tex).rgb;
        vec3 body=mix(vec3(.029,.016,.011),pigment,clamp(paint,0.,1.));
        float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
        float strip=exp(-pow(abs(r.y-.81)*21.,2.));
        float pane=exp(-pow(abs(r.x+.68)*17.,2.))*smoothstep(.22,.57,r.z);
        float key=clamp(dot(n,normalize(vec3(-.37,1.,.65))),0.,1.);
        vec3 c=body*vec3(1.05,.97,.88)*(.73+.53*key);
        c+=vec3(.09,.072,.05)*strip+vec3(.047,.068,.079)*pane+.087*rim;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}

// One continuous glazed front. Keep the low riser of Cp 190 separate from
// the floating shelf for CA 453. Turned bodies and handles share a pick mesh.
export function buildWallCases(
  g,
  faces,
  zone,
  { box, obstacle, local, glass, inscription, oak, walnut, steel, linen, dark, lamp, leaf },
) {
  const w = 4.21,
    table = 0.86
  obstacle(g, w, 0.94)
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 st;
    void main(){st=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;
    void main(){
      float d=dot(st,st);
      gl_FragColor=vec4(.115,.063,.045,.57*exp(-d*3.7)+.27*exp(-d*16.));
    }`,
  })
  box(g, dark, 0, 1.735, 0.12, w, 2.89, 0.11)
  box(g, linen, 0, 1.617, 0.185, w - 0.12, 1.568, 0.051)
  box(g, walnut, 0, 0.261, 0.47, w, 0.52, 0.92)
  box(g, oak, 0, 0.262, 0.927, w, 0.32, 0.024)
  for (const [y, h, d, m] of [
    [0.085, 0.1, 0.954, walnut],
    [0.14, 0.031, 0.962, oak],
    [0.438, 0.057, 0.945, walnut],
    [0.472, 0.016, 0.956, oak],
    [0.531, 0.077, 0.935, walnut],
    [0.651, 0.172, 0.881, dark],
    [0.786, 0.142, 0.85, steel],
    [2.44, 0.082, 0.88, steel],
    [2.392, 0.021, 0.82, lamp],
    [3.079, 0.104, 0.958, walnut],
    [3.174, 0.086, 0.945, oak],
    [3.254, 0.09, 0.95, walnut],
    [3.317, 0.037, 0.978, oak],
    [3.36, 0.022, 0.968, walnut],
  ])
    box(g, m, 0, y, d / 2, w, h, d)
  for (const s of [-1, 1]) box(g, steel, s * (w / 2 - 0.033), 1.827, 0.53, 0.06, 2.52, 0.822)
  for (const x of [-1.19, -0.32, 0.835]) {
    box(g, [4, 0xc5b791], x, 1.625, 0.238, 0.429, 1.53, 0.051)
    box(g, [6, 0x544b3b], x - 0.215, 1.625, 0.25, 0.008, 1.53, 0.03)
  }
  const slope = box(g, [6, 0x705f4e], 0, 0.791, 0.87, w - 0.13, 0.014, 0.187)
  slope.rotation.x = 0.62
  for (const [x, y, z, sw, depth] of [
    [-1.19, 0.66, 0.436, 0.596, 0.41],
    [-0.32, 0.64, 0.436, 0.572, 0.41],
    [0.835, 0.416, 0.449, 0.589, 0.442],
  ]) {
    box(g, [6, 0xa49a81], x, table + y - 0.009, z, sw, 0.018, depth)
    box(g, leaf, x, table + y - 0.009, z + depth / 2, sw, 0.006, 0.005)
  }
  box(g, [6, 0x685d52], 0.18, table + 0.0985, 0.475, 0.46, 0.197, 0.445)
  for (const item of vessels652) {
    const {
      ark,
      inv,
      cm,
      at: [x, rise, z],
    } = item
    const h = cm[0] / 100,
      diameter = cm[1] / 100
    const shade = add(g, plane(diameter * 1.18, diameter * 0.92), shadow, x, table + rise + 0.002, z)
    shade.rotation.x = -Math.PI / 2
    const ao = add(
      g,
      plane(diameter * 1.86, h * 1.18),
      shadow,
      x + 0.031,
      table + rise + h * 0.43,
      Math.abs(x - 0.18) < 0.02 || x > 1 ? 0.213 : 0.266,
    )
    ao.scale.y = 0.96
    const mesh = add(
      g,
      vesselGeometry(item),
      glaze(local('/objects/' + ark + '.jpg', 1024)),
      x,
      table + rise + h / 2,
      z,
    )
    mesh.userData.reader = {
      id: ark,
      action: 'archive:spot-' + ark,
      zone,
      model: true,
      title: notes[ark].title.map((label) => label + ' · 2019'),
    }
    faces.push(mesh)
    const label = inscription(0.269, 0.068, (_, line, height) => line(inv, 512, height / 2, 102))
    const dx = rise > 0 && x < 0 ? -0.137 : x < 0 ? 0.137 : 0
    const card = add(g, plane(0.269, 0.068), mat({ map: label }), x + dx, 0.805, 0.874)
    card.rotation.x = 0.62 - Math.PI / 2
  }
  for (const x of [-2.08, 0.461, 2.08]) {
    box(g, steel, x, 1.776, 0.924, 0.03, 2.52, 0.04)
    for (const y of [1.657, 1.733]) box(g, [6, 0x665849], x, y, 0.951, 0.019, 0.048, 0.015)
  }
  for (const [x, number] of [
    [-0.79, 6],
    [1.29, 7],
  ]) {
    const label = inscription(1.236, 0.161, (_, line, height) =>
      line('VITRINE  ' + number + '    /    MARS 2019', 512, height / 2, 53),
    )
    add(g, plane(1.236, 0.161), mat({ map: label }), x, 2.694, 0.21)
  }
  add(g, plane(w - 0.062, 2.53), glass, 0, 1.795, 0.914)
}
// Inventory MR 2 and MR 3 are the only two members of case 26.
// Their relative order and the unequal plinths are visible in 78590667.
export const kraters651 = [
  {
    ark: 'cl010274654',
    inv: 'MR 2',
    bay: 26,
    cm: [96, 47.13, 58.8],
    at: [-0.395, 0.151, 0],
    axis: 221,
    profile: [
      [65, 113],
      [74, 116],
      [84, 112],
      [94, 96],
      [100, 87],
      [115, 83],
      [119, 71],
      [148, 66],
      [174, 67],
      [191, 73],
      [203, 92],
      [215, 102],
      [229, 106],
      [257, 109],
      [289, 106],
      [322, 99],
      [350, 88],
      [372, 72],
      [396, 49],
      [409, 34],
      [427, 35],
      [442, 37],
      [452, 57],
      [462, 58],
      [469, 50],
    ],
    volute: [105, 49, 32],
    handles: [
      [83, 211, 7],
      [96, 191, 7],
      [99, 133, 7],
      [116, 84, 7],
      [118, 56, 7],
      [107, 50, 7],
    ],
  },
  {
    ark: 'cl010274650',
    inv: 'MR 3',
    bay: 26,
    cm: [107.5, 54],
    at: [0.395, 0.04, 0],
    axis: 216,
    profile: [
      [81, 89],
      [88, 90],
      [97, 78],
      [105, 69],
      [124, 61],
      [136, 58],
      [171, 58],
      [189, 63],
      [199, 82],
      [210, 89],
      [230, 92],
      [265, 91],
      [302, 86],
      [334, 78],
      [361, 67],
      [383, 52],
      [400, 34],
      [408, 29],
      [428, 34],
      [435, 52],
      [442, 55],
      [449, 53],
      [456, 41],
    ],
    volute: [75, 60, 29],
    handles: [
      [68, 204, 6],
      [77, 179, 6],
      [80, 131, 6],
      [93, 90, 6],
      [95, 62, 6],
      [82, 54, 6],
    ],
  },
]

export const case26 = { x: 903.4, z: 358.84, width: 1.676, depth: 0.826 }

export function buildCase26(g, faces, zone, { box, local, glass, inscription, oak, walnut, steel, lamp }) {
  const { width: w, depth: d } = case26
  const top = 2.275,
    deck = 0.886
  for (const s of [-1, 1]) {
    const side = s * (w / 2 - 0.05)
    box(g, oak, side, 0.421, 0, 0.084, 0.842, d)
    box(g, walnut, side, 0.06, 0, 0.09, 0.085, d)
    box(g, steel, side - s * 0.047, 0.423, 0, 0.012, 0.839, d)
    box(g, steel, side, top, 0, 0.094, 0.105, d)
    for (const f of [-1, 1])
      box(g, steel, side, (deck + top) / 2, f * (d / 2 - 0.024), 0.069, top - deck, 0.048)
    const lip = group(g, 0, 0, 0, s === 1 ? 0 : Math.PI)
    box(lip, steel, 0, top, d / 2 - 0.024, w - 0.035, 0.095, 0.048)
    box(lip, steel, 0, deck - 0.022, d / 2 - 0.024, w - 0.04, 0.048, 0.048)
    const panel = box(lip, [6, 0x564f45], 0, 0.805, 0.456, w - 0.094, 0.024, 0.182)
    panel.rotation.x = 0.672
    add(lip, plane(w - 0.155, top - deck - 0.052), glass, 0, (top + deck) / 2, 0.394)
    const head = group(g, side + s * 0.023, 0, 0, (s * Math.PI) / 2)
    add(head, plane(d - 0.064, top - deck - 0.05), glass, 0, (top + deck) / 2, 0)
    for (const {
      inv,
      at: [x],
    } of kraters651) {
      const label = inscription(0.49, 0.097, (_, line, h) => line(inv + '     /     2019', 512, h / 2, 80))
      add(lip, plane(0.49, 0.097), mat({ map: label }), s * x, 0.818, 0.468).rotation.x = 0.672 - Math.PI / 2
    }
  }
  box(g, steel, 0, 0.827, 0, w - 0.12, 0.082, d - 0.093)
  box(g, [7, 0xeee5c7], 0, deck - 0.009, 0, w - 0.18, 0.018, d - 0.117)
  box(g, steel, 0, top + 0.032, 0, w - 0.17, 0.02, d - 0.073)
  box(g, lamp, 0, top - 0.041, 0, w - 0.16, 0.016, d - 0.092)
  for (const k of kraters651) {
    const [x, rise, z] = k.at
    box(g, [6, 0x786c5e], x, deck + rise / 2, z, 0.383, rise, 0.415)
    const vessel = add(
      g,
      vesselGeometry(k),
      glaze(local('/objects/' + k.ark + '.jpg', 1200)),
      x,
      deck + rise + k.cm[0] / 200,
      z,
    )
    vessel.userData.reader = {
      id: k.ark,
      action: 'archive:spot-' + k.ark,
      zone,
      model: true,
      title: notes[k.ark].title.map((label) => label + ' · 2019'),
    }
    faces.push(vessel)
  }
}
