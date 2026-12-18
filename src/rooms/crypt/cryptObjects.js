import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { reliefBlock } from '../../shared/reliefBlock.js'
import { add } from '../../core/scene.js'

// N 23. Local +Z points towards the paws. The right paw and broken
// left paw terminate at different stations. See Louvre views 3, 5–8.
// Each station contains axis, centre, height/depth, and two half spans.
function lion() {
  const pieces = []
  function append(g, region) {
    g.deleteAttribute('normal')
    g.deleteAttribute('uv')
    g.setAttribute(
      'region',
      new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(region), 1),
    )
    pieces.push(g)
  }
  function loft(region, alongY, rows, exp = 1, warp) {
    const points = [],
      cells = [],
      n = 56
    const signed = (x) => Math.sign(x) * Math.pow(Math.abs(x), exp)
    for (let j = 0; j < rows.length; j++) {
      const [axis, x, y, a, b] = rows[j]
      for (let i = 0; i < n; i++) {
        const t = (i * Math.PI * 2) / n
        const h = x + a * signed(Math.cos(t)),
          d = y + b * signed(Math.sin(t))
        const point = alongY ? [h, axis, d] : [h, d, axis]
        if (warp) warp(point, j, i)
        points.push(...point)
        if (!j) continue
        const u = j * n + i,
          v = j * n + ((i + 1) % n)
        if (alongY) cells.push(u - n, u, v, v, v - n, u - n)
        else cells.push(u - n, v - n, v, v, u, u - n)
      }
    }
    for (let i = 2; i < n; i++) {
      const off = (rows.length - 1) * n
      if (alongY) cells.push(0, i - 1, i, off, off + i, off + i - 1)
      else cells.push(0, i, i - 1, off, off + i - 1, off + i)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(cells)
    append(g, region)
  }
  // The inscription along the base ends where the granite has been lost.
  loft(
    0,
    false,
    [
      [-2.4, 0.32, 0.144, 0.312, 0.091],
      [-2.17, 0.019, 0.132, 0.712, 0.129],
      [-1.49, 0, 0.128, 0.741, 0.128],
      [-0.75, -0.02, 0.105, 0.747, 0.101],
      [-0.19, -0.014, 0.115, 0.756, 0.11],
      [0.4, -0.002, 0.112, 0.768, 0.112],
      [1.23, 0, 0.121, 0.766, 0.12],
      [1.72, -0.015, 0.144, 0.735, 0.124],
      [1.98, -0.067, 0.161, 0.637, 0.136],
      [2.23, -0.263, 0.155, 0.409, 0.144],
      [2.4, -0.385, 0.14, 0.262, 0.112],
    ],
    0.37,
  )
  loft(
    1,
    false,
    [
      [-2.22, 0, 0.554, 0.18, 0.235],
      [-2.07, 0, 0.574, 0.384, 0.348],
      [-1.78, 0, 0.589, 0.463, 0.417],
      [-1.38, 0, 0.634, 0.407, 0.406],
      [-0.85, 0, 0.673, 0.39, 0.392],
      [-0.44, 0, 0.675, 0.41, 0.409],
      [-0.12, 0, 0.658, 0.46, 0.44],
      [0.46, 0, 0.672, 0.525, 0.538],
      [0.88, 0, 0.739, 0.522, 0.597],
      [1.09, 0, 0.714, 0.506, 0.598],
      [1.21, 0, 0.655, 0.47, 0.545],
      [1.32, 0, 0.544, 0.406, 0.397],
      [1.399, 0, 0.368, 0.298, 0.232],
    ],
    0.74,
  )
  for (const k of [-1, 1]) {
    // Muscular shoulders, forelegs, and the surviving toes.
    loft(
      2,
      false,
      [
        [-0.09, k * 0.376, 0.686, 0.067, 0.28],
        [0.29, k * 0.375, 0.719, 0.181, 0.438],
        [0.69, k * 0.381, 0.722, 0.192, 0.605],
        [0.93, k * 0.381, 0.711, 0.189, 0.587],
        [1.09, k * 0.393, 0.643, 0.18, 0.533],
        [1.28, k * 0.393, 0.435, 0.179, 0.268],
        [1.5, k * 0.385, 0.383, 0.176, 0.179],
        [1.84, k * 0.377, 0.357, 0.182, 0.161],
        [k < 0 ? 2.13 : 1.96, k * 0.367, 0.35, 0.183, 0.156],
        [k < 0 ? 2.25 : 2.015, k * 0.361, 0.347, 0.168, 0.128],
      ],
      0.78,
    )
    if (k < 0)
      for (let j = 0; j < 4; j++) {
        const x = -0.518 + j * 0.091,
          z = 2.302 + 0.028 * Math.sin(j)
        loft(
          2,
          false,
          [
            [1.983, x, 0.337, 0.061, 0.154],
            [2.175, x, 0.362, 0.058, 0.166],
            [z - 0.042, x, 0.359, 0.052, 0.162],
            [z, x, 0.339, 0.046, 0.126],
            [z + 0.017, x, 0.34, 0.029, 0.087],
          ],
          0.76,
        )
      }
    loft(
      3,
      false,
      [
        [-2.248, k * 0.342, 0.38, 0.035, 0.139],
        [-2.151, k * 0.353, 0.487, 0.149, 0.26],
        [-1.88, k * 0.365, 0.553, 0.228, 0.395],
        [-1.64, k * 0.372, 0.569, 0.256, 0.425],
        [-1.404, k * 0.354, 0.565, 0.247, 0.4],
        [-1.218, k * 0.37, 0.526, 0.154, 0.28],
        [-1.032, k * 0.379, 0.471, 0.073, 0.222],
      ],
      0.87,
    )
    loft(
      3,
      false,
      [
        [-1.709, k * 0.427, 0.33, 0.136, 0.153],
        [-1.105, k * 0.446, 0.346, 0.151, 0.146],
        [-0.944, k * 0.469, 0.361, 0.158, 0.152],
        [-0.802, k * 0.469, 0.345, 0.138, 0.119],
      ],
      0.68,
    )
  }
  const tail = new T.CatmullRomCurve3(
    [
      [-0.323, 0.821, -2.109],
      [-0.37, 0.55, -2.19],
      [-0.11, 0.388, -2.23],
      [0.321, 0.398, -2.135],
      [0.583, 0.517, -1.857],
      [0.59, 0.771, -1.611],
      [0.47, 0.925, -1.431],
      [0.349, 0.967, -1.37],
    ].map((p) => new T.Vector3(...p)),
  )
  append(new T.TubeGeometry(tail, 60, 0.078, 12, false), 3)
  // Neck, nemes lappets and headdress. Maintain the gap beneath the beard.
  loft(
    4,
    true,
    [
      [0.902, 0, 0.934, 0.327, 0.276],
      [1.107, 0, 0.829, 0.428, 0.407],
      [1.324, 0, 0.77, 0.416, 0.455],
      [1.579, 0, 0.754, 0.376, 0.421],
      [1.747, 0, 0.825, 0.317, 0.356],
      [1.801, 0, 0.885, 0.232, 0.294],
      [1.83, 0, 0.912, 0.032, 0.081],
    ],
    0.88,
  )
  for (const k of [-1, 1]) {
    loft(
      5,
      true,
      [
        [0.865, k * 0.21, 1.244, 0.064, 0.034],
        [0.902, k * 0.224, 1.226, 0.091, 0.063],
        [1.083, k * 0.268, 1.142, 0.125, 0.105],
        [1.224, k * 0.319, 1.038, 0.173, 0.142],
        [1.311, k * 0.322, 1.011, 0.198, 0.181],
        [1.446, k * 0.29, 0.996, 0.183, 0.203],
        [1.636, k * 0.243, 0.995, 0.155, 0.209],
        [1.778, k * 0.189, 1.003, 0.111, 0.177],
        [1.801, k * 0.154, 1.026, 0.092, 0.088],
      ],
      0.62,
    )
  }
  loft(
    6,
    true,
    [
      [1.279, 0, 1.165, 0.109, 0.123],
      [1.308, 0, 1.173, 0.154, 0.145],
      [1.347, 0, 1.171, 0.176, 0.155],
      [1.42, 0, 1.154, 0.19, 0.166],
      [1.513, 0, 1.132, 0.206, 0.182],
      [1.572, 0, 1.128, 0.213, 0.161],
      [1.626, 0, 1.095, 0.226, 0.218],
      [1.689, 0, 1.04, 0.259, 0.26],
      [1.738, 0, 1.024, 0.261, 0.257],
      [1.79, 0, 0.986, 0.212, 0.223],
      [1.822, 0, 0.957, 0.141, 0.144],
      [1.83, 0, 0.938, 0.036, 0.048],
    ],
    0.76,
    (p, j) => {
      if (p[2] > 1.239) {
        p[2] +=
          [0, 0, 0.006, 0.008, 0.076, 0.031, 0.009, 0, 0, 0, 0, 0][j] * Math.exp(-Math.pow(p[0] * 23, 2))
        if (j === 5) p[2] -= 0.012 * Math.exp(-Math.pow((Math.abs(p[0]) - 0.087) * 34, 2))
      }
    },
  )
  loft(
    7,
    true,
    [
      [0.987, -0.014, 1.384, 0.054, 0.063],
      [1.019, -0.002, 1.376, 0.099, 0.085],
      [1.137, 0, 1.331, 0.093, 0.092],
      [1.287, 0, 1.264, 0.084, 0.077],
      [1.364, 0, 1.247, 0.099, 0.055],
    ],
    0.62,
  )
  const geometry = mergeGeometries(pieces)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  const size = geometry.boundingBox.getSize(new T.Vector3())
  geometry.scale(1.54 / size.x, 1.83 / size.y, 4.8 / size.z)
  return geometry
}

