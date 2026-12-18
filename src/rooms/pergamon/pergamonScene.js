import * as T from 'three'
import { group, box, add, post, mat } from '../../core/scene.js'
import { pergamon, pergamonOrigin, railRadius } from './pergamon.js'
import { caption } from '../monuments/monumentScene.js'

const dark = 0x29272a,
  slate = 0x454344
// The strip of steel around the island is rectangular in section.
// Give each bevel its own highlight and share a single indexed surface.
function rail() {
  const path = [
    [0, -0.011],
    [0.011, -0.011],
    [0.014, -0.008],
    [0.014, 0.007],
    [0.011, 0.011],
    [-0.012, 0.011],
    [-0.014, 0.008],
    [-0.014, -0.008],
    [-0.011, -0.011],
    [0, -0.011],
  ]
  const geom = new T.LatheGeometry(
    path.map(([r, y]) => new T.Vector2(railRadius + r, y)),
    192,
  )
  const shininess = new T.ShaderMaterial({
    vertexShader: `varying vec3 n,v;
 void main(){
 n=normal;v=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `varying vec3 n,v;
 void main(){
 vec3 N=normalize(n),R=reflect(-normalize(v),N);
 float light=.2+.35*abs(N.x)+.4*max(0.,N.y);
 float window=pow(max(0.,-R.z),16.)*.53;
 float shine=pow(max(0.,R.y),23.);
 vec3 rgb=vec3(.24,.188,.144)*light+vec3(.47,.54,.63)*window+vec3(.63,.48,.31)*shine;
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`,
  })
  return [geom, shininess]
}
export function pergamonRoom(scene, cuts) {
  const [x, z] = pergamonOrigin,
    g = group(scene, x, 0, z)
  const r = railRadius,
    pi = Math.PI
  for (let i = 0; i < 16; i++) {
    const a = (r * (i + 0.5)) / 8 - r
    cuts.push([x + a, z, r / 16, Math.sqrt(r * r - a * a)])
  }
  cuts.push([x - 0.74, z + 4.414, 3.027, 0.493])
  add(g, ...rail(), 0, 0.514, 0)
  for (let i = 0; i < 6; i++) {
    const a = (pi * i) / 3 + 0.017
    post(g, r * Math.cos(a), 0.268, r * Math.sin(a), 0.011, 0.493, 0x9c9183)
  }
  // Low granite base and cruciform steel support, AD100459.
  box(g, 0, 0.033, 0, 0.829, 0.022, 0.829, dark)
  box(g, 0, 0.149, 0, 0.864, 0.214, 0.864, 0x595450)
  box(g, 0, 0.265, 0, 0.807, 0.018, 0.807, slate)
  for (let i = 0; i < 4; i++) {
    const arm = group(g, 0, 0, 0, (i * pi) / 2)
    box(arm, 0, 0.743, 0.147, 0.052, 0.94, 0.214, 0x252528)
    box(arm, 0, 0.744, 0.253, 0.055, 0.94, 0.009, 0x3f4143)
  }
  add(g, new T.CylinderGeometry(0.297, 0.286, 0.027, 80), mat({ color: 0x322e29 }), 0, 1.2265, 0)
  // Southern bench with a recessed foot, a raised mount for the standing
  // figure and two narrow supports behind the stelae from Smyrna.
  box(g, -0.74, 0.193, 4.473, 5.946, 0.341, 0.838, 0x43454a)
  box(g, -0.74, 0.399, 4.414, 6.054, 0.128, 0.986, 0x59534f)
  box(g, -0.74, 0.466, 4.414, 6.054, 0.006, 0.986, 0x6a6058)
  for (const w of pergamon.slice(1)) {
    const { s, t, base, depth, id } = w
    if (base > 0.47) {
      let y = 0.469
      const width = id === 1716 ? 0.332 : w.width * 0.78
      if (id === 1716) {
        box(g, s, 0.531, 4.424, 1.09, 0.124, 0.92, dark)
        box(g, s, 0.602, 4.424, 1.05, 0.018, 0.891, slate)
        y = 0.611
      }
      const h = base - y - (id < 1716 ? 0.043 : 0)
      box(g, s, y + h * 0.5, t + depth * 0.5, width, h, Math.max(0.103, depth * 0.79), 0x383738)
      box(g, s, y + h - 0.007, t + depth * 0.5, width + 0.024, 0.014, Math.max(depth, 0.134), dark)
      if (id < 1716) post(g, s, base - 0.02, t + depth * 0.5, 0.029, 0.055, dark)
    }
  }
  for (const [a, ids, width] of [
    [1.278, [1714, 1715], 0.79],
    [0.298, [1716], 0.438],
    [-1.267, [1717], 0.477],
    [-2.176, [1720, 1718], 0.814],
    [-3.169, [1721, 1719, 1722], 1.066],
  ]) {
    const raised = ids[0] === 1716
    const h = raised ? 0.637 : 0.525
    const t = raised ? 4.075 : 3.997
    for (const sign of [-1, 1])
      box(g, a + sign * width * 0.406, h, t, 0.012, raised ? 0.054 : 0.118, 0.013, dark)
    caption(g, a, t, raised ? 0.665 : 0.584, pi, ids, width, pergamon)
  }
}
