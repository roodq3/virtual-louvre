import * as T from 'three'
import { add, group, plane, mat } from '../../core/scene.js'
import { friezes, ramOrigin } from './ramesside.js'
const pi = Math.PI
// Left and right edges in the photograph, on a 156 × 180 reference grid.
// Depth is measured separately. The centre of the back pillar descends
// below the fracture of the king's forearm.
const rims = {
  1885: [
    [44, 73, 88, 0.05],
    [47, 41, 115, 0.27],
    [54, 34, 140, 0.58],
    [63, 25, 145, 0.84],
    [78, 21, 142, 0.95],
    [96, 16, 130, 1],
    [111, 9, 127, 0.96],
    [121, 7, 129, 0.89],
    [128, 14, 127, 0.7],
    [133, 20, 127, 0.69],
    [135, 54, 126, 0.69],
    [147, 53, 122, 0.54],
    [152, 61, 113, 0.36],
    [156, 65, 74, 0.06],
  ],
  1888: [
    [12, 59, 68],
    [18, 55, 85],
    [32, 46, 106],
    [46, 45, 120],
    [72, 39, 123],
    [81, 36, 126],
    [100, 41, 121],
    [114, 52, 118],
    [131, 61, 115],
    [141, 62, 90],
    [148, 62, 73],
  ],
  1889: [
    [39, 59, 71],
    [45, 53, 95],
    [54, 50, 124],
    [85, 40, 126],
    [108, 39, 129],
    [125, 46, 129],
    [132, 52, 116],
    [144, 59, 72],
  ],
  1890: [
    [24, 52, 68],
    [45, 45, 93],
    [75, 32, 108],
    [93, 29, 113],
    [136, 26, 105],
  ],
  1891: [
    [19, 75, 98, 0.45],
    [27, 44, 115, 0.83],
    [50, 48, 112, 0.99],
    [57, 51, 111, 0.86],
    [65, 24, 129, 1],
    [78, 20, 128, 1],
    [101, 32, 128, 0.94],
    [134, 47, 125, 0.81],
    [152, 49, 117, 0.67],
  ],
  1896: [
    [36, 74, 86],
    [44, 44, 111],
    [59, 24, 135],
    [79, 10, 145],
    [134, 9, 145],
    [140, 19, 112],
    [151, 33, 53],
  ],
  1897: [
    [26, 66, 88],
    [32, 50, 104],
    [46, 40, 108],
    [69, 38, 113],
    [83, 38, 114],
    [84, 38, 120],
    [164, 39, 119],
  ],
  1898: [
    [20, 88, 110, 0.4],
    [28, 61, 119, 0.7],
    [49, 39, 126, 1],
    [83, 35, 128, 0.9],
    [86, 24, 126, 0.94],
    [116, 17, 99, 0.85],
    [128, 14, 89, 0.7],
    [142, 37, 51, 0.3],
  ],
  1899: [
    [8, 45, 144],
    [27, 11, 144],
    [166, 10, 144],
    [172, 13, 47],
  ],
  1900: [
    [63, 25, 139],
    [86, 16, 140],
    [153, 18, 139],
  ],
  1901: [
    [11, 129, 136],
    [21, 88, 136],
    [41, 32, 135],
    [52, 12, 134],
    [168, 15, 127],
  ],
}
const bulb = [
  [38, 122, 22, 162],
  [43, 119, 6, 154],
  [39, 117, 23, 155],
  [42, 118, 29, 161],
]
function vessel(g, w, tex) {
  const [l, r, y0, y1] = bulb[w.id - 1892],
    h = w.height,
    a = w.diameter / 2
  const rows = [
    [0.02, 0],
    [0.29, 0.038],
    [0.62, 0.105],
    [0.925, 0.204],
    [1, 0.293],
    [0.96, 0.436],
    [0.85, 0.693],
    [0.827, 0.915],
    [0.837, 0.987],
    [0.84, 1],
    [0.787, 1],
    [0.76, 0.932],
    [0.795, 0.756],
    [0.83, 0.63],
    [0.01, 0.624],
  ]
  const geo = new T.LatheGeometry(
    rows.map(([x, v]) => new T.Vector2(a * x, h * (v - 0.5))),
    80,
  )
  const { uv, position: p } = geo.attributes
  const br = []
  for (let i = 0; i < p.count; i++) {
    const j = i % rows.length,
      [k, v] = rows[j],
      nx = p.getX(i) / a
    uv.setXY(i, ((l + r) / 2 + nx * (r - l) * 0.485) / 156, 1 - (y1 + (y0 - y1) * v) / 180)
    const intensity = j > 9 ? 0.09 : 0.53 + 0.38 * Math.max(0, p.getZ(i) / a) + 0.34 * v - 0.16 * nx
    br.push(intensity, intensity * 0.985, intensity * 0.912)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(br, 3))
  add(g, geo, mat({ map: tex, vertexColors: true, side: T.DoubleSide }))
}
function carving(g, w, texture) {
  const rows = rims[w.id],
    nx = 88,
    ny = 90,
    geo = new T.PlaneGeometry(1, 1, nx, ny)
  const { position: p, uv } = geo.attributes
  const lo = Math.min(...rows.map((r) => r[1])),
    hi = Math.max(...rows.map((r) => r[2]))
  const deep = rows[0].length > 3
  const h = w.height,
    d = w.depth || w.thickness || 0.09
  const back = [],
    tints = []
  let j = 1
  for (let y = 0; y <= ny; y++) {
    const v = y / ny,
      py = rows[0][0] + v * (rows.at(-1)[0] - rows[0][0])
    while (rows[j][0] < py && j < rows.length - 1) j++
    const a = rows[j - 1],
      b = rows[j],
      mix = (py - a[0]) / (b[0] - a[0])
    const [, l, r, scale = 1] = a.map((t, i) => t + mix * (b[i] - t))
    for (let x = 0; x <= nx; x++) {
      const idx = y * (nx + 1) + x,
        angle = (x / nx - 0.5) * 2 * pi,
        cs = Math.cos(angle),
        sn = Math.sin(angle)
      const az = Math.sign(sn) * Math.pow(Math.abs(sn), deep ? 0.823 : 0.38)
      const z = Math.sign(cs) * Math.pow(Math.abs(cs), deep ? 0.83 : 0.38)
      const px = l + (r - l) * (0.5 + 0.5 * az),
        sx = (px - lo) / (hi - lo)
      let depth = z * d * scale * 0.5
      if (w.id === 1885) {
        const relief = (u, t, i, j) => Math.exp(-(((u - sx) / i) ** 2) - ((t - v) / j) ** 2)
        depth +=
          Math.max(0, z) *
          (0.107 * relief(0.39, 0.57, 0.35, 0.119) +
            0.077 * relief(0.286, 0.32, 0.098, 0.223) +
            0.044 * relief(0.65, 0.424, 0.13, 0.48))
        if (z < 0) depth -= 0.055 * relief(0.485, 0.47, 0.16, 0.59) * -z
      }
      p.setXYZ(idx, (sx - 0.5) * w.width, h * (0.5 - v), depth)
      uv.setXY(idx, (l + (r - l) * (0.5 + 0.487 * az)) / 156, 1 - py / 180)
      back.push(cs)
    }
  }
  geo.computeVertexNormals()
  for (let i = 0; i < p.count; i++) {
    const n = geo.attributes.normal
    const side = back[i]
    const lum = Math.max(0.22, 0.76 + 0.29 * n.getY(i) - 0.19 * n.getX(i) + 0.164 * n.getZ(i))
    tints.push(lum)
  }
  geo.setAttribute('sideView', new T.Float32BufferAttribute(back, 1))
  geo.setAttribute('brightness', new T.Float32BufferAttribute(tints, 1))
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      face: { value: texture('/art/' + w.id + '.jpg', 1024) },
      reverse: { value: texture(w.id === 1885 ? '/views/cl010034140-2.jpg' : '/art/' + w.id + '.jpg', 1024) },
      king: { value: w.id === 1885 ? 1 : 0 },
      tone: { value: new T.Color(w.id === 1885 ? 0x74573f : w.id === 1898 ? 0x686253 : 0xbc9e72) },
    },
    vertexShader: `attribute float sideView,brightness;varying float side,light;varying vec2 st;
   void main(){side=sideView;light=brightness;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying float side,light;varying vec2 st;uniform vec3 tone;uniform float king;uniform sampler2D face,reverse;
  void main(){
   vec3 col=texture2D(face,st).rgb;
   float grain=fract(sin(dot(floor(st*540.),vec2(8.07,18.135)))*1485.78);
   vec3 base=tone*(.78+.42*grain);
   if(king>.5&&side<0.){
     vec3 r=texture2D(reverse,vec2(.91-.82*st.x,.07+st.y*.91)).rgb;
     base=mix(base,r,smoothstep(.04,.11,r.r)*smoothstep(.04,.57,-side));
   }
   col=mix(base,col,smoothstep(.014,.34,side));
   gl_FragColor=vec4(col*light*vec3(1.18,1.09,.981),1.);
   #include <colorspace_fragment>
  }`,
  })
  add(g, geo, m)
}
export function ramObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle),
    targets = []
  if (w.id === 1886) {
    const m = add(g, plane(w.width, w.height), mat({ map: texture('/art/1886.jpg'), side: T.DoubleSide }))
    m.rotation.set(pi / 2, 0, pi)
  } else if (w.id === 1887) {
    const [X, Z] = ramOrigin
    g.position.set(X, 0, Z)
    g.rotation.y = 0
    for (const [, x, y, z, yaw, width, height, k] of friezes)
      add(
        g,
        plane(width, height),
        mat({ map: texture(k ? '/views/cl010061049-' + k + '.jpg' : '/art/1887.jpg', 1024) }),
        x,
        y,
        z,
        yaw,
      )
  } else if (w.diameter) vessel(g, w, texture('/art/' + w.id + '.jpg', 768))
  else carving(g, w, texture)
  g.traverse((m) => {
    if (m.isMesh) {
      m.userData.art = w.id
      targets.push(m)
    }
  })
  return targets
}
