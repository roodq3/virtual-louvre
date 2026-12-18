import * as T from 'three'
import { group, add, box, plane, post, mat, label } from '../../core/scene.js'
import { finish } from '../grande/grandeScene.js'
import { goyaPoint, goyaOrigin, goyaAngle, goyaChair, goyaReturn, goyaRails } from './goya.js'

const pi = Math.PI,
  H = 4.64,
  L = 19.115,
  W = 5.83

// Alternating parquet battens. Project the windows into the reflected eye ray,
// so the highlight moves across the polished boards when walking along the rail.
function boards(oak) {
  return finish(
    `
 uniform sampler2D oak;
 float fall(vec2 q){return exp(-dot(q,q));}
 void main(){
  vec2 q=vec2(p.x,-p.y);
  float lane=(q.y+.24)/.761;
  float vdir=2.*mod(floor(lane),2.)-1.;
  float plank=(q.x+abs(fract(lane*.5)-.5)*1.522)/.184;
  float seed=grain(floor(vec2(lane,plank)));
  vec2 uv=vec2(q.x-q.y*vdir,q.y+q.x*vdir)*vec2(.246,.42);
  vec2 du=dFdx(uv),dv=dFdy(uv);
  float fleck=textureGrad(oak,uv+seed,du,dv).r;
  float gap=max(joint(lane,.0009),joint(plank,.0048));
  float l=.865+.389*seed+.81*(fleck-.32)+.082*vdir;
  float seam=.155*gap+.048*joint(lane-.004,.002);
  vec3 wood=vec3(.489,.239,.123)*(l-seam)+vec3(.006,.015,.014)*seed;
  vec2 u=cameraPosition.xz-vec2(${goyaOrigin[0].toFixed(4)},${goyaOrigin[1].toFixed(4)});
  vec2 eye=mat2(.999803,.019864,-.019864,.999803)*u;
  vec2 d=q-eye;
  float gloss=clamp(1.-dot(normalize(v),n),.0,1.);
  float stepX=q.x+d.x*q.y/max(.25,-d.y);
  float light=(fall(vec2((stepX-6.2)*.89,.16*q.y))+.4*fall(vec2((stepX-.7)*.98,.22*q.y)))*smoothstep(.02,.53,-d.y);
  float refractance=.56+fleck*.74+.12*vdir;
  float beam=fall((q-vec2(6.22,.02))*vec2(.77,.64));
  vec2 ceiling=q+2.82*d;
  float strip=fall((ceiling-vec2(5.7,2.85))*vec2(.137,.54));
  wood+=refractance*(light*(.19+.45*gloss)*vec3(.76,.87,1.)+.18*beam+.13*strip+.11*gloss);
  float edge=min(min(q.x,19.115-q.x),min(q.y,5.83-q.y));
  float occ=fall((q-vec2(.915,.94))*vec2(2.3,2.48))+
      .86*fall(max(abs(q-vec2(7.11,5.1))-vec2(.395,.9),0.)*5.2);
  float rim=.21*exp(-max(0.,edge)*7.);
  if(q.x<10.54&&q.x>.61&&(q.x<5.5||q.x>6.87))rim+=.105*exp(-32.*abs(q.y-.62));
  if(q.y<4.28&&q.y>.56)rim+=.115*exp(-35.*abs(q.x-.695));
  gl_FragColor=vec4(wood*(1.-rim-.51*occ),1.);
 }`,
    { oak: { value: oak } },
  )
}
function wallMaterial() {
  return finish(`
 float glow(vec2 q){return exp(-dot(q,q));}
 void main(){
  float x=p.x,h=p.y;
  float top=4.64-h;
  float spot=glow(vec2((x-2.5)*.54,(h-4.21)*.61));
  float rhythm=glow(vec2((mod(x+2.14,4.98)-2.49)*.619,(h-3.81)*.7));
  float scatter=glow(vec2((x-6.25)*.694,(h-2.2)*.46));
  float reflection=pow(1.-abs(dot(n,normalize(v))),3.);
  float base=.93+.095*smoothstep(.1,2.75,h)-.168*exp(-h*2.81)-.24*exp(-9.*top);
  float grain=.049*(patina(p.xy*2.7)-.5)+.034*(noise(p.xy*247.)-.5);
  vec3 c=vec3(.219,.164,.108)*(base+grain)+vec3(.481,.297,.104)*spot+
    vec3(.126,.072,.018)*rhythm+vec3(.078,.089,.116)*scatter+.021*reflection;
  gl_FragColor=vec4(c,1.);
 }`)
}
function ceilingLight(g, x, z, len, angle, spots) {
  const rack = group(g, x, H - 0.028, z, angle)
  box(rack, 0, 0, 0, len, 0.048, 0.191, 0xbab2a7)
  box(rack, 0, -0.025, 0, len - 0.035, 0.009, 0.147, spots ? 0x92897b : 0xfff3cc)
  if (spots) {
    const count = Math.round(len / 0.243)
    for (let i = 0; i < count; i++) {
      const a = len * ((i + 0.5) / count - 0.5)
      post(rack, a, -0.031, 0, 0.066, 0.011, 0x625b54)
      post(rack, a, -0.039, 0, 0.049, 0.009, 0xfff2cf)
      add(rack, new T.CircleGeometry(0.036, 16), mat({ color: 0xfffdf1 }), a, -0.045, 0).rotation.x = pi / 2
    }
  } else add(rack, plane(len - 0.065, 0.048), mat({ color: 0xfffdef }), 0, -0.031, 0).rotation.x = pi / 2
}
function sitter(g) {
  const chair = group(g, goyaChair[0], 0, goyaChair[1], pi * 0.53)
  for (const sign of [-1, 1]) {
    for (const s of [-1, 1]) {
      box(chair, s * 0.277, 0.26, sign * 0.235, 0.055, 0.52, 0.053, 0x92552f)
      post(chair, s * 0.277, 0.018, sign * 0.235, 0.033, 0.036, 0x513625)
    }
    box(chair, 0.285 * sign, 0.535, 0, 0.066, 0.204, 0.521, 0x99532e)
    box(chair, 0.285 * sign, 0.64, 0, 0.074, 0.018, 0.537, 0xd78c5e)
  }
  box(chair, 0, 0.402, 0, 0.612, 0.094, 0.54, 0x72452a)
  box(chair, 0, 0.471, 0, 0.539, 0.056, 0.507, 0xc38457)
  const back = new T.PlaneGeometry(0.59, 0.425, 26, 12)
  const pos = back.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    pos.setXYZ(i, x, y + 0.37 * x * x, 0.92 * x * x - 0.18 * y)
  }
  back.computeVertexNormals()
  add(
    chair,
    back,
    finish(`void main(){float a=patina(vec2(p.x*12.,p.y*73.));
    gl_FragColor=vec4(vec3(.408,.144,.056)*(.86+.29*a-.8*p.x*p.x)+.09*smoothstep(.04,.23,p.y),1.);}`),
    0,
    0.686,
    -0.197,
  )
}
export function goyaRoom(scene, cuts, texture) {
  const g = group(scene, goyaOrigin[0], 0, goyaOrigin[1], goyaAngle)
  const wood = boards(texture ? texture('/textures/oak.jpg') : null)
  add(g, plane(L, W).translate(L / 2, -W / 2, 0), wood, 0, 0.009, 0).rotation.x = -pi / 2
  const ceiling = finish(`
 void main(){vec2 q=st*vec2(19.12,5.83);
  float edge=min(min(q.y,5.83-q.y),min(q.x,19.12-q.x));
  float a=.94-.156*exp(-1.72*edge)+.093*exp(-.48*abs(q.x-6.23));
  gl_FragColor=vec4(vec3(.739,.742,.764)*a+.022*(patina(q*8.)-.5),1.);}`)
  add(g, plane(L + 0.11, W + 0.11), ceiling, L / 2, H, W / 2).rotation.x = pi / 2
  const wall = wallMaterial()
  const lining = (x, z, a, len, start = 0) => {
    const q = group(g, x, 0, z, a)
    add(q, plane(len, H).translate(start + len / 2, H / 2, 0), wall, -start, 0, 0)
    box(q, len / 2, 0.031, 0, len, 0.062, 0.043, 0x846541)
    box(q, len / 2, 0.065, 0.006, len, 0.012, 0.038, 0xcda374)
    for (const h of [H - 0.02, H - 0.061]) box(q, len / 2, h, 0, len, 0.023, 0.055, 0x554438)
    return q
  }
  lining(0, W, pi / 2, W)
  lining(L, W, pi, L)
  lining(L, 0, -pi / 2, 1.979)
  lining(L, 3.991, -pi / 2, W - 3.991)
  box(g, L, 4.036, 2.984, 0.105, 1.21, 2.044, 0x96826a)
  for (const z of [1.958, 4.007]) box(g, L, 1.746, z, 0.173, 3.492, 0.065, 0x543926)
  box(g, L, 3.431, 2.984, 0.173, 0.064, 2.12, 0x694936)
  for (const [a, b] of [
    [1.205, 5.54],
    [6.856, L],
  ])
    lining(a, 0, 0, b - a, a)
  const reveal = finish(`
 void main(){
  float x=st.x,y=st.y;
  float glint=.5+.5*dot(normalize(v),n);
  float beam=smoothstep(.08,.23,y)*(1.-smoothstep(.64,.93,y))*(.19+.74*x);
  float grain=.047*noise(vec2(296.*x,7.*y));
  vec3 c=vec3(.019,.014,.018)+vec3(.55,.593,.69)*beam+
    .007*glint+grain*.53-.017*joint(5.*y+.21,.02);
  gl_FragColor=vec4(c,1.);
 }`)
  for (const [a, b] of [
    [0, 1.205],
    [5.54, 6.856],
  ]) {
    add(g, plane(b - a, H), reveal, (a + b) / 2, H / 2, -0.092)
    for (const x of [a, b]) {
      box(g, x, H / 2, -0.061, 0.025, H, 0.146, 0x463930)
      box(g, x, H / 2, 0.012, 0.009, H, 0.013, 0xd0b699)
    }
    box(g, (a + b) / 2, 0.018, -0.043, b - a, 0.031, 0.126, 0xb49c87)
  }
  const [cx, start, breadth] = goyaReturn
  const ext = W - start
  lining(cx + breadth / 2, start, pi, breadth)
  lining(cx - breadth / 2, start, -pi / 2, ext)
  lining(cx + breadth / 2, W, pi / 2, ext)
  const cut = (x, z, a, b) => cuts.push([...goyaPoint(x, z), a + 0.02 * b, b + 0.02 * a])
  cut(cx, start + ext / 2, breadth / 2, ext / 2)
  cut(...goyaChair, 0.346, 0.35)
  sitter(g)
  for (const [a, b, x, z] of goyaRails) {
    const len = Math.hypot(a - x, b - z),
      n = Math.ceil(len / 1.35)
    const r = group(g, (a + x) / 2, 0, (b + z) / 2, z === b ? 0 : -pi / 2)
    box(r, 0, 0.436, 0, len + 0.029, 0.014, 0.016, 0x453325)
    box(r, 0, 0.444, 0, len + 0.028, 0.003, 0.012, 0xc9b591)
    for (let i = 0; i <= n; i++) {
      const x = len * (i / n - 0.5)
      post(r, x, 0.222, 0, 0.009, 0.438, 0x44362c)
      post(r, x, 0.025, 0, 0.023, 0.032, 0x5e4434)
    }
    cut((a + x) / 2, (b + z) / 2, Math.abs(x - a) / 2 + 0.015, Math.abs(z - b) / 2 + 0.015)
  }
  ceilingLight(g, 1.91, 2.59, 2.78, pi / 2, false)
  for (const x of [5.44, 10.28, 15.74]) {
    ceilingLight(g, x, 1.38, 2.171, 0, false)
    ceilingLight(g, x, 2.817, 3.215, 0, true)
  }
}
// The gilding belongs to the same object as the canvas. Each of the four
// framed views gets its own aperture and bevel. Do not duplicate the painting
// inside the frame or make secondary meshes selectable in the aisle.
function patch(geometry, [l, t, r, b]) {
  const uv = geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, l + (r - l) * uv.getX(i), 1 - b + (b - t) * uv.getY(i))
  return geometry
}
export function goyaPainting(parent, w, tex, texture) {
  const g = group(parent, w.x, w.y, w.z, w.angle)
  const { fw, fh, width, height } = w
  const frame = texture('/views/' + w.ark + '-' + w.frameImage + '.jpg')
  const gold = mat({ map: frame, color: 0xc9ad90 })
  const [l, t, r, b] = w.edge
  const [left, top, right, bottom] = {
    1578: [0.095, 0.073, 0.902, 0.925],
    1579: [0.137, 0.111, 0.86, 0.883],
    1580: [0.124, 0.094, 0.88, 0.91],
    1581: [0.125, 0.111, 0.864, 0.894],
  }[w.id]
  const shadow = finish(
    `
   uniform vec2 size;
   void main(){vec2 q=abs(p.xy)-size*.5;
    float s=length(max(q,vec2(0.)));
    gl_FragColor=vec4(.009,.005,.004,.61*exp(-14.*s));}`,
    { size: { value: new T.Vector2(fw, fh) } },
  )
  shadow.transparent = true
  shadow.depthWrite = false
  add(g, plane(fw + 0.64, fh + 0.7), shadow, 0.047, -0.089, -0.011)
  box(g, 0, 0, 0.031, fw, fh, 0.064, 0x533523)
  for (const s of [-1, 1]) {
    const x = (s * (fw + width)) / 4,
      y = (s * (fh + height)) / 4
    add(g, patch(plane(fw, (fh - height) / 2), s < 0 ? [l, bottom, r, b] : [l, t, r, top]), gold, 0, y, 0.077)
    add(
      g,
      patch(plane((fw - width) / 2, height), s < 0 ? [l, top, left, bottom] : [right, top, r, bottom]),
      gold,
      x,
      0,
      0.077,
    )
    box(g, 0, s * (height / 2 + 0.003), 0.071, width + 0.018, 0.009, 0.019, 0xad793c)
    box(g, s * (width / 2 + 0.003), 0, 0.071, 0.009, height, 0.019, 0xbb8e52)
    box(g, 0, s * (fh / 2 - 0.006), 0.077, fw, 0.012, 0.015, 0x694427)
    box(g, s * (fw / 2 - 0.006), 0, 0.077, 0.012, fh, 0.015, 0x684220)
    box(g, s * (fw * 0.479), (H - w.y) / 2, -0.004, 0.005, H - w.y, 0.006, 0x48382b)
  }
  if (typeof document !== 'undefined') label(g, w)
  const face = add(g, patch(plane(width, height), w.crop), mat({ map: tex }), 0, 0, 0.067)
  face.userData.art = w.id
  return face
}
