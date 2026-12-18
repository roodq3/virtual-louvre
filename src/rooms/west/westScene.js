import * as T from 'three'
import { group, add, box, post, plane, mat } from '../../core/scene.js'
import { barrel, arch, marble, finish } from '../grande/grandeScene.js'
import { exhibits } from '../../catalog/gallery.js'
import { westAxis, westPoint, westLocal } from './west.js'

const pi = Math.PI
const cream = 0xf4e9d9,
  gold = 0xc49b47,
  bronze = 0x8a662e
const rotundas = [0, -42.09]
const runs = [
  [-65.35, -45.46],
  [-38.72, -3.37],
  [3.37, 38.72],
]
const darkStone = () =>
  finish(`void main(){
 vec2 q=vec2(p.x+p.z*.62,p.y);
 float a=patina(q*4.54), b=patina(q*17.+a);
 float vein=abs(sin(q.y*7.+q.x*4.4+a*10.+b*1.64));
 vec3 base=mix(vec3(.088,.083,.078),vec3(.361,.355,.314),a*b*1.9);
 base+=(1.-smoothstep(.036,.105+fwidth(vein),vein))*.36;
 gl_FragColor=vec4(base*(.89+.11*abs(dot(normalize(n),normalize(v)))),1.);}`)

// A pair of shafts is visible from each long wall. The lateral openings
// continue beyond the paired posts to the semicircular recesses in the plan.
function pair(g, x, k, stone, dark) {
  const p = group(g, x, 0, k * 3.94)
  add(p, new T.BoxGeometry(1.87, 1.025, 1.625), dark, 0, 0.61, 0)
  for (const [y, h, w, d, c] of [
    [0.05, 0.095, 1.97, 1.78, 0x2c231d],
    [0.127, 0.062, 1.93, 1.73, 0x46382a],
    [1.12, 0.05, 1.89, 1.69, 0x6f4031],
    [1.171, 0.068, 1.99, 1.78, 0x55392a],
    [1.222, 0.032, 1.955, 1.72, gold],
    [5.605, 0.142, 1.976, 1.74, cream],
    [5.704, 0.054, 2.01, 1.79, gold],
    [5.819, 0.161, 2.035, 1.86, cream],
    [5.994, 0.177, 1.965, 1.83, 0x9a7045],
    [6.108, 0.047, 2.08, 1.91, gold],
    [6.181, 0.094, 2.15, 2, cream],
  ])
    box(p, 0, y, 0, w, h, d, c)
  for (const a of [-0.472, 0.472]) {
    const b = -0.442 * k
    add(p, new T.CylinderGeometry(0.268, 0.326, 4.026, 40), stone, a, 3.398, b)
    for (const [y, r, h, c] of [
      [1.266, 0.38, 0.066, bronze],
      [1.322, 0.39, 0.055, gold],
      [1.38, 0.34, 0.064, bronze],
      [1.411, 0.355, 0.02, 0xeecb7a],
      [5.177, 0.283, 0.032, gold],
      [5.26, 0.293, 0.158, bronze],
      [5.4, 0.34, 0.139, gold],
      [5.504, 0.383, 0.065, bronze],
    ]) {
      post(p, a, y, b, r, h, c)
    }
    for (let i = 0; i < 14; i++) {
      const t = (i * pi) / 7
      const leaf = group(p, a + Math.sin(t) * 0.295, 5.348, b + Math.cos(t) * 0.295, t)
      box(leaf, 0, 0, 0.015, 0.083, 0.244, 0.068, i % 2 === 0 ? 0xd3a64c : 0xe5bc6b).rotation.x = 0.39
      box(leaf, 0, 0.137, 0.08, 0.096, 0.041, 0.073, 0xf3cd74)
    }
  }
  // The return face carries a pilaster and the shadow of the rear support.
  add(p, new T.BoxGeometry(1.49, 4.26, 0.26), stone, 0, 3.36, 0.642 * k)
}

