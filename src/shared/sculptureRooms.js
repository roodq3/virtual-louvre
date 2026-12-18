import * as T from 'three'
import { add, box, group, plane, mat, post } from '../core/scene.js'
import { east, zero, barriers, wood, thresholds } from '../rooms/thorvaldsen/thorvaldsen.js'
export function sculptureRooms(scene, cuts, tex) {
  cuts.push(...barriers)
  suite(group(scene, east, 0, zero, Math.PI), tex)
}
const pi = Math.PI,
  half = pi / 2
const gold = 0xb58845,
  shadow = 0x786242,
  frame = 0xd5c7b0,
  paper = 0xf6ebd6,
  pale = 0xe4dbca
const wallVertex = `varying vec3 v; varying vec2 t;
void main(){t=uv;v=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`
function surface(tex, kind) {
  return new T.ShaderMaterial({
    uniforms: { plaster: { value: tex('/textures/plaster.jpg') }, kind: { value: kind } },
    side: T.DoubleSide,
    vertexShader: wallVertex,
    fragmentShader: `
 varying vec3 v; varying vec2 t; uniform sampler2D plaster;uniform float kind;
 void main(){
 vec3 p=vec3(284.895-v.x,v.y,v.z-248.69);
 vec3 n=abs(normalize(cross(dFdx(v),dFdy(v))));
 vec2 uv=vec2(v.x+v.z,v.y);
 float grain=texture2D(plaster,.26*uv).r;
 float dist=min(abs(p.z+7.28),min(abs(p.z+2.45),abs(p.z-2.2)));
 float sun=exp(-.47*dist*dist)*(.42+exp(-.6*p.x));
 float edge=smoothstep(.0,.115,min(.5-abs(t.x-.5),.5-abs(t.y-.5)));
 float light=(.75+.38*grain)*(.83+.17*edge)*(.63+.48*smoothstep(.1,1.5,v.y))*(.84+.31*n.z+.12*n.y);
 light+=.75*sun;
 float spill=exp(-.12*abs(p.x-2.)-.09*abs(p.z+3.));
 vec3 col=vec3(.268,.047,.019)*light*(.62+.48*spill);
 if(kind==1.)col=vec3(.756,.602,.417)*light;
 if(kind==2.)col=vec3(.767,.708,.629)*(.53+.34*edge+.11*grain+.29*sun);
 if(kind==3.){
  float a=texture2D(plaster,uv.yx*.5).g;
  float b=sin(v.x*11.73+v.z*12.3+v.y*7.+grain*19.+a*9.);
  float line=pow(abs(b),79.);
  col=mix(vec3(.049,.026,.022)+vec3(.045,.018,.016)*grain,vec3(.67,.59,.49),.51*line+.07*pow(abs(b),5.));
  col*=.77+.46*n.x+.09*sun;
 }
 if(kind==4.)col=vec3(.64,.202,.055)*(.78+.87*t.y+.48*edge+.53*pow(max(0.,cos(t.x*25.1+2.44)),6.)*t.y*t.y);
 if(kind==5.)col=vec3(.321,.082,.043)*(.61+.41*edge+.38*n.z+.27*n.y+.217*grain);
 if(kind==6.)col=vec3(.72,.85,1.)*(.95+.48*t.y-.21*t.x+.052*sin(290.*t.x))*(.8+.29*edge);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  })
}
function panel(g, m, x, y, z, w, h, a = 0) {
  return add(g, plane(w, h), m, x, y, z, a)
}
function block(g, m, x, y, z, w, h, d) {
  return add(g, new T.BoxGeometry(w, h, d), m, x, y, z)
}
function surround(g, x, y, z, w, h, b, depth, c) {
  for (const f of [-0.5, 0.5]) {
    box(g, x + w * f, y, z, b, h + b, depth, c)
    box(g, x, y + h * f, z, w, b, depth, c)
  }
}
function roomNo(g, n, x, y) {
  box(g, x, y, 0.1, 0.41, 0.209, 0.04, shadow)
  if (typeof document === 'undefined') return
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 260
  const c = cv.getContext('2d')
  c.fillStyle = '#a3845a'
  c.fillRect(0, 0, 512, 260)
  c.fillStyle = '#eadebd'
  c.font = '173px Georgia,serif'
  c.textAlign = 'center'
  c.fillText(n, 256, 161)
  c.fillStyle = '#493829'
  c.font = 'bold 49px Georgia,serif'
  c.fillText('D E N O N', 256, 234)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  panel(g, mat({ map: tex }), x, y, 0.123, 0.4, 0.2)
}
function partition(p, m, i) {
  const [s, c, w] = thresholds[i],
    end = i ? 7.55 : 4.805,
    h = i ? 2.64 : 2.79
  const g = group(p, c, 0, -s)
  const a = c - w / 2,
    b = c + w / 2
  for (const [x, width] of [
    [-c + a / 2, a],
    [w / 2 + (end - b) / 2, end - b],
  ]) {
    block(g, m.red, x, 1.93, 0, width, 3.86, 0.155)
    if (i) panel(g, m.cream, x, 1.94, -0.08, width, 3.88, pi)
    for (const f of [-1, 1]) box(g, x, 0.05, 0.088 * f, width, 0.1, 0.054, frame)
  }
  block(g, m.red, 0, (h + 3.86) / 2, 0, w, 3.86 - h, 0.155)
  if (i) panel(g, m.cream, 0, (h + 3.86) / 2, -0.08, w, 3.86 - h, pi)
  const wood = i ? frame : pale
  for (const f of [-1, 1]) {
    box(g, f * (w / 2 + 0.041), h / 2, 0, 0.083, h, 0.32, wood)
    for (const t of [-1, 1]) {
      box(g, f * (w / 2 + 0.067), h / 2, t * 0.175, 0.119, h, 0.029, wood)
      box(g, f * (w / 2 + 0.103), h / 2, t * 0.2, 0.022, h, 0.025, paper)
    }
    const leaf = group(g, f * (w / 2 + 0.012), 0, 0.162, -f * 1.734)
    const x = -f * (w * 0.25 - 0.023)
    box(leaf, x, h * 0.49, 0, w * 0.5 - 0.046, h * 0.97, 0.048, frame)
    for (const sign of [-1, 1])
      for (const [y, k] of [
        [0.39, 0.453],
        [1.394, 1.255],
        [2.352, 0.409],
      ]) {
        surround(leaf, x, y, sign * 0.028, w * 0.5 - 0.215, k, 0.028, 0.026, paper)
        surround(leaf, x, y, sign * 0.03, w * 0.5 - 0.252, k - 0.044, 0.013, 0.019, 0xa3947b)
      }
    box(leaf, 2 * x + f * 0.043, 1.01, 0, 0.021, 0.163, 0.128, gold)
  }
  box(g, 0, h + 0.069, 0, w + 0.25, 0.138, 0.375, wood)
  box(g, 0, h + 0.14, 0.0, w + 0.33, 0.043, 0.41, paper)
  box(g, 0, 0.012, 0.018, w, 0.02, 0.237, shadow)
  roomNo(g, String(400 + i), w / 2 + 0.416, h + 0.222)
}
function windowBay(p, m, s, width, bottom, H) {
  const g = group(p, 0.042, 0, -s, half)
  const h = H - bottom
  panel(g, m.light, 0, bottom + h / 2, 0, width, h)
  for (const f of [-1, 1]) {
    const x = f * (width / 2 + 0.056)
    box(g, x, H / 2, 0.115, 0.117, H, 0.234, pale)
    box(g, x, H / 2, 0.244, 0.15, H, 0.04, frame)
    box(g, x, H / 2, 0.272, 0.025, H, 0.036, paper)
    box(g, f * (width / 2 - 0.02), bottom + h / 2, 0.024, 0.04, h, 0.05, 0x9e8f7c)
  }
  box(g, 0, bottom * 0.5, 0.09, width, bottom, 0.171, frame)
  box(g, 0, bottom + 0.015, 0.14, width + 0.075, 0.055, 0.298, paper)
  box(g, 0, bottom + h / 2, 0.031, 0.028, h, 0.054, 0x988571)
  for (let i = 1; i <= 3; i++) box(g, 0, bottom + (h * i) / 4, 0.031, width, 0.028, 0.044, 0x978575)
  box(g, 0, H + 0.065, 0.121, width + 0.2, 0.123, 0.268, pale)
}
function reflection() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: wallVertex,
    fragmentShader: `
 varying vec3 v;varying vec2 t;
 void main(){
  vec3 r=normalize(v-cameraPosition);
  float x=1.34*r.x+r.z*.82+.145*v.y;
  float spec=pow(abs(cos(4.6*x)),22.)*(.67+.33*sin(x*141.));
  float edge=1.-smoothstep(0.,.009,.5-max(abs(t.y-.5),abs(t.x-.5)));
  gl_FragColor=vec4(.67,.81,1.,.022+.136*spec+.22*edge);
  #include <colorspace_fragment>
 }`,
  })
}
function cloche(g, m, bottom, h, w, d) {
  for (const a of [-1, 1]) {
    panel(g, m.glass, 0, bottom + h / 2, (a * d) / 2, w, h)
    panel(g, m.glass, (a * w) / 2, bottom + h / 2, 0, d, h, half)
    for (const b of [-1, 1]) box(g, (a * w) / 2, bottom + h / 2, (b * d) / 2, 0.005, h, 0.005, 0x8e9da0)
    for (const y of [bottom, bottom + h]) {
      box(g, 0, y, (a * d) / 2, w, 0.006, 0.007, 0x92a2a3)
      box(g, (a * w) / 2, y, 0, 0.007, 0.006, d, 0x99a6a0)
    }
  }
  panel(g, m.glass, 0, bottom + h, 0, w, d).rotation.x = -half
}
function pedestal(g, m, bottom, w, d) {
  block(g, m.rust, 0, bottom / 2, 0, w, bottom, d)
  box(g, 0, 0.038, 0, w + 0.014, 0.076, d + 0.014, 0x635148)
  box(g, 0, bottom - 0.013, 0, w, 0.026, d, 0x9a9696)
}
function display(g, m) {
  const { width: w, shelf: y } = wood,
    top = 2.438,
    oak = 0x80512b,
    blond = 0xb7854e
  block(g, m.lining, 0, 1.568, -0.288, w, 1.626, 0.093)
  box(g, 0, 0.813, 0, w + 0.05, 0.114, 0.52, oak)
  box(g, 0, y - 0.008, 0, w, 0.016, 0.477, 0xfbe8b5)
  for (const x of [-1, 1]) {
    const k = (x * w) / 2
    box(g, k, 0.423, 0, 0.11, 0.835, 0.43, oak)
    box(g, k, 0.061, 0, 0.158, 0.116, 0.518, 0x553821)
    box(g, k, 1.617, 0.011, 0.074, 1.57, 0.52, oak)
    box(g, k, 1.621, 0.291, 0.03, 1.558, 0.031, blond)
    box(g, k, 1.621, 0.306, 0.009, 1.558, 0.013, gold)
  }
  for (const [h, d, t, c] of [
    [0.739, 0.511, 0.042, blond],
    [0.849, 0.564, 0.037, blond],
    [top, 0.593, 0.099, oak],
    [2.361, 0.552, 0.051, blond],
    [2.508, 0.615, 0.049, blond],
    [2.546, 0.649, 0.032, oak],
    [2.336, 0.443, 0.012, 0xffcc69],
  ])
    box(g, 0, h, 0, w + d - 0.425, t, d, c)
  panel(g, m.glass, 0, 1.608, 0.266, w, 1.466)
  for (const x of [-0.72, 0.789]) {
    box(g, x, 1.609, 0.269, 0.036, 1.494, 0.055, 0x624525)
    box(g, x + 0.012, 1.609, 0.304, 0.005, 1.494, 0.017, blond)
  }
  for (const [x, l, h] of [
    [0.235, 0.247, 0.627],
    [0.81, 0.237, 0.665],
    [1.436, 0.33, 0.616],
    [2.04, 0.25, 0.65],
  ]) {
    box(g, x - w / 2, y + h - 0.014, -0.162, l, 0.027, 0.143, 0xdf9e69)
  }
  for (const [x, h] of [
    [0.605, 0.038],
    [0.888, 0.074],
  ])
    box(g, x - w / 2, y + h / 2, 0, 0.151, h, 0.16, 0xfcdeaa)
  for (const x of [0.16, 0.419, 0.614, 0.91, 1.223, 1.753, 2.014])
    box(g, x - w / 2, y + 0.013, 0.209, 0.132, 0.004, 0.049, paper).rotation.x = 0.225
}
function collections(p, m) {
  const stand = group(p, 0.562, 0, 7.31)
  block(stand, m.onyx, 0, 0.675, 0, 0.423, 1.12, 0.449)
  for (const [w, y, h, col] of [
    [0.536, 0.082, 0.16, 0x3a302d],
    [0.511, 0.177, 0.044, frame],
    [0.469, 0.215, 0.039, pale],
    [0.436, 1.235, 0.01, 0x594541],
  ])
    box(stand, 0, y, 0, w, h, w, col)
  for (const s of [-2.86, -1.97]) {
    const g = group(p, 0.54, 0, -s, half)
    pedestal(g, m, 1.015, 0.625, 0.62)
    cloche(g, m, 1.015, 0.99, 0.62, 0.613)
  }
  const girl = group(p, 2.084, 0, 2.09)
  pedestal(girl, m, 1.205, 0.613, 0.611)
  block(girl, m.rust, 0, 1.305, 0, 0.207, 0.202, 0.192)
  cloche(girl, m, 1.205, 1.17, 0.608, 0.608)
  box(p, 3.88, 1.298, 0.144, 0.466, 0.026, 0.107, 0x884730)
  const bust = group(p, 0.812, 0, -1.912)
  post(bust, 0, 0.499, 0, 0.327, 1.002, 0xeedcb7)
  for (let i = 0; i < 26; i++) {
    const a = (pi * i) / 13
    post(bust, Math.sin(a) * 0.322, 0.486, Math.cos(a) * 0.322, 0.019, 0.968, 0xccb99b)
  }
  post(bust, 0, 1.004, 0, 0.344, 0.057, pale)
  const poet = group(p, 0.528, 0, -3.045)
  block(poet, m.onyx, 0, 0.626, 0, 0.337, 1.249, 0.337)
  box(poet, 0, 0.054, 0, 0.423, 0.111, 0.423, 0x62493c)
  box(poet, 0, 1.246, 0, 0.375, 0.034, 0.37, pale)
  for (const [y, r, h] of [
    [1.274, 0.102, 0.023],
    [1.302, 0.076, 0.04],
    [1.344, 0.053, 0.06],
  ])
    post(poet, 0, y, 0, r, h, frame)
  const samson = group(p, 4.218, 0, -2.217)
  box(samson, 0, 0.484, 0, 0.642, 0.968, 0.625, 0xded2c2)
  for (const [w, h, y, c] of [
    [0.75, 0.128, 0.064, 0x938575],
    [0.681, 0.044, 0.151, frame],
    [0.712, 0.056, 0.966, pale],
  ])
    box(samson, 0, y, 0, w, h, w, c)
  display(group(p, wood.left + wood.width / 2, 0, -(wood.front + wood.back) / 2), m)
  const saint = group(p, 0.971, 0, -10.003)
  box(saint, 0, 0.373, 0, 1.338, 0.746, 0.648, 0xe0d0b6)
  box(saint, 0, 0.753, 0, 1.353, 0.038, 0.662, 0x705b42)
  cloche(saint, m, 0.772, 1.538, 1.324, 0.641)
  for (const y of [0.786, 2.309])
    for (const sign of [-1, 1]) {
      box(saint, 0, y, 0.321 * sign, 1.347, 0.026, 0.022, shadow)
      box(saint, 0.662 * sign, y, 0, 0.022, 0.026, 0.657, shadow)
    }
  for (const sign of [-1, 1]) box(saint, sign * 0.662, 1.536, 0.321, 0.019, 1.543, 0.019, shadow)
}
function lighting(p, m) {
  for (const x of [1.492, 3.34])
    for (const z of [2.37, 6.742]) {
      box(p, x, 3.544, z, 0.071, 0.068, 2.215, 0x857870)
      box(p, x, 3.502, z, 0.044, 0.019, 2.043, 0xfff9e4)
      for (const f of [-1, 1]) box(p, x, 3.486, z + f * 0.835, 0.061, 0.053, 0.12, 0xe4daca)
    }
  const c = group(p, 3.903, 3.042, -2.22)
  const brass = mat({ color: gold }),
    bulb = mat({ color: 0xfffad8 })
  post(c, 0, 0.113, 0, 0.028, 0.816, gold)
  for (const [y, r] of [
    [0.123, 0.115],
    [-0.178, 0.108],
    [-0.27, 0.073],
  ])
    add(c, new T.SphereGeometry(r, 18, 12), brass, 0, y, 0)
  for (let i = 0; i < 8; i++) {
    const a = group(c, 0, 0, 0, (i * pi) / 4)
    const curve = new T.CatmullRomCurve3(
      [
        [0.019, -0.115],
        [0.219, -0.21],
        [0.387, -0.184],
        [0.414, -0.058],
      ].map(([x, y]) => new T.Vector3(x, y, 0)),
    )
    add(a, new T.TubeGeometry(curve, 16, 0.013, 6, false), brass)
    post(a, 0.414, -0.055, 0, 0.057, 0.024, gold)
    post(a, 0.414, -0.012, 0, 0.024, 0.097, frame)
    add(a, new T.SphereGeometry(0.048, 14, 9), bulb, 0.414, 0.073, 0).scale.y = 1.66
  }
  for (const s of [5.035, 8.333]) {
    const g = group(p, 0.97, 2.914, -s)
    post(g, 0, 0.374, 0, 0.011, 0.805, shadow)
    for (const y of [0.242, -0.241]) post(g, 0, y, 0, 0.225, 0.03, gold)
    for (let k = 0; k < 6; k++)
      post(g, 0.207 * Math.cos((k * pi) / 3), 0, 0.207 * Math.sin((k * pi) / 3), 0.011, 0.483, shadow)
    add(g, new T.CylinderGeometry(0.19, 0.192, 0.472, 24), mat({ color: 0xffe9b6 }))
    post(g, 0, -0.254, 0, 0.166, 0.01, 0xfffae9)
  }
}
function suite(p, tex) {
  const m = Object.fromEntries(
    ['red', 'cream', 'roof', 'onyx', 'lining', 'rust', 'light'].map((v, i) => [v, surface(tex, i)]),
  )
  m.glass = reflection()
  for (const [x, z, w, d, h] of [
    [2.41, 5.057, 4.822, 10.119, 3.597],
    [3.765, -2.16, 7.55, 4.43, 3.565],
    [0.969, -7.461, 2.44, 6.507, 3.411],
  ]) {
    panel(p, m.roof, x, h, z, w, d).rotation.x = half
    if (z < 0)
      for (const s of [-1, 1])
        for (const [t, r, c] of [
          [0.056, 0.129, paper],
          [0.138, 0.082, frame],
          [0.186, 0.05, gold],
        ]) {
          box(p, x, h - t, z + s * (d - r) * 0.5, w, r, r, c)
          box(p, x + s * (w - r) * 0.5, h - t, z, r, r, d, c)
        }
  }
  function field(x, z, w, a, c = m.red, h = 3.6) {
    const g = group(p, x, 0, z, a)
    panel(g, c, 0, h / 2, 0, w, h)
    box(g, 0, 0.048, 0.024, w, 0.093, 0.044, c === m.cream ? 0xd2b692 : 0x7c421e)
    if (c === m.cream) {
      box(g, 0, 0.548, 0.018, w, 1.094, 0.031, pale)
      for (const y of [0.077, 1.114, 1.152]) box(g, 0, y, 0.045, w, 0.026, 0.071, gold)
    }
  }
  field(0.021, 5.018, 10.04, half)
  field(4.774, 5.019, 10.052, -half)
  field(3.443, 9.982, 2.78, pi)
  field(0.024, -2.125, 4.26, half)
  field(7.498, -2.125, 4.27, -half)
  field(6.127, 0.079, 2.816, pi)
  field(0.021, -7.461, 6.454, half, m.cream)
  field(1.93, -5.45, 2.41, -half, m.cream)
  field(1.93, -9.988, 1.16, -half, m.cream)
  field(0.973, -10.556, 1.952, 0, m.cream)
  surround(p, 0.97, 1.575, -10.471, 1.771, 3.015, 0.045, 0.055, gold)
  windowBay(p, m, -7.287, 1.945, 0.703, 3.367)
  windowBay(p, m, -2.36, 2.15, 0.691, 3.342)
  windowBay(p, m, 2.218, 2.74, 0.728, 3.275)
  windowBay(p, m, 7.253, 3.443, 0.97, 3.107)
  for (const i of [0, 1]) partition(p, m, i)
  lighting(p, m)
  collections(p, m)
}
export const parquet = `
 if(level==0. && plan.x<438.32 && plan.x>426.65 && plan.y>367.02 && plan.y<398.89){
 vec2 q=vec2(284.895-p.x,p.y-248.69);
 if((q.y<0.&&q.x<4.85)||(q.y>=0.&&q.y<=4.32)||(q.y>4.32&&q.x<2.03)){
 vec2 st=q;
 float f=mod(st.x,1.88);
 float turn=step(.94,f);
 float a=mix(f,1.88-f,turn);
 vec2 board=vec2(a/.94,(st.y+a*.765)/.173);
 vec2 seam=abs(fract(board)-.5);
 float grain=fract(sin(dot(floor(board)+floor(st.x/.94),vec2(85.6,11.2)))*5887.);
 float wood=texture2D(oak,vec2(board.x,board.y*.096)+grain).r;
 float line=smoothstep(.485,.502,max(seam.y,seam.x));
 float dist=min(abs(q.y+7.28),min(abs(q.y+2.45),abs(q.y-2.22)));
 float lux=exp(-.93*dist*dist-.26*q.x);
 float contact=min(min(length(q-vec2(.56,-7.31)),length(q-vec2(.812,1.912))),min(length(q-vec2(4.218,2.217)),length(q-vec2(2.084,-2.09))));
 float sheen=exp(-.82*dist*dist)*smoothstep(.14,2.23,cameraPosition.x*-1.+p.x);
 color=vec3(.516,.329,.17)*(.41+.196*turn+.34*grain+.64*wood-.137*line)*(.73+.79*lux);
 color+=gloss*vec3(.69,.74,.94)*(.21+.53*sheen)+lux*vec3(.14,.11,.089);
 if(q.y>4.32)color=mix(color,texture2D(stone,q*.64).rgb*vec3(.83,.732,.604),.83);
 ao=(.736+.264*ao)*(.42+.58*smoothstep(.33,.686,contact));
 }
 }
`
