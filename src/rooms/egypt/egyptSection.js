import * as T from 'three'
const vShader = `varying vec2 front,profile;
varying vec3 n,local;
attribute vec2 sideCoord;
void main(){
 front=uv;profile=sideCoord;n=normal;local=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fShader = `varying vec2 front,profile;
varying vec3 n,local;
uniform sampler2D face,flank,grain,reverse;
uniform vec3 ground,size;
uniform vec4 backUV;
void main(){
 vec3 N=normalize(n),p=local/size+.5;
 float b=texture2D(grain,(p.xy+p.zy)*vec2(1.,2.)).r;
 vec3 mid=ground*(.82+.72*b), c=texture2D(face,front).rgb;
 #ifdef WOOD
 float studio=smoothstep(.20,.55,c.g);
 c=mix(c,mid,studio);
 #endif
 vec3 edge=mid;
 #ifdef PROFILE
 vec3 side=texture2D(flank,profile).rgb;
 #ifdef WOOD
 side=mid*(.57+side.r*2.7);
 #endif
 #ifndef FULL_PROFILE
 edge=mix(mid,side,1.-smoothstep(.25,.45,side.g));
 #else
 edge=side;
 #endif
 #endif
 vec3 back=mid;
 #ifdef REAR
 #ifdef ALIGNED_BACK
 back=texture2D(reverse,backUV.xy+p.xy*backUV.zw).rgb;
 #else
 back=texture2D(reverse,vec2(1.-front.x,front.y*.91+.057)).rgb;
 #endif
 #endif
 vec3 col=mix(edge,N.z>0.?c:back,smoothstep(.10,.64,abs(N.z)));
 float l=.78+.36*max(0.,dot(N,normalize(vec3(.5,.7,.62))))+.11*p.y;
 col=col*l*mix(.57,1.,smoothstep(0.,.058,p.y))+.005*b;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
export function figure(w, tex, profiles) {
  const { front, side, tone, runs, wood, face = 1, rear, flip } = profiles[w.id]
  const depth = (w.measuredCm[0].depth || w.measuredCm[0].length || w.measuredCm[0].diameter) * 0.01
  const all = runs.flat(),
    lo = (i) => Math.min(...all.map((r) => r[i])),
    hi = (i) => Math.max(...all.map((r) => r[i]))
  const x0 = lo(1),
    dx = hi(2) - x0,
    y0 = lo(0),
    dy = hi(0) - y0,
    z0 = lo(3),
    dz = hi(4) - z0
  const positions = [],
    faces = [],
    uv = [],
    profile = []
  const count = 36
  const curve = (x, k) => 0.5 + 0.5 * Math.sign(x) * Math.pow(Math.abs(x), k)
  for (const run of runs) {
    const start = positions.length / 3
    for (const [row, [y, left, right, near, far, exponent = 0.8]] of run.entries()) {
      for (let j = 0; j < count; j++) {
        const theta = (j * 2 * Math.PI) / count
        const x = left + (right - left) * curve(Math.sin(theta), exponent)
        const z = near + (far - near) * curve(-Math.cos(theta), exponent)
        const a = (y - y0) / dy
        positions.push(((x - x0) / dx - 0.5) * w.width, (0.5 - a) * w.height, (0.5 - (z - z0) / dz) * depth)
        uv.push(x / front, 1 - y / 225)
        profile.push(
          side ? (flip ? 1 - z / side[1] : z / side[1]) : 0,
          side ? 1 - (side[2] + a * (side[3] - side[2])) / 225 : 0,
        )
        if (row) {
          const b = start + row * count + j,
            c = start + row * count + ((j + 1) % count)
          faces.push(b - count, b, c, c, c - count, b - count)
        }
      }
    }
    const end = start + (run.length - 1) * count
    for (let j = 1; j < count - 1; j++) faces.push(start, start + j, start + j + 1, end, end + j + 1, end + j)
  }
  const geometry = new T.BufferGeometry()
  for (const [key, arr, n] of [
    ['position', positions, 3],
    ['uv', uv, 2],
    ['sideCoord', profile, 2],
  ])
    geometry.setAttribute(key, new T.Float32BufferAttribute(arr, n))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  const view = (i) =>
    tex(i === 1 ? '/art/' + w.id + 's.jpg' : '/views/' + w.ark + '-' + (i - 1) + '.jpg', 1500)
  const material = new T.ShaderMaterial({
    vertexShader: vShader,
    fragmentShader: fShader,
    defines: {
      ...((w.amun || w.salt || w.amarna || w.earlyNew) && { FULL_PROFILE: 1 }),
      ...(side && { PROFILE: 1 }),
      ...(rear && { REAR: 1 }),
      ...(rear?.length === 6 && { ALIGNED_BACK: 1 }),
      ...(wood && { WOOD: 1 }),
    },
    side: T.DoubleSide,
    uniforms: {
      face: { value: view(face) },
      ...(rear?.length === 6 && {
        backUV: {
          value: new T.Vector4(
            rear[2] / rear[5],
            1 - rear[4] / 225,
            (rear[1] - rear[2]) / rear[5],
            (rear[4] - rear[3]) / 225,
          ),
        },
      }),
      reverse: { value: rear && view(rear[0]) },
      flank: { value: side && view(side[0]) },
      grain: { value: tex('/textures/' + (wood ? 'oak' : 'plaster') + '.jpg') },
      ground: { value: new T.Color(tone) },
      size: { value: new T.Vector3(w.width, w.height, depth) },
    },
  })
  return [geometry, material]
}

export function relief(w, tex, slabs) {
  const [pw, ph, points] = slabs[w.id]
  const x = points.map((p) => p[0]),
    y = points.map((p) => p[1])
  const x0 = Math.min(...x),
    y0 = Math.min(...y),
    dx = Math.max(...x) - x0,
    dy = Math.max(...y) - y0
  const shape = new T.Shape(
    points.map(([u, v]) => new T.Vector2(w.width * ((u - x0) / dx - 0.5), w.height * (0.5 - (v - y0) / dy))),
  )
  const depth = (w.measuredCm[0].thickness || 14) / 100
  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  geo.translate(0, 0, -depth / 2)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++)
    uv.setXY(
      i,
      (x0 + dx * (pos.getX(i) / w.width + 0.5)) / pw,
      1 - (y0 + dy * (0.5 - pos.getY(i) / w.height)) / ph,
    )
  const face = new T.MeshBasicMaterial({ map: tex('/art/' + w.id + 's.jpg', 1500), color: 0xfff7e9 })
  return [geo, [face, new T.MeshBasicMaterial({ color: 0xb69d7a })]]
}
