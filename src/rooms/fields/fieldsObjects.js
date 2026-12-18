import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add, mat } from '../../core/scene.js'
import { entry, rear } from './fields.js'

// The inscription runs around the sides and across the back. Use the
// perpendicular catalogue photographs instead of mirroring the front.
function couple(w, tex) {
  const parts = []
  function part(geo, x, y, z, angle = 0) {
    geo.rotateZ(angle)
    geo.translate(x, y, z)
    parts.push(geo.index ? geo.toNonIndexed() : geo)
  }
  const slab = (x, y, z, a, b, c) => part(new T.BoxGeometry(a, b, c), x, y, z)
  function round(x, y, z, a, b, c, r = 0) {
    part(new T.SphereGeometry(1, 26, 19).scale(a, b, c), x, y, z, r)
  }
  function limb(x1, y1, z1, x2, y2, z2, a, b) {
    const dir = new T.Vector3(x2 - x1, y2 - y1, z2 - z1)
    const g = new T.CylinderGeometry(b, a, dir.length(), 20)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()))
    part(g, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2)
  }
  // Stepped seat, curved top of the back, plinth and the incised panel
  // between the legs. All coordinates measured from the underside.
  slab(0, 0.049, 0, 0.46, 0.098, 0.425)
  slab(0, 0.22, -0.071, 0.44, 0.276, 0.283)
  slab(0, 0.498, -0.181, 0.421, 0.41, 0.063)
  slab(0, 0.728, -0.181, 0.311, 0.066, 0.063)
  for (const side of [-1, 1]) {
    part(new T.CylinderGeometry(0.055, 0.055, 0.063, 32).rotateX(Math.PI / 2), 0.1555 * side, 0.706, -0.181)
    const a = side * 0.119
    round(a, 0.359, -0.036, 0.081, 0.049, 0.158)
    slab(a, 0.226, 0.084, 0.115, 0.258, 0.062)
    for (const k of [-1, 1]) {
      const b = a + k * 0.029
      round(b, 0.121, 0.137, 0.031, 0.024, 0.061)
      limb(b, 0.118, 0.118, b, 0.311, 0.112, 0.021, 0.029)
      round(b, 0.367, 0.093, 0.043, 0.037, 0.043)
    }
    round(a, 0.445, -0.085, 0.067, 0.112, 0.07)
    round(a, 0.552, -0.091, side === 1 ? 0.076 : 0.092, 0.09, 0.076)
    limb(a, 0.586, -0.105, a, 0.684, -0.105, 0.037, 0.04)
    round(a, 0.701, -0.117, 0.078, 0.076, 0.069)
    round(a, 0.689, -0.067, 0.055, 0.065, 0.052)
    round(a, 0.686, -0.013, 0.011, 0.016, 0.009)
    for (const k of [-1, 1])
      round(a + k * 0.054, 0.656, -0.083, 0.028, side === 1 ? 0.079 : 0.048, 0.059, 0.17 * k)
    limb(a + side * 0.059, 0.601, -0.099, a + side * 0.073, 0.459, -0.071, 0.031, 0.022)
    limb(a + side * 0.073, 0.459, -0.071, a + side * 0.052, 0.393, 0.061, 0.022, 0.018)
    round(a + side * 0.051, 0.388, 0.072, 0.023, 0.016, 0.041)
    limb(a - side * 0.056, 0.597, -0.09, side * 0.022, 0.527, -0.101, 0.026, 0.02)
  }
  limb(-0.025, 0.53, -0.1, 0.048, 0.55, -0.143, 0.023, 0.019)
  const g = mergeGeometries(parts)
  g.translate(0, -w.height / 2, 0)
  const m = new T.ShaderMaterial({
    uniforms: {
      front: { value: tex('/art/' + w.id + 's.jpg', 1024) },
      back: { value: tex('/views/' + w.ark + '-3.jpg', 1024) },
      leftSide: { value: tex('/views/' + w.ark + '-2.jpg', 768) },
      rightSide: { value: tex('/views/' + w.ark + '-4.jpg', 768) },
    },
    vertexShader: `varying vec3 st,n;
   void main(){st=position/vec3(.46,.777,.425)+.5;n=normal;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D front,back,leftSide,rightSide;
   varying vec3 st,n;
   void main(){
    vec3 N=normalize(n);
    float h=smoothstep(.08,.77,st.y);
    vec2 q=vec2(.482+(st.x-.5)*mix(.625,.563,h),.069+.809*st.y);
    vec3 face=texture2D(front,q).rgb;
    vec3 reverse=texture2D(back,vec2(.501+(.5-st.x)*.594,.1+.764*st.y)).rgb;
    vec3 a=texture2D(leftSide,vec2(.206+(1.-st.z)*.595,.094+.79*st.y)).rgb;
    vec3 b=texture2D(rightSide,vec2(.221+st.z*.566,.1+.788*st.y)).rgb;
    vec3 side=mix(a,b,step(0.,-N.x));
    vec3 c=mix(face,reverse,step(.987,1.-st.z)*step(.1,-N.z));
    c=mix(c,side,smoothstep(.62,.92,abs(N.x))*smoothstep(.386,.489,abs(st.x-.5)));
    vec3 sand=vec3(.46,.306,.161)*(.83+.17*st.y);
    c=mix(sand,c,smoothstep(.043,.175,c.r));
    float light=.851+.073*N.y+.013*N.x;
    c*=light*(.72+.28*smoothstep(.002,.066,st.y));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
  })
  return [g, m]
}
// A separate contour is used for each document, especially the broken
// edge at upper right on E 3228 B. Dimensions exclude the mount.
const contours = [
  [
    0, 0.02, 0.54, 0, 0.8, 0.01, 0.803, 0.04, 0.966, 0.03, 0.995, 0.12, 0.988, 0.604, 0.954, 0.65, 0.844,
    0.626, 0.85, 0.978, 0.41, 1, 0.17, 0.97, 0.035, 0.984, 0.046, 0.73, 0.019, 0.56,
  ],
  [
    0.06, 0.017, 0.19, 0, 0.48, 0.022, 0.7, 0.006, 0.899, 0.041, 0.953, 0.079, 0.96, 0.225, 0.94, 0.29, 0.994,
    0.412, 1, 0.951, 0.944, 0.978, 0.82, 0.943, 0.55, 0.984, 0.12, 0.977, 0.043, 0.954, 0.018, 0.807, 0.05,
    0.348, 0.022, 0.271, 0.046, 0.246,
  ],
  [
    0.031, 0.018, 0.11, 0, 0.14, 0.028, 0.59, 0.017, 0.6, 0.039, 0.968, 0.019, 1, 0.095, 0.976, 0.97, 0.749,
    0.96, 0.674, 0.993, 0.174, 0.975, 0.086, 0.939, 0.022, 0.995, 0.049, 0.852, 0.031, 0.743, 0.049, 0.542,
    0.006, 0.32,
  ],
  [
    0.01, 0.034, 0.159, 0.017, 0.368, 0.053, 0.407, 0.023, 0.732, 0.047, 0.765, 0.069, 0.766, 0.445, 0.908,
    0.442, 0.918, 0.122, 0.97, 0.136, 0.996, 0.213, 0.987, 0.473, 0.967, 0.526, 0.992, 0.614, 0.956, 0.926,
    0.85, 0.923, 0.781, 0.969, 0.437, 0.955, 0.146, 0.999, 0.023, 0.967,
  ],
]
function documents(w, tex) {
  if (w.number === 4) {
    const pages = [2.239, 2.211].map((len, i) => new T.PlaneGeometry(len, 0.17).translate(0, -0.474 * i, 0))
    const materials = ['426867', '426870'].map((a) =>
      mat({ map: tex('/objects/cl010' + a + '.jpg', 2048), color: 0xfff5e5 }),
    )
    return [mergeGeometries(pages, true), materials]
  }
  const edge = contours[w.bay - 1],
    points = []
  for (let i = 0; i < edge.length; i += 2) points.push(new T.Vector2(edge[i], 1 - edge[i + 1]))
  const geo = new T.ShapeGeometry(new T.Shape(points))
  geo.translate(-0.5, -0.5, 0)
  geo.scale(w.width, w.height, 1)
  return [geo, mat({ map: tex('/art/' + w.id + 's.jpg', 768), color: 0xfff7e5 })]
}
// The threshold must remain physically and optically open. The tangible
// jambs, reveals and the three inner walls share one collection number.
function chamber(w) {
  const parts = []
  const wall = (x, y, z, a, b, d) => parts.push(new T.BoxGeometry(a, b, d).translate(x, y - w.y, z))
  const back = rear - entry
  for (const k of [-1, 1]) {
    wall(k * 1.4575, 2.16, -0.484, 1.915, 4.32, 0.968)
    wall(k * 2.199, 2.16, back / 2, 0.432, 4.32, -back)
  }
  wall(0, 3.555, -0.484, 1, 1.53, 0.968)
  wall(0, 2.16, back - 0.315, 4.83, 4.32, 0.63)
  return [mergeGeometries(parts), mat({ visible: false, transparent: true })]
}
export function fieldObject(scene, w, tex) {
  const [g, m] = w.number === 2 ? couple(w, tex) : w.number === 0 ? chamber(w) : documents(w, tex)
  const mesh = add(scene, g, m, w.x, w.y, w.z, w.angle)
  mesh.userData.art = w.id
  return mesh
}
