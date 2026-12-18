import * as T from 'three'
import { add, group, plane, mat } from '../../core/scene.js'
import { medals, vernetOrigin } from './vernet.js'

// Image coordinates on a 144 x 180 reference grid. Each row contains height,
// left and right silhouettes, depth fraction and optional forward offset.
// Front and reverse photographs are independently cropped.
const profiles = [
  [
    0,
    3,
    [50, 91, 10, 175],
    [
      [9, 69, 77, 0.18],
      [15, 63, 82, 0.38],
      [28, 64, 81, 0.39],
      [36, 68, 77, 0.26],
      [42, 56, 90, 0.4],
      [57, 56, 91, 0.39],
      [67, 60, 91, 0.34],
      [83, 62, 91, 0.42],
      [102, 65, 87, 0.41],
      [136, 69, 84, 0.42],
      [148, 67, 83, 0.54],
      [151, 53, 93, 0.97],
      [175, 51, 94, 1],
    ],
  ],
  [
    0,
    2,
    [201 - 144, 246 - 144, 9, 175],
    [
      [7, 63, 76, 0.32],
      [18, 54, 84, 0.88],
      [29, 60, 79, 0.83],
      [40, 64, 75, 0.49],
      [47, 43, 85, 0.85],
      [59, 44, 83, 0.86],
      [76, 44, 78, 0.72],
      [108, 43, 83, 0.82],
      [117, 55, 82, 0.8],
      [143, 59, 81, 0.61],
      [146, 72, 81, 0.49],
      [170, 76, 81, 0.24],
    ],
  ],
  [
    1,
    3,
    [50, 92, 12, 171],
    [
      [10, 65, 80, 0.24],
      [18, 61, 83, 0.45],
      [36, 59, 84, 0.4],
      [42, 55, 89, 0.43],
      [63, 54, 91, 0.52],
      [83, 52, 86, 0.41],
      [96, 60, 84, 0.42],
      [132, 63, 81, 0.32],
      [148, 64, 80, 0.72],
      [151, 54, 87, 1],
      [170, 52, 88, 1],
    ],
  ],
  [
    3,
    1,
    [22, 120, 14, 164],
    [
      [19, 61, 78, 0.47],
      [24, 54, 89, 0.74],
      [42, 48, 97, 0.85],
      [75, 36, 112, 0.89],
      [111, 32, 121, 0.96],
      [151, 29, 129, 1],
      [168, 34, 126, 0.98],
      [171, 45, 118, 0.93],
    ],
  ],
  [
    0,
    3,
    [30, 121, 15, 164],
    [
      [17, 67, 84, 0.51],
      [22, 59, 91, 0.57],
      [46, 50, 98, 0.91],
      [50, 39, 111, 0.96],
      [58, 35, 112, 0.99],
      [75, 39, 109, 0.93],
      [115, 39, 109, 0.92],
      [130, 43, 109, 0.95],
      [139, 36, 114, 0.99],
      [159, 36, 117, 0.99],
      [163, 54, 103, 0.93],
    ],
  ],
  [
    7,
    5,
    [41, 111, 11, 170],
    [
      [12, 67, 81, 0.42],
      [19, 58, 88, 0.51],
      [41, 54, 92, 0.62],
      [46, 41, 102, 1],
      [54, 36, 105, 1],
      [59, 42, 101, 0.94],
      [120, 44, 100, 0.96],
      [140, 46, 101, 0.93],
      [148, 41, 104, 0.99],
      [170, 41, 104, 1],
    ],
  ],
  [
    0,
    3,
    [42, 105, 13, 170],
    [
      [12, 67, 80, 0.34],
      [17, 59, 88, 0.56],
      [42, 58, 89, 0.59],
      [48, 44, 103, 0.98],
      [54, 43, 102, 1],
      [60, 46, 98, 0.91],
      [115, 41, 99, 0.87],
      [125, 49, 95, 0.91],
      [139, 40, 101, 1],
      [164, 39, 100, 0.97],
    ],
  ],
  [
    0,
    1,
    [26, 119, 15, 162],
    [
      [17, 60, 82, 0.97],
      [21, 43, 100, 0.98],
      [27, 31, 109, 0.98],
      [38, 24, 114, 1],
      [55, 23, 115, 1],
      [158, 21, 117, 1],
      [166, 30, 107, 0.96],
    ],
  ],
  [
    0,
    0,
    [5, 138, 8, 176],
    [
      [9, 63, 86, 0.91],
      [16, 32, 107, 0.99],
      [26, 12, 129, 1],
      [37, 8, 133, 1],
      [176, 5, 140, 0.99],
    ],
  ],
  [
    0,
    4,
    [14, 130, 6, 170],
    [
      [12, 20, 120, 1],
      [20, 19, 120, 1],
      [33, 23, 116, 0.82],
      [148, 22, 116, 0.82],
      [158, 19, 121, 0.84],
      [164, 18, 122, 0.84],
    ],
  ],
  [
    0,
    3,
    [49, 100, 35, 153],
    [
      [47, 66, 75, 0.15],
      [51, 63, 79, 0.24],
      [64, 65, 77, 0.23],
      [68, 64, 76, 0.14],
      [72, 57, 83, 0.26],
      [80, 60, 82, 0.26],
      [96, 65, 79, 0.22],
      [105, 62, 81, 0.32],
      [118, 65, 84, 0.45],
      [128, 68, 80, 0.24],
    ],
  ],
  [
    0,
    1,
    [50, 95, 17, 166],
    [
      [13, 69, 82, 0.27],
      [18, 63, 84, 0.39],
      [38, 62, 86, 0.36],
      [43, 54, 88, 0.45],
      [64, 55, 87, 0.39],
      [89, 59, 85, 0.37],
      [117, 59, 88, 0.55],
      [120, 64, 84, 0.42],
      [138, 64, 85, 0.51],
      [142, 53, 98, 0.96],
      [166, 53, 98, 0.98],
    ],
  ],
  [
    6,
    1,
    [57, 91, 9, 170],
    [
      [17, 59, 70, 0.11],
      [23, 55, 75, 0.22],
      [36, 55, 76, 0.19],
      [43, 51, 80, 0.25],
      [55, 51, 82, 0.23],
      [74, 55, 79, 0.21],
      [92, 57, 81, 0.24],
      [116, 56, 81, 0.25],
      [118, 61, 79, 0.23],
      [143, 62, 80, 0.31],
      [148, 56, 90, 0.98],
      [168, 55, 93, 1],
    ],
  ],
  [
    0,
    1,
    [57, 94, 11, 172],
    [
      [10, 68, 80, 0.18],
      [19, 61, 86, 0.35],
      [35, 58, 88, 0.37],
      [41, 52, 94, 0.51],
      [57, 52, 93, 0.61],
      [85, 60, 87, 0.55],
      [116, 53, 90, 0.49],
      [129, 52, 91, 0.52],
      [132, 68, 83, 0.43],
      [151, 68, 82, 0.52],
      [155, 52, 91, 1],
      [176, 52, 91, 1],
    ],
  ],
]
function statue(g, w, texture) {
  const [front, rear, crop, rows] = profiles[w.id - 1904]
  const path = (k) => (k ? '/views/' + w.ark + '-' + k + '.jpg' : '/art/' + w.id + '.jpg')
  const left = Math.min(...rows.map((r) => r[1])),
    right = Math.max(...rows.map((r) => r[2]))
  const depth = w.id === 1917 ? 0.203 : w.depth || w.thickness || 0.024
  const index = w.id
  const nx = 60,
    ny = 94
  const geom = new T.PlaneGeometry(1, 1, nx, ny)
  const { position, uv } = geom.attributes,
    backUV = [],
    sides = []
  const isBlock = index >= 1907 && index <= 1913
  for (let i = 0, j = 1; i <= ny; i++) {
    const t = i / ny,
      v = rows[0][0] + (rows.at(-1)[0] - rows[0][0]) * t
    while (j < rows.length - 1 && rows[j][0] < v) j++
    const a = rows[j - 1],
      b = rows[j],
      f = (v - a[0]) / (b[0] - a[0])
    const [, l, r, d] = a.map((x, k) => x + f * (b[k] - x))
    const e = isBlock ? (index >= 1911 ? 0.235 : t < 0.17 ? 0.84 : 0.4) : t > 0.91 ? 0.24 : 0.92
    const shape = (s) => Math.sign(s) * Math.pow(Math.abs(s), e)
    for (let u = 0; u <= nx; u++) {
      const k = i * (nx + 1) + u,
        theta = (u / nx - 0.5) * Math.PI * 2
      const cosine = Math.cos(theta),
        s = shape(Math.sin(theta))
      const px = (r + l) * 0.5 + (r - l) * 0.5 * s
      const x = (px - left) / (right - left)
      const ratio = index === 1914 ? 0.24 : index === 1915 ? 0.73 : 1
      const offset = index === 1915 ? -0.11 : 0
      let z = depth * d * 0.5 * shape(cosine)
      if (!isBlock && t < 0.91)
        z += depth * (0.042 * Math.exp(-((t - 0.1) ** 2) / 0.003) * Math.max(cosine, 0) - 0.033)
      if (index >= 1908 && index <= 1910 && cosine > 0) {
        const arch = Math.exp(-((t - 0.54) ** 4) / 0.0014)
        z -= depth * arch * Math.exp(-((x - 0.5) ** 4) / 0.0024) * 0.081
      }
      const y = index === 1914 ? (0.5 - (v - 47) / 118) * w.fh : w.fh * (0.5 - t)
      position.setXYZ(k, ((x - 0.5) * ratio + offset) * w.width, y, z)
      uv.setXY(k, ((l + r) * 0.5 + (r - l) * 0.471 * s) / 144, 1 - v / 180)
      backUV.push(
        (crop[1] - (0.048 + 0.904 * x) * (crop[1] - crop[0])) / 144,
        1 - (crop[2] + t * (crop[3] - crop[2])) / 180,
      )
      sides.push(cosine)
    }
  }
  geom.computeVertexNormals()
  geom.setAttribute('backUV', new T.Float32BufferAttribute(backUV, 2))
  geom.setAttribute('facing', new T.Float32BufferAttribute(sides, 1))
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      frontPhoto: { value: texture(path(front), 896) },
      rearPhoto: { value: texture(path(rear), 768) },
      stone: {
        value: new T.Color(
          [
            0x57341a, 0x9f6534, 0x814620, 0xc69551, 0xd7b890, 0x86664c, 0xd5bc95, 0x635344, 0x8a805c,
            0xccbb98, 0x584e3a, 0x986337, 0x57463b, 0x906041,
          ][index - 1904],
        ),
      },
    },
    vertexShader: `attribute vec2 backUV;attribute float facing;varying float side;varying vec2 st,bt;varying vec3 n;
 void main(){st=uv;bt=backUV;side=facing;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st,bt;varying vec3 n;varying float side;uniform sampler2D frontPhoto,rearPhoto;uniform vec3 stone;
 void main(){
 vec3 raw=texture2D(frontPhoto,st).rgb;
 vec3 back=texture2D(rearPhoto,bt).rgb;
 float speck=fract(sin(dot(floor(st*390.),vec2(14.53,69.412)))*1357.87);
 vec3 base=stone*(.926+.22*speck);
 float peak=max(max(back.r,back.g),back.b);
 vec3 body=mix(base,back,smoothstep(.006,.076,peak)*smoothstep(.038,.752,-side));
 body=mix(body,raw,smoothstep(.04,.324,side));
 vec3 N=normalize(n);
 float brightness=.83+.34*max(0.,dot(N,normalize(vec3(.15,.83,-.42))))+.27*max(0.,N.y);
 gl_FragColor=vec4(body*brightness*vec3(1.16,1.085,1.),1.);
 #include <colorspace_fragment>
 }`,
  })
  add(g, geom, material)
  if (index === 1914) {
    const bronze = mat({ color: 0x534a37 })
    for (const sign of [-1, 1]) {
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(sign * 0.008, 0.024, 0),
        new T.Vector3(sign * 0.024, 0.014, 0.002),
        new T.Vector3(sign * 0.047, 0.018, 0.009),
      ])
      add(g, new T.TubeGeometry(curve, 12, 0.0022, 8, false), bronze)
      add(g, new T.SphereGeometry(0.0046, 10, 8), bronze, sign * 0.05, 0.018, 0.009).scale.set(1, 0.36, 0.69)
    }
    add(g, new T.BoxGeometry(0.037, 0.028, 0.038), mat({ color: 0x484438 }), 0, -0.028, 0)
  }
  if (index === 1915) {
    const gold = mat({ color: 0xae7a4e })
    add(g, new T.CylinderGeometry(0.006, 0.006, 0.277, 14), gold, 0.043, -0.001, 0.014)
    add(g, new T.SphereGeometry(0.015, 16, 12), gold, 0.042, 0.151, 0.018).scale.set(0.91, 1.3, 1.05)
  }
}
// Painted stone and thin sheet-metal amulets. Bounds measured independently
// on each 132 × 144 reference plate, including the suspension loops.
const boxes = [
  [13, 49, 123, 92],
  [29, 42, 99, 111],
  [34, 17, 101, 129],
  [34, 22, 98, 122],
  [46, 13, 94, 123],
  [24, 10, 115, 136],
  [48, 38, 86, 110],
  [19, 32, 116, 114],
  [35, 24, 98, 116],
  [54, 25, 97, 120],
  [54, 26, 97, 131],
]
function amulet(g, w, texture) {
  const index = w.id - 1918
  const [x0, y0, x1, y1] = boxes[index]
  const geom = plane(w.fw, w.fh)
  const uv = geom.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    let x = uv.getX(i)
    if (index === 0) x = 1 - x
    uv.setXY(i, (x0 + x * (x1 - x0)) / 132, 1 - (y1 - uv.getY(i) * (y1 - y0)) / 144)
  }
  const face = new T.ShaderMaterial({
    uniforms: { image: { value: texture('/art/' + w.id + '.jpg', 640) }, kind: { value: index } },
    vertexShader:
      'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D image;uniform float kind;varying vec2 st;
 void main(){
 vec3 c=texture2D(image,st).rgb;
 float hi=max(max(c.r,c.g),c.b),lo=min(min(c.r,c.g),c.b);
 if(kind==6.){if(c.b-c.r<.034&&c.g-c.r<.03)discard;}
 else if(kind==4.){if(hi-lo<.015&&lo>.102)discard;}
 else if(kind==5.){if(hi-lo<.038&&lo>.23)discard;}
 else if(hi-lo<.064&&lo>.2) discard;
 gl_FragColor=vec4(c*1.16,1.);
 #include <colorspace_fragment>
 }`,
  })
  const depth = w.id === 1919 ? w.height : w.thickness || 0.003
  const model = add(g, geom, face, 0, 0, depth / 2)
  model.renderOrder = 1
  // In the cabinet the figures lie against the backing. A stack of cut
  // profiles gives the rim its true depth at oblique angles.
  const edge = face.clone()
  edge.uniforms.image.value = face.uniforms.image.value
  edge.fragmentShader = edge.fragmentShader.replace('c*1.16', 'c*.54')
  const count = Math.max(2, Math.ceil(depth / 0.001))
  for (let i = 0; i < count; i++) add(g, geom, edge, 0, 0, depth * (0.5 - (i + 1) / count))
}

export function vernetObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (w.ceiling) {
    const painting = add(
      g,
      plane(w.width, w.height),
      mat({ map: texture('/art/1902.jpg'), side: T.DoubleSide }),
    )
    painting.rotation.set(Math.PI / 2, 0, Math.PI)
  } else if (w.id === 1903) {
    g.position.set(vernetOrigin[0], 0, vernetOrigin[1])
    g.rotation.y = 0
    for (const [k, x, y, z, yaw, width, height] of medals) {
      const photo = k < 0 ? '/rooms/vernet642.jpg' : k ? '/views/cl010062496-' + k + '.jpg' : '/art/1903.jpg'
      const geo = plane(width, height)
      if (k < 0) {
        // Rectify the photographed triptych of Commynes, Titian and Erasmus.
        const uv = geo.attributes.uv
        ;[
          [600, 94],
          [781, 161],
          [600, 167],
          [781, 221],
        ].forEach(([u, v], j) => uv.setXY(j, u / 1418, 1 - v / 945))
      }
      add(g, geo, mat({ map: texture(photo, k < 0 ? 2200 : 1024) }), x, y, z, yaw)
    }
  } else if (w.ramCase === 3) amulet(g, w, texture)
  else statue(g, w, texture)
  const hits = []
  g.traverse((m) => {
    if (m.isMesh) {
      m.userData.art = w.id
      hits.push(m)
    }
  })
  return hits
}
