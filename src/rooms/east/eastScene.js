import * as T from 'three'
import { group, add, box, post, plane } from '../../core/scene.js'
import { arch, barrel, finish, marble, shaft, seat } from '../grande/grandeScene.js'
import { eastAxis, eastLocal, eastPoint } from './east.js'
import { exhibits } from '../../catalog/gallery.js'

const pi = Math.PI
const cream = 0xefe2cd,
  gold = 0xb78943
// In the 2019 Louvre view the pilasters around the shallow niches have
// paired gilded capitals. The ledges align with the red marble dado.
function recess(wall, x, stone, light) {
  const p = group(wall, x, 0, 0.025)
  add(p, new T.BoxGeometry(2.32, 4.628, 0.088), light, 0, 3.005, 0)
  for (const k of [-1, 1]) {
    const a = k * 1.01
    add(p, new T.BoxGeometry(0.398, 4.47, 0.186), stone, a, 2.985, 0.113)
    for (const [y, h, w, d, c] of [
      [0.78, 0.105, 0.545, 0.405, gold],
      [0.88, 0.101, 0.479, 0.353, cream],
      [0.99, 0.068, 0.438, 0.289, gold],
      [5.108, 0.075, 0.427, 0.315, gold],
      [5.277, 0.06, 0.568, 0.42, cream],
    ]) {
      box(p, a, y, 0.122, w, h, d, c)
    }
    for (let i = -2; i <= 2; i++)
      box(p, a + i * 0.098, 5.185, 0.248, 0.073, 0.15, 0.074, gold).rotation.z = -i * 0.16
  }
  const cavity = new T.Shape()
  cavity.moveTo(-0.607, 1.076)
  cavity.lineTo(-0.607, 3.159)
  cavity.absarc(0, 3.159, 0.607, pi, 0, true)
  cavity.lineTo(0.607, 1.076)
  cavity.closePath()
  add(
    p,
    new T.ShapeGeometry(cavity, 48),
    finish(`void main(){
 float q=clamp(length(vec2(p.x,max(p.y-3.159,0.)))/.609,0.,1.);
 vec3 base=vec3(.89,.839,.768)*(.73+.18*sqrt(1.-q*q)+.03*patina(p.xy*4.5)-.22*smoothstep(2.86,3.81,p.y));
 gl_FragColor=vec4(base,1.);}`),
    0,
    0,
    0.055,
  )
  add(p, new T.BoxGeometry(1.47, 0.369, 0.52), light, 0, 0.873, 0.248)
  box(p, 0, 1.054, 0.265, 1.56, 0.071, 0.624, cream)
}
function barriers(parent, side, cuts) {
  for (const [lo, hi] of [
    [-30.1, -13.39],
    [-11.12, -0.81],
    [5.85, 15.83],
    [18.39, 25.92],
  ]) {
    const n = Math.ceil((hi - lo) / 3.26)
    for (let i = 0; i <= n; i++) {
      const x = lo + ((hi - lo) * i) / n
      post(parent, x, 0.257, side * 3.917, 0.015, 0.521, 0xb3966b)
      post(parent, x, 0.014, side * 3.917, 0.111, 0.028, 0xc4ac83)
    }
    const a = (hi + lo) / 2
    box(parent, a, 0.49, side * 3.917, hi - lo, 0.011, 0.015, 0xaf9d80)
    cuts.push([...eastPoint(a, side * 3.917), (hi - lo) * 0.5, 0.045 + (hi - lo) * 0.0115])
  }
}
export function eastRoom(scene, cuts) {
  const g = group(scene, eastAxis.x, 0, eastAxis.z, eastAxis.angle)
  const stone = marble(),
    light = marble(true)
  const wall = finish(`void main(){
 float y=p.y+2.99;
 float ao=.937+.067*cos(.49*p.x)-.17*exp(-4.*abs(y-.72))-.24*exp(-3.*abs(5.312-y));
 float ribs=joint(p.x/.779,.005);
 vec3 tint=vec3(.829,.787,.757)*(.89+.06*y-.008*y*y);
 gl_FragColor=vec4(tint*(ao+.043*patina(p.xy*2.434)+.019*noise(p.xy*123.)-.079*ribs),1.);}`)
  barrel(group(g, -0.522, 0, 0), 65.75)
  for (const a of [0.26, 4.74]) {
    arch(g, a)
    for (const k of [-1, 1]) {
      shaft(g, a, 3.47 * k, stone)
      cuts.push([...eastPoint(a, k * 3.932), 0.731, 0.91])
    }
  }
  for (const k of [-1, 1]) {
    const p = group(g, 0, 0, k * eastAxis.half, k > 0 ? pi : 0)
    // Leave the plan opening to the Salle des Sept Mètres clear.
    for (const [lo, hi] of k > 0
      ? [[-33.09, 31.39]]
      : [
          [-31.76, 26.03],
          [28.685, 31.38],
        ]) {
      const mid = (-k * (lo + hi)) / 2,
        len = hi - lo
      add(p, plane(len, 5.98), wall, mid, 2.99, 0)
      add(p, new T.BoxGeometry(len, 0.657, 0.132), stone, mid, 0.338, 0.007)
      for (const [y, h, d, c] of [
        [0.057, 0.114, 0.149, 0x71513e],
        [0.674, 0.035, 0.176, cream],
        [5.341, 0.075, 0.117, gold],
        [5.419, 0.081, 0.174, cream],
        [5.478, 0.031, 0.219, gold],
        [5.634, 0.269, 0.203, cream],
        [5.799, 0.069, 0.24, 0xbda274],
        [5.864, 0.051, 0.338, gold],
        [5.933, 0.093, 0.457, cream],
      ])
        box(p, mid, y, 0, len, h, d, c)
    }
    if (k < 0) {
      box(p, 27.358, 5.567, 0, 2.657, 0.824, 0.315, cream)
      for (const x of [25.921, 28.791]) add(p, new T.BoxGeometry(0.204, 5.196, 0.382), light, x, 2.602, 0)
      box(p, 27.358, 5.113, 0, 2.984, 0.136, 0.43, gold)
    }
    for (const a of [-12.26, 17.07]) {
      recess(p, -k * a, stone, light)
      cuts.push([...eastPoint(a, k * 4.45), 0.774, 0.331])
    }
    // A single slightly projecting support carries the three cabinet
    // paintings below the triumph, as in the 2019 Soster photograph.
    if (k < 0) {
      const centre = -k * eastLocal(exhibits.find((w) => w.id === 1106))[0]
      box(p, centre, 1.731, 0.022, 2.083, 1.125, 0.048, 0xd7ccc0)
      box(p, centre, 1.16, 0.021, 2.094, 0.016, 0.048, 0x766651)
    }
    for (const w of exhibits) {
      if (w.east !== (k > 0 ? 'S' : 'N') || w.niche) continue
      const [a] = eastLocal(w)
      if ([1106, 1100, 1122].includes(w.id)) continue
      const arch = w.arched || w.id === 104
      const offset = arch ? w.width * 0.296 : w.fw * 0.326
      const top = arch
        ? w.y + w.height / 2 - w.width / 2 + Math.sqrt((w.width / 2 + 0.115) ** 2 - offset ** 2)
        : w.y + w.fh / 2
      for (const d of [-1, 1])
        box(p, -k * a + d * offset, (top + 5.337) / 2, 0.023, 0.005, 5.337 - top, 0.009, 0x786454)
    }
    barriers(g, k, cuts)
  }
  for (const x of [11.28, -19.9]) {
    seat(g, x)
    cuts.push([...eastPoint(x, 0), 0.99, 1.365])
  }
}
