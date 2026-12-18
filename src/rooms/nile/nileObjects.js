import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { reliefBlock, stonePigment } from '../../shared/reliefBlock.js'
import { add } from '../../core/scene.js'

// Traces of the Louvre plates (contained in a 300 by 320 frame).
const traces = [
  [
    [114, 202, 268],
    [118, 164, 274],
    [165, 158, 274],
    [170, 158, 258],
    [171, 24, 258],
    [177, 23, 257],
    [193, 23, 238],
    [203, 23, 221],
  ],
  [
    [121, 47, 262],
    [126, 35, 265],
    [155, 32, 272],
    [193, 36, 270],
    [204, 42, 259],
  ],
  [
    [19, 89, 225],
    [24, 84, 226],
    [216, 85, 228],
    [253, 88, 226],
    [270, 104, 218],
    [276, 138, 210],
    [279, 191, 209],
  ],
  [
    [71, 137, 231],
    [80, 130, 240],
    [115, 111, 248],
    [144, 95, 236],
    [147, 93, 225],
    [189, 71, 215],
    [208, 53, 211],
    [222, 48, 209],
    [245, 61, 201],
    [252, 74, 199],
    [294, 174, 181],
  ],
  [
    [43, 78, 230],
    [46, 78, 249],
    [116, 76, 236],
    [171, 65, 231],
    [207, 55, 229],
    [275, 49, 218],
    [279, 59, 215],
  ],
]
const up = new T.Vector3(0, 1, 0)
const brick = 0x943e27,
  wood = 0xc28e55,
  ivory = 0xe7d4ad,
  hair = 0x382922,
  ochre = 0xd29546
