import * as T from 'three'
import { add } from '../../core/scene.js'

// Plate size, then horizontal sections from crown to foot. Each section
// stores image row, left/right edges and the rear/front planes as fractions
// of the object depth. Multiple limbs are meshed separately.
const sections = {
  1760: [
    300,
    320,
    [
      [34, 134, 148, 0.22, 0.39],
      [37, 124, 158, 0.151, 0.455],
      [47, 116, 165, 0.063, 0.524],
      [56, 113, 167, 0.049, 0.576],
      [69, 114, 166, 0.057, 0.596],
      [81, 115, 165, 0.066, 0.57],
      [88, 130, 154, 0.112, 0.535],
      [91, 124, 160, 0.099, 0.519],
      [97, 96, 178, 0.062, 0.506],
      [104, 90, 182, 0.048, 0.532],
      [120, 94, 178, 0.035, 0.535],
      [137, 109, 169, 0.025, 0.554],
      [152, 113, 166, 0.019, 0.51],
      [172, 114, 165, 0.018, 0.49],
      [191, 110, 168, 0.055, 0.536],
      [206, 104, 185, 0.069, 0.667],
      [214, 98, 225, 0.081, 0.96],
      [221, 93, 237, 0.047, 0.998],
      [231, 90, 240, 0.043, 0.98],
      [241, 92, 235, 0.082, 0.903],
      [249, 105, 214, 0.115, 0.831],
      [255, 108, 209, 0.149, 0.784],
      [260, 81, 232, 0.05, 0.899, 6],
      [266, 82, 242, 0.001, 1, 10],
      [286, 82, 242, 0, 1, 10],
      [292, 87, 232, 0.015, 0.98, 10],
    ],
    [
      [99, 94, 105, 0.165, 0.409],
      [109, 85, 103, 0.146, 0.4],
      [128, 84, 99, 0.144, 0.415],
      [154, 84, 100, 0.158, 0.433],
      [173, 85, 108, 0.147, 0.517],
      [190, 96, 113, 0.247, 0.708],
      [201, 107, 121, 0.46, 0.818],
      [215, 116, 135, 0.694, 0.899],
      [219, 121, 133, 0.716, 0.87],
    ],
    [
      [101, 168, 179, 0.139, 0.421],
      [116, 174, 187, 0.157, 0.432],
      [141, 176, 186, 0.176, 0.456],
      [174, 171, 187, 0.174, 0.472],
      [196, 179, 194, 0.351, 0.728],
      [212, 185, 203, 0.621, 0.795],
      [218, 185, 196, 0.68, 0.812],
    ],
  ],
  1762: [
    258,
    320,
    [
      [100, 150, 167, 0.079, 0.25],
      [105, 137, 179, 0.047, 0.4],
      [110, 101, 182, 0.045, 0.49],
      [116, 85, 187, 0.04, 0.619],
      [129, 78, 189, 0.047, 0.68],
      [148, 72, 182, 0.065, 0.69],
      [161, 70, 179, 0.058, 0.725],
      [183, 78, 179, 0.041, 0.757],
      [198, 77, 185, 0.042, 0.776],
      [211, 76, 195, 0.015, 0.802],
      [221, 79, 193, 0.016, 0.824],
      [234, 70, 203, 0.01, 0.98],
      [251, 70, 207, 0, 1],
      [267, 75, 202, 0, 0.978],
      [277, 83, 167, 0.1, 0.87],
      [283, 99, 130, 0.215, 0.774],
    ],
  ],
  1763: [
    234,
    320,
    [
      [78, 108, 129, 0.089, 0.41],
      [85, 102, 133, 0.074, 0.497],
      [100, 94, 141, 0.051, 0.61],
      [119, 89, 147, 0.025, 0.602],
      [128, 84, 151, 0, 0.546],
      [141, 81, 156, 0, 0.514],
      [158, 79, 157, 0.012, 0.561],
      [180, 79, 159, 0, 0.68],
      [197, 78, 156, 0, 0.82],
      [209, 82, 155, 0, 1],
      [225, 76, 153, 0.017, 0.969],
      [239, 82, 151, 0.024, 0.957],
      [246, 82, 155, 0, 1, 7],
      [265, 80, 153, 0.012, 0.975, 7],
    ],
  ],
  1765: [
    209,
    320,
    [
      [43, 91, 116, 0.29, 0.71],
      [48, 91, 116, 0.26, 0.71],
      [54, 98, 109, 0.27, 0.713],
      [220, 94, 106, 0.29, 0.69],
      [228, 78, 118, 0.12, 0.89],
      [236, 71, 123, 0.083, 0.939],
      [254, 66, 127, 0, 1, 4],
      [293, 64, 129, 0, 1, 5],
      [307, 99, 106, 0.36, 0.64],
    ],
  ],
  1766: [
    229,
    320,
    [
      [95, 73, 106, 0.117, 0.675, 3],
      [110, 40, 168, 0.056, 0.959, 4],
      [118, 35, 172, 0, 1, 5],
      [175, 35, 173, 0.116, 0.88, 4],
      [244, 40, 174, 0.048, 0.976, 4],
      [266, 72, 152, 0, 1, 5],
      [284, 104, 120, 0.26, 0.663],
    ],
  ],
  1771: [
    205,
    320,
    [
      [20, 96, 110, 0.435, 0.617],
      [28, 80, 121, 0.345, 0.655],
      [45, 73, 126, 0.348, 0.657],
      [61, 75, 124, 0.35, 0.67],
      [79, 91, 112, 0.437, 0.562],
      [87, 90, 115, 0.25, 0.854],
      [96, 74, 133, 0.206, 0.933],
      [118, 70, 136, 0.18, 0.983],
      [135, 64, 144, 0.076, 0.934],
      [161, 60, 149, 0, 0.912],
      [197, 65, 144, 0.028, 0.908],
      [236, 76, 131, 0.07, 0.91],
      [251, 73, 134, 0.079, 0.918],
      [261, 62, 146, 0, 1, 6],
      [301, 61, 146, 0, 1, 6],
    ],
  ],
  1773: [
    219,
    320,
    [
      [63, 94, 102, 0.25, 0.515],
      [70, 90, 110, 0.17, 0.532],
      [89, 86, 111, 0.139, 0.623],
      [104, 86, 109, 0.15, 0.64],
      [123, 91, 109, 0.224, 0.698],
      [144, 87, 110, 0.13, 0.682, 3],
      [172, 83, 113, 0.096, 0.743, 3],
    ],
    [
      [68, 105, 111, 0.43, 0.61],
      [74, 103, 118, 0.39, 0.88],
      [79, 112, 122, 0.614, 1],
      [83, 121, 124, 0.896, 0.958],
    ],
    [
      [89, 88, 96, 0.25, 0.511],
      [108, 92, 103, 0.41, 0.695],
      [112, 103, 118, 0.598, 0.77],
      [107, 116, 123, 0.72, 0.91],
      [91, 114, 117, 0.753, 0.807],
    ],
    [
      [161, 84, 96, 0.25, 0.534],
      [192, 79, 89, 0.185, 0.419],
      [221, 79, 84, 0.136, 0.369],
      [230, 78, 94, 0.126, 0.624],
    ],
    [
      [162, 100, 110, 0.392, 0.723],
      [190, 105, 114, 0.383, 0.746],
      [221, 110, 117, 0.387, 0.734],
      [231, 111, 128, 0.384, 0.963],
    ],
  ],
}
function figure(w) {
  const [W, H, ...parts] = sections[w.id],
    rows = parts.flat(),
    l = Math.min(...rows.map((r) => r[1])),
    r = Math.max(...rows.map((r) => r[2])),
    a = Math.min(...rows.map((r) => r[0])),
    b = Math.max(...rows.map((r) => r[0]))
  const p = [],
    uv = [],
    idx = [],
    N = 40
  for (const piece of parts) {
    for (const [j, [y, x0, x1, z0, z1, power = 2]] of piece.entries()) {
      const at = p.length / 3
      for (let i = 0; i < N; i++) {
        const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / power),
          t = (2 * Math.PI * i) / N,
          x = (x0 + x1) / 2 + ((x1 - x0) / 2) * f(Math.sin(t)),
          z = (z0 + z1) / 2 + ((z1 - z0) / 2) * f(Math.cos(t))
        p.push(w.fw * ((x - l) / (r - l) - 0.5), w.fh * (0.5 - (y - a) / (b - a)), w.modelDepth * (z - 0.5))
        uv.push(x / W, 1 - y / H)
        const m = at + i,
          k = at + ((i + 1) % N)
        if (j) idx.push(m - N, m, k, k, k - N, m - N)
        if (i && i < N - 1) {
          if (!j) idx.push(at, m, m + 1)
          if (j === piece.length - 1) idx.push(at, m + 1, m)
        }
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const profiles = {
  // exact diameter scaling; the cup has a hollow interior and a rolled lip
  1764: [
    [0, 0],
    [0.322, 0],
    [0.34, 0.03],
    [0.494, 0.951],
    [0.5, 0.988],
    [0.497, 1],
    [0.455, 0.996],
    [0.301, 0.132],
    [0, 0.13],
  ],
  1768: [
    [0, 0],
    [0.446, 0],
    [0.47, 0.028],
    [0.477, 0.81],
    [0.493, 0.831],
    [0.49, 0.839],
    [0.463, 0.843],
    [0.48, 0.932],
    [0.5, 0.95],
    [0.5, 0.967],
    [0.465, 0.996],
    [0.4, 1],
    [0, 1],
  ],
  1772: [
    [0, 0],
    [0.41, 0],
    [0.47, 0.045],
    [0.495, 0.167],
    [0.488, 0.479],
    [0.46, 0.494],
    [0.499, 0.523],
    [0.493, 0.564],
    [0.327, 0.688],
    [0.189, 0.841],
    [0.072, 0.996],
    [0, 1],
  ],
}
const edges = {
  1761: [
    [331, 158],
    [
      [9, 134],
      [13, 94],
      [13, 34],
      [23, 18],
      [64, 15],
      [85, 18],
      [112, 14],
      [303, 15],
      [314, 22],
      [313, 83],
      [316, 133],
      [298, 140],
      [69, 145],
      [36, 140],
    ],
  ],
  1767: [
    [170, 320],
    [
      [61, 16],
      [98, 16],
      [96, 303],
      [61, 302],
      [60, 238],
    ],
  ],
  1769: [
    [159, 320],
    [
      [55, 32],
      [64, 32],
      [74, 35],
      [84, 39],
      [98, 48],
      [103, 56],
      [102, 124],
      [103, 196],
      [107, 264],
      [103, 290],
      [47, 294],
      [52, 241],
      [50, 191],
      [51, 106],
    ],
  ],
  1770: [
    [302, 320],
    [
      [7, 299],
      [9, 246],
      [29, 214],
      [37, 186],
      [58, 159],
      [97, 148],
      [149, 96],
      [242, 16],
      [283, 31],
      [294, 64],
      [279, 137],
      [258, 290],
      [249, 302],
      [199, 304],
      [141, 295],
      [127, 302],
      [52, 302],
    ],
  ],
}
function slab(w) {
  const [[W, H], e] = edges[w.id]
  const s = new T.Shape(e.map(([x, y]) => new T.Vector2(x, -y)))
  const geo = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false })
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / W, 1 + position.getY(i) / H)
  geo.center()
  const size = geo.boundingBox.getSize(new T.Vector3())
  geo.scale(w.fw / size.x, w.fh / size.y, w.modelDepth)
  return geo
}
// The two ends of these strongly curved objects have only a small
// common tangent with the lens. Keep the photographed motif on the front.
const surfaces = {
  1764: [0.52, 0.1, 0.265, 0.574],
  1768: [0.508, 0.035, 0.297, 0.754],
  1772: [0.5, 0.088, 0.329, 0.692],
}
const reverse = {
  1762: [8, 0.474, 0.128, 0.512, 0.51],
  1763: [3, 0.487, 0.17, 0.302, 0.597],
  1771: [1, 0.468, 0.158, 0.358, 0.685],
}
export function writingObject(scene, w, tex) {
  const round = profiles[w.id],
    cut = edges[w.id]
  const g = round
    ? new T.LatheGeometry(
        round.map(([r, y]) => new T.Vector2(r * w.diameter, (y - 0.5) * w.height)),
        64,
      )
    : cut
      ? slab(w)
      : figure(w)
  const image = tex('/art/' + w.id + 's.jpg', w.height > 0.3 ? 960 : 512)
  const back = reverse[w.id]
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [round ? 'VESSEL' : cut ? 'RELIEF' : 'STATUE']: 1, ...(back ? { REVERSE_PLATE: 1 } : {}) },
    uniforms: {
      grit: { value: tex('/textures/plaster.jpg') },
      face: { value: image },
      reverseImage: { value: back ? tex('/views/' + w.ark + '-' + back[0] + '.jpg', 512) : image },
      bounds: { value: new T.Vector3(w.fw, w.fh, w.modelDepth) },
      crop: { value: new T.Vector4(...(surfaces[w.id] || [0, 0, 0, 0])) },
      reverseBounds: { value: new T.Vector4(...(back?.slice(1) || [0, 0, 0, 0])) },
      stone: {
        value: new T.Color(
          { 1761: 0xc0afa1, 1767: 0x5b5548, 1769: 0x423e39, 1770: 0xc7b290 }[w.id] || 0xa68d70,
        ),
      },
      serial: { value: w.id },
    },
    vertexShader: `varying vec2 coord; varying vec3 st,n,look; uniform vec3 bounds;
   void main(){coord=uv;st=position/bounds; n=normal;
    look=vec3((modelViewMatrix*vec4(position,1.)).xyz*mat3(modelViewMatrix));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 coord; varying vec3 st,n,look;
  uniform sampler2D grit;uniform sampler2D face,reverseImage;uniform vec4 crop,reverseBounds;
  uniform vec3 stone; uniform float serial;
  void main(){
   vec3 N=normalize(n);
   float y=st.y+.5;
   vec2 at=coord;
   #ifdef VESSEL
    float f=atan(st.x,st.z);
    float u=sin(f);
    if(serial==1768.||serial==1772.)u=fract(f*0.31831+.5)*2.-1.;
    float radius=serial==1764.?mix(.66,1.,y):serial==1772.?min(1.,.08+1.97*(1.-y)):1.;
    at=vec2(crop.x+crop.z*u*radius,crop.y+y*crop.w);
    if(serial==1768.&&N.y>.91)at=vec2(.508,.843)+st.xz*vec2(.508,.081);
   #endif
   vec3 c=texture2D(face,at).rgb;
   #ifdef RELIEF
    float l=dot(c,vec3(.28,.56,.16));
    vec3 grain=texture2D(grit,(st.xy+vec2(st.z*.8,st.z*.5))*1.79).rgb;
    c=mix(stone*(.703+.62*grain.r),c,smoothstep(.61,.946,N.z));
    if(serial==1761.)c*=vec3(1.16,1.026,.845);
   #endif
   #ifdef STATUE
    #ifdef REVERSE_PLATE
      vec2 r=reverseBounds.xy+vec2(-st.x,y)*reverseBounds.zw;
      c=mix(c,texture2D(reverseImage,r).rgb,smoothstep(.09,.625,-N.z));
    #else
      if(serial==1760.) {
        vec3 lime=vec3(.479,.351,.241)*(.75+.28*y)*(.78+.437*texture2D(grit,st.xy).g);
        c=mix(lime,c,smoothstep(.025,.131,c.r));
        if(y<.116)c=mix(c,lime,.73*smoothstep(.25,.89,N.y));
      }
      if(serial==1773.&&c.r>.211)c=vec3(.042,.058,.044);
      if(serial==1760.||serial==1773.)c=mix(c,vec3(.535,.368,.226)*(.62+.38*y)*(serial==1773.?.079:1.),smoothstep(.05,.61,-N.z));
    #endif
   #endif
   vec3 V=normalize(-look);
   float sheen=pow(max(0.,dot(N,normalize(V+vec3(-.173,.934,.311)))),28.);
   float shade=.93+.147*N.y+.074*N.z-.068*N.x;
   c*=shade*(.634+.366*smoothstep(0.,.128,y));
   c+=vec3(.111,.094,.071)*sheen;
   gl_FragColor=vec4(c*vec3(1.057,1.,.947),1.);
   #include <colorspace_fragment>
  }`,
  })
  const mesh = add(scene, g, m, w.x, w.y, w.z, w.angle)
  if (w.id === 1767) {
    mesh.rotation.order = 'YXZ'
    mesh.rotation.x = -0.155
  }
  mesh.userData.art = w.id
  return mesh
}
