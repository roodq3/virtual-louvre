import * as T from 'three'
import { add } from '../../core/scene.js'

// Facial and drapery landmarks in 300 x 450 normalized coordinates.
// Each row gives the two sides of the photographed portion of a section.
// Unseen sides are modelled with the same patina, without repeating a face.
const portraits = {
  2377: [
    [118, 132, 21],
    [103, 144, 31],
    [97, 149, 44],
    [103, 146, 56],
    [106, 141, 67],
    [110, 139, 77],
    [116, 136, 85],
    [122, 131, 89],
  ],
  2379: [
    [133, 141, 28],
    [123, 150, 39],
    [121, 155, 50],
    [125, 161, 64],
    [129, 158, 77],
    [135, 155, 86],
    [140, 154, 94],
    [145, 151, 98],
  ],
  2391: [
    [136, 146, 50],
    [127, 153, 57],
    [121, 157, 69],
    [121, 157, 80],
    [128, 153, 88],
    [131, 151, 96],
    [134, 147, 102],
    [138, 144, 106],
  ],
  2392: [
    [146, 155, 49],
    [137, 165, 55],
    [132, 169, 62],
    [134, 166, 70],
    [135, 161, 79],
    [138, 157, 85],
    [140, 152, 90],
    [144, 149, 92],
  ],
  2417: [
    [111, 118, 66],
    [107, 124, 74],
    [104, 127, 82],
    [106, 126, 88],
    [109, 125, 93],
    [112, 125, 99],
    [116, 124, 104],
    [119, 122, 106],
  ],
}
const folds = {
  2377: [
    [69, 137, 192],
    [66, 147, 206],
    [76, 135, 217],
    [66, 148, 224],
    [61, 138, 236],
    [62, 111, 244],
  ],
  2379: [
    [125, 162, 116],
    [112, 175, 151],
    [109, 172, 187],
    [106, 186, 227],
    [108, 188, 268],
    [108, 189, 312],
    [106, 189, 368],
    [100, 184, 388],
  ],
  2392: [
    [127, 169, 109],
    [119, 183, 128],
    [114, 184, 162],
    [111, 179, 187],
    [104, 176, 217],
    [102, 158, 244],
    [99, 142, 269],
    [101, 139, 285],
  ],
  2391: [
    [140, 151, 121],
    [125, 180, 134],
    [123, 179, 153],
    [125, 176, 170],
    [126, 175, 197],
    [125, 171, 215],
    [125, 166, 231],
  ],
  2417: [
    [117, 135, 112],
    [107, 145, 128],
    [108, 145, 144],
    [111, 144, 163],
    [109, 141, 181],
    [105, 140, 197],
    [109, 139, 213],
  ],
}
function surface(g, finish, rows, registration, face = false, draped = false) {
  const count = 48,
    geo = new T.PlaneGeometry(1, 1, count, rows.length - 1)
  const { position, uv } = geo.attributes
  const weight = []
  for (let i = 0; i < rows.length; i++) {
    const [cx, h, z, rx, rz] = rows[i],
      [l, r, y] = registration[i]
    for (let j = 0; j <= count; j++) {
      const k = i * (count + 1) + j,
        a = (2 * Math.PI * j) / count
      const s = Math.sin(a),
        c = Math.cos(a)
      const waves = Math.sin(13 * a + 1.45 * i) + 0.39 * Math.cos(7 * a - 0.61 * i)
      const scale = face ? (i < 3 ? 0.041 : 0.002) : draped ? 0.072 : 0.009
      const bump = face && i >= 3 && i <= 5 ? 0.029 * Math.pow(Math.max(0, c), 80) : 0
      const x = cx + rx * s * (1 + scale * waves),
        depth = z + rz * c * (1 + scale * waves) + bump
      position.setXYZ(k, x, h, depth)
      uv.setXY(k, ((l + r) * 0.5 + (r - l) * 0.499 * s) / 300, 1 - y / 450)
      weight.push(T.MathUtils.smoothstep(c, 0.13, 0.76))
    }
  }
  geo.setAttribute('weight', new T.Float32BufferAttribute(weight, 1))
  geo.computeVertexNormals()
  add(g, geo, finish)
}
export function sculptureSkin(b, head, n, plate, lead, hip, z) {
  const pale = n === 2417,
    gold = n === 2379,
    mars = n === 2377,
    amazon = n === 2392
  const finish = new T.ShaderMaterial({
    uniforms: {
      plate: { value: plate.map },
      patina: { value: new T.Color(pale ? 0xe1d7c2 : gold ? 0x725333 : 0x322f2d) },
      exposure: { value: pale ? 1.01 : gold ? 1.07 : mars ? 0.396 : amazon ? 0.51 : 1.32 },
    },
    vertexShader: `attribute float weight;
 varying float k;varying vec3 N,V;varying vec2 U;
 void main(){vec4 w=modelMatrix*vec4(position,1.);
 N=mat3(modelMatrix)*normal;V=cameraPosition-w.xyz;k=weight;U=uv;
 gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D plate;uniform vec3 patina;uniform float exposure;
 varying float k;varying vec3 N,V;varying vec2 U;
 void main(){
 vec3 n=normalize(N),r=reflect(-normalize(V),n);
 float shine=.12*pow(max(0.,dot(r,normalize(vec3(-.1,.51,-1.)))),18.);
 vec3 glaze=patina*(.89+.39*n.y)+shine;
 vec3 pigment=texture2D(plate,U).rgb*exposure;
 gl_FragColor=vec4(mix(glaze,pigment+.12*glaze,k*.91),1.);
 #include <colorspace_fragment>
 }`,
  })
  surface(
    head,
    finish,
    [
      [0, 0.154, -0.021, 0.012, 0.022],
      [0, 0.128, -0.024, 0.085, 0.092],
      [0, 0.087, -0.018, 0.114, 0.128],
      [0, 0.026, -0.005, 0.111, 0.12],
      [0, -0.019, 0.005, 0.092, 0.113],
      [0, -0.066, 0.004, 0.083, 0.101],
      [0, -0.104, 0.023, 0.06, 0.074],
      [0, -0.116, 0.063, 0.034, 0.031],
    ],
    portraits[n],
    true,
  )
  if (!mars && !amazon && !gold) {
    surface(
      b,
      finish,
      [
        [0.0, 1.53, lead, 0.084, 0.079],
        [0, 1.45, lead, 0.212, 0.144],
        [0, 1.362, lead, 0.214, 0.176],
        [-0.008, 1.276, lead, 0.188, 0.138],
        [0, 1.136, z * 0.5, 0.152, 0.125],
        [0, 1.036, z * 0.8, 0.165, 0.136],
        [0, hip, z, 0.192, 0.147],
      ],
      folds[n],
    )
  } else if (mars) {
    surface(
      b,
      finish,
      [
        [0, 1.101, z * 0.5, 0.164, 0.161],
        [0, 1.05, z * 0.51, 0.177, 0.166],
        [0, 0.978, z, 0.217, 0.211],
        [0, 0.88, z + 0.042, 0.234, 0.244],
        [0, 0.796, z + 0.032, 0.234, 0.223],
        [0, 0.73, z + 0.045, 0.239, 0.208],
      ],
      folds[n],
      false,
      true,
    )
  } else {
    const low = amazon ? 0.676 : 0.103
    surface(
      b,
      finish,
      [
        [0, 1.487, lead, 0.19, 0.128],
        [0, 1.382, lead, 0.216, 0.177],
        [0, 1.267, lead, 0.182, 0.151],
        [0, 1.141, z * 0.39, 0.171, 0.155],
        [0, 1.04, z, 0.219, 0.179],
        [0, 0.93, z + 0.02, 0.234, 0.188],
        [0, (low + 0.918) * 0.5, z + 0.016, 0.24, 0.229],
        [0, low, z + 0.035, 0.246, 0.224],
      ],
      folds[n],
      false,
      true,
    )
  }
}
