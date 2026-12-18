import * as T from 'three'
import { add, group, mat } from '../../core/scene.js'
const pi = Math.PI
const sq = (x) => x * x
const bump = (x, y, a, b) => Math.exp(-sq(x / a) - sq(y / b))
// Sweep a succession of horizontal sections. Each section locates both
// edges of the photograph at this height, then the centreline and the
// front and rear radii of the corresponding volume. The last columns of
// the UV map fade into the unpainted surface around the sides.
function portrait(parent, map, size, width, height, rows, relief, base) {
  const nx = 128,
    ny = 118
  const shape = new T.PlaneGeometry(1, 1, nx, ny)
  const { position, uv } = shape.attributes
  const lo = Math.min(...rows.map((r) => r[1])),
    hi = Math.max(...rows.map((r) => r[2]))
  const range = hi - lo
  const shade = []
  let i = 1
  const paint = []
  for (let j = 0; j <= ny; j++) {
    const v = j / ny,
      y = rows[0][0] + (rows.at(-1)[0] - rows[0][0]) * v
    while (rows[i][0] < y && i < rows.length - 1) i++
    const a = rows[i - 1],
      b = rows[i],
      s = (y - a[0]) / (b[0] - a[0])
    const [, left, right, z, front, rear] = a.map((x, k) => x + (b[k] - x) * s)
    for (let u = 0; u <= nx; u++) {
      const theta = (u / nx - 0.5) * pi * 2
      const c = Math.cos(theta),
        sn = Math.sin(theta)
      const px = left + (right - left) * (0.5 + 0.5 * sn)
      const index = j * (nx + 1) + u
      const delta = relief(px, y) * Math.max(c, 0)
      position.setXYZ(
        index,
        ((px - lo) / range - 0.5) * width,
        (1 - v) * height,
        z + c * (c < 0 ? rear : front) + delta,
      )
      uv.setXY(index, (left + (right - left) * (0.5 + 0.487 * sn)) / size[0], 1 - y / size[1])
      paint.push(T.MathUtils.smoothstep(c, 0.022, 0.52))
    }
  }
  shape.computeVertexNormals()
  const normal = shape.attributes.normal
  for (let j = 0; j < normal.count; j++) {
    const lum =
      (0.667 + 0.28 * normal.getY(j) + 0.23 * normal.getX(j) + 0.203 * normal.getZ(j)) *
      (0.74 + (0.35 * position.getY(j)) / height)
    shade.push(lum)
  }
  shape.setAttribute('pigment', new T.Float32BufferAttribute(paint, 1))
  shape.setAttribute('brightness', new T.Float32BufferAttribute(shade, 1))
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { photo: { value: map }, tone: { value: new T.Color(base) } },
    vertexShader: `varying vec2 st; varying float a,b;
    attribute float brightness,pigment;
    void main(){st=uv;a=brightness;b=pigment;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;varying float a,b;uniform sampler2D photo;uniform vec3 tone;
    void main(){vec3 c=texture2D(photo,st).rgb;
     c=mix(tone,c*vec3(1.22,1.17,1.09),b);
     c*=1.-.334*smoothstep(.46,1.05,tone.r);
     gl_FragColor=vec4(c*(.36+.86*a),1.);
     #include <colorspace_fragment>
    }`,
  })
  return add(parent, shape, material)
}
function champollion(g, texture) {
  // RF 4637, plate six. The frontal photograph includes the inscribed foot.
  const rows = [
    [6, 181, 188, -0.009, 0.004, 0.004],
    [12, 152, 215, -0.01, 0.05, 0.054],
    [25, 126, 239, -0.003, 0.089, 0.095],
    [47, 108, 263, -0.008, 0.116, 0.127],
    [85, 104, 268, -0.01, 0.126, 0.138],
    [109, 107, 265, -0.006, 0.131, 0.141],
    [139, 124, 245, 0.009, 0.122, 0.127],
    [176, 127, 243, 0.013, 0.111, 0.115],
    [205, 135, 237, 0.007, 0.12, 0.108],
    [231, 135, 238, 0.003, 0.097, 0.121],
    [247, 117, 248, -0.01, 0.113, 0.136],
    [265, 69, 300, -0.018, 0.127, 0.145],
    [277, 65, 307, -0.02, 0.126, 0.14],
    [363, 58, 312, -0.009, 0.144, 0.147],
    [417, 60, 313, -0.008, 0.152, 0.144],
    [467, 63, 312, -0.005, 0.152, 0.145],
    [472, 134, 241, -0.005, 0.107, 0.113],
    [473, 180, 194, -0.005, 0.007, 0.006],
  ]
  return portrait(
    g,
    texture('/views/cl010095564-5.jpg'),
    [365, 480],
    0.35,
    0.64,
    rows,
    (x, y) =>
      0.036 * bump(x - 184, y - 133, 14, 23) +
      0.009 * bump(x - 184, y - 97, 61, 16) +
      0.013 * bump(x - 184, y - 163, 32, 10) +
      0.018 * bump(x - 183, y - 183, 35, 17) -
      0.011 * bump(x - 156, y - 111, 18, 10) -
      0.011 * bump(x - 213, y - 111, 18, 10),
    0xd4c9b9,
  )
}
function sphinx(g, texture) {
  // The locations of the beard, shoulders and headdress are constrained
  // by plate seven (front), and plates four to six (rear and flanks).
  const chest = group(g, 0, 0.337, 0)
  portrait(
    chest,
    texture('/views/cl010007400-6.jpg'),
    [314, 480],
    0.912,
    1.363,
    [
      [18, 148, 162, 0.564, 0.008, 0.007],
      [26, 121, 192, 0.564, 0.154, 0.151],
      [39, 84, 221, 0.585, 0.202, 0.196],
      [80, 62, 249, 0.594, 0.248, 0.246],
      [133, 35, 273, 0.591, 0.251, 0.302],
      [159, 49, 262, 0.593, 0.248, 0.303],
      [184, 55, 251, 0.588, 0.239, 0.325],
      [198, 43, 267, 0.571, 0.282, 0.388],
      [235, 26, 277, 0.525, 0.339, 0.466],
      [289, 21, 277, 0.498, 0.425, 0.61],
      [362, 16, 282, 0.493, 0.485, 0.815],
      [417, 10, 289, 0.49, 0.457, 0.945],
      [467, 5, 291, 0.45, 0.522, 0.849],
      [478, 35, 263, 0.438, 0.52, 0.763],
    ],
    (x, y) =>
      0.102 * bump(x - 152, y - 118, 49, 59) +
      0.047 * bump(x - 152, y - 117, 11, 22) +
      0.072 * bump(x - 152, y - 217, 19, 114) +
      0.048 * bump(x - 126, y - 133, 92, 127) +
      0.066 * bump(Math.abs(x - 152) - 74, y - 217, 22, 67) -
      0.071 * bump(Math.abs(x - 152) - 84, y - 328, 24, 66),
    0x806c58,
  )
  // A patch of the granite flank on plate six supplies the grain on
  // the lower body. The inscribed portrait stays at its own resolution.
  const material = new T.ShaderMaterial({
    uniforms: { stone: { value: texture('/views/cl010007400-5.jpg') } },
    vertexShader: `varying vec3 n,p;
   void main(){vec4 w=modelMatrix*vec4(position,1.);n=mat3(modelMatrix)*normal;p=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D stone;varying vec3 n,p;
   void main(){vec3 N=normalize(n);vec2 q=vec2(p.z+p.x*.68,p.y+p.x*.49);
     vec2 uv=vec2(.435,.428)+abs(fract(q*vec2(3.7,3.21))-.5)*vec2(.15,.144);
     vec2 uv2=vec2(.438,.423)+abs(fract(vec2(p.x-p.y*.21,p.y+p.z*.42)*4.7)-.5)*vec2(.157,.135);
     vec3 c=mix(texture2D(stone,uv).rgb,texture2D(stone,uv2).rgb,.58);
     float grain=fract(sin(dot(floor(p*338.),vec3(7.55,41.27,.97)))*1387.);
     c=mix(vec3(dot(c,vec3(.29,.56,.15))),c,.54)*(.88+.28*grain);
     float l=.6+.46*max(0.,dot(N,normalize(vec3(.45,.8,.41))))+.17*N.y;
     c*=l*(.7+.3*smoothstep(1.05,1.29,p.y));
     gl_FragColor=vec4(c*vec3(1.31,1.395,1.46),1.);
     #include <colorspace_fragment>
   }`,
  })
  const body = (x, y, z, w, h, d, exponent = 1) => {
    const geom = new T.SphereGeometry(1, 36, 23)
    const a = geom.attributes.position
    const spow = (v) => Math.sign(v) * Math.pow(Math.abs(v), exponent)
    for (let i = 0; i < a.count; i++)
      a.setXYZ(i, w * spow(a.getX(i)), h * spow(a.getY(i)), d * spow(a.getZ(i)))
    geom.computeVertexNormals()
    return add(g, geom, material, x, y, z)
  }
  body(0, 0.1685, 0, 0.513, 0.1685, 1.61, 0.26)
  body(0, 0.671, -0.344, 0.368, 0.328, 0.978, 0.65)
  body(0, 0.799, -0.012, 0.33, 0.24, 0.667, 0.84).rotation.x = -0.262
  for (const k of [-1, 1]) {
    body(k * 0.299, 0.659, -0.943, 0.178, 0.385, 0.47, 0.87).rotation.x = -0.25
    body(k * 0.341, 0.448, -0.727, 0.12, 0.111, 0.53, 0.62)
    body(k * 0.319, 0.536, 0.857, 0.135, 0.171, 0.535, 0.74)
    body(k * 0.324, 0.434, 1.306, 0.142, 0.125, 0.188, 0.72)
    for (let j = -1; j <= 1; j++) body(k * 0.322 + j * 0.071, 0.411, 1.439, 0.055, 0.084, 0.083, 0.77)
  }
  const tail = new T.CatmullRomCurve3(
    [
      [0, 0.956, -1.027],
      [-0.084, 0.863, -1.282],
      [-0.167, 0.576, -1.406],
      [-0.111, 0.442, -1.482],
      [0.198, 0.403, -1.445],
      [0.382, 0.47, -1.294],
      [0.459, 0.659, -1.129],
      [0.412, 0.942, -0.823],
    ].map((a) => new T.Vector3(...a)),
  )
  add(g, new T.TubeGeometry(tail, 52, 0.052, 10, false), material)
}
function wave(scene, g) {
  const rods = new T.InstancedMesh(
    new T.CylinderGeometry(0.013, 0.013, 1.5, 10),
    mat({ color: 0x30395d }),
    128,
  )
  const cables = new T.InstancedMesh(
    new T.CylinderGeometry(0.0018, 0.0018, 1, 4),
    mat({ color: 0x958f83, transparent: true, opacity: 0.45 }),
    256,
  )
  const local = new T.Object3D()
  for (let i = 0; i < 128; i++) rods.setColorAt(i, new T.Color(i % 3 === 0 ? 0x171823 : 0x29355c))
  // The rods remain rigid and the two suspension points move independently.
  // The motion is illustrative. No motion-control sequence is published.
  function update(seconds) {
    for (let i = 0; i < 128; i++) {
      const v = i / 127,
        phase = v * 3.4 * pi - seconds * 0.46
      const z = (v - 0.5) * (9.53 - 0.026)
      const y = 0.285 * Math.sin(phase) + 0.15 * Math.sin(v * 4.72 + seconds * 0.317)
      const roll = 0.065 * Math.cos(phase) + 0.094 * Math.sin(6.25 * v - seconds * 0.393)
      local.position.set(0, y, z)
      local.rotation.z = roll - pi / 2
      local.scale.set(1, 1, 1)
      local.updateMatrix()
      rods.setMatrixAt(i, local.matrix)
      local.rotation.z = 0
      for (let k = 0; k < 2; k++) {
        const a = (k - 0.5) * 1.409,
          b = y + a * Math.sin(roll)
        local.position.set(a * Math.cos(roll), (b + 2.58) / 2, z)
        local.scale.y = 2.58 - b
        local.updateMatrix()
        cables.setMatrixAt(i * 2 + k, local.matrix)
      }
    }
    rods.instanceMatrix.needsUpdate = cables.instanceMatrix.needsUpdate = true
  }
  update(0)
  g.add(rods, cables)
  rods.boundingSphere = cables.boundingSphere = new T.Sphere(new T.Vector3(), 5.7)
  scene.userData.midiWave = update
}
export function midiObject(scene, w, texture) {
  const g = group(scene, w.x, w.y - (w.height || 0) / 2, w.z, w.angle)
  if (w.id === 1882) sphinx(g, texture)
  else if (w.id === 1883) champollion(g, texture)
  else wave(scene, g)
  const targets = []
  g.traverse((m) => {
    if (m.isMesh && !m.material.transparent) {
      m.userData.art = w.id
      targets.push(m)
    }
  })
  return targets
}
