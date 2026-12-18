import { atelierObject } from './atelierObjects.js'
import * as T from 'three'
import { woodOutline } from './wood.js'
import { add } from '../../core/scene.js'
import { reliefBlock, stonePigment } from '../../shared/reliefBlock.js'

// Traces in a 300 x 320 contain-fit of each Louvre plate, top to bottom.
// Each horizontal edge of a broken block is independent of the opposite one.
const fragments = [
  [
    [11, 32, 214],
    [22, 31, 223],
    [42, 30, 233],
    [63, 30, 268],
    [97, 31, 269],
    [224, 31, 268],
    [286, 31, 269],
    [311, 32, 268],
  ],
  [
    [13, 116, 228],
    [17, 114, 236],
    [44, 105, 237],
    [111, 79, 237],
    [120, 70, 237],
    [144, 66, 237],
    [165, 73, 237],
    [190, 85, 237],
    [232, 91, 235],
    [249, 94, 204],
    [262, 97, 164],
    [274, 100, 148],
    [307, 112, 124],
    [310, 114, 120],
  ],
  [
    [73, 32, 124],
    [82, 30, 139],
    [107, 32, 170],
    [142, 34, 213],
    [159, 35, 220],
    [188, 35, 203],
    [211, 36, 196],
    [212, 37, 158],
    [222, 38, 123],
    [235, 42, 57],
  ],
  [
    [50, 20, 226],
    [55, 17, 256],
    [90, 17, 278],
    [127, 18, 278],
    [199, 17, 277],
    [230, 18, 276],
    [251, 19, 265],
    [268, 20, 246],
  ],
  [
    [52, 90, 275],
    [57, 87, 282],
    [95, 84, 282],
    [103, 31, 282],
    [110, 12, 282],
    [178, 15, 282],
    [190, 17, 279],
    [222, 22, 278],
    [229, 27, 278],
    [233, 31, 278],
    [255, 129, 278],
    [263, 156, 260],
    [274, 226, 249],
  ],
  [
    [12, 99, 121],
    [17, 89, 159],
    [34, 82, 236],
    [49, 72, 234],
    [79, 70, 226],
    [106, 69, 229],
    [174, 71, 224],
    [230, 69, 230],
    [268, 71, 226],
    [289, 88, 224],
    [302, 151, 223],
    [307, 211, 219],
  ],
  [
    [10, 91, 201],
    [14, 80, 225],
    [36, 72, 231],
    [61, 77, 229],
    [89, 88, 230],
    [107, 64, 230],
    [171, 61, 227],
    [211, 67, 228],
    [270, 68, 227],
    [284, 74, 225],
    [305, 73, 207],
    [311, 109, 139],
  ],
  [
    [42, 268, 271],
    [55, 230, 283],
    [71, 172, 283],
    [72, 93, 283],
    [96, 79, 283],
    [159, 40, 282],
    [192, 10, 278],
    [204, 7, 266],
    [224, 15, 258],
    [272, 33, 243],
  ],
  [
    [77, 91, 114],
    [84, 62, 234],
    [93, 54, 239],
    [127, 42, 255],
    [147, 43, 258],
    [168, 47, 259],
    [223, 44, 258],
    [241, 54, 255],
    [252, 67, 249],
    [256, 115, 216],
  ],
  [
    [39, 211, 218],
    [51, 181, 232],
    [77, 93, 231],
    [108, 91, 236],
    [143, 91, 231],
    [217, 89, 221],
    [269, 87, 211],
    [286, 87, 207],
    [289, 117, 187],
  ],
  [
    [13, 136, 176],
    [18, 110, 191],
    [31, 88, 213],
    [55, 67, 234],
    [78, 55, 242],
    [105, 51, 246],
    [141, 50, 247],
    [172, 55, 247],
    [222, 52, 245],
    [241, 59, 243],
    [276, 74, 241],
    [291, 107, 240],
    [301, 143, 235],
  ],
  [
    [17, 97, 172],
    [22, 74, 209],
    [32, 75, 221],
    [59, 76, 227],
    [117, 76, 227],
    [123, 77, 225],
    [238, 77, 226],
    [297, 78, 224],
    [301, 84, 213],
  ],
]
const mask = [
  [14, 147, 167],
  [26, 113, 205],
  [46, 87, 222],
  [95, 68, 238],
  [150, 61, 242],
  [222, 54, 244],
  [250, 63, 239],
  [277, 72, 232],
  [298, 86, 221],
  [309, 120, 183],
]
function depth(id, u, v) {
  const bell = (x, y, a, b) => Math.exp(-(((u - x) / a) ** 2 + ((v - y) / b) ** 2))
  if (id === 1785) {
    const d = Math.abs(u - 0.5)
    if (v < 0.062 || v > 0.978 || d > 0.435) return 1
    if (v < 0.11 || d > 0.399) return 0.8
    if (v < 0.267) return 0.671
    if (v < 0.313 || d > 0.31) return 0.887
    if (v < 0.514) return 0.649
    if (v < 0.617 || d > 0.169) return 0.758
    if (d > 0.099) return 0.568
    return v < 0.688 ? 0.681 : 0.41
  }
  if (id === 1803)
    return (
      0.249 +
      0.346 * Math.cos(Math.PI * (u - 0.5)) +
      0.23 * bell(0.51, 0.275, 0.224, 0.195) +
      0.174 * bell(0.5, 0.35, 0.044, 0.082) +
      0.164 * bell(0.49, 0.766, 0.51, 0.136)
    )
  if (id === 1782) return Math.min(1, 0.77 + 0.23 * Math.min(1, 4 * v) + 0.026 * Math.sin(v * 28 + u * 4))
  if (id === 1784) return 0.844 + 0.156 * Math.cos(Math.PI * (u - 0.5))
  if (id === 1783) return 0.908 + 0.092 * Math.sqrt(v)
  return Math.min(1, 0.812 + 0.166 * bell(0.51, 0.41, 0.44, 0.586) + 0.031 * Math.cos(v * 4 - u * 6))
}
// [axis in plate, row/radius pairs]. Revolve the photographed contour,
// including the flared neck and a hollow return inside the mouth.
const vessels = [
  [
    164, 17, 34, 24, 36, 39, 31, 74, 28, 92, 32, 133, 47, 182, 65, 209, 69, 232, 66, 255, 58, 278, 45, 294,
    30, 306, 14, 309, 6,
  ],
  [
    149, 84, 50, 89, 51, 96, 44, 106, 39, 121, 37, 136, 44, 164, 62, 198, 81, 215, 86, 229, 84, 252, 73, 277,
    53, 288, 37, 293, 25,
  ],
  [
    154, 67, 43, 70, 44, 75, 34, 85, 28, 115, 21, 129, 19, 179, 40, 212, 48, 243, 51, 263, 47, 284, 39, 300,
    24, 304, 13,
  ],
  [151, 52, 67, 56, 68, 91, 59, 134, 50, 150, 48, 172, 57, 204, 62, 236, 59, 276, 43, 299, 29, 303, 21],
  [
    148, 74, 56, 79, 55, 86, 53, 144, 48, 169, 45, 180, 60, 206, 65, 228, 60, 258, 46, 274, 35, 290, 20, 296,
    5,
  ],
  [
    149, 61, 32, 65, 32, 72, 26, 104, 23, 112, 33, 132, 50, 158, 54, 199, 59, 249, 59, 276, 50, 295, 35, 305,
    19, 308, 10,
  ],
  [152, 88, 35, 94, 34, 102, 30, 122, 30, 145, 34, 189, 42, 222, 45, 245, 43, 283, 33, 294, 27, 296, 22],
  [153, 66, 36, 87, 50, 104, 59, 140, 64, 165, 62, 191, 57, 221, 47, 250, 33, 276, 17],
  [153, 101, 52, 124, 61, 151, 65, 184, 64, 210, 60, 239, 50, 264, 40, 295, 22, 298, 19],
  [156, 120, 36, 125, 36, 133, 35, 141, 53, 155, 86, 166, 90, 192, 89, 219, 83, 242, 75, 272, 60, 282, 37],
  [
    150, 107, 34, 112, 34, 121, 28, 147, 26, 164, 46, 179, 59, 200, 67, 223, 69, 244, 63, 269, 46, 284, 25,
    287, 21,
  ],
  [
    146, 62, 45, 71, 45, 82, 42, 94, 55, 112, 64, 143, 68, 179, 65, 217, 57, 261, 41, 281, 32, 296, 12, 299,
    4,
  ],
  [157, 95, 46, 101, 46, 110, 50, 123, 71, 142, 82, 161, 82, 182, 74, 207, 56, 227, 32, 232, 19],
  [
    147, 53, 34, 61, 34, 67, 43, 72, 32, 94, 29, 120, 33, 135, 48, 155, 58, 188, 65, 228, 66, 248, 60, 271,
    46, 288, 26,
  ],
  [
    148, 62, 66, 69, 64, 81, 52, 97, 49, 137, 47, 154, 55, 167, 73, 182, 78, 204, 77, 222, 70, 246, 40, 257,
    19, 267, 17, 273, 36, 284, 36, 292, 27,
  ],
  [148, 109, 55, 115, 48, 125, 32, 140, 34, 183, 51, 212, 58, 233, 60, 249, 56, 269, 40, 281, 25],
  [148, 81, 21, 95, 23, 106, 38, 124, 50, 172, 67, 208, 72, 230, 71, 257, 56, 281, 34, 294, 19],
]
function turned(scene, w, tex, profile = vessels[w.bay - 12]) {
  const [cx, ...trace] = profile,
    H = w.height,
    r = Math.max(...trace.filter((_, i) => i % 2)),
    first = trace[0],
    last = trace.at(-2)
  const path = [],
    scale = (w.fw * 0.5) / r
  const points = [...trace]
  for (let i = points.length - 2; i >= 0; i -= 2) {
    const row = points[i],
      radius = points[i + 1]
    path.push(new T.Vector2(scale * radius, H * (0.5 - (row - first) / (last - first))))
  }
  path.unshift(new T.Vector2(0, -H * 0.5))
  const lip = path.at(-1).x
  path.push(
    new T.Vector2(lip * 0.89, H * 0.5),
    new T.Vector2(lip * 0.832, H * 0.43),
    new T.Vector2(lip * 0.72, H * 0.26),
    new T.Vector2(0, H * 0.23),
  )
  const body = new T.LatheGeometry(path, 80),
    uv = body.attributes.uv,
    pos = body.attributes.position
  const [pw, ph] = w.pixels,
    fit = Math.min(300 / pw, 320 / ph)
  for (let i = 0; i < pos.count; i++) {
    const j = i % path.length,
      depth = 1 - (pos.getY(i) / H + 0.5)
    const sample = j >= path.length - 4 ? first + 6 : first + (last - first) * depth
    uv.setXY(
      i,
      0.5 + (cx - 150 + (0.981 * pos.getX(i)) / scale) / (pw * fit),
      0.5 - (sample - 160) / (ph * fit),
    )
  }
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      image: { value: tex('/art/' + w.id + 's.jpg', w.atelier ? Math.round(448 + w.fh * 1248) : 960) },
      mineral: { value: tex('/textures/plaster.jpg') },
      height: { value: H },
      polish: { value: w.atelier || [1792, 1793, 1794, 1795, 1796, 1799].includes(w.id) ? 0.105 : 0.039 },
    },
    vertexShader: `varying vec3 n,p,eye; varying vec2 q;
 void main(){n=normal; p=position; q=uv; eye=(viewMatrix*modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*vec4(eye,1.);}`,
    fragmentShader: `uniform sampler2D image,mineral;uniform float height,polish;
 varying vec3 n,p,eye; varying vec2 q;
 void main(){
  vec3 N=normalize(n),v=normalize(-eye);
  vec3 img=texture2D(image,q).rgb;
  vec3 lum=vec3(.31,.61,.08);
  vec2 d=vec2(.0015,0.);
  float detail=dot(texture2D(image,q+d).rgb-texture2D(image,q-d).rgb,lum);
  float y=p.y/height+.5;
  float speckle=texture2D(mineral,p.xy*5.+.62*p.z).g;
  float inner=smoothstep(.02,.13,-dot(N.xz,p.xz)/height);
  float rim=smoothstep(.93,.997,y);
  vec3 c=img*(.74+.26*max(0.,dot(N,normalize(vec3(-.55,.88,.33))))+.17*N.z+.1*speckle+.18*detail);
  c*=mix(1.,.14+.42*rim,inner);
  c*=.62+.38*smoothstep(.0,.18,y);
  float shine=pow(max(0.,dot(N,normalize(vec3(-.49,.66,1.12)+vec3(v.x,v.y,0.)))),42.);
  c+=vec3(1.,.85,.63)*polish*shine;
  gl_FragColor=vec4(c*vec3(1.08,1.01,.9),1.);
  #include <colorspace_fragment>
 }`,
  })
  const mesh = add(scene, body, m, w.x, w.y, w.z, w.angle)
  if ([1790, 1791, 1799].includes(w.id)) {
    const handleMat = new T.MeshBasicMaterial({
      color: w.id === 1790 ? 0xc1ac89 : w.id === 1791 ? 0xd7c49d : 0x875940,
    })
    for (const side of w.id === 1799 ? [1] : [-1, 1]) {
      const curve = new T.CatmullRomCurve3(
        [
          [0.34, 0.06],
          [0.494, 0.159],
          [0.551, 0.078],
          [0.49, -0.027],
          [0.42, -0.058],
        ].map(([a, b]) => new T.Vector3(a * side * w.fw, (b + (w.id === 1790 ? -0.079 : 0.126)) * H, 0)),
      )
      add(mesh, new T.TubeGeometry(curve, 20, w.fw * 0.035, 9, false), handleMat).userData.art = w.id
    }
  }
  return mesh
}
export function craftObject(scene, w, tex) {
  if (w.atelier) return atelierObject(scene, w, tex, turned)
  let mesh
  if (w.wood) {
    const vertices = woodOutline(w).map(([x, y]) => new T.Vector2(x, y))
    mesh = add(
      scene,
      new T.ShapeGeometry(new T.Shape(vertices)),
      new T.MeshBasicMaterial({ transparent: true, visible: false }),
      w.x,
      w.y,
      w.z + 0.001,
    )
    mesh.userData.art = w.id
    return mesh
  }
  if (w.bay < 12 || w.id === 1803) {
    const d = w.modelDepth
    const geo = reliefBlock({ ...w, width: w.fw, depth: d }, fragments[w.bay] || mask, null, depth)
    geo.translate(0, 0, 0.5 * d)
    const face = stonePigment(w, tex, null),
      edge = stonePigment(w, tex, null, true)
    edge.uniforms.base.value.set(w.id === 1803 ? 0xa6866a : 0xd3be9a)
    mesh = add(scene, geo, [face, edge], w.x, w.y, w.z, w.angle)
  } else mesh = turned(scene, w, tex)
  mesh.userData.art = w.id
  return mesh
}