function lightBay(p, position, light) {
  const t = group(p, position, 0, 0.026)
  add(t, new T.BoxGeometry(2.39, 4.64, 0.125), light, 0, 2.97, 0)
  const window = finish(`void main(){
 vec2 b=vec2(st.x*4.,st.y*7.);
 float m=max(joint(b.x,.015),joint(b.y,.019));
 vec3 day=mix(vec3(1.,.984,.935),vec3(.873,.906,.914),st.y);
 gl_FragColor=vec4(day*(1.-.09*m-.14*pow(2.*abs(st.x-.5),4.)),1.);}`)
  add(t, plane(1.63, 4.21), window, 0, 2.942, 0.072)
  for (const sign of [-1, 1]) {
    add(t, new T.BoxGeometry(0.28, 4.52, 0.273), light, 0.931 * sign, 2.961, 0.152)
    box(t, sign * 1.112, 2.96, 0.091, 0.058, 4.58, 0.19, cream)
  }
  for (const y of [0.826, 5.103]) box(t, 0, y, 0.119, 2.084, 0.137, 0.31, cream)
}
function wallSegment(parent, k, lo, hi, plaster, stone, light) {
  const mid = (lo + hi) / 2,
    length = hi - lo
  const p = group(parent, mid, 0, k * westAxis.half, k > 0 ? pi : 0)
  add(p, plane(length, 5.98), plaster, 0, 2.99, 0)
  add(p, new T.BoxGeometry(length, 0.681, 0.126), stone, 0, 0.34, 0.014)
  for (const [y, h, d, c] of [
    [0.064, 0.124, 0.162, 0x694730],
    [0.687, 0.042, 0.145, 0xe6cbaa],
    [5.312, 0.058, 0.112, bronze],
    [5.386, 0.093, 0.145, cream],
    [5.459, 0.038, 0.193, gold],
    [5.62, 0.263, 0.177, 0xefe5d8],
    [5.774, 0.073, 0.231, bronze],
    [5.834, 0.058, 0.318, gold],
    [5.911, 0.117, 0.416, cream],
  ])
    box(p, 0, y, 0, length, h, d, c)
  if (length > 30) lightBay(p, -k * (Math.sign(mid) * 21.04 - mid), light)
  for (const end of [-1, 1]) {
    const a = end * (length / 2 - 0.16)
    add(p, new T.BoxGeometry(0.28, 4.6, 0.114), light, a, 2.98, 0.029)
  }
  for (const w of exhibits) {
    if (w.west !== (k > 0 ? 'S' : 'N')) continue
    const [a] = westLocal(w)
    if (a < lo || a > hi) continue
    const top = w.y + w.fh / 2
    for (const side of [-1, 1]) {
      const x = -k * (a - mid) + side * w.fw * 0.31
      box(p, x, (top + 5.335) / 2, 0.022, 0.005, 5.335 - top, 0.008, 0x6e5d4a)
    }
  }
}