function hull(w) {
  const idx = w.bay,
    parts = []
  const paint = [0x997244, 0xe0ad4d, 0xb4a68b, 0x977d65, 0x677746, 0xa67c59, 0xb26f4b, 0xb27d3a][idx]
  function put(g, color, x = 0, y = 0, z = 0) {
    const c = new T.Color(color),
      a = g.attributes.position
    const colors = []
    for (let i = 0; i < a.count; i++) colors.push(...c)
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.deleteAttribute('uv')
    parts.push(g.translate(x, y, z))
  }
  function rod(p, q, r, c, r2 = r) {
    const dir = new T.Vector3(...q).sub(new T.Vector3(...p))
    const g = new T.CylinderGeometry(r2, r, dir.length(), 8)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, dir.normalize()))
    put(g, c, ...p.map((v, i) => (v + q[i]) * 0.5))
  }
  function oval(x, y, z, a, b, d, c) {
    put(new T.SphereGeometry(1, 10, 7).scale(a, b, d), c, x, y, z)
  }
  function board(x, y, z, a, b, d, c) {
    put(new T.BoxGeometry(a, b, d), c, x, y, z)
  }
  const pot = idx === 6,
    long = idx === 3
  const beam = [0.125, 0.081, 0.102, 0.043, 0.11, 0.098, 0.13, 0.115][idx]
  const drop = [0.089, 0.055, 0.081, 0.046, 0.121, 0.095, 0.095, 0.098][idx]
  const sweep = [0.118, 0.038, 0.119, 0.09, 0.163, 0.113, 0.236, 0.163][idx]
  function deck(x) {
    const t = 2 * x
    return (
      drop +
      sweep * Math.pow(Math.abs(t), pot ? 7 : 2.29) * (1 + (idx === 0 ? 0.34 : idx === 4 ? -0.28 : 0.115) * t)
    )
  }
  function span(x) {
    return beam * (0.08 + 0.92 * Math.pow(Math.max(0, 1 - 4 * x * x), pot ? 0.54 : 1.17))
  }
  // Keel, lower strake, sheer, inner gunwale and deck follow separate surfaces.
  const curve = [
    [-1, 0.997],
    [-0.93, 0.66],
    [-0.58, 0.24],
    [0, 0],
    [0.58, 0.24],
    [0.93, 0.66],
    [1, 0.997],
    [0.844, 0.97],
    [0.733, pot || idx === 5 ? 0.22 : 0.845],
    [-0.733, pot || idx === 5 ? 0.22 : 0.845],
    [-0.844, 0.97],
  ]
  for (let j = 0; j < curve.length; j++) {
    const pts = [],
      faces = []
    for (let i = 0; i <= 52; i++) {
      const x = i / 52 - 0.5,
        top = deck(x)
      for (const [k, l] of [curve[j], curve[(j + 1) % curve.length]]) {
        pts.push(x, top - (1 - l) * drop * (1 - 0.55 * Math.abs(x * 2) ** 2), span(x) * k)
      }
      const n = 2 * i
      if (i) faces.push(n - 2, n - 1, n, n, n - 1, n + 1)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(faces)
    g.computeVertexNormals()
    put(g, j === 8 ? (pot ? 0x75412d : idx === 5 ? 0x816244 : 0xae7544) : j === 6 || j === 10 ? ivory : paint)
  }
  const trim = [brick, 0xedce82, 0x8c7663, 0x614e39, brick, 0x8b6947, 0xe2a47a, 0xd7ab62][idx]
  for (const k of [-1, 1]) {
    const rail = Array.from({ length: 27 }, (_, i) => {
      const x = i / 26 - 0.5
      return new T.Vector3(x, deck(x), k * span(x))
    })
    put(new T.TubeGeometry(new T.CatmullRomCurve3(rail), 44, 0.006, 6, false), trim)
    if (idx === 1 || idx === 4) {
      const x = 0.22,
        y = deck(x) - 0.021,
        z = span(x) * k
      oval(x, y, z, 0.06, 0.021, 0.006, ivory)
      oval(x, y, z + k * 0.005, 0.035, 0.009, 0.005, hair)
      oval(x, y, z + k * 0.009, 0.008, 0.009, 0.005, 0x211818)
      rod([x - 0.014, y, z], [x - 0.055, y - 0.026, z + k * 0.009], 0.004, hair)
    }
  }
  if (pot) {
    board(0.079, 0.081, 0, 0.018, 0.097, 0.227, 0x9f593c)
    for (let j = -6; j <= 6; j++)
      for (const k of [-1, 1]) {
        for (const dir of [-1, 1]) {
          const x = 0.061 * j
          rod(
            [x, deck(x) - 0.07, k * span(x) * 0.786],
            [x + dir * 0.03, deck(x + dir * 0.03) - 0.018, k * span(x + dir * 0.03)],
            0.004,
            ivory,
          )
        }
      }
  }
  function figure(x, z, h, standing = false, oar = false, d = 1) {
    const base = deck(x) - 0.01,
      skin = idx === 2 ? 0x955644 : long ? 0x80422b : 0x8e4025
    const y = base + (standing ? 0.415 : 0.08) * h,
      lean = standing ? 0.01 : 0.105 * d
    for (const k of [-1, 1]) {
      const a = z + k * h * 0.059
      const knee = [x + d * (standing ? 0.012 : 0.208) * h, base + h * (standing ? 0.25 : 0.203), a]
      rod([x, y, a], knee, 0.066 * h, ivory, 0.046 * h)
      rod(knee, [x + d * (standing ? k * 0.094 : 0.266) * h, base, a], 0.044 * h, skin, 0.031 * h)
    }
    rod([x, y - 0.039 * h, z], [x, y + 0.126 * h, z], 0.125 * h, ivory, 0.083 * h)
    const sx = x + lean * h,
      sy = y + 0.365 * h
    rod([x, y + 0.109 * h, z], [sx, sy, z], 0.086 * h, skin, 0.122 * h)
    oval(sx, sy, z, 0.108 * h, 0.068 * h, 0.146 * h, skin)
    rod([sx, sy, z], [sx, sy + 0.095 * h, z], 0.056 * h, skin)
    oval(sx, sy + 0.144 * h, z, 0.084 * h, 0.115 * h, 0.089 * h, skin)
    oval(sx + d * 0.074 * h, sy + 0.138 * h, z, 0.027 * h, 0.023 * h, 0.019 * h, skin)
    oval(sx - d * 0.025 * h, sy + 0.205 * h, z, 0.111 * h, 0.077 * h, 0.099 * h, hair)
    for (const k of [-1, 1]) {
      oval(sx + d * 0.066 * h, sy + 0.159 * h, z + k * h * 0.052, 0.013 * h, 0.009 * h, 0.019 * h, ivory)
      oval(sx + d * 0.074 * h, sy + 0.159 * h, z + k * h * 0.056, 0.009 * h, 0.007 * h, 0.009 * h, hair)
      oval(sx - d * 0.014 * h, sy + 0.131 * h, z + k * h * 0.087, 0.018 * h, 0.029 * h, 0.016 * h, skin)
      if (standing)
        oval(x + k * 0.092 * h, base + 0.012 * h, z + k * 0.061 * h, 0.073 * h, 0.023 * h, 0.032 * h, skin)
    }
    oval(sx + d * 0.074 * h, sy + 0.102 * h, z, 0.012 * h, 0.006 * h, 0.036 * h, hair)
    for (const k of [-1, 1]) {
      const elbow = [sx + d * h * 0.089, sy - 0.159 * h, z + k * h * 0.135]
      const hand = [sx + d * h * 0.267, sy - (standing ? 0.34 : 0.109) * h, z + k * h * 0.064]
      rod([sx, sy, z + k * h * 0.109], elbow, 0.04 * h, skin, 0.03 * h)
      rod(elbow, hand, 0.032 * h, skin, 0.023 * h)
      if (oar && k === Math.sign(z)) {
        const tip = [hand[0] + h * 0.46, 0.008, k * (beam + 0.143)]
        const p = tip.map((v, i) => v * 0.748 + hand[i] * 0.252)
        rod(hand, p, 0.005, wood)
        rod(p, tip, 0.006, ochre, 0.013)
      }
    }
  }
  if (idx === 0 || idx === 7) {
    const roof = idx === 0 ? 0.307 : 0.382,
      cx = idx === 0 ? 0.039 : -0.191
    for (const k of [-1, 1])
      for (const j of [-1, 1]) {
        const x = cx + j * 0.134
        rod([x, deck(x) - 0.017, k * 0.081], [x, roof, k * 0.081], 0.007, wood)
      }
    if (idx === 0) {
      board(cx, roof, 0, 0.297, 0.017, 0.194, ivory)
      board(cx, 0.126, 0, 0.276, 0.017, 0.088, wood)
      oval(cx, 0.163, 0, 0.117, 0.035, 0.034, ivory)
      oval(cx - 0.113, 0.166, 0, 0.031, 0.035, 0.029, hair)
      for (const k of [-1, 1]) for (const x of [-0.225, -0.153, 0.21, 0.284]) figure(x, k * 0.043, 0.203)
      figure(-0.351, 0, 0.364, true)
      figure(0.346, 0, 0.27)
    } else {
      for (let i = 0; i < 21; i++) {
        const a = (i * Math.PI) / 20
        board(
          cx,
          roof + 0.086 * Math.sin(a),
          0.086 * Math.cos(a),
          0.324,
          0.014,
          0.014,
          i % 4 === 2 ? 0x81552c : ivory,
        )
      }
      for (const k of [-1, 1]) for (const x of [0.042, 0.15, 0.256]) figure(x, k * 0.052, 0.223, false, true)
      figure(0.367, 0, 0.276, true, false, -1)
      figure(-0.043, 0, 0.274, true, false, -1)
    }
  } else if (idx === 1 || idx === 4) {
    for (const k of [-1, 1])
      for (const x of [-0.125, -0.015, 0.102]) figure(x, k * 0.039, 0.248, false, true, -1)
    for (const k of [-1, 1]) figure(0.21 * k, 0, 0.236, true, false, -1)
    if (idx === 1) {
      figure(-0.257, 0, 0.214)
      figure(0.155, 0, 0.15)
    }
    if (idx === 4) {
      for (const k of [-1, 1]) rod([-0.273, 0.355, k * 0.05], [0.227, 0.109, k * 0.037], 0.01, wood)
      rod([-0.46, deck(-0.46), 0], [-0.458, 0.343, 0], 0.023, ivory, 0.033)
    }
  } else if (idx === 2) {
    figure(-0.212, 0, 0.217, true)
    figure(-0.118, 0.044, 0.172)
    figure(-0.052, -0.041, 0.158)
    figure(0.242, 0, 0.115)
  } else if (long) {
    for (let k = 0; k < 29; k++)
      figure(-0.301 + Math.floor(k / 2) * 0.043, (k % 2 ? 1 : -1) * 0.022, 0.131, false, false, -1)
    figure(0.352, 0, 0.102, true)
    figure(-0.366, 0, 0.086, true)
    figure(0.319, 0, 0.123)
  }
  const g = mergeGeometries(parts)
  g.computeBoundingBox()
  const size = g.boundingBox.getSize(new T.Vector3()),
    center = g.boundingBox.getCenter(new T.Vector3())
  g.translate(-center.x, -g.boundingBox.min.y, -center.z)
  g.scale(w.width / size.x, w.height / size.y, (w.depth ?? [0, 0.34, 0, 0, 0.315, 0, 0.155][idx]) / size.z)
  return g
}

