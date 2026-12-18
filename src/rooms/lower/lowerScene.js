import { addStudyCuts } from '../islam/islamStudies.js'
import { viscontiRoom, viscontiObject, courtFloor } from '../visconti/viscontiScene.js'
import * as T from 'three'
import { add, box, group, mat, plane, post } from '../../core/scene.js'
import { lower } from './lower.js'
import { unit as U } from '../../core/palace.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'
const pi = Math.PI,
  E = pi / 2,
  W = -E,
  N = pi
const edge = 0x3e3933,
  trim = 0x86776a
const glass = mat({
  side: T.DoubleSide,
  color: 0xc6e0f0,
  transparent: true,
  opacity: 0.051,
  depthWrite: false,
})
const meshById = new Map(lower.map((w) => [w.id, w]))
const hash = `
 float randomAt(vec2 q){return fract(sin(dot(q,vec2(41.73,23.19)))*2467.155);}
 float grain(vec2 p){
  vec2 j=floor(p),f=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(randomAt(j),randomAt(j+vec2(1,0)),f.x),mix(randomAt(j+vec2(0,1)),randomAt(j+vec2(1.)),f.x),f.y);
 }`
// UVs are measured in metres along the vault and across its curved section.
const lining = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `varying vec2 p; varying float height; varying vec3 site;
 void main(){p=uv; site=(modelMatrix*vec4(position,1.)).xyz;height=site.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 p;varying float height;varying vec3 site;${hash}
 void main(){
  bool roof=p.y>25.; vec2 q=p-vec2(0.,roof?50.:0.);
  bool brick=roof && abs(mod(q.y+1.8,3.6)-1.8)>0.128;
  vec2 tile=q/(brick?vec2(.084,.253):vec2(.963,.424));
  tile.x+=.5*mod(floor(tile.y),2.);
  vec2 line=abs(fract(tile)-.5);
  vec2 fw=fwidth(tile)+.0001;
  vec2 groove=1.-smoothstep(vec2(.0017),vec2(.003,.007)+fw*.56,.5-line);
  float joint=max(groove.x,groove.y)/(1.+13.*length(fw));
  float a=randomAt(floor(tile)), pores=grain(q*118.), fleck=grain(q*28.), noise=grain(q*4.1);
  float pulse=pow(.5+.5*cos(q.x*2.821),2.);
  float glow=exp(-.311*pow(abs(height-2.43),2.));
  vec3 stone=vec3(.756,.635,.484)*(.834+.097*a+.089*noise-.119*joint);
  vec3 c=brick?mix(vec3(.197,.112,.068),vec3(.445,.243,.124),a)+vec3(.175,.151,.129)*joint:stone;
  c*=.839+.128*pores+.122*fleck+.081*noise;
  c*=roof ? (.58+.22*cos(q.x*1.94)+.06*noise):(.47+.29*glow+.246*glow*pulse+.172*smoothstep(.05,1.5,height));
  if(!brick && !roof){
    float detail=1.-smoothstep(.012,.086,length(fwidth(q)));
    float ripple=grain(q*vec2(7.,21.)+noise);
    float sediment=grain(q*vec2(2.2,18.)+.31*ripple+noise*.33);
    float shell=1.-smoothstep(.116,.23,pores);
    c*=.892+.142*sediment+.071*ripple-detail*(.123*shell+.099*joint);
    c*=vec3(.973,.946,.906);
    if(site.z>216.7&&site.z<222.25&&site.x>292.){
      float barZ=site.x>318.&&site.x<334.?218.075:220.155;
      float offset=abs(site.z-barZ);
      float wash=exp(-1.4*(height-1.842)*(height-1.842));
      float lengthwise=.89+.11*cos(5.087*site.x-.4);
      float bounce=.58+.32*wash+.12*smoothstep(.35,2.77,height);
      c*=bounce*(.68+.49*lengthwise*exp(-.26*offset*offset));
      c*=1.-.26*exp(-4.8*abs(height-.27));
      if(site.x>364. && site.z>220.78){
        float lip=.91+.036*(site.z-220.78);
        c*=1.-.53*exp(-4.*abs(height-lip))*(1.-smoothstep(.91,1.02,height));
      }
    }
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,
})
function facing(g, width, h, y = 0) {
  const geo = plane(width, h)
  const a = geo.attributes.position,
    b = geo.attributes.uv
  for (let i = 0; i < a.count; i++) b.setXY(i, a.getX(i), a.getY(i) + h / 2 + y)
  add(g, geo, lining, 0, h / 2 + y, 0.023)
}
function vault(g, span, len, start, rise, brick = true, track = true, doors = []) {
  // Cross vaults at the lateral passages. Sample the ellipse at the
  // same angular increments as its stone archivolt, including the spring.
  const sections = [-len / 2, len / 2]
  for (const { at, radius } of doors) {
    for (let j = 0; j <= 38; j++) {
      const z = at - radius * Math.cos((pi * j) / 38)
      if (Math.abs(z) < len / 2) sections.push(z)
    }
  }
  sections.sort((a, b) => b - a)
  const segments = 56
  const geo = new T.PlaneGeometry(span, len, segments, sections.length - 1)
  const p = geo.attributes.position,
    uv = geo.attributes.uv
  const angle = 2 * Math.atan((2 * rise) / span),
    r = span / 2 / Math.sin(angle)
  for (let i = 0; i < p.count; i++) {
    const t = ((2 * p.getX(i)) / span) * angle,
      z = sections[Math.floor(i / (segments + 1))]
    let y = start + rise - r * (1 - Math.cos(t))
    for (const { at, radius, side, spring, lift } of doors) {
      if (side * t <= 0) continue
      const u = (z - at) / radius
      if (Math.abs(u) < 1) y = Math.max(y, spring + (lift + 0.007) * Math.sqrt(1 - u * u))
    }
    p.setXYZ(i, r * Math.sin(t), y, z)
    uv.setXY(i, r * t, z + (brick ? 50 : 12))
  }
  add(g, geo, lining)
  if (!track) return
  const y = start + rise - 0.143
  box(g, 0, y, 0, 0.132, 0.096, len, 0x352d29)
  for (let z = 0.64 - len / 2; z < len / 2; z += 1.294) {
    for (const s of [-1, 1]) {
      const lamp = group(g, 0, y - 0.064, z + s * 0.085)
      lamp.rotation.z = s * 0.57
      post(lamp, 0, 0, 0, 0.056, 0.105, 0x736d5f)
      post(lamp, 0, -0.058, 0, 0.048, 0.014, 0xfffdea)
      add(lamp, new T.CircleGeometry(0.047, 18), mat({ color: 0xfffeec }), 0, -0.066, 0).rotation.x = pi / 2
    }
  }
}
function archivolt(g, width, spring, rise, crown, depth, color) {
  const r = width / 2
  const q = new T.Shape()
  q.moveTo(-r - 0.035, crown)
  q.lineTo(-r - 0.035, spring)
  q.lineTo(-r, spring)
  for (let j = 0; j <= 38; j++)
    q.lineTo(-r * Math.cos((pi * j) / 38), spring + rise * Math.sin((pi * j) / 38))
  q.lineTo(r + 0.035, spring)
  q.lineTo(r + 0.035, crown)
  q.closePath()
  const geo = new T.ExtrudeGeometry(q, { depth, bevelEnabled: false })
  const a = geo.attributes.position,
    b = geo.attributes.normal,
    c = []
  for (let i = 0; i < a.count; i++) {
    const t = Math.atan2((a.getY(i) - spring) / rise, a.getX(i) / r)
    const light = Math.abs(b.getZ(i)) > 0.5 ? 0.91 : 0.69
    const value = new T.Color(color).multiplyScalar(
      light * (0.99 + 0.036 * Math.cos(28 * t) + 0.027 * Math.cos(12 * t)),
    )
    c.push(...value)
  }
  geo.clearGroups()
  geo.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  add(g, geo, mat({ vertexColors: true }), 0, 0, -depth / 2)
}
function lintel(s, x, z, width, y, depth, rotation = 0) {
  const g = group(s, x * U, 0, z * U, rotation)
  box(g, 0, y + 0.825, 0, width * U, 1.65, depth, 0xcdbc9f)
  box(g, 0, y + 0.028, 0, width * U + 0.012, 0.058, depth + 0.02, 0xa68f71)
}
function lined(s, x, z, width, h, a) {
  const g = group(s, x * U, 0, z * U, a)
  facing(g, width * U, h)
  box(g, 0, 0.135, 0.049, width * U, 0.27, 0.049, 0x9a8770)
  return g
}
function footprint(cuts, x, z, a, w, d) {
  const c = Math.abs(Math.cos(a)),
    t = Math.abs(Math.sin(a))
  cuts.push([x, z, (w * c + d * t) / 2, (w * t + d * c) / 2])
}
function slab(g, w, d, h, c = 0x88796c) {
  box(g, 0, h / 2, 0, w, h, d, c)
  box(g, 0, 0.048, 0, w + 0.015, 0.096, d + 0.017, 0x53493f)
  box(g, 0, h - 0.01, 0, w + 0.021, 0.035, d + 0.024, 0x423730)
}
function showcase(s, cuts, x, z, a, w, d, b, h, back = true, seal = 0.017) {
  const g = group(s, x * U, 0, z * U, a)
  const y = b + h / 2
  footprint(cuts, g.position.x, g.position.z, a, w, d)
  if (back) {
    const l = new T.PlaneGeometry(w, h, 18, 14),
      p = l.attributes.position,
      colors = []
    for (let i = 0; i < p.count; i++) {
      const k = p.getX(i) / w,
        j = p.getY(i) / h
      const lit = 0.76 + 0.56 * j + 0.074 * Math.cos(k * w * 8.2) - 0.26 * Math.pow(Math.abs(2 * k), 6)
      colors.push(0.994 * lit, 0.898 * lit, 0.723 * lit)
    }
    l.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    add(g, l, mat({ vertexColors: true }), 0, y, -d / 2)
  }
  for (const t of [-1, 1]) {
    const py = y + (t * h) / 2
    box(g, 0, py, 0, w + 0.021, 0.032, d + 0.024, edge)
    box(g, 0, py - t * 0.023, 0, w - 0.021, 0.012, d - 0.015, t > 0 ? 0xfff8e8 : 0xa49984)
    for (const v of [-1, 1]) box(g, (t * w) / 2, y, (v * d) / 2, seal, h, seal * 0.89, edge)
    add(g, plane(d, h), glass, (t * w) / 2, y, 0, pi / 2)
  }
  add(g, plane(w, h), glass, 0, y, d / 2)
  if (!back) add(g, plane(w, h), glass, 0, y, -d / 2)
  return g
}
function plinth(s, cuts, id, w, d, c, h, cased) {
  const p = meshById.get(id)
  const g = group(s, p.x, 0, p.z, p.angle)
  footprint(cuts, p.x, p.z, p.angle, w, d)
  const y = h ?? p.y - p.fh / 2
  slab(g, w, d, y, c)
  if (cased) showcase(s, cuts, p.x / U, p.z / U, p.angle, w - 0.023, d - 0.023, y, cased, false)
  return g
}
function robbia(s, cuts) {
  vault(group(s, 446.1 * U, 0, 351.7 * U), 4.46, 12.56, 4.014, 0.81)
  for (const [x, z, w, a] of [
    [446.1, 361.3, 6.8, N],
    [446.1, 342.1, 6.8, 0],
    [442.7, 357.8, 7, E],
    [442.7, 345.6, 7, E],
    [449.5, 355.6, 2.6, W],
    [449.5, 347.68, 2.8, W],
    [449.5, 360.6, 1.4, W],
    [449.5, 342.8, 1.4, W],
  ])
    lined(s, x, z, w, 4.87, a)
  for (const [x, z, w] of [
    [441.43, 351.7, 5.2],
    [449.88, 351.7, 5.2],
    [449.88, 358.4, 3],
    [449.88, 345, 3],
  ])
    lintel(s, x, z, w, 3.13, x < 446 ? 1.73 : 0.65, E)
  const g = group(s, 446.1 * U, 0, 361.3 * U, N)
  box(g, 0, 2.25, 0.054, 2.92, 4.5, 0.048, 0x746d5d)
  for (const [y, w, h, depth, c] of [
    [0.141, 2.75, 0.282, 0.57, 0x514d45],
    [0.314, 2.64, 0.064, 0.52, 0x272826],
    [0.651, 2.615, 0.053, 0.543, 0x393832],
  ])
    box(g, 0, y, depth / 2, w, h, depth, c)
  box(g, 0, 0.465, 0.202, 2.526, 0.35, 0.341, 0x3b3c35)
  box(g, 0, 1.041, 0.289, 2.615, 0.077, 0.419, 0x393936)
  footprint(cuts, g.position.x, g.position.z - 0.297, N, 2.75, 0.6)
  const st = plinth(s, cuts, 1452, 0.635, 0.52, 0x514633)
  box(st, 0, 1.23, 0, 0.673, 0.031, 0.57, 0x988a74)
  for (const side of [-1, 1]) post(g, side * 1.183, 0.19, 0.683, 0.016, 0.38, edge)
  post(g, 0, 0.358, 0.681, 0.011, 2.366, edge).rotation.z = pi / 2
}
function valencia(s, cuts) {
  const g = group(s, 433 * U, 0, 342.1 * U)
  lined(s, 433, 342.1, 14.2, 6.82, 0)
  lined(s, 425.9, 351.7, 19.2, 6.82, E)
  for (const a of [-1, 1]) {
    lined(s, 440.1, 351.7 + a * 6.1, 6.94, 6.82, W)
    lined(s, a === -1 ? 429.5 : 438.2, 361.3, a === -1 ? 7.15 : 3.78, 6.82, N)
    for (const b of [-1, 1]) {
      const p = group(g, a * 1.757, 0, (9.6 + b * 3.985) * U)
      for (let j = 0; j < 4; j++) {
        const unit = group(p, 0, 0, 0, (pi / 2) * j)
        facing(group(unit, 0, 0, j % 2 ? 0.512 : 0.925), j % 2 ? 1.841 : 1.066, 5.62)
      }
      box(p, 0, 3.802, 0, 1.109, 0.106, 1.948, 0xc9b49a)
    }
  }
  vault(group(g, 0, 0, 6.24), 9.31, 12.54, 5.46, 1.115, false, false)
  vault(group(g, 0, 0, 3.605), 2.504, 1.858, 3.822, 1.16, false, false)
  for (const z of [3.906, 8.675]) archivolt(group(g, 0, 0, z), 2.46, 3.74, 1.12, 6.606, 0.497, 0xddc6a7)
  for (let i = 0; i < 4; i++) {
    const h = 0.145 * (4 - i)
    box(g, 0, h / 2, 4.2 * U + 0.1495 + i * 0.299, 9.22, h, 0.3, 0xbaa589)
    box(g, 0, h - 0.017, 4.2 * U + 0.297 + i * 0.299, 9.22, 0.034, 0.03, 0xdcc9ad)
  }
  box(g, 0, 0.29, 1.365, 9.22, 0.58, 2.73, 0xc8b99e)
  footprint(cuts, g.position.x, g.position.z + 0.34, 0, 2.36, 0.672)
  lintel(s, 434.75, 362.7, 3.18, 3.06, 2.8)
}
function england(s, cuts) {
  const g = group(s, 432.9 * U, 0, 375.4 * U)
  box(g, 0, 3.466, -0.974, 4.51, 0.13, 10.904, 0xe7dfcf)
  for (let j = -2; j <= 1; j++) {
    box(g, 0, 3.367, j * 2.538, 3.27, 0.053, 0.089, 0x716555)
    box(g, 0, 3.338, j * 2.538, 3.183, 0.014, 0.068, 0xfffffb)
  }
  lined(s, 429.5, 375.4, 13.4, 3.5, E)
  lined(s, 436.3, 373.8, 16.6, 3.5, W)
  lined(s, 431.3, 368.7, 3.6, 3.5, 0)
  for (const [z, y] of [
    [370.05, 1.508],
    [372.945, 1.609],
  ]) {
    const c = showcase(s, cuts, 435.953, z, W, 1.125, 0.288, 0.862, 1.377)
    box(c, 0, y, 0, 1.1, 0.01, 0.222, trim)
  }
  const g2 = group(s, 436.19 * U, 0, 376.256 * U, W)
  for (let i = -1; i <= 1; i++) box(g2, i * 0.928, 1.7, 0, 0.083, 3.4, 0.088, edge)
  for (const y of [0.064, 2.349, 3.33]) box(g2, 0, y, 0, 1.932, 0.077, 0.092, edge)
  box(g2, 0, 1.674, -0.026, 1.88, 3.34, 0.018, 0x465163)
  add(g2, plane(1.878, 3.34), glass, 0, 1.667, 0.063)
  lintel(s, 432.94, 382.2, 6.85, 3.18, 0.35)
}
function madonnas(s, cuts) {
  vault(group(s, 427.83 * U, 0, 386.43 * U, E), 5.63, 11.073, 3.65, 0.729)
  lined(s, 436.3, 386.46, 8.47, 4.61, W)
  lined(s, 424.58, 382.3, 9.31, 4.61, 0)
  for (const [x, w] of [
    [420.61, 1.42],
    [425.02, 2.16],
    [431.18, 2.14],
    [435.53, 1.56],
  ])
    lined(s, x, 390.5, w, 4.73, N)
  for (const [x, w] of [
    [422.59, 2.46],
    [428.05, 3.949],
    [433.5, 2.544],
  ])
    lintel(s, x, 391.23, w, 3.098, 0.984)
  for (const z of [383.5, 389.31]) lined(s, 419.9, z, 2.388, 4.47, E)
  const gate = group(s, 419.516 * U, 0, 386.39 * U, E)
  for (const k of [-1, 1]) box(gate, k * 0.987, 1.87, 0, 0.086, 3.74, 0.096, edge)
  box(gate, 0, 3.096, 0, 2.064, 0.108, 0.097, edge)
  box(gate, 0, 3.419, 0, 1.943, 0.533, 0.061, 0xd8e8fc)
  for (let i = -2; i <= 2; i++) box(gate, 0.376 * i, 3.438, 0.061, 0.051, 0.645, 0.082, edge)
  const c = showcase(s, cuts, 422.786, 382.96, 0, 3.57, 0.737, 0.914, 1.706)
  const d = showcase(s, cuts, 426.862, 382.96, 0, 1.731, 0.737, 0.914, 1.706)
  for (const [g, w] of [
    [c, 3.57],
    [d, 1.731],
  ]) {
    box(g, 0, 0.468, 0, w, 0.933, 0.688, 0x86735f)
    box(g, 0, 2.877, 0, w, 0.52, 0.741, 0xaf9981)
    box(g, 0, 3.185, 0, w, 0.119, 0.749, edge)
    box(g, 0, 1.739, 0.37, 0.015, 1.686, 0.025, edge)
    box(g, 0, 0.967, 0, w, 0.103, 0.686, 0xc2b39d)
  }
  box(d, 0.015, 1.695, -0.084, 1.149, 0.038, 0.435, 0xe9dfc9)
  for (const id of [1473, 1477, 1478]) {
    const p = meshById.get(id)
    box(d, p.x - d.position.x, 1.033, -0.03, p.fw + 0.032, id === 1473 ? 0.082 : 0.032, 0.204, 0xded6bb)
  }
  plinth(s, cuts, 1472, 1.33, 0.858, 0x736563, null, 1.35)
  plinth(s, cuts, 1471, 0.744, 0.713, 0x837970)
  for (const id of [1468, 1479]) plinth(s, cuts, id, 0.824, 0.641, 0x574c42, null, 1.52)
  for (const x of [424.998, 431.18])
    archivolt(group(s, x * U, 0, 386.43 * U, E), 5.55, 3.201, 1.046, 4.46, 0.312, 0xd7c1a1)
  for (const z of [383.34, 389.49])
    for (const x of [424.998, 431.18]) {
      const t = group(s, x * U, 0, z * U)
      box(t, 0, 3.46, 0, 0.448, 0.74, 1.608, 0xcbb394)
    }
}
function wood(s, cuts) {
  box(s, 433.55 * U, 3.39, 396 * U, 3.811, 0.08, 6.258, 0xe6dccd)
  lined(s, 436.3, 396, 8.04, 3.51, W)
  const c = showcase(s, cuts, 431.56, 395.95, E, 3.183, 0.964, 0.161, 2.712)
  box(c, 0, 3.131, 0, 3.192, 0.489, 0.996, edge)
  box(c, 0, 0.075, 0, 3.178, 0.15, 0.932, 0x443a33)
  for (const j of [1480, 1481, 1482]) {
    const p = meshById.get(j),
      b = p.y - p.fh / 2
    box(c, c.position.z - p.z, (b + 0.162) / 2, 0.08, p.fw + 0.084, b - 0.162, 0.603, 0xd7cdb8)
  }
  box(c, 0, 1.399, 0.573, 0.907, 1.92, 0.015, 0x000000).material = glass
  const pl = showcase(s, cuts, 435.91, 398.02, W, 0.869, 0.256, 0.829, 1.255)
  box(pl, 0, 0.397, 0, 0.844, 0.794, 0.23, 0xbcac97)
}
function landing(s, cuts) {
  const g = group(s, 629.7 * U, 0, 351.7 * U, E)
  for (const a of [-1, 1]) {
    lined(s, 629.7, 351.7 + a * 8.69, 8.99, 6.1, W)
    lined(s, 638.2, 351.7 + a * 4.2, 16.96, 7.71, a === 1 ? N : 0)
    // The photo shows an inclined rail inside each reveal, without a
    // horizontal bar projecting over the landing.
    const cheek = group(g, 2.684 * a, 0, 0, -a * E)
    for (const length of [0.74, 1.49, 2.24, 2.99, 3.74]) {
      const lamp = group(cheek, length * a, 1.49 + length * 0.567, 0.022)
      box(lamp, 0, 0, 0, 0.109, 0.186, 0.038, 0x796455)
      box(lamp, 0, 0, 0.027, 0.076, 0.142, 0.016, 0xfff0cf)
    }
    const rail = group(g, 2.49 * a, 2.083, 2.081)
    rail.rotation.x = -Math.atan2(2.36, 4.16)
    box(rail, 0, 0, 0, 0.067, 0.058, 4.842, 0x8e653b)
    for (const offset of [-2, -1, 0, 1, 2]) box(rail, a * 0.113, -0.039, offset, 0.232, 0.039, 0.053, edge)
  }
  vault(group(g, 0, 0, 5.54), 5.477, 11.11, 4.753, 1.258, false, false)
  for (const [z, h] of [
    [0.18, 3.22],
    [2.1, 3.87],
    [4.282, 4.571],
    [6.96, 4.675],
    [9.638, 4.682],
  ])
    archivolt(group(g, 0, 0, z), 5.393, h, 1.185, 6.115, 0.34, 0xe3d2b7)
  vault(group(s, 625.72 * U, 0, 353.6 * U), 5.323, 16.25, 4.841, 1.194, false, false)
  for (const z of [358.06, 361.87]) {
    const lamp = group(s, 629.56 * U, 2.647, z * U, W)
    box(lamp, 0, 0, 0, 0.228, 0.452, 0.082, 0x7b6a5d)
    box(lamp, 0, 0, 0.052, 0.142, 0.33, 0.03, 0xfff3d8)
  }
  for (let j = 0; j < 16; j++) {
    const h = 0.1475 * (j + 1)
    const lit = new T.Color(0xffdeae).lerp(
      new T.Color(0x796655),
      0.08 + 0.82 * T.MathUtils.smoothstep(j, 5, 15),
    )
    box(g, 0, h / 2, 0.13 + j * 0.26, 5.456, h, 0.26, lit.getHex())
    box(g, 0, h - 0.02, 0.26 * j, 5.455, 0.041, 0.021, 0xf1debb)
  }
  box(g, 0, 1.18, 7.61, 5.459, 2.36, 6.9, 0xb6a189)
  lined(s, 646.7, 351.7, 8.37, 6.5, W)
  const b = plinth(s, cuts, 1485, 0.94, 0.767, 0x96897a)
  shade(b, 0, 0, 0, 1.66, 1.491)
  box(b, 0, 0.672, 0, 0.95, 0.022, 0.779, 0x63524b)
  box(b, 0, 0.793, 0, 0.958, 0.225, 0.786, 0xb2a393)
  const label = group(b, 0, 0.554, 0.409)
  label.rotation.x = -0.76
  box(label, 0, 0, 0, 0.164, 0.087, 0.012, 0xfff4d9)
  for (let i = 0; i < 3; i++) box(label, 0, 0.022 - i * 0.013, 0.007, 0.108, 0.0025, 0.001, 0x928672)
  const rail = add(b, new T.TorusGeometry(1.304, 0.014, 8, 80), mat({ color: 0x5e4e39 }), 0, 0.68, 0)
  rail.rotation.x = pi / 2
  for (let i = 0; i < 6; i++)
    post(b, Math.cos((pi * i) / 3) * 1.304, 0.34, Math.sin((pi * i) / 3) * 1.304, 0.011, 0.679, 0x857764)
  cuts.push([b.position.x, b.position.z, 1.238, 1.238])
  plinth(s, cuts, 1486, 0.682, 0.621, 0x998875)
  plinth(s, cuts, 1484, 2.144, 0.688, 0x948476)
}
// Each groin is the intersection of two shallow barrel vaults. UVs for
// the separate webs turn the brick courses perpendicular to the arches.
const web = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `varying vec2 q; varying vec2 plan;
  void main(){q=uv;plan=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 q; varying vec2 plan;
  ${hash}
  void main(){
    bool across=abs(q.x)>abs(q.y);
    vec2 st=across?plan:plan.yx;
    float slope=abs(across?q.y:q.x);
    st.y*=1.+.083*slope*slope;
    vec2 a=st/vec2(.091,.241);
    a.y+=.5*mod(floor(a.x),2.);
    vec2 f=abs(fract(a)-.5);
    float joints=smoothstep(.416,.5,f.x)+.63*smoothstep(.467,.5,f.y);
    vec3 c=mix(vec3(.214,.12,.073),vec3(.56,.304,.176),randomAt(floor(a)));
    c+=vec3(.235,.226,.201)*joints;
    vec2 dist=abs(q);
    float band=abs(dist.x-dist.y);
    bool edge=band < (.117+.078*fract(max(dist.x,dist.y)*8.)) || max(dist.x,dist.y)>.933;
    float v=fract(max(dist.x,dist.y)*8.);
    if(edge)c=vec3(.77,.648,.511)*(.98-.17*step(.979,v)-.19*step(.155,band)*step(.927,max(dist.x,dist.y)));
    c*=.895+.13*grain(plan*24.)+.133*grain(plan*86.);
    c*=.738-.247*dist.x*dist.y+.17*cos(st.x*1.73);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`,
})
function groin(s, x0, x1, z0, z1) {
  const width = (x1 - x0) * U,
    depth = (z1 - z0) * U
  const geo = new T.PlaneGeometry(width, depth, 24, 24)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getY(i),
      u = (2 * x) / width,
      v = (2 * z) / depth
    const y = 3.27 + 1.29 * Math.sqrt(Math.max(0, 1 - Math.min(u * u, v * v)))
    pos.setXYZ(i, x, y, z)
    uv.setXY(i, u, v)
  }
  add(s, geo, web, ((x0 + x1) * U) / 2, 0, ((z0 + z1) * U) / 2)
}
function shaft(s, x, z) {
  const g = group(s, x * U, 0, z * U)
  // Alternate joints on the eight faces of a limestone shaft.
  for (let j = 0; j < 8; j++) {
    const f = group(g, 0, 0, 0, (j * pi) / 4)
    facing(group(f, 0, 0, 0.463), 0.407, 3.48)
    if (!(j % 2)) box(f, 0, 2.83, 0.489, 0.113, 1.025, 0.016, 0xb6a58b)
  }
  for (const [y, h, r] of [
    [0.109, 0.218, 0.582],
    [0.238, 0.043, 0.562],
    [3.19, 0.068, 0.554],
    [3.316, 0.189, 0.601],
    [3.442, 0.073, 0.653],
    [3.518, 0.091, 0.674],
  ])
    post(g, 0, y, 0, r, h, 0xd9cbb3).rotation.y = pi / 8
}
function grille(s, x, z, w) {
  lintel(s, x, z, w, 3.27, 1.12)
  for (const sign of [-1, 1]) {
    const q = group(s, (x + sign * (w / 2 - 0.102)) * U, 0, z * U)
    for (let i = 0; i < 10; i++) box(q, 0, 1.638, -0.454 + i * 0.104, 0.042, 3.276, 0.022, edge)
    for (let i = 0; i < 5; i++) box(q, 0, 0.04 + i * 0.794, 0, 0.044, 0.037, 1.009, edge)
  }
}
function table(s, cuts, x, z, w, d, h, a) {
  const g = group(s, x * U, 0, z * U, a)
  footprint(cuts, x * U, z * U, a, w, d)
  box(g, 0, h - 0.049, 0, w, 0.098, d, 0x40362f)
  for (const j of [-1, 1])
    for (const k of [-1, 1])
      box(g, j * (w * 0.5 - 0.094), h * 0.5 - 0.039, k * (d * 0.5 - 0.085), 0.079, h - 0.08, 0.078, 0x332b26)
  return g
}
function donatello(s, cuts) {
  const bays = [450.3, 458.5, 466.8, 475, 483.4, 491.6, 499.85, 508.1, 515.7],
    aisles = [342.1, 347.9, 355.4, 361.3]
  for (let i = 1; i < bays.length; i++)
    for (let j = 1; j < aisles.length; j++) groin(s, bays[i - 1], bays[i], aisles[j - 1], aisles[j])
  for (const x of bays.slice(1, -1)) {
    for (const z of aisles.slice(1, -1)) shaft(s, x, z)
    const track = group(s, x * U, 4.108, 351.7 * U)
    box(track, 0, 0, 0, 0.152, 0.131, 12.373, 0x302d29)
    for (let j = -5; j <= 5; j++) {
      if (Math.abs(j) === 2 || Math.abs(j) === 3) continue
      box(track, 0, -0.073, j * 1.096, 0.107, 0.015, 0.313, 0xe7f5e1)
      for (const t of [-1, 1]) {
        const lamp = group(track, 0.073 * t, -0.091, j * 1.096 + t * 0.252)
        lamp.rotation.z = t * 0.825
        post(lamp, 0, 0, 0, 0.069, 0.157, 0x493f35)
        post(lamp, 0, -0.079, 0, 0.059, 0.013, 0xfff5cf)
      }
    }
    for (const z of [342.18, 361.19]) {
      if (z < 350 && x === 491.6) continue
      for (const [y, h, r] of [
        [2.904, 0.15, 0.184],
        [3.071, 0.2, 0.309],
        [3.246, 0.148, 0.406],
        [3.425, 0.232, 0.497],
        [3.57, 0.07, 0.541],
      ])
        post(s, x * U, y, z * U, r, h, 0xcfbd9d)
    }
  }
  for (const [a, b] of [
    [451.1, 460.28],
    [465.13, 490.3],
    [495.3, 515.7],
  ])
    lined(s, (a + b) / 2, 342.136, b - a, 4.65, 0)
  grille(s, 462.7, 341.22, 4.8)
  grille(s, 492.8, 341.22, 5)
  lined(s, 483.4, 361.27, 64.62, 4.62, N)
  lined(s, 515.69, 346.06, 7.9, 4.617, W)
  lined(s, 515.69, 358.68, 5.18, 4.617, W)
  lintel(s, 516.15, 353.05, 6.21, 3.343, 0.684, E)
  // The courtyard is beyond the plan boundary. Recesses and glazing
  // are closed against the original collision contour.
  for (let i = 1; i < bays.length; i++) {
    const g = group(s, ((bays[i] + bays[i - 1]) / 2) * U, 0, 361.272 * U, N)
    box(g, 0, 2.116, 0.054, 2.145, 4.229, 0.038, 0xa89981)
    const low = i === 6 ? 0.114 : 2.72
    box(g, 0, (low + 3.848) / 2, 0.088, 1.736, 3.848 - low, 0.042, 0xf5f7f5)
    for (let k = -2; k <= 2; k++)
      box(g, k * 0.429, (low + 3.865) / 2, 0.127, 0.039, 3.865 - low, 0.047, 0x807768)
    for (const y of [low, 3.296, 3.848]) box(g, 0, y, 0.143, 1.77, 0.038, 0.06, 0x887f70)
    for (const t of [-1, 1]) box(g, t * 1.063, 2.06, 0.204, 0.098, 4.12, 0.412, 0xf1e2cc)
    box(g, 0, low - 0.055, 0.166, 1.978, 0.092, 0.341, 0xeaddcd)
    archivolt(group(g, 0, 0, 0.173), 2.04, 3.973, 0.177, 4.58, 0.391, 0xe3d2b7)
    footprint(cuts, g.position.x, g.position.z - 0.168, N, 2.19, 0.357)
  }
  for (const [x, y, w] of [
    [488.61, 1.045, 1.857],
    [497.155, 1.045, 1.811],
    [489.43, 1.717, 0.6],
    [496.62, 1.717, 1.174],
  ]) {
    box(s, x * U, y - 0.023, 342.31 * U, w, 0.045, 0.28, 0x352e29)
  }
  for (const id of [1497, 1498]) {
    const t = meshById.get(id)
    box(s, t.x, t.y - t.fh / 2 - 0.026, t.z, t.fw + 0.036, 0.051, 0.36, edge)
  }
  box(s, 500.17 * U, 1.75, 361.137 * U, 1.427, 0.719, 0.073, 0x241e18)
  // The lintel of RF 4452 sits below the bases of the four Virtues
  // in projection, leaving a narrow band of daylight behind it.
  const screen = meshById.get(1496)
  slab(group(s, screen.x, 0, screen.z, E), 1.88, 0.554, screen.y - screen.fh / 2, 0x625448)
  footprint(cuts, screen.x, screen.z, E, 1.9, 0.58)
  table(s, cuts, 499.85, 352.195, 2.49, 0.798, 0.856, E)
  for (const x of [491.6, 466.8, 458.5]) {
    table(s, cuts, x, 351.69, 3.496, 0.798, 0.856, E)
    showcase(s, cuts, x, 351.69, E, 2.91, 0.745, 0.856, 1.063, false)
  }
  const head = plinth(s, cuts, 1501, 1.117, 0.982, 0xe9ddc9)
  for (const j of [-1, 1]) {
    for (const k of [-1, 1]) post(head, j * 0.808, 0.207, k * 0.733, 0.015, 0.417, edge)
    box(head, j * 0.808, 0.406, 0, 0.009, 0.009, 1.466, edge)
    box(head, 0, 0.406, j * 0.733, 1.616, 0.009, 0.009, edge)
  }
  footprint(cuts, head.position.x, head.position.z, N, 1.634, 1.486)
  plinth(s, cuts, 1502, 2.577, 1.07, 0x3c3532)
  for (const t of [-1, 1]) {
    const g = group(s, 475 * U + t * 1.038, 0, 351.68 * U, E)
    box(g, 0, 0.401, 0, 3.337, 0.084, 0.407, 0x995d3d)
    for (const k of [-1, 1]) box(g, k * 1.623, 0.181, 0, 0.088, 0.362, 0.406, 0x85492c)
    footprint(cuts, g.position.x, g.position.z, E, 3.337, 0.41)
  }
}
// Galerie d'étude 1–3 share a limestone barrel and a continuous light trough.
function studyShell(s, x, z, len, axis, side, entries) {
  const g = group(s, x * U, 0, z * U, axis),
    length = len * U
  const doors = entries.map(([centre, width, spring, lift]) => ({
    at: (centre - (axis ? x : z)) * U,
    radius: (width * U - 0.01) / 2,
    side: axis ? -1 : 1,
    spring,
    lift,
  }))
  vault(g, 4.46, length, 1.69, 1.64, false, false, doors)
  for (let j = 0.92 - length / 2; j < length / 2 - 0.22; j += 2.591) {
    if (doors.some(({ at, radius }) => Math.abs(at - j) < radius + 0.11)) continue
    archivolt(group(g, 0, 0, j), 4.384, 1.665, 1.606, 3.347, 0.198, 0xe2d5be)
    for (const k of [-1, 1]) box(g, k * 2.18, 0.839, j, 0.092, 1.678, 0.207, 0xd5c5aa)
  }
  const lamp = group(g, side * 1.04, 2.723, 0)
  box(lamp, 0, 0.015, 0, 0.704, 0.128, length, 0x322e2a)
  for (let t = 0.563 - length / 2; t < length / 2; t += 1.235) {
    add(
      lamp,
      plane(0.213, Math.min(0.827, length - 2 * t)),
      mat({ color: 0xfffef3, side: T.DoubleSide }),
      0,
      -0.063,
      t,
    ).rotation.x = pi / 2
    box(lamp, 0, 0.087, t, 0.462, 0.018, 0.625, 0xfffbed)
  }
  return g
}
// Soft contact tone for the recessed plinth and individual object feet.
// The projection is transparent and stays out of the artwork pick list.
const ambient = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: `varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 st;void main(){
  float r=dot(st,st);
  gl_FragColor=vec4(.064,.042,.029,.57*exp(-3.9*r)*(1.-smoothstep(.68,1.,r)));
  #include <colorspace_fragment>
 }`,
})
function shade(g, x, y, z, w, d) {
  add(g, plane(w, d), ambient, x, y + 0.002, z).rotation.x = -pi / 2
}
function longCase(s, cuts, x, z, a, w, depth, h, ids) {
  const g = showcase(s, cuts, x, z, a, w, depth, 0.092, h - 0.092)
  box(g, 0, 0.039, 0, w, 0.078, depth, edge)
  box(g, 0, 0.117, 0, w, 0.051, depth - 0.032, 0xf1e6cd)
  for (let u = 0.49 - w / 2; u < w / 2; u += 1.13) shade(g, u, 0.143, 0.005, 2.57, depth * 0.982)
  box(g, 0, h + 0.047, 0, w, 0.091, depth + 0.034, edge)
  for (let k = 1, n = Math.round(w / 1.297); k < n; k++)
    box(
      g,
      w * (k / n - 0.5) + (ids[0] === 1503 && k === 5 ? 0.236 : 0),
      h / 2,
      depth / 2,
      0.009,
      h,
      0.011,
      0x685c4b,
    )
  for (const id of ids) {
    const t = meshById.get(id)
    const dx = t.x - g.position.x,
      dz = t.z - g.position.z
    const local = dx * Math.cos(a) - dz * Math.sin(a)
    const offset = dx * Math.sin(a) + dz * Math.cos(a)
    const height = t.y - t.fh / 2 - s.position.y
    if ([1504, 1505, 1508].includes(id)) {
      box(g, local, 1.08, offset - 0.119, t.fw + 0.155, 1.918, 0.06, 0xe9e1c9)
      continue
    }
    const width = t.fw + ([1510, 1511, 1512, 1513, 1520, 1521, 1525, 1526].includes(id) ? 0.059 : 0.147)
    const d = Math.min(depth - 0.03, depth / 2 + offset + 0.286)
    box(g, local, (height + 0.112) / 2, (d - depth) / 2, width, height - 0.112, d, 0xd9cfb6)
    box(g, local, height - 0.016, (d - depth) / 2, width, 0.032, d + 0.002, 0xf6f3e3)
    shade(g, local, height, offset, Math.min(width, t.fw * 1.24), Math.min(0.56, t.depth * 1.57))
    const label = group(g, local + width * 0.185, height + 0.019, d - depth / 2 - 0.054)
    label.rotation.x = -1.206
    box(label, 0, 0, 0, Math.min(0.132, width * 0.49), 0.074, 0.005, 0xfff9ea)
    for (let j = 0; j < 3; j++)
      box(label, -0.007, 0.014 - j * 0.012, 0.004, 0.082 - j * 0.012, 0.003, 0.002, 0x9a9486)
  }
  return g
}
function tactile(s, cuts) {
  studyShell(s, 501.58, 337.1, 22.69, E, 1, [[492.8, 5, 1.69, 1.04]])
  lined(s, 501.62, 333.73, 22.62, 3.39, 0)
  lined(s, 504.2, 340.46, 17.42, 3.41, N)
  lined(s, 512.83, 337.1, 6.74, 3.4, W)
  const end = group(s, 512.7 * U, 0, 337.1 * U, W)
  box(end, 0, 1.671, 0, 4.402, 3.342, 0.099, 0x8c4039)
  function counter(points) {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [a, b] = points[i]
      const len = U * Math.hypot(a - x, b - z),
        angle = Math.atan2(z - b, a - x)
      const g = group(s, ((x + a) * U) / 2, 0, ((z + b) * U) / 2, angle)
      box(g, 0, 0.441, 0, len + 0.026, 0.882, 0.392, 0x312e28)
      box(g, 0, 0.904, 0, len + 0.054, 0.064, 0.723, 0x3f3c36)
      box(g, 0, 0.924, 0.393, len + 0.076, 0.051, 0.051, 0x6c3e25)
      box(g, 0, 0.871, 0.386, len + 0.088, 0.026, 0.042, 0x201b17)
      if (len > 1)
        for (let j = 0.528 - len / 2; j < len / 2 - 0.216; j += 1.327) {
          const g2 = group(g, j, 0.982, 0.206)
          g2.rotation.x = -1.21
          box(g2, 0, 0, 0, 0.224, 0.167, 0.011, 0x282623)
          for (let l = 0; l < 5; l++)
            box(g2, 0, 0.049 - 0.02 * l, 0.007, 0.166 - l * 0.016, 0.004, 0.002, 0xe4d6bf)
        }
      const steps = Math.ceil(len / 0.275)
      for (let j = 0; j <= steps; j++)
        cuts.push([(x + ((a - x) * j) / steps) * U, (z + ((b - z) * j) / steps) * U, 0.365, 0.365])
    }
  }
  counter([
    [492, 334.35],
    [498, 334.35],
    [501, 334.99],
    [508.6, 334.99],
    [510.8, 334.44],
    [512, 334.44],
    [512, 339.66],
    [506.9, 339.66],
    [503.15, 339.09],
    [499.32, 339.09],
    [496.21, 339.78],
  ])
  // Three treads from the tactile gallery to the landing.
  for (let i = 0; i < 3; i++) {
    const h = (3 - i) * 0.15,
      x = (490.48 + i * 0.5) * U
    box(s, x, h / 2, 337.1 * U, 0.327, h, 2.82, 0xbcab95)
    box(s, x + 0.154, h - 0.018, 337.1 * U, 0.019, 0.037, 2.82, 0xe5d8ba)
  }
  for (const t of [-1, 1]) {
    const rail = group(s, 490.97 * U, 1.16, 337.1 * U + t * 1.38)
    rail.rotation.z = -Math.atan(0.45 / 0.975)
    box(rail, 0, 0, 0, 1.155, 0.048, 0.054, 0x61412b)
  }
}
function study(s, cuts) {
  // The 162 case is interrupted by the full width of the grille into 160.
  const upper = group(s, 0, 0.45, 0)
  studyShell(upper, 470.71, 337.1, 39.28, E, -1, [[462.7, 4.8, 1.69, 1.04]])
  for (const [x, z, w, a] of [
    [470.11, 333.73, 37.93, 0],
    [451.14, 337.1, 6.75, E],
    [455.56, 340.45, 8.89, N],
    [477.09, 340.45, 23.49, N],
  ])
    lined(upper, x, z, w, 3.424, a)
  box(s, 470.65 * U, 0.225, 337.1 * U, 39.21 * U, 0.437, 6.818 * U, 0xc8b9a2)
  const ramp = group(s, 462.7 * U, 0.225, 341.3 * U)
  ramp.rotation.x = Math.atan2(0.45, 1.6 * U)
  box(ramp, 0, -0.057, 0, 4.917 * U, 0.114, 1.154, 0xc9b49a)
  const end = group(upper, 451.28 * U, 0, 337.1 * U, E)
  for (const t of [-1, 1]) {
    box(end, t * 0.488, 1.09, 0, 0.957, 2.18, 0.052, 0x9c8c76)
    box(end, t * 0.488, 1.081, 0.027, 0.909, 2.156, 0.045, 0xd3cab9)
    box(end, t * 0.123, 1.02, 0.062, 0.057, 0.094, 0.042, edge)
  }
  lintel(s, 489.75, 337.1, 4.49, 2.912, 0.831, E)
  longCase(
    upper,
    cuts,
    477.07,
    339.492,
    N,
    15.112,
    1.133,
    2.65,
    [1503, 1504, 1505, 1507, 1508, 1509, 1510, 1511, 1512, 1513, 1514],
  )
  longCase(upper, cuts, 455.65, 339.492, N, 5.55, 1.133, 2.65, [1515, 1516])
  studyShell(s, 414.9, 391.2, 17.84, 0, 1, [[386.39, 3.435, 1.69, 1.022]])
  for (const [x, z, w, a] of [
    [411.54, 391.2, 17.81, E],
    [414.9, 382.34, 6.74, 0],
    [414.9, 400.06, 6.74, N],
    [418.26, 383.48, 2.341, W],
    [418.26, 394.06, 11.93, W],
  ])
    lined(s, x, z, w, 3.389, a)
  lintel(s, 419.05, 386.39, 3.435, 2.712, 1.13, E)
  longCase(s, cuts, 414.9, 383.06, 0, 3.49, 0.88, 2.603, [1517])
  longCase(
    s,
    cuts,
    417.4,
    394.06,
    W,
    7.591,
    1.066,
    2.65,
    [1518, 1519, 1520, 1521, 1522, 1523, 1524, 1525, 1526, 1527],
  )
}
// Greek inscriptions. The two openings lead into the north aisle of 170.
// Keep all display text in the reader. The sloping metal shelves carry small
// cream cards, the upright slabs stand on low rectangular stone bases.
function inscriptions(s, cuts) {
  const wall = (x, z, len, a) => lined(s, x, z, len, 3.9, a)
  const portals = [
    [565.96, 2.7, -1],
    [596.945, 2.83, 1],
  ]
  const spring = 1.645,
    lift = 0.694
  studyShell(
    s,
    581.4,
    337.1,
    42.23,
    E,
    -1,
    portals.map(([x, d]) => [x, d, spring, lift]),
  )
  wall(581.4, 333.71, 42.2, 0)
  wall(560.31, 337.1, 6.82, E)
  wall(602.49, 337.1, 6.82, W)
  for (const [l, r] of [
    [560.3, 564.61],
    [567.31, 595.53],
    [598.36, 602.5],
  ]) {
    wall((l + r) / 2, 340.48, r - l, N)
  }
  for (const [x, d, side] of portals) {
    const g = group(s, x * U, 0, 341.25 * U)
    archivolt(g, d * U - 0.01, spring, lift, 3.56, 1.115, 0xcbb597)
    for (const edge of [-1, 1]) box(g, edge * ((d * U) / 2 + 0.016), 0.83, 0, 0.096, 1.66, 1.12, 0xd2c2aa)
    const width = (side === -1 ? 2.31 : 2.14) * U
    box(g, (side * (d * U + width)) / 2, 1.752, 0, width, 3.504, 1.016, 0xcdb697)
    footprint(cuts, x * U + (side * (d * U + width)) / 2, 341.25 * U, 0, width, 1.016)
  }
  for (const x of [560.9, 571.82, 579.86, 588.37, 599.8]) {
    box(s, x * U, 0.008, 334.18 * U, 0.11, 0.013, 1.03, 0x706350)
    for (let k = -13; k <= 13; k++)
      box(s, x * U, 0.017, 334.18 * U + 0.036 * k, 0.111, 0.004, 0.009, 0x3d362f)
  }
  for (const id of [1528, 1531, 1532]) {
    const w = meshById.get(id)
    const g = group(s, w.x, 0, w.z, w.angle)
    const width = w.fw + 0.12
    box(g, 0, 0.092, 0.037, width, 0.184, 0.52, 0x968674)
    box(g, 0, 0.021, 0.037, width + 0.01, 0.042, 0.525, 0x514638)
    shade(g, 0, 0, 0.04, width + 0.24, 0.677)
    footprint(cuts, w.x, w.z, w.angle, width, 0.59)
  }
  for (const [l, r] of [
    [561.4, 563.86],
    [567.57, 570.88],
    [573.34, 578.84],
    [581.2, 587.4],
    [589.7, 593.64],
    [599.6, 602.02],
  ]) {
    const len = (r - l) * U,
      x = ((l + r) / 2) * U,
      z = 340.102 * U
    const rail = group(s, x, 0.965, z, N)
    rail.rotation.x = 0.168
    box(rail, 0, 0, 0, len, 0.029, 0.38, edge)
    for (const dir of [-1, 1]) {
      box(rail, dir * len * 0.316, -0.062, -0.172, 0.034, 0.108, 0.194, edge)
      box(rail, dir * len * 0.238, 0.017, 0, 0.415, 0.004, 0.314, 0xe2dac6)
      for (let k = -1; k <= 2; k++)
        box(rail, dir * len * 0.238, 0.021, -0.038 + k * 0.021, 0.235, 0.003, 0.003, 0xb5afa0)
    }
    footprint(cuts, x, z, N, len, 0.38)
  }
  for (const id of [1529, 1530]) {
    const w = meshById.get(id),
      clip = group(s, w.x, w.y, w.z, N)
    box(clip, 0, -w.fh / 2 - 0.018, 0.014, w.fw + 0.193, 0.034, 0.252, edge)
    add(clip, plane(w.fw + 0.167, w.fh + 0.089), glass, 0, 0.025, w.depth * 0.5 + 0.052)
    for (const k of [-1, 1])
      for (const h of [-0.115, w.fh / 2 + 0.037])
        box(clip, k * (w.fw / 2 + 0.049), h, -0.018, 0.012, 0.012, 0.34, edge)
  }
}
// The deep reveals are closed by a luminous fabric screen. Reflect its
// shape on the display glazing in world coordinates, including at a turn.
const screen169 = new T.ShaderMaterial({
  vertexShader: `varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 v;${hash}
 void main(){
  vec2 r=min(v,1.-v);
  float weave=(grain(v*vec2(320.,450.))-.5)*.048;
  float lit=.72+.43*smoothstep(.0,.23,r.x)-.26*exp(-10.*r.y)-.26*smoothstep(.72,.95,v.y);
  vec3 c=mix(vec3(.77,.85,.89),vec3(1.17,1.012,.764),v.y)*lit+weave;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,
})
const caseGlass = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  vertexShader: `varying vec3 site,axis;
 void main(){site=(modelMatrix*vec4(position,1.)).xyz;axis=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(site,1.);}`,
  fragmentShader: `varying vec3 site,axis;
 void main(){
  vec3 a=normalize(site-cameraPosition),n=normalize(axis);
  vec3 d=reflect(a,n);
  float rim=pow(1.-min(1.,abs(dot(n,a))),4.);
  vec2 window=site.xy+d.xy*(271.26-site.z)/max(.01,d.z);
  float span=abs(mod(window.x-276.25,3.72)-1.86);
  float light=(1.-smoothstep(1.08,1.26,span))*(1.-smoothstep(1.68,1.89,abs(window.y-1.99)))*step(.03,d.z);
  vec2 track=site.xz+d.xz*(4.142-site.y)/max(.03,d.y);
  float dx=abs(mod(track.x-276.25,3.72)-1.86);
  float spot=length(vec2(dx,mod(track.y-261.1,1.11)-.555));
  float glint=step(.04,d.y)*exp(-83.*spot*spot)*(1.-smoothstep(4.9,5.45,abs(track.y-266.19)));
  gl_FragColor=vec4(mix(vec3(.39,.52,.6),vec3(1.,.936,.786),max(light,glint)),
     .026+.158*rim+.075*light+.48*glint);
  #include <colorspace_fragment>
 }`,
})
// Window and ceiling reflections in the long Greek gallery.
const greekGlass = new T.ShaderMaterial({
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
  vertexShader: caseGlass.vertexShader,
  fragmentShader: `varying vec3 site,axis;
  void main(){
    vec3 a=normalize(site-cameraPosition), n=normalize(axis);
    vec3 d=reflect(a,n);
    vec2 w=site.xy+d.xy*(236.098-site.z)/max(.01,d.z);
    float dist=min(abs(w.x-370.045),abs(w.x-387.855));
    float daylight=(1.-smoothstep(.88,1.18,dist))*(1.-smoothstep(1.55,1.8,abs(w.y-2.12)))*step(.015,d.z);
    daylight*=.41+.59*smoothstep(.014,.043,abs(mod(w.y-.41+.576,1.152)-.576));
    vec2 rail=site.xz+d.xz*(4.211-site.y)/max(.02,d.y);
    float dx=abs(mod(rail.x-359.19+2.68,5.36)-2.68);
    float spot=length(vec2(dx,mod(rail.y-228.57+.55,1.1)-.55));
    float glint=step(.04,d.y)*exp(-97.*spot*spot)*(1.-smoothstep(5.4,6.1,abs(rail.y-228.57)));
    float rim=pow(1.-min(1.,abs(dot(a,n))),3.);
    gl_FragColor=vec4(mix(vec3(.38,.517,.634),vec3(.968,.936,.84),glint+.67*daylight),.024+.19*rim+.124*daylight+.55*glint);
    #include <colorspace_fragment>
  }`,
})
// The piers, portals and the pair of deep window bays follow polygon 291689.
// All distances in the formwork and the showcases below are in metres.
function greekGallery(s, cuts) {
  const bays = [546.5, 552.6, 560.7, 569, 577.2, 585.5, 593.8, 602.1, 610.3, 616.5]
  const aisles = [342.1, 347.9, 355.4, 361.3]
  for (let i = 1; i < bays.length; i++)
    for (let j = 1; j < aisles.length; j++) groin(s, bays[i - 1], bays[i], aisles[j - 1], aisles[j])
  for (const x of bays.slice(1, -1)) {
    for (const z of [347.9, 355.4]) {
      const g = group(s, x * U, 0, z * U)
      for (let j = 0; j < 4; j++) {
        const face = group(g, 0, 0, 0, j * E)
        facing(group(face, 0, 0, 0.48), 0.845, 3.28)
        facing(group(face, 0.446, 0, 0.446, pi / 4), 0.119, 3.28)
        for (const k of [-1, 1]) box(face, k * 0.348, 2.565, 0.511, 0.023, 1.211, 0.019, 0xaf9d8e)
      }
      for (const [y, h, w] of [
        [0.091, 0.182, 1.028],
        [0.201, 0.039, 1.008],
        [3.16, 0.059, 1.01],
        [3.249, 0.121, 1.06],
        [3.343, 0.064, 1.145],
        [3.459, 0.171, 1.207],
      ]) {
        box(g, 0, y, 0, w, h, w, 0xdccaba)
      }
      shade(g, 0, 0.001, 0, 2.24, 2.21)
    }
    const track = group(s, x * U, 4.267, 351.65 * U)
    box(track, 0, 0, 0, 0.083, 0.084, 11.86, 0x302b28)
    for (let j = -5; j <= 5; j++) {
      if (Math.abs(j) === 2 || Math.abs(j) === 3) continue
      box(track, 0, -0.043, j * 1.1, 0.085, 0.012, 0.29, 0xfff9db)
      for (const k of [-1, 1]) {
        const g = group(track, 0.054 * k, -0.079, j * 1.1 + k * 0.26)
        g.rotation.z = 0.614 * k
        post(g, 0, 0, 0, 0.052, 0.141, 0x302d2c)
        post(g, 0, -0.075, 0, 0.047, 0.01, 0xffefc3)
      }
    }
    // Pale stone transverse ribs between the brick webs.
    for (const [l, r] of [
      [342.1, 347.9],
      [347.9, 355.4],
      [355.4, 361.3],
    ]) {
      const g = group(s, x * U, 0, ((l + r) * U) / 2, E)
      archivolt(g, (r - l) * U - 0.98, 3.297, 1.135, 4.58, 0.303, 0xeee2ce)
    }
  }
  for (const [a, b] of [
    [546.5, 564.61],
    [567.31, 595.53],
    [598.36, 616.5],
  ])
    lined(s, (a + b) / 2, 342.122, b - a, 4.58, 0)
  for (const [x, w] of [
    [565.96, 2.7],
    [596.945, 2.83],
  ]) {
    const g = group(s, x * U, 0, 342.119 * U)
    archivolt(g, w * U, 1.645, 0.694, 4.568, 0.249, 0xddd1c2)
    for (const k of [-1, 1]) box(g, k * ((w * U) / 2 + 0.082), 0.827, 0.027, 0.162, 1.654, 0.179, 0xd5c6ac)
  }
  for (const [a, b] of [
    [546.5, 567.5],
    [571.1, 594.9],
    [598.5, 616.5],
  ])
    lined(s, (a + b) / 2, 361.273, b - a, 4.6, N)
  for (const x of [569.3, 596.7]) {
    const win = group(s, x * U, 0, 363.263 * U, N)
    box(win, 0, 2.23, 0, 2.29, 4.46, 0.074, 0xa49b91)
    add(win, plane(2.015, 3.406), screen169, 0, 2.111, 0.078)
    for (const k of [-1, 1]) {
      box(win, k * 1.137, 2.306, 0.67, 0.162, 4.612, 1.354, 0xe7d9c9)
      box(win, k * 0.526, 2.111, 0.095, 0.025, 3.415, 0.055, 0x8c8980)
    }
    box(win, 0, 2.111, 0.099, 0.06, 3.428, 0.075, 0x746960)
    box(win, 0, 4.191, 0.651, 2.167, 0.711, 1.357, 0xe0d0bd)
    box(win, 0, 0.187, 0.062, 2.141, 0.374, 0.191, 0xc8b9a0)
    for (const y of [0.41, 1.574, 2.71, 3.819]) box(win, 0, y, 0.095, 2.039, 0.049, 0.061, 0x716960)
  }
  lined(s, 546.534, 351.7, 19.2, 4.61, E)
  for (const z of [344.7, 358.7]) lined(s, 616.45, z, 5.2, 4.61, W)
  for (const k of [-1, 1]) lined(s, 619, 351.7 + k * 4.17, 5.05, 4.72, k === 1 ? N : 0)
  // One glazed leaf of the arched door in the 2021 view is shut.
  // Keep its open half accessible all the way to the severe style landing.
  const door = group(s, 618.61 * U, 0, 351.7 * U, W)
  const opening = 3.55
  vault(group(door, 0, 0, -0.981), 5.457, 4.773, 3.328, 1.197, false, false)
  archivolt(door, opening, 2.21, 1.746, 4.672, 0.439, 0xd8caba)
  for (const k of [-1, 1]) {
    box(door, k * 2.259, 2.296, 0, 0.96, 4.592, 0.441, 0xd2c1ab)
    box(door, k * 1.751, 1.105, 0.081, 0.085, 2.21, 0.282, 0x928774)
    footprint(cuts, door.position.x, door.position.z + k * 2.259, W, 0.96, 0.441)
  }
  const ring = add(
    door,
    new T.TorusGeometry(1.753, 0.045, 8, 52, pi),
    mat({ color: 0xb1a18a }),
    0,
    2.203,
    0.147,
  )
  ring.scale.y = 0.985
  for (const x of [0, -0.812]) box(door, x, 3.043, 0.01, 0.059, x ? 1.389 : 1.715, 0.074, 0xad9f87)
  box(door, -0.891, 2.205, 0.02, 1.762, 0.092, 0.092, 0xab9b83)
  box(door, -0.887, 0.524, 0.035, 1.737, 1.048, 0.085, 0xa99b88)
  for (const x of [-1.693, -0.035]) box(door, x, 1.101, 0.044, 0.059, 2.206, 0.072, 0xa99b88)
  add(door, plane(1.69, 1.115), glass, -0.88, 1.604, 0.052)
  footprint(cuts, door.position.x, door.position.z - 0.886, W, 1.774, 0.131)

  function cabinet(x, z, w, d, h, top) {
    const g = showcase(s, cuts, x, z, W, w, d, h - 0.04, top - h + 0.04, false, 0.016)
    for (const child of g.children) if (child.material === glass) child.material = greekGlass
    slab(g, w - 0.019, d - 0.016, h - 0.041, 0x514b4b)
    box(g, 0, h - 0.017, 0, w - 0.028, 0.034, d - 0.018, 0xcbbfac)
    shade(g, 0, 0, 0, w + 0.522, d + 0.387)
    const card = group(g, -w * 0.269, h - 0.157, d / 2 + 0.01)
    box(card, 0, 0, 0, 0.163, 0.093, 0.013, 0xe6e0cf)
    for (let i = 0; i < 4; i++)
      box(card, -0.019 * (i % 2), 0.027 - i * 0.014, 0.007, i % 2 ? 0.086 : 0.124, 0.003, 0.002, 0xa5a095)
    return g
  }
  const gold = cabinet(558.51, 349.7, 0.886, 0.778, 1.192, 1.982)
  box(gold, 0, 1.221, 0, 0.157, 0.058, 0.153, 0x97897d)
  const larnax = cabinet(570.98, 348.54, 0.832, 0.856, 0.979, 1.841)
  box(larnax, 0, 1.0245, 0, 0.39, 0.091, 0.63, 0x9a8c80)
  const cycladic = cabinet(571.63, 352.947, 1.198, 0.67, 0.634, 2.24)
  for (const y of [0.849, 1.248, 1.62]) {
    box(cycladic, 0, y - 0.007, 0, 1.189, 0.014, 0.663, glass)
    box(cycladic, 0, y - 0.007, 0.33, 1.189, 0.012, 0.003, 0x8ba59e)
    for (const k of [-1, 1])
      for (const side of [-1, 1]) box(cycladic, k * 0.571, y - 0.021, side * 0.298, 0.051, 0.02, 0.039, edge)
  }
  cabinet(575.82, 348.721, 1.144, 0.904, 1, 1.829)
  cabinet(583.89, 353.88, 0.684, 0.631, 1.21, 1.825)
  const lady = cabinet(585.63, 349.97, 0.641, 0.673, 0.944, 2.008)
  box(lady, 0, 0.977, 0, 0.347, 0.066, 0.31, 0x554b45)
  cabinet(594.41, 353.24, 0.856, 0.819, 0.63, 1.927)
  const kore = plinth(s, cuts, 1575, 1.451, 0.953, 0x77695f)
  box(kore, 0, 0.252, 0, 1.464, 0.016, 0.971, 0xa7998c)
  shade(kore, 0, 0, 0, 1.989, 1.48)
  for (let id = 1563; id <= 1575; id++) {
    const w = meshById.get(id)
    shade(group(s, w.x, w.y - w.fh / 2, w.z, w.angle), 0, 0.002, 0, w.fw * 1.48, w.depth * 1.426)
  }
}
function gothic(s, cuts) {
  const xs = [419.9, 425, 431.2, 436.3],
    zs = [401.7, 406.4, 412.6, 417.5]
  for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) groin(s, xs[i - 1], xs[i], zs[j - 1], zs[j])
  for (const x of xs.slice(1, -1)) {
    for (const z of zs.slice(1, -1)) shaft(s, x, z)
    for (const z of [401.68, 417.51]) {
      for (const [h, r] of [
        [2.83, 0.089],
        [2.934, 0.156],
        [3.03, 0.21],
        [3.144, 0.27],
        [3.276, 0.37],
        [3.4, 0.455],
        [3.52, 0.495],
      ])
        post(s, x * U, h, z * U, r, 0.129, 0xd1beaa)
    }
  }
  for (const [x, angle] of [
    [419.9, E],
    [436.3, W],
  ])
    lined(s, x, 409.6, 15.8, 4.65, angle)
  for (const [x, width] of [
    [420.6, 1.4],
    [425, 2.2],
    [431.2, 2.2],
    [435.6, 1.4],
  ])
    lined(s, x, 401.72, width, 4.64, 0)
  for (const [x, width] of [
    [422.6, 2.6],
    [428.1, 4],
    [433.6, 2.6],
  ])
    archivolt(group(s, x * U, 0, 401 * U), width * U, 2.755, 0.582, 4.65, 1.026, 0xe1cfba)
  lined(s, 428.1, 417.5, 16.4, 4.65, N)
  for (const x of [422.4, 428.1, 433.8]) {
    const g = group(s, x * U, 0, 417.494 * U, N)
    add(g, plane(2.31, 3.77), screen169, 0, 1.973, 0.126)
    for (const k of [-1, 1]) {
      box(g, k * 1.21, 2.053, 0.201, 0.104, 4.09, 0.41, 0xdacbb7)
      box(g, k * 1.137, 1.972, 0.162, 0.058, 3.79, 0.074, edge)
    }
    archivolt(group(g, 0, 0, 0.187), 2.33, 3.922, 0.244, 4.586, 0.424, 0xe1d1b9)
    for (const y of [0.102, 3.217, 3.855]) box(g, 0, y, 0.182, 2.32, 0.05, 0.092, edge)
    box(g, 0, 3.526, 0.17, 0.024, 0.601, 0.035, trim)
    box(g, 0, 1.952, 0.152, 0.016, 2.52, 0.02, 0xa7a08b)
    footprint(cuts, x * U, 417.49 * U - 0.171, 0, 2.49, 0.344)
    const rail = group(s, x * U, 4.142, 409.6 * U)
    box(rail, 0, 0, 0, 0.062, 0.072, 10.254, 0x392c26)
    for (let k = -4; k <= 4; k++) {
      const z = k * 1.11
      box(rail, 0, 0.199, z, 0.014, 0.377, 0.014, edge)
      for (const t of [-1, 1]) {
        const lamp = group(rail, 0.041 * t, -0.068, z + 0.084 * t)
        lamp.rotation.z = 0.585 * t
        post(lamp, 0, 0, 0, 0.056, 0.154, 0x2a2624)
        post(lamp, 0, -0.079, 0, 0.047, 0.012, 0xfff7dd)
      }
    }
  }
  // Blackened metal corners and lighter interior liners, as in _MG_9984.
  function cabinet(x, z, a, w, d, b, h, back = false, seal = 0.017) {
    const g = showcase(s, cuts, x, z, a, w, d, b, h, back, seal)
    for (const child of g.children) if (child.material === glass) child.material = caseGlass
    box(g, 0, b + 0.037, 0, w - 0.021, 0.016, d - 0.016, 0xcbbfaf)
    return g
  }
  const m = cabinet(423.16, 405.43, N + 0.32, 0.878, 0.838, 0.588, 2.128, false, 0.009)
  slab(m, 0.885, 0.846, 0.585, 0x58463c)
  const l = cabinet(425.105, 409.5, W, 2.737, 0.75, 0.988, 1.061, true)
  table(s, cuts, 425.105, 409.5, 2.814, 0.797, 0.975, W)
  // Keep the front joints between the silhouettes of RF 2857, 1651
  // and 2804 from their respective viewpoints.
  for (const seam of [-0.768, 0.142, 0.752]) box(l, seam, 1.52, 0.375, 0.011, 1.054, 0.012, edge)
  for (const id of [1552, 1553]) {
    if (id === 1552) {
      const donor = meshById.get(id)
      box(s, donor.x + 0.025, donor.y, donor.z, 0.016, donor.fh, donor.fw, 0xad8c61)
    }
    const p = meshById.get(id)
    box(s, p.x + 0.146, p.y, p.z, 0.265, 0.026, 0.017, edge)
    box(s, p.x + 0.028, p.y - 0.103, p.z, 0.025, 0.216, 0.021, edge)
  }
  const r = cabinet(425.1, 414.05, W, 0.804, 0.62, 0.921, 1.249)
  table(s, cuts, 425.1, 414.05, 0.851, 0.67, 0.917, W)
  const wall = cabinet(425.04, 417.11, N, 0.693, 0.384, 1.159, 0.626)
  // A concealed backplate anchors the shallow wall-mounted vitrine.
  box(wall, 0, 1.389, -0.208, 0.166, 0.186, 0.092, trim)
  const d = cabinet(422.315, 411.78, W, 1.691, 0.834, 0.039, 2.124, false, 0.004)
  box(d, 0, 0.025, 0, 1.761, 0.048, 0.893, 0x433a31)
  box(d, 0, 0.257, 0, 1.23, 0.354, 0.49, 0x5f5047)
  box(d, 0, 0.43, 0, 1.252, 0.018, 0.508, 0x887465)
  for (const id of [1557, 1558]) {
    const p = meshById.get(id)
    const pl = plinth(s, cuts, id, p.fw + 0.173, 0.502, 0x605854)
    box(pl, 0, p.y - p.fh / 2 - 0.019, 0, p.fw + 0.196, 0.042, 0.531, 0xa79681)
  }
  cabinet(422.45, 416.81, N, 2.29, 0.638, 0.048, 2.481)
  for (let id = 1550; id <= 1562; id++) {
    const p = meshById.get(id),
      g = group(s, p.x, p.y - p.fh / 2, p.z, p.angle)
    if (id >= 1559) box(g, 0, -0.006, 0, 0.472, 0.012, 0.41, 0x99887a)
    if (id !== 1552 && id !== 1553) shade(g, 0, 0.004, 0, p.fw * 1.59, p.depth * 1.53)
  }
}
export function lowerRooms(s, cuts) {
  greekGallery(s, cuts)
  gothic(s, cuts)
  inscriptions(s, cuts)
  viscontiRoom(s, cuts)
  addStudyCuts(cuts)
  donatello(s, cuts)
  tactile(s, cuts)
  study(s, cuts)
  robbia(s, cuts)
  valencia(s, cuts)
  england(s, cuts)
  madonnas(s, cuts)
  wood(s, cuts)
  landing(s, cuts)
}
export const lowerFloor =
  courtFloor +
  `
 if(level== -1. && ((plan.x>546.4&&plan.x<619.5&&plan.y>342.05&&plan.y<363.4)||(plan.x>419.89&&plan.x<436.31&&plan.y>401.69&&plan.y<417.51)||(plan.x>560.2 && plan.x<602.6 && plan.y>333.6 && plan.y<342.1) || (plan.x>450.2&&plan.x<515.8&&plan.y>333.6&&plan.y<361.4)||
 (plan.x>411.4&&plan.x<419.3&&plan.y>382.2&&plan.y<400.2)||(plan.x>419.2 && plan.x<450.2&&plan.y>342.&&plan.y<401.)||(plan.x>619.4&&plan.x<647.&&plan.y>341.&&plan.y<366.))){
   float grey=0.;
   if(plan.x>442.5 && plan.x<450.2&&plan.y<361.4) grey=smoothstep(1.463,1.479,abs(p.x-289.965));
   if(plan.y>382.1&&plan.y<391.&&plan.x>419.2)grey=smoothstep(1.38,1.39,abs(p.y-251.16));
   if(plan.x>450.2 && plan.x<516. && plan.y>342.){
     float xs=abs(mod(plan.x-454.36,8.268)-4.134);
     float ys=abs(abs(plan.y-351.65)-3.75);
     grey=.77*smoothstep(1.84,1.86,xs)*smoothstep(1.59,1.61,ys);
   }
   if(plan.x>490.&&plan.x<516.&&plan.y<340.5)grey=smoothstep(1.21,1.225,abs(p.y-219.115));
   vec2 block=p/vec2(.917,.572);
   block.x+=mod(floor(block.y),2.)*.5;
   vec2 f=abs(fract(block)-.5);
   vec2 dist=.5-f;
   vec2 fw=fwidth(block)+.00001;
   vec2 grout=1.-smoothstep(vec2(.0008),vec2(.003,.004)+.6*fw,dist);
   float seam=1.-max(grout.x,grout.y)/(1.+19.*length(fw));
   float salt=fract(sin(dot(floor(block),vec2(11.78,38.26)))*28195.12);
   float marble=texture2D(stone,p*.37).g;
   color=mix(vec3(.534,.459,.372),vec3(.171,.147,.131),grey)*(.228+.54*marble+.099*salt+.329*seam);
   float fleck=texture2D(stone,p*1.94).r;
   color*=.874+.232*fleck+.05*texture2D(stone,p.yx*3.2).r;
   if(plan.y>401.5&&plan.x<437.){
     vec2 pillar=abs(abs(plan-vec2(428.1,409.5))-3.1);
     float seams=1.-smoothstep(.35,.38,min(pillar.x,pillar.y));
     float outline=1.-smoothstep(.72,.77,min(8.2-abs(plan.x-428.1),7.9-abs(plan.y-409.6)));
     float x=abs(mod(p.x-276.25,3.72)-1.86);
     float z=271.32-p.y;
     float wash=exp(-.059*z*z)*(1.-smoothstep(.58,1.83,x));
     float pool=exp(-1.82*x*x)*(.69+.31*cos(5.66*(p.y-266.24)));
     color*=.726+.26*pool+.29*wash;
     color*=1.-.494*max(seams,outline);
     color*=1.-.47*exp(-.91*dot(pillar,pillar));
     vec2 hit=p+(p-cameraPosition.xz)*max(0.,z)/max(.13,p.y-cameraPosition.z);
     float dx=abs(mod(hit.x-276.25,3.72)-1.86);
     float y=cameraPosition.y*z/max(.13,p.y-cameraPosition.z);
     float glow=(1.-smoothstep(.6,1.8,dx))*(1.-smoothstep(1.3,3.3,abs(y-2.)));
     color+=vec3(.186,.167,.14)*(glow+.536*wash)*(.254+fleck);
   }
   if(plan.y<341.&&plan.x>450.){
     float bar=plan.x>490.&&plan.x<516.?218.075:220.155;
     float lit=exp(-.566*(p.y-bar)*(p.y-bar));
     vec2 ray=p-cameraPosition.xz;
     vec2 lamp=p+ray*(2.669/max(.8,cameraPosition.y-loc.y));
     float glint=lamp.y-bar;
     float stripe=mod(lamp.x-.2,1.235)-.6175;
     float glimmer=exp(-.875*glint*glint)*(.71+.29*exp(-2.5*stripe*stripe));
     color*=.74+.23*lit;
     color+=vec3(.136,.124,.103)*glimmer*(.37+.91*fleck);
   }
   color*=.926+.091*cos(p.x*1.764)+.067*cos(p.y*1.347);
   if(plan.x>450.2 && plan.x<515.8 && plan.y>342.){
     float axis=abs(plan.y-351.66);
     float pier=abs(mod(plan.x-454.36,8.268)-4.134);
     float shafts=length(vec2(pier,abs(axis-3.75)));
     float base=1.-smoothstep(.63,1.91,shafts);
     float foot=(1.-smoothstep(.4,1.75,pier))*(1.-smoothstep(1.45,3.37,axis));
     float daylight=exp(-.13*(361.26-plan.y)*(361.26-plan.y))*(1.-smoothstep(.8,3.7,4.13-pier));
     color*=1.-.36*base-.25*foot;
     color+=vec3(.184,.193,.244)*daylight;
   }
   if(plan.x>450.6&&plan.x<490.3&&plan.y>333.6&&plan.y<340.6){
     float d=abs(plan.y-338.52);
     float shade=(1.-smoothstep(459.61,460.1,plan.x))+smoothstep(465.29,465.91,plan.x);
     color*=.958-.5*exp(-2.95*d)*shade;
     color+=.038*marble*pow(max(0.,cos(plan.x*1.612)),2.);
   }
   if(plan.x<419.2&&plan.y>382.1){
     float d=abs(plan.x-416.58);
     color*=.944-.55*exp(-3.13*d)*smoothstep(388.,388.52,plan.y);
   }
   if(plan.x>546.4&&plan.x<619.5&&plan.y>342.05&&plan.y<363.4){
     // Narrow staggered pavers, paired window pools, grazed edges.
     vec2 slab=p/vec2(.411,.167);
     slab.x+=.5*mod(floor(slab.y),2.);
     vec2 delta=abs(fract(slab)-.5);
     vec2 af=fwidth(slab)+.0001;
     vec2 line=1.-smoothstep(vec2(.0017),vec2(.009,.022)+af*.55,.5-delta);
     float salt=fract(sin(dot(floor(slab),vec2(45.192,27.51)))*1844.414);
     vec3 stoneTone=mix(vec3(.303,.25,.214),vec3(.47,.392,.329),salt);
     float grit=texture2D(stone,p*1.27).r;
     float d=min(abs(plan.x-569.3),abs(plan.x-596.7));
     float sky=(1.-smoothstep(.5,3.14,d))*smoothstep(343.,360.,plan.y);
     float wash=exp(-.025*d*d)*smoothstep(343.,360.,plan.y);
     float grazing=abs(mod(plan.x-552.59+4.129,8.258)-4.129);
     float pool=exp(-.32*grazing*grazing);
     float shadow=1.-.31*exp(-1.6*length(vec2(grazing,abs(abs(plan.y-351.65)-3.75))));
     color=stoneTone*(.49+.147*grit+.178*marble+.112*pool)*(1.-.63*max(line.x,line.y)/(1.+9.*length(af)))*shadow;
     color+=vec3(.217,.287,.383)*(.49*wash+.42*sky)*(.35+.67*grit);
   }
   if(plan.x>619.4){
     vec2 stair=plan-vec2(625.29,351.7);
     float pool=exp(-.072*dot(stair,stair));
     float ring=abs(length(stair)*.65-1.31);
     float edge=exp(-51.*ring);
     color*=.9+.28*pool;
     color+=vec3(.18,.148,.119)*marble*(.55+pool);
     color*=1.-edge*.337;
   }
   if(plan.x>442.6&&plan.y>355.&&abs(plan.x-446.1)<.32)color*=.531+.27*step(.24,fract(p.y*44.));
 }
`
// Crop coordinates [left,top,right,bottom] refer to the unmodified Louvre photographs.
// The lower register of RF 944 A is split into the three separately catalogued
// panels and the section retained by the main record.
const crops = {
  1487: [0.093, 0.088, 0.898, 0.929],
  1488: [0.14, 0.102, 0.893, 0.937],
  1489: [0.085, 0.085, 0.903, 0.926],
  1490: [0.054, 0.095, 0.944, 0.902],
  1491: [0.123, 0.079, 0.917, 0.951],
  1492: [0.099, 0.066, 0.855, 0.93],
  1493: [0.151, 0.095, 0.927, 0.898],
  1494: [0.079, 0.078, 0.916, 0.945],
  1495: [0.088, 0.094, 0.918, 0.915],
  1496: [0.031, 0.145, 0.942, 0.76],
  1502: [0.136, 0.039, 0.855, 0.955],
  1504: [0.028, 0.046, 0.959, 0.947],
  1505: [0.064, 0.045, 0.931, 0.948],
  1506: [0.133, 0.113, 0.869, 0.93],
  1508: [0.043, 0.128, 0.956, 0.948],
  1453: [0.052, 0.068, 0.946, 0.951],
  1454: [104 / 1017, 38 / 1500, 912 / 1017, 1212 / 1500],
  1455: [0.055, 0.058, 0.954, 0.936],
  1456: [0.041, 0.137, 0.96, 0.875],
  1457: [0.062, 0.11, 0.917, 0.913],
  1458: [0.156, 0.055, 0.855, 0.957],
  1471: [0.122, 0.754, 0.919, 0.985],
  1484: [0.04, 0.084, 0.965, 0.838],
}
function piece(parent, w, photo, shape, depth, width, height, crop, dy = 0, z = 0, dx = 0) {
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 42 })
  const [l, t, r, b] = crop
  const pos = g.attributes.position,
    uv = g.attributes.uv,
    col = []
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, l + ((r - l) * pos.getX(i)) / width, 1 - b + ((b - t) * pos.getY(i)) / height)
    const f = g.attributes.normal.getZ(i) > 0.2 ? 1.18 : 0.485
    col.push(f, f, f)
  }
  g.translate(dx - width / 2, dy - w.fh / 2, z - depth / 2)
  const sideStone = w.id >= 1528 && w.id <= 1532
  if (w.id !== 1453 && !sideStone) g.clearGroups()
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  const dec = mat({ map: photo, vertexColors: true })
  const m = add(
    parent,
    g,
    w.id === 1453 || sideStone ? [dec, mat({ color: w.id === 1532 ? 0x756d60 : 0xb3a58d })] : dec,
    0,
    0,
    0,
  )
  m.userData.art = w.id
  return m
}
function rect(a, b) {
  const q = new T.Shape()
  q.moveTo(0, 0)
  q.lineTo(a, 0)
  q.lineTo(a, b)
  q.lineTo(0, b)
  q.closePath()
  return q
}
export function lowerObject(s, w, texture) {
  if (w.id >= 1533 && w.id <= 1549) return viscontiObject(s, w, texture)
  if (w.id >= 1528 && w.id <= 1532) {
    const { fw: a, fh: b } = w
    const outline = {
      1528: [
        [0, 0],
        [1, 0],
        [0.982, 0.56],
        [0.927, 0.639],
        [0.604, 0.801],
        [0.398, 0.985],
        [0.33, 1],
        [0, 1],
      ],
      1529: [
        [0, 0],
        [0.358, 0],
        [0.485, 0.22],
        [0.609, 0.03],
        [0.678, 0],
        [1, 0],
        [1, 0.894],
        [0.934, 0.866],
        [0.524, 1],
        [0.116, 0.883],
        [0, 0.886],
      ],
      1530: [
        [0, 0],
        [0.968, 0],
        [1, 0.039],
        [1, 0.974],
        [0.955, 0.97],
        [0.901, 0.999],
        [0, 1],
      ],
      1531: [
        [0.06, 0],
        [1, 0],
        [0.968, 1],
        [0.017, 0.983],
        [0, 0.9],
        [0.047, 0.071],
      ],
    }[w.id]
    const shape = outline ? new T.Shape(outline.map(([x, y]) => new T.Vector2(x * a, y * b))) : rect(a, b)
    const bounds = {
      1528: [0.298, 0.093, 0.863, 0.9],
      1529: [0.05, 0.14, 0.919, 0.695],
      1530: [0.168, 0.146, 0.824, 0.893],
      1531: [0.133, 0.091, 0.844, 0.924],
      1532: [0.209, 0.044, 0.821, 0.948],
    }
    const g = group(s, w.x, w.y, w.z, w.angle)
    return piece(g, w, texture('/art/' + w.id + 's.jpg', 1320), shape, w.depth, a, b, bounds[w.id])
  }

  if (w.id === 1501) {
    // RF 3015. Keep the wellhead hollow. Each side has its own plate.
    const g = group(s, w.x, w.y, w.z, w.angle)
    const faces = [
      [1, 0.194, 0.232, 0.797, 0.887],
      [4, 0.192, 0.224, 0.794, 0.892],
      [3, 0.211, 0.231, 0.779, 0.894],
      [2, 0.193, 0.224, 0.789, 0.893],
    ]
    return faces.map(([n, ...crop], j) => {
      const width = j % 2 ? w.depth - 0.176 : w.width,
        depth = j % 2 ? w.width : w.depth
      const side = group(g, 0, 0, 0, j * E)
      return piece(
        side,
        w,
        texture('/views/' + w.ark + '-' + n + '.jpg', 840),
        rect(width, w.fh),
        0.088,
        width,
        w.fh,
        crop,
        0,
        depth / 2 - 0.044,
      )
    })
  }
  if (!crops[w.id]) return sculptureMesh(s, w.id === 1500 ? { ...w, depth: 0.06 } : w, texture)
  const g = group(s, w.x, w.y, w.z, w.angle),
    a = w.fw,
    b = w.fh
  const photo = texture('/art/' + w.id + 's.jpg', w.id === 1454 || w.id === 1458 ? 1500 : 1024)
  const draw = (shape, d = w.depth, h = b, y = 0) => piece(g, w, photo, shape, d, a, h, crops[w.id], y)
  if (w.id === 1502) {
    // Turn the portrait image within its face before laying the slab flat.
    const bed = group(g, 0, 0, 0)
    bed.rotation.set(-pi / 2, 0, pi / 2)
    return piece(
      bed,
      { ...w, fh: w.height },
      photo,
      rect(w.width, w.height),
      w.depth,
      w.width,
      w.height,
      crops[w.id],
    )
  }
  if (w.id === 1453) {
    const q = new T.Shape()
    q.absarc(a / 2, a / 2, a / 2, 0, 2 * pi, false)
    return draw(q)
  }
  if (w.id === 1454) {
    const h = b - 0.402,
      q = new T.Shape()
    q.moveTo(0, 0)
    q.lineTo(a, 0)
    q.lineTo(a, h - 1.19)
    q.bezierCurveTo(a, h - 0.623, a * 0.75, h - 0.098, a * 0.564, h - 0.078)
    q.quadraticCurveTo(a / 2, h + 0.075, a * 0.436, h - 0.078)
    q.bezierCurveTo(a * 0.25, h - 0.098, 0, h - 0.623, 0, h - 1.19)
    q.closePath()
    return [
      draw(q, 0.209, h, 0.402),
      piece(
        g,
        w,
        photo,
        rect(0.69, 0.362),
        0.098,
        0.69,
        0.362,
        [499 / 1017, 1237 / 1500, 724 / 1017, 1352 / 1500],
        0.003,
        0.074,
        0.32,
      ),
    ]
  }
  if (w.id === 1458) {
    const q = new T.Shape()
    q.moveTo(0, 0)
    q.lineTo(0.446, 0)
    q.lineTo(0.446, 2.016)
    q.bezierCurveTo(0.446, 2.276, 1.844, 2.276, 1.844, 2.016)
    q.lineTo(1.844, 0)
    q.lineTo(a, 0)
    q.lineTo(a, b)
    q.lineTo(0, b)
    q.closePath()
    return draw(q)
  }
  if (w.id === 1484) {
    const q = rect(a, b),
      hole = new T.Path()
    hole.moveTo(0.819, 0.117)
    hole.lineTo(0.819, 0.687)
    hole.lineTo(1.297, 0.687)
    hole.lineTo(1.297, 0.117)
    hole.closePath()
    q.holes.push(hole)
    return [
      draw(q),
      piece(
        g,
        w,
        photo,
        rect(0.488, 0.58),
        0.052,
        0.488,
        0.58,
        [0.4, 0.278, 0.611, 0.728],
        0.111,
        -0.166,
        0.008,
      ),
    ]
  }
  return draw(rect(a, b))
}
