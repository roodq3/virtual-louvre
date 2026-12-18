import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add, box, group, batch, plane } from '../../core/scene.js'
import { origin, bay, span, row, length, bases, obstacles, flanks, basin, stand, screen } from './manege.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'

const pi = Math.PI,
  half = pi / 2,
  H = 6.18
const block = (g, m, x, y, z, w, h, d) => add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
const shaft = (g, m, x, y, z, a, b, h, n = 32) => add(g, new T.CylinderGeometry(a, b, h, n), m, x, y, z)
const vertexShader = `
varying vec3 v,normalW;
varying vec2 st;
void main(){st=uv;normalW=mat3(modelMatrix)*normal;
 vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
 v=pos-vec3(346.515,0.,238.745);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
function shader(code, uniforms) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    vertexShader,
    fragmentShader: `
 varying vec2 st; varying vec3 v,normalW;
 uniform sampler2D stone,plate;uniform float type;
 float sq(float x){return x*x;}
 float hash(vec2 p){return fract(sin(dot(p,vec2(13.9,47.124)))*3731.124);}
 void main(){
 vec3 N=normalize(normalW);
 vec3 V=normalize(cameraPosition-vec3(346.515,0.,238.745)-v);
 vec3 c;
 ${code}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
const finish = `
 vec2 p=vec2(v.x+v.z,v.y);
 float grain=texture2D(stone,p*.517).r;
 float d=mod(v.z,5.28667)-2.64333;
 float windowLight=exp(-.48*d*d);
 float lit=.58+.38*smoothstep(0.,1.9,v.y)+.4*windowLight;
 float form=.791+.214*N.y+.216*N.x*sign(v.x)+.122*N.z;
 if(type==1.){
   float a=pow(abs(dot(normalize(vec3(.89,.06,.46)),N)),9.);
   lit*=.705+.19*N.x+.207*abs(N.z)+.27*a;
   lit+=.48*exp(-1.6*sq(v.y-4.8))+.33*exp(-2.*sq(v.y-.41));
 }
 float joint=smoothstep(.494,.498,abs(fract(v.y/.685)-.5));
 c=vec3(.706,.572,.417)*form*lit*(.677+.688*grain-.092*joint);
 if(type==2.){
   float l=smoothstep(.987,1.,sin(p.y*28.+3.4*p.x+grain*19.));
   float w=pow(1.-abs(dot(V,N)),4.);
   c=vec3(.034,.018,.016)*(.27+grain*grain*3.9+l)*(.84+.25*N.x+.55*N.y);
   c+=vec3(.067,.076,.083)*(w+.19*windowLight);
 }
 if(type==3.)c=vec3(.69,.614,.533)*(.66+.38*grain)*(.81+.18*N.y+.19*N.x+.22*windowLight);
 if(type==4.){
  float a=length(vec2((st.x-.5)*2.,max(0.,(st.y-.785)*4.651)));
  if(a>1.)discard;
  vec2 cell=vec2(st.x*14.,st.y*37.);
  float grid=step(.463,max(abs(fract(cell.x)-.5),abs(fract(cell.y)-.5)));
  float bar=step(.484,abs(fract(st.x*2.)-.5))+step(.49,abs(fract(st.y*3.)-.5));
  c=vec3(.856,.913,1.)*(1.42-.386*a+.084*hash(floor(cell))-.235*grid);
  if(bar>.1||a>.968)c=vec3(.105,.065,.04);
 }
`
const stoneArch = `
 vec2 q=abs(2.*st-1.);
 float h=max(q.x,q.y);
 vec2 b=vec2(max(q.y,q.x),min(q.y,q.x));
 vec2 cell=vec2(b.x*15.,(st.x<st.y?1.:-1.)*b.y*42.);
 cell.x+=.5*mod(floor(cell.y),2.);
 vec2 aa=fwidth(cell);
 vec2 dist=abs(fract(cell)-.5);
 vec2 mortar=smoothstep(vec2(.419,.362)-.27*aa,vec2(.457,.433)+.33*aa,dist);
 float grain=texture2D(stone,v.xz*.69).r;
 float stepped=.268+.123*floor(max(0.,b.x-.235)/.192);
 float wall=step(.245,b.x)*step(b.y,stepped)*step(.029,b.x-b.y);
 float light=.674+.135*abs(N.y)+.101*N.x+.079*cos(v.z*.81);
 float rim=smoothstep(.90,.966,h);
 c=vec3(.796,.633,.456)*(.76+.41*grain)*light;
 vec3 red=vec3(.195,.081,.049)*(.735+hash(floor(cell))*.493)*light;
 c=mix(c,mix(red,c*.884,max(mortar.x,mortar.y)),wall);
 if(h<.27){
  vec2 p=.474+vec2(.338,.476)*(st-.5);
  vec3 boss=texture2D(plate,vec2(p.x,p.y-.025)).rgb;
  c=mix(c,boss*1.46,1.-smoothstep(.244,.27,h));
 }
 c*=1.-.41*rim;
`
const crown = `
 vec2 p=vec2(fract(st.x*4.),st.y);
 float k=.5-abs(p.x-.5);
 vec2 uv=type==0.?vec2(.487+.34*(p.x-.5),.386+.33*p.y):vec2(.402+.31*(p.x-.5),.32+.335*p.y);
 vec3 detail=texture2D(plate,uv).rgb;
 vec3 limestone=vec3(.57,.44,.327)*(.77+.278*N.x+.23*N.z);
 c=mix(limestone,detail*1.29,smoothstep(.0,.11,k)*.92);
 c*=.89+.39*sin(3.141593*st.y)+.086*N.z;
`
const bands = `
 vec2 tile=vec2(st.x*13.,st.y);
 float rim=abs(st.y-.5);
 vec3 carved=texture2D(plate,vec2(.302+.38*fract(st.x*2.),.881+.115*(st.y-.5))).rgb;
 c=mix(vec3(.61,.46,.321),carved*1.61,smoothstep(.05,.24,fract(tile.x))*(1.-smoothstep(.26,.49,rim)));
 if(rim>.47||fract(tile.x)<.027)c*=.65;
`
function materials(tex) {
  const stone = { value: tex('/textures/plaster.jpg') },
    plate = { value: tex('/rooms/manege12.jpg') }
  const finishAt = (n) => shader(finish, { stone, type: { value: n } })
  return {
    wall: finishAt(0),
    shaft: finishAt(1),
    marble: finishAt(2),
    plaster: finishAt(3),
    light: finishAt(4),
    roof: shader(stoneArch, { stone, plate }),
    band: shader(bands, { plate }),
    capitals: [20, 30].map((x, i) =>
      shader(crown, { plate: { value: tex('/rooms/manegeCapital' + x + '.jpg') }, type: { value: i } }),
    ),
  }
}
// A groin vault is the upper intersection of two perpendicular arches.
function patch(nx, ny, point) {
  const g = new T.PlaneGeometry(1, 1, nx, ny),
    p = g.attributes.position,
    t = g.attributes.uv
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...point(t.getX(i), t.getY(i)))
  g.computeVertexNormals()
  return g
}
function arch(g, m, x, z, w, rise, angle = 0, bottom = H, width = 0.526) {
  const geo = patch(48, 2, (u, v) => [
    -w * 0.5 * Math.cos(pi * u),
    rise * Math.sin(pi * u),
    width * (v - 0.5),
  ])
  add(g, geo, m, x, bottom, z, angle)
}
function vaults(g, m) {
  for (const [cx, w, h] of [
    [0, row * 2, 2.958],
    [-(row + span / 2) / 2, span / 2 - row, 2.958],
    [(row + span / 2) / 2, span / 2 - row, 2.958],
  ]) {
    for (let b = 0; b < 6; b++) {
      const vault = patch(32, 32, (u, v) => {
        const a = 2 * u - 1,
          c = 2 * v - 1
        return [w * a * 0.5, h * Math.sqrt(1 - Math.min(c * c, a * a)), c * bay * 0.5]
      })
      add(g, vault, m.roof, cx, H, (b + 0.5) * bay)
    }
    for (let j = 0; j <= 6; j++) arch(g, m.band, cx, j * bay, w, h - 0.079)
  }
  for (let b = 0; b < 6; b++)
    for (const s of [-1, 1]) {
      arch(g, m.band, s * row, (b + 0.5) * bay, bay, 2.535, half)
      if (b % 2 === 0) {
        const x = s * 3.98,
          z = bay * (b + 0.79)
        box(g, x, 5.78, z, 0.763, 0.134, 0.91, 0x776b59)
        shaft(g, m.shaft, x, 6.923, z, 0.023, 0.023, 2.27, 8)
        for (const a of [-0.211, 0, 0.211])
          for (const d of [-0.299, 0.299]) box(g, x + a, 5.704, z + d, 0.127, 0.018, 0.127, 0xfff5cc)
      }
    }
}
function supports(g, m) {
  for (const side of [-1, 1]) {
    for (let i = 1; i < 6; i++) {
      const x = side * row,
        z = i * bay
      shaft(g, m.shaft, x, 2.727, z, 0.402, 0.446, 5.01, 48)
      for (const [y, r, h, n] of [
        [0.116, 0.635, 0.232, 8],
        [0.248, 0.564, 0.043],
        [0.306, 0.523, 0.073],
        [0.364, 0.472, 0.046],
        [5.016, 0.432, 0.052],
        [5.079, 0.449, 0.062],
      ])
        shaft(g, m.shaft, x, y, z, r, r, h, n)
      const capital = patch(80, 14, (u, v) => {
        const a = 2 * pi * u + pi / 4
        const square = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))
        const r =
          0.444 +
          0.239 * v +
          0.049 * Math.sin(pi * v) +
          (0.085 + 0.38 * v) * (square - 1) +
          0.051 * Math.sin(12 * a) * Math.sin(pi * v)
        return [r * Math.cos(a), v * 1.034, r * Math.sin(a)]
      })
      add(g, capital, m.capitals[(i + (side === 1 ? 1 : 0)) % 2], x, 5.105, z)
      block(g, m.wall, x, 6.135, z, 1.382, 0.158, 1.382)
      block(g, m.wall, x, 6.219, z, 1.474, 0.059, 1.474)
      for (const f of [-1, 1]) {
        block(g, m.wall, x + f * 0.5, 5.952, z, 0.119, 0.219, 1.245)
        block(g, m.wall, x, 6.006, z + f * 0.589, 1.183, 0.117, 0.127)
      }
    }
    const edge = side * (span / 2 - 0.128)
    for (let i = 0; i < 6; i++) {
      const z = bay * (i + 0.5)
      block(g, m.wall, edge, 4.728, z, 0.14, 9.456, bay + 0.001)
      const w = 2.589
      add(g, plane(w, 6.064), m.light, edge - side * 0.081, 3.958, z, -side * half)
      for (const s of [-1, 1])
        block(g, m.plaster, edge - side * 0.188, 3.358, z + s * (w / 2 + 0.064), 0.243, 4.94, 0.132)
      arch(g, m.wall, edge - side * 0.191, z, w + 0.243, 1.294, half, 5.698, 0.229)
      block(g, m.wall, edge - side * 0.223, 0.886, z, 0.421, 0.136, w + 0.447)
      if (i) {
        block(g, m.wall, edge - side * 0.107, 2.669, i * bay, 0.246, 5.338, 0.834)
        block(g, m.wall, edge - side * 0.197, 5.4, i * bay, 0.469, 0.141, 1.096)
        block(g, m.wall, edge - side * 0.305, 5.584, i * bay, 0.618, 0.223, 1.311)
        block(g, m.wall, edge - side * 0.326, 5.767, i * bay, 0.776, 0.124, 1.423)
      }
      block(g, m.shaft, edge - side * 0.093, 0.163, z, 0.148, 0.326, bay)
    }
  }
  for (const end of [0, length]) {
    const z = end === 0 ? 0.11 : end - 0.11
    for (const side of [-1, 1]) {
      block(g, m.wall, side * 5.437, 4.777, z, 6.199, 9.554, 0.158)
      block(g, m.plaster, side * 2.381, 2.665, z, 0.18, 5.33, 0.384)
    }
    if (end) block(g, m.wall, 0, 2.685, z, 4.728, 5.37, 0.15)
    block(g, m.wall, 0, 7.36, z, 4.753, 4.215, 0.181)
    block(g, m.plaster, 0, 5.27, z, 5.067, 0.178, 0.354)
  }
}
function displays(g, m) {
  for (const [id, x, z, h, a, , w, d] of bases) {
    const stand = group(g, x, 0, z, a)
    block(stand, m.marble, 0, h / 2, 0, w, h, d)
    box(stand, 0, 0.031, 0, w + 0.008, 0.062, d + 0.008, 0x2a211c)
    block(stand, m.marble, 0, h - 0.019, 0, w + 0.013, 0.038, d + 0.013)
    box(stand, 0, h - 0.054, d / 2 + 0.024, 0.277, 0.101, 0.009, 0xd1c9b9).rotation.x = -0.33
    for (let j = 0; j < 4; j++)
      box(
        stand,
        -0.016,
        h - 0.021 - 0.015 * j,
        d / 2 + 0.042 - 0.005 * j,
        j === 0 ? 0.119 : 0.191,
        0.004,
        0.003,
        0x756857,
      )
  }
  block(g, m.plaster, 0, 2.401, screen, 3.416, 4.802, 0.371)
  block(g, m.shaft, 0, 0.519, stand, 3.137, 1.038, 1.123)
  block(g, m.plaster, 0, 1.064, stand, 3.148, 0.048, 1.144)
  block(g, m.shaft, 0, 0.091, basin, 2.554, 0.183, 1.393)
  block(g, m.plaster, 0, 0.193, basin, 2.565, 0.019, 1.41)
  for (const s of [-1, 1]) {
    block(g, m.plaster, s * 5.86, 1.958, 10.6, 2.49, 3.916, 0.368)
    const x = s * 5.806,
      z = 6.051
    // Opaque well and balustrades retain the edge of the descending stair
    // without introducing a fictitious through route on the lower floor.
    box(g, x, 0.01, z, 2.085, 0.019, 8.537, 0x312b27)
    for (let j = 0; j < 19; j++) {
      const d = j / 18
      box(g, x, 0.026, z - 4.2 + 3.41 * d, 1.645, 0.024, 0.033, 0x998f7e)
    }
    for (const f of [-1, 1]) {
      block(g, m.plaster, x + f * 1.012, 0.499, z, 0.14, 0.998, 8.594)
      box(g, x + f * 1.012, 1.015, z, 0.15, 0.043, 8.612, 0xaea596)
      box(g, x + f * 0.872, 0.577, z - 2.352, 0.057, 0.06, 4.038, 0x3b3630).rotation.x = 0.252
    }
    for (const f of [-1, 1]) {
      const a = x + f * 0.791
      shaft(g, m.shaft, a, 0.481, z - 4.315, 0.026, 0.026, 0.962, 12)
      box(g, a, 0.983, z - 4.315, 0.211, 0.211, 0.035, 0x4d473e)
    }
    box(g, x, 0.867, z - 4.315, 1.6, 0.031, 0.026, 0x806c58)
  }
}
export function ridingHall(scene, cuts, tex) {
  const g = group(scene, origin[0], 0, origin[1]),
    m = materials(tex)
  cuts.push(...obstacles)
  supports(g, m)
  vaults(g, m)
  displays(g, m)
  // All surfaces are indexed and share attributes. Group by finish, keeping
  // individual collection meshes separate for picking and object inspection.
  batch(scene, Object.values(m).flat())
}
const porphyry = `
 vec2 p=vec2(v.x+v.z,v.y);
 float g=texture2D(stone,p*2.).r;
 float grain=mix(.645,1.26,g)+.22*hash(floor(p*380.));
 vec3 light=normalize(vec3(.6,.82,-.27));
 float sparkle=pow(max(0.,dot(reflect(-V,N),light)),32.);
 c=vec3(.097,.046,.042)*grain*(.742+.37*N.x+.512*N.y-.287*N.z)+.034*pow(1.-abs(dot(V,N)),3.)+.194*sparkle;
`
function bath() {
  // A deep oval container with a stepped rim, two circular handles and four
  // supports. Dimensions including feet are 2.31 × 1.125 × 1.14 m.
  const g = patch(84, 12, (u, v) => {
    const [r, y] = [
      [0.001, 0.227],
      [0.677, 0.224],
      [0.695, 0.26],
      [0.699, 0.29],
      [0.927, 1.025],
      [0.996, 1.058],
      [1, 1.114],
      [0.983, 1.14],
      [0.924, 1.14],
      [0.894, 1.097],
      [0.643, 0.352],
      [0.596, 0.328],
      [0.001, 0.328],
    ][Math.round(v * 12)]
    const a = u * 2 * pi,
      b = (t) => Math.sign(t) * Math.abs(t) ** 0.59
    return [b(Math.cos(a)) * 1.155 * r, y - 0.57, b(Math.sin(a)) * 0.5625 * r]
  })
  const parts = [g]
  for (const sign of [-1, 1]) {
    parts.push(new T.TorusGeometry(0.134, 0.027, 10, 42).translate(sign * 0.534, 0.251, 0.526))
    parts.push(new T.SphereGeometry(0.076, 16, 8).translate(sign * 0.534, 0.387, 0.502))
    for (const f of [-1, 1]) {
      const x = sign * 0.53,
        z = f * 0.284
      parts.push(new T.CylinderGeometry(0.12, 0.073, 0.181, 18).translate(x, -0.426, z))
      for (let i = -1; i <= 1; i++)
        parts.push(
          new T.SphereGeometry(0.057, 10, 8)
            .scale(0.87, 1, 1.546)
            .translate(x + i * 0.068, -0.512, z + f * 0.053),
        )
    }
  }
  return mergeGeometries(parts)
}
function twin() {
  const profile = [
    [0, 0],
    [0.22, 0],
    [0.22, 0.053],
    [0.211, 0.062],
    [0.195, 0.073],
    [0.205, 0.103],
    [0.17, 0.123],
    [0.166, 0.152],
    [0.154, 0.197],
    [0.155, 2.47],
    [0.174, 2.493],
    [0.19, 2.56],
    [0.197, 2.614],
    [0.207, 2.635],
    [0.204, 2.673],
    [0, 2.673],
  ]
  const parts = [
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y - 1.3625)),
      48,
    ),
    new T.BoxGeometry(0.55, 0.052, 0.41).translate(0, 1.3365, 0),
  ]
  for (let i = 0; i < 16; i++) {
    const a = (2 * pi * i) / 16
    parts.push(
      new T.SphereGeometry(0.04, 8, 6)
        .scale(0.75, 1.84, 0.75)
        .translate(0.18 * Math.sin(a), 1.215, 0.18 * Math.cos(a)),
    )
  }
  return mergeGeometries(parts)
}
export function manegeObject(scene, w, texture) {
  if (w.id !== 1428 && !w.pair) return sculptureMesh(scene, w, texture)
  const m = shader(porphyry, { stone: { value: texture('/textures/plaster.jpg') } })
  const dx = w.pair ? flanks[w.id - 1430] : 0
  const o = add(scene, w.pair ? twin() : bath(), m, w.x + dx, w.y, w.z, w.angle)
  // Both columns open the same two-record picker, in inventory order.
  o.userData.art = w.pair ? 1430 : w.id
  return o
}
export const manegeFloor = `
 if(level==0. && plan.x>519.9 && plan.x<546.3 && plan.y>367.3 && plan.y<416.1){
 vec2 q=p-vec2(346.515,238.745);
 vec2 tile=q/vec2(1.14,.758);
 vec2 d=abs(fract(tile)-.5);
 float joint=smoothstep(.494,.503,max(d.x,d.y));
 float grain=texture2D(stone,p*.3).r;
 float swatch=fract(sin(dot(floor(tile),vec2(8.7,53.8)))*4971.);
 float stripes=mod(q.y,5.28667)-2.64333;
 float days=exp(-.488*stripes*stripes);
 vec2 s=vec2(abs(q.x)-3.23,mod(q.y+2.64333,5.28667)-2.64333);
 float oc=length(s);
 float f=min(min(abs(q.y-7.14),abs(q.y-9.507)),min(abs(q.y-12.139),abs(q.y-14.943)));
 float plinth=length(vec2(q.x-2.851,f));
 plinth=min(plinth,length(q-vec2(-2.851,7.14)));
 float central=min(length(max(vec2(0.),abs(q-vec2(0.,14.16))-vec2(1.28,.696))),length(max(vec2(0.),abs(q-vec2(0.,17.47))-vec2(1.54,.56))));
 float ambient=(.63+.37*smoothstep(.46,1.33,oc))*(.37+.63*smoothstep(.35,.83,plinth))*(.4+.6*smoothstep(.0,.64,central));
 color=vec3(.685,.551,.418)*(.459+.199*grain+.088*swatch-.124*joint+.204*days);
 color+=gloss*vec3(.69,.795,.972)*(.069+.28*days);
 ao=ambient*(.71+.29*smoothstep(.02,1.13,8.57-abs(q.x)));
 }`
