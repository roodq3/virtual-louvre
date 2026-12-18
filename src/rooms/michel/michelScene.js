import * as T from 'three'
import { add, box, group, post, plane, batch, mat } from '../../core/scene.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'
import {
  origin,
  length,
  bay,
  halfSpan,
  stands,
  tables,
  slab,
  portal,
  cabinet,
  obstacles,
  steps,
} from './michel.js'

const pi = Math.PI,
  H = 5.24
// The inner surface is built in elliptical courses. Separate raised ribs carry
// the carved bands from spring line to spring line.
function barrel(width, rise, run) {
  const g = new T.PlaneGeometry(run, 1, 1, 56),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getY(i) * pi
    p.setXYZ(i, p.getX(i), rise * Math.cos(a), width * Math.sin(a))
  }
  g.computeVertexNormals()
  return g
}
const vertexShader = `
 varying vec2 st; varying vec3 q,n;
 void main(){
  st=uv;
  vec4 v=modelMatrix*vec4(position,1.);
  q=v.xyz-vec3(289.055,0.,230.75);
  n=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*v;
 }`
const fragmentShader = `
 varying vec2 st; varying vec3 q,n;
 uniform sampler2D grain;
 uniform float type;
 float noiseAt(vec2 p){return fract(sin(dot(p,vec2(71.,39.)))*1458.751);}
 float flower(vec2 p){
 float r=length(p),a=atan(p.y,p.x);
 float f=cos(10.*a-2.*r);
 return (.07+.18*cos(37.*r)+.28*f)*smoothstep(.03,.21,r)*(1.-smoothstep(.675+.11*f,.78+.11*f,r))
  -.26*exp(-400.*(r-.91)*(r-.91));
 }
 void main(){
 vec3 N=normalize(n);
 vec2 m=vec2(q.x+q.z*(.71+abs(N.x)*.29),q.y+q.z*abs(N.y));
 float patina=texture2D(grain,fract(m*.18)).r;
 float x=mod(q.x,5.93125)-2.965625;
 float light=exp(-.43*x*x);
 float v=abs(q.z);
 float s=.86+.145*light+.047*sin(q.x*.38)+.038*patina;
 float lum=(.62+.28*smoothstep(.03,1.67,q.y)+.094*light)*s;
 float edge=1.-smoothstep(.1,.49,abs(x)-2.36);
 vec3 c=vec3(.765,.608,.452)*(.91+.17*patina)*lum;
 if(type==0.||type==1.){
 vec2 pos=vec2(q.x,type==0.?st.y*15.73:q.y)+vec2(.01,0.);
 vec2 tile=pos/vec2(1.226,.688);
 tile.x+=mod(floor(tile.y),2.)*.5;
 vec2 joint=abs(fract(tile)-.5);
 float line=smoothstep(.487,.502,max(joint.x,joint.y));
 c*=.952+.103*noiseAt(floor(tile))-.134*line;
 if(type==0.)c*=.778+.196*edge+.075*abs(N.y)+.11*light;
 if(type==1.){
 float h=max(0.,(q.y-4.87)/1.85);
 float r=length(vec2(x/2.42,h));
 c*=.915+.101*smoothstep(.76,.994,r)-.23*exp(-64.*(r-1.07)*(r-1.07));
 c*=1.+.18*light-.16*exp(-14.*(q.y-.41)*(q.y-.41));
 }
 }
 if(type==2.||type==3.){
 vec2 t=vec2((st.x-.5)*2.,(st.y-.5)*(type==2.?57.:26.));
 float a=abs(t.x),b=mod(t.y+5.,10.)-5.;
 float carv=.19*cos(24.*a)-.31*smoothstep(.84,1.,a);
 float sc=cos(10.*t.x+sin(t.y*3.)*2.7+2.6*abs(t.y));
 if(a<.59)carv=.13*sc-.05;
 if(abs(b)<.96)carv=flower(vec2(t.x,b));
 c*=.98+carv+.046*sin(t.y*18.);
 }
 if(type==4.){
 vec2 p=st*2.-1.;
 float curve=length(vec2(p.x,max(0.,(p.y-.653)*2.88)));
 if(curve>1.)discard;
 vec2 grid=abs(fract(st*vec2(10.,21.))-.5);
 float lattice=smoothstep(.465,.5,max(grid.x,grid.y));
 vec3 pane=mix(vec3(.72,.783,.86),vec3(1.16,1.105,.985),st.y);
 pane+=.045*noiseAt(floor(st*vec2(10.,21.)));
 c=pane-(.092*lattice+.109*smoothstep(.928,1.,curve));
 if(abs(p.x)<.017||abs(st.y-.693)<.012||curve>.967)c=vec3(.113,.062,.028);
 }
 if(type>=5.){
 float vein=fract(.57*m.x+.32*m.y+patina*1.3+.103*sin(m.x*8.7+m.y*8.5));
 float strand=smoothstep(.93,1.,vein)+smoothstep(-.1,.0,-vein);
 c=type==5.?vec3(.724,.693,.626):type==6.?vec3(.148,.159,.162):type==7.?vec3(.093,.077,.065):vec3(.357,.159,.087);
 float marbling=texture2D(grain,fract(m*.54)).r;
 c=(c*(.36+.875*marbling)+.089*strand)*(.78+.28*N.y+.155*N.x+.14*light);
 if(type==7.)c+=.305*pow(strand,2.);
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
function block(g, m, x, y, z, w, h, d) {
  return add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
}
function cylinder(g, m, y, r, h) {
  add(g, new T.CylinderGeometry(r, r, h, 36), m, 0, y, 0)
}
function windows(g, m) {
  add(g, barrel(halfSpan - 0.042, 3.53, length), m[0], length / 2, H, 0)
  for (let i = 0; i <= 8; i++) {
    const x = i * bay
    for (const [d, w, k] of [
      [0.035, 0.824, 0],
      [0.084, 0.723, 0],
      [0.138, 0.551, 2],
    ])
      add(g, barrel(halfSpan - d, 3.53 - d, w), m[k], x, H, 0)
    for (const side of [-1, 1]) {
      const pier = group(g, x, 0, side * (halfSpan - 0.049), side === 1 ? pi : 0)
      for (const [w, d] of [
        [0.993, 0.064],
        [0.83, 0.109],
        [0.747, 0.135],
        [0.682, 0.164],
      ])
        block(pier, m[1], 0, H / 2, 0, w, H, d * 2)
      for (const j of [-1, 1]) {
        box(pier, j * 0.267, H / 2, 0.174, 0.028, H, 0.042, 0xc8b293)
        box(pier, j * 0.232, H / 2, 0.181, 0.018, H, 0.024, 0xe4d3b4)
      }
      for (const [y, w, h] of [
        [0.235, 0.828, 0.47],
        [0.491, 0.914, 0.052],
        [0.546, 0.835, 0.06],
        [5.18, 0.826, 0.135],
      ])
        box(pier, 0, y, 0.043, w, h, 0.36, 0xd2bea1)
    }
  }
  for (const side of [-1, 1]) {
    add(g, plane(length, 8.65), m[1], length / 2, 4.325, side * (halfSpan - 0.062), side === 1 ? pi : 0)
    for (let j = 0; j < 8; j++) {
      const panel = group(g, (j + 0.5) * bay, 0, side * (halfSpan - 0.085), side === 1 ? pi : 0)
      for (const [w, d] of [
        [2.47, 0.098],
        [2.391, 0.162],
        [2.256, 0.24],
      ]) {
        const arc = add(panel, barrel(w, 1.823 + (w - 2.256), d), m[3], 0, 4.868, d / 2, pi / 2)
        arc.scale.y = 0.964
        for (const a of [-1, 1]) block(panel, m[1], a * w, 2.433, d / 2, 0.114, 4.866, d)
      }
      add(panel, plane(2.758, 4.886), m[4], 0, 3.109, 0.035)
      for (const a of [-1, 1]) {
        box(panel, 1.384 * a, 2.606, 0.07, 0.091, 4.06, 0.139, 0x9a7555)
        box(panel, 1.477 * a, 2.606, 0.06, 0.076, 4.2, 0.096, 0xf2e1c0)
        for (const dx of [1.638, 2.055]) {
          box(panel, a * dx, 2.82, 0.038, 0.05, 4.284, 0.086, 0xe7d4ba)
          box(panel, a * (dx + 0.048), 2.82, 0.03, 0.017, 4.284, 0.072, 0xb9a78a)
        }
        for (const h of [0.689, 4.929]) box(panel, a * 1.841, h, 0.041, 0.463, 0.054, 0.114, 0xe8d5bb)
      }
      for (const y of [0.083, 0.561, 0.62]) box(panel, 0, y, 0.061, 4.318, 0.065, 0.158, 0xd1bd9e)
      box(panel, 0, 0.337, 0.084, 2.85, 0.49, 0.133, side > 0 ? 0xa67d58 : 0xd8c7ad)
      box(panel, 0, 0.673, 0.138, 2.981, 0.103, 0.264, 0xe2cfb1)
      box(panel, 0, 4.082, 0.16, 3.048, 0.069, 0.264, 0x775d42)
      box(panel, 0, 4.072, 0.279, 2.854, 0.056, 0.055, 0x483e36)
      const disc = add(panel, new T.CircleGeometry(0.231, 32), m[2], 0, 6.036, 0.025)
      disc.scale.y = 1.08
    }
  }
}
function casework(g, m) {
  const frame = 0x433f3a
  const glass = mat({ color: 0xaec5c7, transparent: true, opacity: 0.073, depthWrite: false })
  for (const [x, z, w, d] of tables) {
    block(g, m[5], x, 0.866, z, w, 0.103, d)
    for (const j of [-1, 1])
      for (const k of [-1, 1])
        box(g, x + j * (w / 2 - 0.177), 0.408, z + k * (d / 2 - 0.144), 0.071, 0.816, 0.077, frame)
  }
  for (const [x, z, w, d, h, b] of [
    [30.747, slab, 0.962, 0.632, 0.647, 0.918],
    [cabinet, -5.51, 0.979, 0.709, 2.431, 0.426],
  ]) {
    for (const a of [-1, 1]) {
      box(g, x, b + ((a + 1) * h) / 2, z, w, 0.068, d, frame)
      for (const k of [-1, 1])
        box(g, x + (k * (w - 0.018)) / 2, b + h / 2, z + (a * (d - 0.018)) / 2, 0.018, h, 0.018, frame)
    }
    block(g, glass, x, b + h / 2, z, w, h, d)
    if (x === cabinet) {
      block(g, m[6], x, b + h / 2, z - 0.18, w - 0.04, h, 0.087)
      box(g, x, 0.218, z, w, 0.434, d, 0x5b5950)
    }
  }
  for (const j of [-1, 1]) block(g, m[5], 39.303 + j * 0.749, 1.404, slab, 1.49, 0.969, 0.105)
  for (const [id, x, z, y, a, , w, d, type] of stands) {
    const f = group(g, x, 0, z, a)
    for (const [l, b, h] of [
      [1, 0, 0.061],
      [0.942, 0.061, 0.033],
      [0.893, 0.094, y - 0.149],
      [0.96, y - 0.055, 0.055],
    ]) {
      const stone = m[[5, 6, 5, 7, 8][type]]
      if (type === 2 || type === 3) cylinder(f, stone, b + h / 2, (w * l) / 2, h)
      else block(f, stone, 0, b + h / 2, 0, l * w, h, l * d)
    }
    if (id === 300 || id === 301 || id === 302) {
      const r = id === 302 ? 1.44 : 1.124
      for (let i = 0; i < 10; i++) {
        const a = (i * pi) / 5
        post(f, Math.cos(a) * r, 0.221, Math.sin(a) * r, 0.011, 0.442, 0x4a4040)
        const rail = box(
          f,
          Math.cos(a + pi / 10) * r * 0.951,
          0.432,
          Math.sin(a + pi / 10) * r * 0.951,
          0.012,
          0.012,
          r * 0.619,
          0x544b43,
        )
        rail.rotation.y = -(a + pi / 10)
      }
    }
  }
  return glass
}
function lowerFlight(g, m) {
  const { start, run, rise, count, landing } = steps
  for (let j = 0; j < count; j++) {
    const h = ((j + 1) * rise) / count
    const x = start - (run * j) / count
    block(g, m[5], x - run / (2 * count), h / 2, 0, run / count, h, 2.416)
    box(g, x, h - 0.018, 0, 0.033, 0.032, 2.426, 0xe2d1b8)
  }
  const end = start - run
  block(g, m[5], (end + landing) / 2, rise / 2, 0, end - landing, rise, 6.504)
  block(g, m[5], -5.117, rise / 2, 0.393, 2.296, rise, 13.154)
  add(g, barrel(1.234, 1.212, 1.71), m[1], -0.794, 4.056, 0)
  for (const f of [-1, 1]) block(g, m[1], -0.795, 2.031, 1.285 * f, 1.648, 4.062, 0.119)
  const profile = new T.Shape()
  profile.moveTo(-1.23, 4.056)
  profile.absarc(0, 4.056, 1.23, pi, 0, true)
  profile.lineTo(1.23, 8.805)
  profile.lineTo(-1.23, 8.805)
  profile.closePath()
  add(g, new T.ShapeGeometry(profile), m[1], 0.023, 0, 0, pi / 2)
}
export function michelRoom(scene, cuts, texture) {
  const g = group(scene, origin[0], 0, origin[1])
  const m = Array.from(
    { length: 9 },
    (_, type) =>
      new T.ShaderMaterial({
        side: T.DoubleSide,
        vertexShader,
        fragmentShader,
        uniforms: { type: { value: type }, grain: { value: texture('/textures/plaster.jpg') } },
      }),
  )
  windows(g, m)
  lowerFlight(g, m)
  const glass = casework(g, m)
  cuts.push(...obstacles)
  batch(scene, [...m, glass], 24)
}
// The collection photograph covers the eastern elevation. The west return
// is plain stone behind the narrow moulded rim visible from the stair.
function stanga(w, photo) {
  const r = 1.181,
    spring = 3.873
  const outline = new T.Shape()
  outline.moveTo(-r, 0)
  for (const [x, y] of [
    [2.63, 0],
    [2.63, 0.42],
    [2.49, 0.75],
    [2.49, 3.71],
    [2.562, 3.79],
    [2.562, 3.939],
    [2.46, 3.939],
    [2.46, 5.58],
    [2.648, 5.64],
    [2.648, 5.93],
    [2.502, 5.93],
    [2.502, 6.586],
    [2.74, 6.817],
    [2.74, 6.958],
    [2.325, 6.958],
    [2.325, 7.1],
    [1.423, 7.1],
    [1.423, 6.969],
    [0, 6.969],
  ]) {
    outline.lineTo(-x, y)
  }
  const back = outline.getPoints()
  for (const p of back.reverse().slice(1)) outline.lineTo(-p.x, p.y)
  outline.lineTo(r, spring)
  outline.absarc(0, spring, r, 0, pi, false)
  outline.closePath()
  const g = new T.ExtrudeGeometry(outline, {
    depth: 0.896,
    bevelSize: 0.018,
    bevelThickness: 0.02,
    bevelSegments: 2,
    curveSegments: 40,
  })
  const p = g.attributes.position,
    uv = g.attributes.uv,
    color = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const dx = Math.abs(x),
      rim = Math.abs(Math.hypot(x, Math.max(0, y - spring)) - r)
    const column = Math.sqrt(Math.max(0, 1 - ((dx - 1.803) / 0.221) ** 2))
    const profile =
      0.047 * Math.exp(-64 * (rim - 0.177) ** 2) + 0.113 * column + 0.035 * Math.cos(3.5 * y) ** 6
    p.setXYZ(i, x, y - w.fh / 2, z - 0.468 + (z > 0.8 ? profile : 0))
    const front = z > 0.888
    uv.setXY(
      i,
      front ? 0.5 + (x * 0.964) / w.fw : 0.759 + 0.046 * Math.sin(z * 4),
      0.073 + (0.868 * y) / w.fh,
    )
    const lit = front ? 0.725 + 0.143 * column + (0.097 * y) / w.fh : 0.32 + 0.088 * Math.cos(x * 9)
    if (z < 0.013) color.push(0.697, 0.618, 0.507)
    else color.push(lit, lit, lit)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.computeVertexNormals()
  g.clearGroups()
  const finish = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: { plate: { value: photo } },
    vertexShader: `
 varying vec3 coords,tone,n;
 void main(){tone=color;coords=vec3(uv,position.z); n=normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 coords,tone,n;uniform sampler2D plate;
 void main(){
 vec3 c=texture2D(plate,coords.xy).rgb;
 if(min(c.r,min(c.g,c.b))>.85)c=vec3(.365,.203,.093);
 c*=tone;
 if(coords.z<-.44)c=vec3(.481,.406,.315)*(.87+.13*c);
 gl_FragColor=vec4(c*(.903+.13*n.y+.149*n.z),1.);
 #include <colorspace_fragment>
 }`,
  })
  return [g, finish]
}
function relief(w, photo) {
  const round = w.id <= 1447
  const shape = new T.Shape()
  if (round) {
    for (let i = 0; i <= 72; i++) {
      const a = (i * pi) / 36
      const pointed = w.id === 1444 || w.id === 1447
      const x = w.fw * 0.5 * Math.cos(a) * (pointed ? 1 - 0.44 * Math.sin(a) ** 4 : 1)
      const y = w.fh * 0.5 * Math.sin(a)
      if (!i) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
  } else {
    const W = w.fw / 2,
      H = w.fh / 2
    shape.moveTo(-W, -H)
    shape.lineTo(W, -H)
    shape.lineTo(W, H)
    shape.lineTo(-W, H)
  }
  shape.closePath()
  const g = new T.ExtrudeGeometry(shape, { bevelEnabled: false, depth: w.depth })
  g.translate(0, 0, -w.depth / 2)
  const uv = g.attributes.uv,
    p = g.attributes.position,
    colors = []
  // Bounding quadrilaterals of the catalogue plates. Insets exclude their
  // surrounding mounts, and preserve the different widths at top and bottom.
  const [l, r, b, t, skew] = [
    [0.156, 0.932, 0.08, 0.906, 0.009],
    [0.045, 0.979, 0.183, 0.812, 0.002],
    [0.036, 0.956, 0.191, 0.8, 0.012],
    [0.115, 0.928, 0.079, 0.904, 0],
    [0.146, 0.875, 0.073, 0.937, -0.029],
    [0.092, 0.933, 0.055, 0.931, -0.043],
    [0.136, 0.855, 0.054, 0.927, -0.036],
  ][w.id - 1444]
  for (let i = 0; i < p.count; i++) {
    const u = 0.5 + p.getX(i) / w.fw,
      v = 0.5 + p.getY(i) / w.fh
    uv.setXY(i, l + u * (r - l) + skew * v, b + v * (t - b))
    const c = g.attributes.normal.getZ(i) > 0.1 ? (round ? 1.16 : 1.353) : 0.48
    colors.push(c, c, c)
  }
  g.clearGroups()
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return [g, mat({ map: photo, vertexColors: true, color: round ? 0xffffff : 0xffd5b2 })]
}
export function michelObject(scene, w, tex) {
  if (w.id !== 1432 && (w.id < 1444 || w.id > 1450)) return sculptureMesh(scene, w, tex)
  const make = w.id === 1432 ? stanga : relief
  const [geo, material] = make(w, tex('/art/' + w.id + 's.jpg', w.id === 1432 ? 1600 : 720))
  const item = add(scene, geo, material, w.x, w.y, w.z, w.angle)
  item.userData.art = w.id
  return item
}
export const michelFloor = `
if(level==0.&&plan.x>444.7&&plan.x<517.7&&abs(plan.y-355.)<9.5){
 vec2 q=p-vec2(289.055,230.75);
 float x=abs(mod(q.x+2.965625,5.93125)-2.965625);
 float y=abs(q.y);
 vec2 j=abs(fract(mat2(.7071,.7071,-.7071,.7071)*q/.891)-.5);
 float edge=max(j.x,j.y);
 float aa=min(.21,.48*fwidth(edge));
 float shade=1.-smoothstep(.291-aa,.31+aa,edge);
 float centre=1.-smoothstep(.093-aa,.117+aa,edge);
 float trim=1.-smoothstep(.433-aa,.449+aa,edge);
 vec3 cream=vec3(.759,.723,.673),red=vec3(.176,.067,.048),gray=vec3(.102,.105,.116);
 vec3 c=mix(cream,red,trim-shade+centre);
 if(x<.556||y>4.31){
 float d=min(x,abs(y-4.86));
 c=cream;
 if(d<.426)c=gray;
 if(d<.316)c=cream;
 if(d<.228)c=red;
 float r=length(vec2(x,min(y,abs(4.86-y))));
 if(r<.321)c=r<.223?red:cream;
 }
 float day=exp(-1.05*(x-2.91)*(x-2.91));
 float grain=texture2D(stone,p*.357).r;
 float side=exp(-2.14*abs(6.06-y));
 color=c*(.653+.688*grain)*(.793+.287*day)+vec3(.164,.172,.205)*gloss*(.531+2.25*day);
 float footprint=8.;
 ${stands.map(([, x, z, , , , w, d]) => 'footprint=min(footprint,length(max(abs(q-vec2(' + x.toFixed(4) + ',' + z.toFixed(4) + '))-vec2(' + (w * 0.43).toFixed(3) + ',' + (d * 0.43).toFixed(3) + '),0.)));').join('\n')}
 float ambient=(1.-.47*exp(-5.47*footprint))*(1.-.21*exp(-2.01*abs(q.y+2.07))*step(25.6,q.x)*step(q.x,41.4));
 ao=ambient*(.983-.257*side);
}
`