function patina(tex) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: { grain: { value: tex('/textures/plaster.jpg') } },
    vertexShader: `varying vec3 p,N,V,pigment;
   void main(){
    p=position;N=normal; pigment=color;
    V=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `uniform sampler2D grain;
    varying vec3 p,N,V,pigment;
    void main(){
     vec3 n=normalize(N),v=normalize(V);
     if(dot(n,v)<0.)n=-n;
     vec2 st=vec2(p.x,p.y+.44*p.z);
     float g=texture2D(grain,st*vec2(2.,6.)).r;
     float streak=sin(st.y*1805.+12.*g+5.*sin(p.x*22.));
     float rubbed=smoothstep(.61,.86,texture2D(grain,st*7.1).r);
     vec3 wood=mix(pigment,vec3(.47,.28,.134),.55*rubbed);
     float gloss=pow(max(0.,dot(n,normalize(v+vec3(.25,.9,.31)))),22.);
     vec3 shade=vec3(.64,.56,.49)+vec3(.92,.86,.75)*max(0.,dot(n,vec3(.42,.83,.34)))+.38*abs(n.z);
     wood*=shade*(.54+.82*g+.029*streak)*(.63+.37*smoothstep(.0,.048,p.y));
     wood+=vec3(.16,.124,.09)*gloss;
     gl_FragColor=vec4(wood,1.);
     #include <colorspace_fragment>
    }`,
  })
}
export function nileObject(scene, w, tex) {
  const shape = (_, u, v) => 0.981 + 0.019 * Math.min(1, 65 * Math.min(u, v, 1 - u, 1 - v))
  const g = w.boat ? hull(w) : reliefBlock(w, traces[w.bay - 8], null, shape)
  if (!w.boat) {
    g.computeBoundingBox()
    const b = g.boundingBox
    const dims = b.getSize(new T.Vector3())
    g.translate(-(b.min.x + b.max.x) / 2, 0, 0)
    g.scale(w.width / dims.x, 1, w.depth / dims.z)
  }
  const m = w.boat ? patina(tex) : [stonePigment(w, tex), stonePigment(w, tex, null, true)]
  const mesh = add(scene, g, m, w.x, w.boat ? w.base : w.y, w.z, w.angle)
  mesh.userData.art = w.id
  return mesh
}
