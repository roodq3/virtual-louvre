import * as T from 'three'
import { group, batch, mat, add } from '../../core/scene.js'
import { block, panel, frame } from '../ramesside/ramessideScene.js'
import { bead, curve } from '../rocaille/rocaille.js'
import { mapped } from '../dange/dangeScene.js'
import { histoireOrigin, histoireCuts, floor601, histoire } from './histoire.js'
import { wall, rope } from '../cressent/cressentScene.js'
import { windowBay, surfaces } from '../bavaria/bavariaScene.js'
const pi = Math.PI,
  q = pi / 2,
  sign = [-1, 1]
export const finishes601 = (texture) => surfaces(texture, histoireOrigin, floor601, 'histoire')
const start = 0.605,
  end = 7.285,
  mid = (start + end) / 2
function walls(g, build) {
  for (const s of sign) {
    const north = s === 1
    const long = group(g, north ? 0.045 : 15.035, 0, north ? start : end, north ? 0 : pi)
    build(long, north ? 'audience' : 'arms', 14.99, 1.291, 2.094)
    const short = group(g, north ? 0.045 : 15.035, 0, north ? end : start, s * q)
    build(short, north ? 'window' : 'east', end - start, 2.094, 1.291)
  }
}
// In the two March 2019 photographs the display case, central round table
// and the three tall marble pedestals have independent footprints.
function cases(g, m) {
  for (const [x, z, a, d] of histoireCuts.slice(1, 3)) {
    const front = z + (z < 4 ? d : -d)
    rope(group(g, x - a, 0, front), m, 2 * a, 9)
    for (const s of sign) rope(group(g, x + s * a, 0, z - d, -q), m, 2 * d, z < 4 ? 2 : 1)
  }
  const [x, z] = histoireCuts[0],
    base = group(g, x, 0, z)
  const top = histoire.find((w) => w.wall === 'casket').y - floor601 - 0.126
  block(base, m.black, 0, 0.043, 0, 0.817, 0.086, 0.721)
  block(base, m.silver, 0, 0.109, 0, 0.852, 0.048, 0.748)
  block(base, m.steel, 0, (top + 0.13) / 2, 0, 0.693, top - 0.13, 0.588)
  block(base, m.hide, 0, top - 0.01, 0, 0.701, 0.018, 0.593)
  block(base, m.steel, 0, 2.056, 0, 0.862, 0.056, 0.749)
  for (const i of sign) {
    panel(base, m.glass, 0, 1.08, 0.369 * i, 0.848, 1.898).rotation.y = i === 1 ? 0 : pi
    panel(base, m.glass, 0.424 * i, 1.08, 0, 0.738, 1.898).rotation.y = q * i
    for (const j of sign) block(base, m.edge, 0.424 * i, 1.08, 0.369 * j, 0.008, 1.898, 0.008)
  }
}
export function histoireRoom(scene, cuts, texture) {
  const [x, z] = histoireOrigin
  for (const [a, b, w, d] of histoireCuts) cuts.push([x + a, z + b, w, d])
  if (!texture) return
  const g = group(scene, x, floor601, z),
    { m, cache } = finishes601(texture)
  cache.velvet = mat({ map: texture('/rooms/audience601.jpg', 1536), side: T.DoubleSide, color: 0xffd4dc })
  cache.glow = mat({ color: 0xedf7ff })
  cache.steel = mat({ color: 0xb3aba3 })
  cache.edge = mat({ color: 0xbcd8db, transparent: true, opacity: 0.62, depthWrite: false })
  cache.glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec3 V,N; varying vec2 U;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 N=mat3(modelMatrix)*normal;V=cameraPosition-p.xyz;U=uv;
 gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 V,N; varying vec2 U;
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float side=1.-abs(dot(n,v));
 vec2 uv=min(U,1.-U);
 float edge=1.-smoothstep(0.,.009,min(uv.x,uv.y*2.));
 float light=smoothstep(.928,.96,-r.x)*smoothstep(-.21,.03,r.y);
 gl_FragColor=vec4(.64,.842,.91,.028+.128*pow(side,3.)+.11*light+.19*edge);
 #include <colorspace_fragment>
 }`,
  })
  panel(g, m.oak, 7.54, 0, mid, 15.06, end - start).rotation.x = -q
  walls(g, (root, side, len) => {
    const long = len > 10
    const doors =
      side === 'audience'
        ? [
            [1.32, 1.49],
            [13.865, 1.49],
          ]
        : side === 'arms'
          ? [[1.553, 2.23]]
          : []
    const lights = long ? [1.32, 4.46, 7.6, 10.74, 13.88] : [1.085, 3.345, 5.605]
    wall(root, m, len, doors, lights, true, 2.808)
    for (let j = 0.065; j < len; j += 0.121) block(root, m.gilt, j, 6.026, 0.277, 0.057, 0.063, 0.048)
    if (side === 'window') {
      windowBay(group(root, end - 3.756, 0, 0.029), m, 'histoire')
      // Flush service door on the window return in A. No painted faces
      // of the Tuileries door leaves can be identified at this location.
      const inset = group(root, 1.028, 0, 0.042)
      block(inset, m.book, 0, 1.054, 0, 1.201, 2.109, 0.026)
      for (const s of sign) block(inset, m.cloth, s * 0.294, 1.041, 0.026, 0.575, 2.081, 0.029)
      block(inset, m.silver, 0.48, 1.048, 0.073, 0.099, 0.023, 0.035)
    }
  })
  const roof = group(g, 7.54, 7.255, mid)
  roof.rotation.x = q
  panel(roof, m.cove, 0, 0, -0.002, 15.08, 6.79)
  for (const [size, width, finish, depth] of [
    [0, 0.067, m.gilt, 0.04],
    [0.067, 0.02, m.book, 0.042],
    [0.087, 0.116, m.gilt, 0.048],
    [0.203, 0.028, m.paint, 0.065],
    [0.231, 0.079, m.gilt, 0.079],
    [0.31, 0.021, m.book, 0.064],
  ])
    frame(roof, finish, 0, 0, 0.021, 10.19 + 2 * size, 3.478 + 2 * size, width, depth)
  for (const s of sign) {
    for (let i = 0; i < 83; i++) {
      const x = (i - 41) * 0.126
      bead(roof, m.book, x, 1.881 * s, 0.054, 0.047, 0.035, 0.01)
      bead(roof, m.gilt, x - 0.014, 1.886 * s, 0.06, 0.031, 0.024, 0.012)
    }
    for (let i = -14; i <= 14; i++) bead(roof, m.gilt, 5.241 * s, i * 0.124, 0.059, 0.032, 0.044, 0.017)
  }
  cases(g, m)
  batch(scene, Object.values(cache), 8)
}
// Gassies' four allegories and twelve painted supporters occupy the splayed
// sides. Individual surfaces all lead to the single INV 4685 entry.
export function allegories(g, w, p, m, texture) {
  const base = group(g, -w.s, -(w.y - floor601), -w.t)
  const plate = (ark, i) => mat({ map: texture('/views/' + ark + '-' + i + '.jpg', 768), side: T.DoubleSide })
  const queen = plate('cl010060551', 1),
    strength = plate(w.ark, 1),
    garland = plate(w.ark, 2)
  const west = mat({ map: texture('/rooms/arms601.jpg', 2048), side: T.DoubleSide })
  const panels = {
    arms: [queen, [48, 127, 401, 124, 395, 289, 59, 290], 450, 344],
    audience: [p, [122, 260, 325, 260, 320, 349, 127, 349], 480, 396],
    east: [strength, [193, 236, 307, 235, 300, 315, 194, 316], 480, 391],
    window: [west, [867, 88, 955, 63, 959, 146, 891, 163], 960, 720],
  }
  const relief = [garland, [36, 97, 448, 97, 436, 307, 32, 307], 480, 384]
  const branch = [strength, [33, 234, 178, 233, 181, 321, 32, 325], 480, 391]
  walls(base, (root, key, len, depth, other) => {
    const long = len > 10,
      inner = len - 2 * other,
      outer = len - 0.62
    const h = 1.046,
      slope = depth - 0.31
    const bands = long ? [-1, -0.717, -0.235, 0.235, 0.717, 1] : [-1, -0.307, 0.307, 1]
    const bank = long ? [branch, relief, panels[key], relief, branch] : [branch, panels[key], branch]
    function vertex(a, t) {
      return [
        len / 2 + a * (outer + (inner - outer) * t + 0.278 * Math.sin(pi * t)) * 0.5,
        6.173 + h * t,
        0.31 + slope * t - 0.139 * Math.sin(pi * t),
      ]
    }
    for (const [i, [ink, pts, width, height]] of bank.entries()) {
      const face = mapped(root, ink, 0, 0, 0, 1, 1, pts, width, height)
      const pos = face.geometry.attributes.position
      const flip = i >= bank.length / 2
      for (let j = 0; j < pos.count; j++) {
        const t = pos.getY(j) + 0.5,
          u = 0.5 + pos.getX(j) * (flip ? -1 : 1)
        const a = bands[i] + u * (bands[i + 1] - bands[i])
        pos.setXYZ(j, ...vertex(a, t))
      }
      face.geometry.computeVertexNormals()
    }
    for (const a of bands) {
      const path = Array.from({ length: 11 }, (_, i) => vertex(a, i / 10))
      curve(root, m.gilt, path, 0.025)
    }
  })
}
