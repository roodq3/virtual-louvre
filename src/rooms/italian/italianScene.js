import * as T from 'three'
import { group, add, mat, plane, box, post, label } from '../../core/scene.js'
import { finish } from '../grande/grandeScene.js'
import {
  italianAngle,
  italianOrigin,
  italianPoint,
  italianBenches,
  rosaCornice,
  rosaWindows,
  pier,
  outer,
  sideWall,
  end,
  drop,
  flights,
  north,
  south,
  east,
} from './italian.js'
import { italianDetails } from './italianDetails.js'
const pi = Math.PI,
  half = pi / 2,
  top = rosaCornice,
  navyTop = 7.56
const railColor = 0x564232
const entrance = { lo: 7.021, hi: 8.903, height: 4.443 }

// Only this doorway opens onto the long axis of the Grande Galerie. A
// front-facing wall can otherwise cause hundreds of hidden pictures to
// be uploaded to WebGL on the first turn towards the east.
function opening(x, lo, hi, h) {
  const bounds = new T.Box3()
  for (const edge of [lo, hi]) {
    const [u, v] = italianPoint(x, edge)
    bounds.expandByPoint(new T.Vector3(u, 0, v))
    bounds.expandByPoint(new T.Vector3(u, h, v))
  }
  // Include the reveals and the near plane while crossing the threshold.
  return bounds.expandByScalar(0.35)
}
const galleryDoor = opening(east, entrance.lo, entrance.hi, entrance.height)
const stairDoors = [opening(0, -outer, -pier, top), opening(0, pier, outer, top)]
const viewProjection = new T.Matrix4()
const sight = new T.Frustum()
export function rosaHorizon(camera) {
  sight.setFromProjectionMatrix(
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  if (sight.intersectsBox(galleryDoor)) return 245
  if (sight.intersectsBox(stairDoors[0]) || sight.intersectsBox(stairDoors[1])) return 80
  // Every point in the room lies within 30 m, including the skylights.
  return 32
}

function parquet(oak, red) {
  return finish(
    `
 uniform sampler2D oak;
 float mask(vec2 q){return exp(-dot(q,q));}
 void main(){
  vec2 q=p.xy*vec2(1.,-1.);
  vec2 t=q/${red ? '1.327' : '1.72'};
  float flip=mod(floor(t.x)+floor(t.y),2.);
  vec2 square=fract(t)-.5;
  vec2 axis=vec2(square.x+square.y,square.x-square.y);
  vec2 strips=mix(axis,axis.yx,flip);
  vec2 plank=vec2(strips.x*6.5,strips.y*.55);
  float seed=grain(floor(t)*vec2(41.,37.)+floor(plank.x));
  vec2 uv=plank*vec2(.064,.58);
  float wood=textureGrad(oak,uv+seed,vec2(.0012,0.),vec2(0.,.0016)).g;
  float edge=joint(plank.x,.0024);
  float join=max(joint(t.x,.0018),joint(t.y,.0018));
  float colour=.775+.317*seed+.984*(wood-.3)-.127*join-.09*edge+.112*flip;
  colour+=.081*(noise(vec2(plank.x*7.,plank.y*3.))-.5);
  vec2 origin=cameraPosition.xz-vec2(${italianOrigin[0]},${italianOrigin[1]});
  vec2 eye=mat2(.99978,.020996,-.020996,.99978)*origin;
  vec2 dir=q-eye;
  float gloss=pow(1.-abs(dot(normalize(v),n)),2.);
  float light=.0; float occ=.0;
  ${italianBenches
    .filter(([x]) => red === x > 0)
    .map(
      ([x, z, w, d]) => `
   occ+=mask(max(abs(q-vec2(${x.toFixed(2)},${z.toFixed(2)}))-vec2(${(w / 2).toFixed(3)},${(d / 2).toFixed(3)}),vec2(0.))*4.9);`,
    )
    .join('')}
  ${
    red
      ? `
   float k=q.x+(q.y+12.78)*dir.x/max(.25,-dir.y);
   float left=k-${(rosaWindows[0][0] + rosaWindows[0][1]) / 2};
   float right=k-${(rosaWindows[1][0] + rosaWindows[1][1]) / 2};
   float north=(exp(-.52*left*left)+exp(-.52*right*right))*smoothstep(.25,1.3,-dir.y);
   float streak=(exp(-.88*left*left)+exp(-.88*right*right))*smoothstep(.15,1.8,-dir.y);
   vec2 roof=q+dir*5.2;
   light=.34*north+.22*streak+.45*mask((roof-vec2(4.55,-2.5))*vec2(.29,.064));
   occ+=.68*exp(-2.7*min(min(abs(q.x),abs(9.11-q.x)),abs(q.y+12.78)));
   vec3 tint=vec3(.597,.401,.243);
   vec3 shine=vec3(.68,.81,1.)*(.12*mask((q-vec2(4.,-10.))*vec2(.22,.46))+gloss*light)*(.68+wood);`
      : `
   occ+=.43*exp(-3.*abs(abs(q.y)-(q.y<0.?7.305:7.435)));
   float stepLight=mask((vec2(q.x+4.49,abs(q.y)-5.68))*vec2(.48,.52));
   // Diffuse skylight and a low, broad reflection over the waxed parquet.
   vec2 lightPoint=q+dir*4.89;
   float sky=mask((lightPoint+vec2(11.,0.))*vec2(.09,.145));
   float spread=mask((q+vec2(11.,0.))*vec2(.12,.17));
   vec3 tint=vec3(.515,.338,.182)*(.932+.21*spread);
   float variation=.77+.59*wood+.065*seed;
   vec3 shine=vec3(.36,.225,.101)*stepLight+vec3(.177,.192,.209)*gloss*(.35+.78*sky)*variation;`
  }
  vec3 col=(tint*colour+shine)*(1.-.61*occ);
  gl_FragColor=vec4(col,1.);
 }`,
    { oak: { value: oak } },
  )
}
function fabric(red) {
  return finish(`void main(){
  float h=p.y,top=${red ? top : '7.56'}-h;
  float wash=.74+.22*smoothstep(.5,3.8,h)-.196*exp(-6.*top);
  float band=.5+.5*cos(2.54*p.x-.67);
  float fleck=.10*(noise(p.xy*384.)-.5)+.057*(patina(p.xy*4.8)-.5);
  float ray=.134*smoothstep(1.46,5.64,h)*band;
  float sheen=pow(1.-abs(dot(n,normalize(v))),3.);
  vec3 col=${red ? 'vec3(.258,.096,.093)' : 'vec3(.026,.034,.052)'}*(wash+ray+fleck);
  col+=${red ? 'vec3(.035,.034,.065)' : 'vec3(.009,.01,.018)'}*sheen;
  col*=1.-.28*exp(-h*3.);
  gl_FragColor=vec4(col,1.);
 }`)
}
// A wall section may be only a lintel above a real passage.
function wall(g, f, x, z, a, w, red, bottom = 0) {
  const t = red ? top : navyTop,
    q = group(g, x, 0, z, a)
  add(q, plane(w, t - bottom).translate(0, (t + bottom) / 2, 0), f)
  if (!bottom) {
    box(q, 0, 0.281, 0.009, w, 0.561, 0.019, red ? 0x783e39 : 0x252932)
    box(q, 0, 0.558, 0.019, w, 0.047, 0.052, red ? 0x633432 : 0x473729)
    box(q, 0, 0.59, 0.028, w, 0.012, 0.06, red ? 0xb47a68 : 0x976a3c)
  }
  const col = red ? 0x783e39 : 0x1b1e28
  for (const [dy, d, h, tone] of [
    [-0.017, 0.097, 0.079, col],
    [0.07, 0.134, 0.124, col],
    [0.161, 0.171, 0.056, red ? 0x522823 : 0x131419],
    [0.26, 0.257, 0.151, col],
    [0.373, 0.299, 0.067, red ? 0x955652 : 0x3c4151],
    [0.438, 0.317, 0.046, red ? 0x6b372e : 0x161a28],
  ])
    box(q, 0, t + dy, d / 2, w, h, d, tone)
  return q
}
function bench(g, x, z, w, d) {
  const blue = 0x182336,
    leg = 0x58311f
  const a = group(g, x, 0, z, w > d ? half : 0)
  const len = Math.max(w, d),
    span = Math.min(w, d)
  for (const sign of [-1, 1]) {
    const b = group(a, (sign * span) / 4, 0, 0)
    box(b, 0, 0.323, 0, span * 0.464, 0.094, len - 0.049, leg)
    for (const side of [-1, 1]) {
      box(b, 0, 0.176, side * (len / 2 - 0.13), span * 0.409, 0.066, 0.065, leg)
      for (const end of [-1, 1])
        box(b, end * span * 0.181, 0.17, side * (len / 2 - 0.13), 0.061, 0.34, 0.069, leg)
    }
    const pad = new T.BoxGeometry(span * 0.476, 0.119, len - 0.041, 8, 2, 12)
    const p = pad.attributes.position
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j)
      const radius = Math.max(Math.abs(x / (span * 0.238)), Math.abs((2 * z) / (len - 0.041)))
      p.setY(j, y + (y > 0 ? 0.031 : 0) * (1 - radius ** 3))
      p.setX(j, x * (y > 0 ? 0.968 : 1))
    }
    pad.computeVertexNormals()
    add(
      b,
      pad,
      finish(`void main(){float a=.53+.37*max(0.,n.y)+.26*max(0.,n.z);
    float h=.028*noise(vec2(413.,83.)*p.xz);
    float glow=pow(1.-abs(dot(n,normalize(v))),4.);
    gl_FragColor=vec4(vec3(.021,.038,.066)*(a+h)+vec3(.044,.054,.072)*glow,1.);}`),
      0,
      0.408,
      0,
    )
    box(b, 0, 0.369, 0, span * 0.477, 0.009, len - 0.038, blue)
  }
}
function stairPassage(g, sign) {
  const w = outer - pier,
    mid = (sign * (outer + pier)) / 2
  const a = group(g, 0, 0, mid)
  const lining = finish(`void main(){
   vec2 q=p.xy;
   float wash=.8+.23*exp(-pow(abs(q.y-2.6)*.94,2.))+.13*cos(q.x*3.);
   gl_FragColor=vec4(vec3(.094,.06,.046)*wash+.009*noise(q*182.),1.);}`)
  for (const edge of [-1, 1]) {
    const z = edge * (w / 2 - 0.029)
    add(a, plane(-end, 5.39), lining, end / 2, 1.154, z, edge > 0 ? pi : 0)
    const r = group(a, flights.start + flights.run / 2, 0.871 - drop / 2, z - edge * 0.129)
    box(r, 0, 0, 0, Math.hypot(flights.run, drop), 0.056, 0.051, 0xb1894f).rotation.z = Math.atan(
      drop / flights.run,
    )
    for (const s of [-1, 1]) {
      box(r, (s * flights.run) / 2 + s * 0.09, (s * drop) / 2, 0, 0.191, 0.053, 0.052, 0xb1894f)
      box(r, (s * flights.run) / 2, (s * drop) / 2 - 0.05, edge * 0.062, 0.031, 0.067, 0.151, 0x423424)
    }
    for (const x of [end, -0.028]) box(a, x, 1.662, z, 0.052, 4.91, 0.058, 0x302731)
  }
  box(a, end / 2, 4.028, 0, -end, 0.23, w + 0.02, 0x513c31)
  for (const x of [-3.69, -2.81, -1.93, -1.05]) {
    post(a, x, 3.907, 0, 0.105, 0.028, 0x34261e)
    add(a, new T.CircleGeometry(0.08, 24), mat({ color: 0xfff3ca }), x, 3.885, 0).rotation.x = half
  }
  const step = flights.run / flights.count
  for (let i = 0; i < flights.count; i++) {
    const x = flights.start + i * step,
      y = drop * ((i + 1) / flights.count - 1)
    box(a, x + step / 2, y - 0.087, 0, step, 0.18, w, 0x865a39)
    box(a, x + step / 2 - 0.005, y - 0.005, 0, step + 0.01, 0.024, w, 0xcf975f)
    box(a, x + 0.006, y - 0.018, 0, 0.033, 0.026, w, 0xe3ba8d)
    box(a, x + 0.021, y + 0.008, 0, 0.018, 0.004, w, 0x473427)
  }
  box(a, -0.347, -0.041, 0, 0.711, 0.094, w, 0xb18a61)
  box(a, (flights.start + end) / 2, -drop - 0.036, 0, flights.start - end + 0.034, 0.084, w, 0xbb8655)
  box(a, -0.04, 4.729, 0, 0.087, 1.796, w + 0.01, 0x352e36)
  box(a, end, 4.337, 0, 0.046, 0.891, w + 0.01, 0x25202a)
  const led = finish(`void main(){vec2 u=st-.5;
  gl_FragColor=vec4(.98,.67,.35,.131*exp(-16.*dot(u,u)));}`)
  led.transparent = true
  led.depthWrite = false
  for (const x of [-3.69, -2.81, -1.93, -1.05]) add(a, plane(1.31, 1.31), led, x, 3.877, 0).rotation.x = half
}
// Shallow recesses and rolled blinds in salle717_AE260001. The printed
// floor plan does not show the reveal depth or any exterior detail.
function northWindow(g, x, w) {
  const a = group(g, x, 0, north),
    h = 4.485,
    sill = 0.588
  const filter = finish(`void main(){
    vec2 q=st;
    float along=patina(vec2(q.x*48.,q.y*2.5));
    float light=.67+.21*smoothstep(.07,.93,q.y)+.085*along;
    float mid=min(abs(q.x-.5),min(q.x,1.-q.x));
    float cross=min(abs(q.y-.332),abs(q.y-.742));
    light*=1.-.56*(1.-smoothstep(.017,.06,mid));
    light*=1.-.51*(1.-smoothstep(.013,.035,cross));
    float edges=min(mid*1.5,min(q.y,1.-q.y));
    light*=.74+.26*smoothstep(0.,.12,edges);
    vec2 thread=vec2(q.x*260.,q.y*431.);
    float weave=sin(thread.x*6.283)*sin(thread.y*6.283);
    light+=.027*weave*(1.-smoothstep(.08,.65,max(fwidth(thread.x),fwidth(thread.y))));
    light+=.042*noise(q*213.)+.042*patina(vec2(3.,8.)*q);
    vec3 tint=mix(vec3(.63,.691,.809),vec3(.537,.667,1.),smoothstep(.2,.75,q.y));
    gl_FragColor=vec4(tint*light,1.);
  }`)
  add(a, plane(w, h), filter, 0, sill + h / 2, 0.008)
  box(a, 0, sill / 2, 0.018, w, sill, 0.052, 0x69383c)
  box(a, 0, sill, 0.078, w, 0.078, 0.163, 0x533035)
  box(a, 0, sill + h + 0.133, 0.058, w, 0.3, 0.136, 0x694041)
  box(a, 0, sill + h - 0.006, 0.123, w, 0.046, 0.035, 0x915553)
  for (const side of [-1, 1]) {
    const edge = (side * w) / 2
    box(a, edge, 2.685, 0.087, 0.052, 5.37, 0.199, 0x683539)
    box(a, edge + side * 0.032, 2.685, 0.174, 0.034, 5.37, 0.046, 0x8e504f)
    box(a, edge - side * 0.04, 2.815, 0.025, 0.044, 4.474, 0.049, 0x5c3c45)
    const seat = group(a, edge - side * 0.248, 0, 0.266)
    box(seat, 0, 0.203, 0, 0.389, 0.336, 0.411, 0x342724)
    box(seat, 0, 0.398, 0, 0.446, 0.093, 0.433, 0x1e293b)
    box(seat, side * 0.196, 0.788, 0, 0.06, 0.714, 0.409, 0x272e3c)
    box(seat, 0, 0.429, 0.216, 0.438, 0.012, 0.012, 0x5f6171)
  }
}
function sky(g) {
  // Four continuous concave surfaces share their mitres. Each row
  // uses a single pair of vertices, so there are no seams at glancing angles.
  const topLight = finish(`void main(){
    float edge=abs(st.x-.5)*2.;
    float shade=.637+.197*exp(-st.y*6.)+.227*st.y-.089*pow(edge,5.);
    gl_FragColor=vec4(vec3(.923,.859,.847)*shade+.016*patina(p.xy*2.3),1.);}`)
  for (const [x, z, yaw, len] of [
    [0, -0.085, half, south - north],
    [east, -0.085, -half, south - north],
    [east / 2, north, 0, east],
    [east / 2, south, pi, east],
  ]) {
    const arch = new T.PlaneGeometry(1, 1, 1, 30)
    const position = arch.attributes.position,
      uv = arch.attributes.uv
    for (let i = 0; i < position.count; i++) {
      const a = uv.getY(i) * half,
        d = 0.22 + 1.692 * (1 - Math.cos(a))
      position.setXYZ(i, (uv.getX(i) - 0.5) * (len - 2 * d), 1.692 * Math.sin(a), d)
    }
    arch.computeVertexNormals()
    add(g, arch, topLight, x, top + 0.45, z, yaw)
  }
  const roof = finish(`void main(){float light=.87+.072*patina(p.xy*.64);
   gl_FragColor=vec4(vec3(.787,.743,.707)*light,1.);}`)
  add(g, plane(east, south - north), roof, east / 2, top + 2.14, -0.085).rotation.x = half
  const pane = finish(`void main(){float light=1.-.119*length(st-.5)+.018*noise(p.xy*11.);
  gl_FragColor=vec4(vec3(.905,.965,1.)*light,1.);}`)
  for (const z of [-8.033, -2.735, 2.563, 7.861]) {
    const a = group(g, east / 2, top + 2.128, z)
    add(a, plane(3.51, 4.436), pane).rotation.x = half
    for (let j = -3; j <= 3; j++) box(a, j * 0.493, -0.04, 0, 0.037, 0.066, 4.421, 0x8293a3)
    for (let j = -5; j <= 5; j++) box(a, 0, -0.042, j * 0.414, 3.471, 0.056, 0.031, 0x899aa9)
    for (const s of [-1, 1]) {
      for (const [y, t, h, col] of [
        [0.012, 0.121, 0.232, 0xcac3bd],
        [-0.112, 0.211, 0.097, 0xf2ece7],
        [-0.198, 0.12, 0.065, 0xb6b7be],
        [-0.278, 0.153, 0.136, 0xe4e2df],
        [-0.373, 0.268, 0.069, 0xf1eded],
        [-0.429, 0.319, 0.039, 0xd8d7d6],
      ]) {
        box(a, s * 1.792, y, 0, t, h, 4.61, col)
        box(a, 0, y, s * 2.254, 3.509, h, t, col)
      }
      for (let j = -10; j <= 10; j++) box(a, s * 1.744, -0.185, j * 0.204, 0.163, 0.114, 0.066, 0xfffaf0)
      for (let j = -8; j <= 8; j++) box(a, j * 0.204, -0.185, s * 2.184, 0.065, 0.114, 0.147, 0xfffaf0)
    }
  }
}
export function italianRooms(scene, cuts, texture) {
  const g = group(scene, ...[italianOrigin[0], 0, italianOrigin[1]], italianAngle)
  const low = group(g, 0, -drop, 0)
  const oak = texture ? texture('/textures/oak.jpg') : null
  const slab = (p, x, z, w, d, red) => {
    add(p, plane(w, d).translate(x, -z, 0), parquet(oak, red), 0, 0.011, 0).rotation.x = -half
  }
  slab(g, east / 2, -0.085, east + 0.06, south - north + 0.08, true)
  slab(low, (end - 14.8) / 2, 0, 14.8 + end, sideWall(1) * 2, false)
  slab(low, (-44.58 - 19.54) / 2, 0, 25.04, 10.36, false)
  const red = fabric(true),
    blue = fabric(false)
  const cut = (x, z, w, d) => cuts.push([...italianPoint(x, z), (w + 0.021 * d) / 2, (d + 0.021 * w) / 2])
  const rail = (a, x, z, len, yaw = 0) => {
    const q = group(a, x, 0, z, yaw),
      n = Math.ceil(len / 1.89)
    for (let i = 0; i <= n; i++) {
      const u = len * (i / n - 0.5)
      post(q, u, 0.234, 0, 0.012, 0.468, railColor)
      post(q, u, 0.023, 0, 0.094, 0.026, 0x382a29)
      post(q, u, 0.46, 0, 0.021, 0.037, 0x927758)
    }
    box(q, 0, 0.464, 0, len + 0.027, 0.011, 0.011, 0x514640)
    cut(x, z, yaw ? 0.042 : len, yaw ? len : 0.042)
  }
  wall(g, red, 0, 0, half, pier * 2, true)
  for (const sign of [-1, 1]) {
    const e = sign < 0 ? -north : south
    wall(g, red, 0, (sign * (outer + e)) / 2, half, e - outer, true)
    wall(g, red, 0, (sign * (outer + pier)) / 2, half, outer - pier, true, 3.87)
    stairPassage(g, sign)
    rail(g, 0.585, (sign * (outer + e - 0.187)) / 2, e - outer - 0.187, half)
  }
  rail(g, 0.581, 0, pier * 2 - 0.031, half)
  wall(g, red, east / 2, south, pi, east, true)
  const [left, right] = rosaWindows
  for (const [a, b] of [
    [0, left[0]],
    [left[1], right[0]],
    [right[1], east],
  ]) {
    wall(g, red, (a + b) / 2, north, 0, b - a, true)
    rail(g, (a + b) / 2, north + 0.59, b - a - 0.017)
  }
  for (const [lo, hi] of rosaWindows) {
    const u = (lo + hi) / 2,
      w = hi - lo
    northWindow(g, u, w)
    wall(g, red, u, north, 0, w, true, 5.138)
    for (const edge of [lo + 0.248, hi - 0.248]) cut(edge, north + 0.266, 0.446, 0.435)
  }
  for (const [a, b] of [
    [north, entrance.lo],
    [entrance.hi, south],
  ]) {
    wall(g, red, east, (a + b) / 2, -half, b - a, true)
    rail(g, east - 0.584, (a + b) / 2, b - a - 0.14, half)
  }
  wall(g, red, east, (entrance.lo + entrance.hi) / 2, -half, entrance.hi - entrance.lo, true, entrance.height)
  for (const z of [7.016, 8.909]) box(g, east + 0.091, 2.22, z, 0.261, 4.44, 0.052, 0x503834)
  box(g, east + 0.267, 4.465, 7.962, 0.644, 0.058, 1.944, 0x5d463b)
  sky(g)
  // The lower, slate-blue room has a flat, light ceiling, a long west
  // extension and a broad cross passage before the stair lobby.
  wall(low, blue, end, 0, -half, 2 * pier, false)
  rail(low, end - 0.535, 0, 2 * pier - 0.04, half)
  for (const s of [-1, 1]) {
    wall(low, blue, end, (s * (outer + pier)) / 2, -half, outer - pier, false, 5.351)
    const extent = sideWall(s)
    wall(low, blue, end, (s * (extent + outer)) / 2, -half, extent - outer, false)
    const yaw = s < 0 ? 0 : pi
    const a = -14.69,
      b = -6.205
    wall(low, blue, (a + b) / 2, s * extent, yaw, b - a, false)
    for (const x of [b, end]) {
      box(low, x, 1.991, s * extent, 0.055, 3.982, 0.29, 0x1b202a)
    }
    box(low, (b + end) / 2, 3.99, s * extent, end - b, 0.062, 0.33, 0x202735)
    // Doors to 721 and 728 in the paired niches near the stairs.
    wall(low, blue, (b + end) / 2, s * extent, yaw, end - b, false, 3.982)
    rail(low, (a + b) / 2, s * (extent - 0.54), b - a - 0.06)
    wall(low, blue, -32.02, s * 5.153, yaw, 25.008, false, 4.088)
  }
  const roof = finish(`void main(){float k=.731+.15*cos(p.x*.42)+.035*patina(p.xy*3.);
  gl_FragColor=vec4(vec3(.778,.832,.906)*k,1.);}`)
  add(low, plane(10.7, 15.04), roof, -9.695, 8.111, 0).rotation.x = half
  add(low, plane(24.689, 10.447), roof, -32.023, 8.117, 0).rotation.x = half
  for (const [x, z, w, d] of italianBenches) {
    bench(x > 0 ? g : low, x, z, w, d)
    cut(x, z, w, d)
  }
}
function frameMaterial(w, texture) {
  const map = texture('/views/' + w.ark + '-' + w.frameImage + '.jpg')
  return mat({ map, color: w.id === 1586 ? 0xeff0df : 0xe2ceae })
}
// UVs only, leaving all object photographs as published. The frame of
// INV 584 extends into an arched cartouche above the canvas.
function cropped(w, h, [x, y, x1, y1]) {
  const panel = plane(w, h),
    a = panel.attributes.uv
  for (let j = 0; j < 4; j++) a.setXY(j, x + (x1 - x) * a.getX(j), 1 - y1 + (y1 - y) * a.getY(j))
  return panel
}
function contact(g, w, h, oct = false) {
  const shade = finish(
    `
  uniform vec2 extent;
  void main(){vec2 gap=abs(p.xy)-extent;
  float d=length(max(gap,vec2(0.)));
  ${oct ? 'd=max(d,.7071*(gap.x+gap.y+.406));' : ''}
  gl_FragColor=vec4(.008,.004,.006,.73*exp(-12.9*d));}`,
    { extent: { value: new T.Vector2(w / 2, h / 2) } },
  )
  shade.transparent = true
  shade.depthWrite = false
  add(g, plane(w + 0.59, h + 0.63), shade, 0.043, -0.056, -0.01)
}
function suspend(g, w, width, height) {
  const span = (w.zone.n === '717' ? top : navyTop) - w.y
  for (const s of [-1, 1]) {
    box(g, s * width * 0.411, span / 2, -0.004, 0.0042, span, 0.006, 0x39221c)
    box(g, s * (width * 0.5 - 0.007), 0, 0.082, 0.018, height, 0.053, 0x906438)
    box(g, 0, s * (height * 0.5 - 0.007), 0.082, width, 0.014, 0.052, 0xad7746)
  }
}
// Shape the actual frame before applying its photograph. Otherwise the white
// studio surround or the corners of an octagonal canvas would cover the wall.
function framedSurface(width, height, boundary, rect) {
  const edges = boundary.map(([u, v]) => new T.Vector2((u - 0.5) * width, (0.5 - v) * height))
  const shape = new T.Shape(edges)
  const surface = new T.ShapeGeometry(shape)
  const [x0, y0, x1, y1] = rect,
    pos = surface.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / width + 0.5,
      v = 0.5 - pos.getY(i) / height
    surface.attributes.uv.setXY(i, x0 + u * (x1 - x0), 1 - y0 - v * (y1 - y0))
  }
  return { shape, surface }
}
const octagon = [
  [0.217, 0],
  [0.783, 0],
  [1, 0.136],
  [1, 0.864],
  [0.783, 1],
  [0.217, 1],
  [0, 0.864],
  [0, 0.136],
]
// Paired gilt frames have shells at the corners and centres of the rails.
const scrolls = [
  [0.012, 0.044],
  [0.058, 0.008],
  [0.174, 0.021],
  [0.29, 0.046],
  [0.414, 0.041],
  [0.5, 0.017],
  [0.586, 0.041],
  [0.71, 0.046],
  [0.826, 0.021],
  [0.942, 0.008],
  [0.988, 0.044],
  [0.969, 0.185],
  [0.968, 0.283],
  [0.986, 0.458],
  [0.992, 0.512],
  [0.969, 0.698],
  [0.969, 0.81],
  [0.986, 0.954],
  [0.935, 0.989],
  [0.824, 0.974],
  [0.677, 0.956],
  [0.56, 0.955],
  [0.5, 0.986],
  [0.44, 0.955],
  [0.323, 0.956],
  [0.176, 0.974],
  [0.065, 0.989],
  [0.014, 0.954],
  [0.031, 0.81],
  [0.031, 0.698],
  [0.008, 0.512],
  [0.014, 0.458],
  [0.032, 0.283],
  [0.031, 0.185],
]
function shapedPicture(g, w, tex, texture, oct) {
  const outline = oct ? octagon : scrolls
  const { shape, surface } = framedSurface(
    w.fw,
    w.fh,
    outline,
    oct ? [0.014, 0.01, 0.986, 0.99] : [0.012, 0.018, 0.988, 0.982],
  )
  const edge = new T.ExtrudeGeometry(shape, {
    depth: 0.068,
    bevelSegments: 3,
    bevelSize: 0.007,
    bevelThickness: 0.008,
    steps: 1,
  })
  const metal = finish(`void main(){
   float shininess=pow(abs(dot(n,normalize(v))),5.);
   float gold=.56+.145*noise(p.xy*88.)+.165*n.y+.14*n.x;
   gl_FragColor=vec4(vec3(.58,.316,.094)*gold+vec3(.39,.26,.123)*shininess,1.);
 }`)
  add(g, edge, metal, 0, 0, 0.012)
  add(g, surface, frameMaterial(w, texture), 0, 0, 0.091)
  contact(g, w.fw, w.fh, oct)
  const c = oct ? 0.305 : 0.412
  for (const s of [-1, 1]) {
    const len = navyTop - w.y
    box(g, s * c * w.fw, len / 2, -0.004, 0.004, len, 0.006, 0x15171c)
  }
  const boundary = oct
    ? octagon
    : [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]
  const trim = oct ? [0.023, 0.022, 0.973, 0.978] : [0.011, 0.014, 0.988, 0.986]
  const canvas = framedSurface(w.width, w.height, boundary, trim).surface
  const face = add(g, canvas, mat({ map: tex }), 0, 0, 0.095)
  face.userData.art = w.id
  if (typeof document !== 'undefined') label(g, w)
  return face
}
// The photographic record of Juno shows an unframed transferred fresco.
// Sweep a continuous gilt profile around the measured outer ellipse. Preserve
// the recorded canvas dimensions separately from the smaller sight opening.
function ovalFresco(g, w, tex) {
  const count = 128,
    a = w.fw / 2,
    b = w.fh / 2
  const profile = [
    [0, 0.016],
    [0, 0.064],
    [0.009, 0.091],
    [0.021, 0.104],
    [0.033, 0.107],
    [0.044, 0.098],
    [0.051, 0.082],
    [0.06, 0.083],
    [0.065, 0.092],
    [0.071, 0.093],
    [0.079, 0.071],
    [0.095, 0.067],
    [0.101, 0.077],
    [0.11, 0.076],
    [0.116, 0.058],
    [0.116, 0.045],
  ]
  const positions = [],
    indices = []
  const boundary = []
  for (let i = 0; i < count; i++) {
    const t = (2 * pi * i) / count,
      x = Math.cos(t),
      y = Math.sin(t)
    boundary.push([0.5 + 0.5 * x, 0.5 - 0.5 * y])
    for (const [inset, z] of profile) positions.push((a - inset) * x, (b - inset) * y, z)
    const first = i * profile.length,
      next = ((i + 1) % count) * profile.length
    for (let j = 1; j < profile.length; j++) {
      const u = first + j - 1,
        v = next + j - 1
      indices.push(u, v, u + 1, v, v + 1, u + 1)
    }
  }
  const edge = new T.BufferGeometry()
  edge.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  edge.setIndex(indices)
  edge.computeVertexNormals()
  const metal = finish(`void main(){
    vec3 normal=normalize(n);
    vec3 lamp=normalize(vec3(-.53,.77,.64));
    float highlight=pow(max(0.,dot(normal,normalize(lamp+normalize(v)))),21.);
    float base=.35+.49*max(0.,dot(normal,lamp))+.17*patina(p.xy*17.)+.055*noise(p.xy*184.);
    gl_FragColor=vec4(vec3(.84,.487,.145)*base+vec3(.6,.43,.27)*highlight,1.);
  }`)
  add(g, edge, metal, 0, 0, 0)
  const shadow = finish(
    `uniform vec2 axes;
  void main(){
    float gap=max(0.,length(p.xy/axes)-1.);
    gl_FragColor=vec4(.008,.005,.011,.69*exp(-gap*18.));
  }`,
    { axes: { value: new T.Vector2(a, b) } },
  )
  shadow.transparent = true
  shadow.depthWrite = false
  add(g, plane(w.fw + 0.56, w.fh + 0.79), shadow, 0.043, -0.046, -0.009)
  for (const sign of [-1, 1]) {
    const len = navyTop - w.y
    box(g, sign * 0.48 * a, len / 2, -0.003, 0.004, len, 0.005, 0x16171c)
  }
  const canvas = framedSurface(w.fw - 0.221, w.fh - 0.221, boundary, [0.016, 0.012, 0.984, 0.988]).surface
  const face = add(g, canvas, mat({ map: tex }), 0, 0, 0.054)
  face.userData.art = w.id
  if (typeof document !== 'undefined') label(g, w)
  return face
}
export function italianPainting(scene, w, tex, texture) {
  const a = group(scene, w.x, w.y + w.base, w.z, w.angle)
  if (w.id === 1608) return ovalFresco(a, w, tex)
  if (w.id === 1601 || w.id === 1602) return shapedPicture(a, w, tex, texture, true)
  if (w.id === 1604 || w.id === 1605) return shapedPicture(a, w, tex, texture, false)
  const crest = w.id === 1586
  const h = crest ? w.fh - 0.329 : w.fh,
    offset = crest ? -0.1645 : 0
  const g = group(a, 0, offset, 0)
  const gold = frameMaterial(w, texture)
  const photo = cropped(w.fw, h, [0.007, crest ? 0.107 : 0.005, 0.994, 0.996])
  contact(g, w.fw, h)
  box(g, 0, 0, 0.034, w.fw, h, 0.071, 0x694126)
  add(g, photo, gold, 0, 0, 0.091)
  if (crest) {
    const points = [
      [0.215, 0.112],
      [0.288, 0.067],
      [0.327, 0.053],
      [0.35, 0.032],
      [0.398, 0.051],
      [0.432, 0.022],
      [0.498, 0.009],
      [0.622, 0.021],
      [0.675, 0.071],
      [0.712, 0.104],
      [0.733, 0.116],
    ]
    const outline = new T.Shape(points.map(([u, v]) => new T.Vector2((u - 0.5) * w.fw, (0.5 - v) * w.fh)))
    const geo = new T.ShapeGeometry(outline),
      pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++)
      geo.attributes.uv.setXY(i, pos.getX(i) / w.fw + 0.5, pos.getY(i) / w.fh + 0.5)
    add(a, geo, gold, 0, 0, 0.096)
  }
  suspend(g, { ...w, y: w.y + offset }, w.fw, h)
  const trim =
    w.id === 1595
      ? [0.022, 0.026, 0.978, 0.971]
      : w.id === 1596
        ? [0.018, 0.027, 0.981, 0.972]
        : w.id === 1600
          ? [0.021, 0.016, 0.98, 0.987]
          : w.id === 1594
            ? [0.021, 0.011, 0.976, 0.991]
            : w.id === 1586
              ? [0.009, 0.014, 0.99, 0.986]
              : [0.03, 0.025, 0.971, 0.975]
  // The gilt corners of RF 1983 30 belong to the rectangular frame.
  // Only the actual oval is a selectable image.
  let canvas
  if (w.id === 1612) {
    const ellipse = Array.from({ length: 96 }, (_, i) => [
      0.5 + 0.5 * Math.cos((2 * pi * i) / 96),
      0.5 + 0.5 * Math.sin((2 * pi * i) / 96),
    ])
    canvas = framedSurface(w.width, w.height, ellipse, [0.024, 0.021, 0.974, 0.978]).surface
  } else canvas = cropped(w.width, w.height, w.id >= 1611 ? [0.016, 0.016, 0.984, 0.984] : trim)
  const face = add(g, canvas, mat({ map: tex }), 0, 0, 0.099)
  face.userData.art = w.id
  if (typeof document !== 'undefined') {
    if (w.id < 1589 && w.id !== 1586) return face
    label(a, w)
  }
  return face
}
// A homography maps each full installation view to the photographed
// quadrilateral. This avoids substituting an unverified object photograph.
function photoSurface(w) {
  const { width, height, quad, shape } = w,
    [pw, ph] = w.room.pixels
  const [x0, y0, x1, y1, x2, y2, x3, y3] = quad
  const dx = x0 - x1 + x2 - x3,
    dy = y0 - y1 + y2 - y3
  const den = (x1 - x2) * (y3 - y2) - (x3 - x2) * (y1 - y2)
  const h = ((y3 - y2) * dx - (x3 - x2) * dy) / den,
    k = ((x1 - x2) * dy - (y1 - y2) * dx) / den
  const point = (s, t) => new T.Vector2((s - 0.5) * width, (0.5 - t) * height)
  const oct = [
    [0, 0.138],
    [0.21, 0],
    [0.789, 0],
    [1, 0.138],
    [1, 0.859],
    [0.793, 1],
    [0.212, 1],
    [0, 0.859],
  ]
  const shape2 = new T.Shape()
  if (shape === 'oval') shape2.absellipse(0, 0, width / 2, height / 2, 0, 2 * pi, false, 0)
  else shape2.setFromPoints(oct.map(([u, v]) => point(u, v)))
  const mesh = shape === 'rect' ? new T.PlaneGeometry(width, height, 11, 11) : new T.ShapeGeometry(shape2, 32)
  const pos = mesh.attributes.position,
    uv = mesh.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const u = 0.5 + pos.getX(i) / width,
      v = 0.5 - pos.getY(i) / height
    const q = 1 + u * h + v * k
    const coord = (a, b, c) => (a + u * (b * (1 + h) - a) + v * (c * (1 + k) - a)) / q
    uv.setXY(i, coord(x0, x1, x3) / pw, 1 - coord(y0, y1, y3) / ph)
  }
  return mesh
}
export function italianObservations(scene, texture) {
  return italianDetails.map((w) => {
    const g = group(scene, w.x, w.y + w.base, w.z, w.angle)
    if (w.shape === 'rect') {
      contact(g, w.width, w.height)
      box(g, 0, 0, 0.034, w.width, w.height, 0.077, 0x62411f)
      suspend(g, w, w.width, w.height)
    } else {
      const outline = photoSurface(w)
      add(g, outline, mat({ color: 0x4e321d }), 0, 0, 0.053)
      for (const s of [-1, 1])
        box(g, s * w.width * 0.309, (navyTop - w.y) / 2, -0.003, 0.004, navyTop - w.y, 0.004, 0x211818)
    }
    const mesh = add(g, photoSurface(w), mat({ map: texture('/rooms/' + w.room.file + '.jpg') }), 0, 0, 0.093)
    mesh.userData.study = w
    return mesh
  })
}