// The two opposing Mbzt photographs show the eastern dome from the fourth
// and fifth bays. Only map the visible central medallion, not a second copy
// at the western junction. The surrounding mouldings are rotational profiles.
function ceiling(g, documented, texture) {
  const plaster = finish(`void main(){
 vec2 q=p.xz;
 float d=length(q);
 float wave=cos(44.*atan(q.x,q.y)+sin(17.*d)*1.6);
 float rim=smoothstep(.44,.74,wave);
 vec3 ochre=mix(vec3(.367,.257,.16),vec3(.663,.477,.273),.14+.59*patina(q*5.)+.25*rim);
 gl_FragColor=vec4(ochre*(1.-.14*abs(p.z)/4.),1.);}`)
  const panel = new T.PlaneGeometry(6.78, 9.66, 48, 66),
    pt = panel.attributes.position
  for (let i = 0; i < pt.count; i++) {
    const a = pt.getX(i),
      b = pt.getY(i)
    pt.setXYZ(i, a, 9.52 - 0.037 * a * a - 0.151 * b * b, b)
  }
  panel.computeVertexNormals()
  add(g, panel, plaster)
  if (documented && texture) {
    for (const [k, key, cx, cy, rx, ry] of [
      [-1, 'arches12', 0.486, 0.222, 0.164, 0.075],
      [1, 'fifth12', 0.484, 0.253, 0.086, 0.028],
    ]) {
      // Concentric strips make the projected medallion follow the curved vault.
      const mesh = new T.PlaneGeometry(1, 1, 64, 16)
      const pp = mesh.attributes.position,
        uu = mesh.attributes.uv
      for (let i = 0; i < pp.count; i++) {
        const t = pp.getX(i) * pi,
          r = pp.getY(i) + 0.5
        const a = r * Math.cos(t),
          b = r * Math.sin(t)
        pp.setXYZ(i, k * a * 2.39, 9.446 - 0.981 * r * r, b * 2.39)
        uu.setXY(i, cx - k * rx * b, 1 - cy - ry * a)
      }
      mesh.computeVertexNormals()
      add(
        g,
        mesh,
        mat({
          map: texture('/rooms/' + key + '.jpg'),
          side: T.DoubleSide,
          color: new T.Color(1.65, 1.54, 1.38),
        }),
      )
    }
  }
  for (const [r, y, b, c] of [
    [2.39, 8.466, 0.033, bronze],
    [2.45, 8.433, 0.023, gold],
    [2.541, 8.373, 0.017, gold],
    [2.597, 8.351, 0.045, bronze],
  ]) {
    const ring = add(g, new T.TorusGeometry(r, b, 8, 96), mat({ color: c }), 0, y, 0)
    ring.rotation.x = pi / 2
  }
}
export function westRoom(scene, cuts, texture) {
  const g = group(scene, westAxis.x, 0, westAxis.z, westAxis.angle)
  const stone = marble(),
    light = marble(true),
    dark = darkStone()
  const plaster = finish(`void main(){
 float y=p.y+2.99;
 float ao=.89+.087*exp(-.8*(y-3.)*(y-3.))-.16*exp(-4.*abs(y-.71))-.25*exp(-3.*abs(5.32-y));
 float top=.06*cos(p.x*.61)+.096*exp(-.17*p.x*p.x);
 vec3 col=vec3(.848,.778,.739)*(ao+top+.042*patina(p.xy*2.75)+.02*noise(p.xy*132.));
 gl_FragColor=vec4(col,1.);}`)
  for (const [lo, hi] of runs) {
    const mid = (lo + hi) / 2
    barrel(group(g, mid, 0, 0), hi - lo + 0.1)
    for (const k of [-1, 1]) {
      wallSegment(g, k, lo, hi, plaster, stone, light)
      const start = lo + 0.57,
        end = hi - 0.57
      const run = end - start,
        n = Math.ceil(run / 3.89)
      for (let j = 0; j <= n; j++) {
        const x = start + (j * run) / n
        post(g, x, 0.36, k * 3.91, 0.014, 0.722, 0xbda57c)
        post(g, x, 0.014, k * 3.91, 0.107, 0.027, 0xbca88b)
        if (j < n) {
          box(g, x + run / (2 * n), 0.716, k * 3.91, run / n, 0.01, 0.013, 0x9c8160)
          cuts.push([...westPoint(x + run / (2 * n), k * 3.91), run / (2 * n), 0.096])
        }
      }
    }
  }
  for (const centre of rotundas) {
    const t = group(g, centre, 0, 0)
    ceiling(t, centre === 0, texture)
    for (const sign of [-1, 1]) {
      arch(t, sign * 3.33)
      for (const k of [-1, 1]) {
        pair(t, sign * 2.981, k, stone, dark)
        cuts.push([...westPoint(centre + sign * 2.981, 3.94 * k), 1.005, 0.914])
      }
    }
  }
}
