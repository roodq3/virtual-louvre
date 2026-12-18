import * as T from 'three'
import { add, group, box, plane, post, batch } from '../../core/scene.js'
import { unit } from '../../core/palace.js'
import { lagide, lagideOrigin, cases339 } from './lagide.js'
import { caption } from '../monuments/monumentScene.js'
import { showcase } from '../aigai/aigaiScene.js'
import { finish } from '../attic/atticFinish.js'

const pi = Math.PI
// Thin green edge in front of the glass shelf and paired bronze clips.
function shelf(c, m, x, y, w, d) {
  add(c, plane(w, d), m.glass, x, y, 0).rotation.x = pi / 2
  for (const k of [-1, 1]) {
    box(c, x, y - 0.005, k * d * 0.5, w, 0.009, 0.007, 0x61847b)
    box(c, x, y, k * d * 0.5, w, 0.002, 0.008, 0xd8e8ce)
    for (const j of [-1, 1])
      box(c, x + k * (w / 2 - 0.014), y - 0.017, d * j * 0.353, 0.028, 0.02, 0.046, 0x947953)
  }
}
function stand(g) {
  // Turned low painted plinth, with a narrow recessed toe.
  const section = [
    [0, 0.023],
    [0.313, 0.023],
    [0.313, 0.042],
    [0.338, 0.042],
    [0.342, 0.046],
    [0.342, 0.281],
    [0.338, 0.287],
    [0, 0.287],
  ]
  const geo = new T.LatheGeometry(
    section.map(([r, y]) => new T.Vector2(r, y)),
    112,
  )
  const paint = new T.ShaderMaterial({
    vertexShader: `varying vec3 N,V;void main(){N=normal;V=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 N,V;void main(){
 vec3 n=normalize(N);
 float a=.41+.51*max(0.,dot(n,normalize(vec3(.6,.445,-.47))))+.47*max(0.,n.y);
 float shine=pow(max(0.,dot(normalize(V),reflect(normalize(vec3(-.33,-.42,.773)),n))),16.);
 gl_FragColor=vec4(vec3(.049,.038,.031)*a+vec3(.029,.034,.042)*shine,1.);
 #include <colorspace_fragment>
 }`,
  })
  add(g, geo, paint)
}
export function lagideRoom(scene, cuts, m, tex) {
  const [x, z] = lagideOrigin,
    g = group(scene, x, 0, z)
  stand(g)
  for (let i = 0; i < 10; i++) {
    const dx = 0.0684 * (i - 4.5)
    cuts.push([x + dx, z, 0.0342, Math.sqrt(0.342 ** 2 - dx ** 2)])
  }
  // The south pair backs onto the pier between two passages. The narrow
  // one at the arch stops short of the stone reveal.
  for (const [a, b, h, d] of [
    [-0.13, 4.55, 1.098, 0.349],
    [-2.93, 3.665, 0.35, 1.283],
  ]) {
    cuts.push([x + a, z + b, h, d])
    box(g, a, 0.134, b, h * 2 - 0.035, 0.216, d * 2 - 0.032, 0x3d3c3c)
    box(g, a, 0.251, b, h * 2, 0.019, d * 2, 0x565454)
    box(g, a, 0.043, b, h * 2 - 0.051, 0.04, d * 2 - 0.045, 0x262423)
  }
  const glass = finish(tex, 'glass')
  glass.defines.LAGIDE = 1
  glass.uniforms.axis = { value: (806.1 - 718.1) * unit }
  const materials = { ...m, glass }
  for (const [i, [s, t, w, d, y]] of cases339.entries()) {
    const angle = i < 2 ? pi : pi / 2
    const c = showcase(g, materials, s, t, w, d, 0, 0.592, 2.531, angle)
    if (i === 1) {
      shelf(c, materials, -0.233, y, 0.675, d - 0.11)
      shelf(c, materials, 0.312, 1.361, 0.535, d - 0.11)
    } else shelf(c, materials, 0, y, w - 0.083, d - 0.11)
    if (i === 2) shelf(c, materials, 0, 0.933, w - 0.083, d - 0.11)
    // Backlit diffusers are shielded by the fascia at normal eye height.
    add(c, plane(w - 0.144, d - 0.18), m.lamp, 0, 2.39, 0).rotation.x = pi / 2
    for (const j of [-1, 1]) {
      box(c, j * (w / 2 - 0.029), 1.49, d * 0.5, 0.019, 1.827, 0.014, 0x211f1d)
      box(c, j * (w / 2 - 0.037), 1.49, d * 0.5 + 0.002, 0.004, 1.825, 0.004, 0x666260)
    }
    if (i === 0) {
      box(c, 0, 1.417, 0.017, 0.327, 0.1, 0.282, 0x3e3732)
      post(c, 0, 1.484, 0.017, 0.024, 0.034, 0x252223)
    }
    if (i === 1) box(c, -0.304, 0.619, 0.022, 0.421, 0.055, 0.369, 0x342f2b)
    if (i === 2) {
      box(c, -0.314, 1.655, 0.04, 0.235, 0.021, 0.227, 0x373333)
      post(c, -0.314, 1.678, 0.032, 0.025, 0.028, 0x282426)
    }
    if (i < 3)
      caption(
        c,
        i === 1 ? 0.224 : 0,
        d * 0.5 - 0.111,
        0.633,
        0,
        [1724 + i],
        i === 1 ? 0.617 : Math.min(w - 0.13, 0.93),
        lagide,
      )
  }
  batch(scene, [glass])
}
