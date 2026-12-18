import * as T from 'three'
import { group, add, box, plane, post, mat, colored } from '../../core/scene.js'
import { axis, globalPoint } from './grande.js'
import { exhibits } from '../../catalog/gallery.js'
export { barrel, arch, marble, finish, shaft, seat }
const pi = Math.PI
const ivory = 0xecdcca,
  ochre = 0xac803e
const piers = [-26.1, -20.8, -15.46, 10.6, 15.84, 23.95, 27.3]
// Surface coordinates are local to the gallery. Soft lighting stays within
// this bay, independent of the adjoining rooms and their lighting rigs.
function finish(body, uniforms = {}) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    vertexShader: `
 varying vec2 st; varying vec3 p,n,v;
 void main(){st=uv;p=position;n=normalize(normalMatrix*normal);
 vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;
 gl_Position=projectionMatrix*q;}`,
    fragmentShader: `
 varying vec2 st;varying vec3 p,n,v;
 float grain(vec2 q){return fract(sin(dot(q,vec2(41.173,61.327)))*6437.09);}
 float noise(vec2 q){vec2 f=fract(q);f=f*f*(3.-2.*f);q=floor(q);
 return mix(mix(grain(q),grain(q+vec2(1.,0.)),f.x),mix(grain(q+vec2(0.,1.)),grain(q+1.),f.x),f.y);}
 float patina(vec2 q){return .52*noise(q)+.25*noise(q*2.32)+.14*noise(q*5.8)+.09*noise(q*13.);}
 float joint(float q,float h){return 1.-smoothstep(h,h+max(.002,fwidth(q)*.86),abs(fract(q+.5)-.5));}
 ${body}`,
  })
}
function marble(light = false) {
  return finish(`void main(){
 vec2 q=vec2(p.x+p.z*.76,p.y);
 float a=patina(q*5.),b=patina(q*12.+a);
 float vein=abs(sin(4.*q.y+q.x*6.+a*8.+b*3.));
 float bright=1.-smoothstep(.03,.155+fwidth(vein),vein);
 float nx=dot(normalize(n),normalize(v));
 float l=.72+.20*abs(nx)+.19*max(0.,n.x)+.13*max(0.,n.y);
 vec3 col=mix(${light ? 'vec3(.72,.594,.51),vec3(1.,.949,.871)' : 'vec3(.245,.157,.132),vec3(.557,.391,.308)'},a*.55+b*.59);
 col+=bright*${light ? '.09' : '.17'}+pow(abs(nx),38.)*.056;
 gl_FragColor=vec4(col*l,1.);}`)
}
// Luminous barrel of transverse panes, with a wider, opaque springing.
function barrel(g, span = 63.3) {
  const glass = finish(`void main(){
 float a=p.x,t=(st.y-.5)*14.93;
 float arc=abs(t),e=abs(fract((a+5.275)/10.55)-.5)*10.55;
 float q=t/.658,beam=joint(q,.014),r=a/.843;
 float bar=max(beam,joint(r,.018));
 vec3 sky=mix(vec3(.993,.989,.923),vec3(.73,.822,.851),.14+.4*abs(t)/4.+.19*noise(vec2(a,t)*.66));
 sky+=.052*grain(floor(vec2(q,r)));
 sky-=.08*joint(q*.5,.041)+.036*joint(r*.5,.03);
 sky=mix(sky,vec3(.53,.515,.464),bar*.88);
 float b=max(arc-4.1,e-4.67);
 vec3 stone=vec3(.974,.907,.809)*(.97-.29*smoothstep(4.,7.75,arc)+.024*noise(vec2(a,t)*3.));
 if(b>0.)sky=stone*(.94-.18*exp(-8.*b));
 if(abs(b)<.081||abs(b-.215)<.021)sky=vec3(.61,.505,.335);
 if(abs(b-.123)<.025)sky=vec3(1.,.972,.901);
 gl_FragColor=vec4(sky,1.);}`)
  const surface = new T.PlaneGeometry(span, 1, 1, 80)
  const a = surface.attributes.position
  for (let j = 0; j < a.count; j++) {
    const b = pi * a.getY(j)
    a.setXYZ(j, a.getX(j), 5.94 + 3.62 * Math.cos(b), 4.81 * Math.sin(b))
  }
  surface.computeVertexNormals()
  add(g, surface, glass)
}
function arch(g, x) {
  // Lower edges sit on the column capitals. Recessed coffers on the soffit.
  const vault = group(g, x, 0, 0)
  for (let j = 0; j < 44; j++) {
    const t = pi * ((j + 0.5) / 44 - 0.5)
    const r = group(vault, 0, 5.92 + 3.31 * Math.cos(t), 3.44 * Math.sin(t))
    r.rotation.x = t
    box(r, 0, 0.117, 0, 1.28, 0.56, 0.262, 0xe9dccb)
    box(r, 0, -0.173, 0, 1.047, 0.035, 0.253, 0xb9a795)
    if (j % 2 === 0) {
      box(r, 0, -0.193, 0.114, 0.874, 0.018, 0.399, 0xe2d6c3)
      box(r, 0, -0.205, 0.114, 0.746, 0.018, 0.28, 0xd1bfad)
    }
    for (const k of [-1, 1]) {
      box(r, k * 0.657, -0.104, 0, 0.089, 0.19, 0.26, 0xb49455)
      box(r, k * 0.713, 0.046, 0, 0.045, 0.115, 0.268, 0xfff1db)
      box(r, k * 0.73, 0.267, 0, 0.064, 0.048, 0.277, 0xb38e43)
    }
  }
  // Fill the two haunches behind the mouldings.
  const sh = new T.Shape()
  sh.moveTo(-4.82, 5.83)
  sh.lineTo(-4.82, 9.65)
  sh.lineTo(4.82, 9.65)
  sh.lineTo(4.82, 5.83)
  for (let j = 0; j <= 56; j++) {
    const a = (pi * j) / 56
    sh.lineTo(3.41 * Math.cos(a), 5.86 + 3.32 * Math.sin(a))
  }
  sh.closePath()
  const plate = new T.ShapeGeometry(sh)
  for (const k of [-1, 1])
    add(vault, plate, mat({ side: T.DoubleSide, color: 0xe9decf }), k * 0.615, 0, 0, pi / 2)
}
function shaft(g, x, z, stone) {
  const k = Math.sign(z)
  add(g, new T.CylinderGeometry(0.266, 0.318, 4.23, 36), stone, x, 3.355, z)
  for (const [y, r, h, c] of [
    [1.195, 0.389, 0.08, ochre],
    [1.27, 0.35, 0.079, 0xe4bf79],
    [1.332, 0.321, 0.035, 0x95733e],
    [5.39, 0.299, 0.073, 0xdcac5f],
    [5.53, 0.36, 0.19, 0x957337],
  ]) {
    post(g, x, y, z, r, h, c)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6,
      t = group(g, x + 0.317 * Math.sin(a), 5.54, z + 0.317 * Math.cos(a), a)
    box(t, 0, 0, 0, 0.108, 0.241, 0.079, i % 2 ? 0xb78b43 : 0xe2bf78).rotation.x = 0.43
  }
  for (const [y, w, h, d, c] of [
    [0.54, 1.31, 1.08, 1.65, 0x9c7965],
    [1.1, 1.42, 0.09, 1.73, ivory],
    [5.716, 1.22, 0.15, 1.7, 0xa89577],
    [5.845, 1.41, 0.134, 1.84, ivory],
    [6.01, 1.23, 0.2, 1.78, 0x785848],
    [6.157, 1.44, 0.072, 1.96, ochre],
  ]) {
    if (y < 1) add(g, new T.BoxGeometry(w, h, d), stone, x, y, 3.99 * k)
    else box(g, x, y, 3.99 * k, w, h, d, c)
  }
}
function hangings(g, k, light, stone, wall) {
  const p = group(g, 0, 0, k * axis.half, k > 0 ? pi : 0)
  // West and east returns stop short of the 713 and 711 portals.
  const end = k > 0 ? 31.51 : 29.96
  add(p, plane(2 * end, 5.98), wall, 0, 2.99, 0)
  add(p, new T.BoxGeometry(end * 2, 0.675, 0.13), stone, 0, 0.34, 0.008)
  for (const [y, d, h, c] of [
    [0.059, 0.152, 0.118, 0x7c5944],
    [0.695, 0.159, 0.045, ivory],
    [5.31, 0.101, 0.069, 0xab8e60],
    [5.4, 0.18, 0.098, 0xf6f0db],
    [5.493, 0.16, 0.058, ochre],
    [5.648, 0.225, 0.236, ivory],
    [5.82, 0.31, 0.113, 0xbaa17d],
    [5.948, 0.397, 0.143, ivory],
  ])
    box(p, 0, y, 0, end * 2, h, d, c)
  for (const a of [-10.42, 0, 10.6, 15.84, 23.95, 27.3, -15.46, -20.8, -26.1]) {
    const t = group(p, -k * a, 0, 0.04)
    add(t, new T.BoxGeometry(1.22, 4.59, 0.097), light, 0, 2.986, 0)
    for (const d of [-1, 1]) {
      add(t, new T.BoxGeometry(0.175, 4.47, 0.153), light, d * 0.666, 2.97, 0.098)
      for (const y of [0.78, 5.109, 5.199]) box(t, d * 0.666, y, 0.119, 0.239, 0.075, 0.211, ochre)
    }
    if (a === 0) {
      const niche = new T.Shape()
      niche.moveTo(-0.499, 1.08)
      niche.lineTo(-0.499, 3.18)
      niche.absarc(0, 3.18, 0.499, pi, 0, true)
      niche.lineTo(0.499, 1.08)
      niche.closePath()
      const concave = new T.ShapeGeometry(niche, 24)
      add(
        t,
        concave,
        finish(
          `void main(){gl_FragColor=vec4(vec3(.73,.637,.529)*(.97+.16*cos(5.5*p.x)-.17*smoothstep(2.3,3.6,p.y)),1.);}`,
        ),
        0,
        0,
        0.057,
      )
      box(t, 0, 0.885, 0.146, 1.35, 0.392, 0.359, 0xdfd2bc)
      box(t, 0, 1.087, 0.159, 1.42, 0.057, 0.424, 0xfff6e1)
    }
  }
  for (const w of exhibits.filter((w) => w.grande === (k > 0 ? 'S' : 'N'))) {
    const a = ((w.x - axis.x) * Math.cos(axis.angle) - (w.z - axis.z) * Math.sin(axis.angle)) * -k
    const top = w.y + w.fh * 0.5
    for (const d of [-1, 1])
      box(p, a + d * w.fw * 0.326, (top + 5.338) / 2, 0.014, 0.005, 5.338 - top, 0.006, 0x675b4a)
  }
  // The low cord and its brass feet stop at each architectural break.
  for (const [x0, x1] of [
    [-14.38, -0.85],
    [0.85, 9.58],
    [16.84, 22.91],
    [24.78, 26.55],
    [28.18, 29.95],
  ]) {
    const a = (-k * (x0 + x1)) / 2,
      len = x1 - x0
    box(p, a, 0.468, 0.81, len, 0.011, 0.013, 0xc2b59d)
    const count = Math.ceil(len / 2.74)
    for (let j = 0; j <= count; j++) {
      const x = a + len * (j / count - 0.5)
      post(p, x, 0.227, 0.81, 0.012, 0.461, 0xc9b99b)
      post(p, x, 0.012, 0.81, 0.087, 0.024, 0xb8a57e)
    }
  }
}
function seat(g, x) {
  const p = group(g, x, 0, 0)
  const leather =
    finish(`void main(){vec3 d=normalize(n);float t=.31+.16*max(d.y,0.)+.16*pow(max(dot(d,normalize(v)),0.),7.)+.02*noise(st*140.);
 float seam=joint(st.x*12.,.013);gl_FragColor=vec4(vec3(.957,.912,.868)*t*(1.-.26*seam),1.);}`)
  const profile = [
    [0.001, 0.038],
    [1.21, 0.038],
    [1.355, 0.139],
    [1.413, 0.303],
    [1.367, 0.431],
    [1.236, 0.495],
    [0.803, 0.493],
    [0.749, 0.508],
    [0.601, 0.724],
    [0.497, 0.779],
    [0.001, 0.783],
  ]
  add(
    p,
    new T.LatheGeometry(
      profile.map((a) => new T.Vector2(...a)),
      60,
    ),
    leather,
  ).scale.x = 0.733
}
export function grandeRoom(s, cuts) {
  const g = group(s, axis.x, 0, axis.z, axis.angle)
  const stone = marble(),
    light = marble(true)
  function cut(x, z, a, b) {
    cuts.push([...globalPoint(x, z), a, b])
  }
  const wall = finish(`void main(){
 float y=p.y+2.99;
 float dirt=patina(p.xy*2.75)*.042;
 float fade=.86+.07*cos(p.x*.743)+.088*exp(-.74*(y-3.)*(y-3.));
 float ao=1.-.16*exp(-3.*abs(y-.71))-.29*exp(-4.*abs(5.333-y));
 vec3 tint=vec3(.872,.814,.737);
 gl_FragColor=vec4(tint*(fade+dirt+.024*noise(p.xy*132.))*ao,1.);}`)
  barrel(g)
  for (const a of piers) {
    arch(g, a)
    for (const k of [-1, 1]) {
      shaft(g, a, k * 3.47, stone)
      cut(a, k * 3.99, 0.71, 0.88)
    }
  }
  for (const k of [-1, 1]) {
    hangings(g, k, light, stone, wall)
    for (const [a, b] of [
      [-14.38, -0.85],
      [0.85, 9.58],
      [16.84, 22.91],
      [24.78, 26.55],
      [28.18, 29.95],
    ])
      cut((a + b) / 2, k * 3.94, (b - a) / 2, 0.048 + (b - a) * 0.0115)
    cut(0, 4.56 * k, 0.72, 0.246)
  }
  for (const x of [-18.11, 19.91]) {
    seat(g, x)
    cut(x, 0, 0.955, 1.34)
  }
  // The 2013 photograph shows a low perimeter barrier on the platform.
  cut(0, 0, 0.887, 1.83)
}
// The two photographs have different viewpoints and share one slate, one ARK.
export function david(p, w, texture) {
  const g = group(p, w.x, 0, w.z, w.angle)
  const gilding = finish(`void main(){
 vec3 r=reflect(-normalize(v),normalize(n));
 float band=abs(sin(5.*r.y+.84*cos(r.x*8.)+r.z));
 vec3 gold=mix(vec3(.35,.206,.089),vec3(.875,.657,.281),.09+.66*band+.12*grain(st*.24));
 gold+=.23*pow(band,19.)*vec3(1.,.937,.679);
 gl_FragColor=vec4(gold*(.907+.09*noise(st*46.)),1.);}`)
  const platform = add(g, new T.CylinderGeometry(1, 1, 0.049, 72), mat({ color: 0xc4a36c }), 0, 0.026, 0)
  platform.scale.set(1.96, 1, 0.93)
  const shadow = finish(
    `void main(){float d=length(p.xy*vec2(1.,1.36));gl_FragColor=vec4(.087,.044,.018,.65*(1.-smoothstep(.21,.9,d)));}`,
  )
  shadow.transparent = true
  shadow.depthWrite = false
  add(g, plane(2, 1.65), shadow, 0, 0.053, 0).rotation.x = -pi / 2
  const foot = [
    [0, 0.056],
    [0.45, 0.056],
    [0.46, 0.096],
    [0.425, 0.121],
    [0.411, 0.173],
    [0.44, 0.211],
    [0.398, 0.225],
    [0.307, 0.24],
    [0.278, 0.315],
    [0.313, 0.379],
    [0.282, 0.448],
    [0.203, 0.488],
    [0.174, 0.609],
    [0.232, 0.711],
    [0.26, 0.777],
    [0.218, 0.86],
    [0.233, 0.989],
    [0.398, 1.082],
    [0.423, 1.116],
    [0.408, 1.164],
    [0.426, 1.197],
    [0, 1.197],
  ]
  add(
    g,
    new T.LatheGeometry(
      foot.map((a) => new T.Vector2(...a)),
      64,
    ),
    gilding,
  )
  // Counter-curved scrolls around a waisted gilt stem.
  for (let j = 0; j < 8; j++) {
    const arm = group(g, 0, 0, 0, (pi * j) / 4)
    const profile = [
      [0.235, 0.307],
      [0.352, 0.348],
      [0.32, 0.416],
      [0.237, 0.411],
      [0.166, 0.551],
      [0.255, 0.752],
      [0.417, 0.857],
      [0.458, 0.977],
      [0.398, 1.043],
      [0.32, 1.011],
      [0.341, 0.927],
      [0.381, 0.948],
    ]
    for (const [z, r] of [
      [0, 0.051],
      [0.052, 0.014],
      [-0.052, 0.014],
    ]) {
      const curve = new T.CatmullRomCurve3(profile.map(([x, y]) => new T.Vector3(x, y, z)))
      add(arm, new T.TubeGeometry(curve, 44, r, 9, false), gilding)
    }
    const leaf = add(arm, new T.SphereGeometry(1, 12, 10), gilding, 0.293, 0.715, 0)
    leaf.scale.set(0.056, 0.174, 0.091)
    leaf.rotation.z = -0.7
  }
  box(g, 0, w.y, 0, w.fw - 0.04, w.fh - 0.04, 0.103, 0x37281b)
  for (const side of [-1, 1]) {
    for (const z of [-0.76, 0.76]) {
      post(g, 1.668 * side, 0.144, z, 0.012, 0.2, 0xa29076)
    }
    box(g, 0, 0.234, side * 0.76, 3.39, 0.019, 0.019, 0xa79578)
    box(g, 1.67 * side, 0.234, 0, 0.019, 0.019, 1.52, 0x9f9075)
  }
  return ['', 'r'].map((suffix, i) => {
    const front = group(g, 0, w.y, 0, pi * i)
    for (const [inset, r, d, c] of [
      [0.087, 0.16, 0.056, 0xa47b45],
      [0.161, 0.026, 0.079, 0xe2c388],
      [0.024, 0.033, 0.095, 0xc99858],
      [0.136, 0.013, 0.104, 0x76512c],
      [0.052, 0.009, 0.098, 0x644528],
    ]) {
      for (const k of [-1, 1]) {
        box(front, 0, k * (w.height / 2 + inset), d, w.width + 2 * inset + r, r, 0.053, c)
        box(front, k * (w.width / 2 + inset), 0, d, r, w.height + 2 * inset - r, 0.053, c)
      }
    }
    for (let k = 0; k < 4; k++) {
      const rail = group(front, 0, 0, 0)
      rail.rotation.z = (k * pi) / 2
      const len = (k % 2 ? w.height : w.width) + 0.192,
        offset = (k % 2 ? w.width : w.height) / 2 + 0.09
      const strip = finish(`void main(){
 vec2 q=vec2(p.x*26.,p.y*14.);
 float bead=1.-smoothstep(.23,.48,length(vec2(fract(q.x)-.5,q.y)));
 float h=.68+.23*bead+.08*cos(6.28*q.x+q.y*3.)+.125*cos(q.y*11.);
 gl_FragColor=vec4(vec3(1.,.798,.468)*h,1.);}`)
      add(rail, plane(len, 0.069), strip, 0, offset, 0.1)
    }
    const face = add(
      front,
      plane(w.width, w.height),
      mat({ map: texture('/art/' + w.id + suffix + 's.jpg') }),
      0,
      0,
      0.087,
    )
    face.userData.art = w.id
    face.userData.verso = !!i
    return face
  })
}