function granite(tex) {
  const view = (i) => ({ value: tex('/views/cl010010062-' + i + '.jpg', 1500) })
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { front: view(3), leftPhoto: view(5), rightPhoto: view(6), rear: view(8), grain: view(9) },
    vertexShader: `attribute float region; varying vec3 p,N,V;varying float part;
  void main(){
   part=region;p=position;N=normal;V=(cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
    fragmentShader: `uniform sampler2D front,leftPhoto,rightPhoto,rear,grain;
  varying vec3 p,N,V; varying float part;
  float sq(float x){return x*x;}
  void main(){
    vec3 n=normalize(N),v=normalize(V);
    vec3 L=normalize(vec3(.36,.814,.55));
    vec3 grit=texture2D(grain,vec2(.777,.328)+.118*sin((p.xy+p.z)*8.)).rgb;
    float m=.62+1.29*clamp(grit.g,.02,.49);
    vec3 stone=vec3(.479,.336,.227)*m;
    float head=step(3.5,part);
    vec2 f=vec2(152.+p.x*148.,45.+(1.83-p.y)*162.);
    if(part>5.5){
      f=vec2(151.+p.x*155.,45.+(1.83-p.y)*158.);
      if(part>6.5)f=vec2(151.+p.x*139.,129.+(1.341-p.y)*130.);
    }else if(part<.5 || (part>1.5&&part<2.5)){
      f=vec2(147.+p.x*174.,350.-p.y*170.);
    }
    vec3 c=texture2D(front,vec2(f.x/301.,1.-f.y/394.)).rgb;
    vec2 side=vec2(clamp((235.-p.z*90.)/480.,.072,.933),1.-(270.-p.y*140.+p.z*10.)/313.);
    vec3 flank= p.x<0. ? texture2D(leftPhoto,side).rgb:texture2D(rightPhoto,vec2(1.-side.x,side.y)).rgb;
    vec3 back=texture2D(rear,vec2(.47-p.x*.514,.139+p.y*.447)).rgb;
    float frontView=smoothstep(.02,.56,n.z+.12*head);
    float occlusion=.28+.72*smoothstep(.21,.56,p.y+.17*abs(n.y));
    vec3 base=mix(stone,flank,.62*smoothstep(.18,.87,abs(n.x)));
    base=mix(base,back,.62*smoothstep(.27,.87,-n.z));
    if(head>.5)base=mix(stone,flank,.23*smoothstep(.16,.64,abs(n.x)));
    float pigment=frontView*smoothstep(.63,1.12,p.z);
    if(part>4.5)pigment=max(pigment,.97*smoothstep(.034,.43,n.z));
    if(part>5.5)pigment=max(pigment,smoothstep(.93,1.181,p.z));
    base=mix(base,c*vec3(1.18,1.045,.938),pigment*.978);
    float lamp=.49+.653*max(dot(n,L),0.)+.213*max(0.,n.z)+.122*max(0.,-n.x);
    float shade=1.-.68*exp(-sq(p.x/.106)-sq((p.y-.945)/.152));
    float glint=pow(max(0.,dot(normalize(L+v),n)),26.)*.102;
    if(part<.5)base=mix(stone*.48,flank,.20);
    vec3 col=base*lamp*shade*(.62+.38*occlusion)+glint*occlusion;
    col*=.76+.32*smoothstep(.19,1.41,p.y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`,
  })
}

// Pixel boundaries traced on proportional 480 × 320 and 244 × 394 views.
// Cut the silhouettes before assigning the front UVs. The edge and reverse
// are unlettered stone, never a second copy of the inscription.
const limits = {
  1737: [
    [32, 165, 414],
    [35, 87, 419],
    [49, 58, 425],
    [102, 54, 424],
    [153, 55, 421],
    [207, 54, 420],
    [285, 54, 415],
    [290, 316, 409],
  ],
  1738: [
    [37, 82, 382],
    [42, 80, 398],
    [102, 81, 399],
    [161, 81, 398],
    [242, 82, 401],
    [279, 82, 399],
    [285, 85, 295],
  ],
  1739: [
    [32, 106, 129],
    [35, 94, 146],
    [43, 76, 166],
    [55, 58, 187],
    [77, 40, 208],
    [92, 32, 214],
    [124, 28, 217],
    [213, 32, 216],
    [268, 24, 221],
    [294, 23, 216],
    [305, 30, 213],
    [355, 33, 215],
    [367, 40, 211],
    [371, 70, 192],
  ],
}
function block(w, tex) {
  const stela = w.id === 1739
  const scale = stela ? 320 / 394 : 300 / 480
  const rows = limits[w.id].map(([y, l, r]) => [
    160 + (y - (stela ? 197 : 160)) * scale,
    ...[l, r].map((x) => 150 + (x - (stela ? 122 : 240)) * scale),
  ])
  const surface = (id, u, v) =>
    1 - 0.058 * (Math.pow(2 * u - 1, 8) + Math.pow(2 * v - 1, 8)) - 0.006 * Math.cos(38 * u + 26 * v)
  const g = reliefBlock(w, rows, null, surface)
  g.translate(0, 0, w.depth / 2)
  const materials = [false, true].map(
    (side) =>
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: {
          plate: { value: tex('/art/' + w.id + 's.jpg', 1500) },
          grain: { value: tex('/textures/plaster.jpg') },
        },
        defines: { ...(side ? { EDGE: 1 } : {}), ...(stela ? { STELE: 1 } : {}) },
        vertexShader: `varying vec2 st;varying vec3 n,p;
   void main(){st=uv;n=normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 st; varying vec3 n,p;
   uniform sampler2D plate,grain;
   void main(){
    vec3 hue=texture2D(plate,st).rgb;
    #ifdef EDGE
     hue=vec3(.525,.332,.201)*(.44+.76*texture2D(grain,(p.xy+p.z*.7)*6.).g)*(.64+max(0.,n.y)*.9);
    #else
     vec2 d=vec2(.0011,0.);
     float fleck=texture2D(plate,st+d).g-texture2D(plate,st-d).g;
     hue*=1.+.56*fleck;
    #endif
    #ifdef STELE
      hue*=vec3(1.38,1.059,.889)*(.89+.173*p.y-.34*p.x);
    #else
      hue*=vec3(1.06,.756,.538)*(.696+.66*smoothstep(-.7,.65,p.y)-.33*p.x*p.x);
    #endif
    gl_FragColor=vec4(hue,1.);
    #include <colorspace_fragment>
   }`,
      }),
  )
  return [g, materials]
}
export function cryptObject(s, w, tex) {
  const sphinx = w.id === 118
  const [geometry, material] = sphinx ? [lion(), granite(tex)] : block(w, tex)
  const mesh = add(s, geometry, material, w.x, sphinx ? w.base : w.y, w.z, w.angle)
  mesh.userData.art = w.id
  return mesh
}
