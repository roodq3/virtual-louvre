import * as T from 'three'
import { unit as U } from '../../core/palace.js'
import { box, add, group, plane, mat, post } from '../../core/scene.js'
import { barriers, mounts, panelSpacing, plinth } from './greek.js'

const pi = Math.PI,
  east = pi / 2,
  west = -east
const cream = 0xdecdb3,
  lintel = 0xcfbda3,
  iron = 0x383436,
  gilt = 0xc79441,
  bright = 0xffdf88
const square = Math.sqrt
const mount = (p, k) => group(p, mounts[k][0], 0, mounts[k][1], mounts[k][2])
function grid(parent, material, n, m, position) {
  const xyz = [],
    uv = [],
    indices = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y, z, s, t] = position(i / n, j / m)
      xyz.push(x, y, z)
      uv.push(s, 1 - t)
      if (i && j) {
        const k = j * (n + 1) + i
        indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  return add(parent, geo, material)
}
function masonry(tex) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { wall: { value: tex('/textures/plaster.jpg') } },
    vertexShader:
      'varying vec3 q;void main(){q=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
    fragmentShader: `varying vec3 q; uniform sampler2D wall;
  void main(){
    vec2 p=vec2(q.x+q.z,q.y);
    float row=floor(p.y/.387);
    vec2 tile=(p+vec2(.75*mod(row,2.),0.))/vec2(1.52,.387);
    float rnd=fract(sin(dot(floor(tile),vec2(27.45,74.785)))*2657.);
    vec2 d=abs(fract(tile)-.5);
    vec2 edge=smoothstep(vec2(0.),vec2(.002,.005)+fwidth(tile),.5-d);
    vec3 base=texture2D(wall,p*.211+vec2(rnd*.21,.1)).rgb;
    float joints=(.92+.08*edge.x*edge.y)*(.965+.06*rnd);
    vec3 n=normalize(cross(dFdx(q),dFdy(q)));
    float top=abs(n.y);
    float f=(.57+.43*smoothstep(0.,.86,q.y))*(.83+.17*abs(n.x)-.30*top);
    if(q.x<440.){
     f*=.53+.47*smoothstep(421.94,430.1,q.x);
     f*=.84+.13*abs(n.z)+.18*cos(1.2*q.y+q.z*.48);
     f+=.245*exp(-.89*abs(q.z-224.2))*smoothstep(425.,428.,q.x);
     f+=.245*exp(-.74*abs(q.z-234.19))*smoothstep(425.,428.,q.x);
    }else{
     f*=1.-.29*smoothstep(4.14,4.68,q.y);
     f+=.15*smoothstep(227.3,229.12,q.z);
    }
    float sun=exp(-.23*abs(q.z-220.))*step(q.x,440.) + exp(-.31*abs(q.z-229.))*step(440.,q.x);
    float stain=.91+.085*cos(q.y*.67)+.052*sin(p.x*1.53);
    gl_FragColor=vec4(mix(vec3(.89,.765,.604),base, .29)*vec3(.96,.855,.761)*stain*joints*f*(.79+.57*sun),1.);
    #include <colorspace_fragment>
  }`,
  })
}
function wall(g, m, x, y, z, w, h, a = 0) {
  return add(g, plane(w, h), m, x, y, z, a)
}
function arch(g, m, x, z, angle, width, base, rise, depth, top = 7.35) {
  const a = group(g, x, 0, z, angle)
  const profile = (t) => base + rise * Math.sin(t * pi)
  for (const s of [-1, 1])
    grid(a, m, 48, 1, (t, v) => [
      width * 0.5 * Math.cos(pi * t),
      profile(t) * (1 - v) + v * top,
      s * depth * 0.5,
      t,
      v,
    ])
  grid(a, m, 48, 4, (t, v) => [width * 0.5 * Math.cos(pi * t), profile(t), depth * (v - 0.5), t, v])
}
// A groin vault is the higher surface of two intersecting barrel vaults.
function groin(g, m, x1, x2, z1, z2) {
  const peak = (t) => square(Math.max(0, 1 - t * t))
  grid(g, m, 44, 48, (a, b) => [
    (x1 + a * (x2 - x1)) * U,
    3.61 + 2.69 * Math.max(peak(a * 2 - 1), peak(b * 2 - 1)),
    (z1 + b * (z2 - z1)) * U,
    a,
    b,
  ])
}
function windowLight(g, width, height, y) {
  const glass = new T.ShaderMaterial({
    vertexShader:
      'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v; void main(){
   vec2 edge=smoothstep(vec2(.0),vec2(.045),.5-abs(v-.5));
   float t=abs(fract(v.x*37.)-.5);
   float light=(.68+.48*v.y+.26*v.x)*(.96+.04*cos(t*6.3));
   gl_FragColor=vec4(vec3(1.,.96,.82)*light*(.68+.32*edge.x*edge.y),1.);
   #include <colorspace_fragment>
  }`,
  })
  wall(g, glass, 0, y + height / 2, 0, width, height)
  for (const f of [-1, 0, 1]) box(g, f * width * 0.5, y + height / 2, 0.045, 0.067, height, 0.108, 0xcfbd9e)
  for (const f of [0, 0.71, 1]) box(g, 0, y + height * f, 0.047, width, 0.105, 0.114, 0xcbb99d)
  for (let i = -3; i < 4; i++)
    box(g, (i * width) / 8, y + height * 0.35, 0.021, 0.009, height * 0.689, 0.035, 0xe0d4b9)
  box(g, 0, y - 0.034, 0.172, width + 0.13, 0.085, 0.425, cream)
}
function rail(g, width, z) {
  for (const i of [-1, 0, 1]) post(g, i * width * 0.48, 0.207, z, 0.013, 0.412, iron)
  box(g, 0, 0.42, z, width, 0.023, 0.037, iron)
}
const glare = () =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader:
      'varying vec2 u; varying vec3 p; void main(){u=uv; p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec2 u; varying vec3 p;void main(){
 vec3 d=normalize(p-cameraPosition);
 float x=(d.x+d.z)*1.4+u.x*.64;
 float l=pow(abs(sin(3.*x+.45)),28.);
 float lines=pow(abs(sin(43.*x)),8.);
 float edge=1.-smoothstep(0.,.011,min(.5-abs(u.x-.5),.5-abs(u.y-.5)));
 gl_FragColor=vec4(.80,.92,1.,.029+.239*l*(.47+.53*lines)+edge*.225);
 #include <colorspace_fragment>
 }`,
  })
function caseGlass(g, x, y, z, w, h, d, glass) {
  const a = group(g, x, y, z)
  for (const s of [-1, 1]) {
    wall(a, glass, 0, 0, (s * d) / 2, w, h)
    wall(a, glass, (s * w) / 2, 0, 0, d, h, east)
    box(a, 0, h / 2, (s * d) / 2, w, 0.012, 0.012, 0x879796)
    box(a, (s * w) / 2, h / 2, 0, 0.012, 0.012, d, 0x879796)
    for (const t of [-1, 1]) box(a, (s * w) / 2, 0, (t * d) / 2, 0.008, h, 0.008, 0x94a8a5)
  }
  wall(a, glass, 0, h / 2, 0, w, d).rotation.x = east
}
function temple(g) {
  // Scale model of the columned exterior in MO181132, on a separate table.
  const k = group(g, plinth[0], 0, plinth[1], east)
  box(k, 0, 0.178, 0, 3.48, 0.355, 1.32, 0x423d3a)
  box(k, 0, 0.073, 0, 3.23, 0.146, 1.19, iron)
  box(k, 0, 0.37, 0, 3.58, 0.039, 1.41, 0x5a534a)
  box(k, -1.058, 0.405, 0, 1.242, 0.026, 1.18, 0xd1c2a7)
  for (const side of [-1, 1]) box(k, -0.105, 0.412, side * 0.599, 0.52, 0.024, 0.16, 0x8c8277)
  const model = group(k, 0.875, 0.401, 0)
  for (let i = 0; i < 3; i++)
    box(model, 0, 0.022 * i, 0, 1.565 - 0.042 * i, 0.025, 0.74 - 0.042 * i, 0xbc925d)
  for (const s of [-1, 1]) {
    for (let i = -6; i <= 6; i++) post(model, i * 0.111, 0.193, s * 0.279, 0.026, 0.27, 0xcda374)
    for (let i = -2; i <= 2; i++) post(model, s * 0.666, 0.193, i * 0.11, 0.026, 0.27, 0xcda374)
    box(model, 0, 0.334, s * 0.28, 1.402, 0.044, 0.068, 0xe4bc89)
    box(model, s * 0.67, 0.334, 0, 0.063, 0.044, 0.61, 0xd8aa6e)
    box(model, 0, 0.192, s * 0.152, 0.89, 0.24, 0.032, 0xc9a174)
  }
  caseGlass(model, 0, 0.256, 0, 1.765, 0.516, 1.386, glare())
}
function textStrip(g, x, y, z, w, h, labels) {
  box(g, x, y, z, w, h, 0.009, 0xd8d3c8)
  if (!labels || typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = Math.round((1536 * h) / w)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#e5e0d5'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#36302c'
  const size = Math.min(23, Math.floor(canvas.height / 5))
  labels.forEach(([heading, caption, inv], i) => {
    const l = canvas.width / labels.length
    const tx = l * i + 29
    for (const [k, text] of [heading, caption, inv].entries()) {
      ctx.font = (k === 0 ? 'bold ' : '') + (k === 2 ? size * 0.777 : size) + 'px serif'
      ctx.fillText(text, tx, canvas.height * (0.31 + k * 0.245), l - 53)
    }
  })
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  wall(g, mat({ map: tex }), x, y, z + 0.005, w, h)
}
function silhouette(g, coords) {
  const shape = new T.Shape(coords.map(([x, y]) => new T.Vector2(x, y)))
  add(g, new T.ShapeGeometry(shape), mat({ color: 0xa9a7a3, side: T.DoubleSide }), 0, 0, 0.004)
}
function cases(g) {
  const carbon = 0x454448,
    trim = 0x302f34,
    glass = glare()
  const westFrame = mount(g, 'west')
  box(westFrame, 0, 0.49, 0, 5.22, 0.886, 0.801, trim)
  box(westFrame, 0, 0.075, 0, 4.99, 0.15, 0.68, 0x333137)
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.74
    const b = group(westFrame, x, 0, 0)
    box(b, 0, 0.514, 0.402, 1.732, 0.938, 0.023, carbon)
    box(b, 0, 1.85, -0.206, 1.735, 1.85, 0.4, 0xbebbb7)
    box(b, 0, 2.763, 0.005, 1.736, 0.105, 0.818, carbon)
    for (const sign of [-1, 1]) box(b, sign * 0.834, 1.841, 0.005, 0.067, 1.74, 0.818, carbon)
    box(b, 0, 1.006, 0.2, 1.736, 0.071, 0.423, carbon)
    box(b, 0, 1.113, 0.26, 1.595, 0.15, 0.21, 0xe9e4dc)
    box(b, 0, 1.186, 0.17, 1.59, 0.013, 0.354, 0x756c61)
    textStrip(
      b,
      0,
      1.116,
      0.376,
      1.586,
      0.127,
      [
        [['Héraclès et le lion de Némée', 'Métope du temple de Zeus à Olympie', 'CC 278']],
        [['Héraclès et l’Amazone', 'Fragments de métope', 'CC 282, CC 286, CC 291, CC 297']],
        [['Héraclès et les juments de Diomède', 'Fragments de métope', 'CC 284, CC 283, CC 292']],
      ][i + 1],
    )
    box(b, 0, 2.696, 0.188, 1.58, 0.037, 0.366, 0x363438)
    box(b, 0, 2.673, 0.175, 1.46, 0.012, 0.067, 0xfff7dc)
    wall(b, glass, 0, 1.872, 0.412, 1.61, 1.683)
    // Painted silhouettes on the cases help locate the fragment in the scene.
    if (i === 1)
      silhouette(b, [
        [-0.66, 2.15],
        [-0.42, 2.26],
        [-0.16, 2.2],
        [0.18, 2.28],
        [0.26, 2.53],
        [0.49, 2.44],
        [0.32, 2.02],
        [0.19, 1.8],
        [0.39, 1.39],
        [0.32, 1.24],
        [0.11, 1.49],
        [0.025, 1.83],
        [-0.35, 1.83],
        [-0.48, 1.595],
        [-0.41, 1.24],
        [-0.51, 1.24],
        [-0.605, 1.68],
        [-0.59, 1.3],
        [-0.68, 1.37],
        [-0.719, 1.91],
      ])
    if (!i)
      silhouette(b, [
        [-0.19, 2.32],
        [-0.04, 2.36],
        [0.17, 2.52],
        [0.47, 2.49],
        [0.16, 2.37],
        [0.298, 2.18],
        [0.45, 1.91],
        [0.5, 1.57],
        [0.44, 1.43],
        [0.31, 1.92],
        [0.1, 2.01],
        [-0.015, 1.81],
        [-0.105, 1.2],
        [-0.153, 1.25],
        [-0.158, 1.78],
        [-0.245, 2.09],
      ])
  }
  const pots = mount(g, 'cup')
  box(pots, 0, 1.532, 0.068, 2.119, 1.63, 0.065, 0x977e65)
  box(pots, 0, 0.354, -0.06, 1.717, 0.708, 0.283, 0xb8a995)
  for (const sign of [-1, 1]) box(pots, sign * 0.735, 1.518, 0.249, 0.045, 0.91, 0.348, 0x67594a)
  const lamp = new T.ShaderMaterial({
    vertexShader:
      'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v; void main(){
   float glow=pow(v.y,1.55)*(.77+.25*cos(v.x*6.283-3.14));
   float side=smoothstep(0.,.069,min(v.x,1.-v.x));
   gl_FragColor=vec4((vec3(.211,.169,.149)+glow*vec3(.984,.731,.452))*(.55+.45*side),1.);
   #include <colorspace_fragment>
  }`,
  })
  wall(pots, lamp, 0, 1.539, 0.102, 1.425, 0.792)
  for (const sign of [-1, 1]) {
    box(pots, 0, 1.532 + sign * 0.633, 0.12, 2.102, 0.384, 0.528, carbon)
    box(pots, sign * 0.914, 1.532, 0.12, 0.292, 0.91, 0.528, carbon)
  }
  box(pots, 0, 1.116, 0.183, 1.55, 0.081, 0.386, 0xaba49b)
  box(pots, 0, 1.947, 0.186, 1.53, 0.031, 0.381, 0xffedcb)
  wall(pots, glass, 0, 1.54, 0.39, 1.55, 0.875)
  textStrip(pots, 0, 1.058, 0.397, 1.547, 0.141, [
    ['Coupe à figures rouges', 'Discobole, vers 490 av. J.-C.', 'Cp 986'],
    ['Œnochoé à figures rouges', 'Scène de palestre, vers 450 av. J.-C.', 'Cp 812'],
    ['Œnochoé à figures noires', 'Lutteurs, vers 500–490 av. J.-C.', 'Cp 3284'],
  ])
  const corner = group(g, 656.19 * U, 0, 346.56 * U)
  box(corner, 0, 1.53, -0.19, 3.058, 1.64, 0.345, carbon)
  box(corner, 0.435, 0.355, -0.066, 1.83, 0.712, 0.336, 0xc9baa4)
  box(corner, 1.387, 1.533, -0.448, 0.216, 1.639, 1.44, carbon)
  box(corner, 0.38, 1.49, 0.028, 1.691, 1.062, 0.038, 0x8a7d70)
  wall(corner, lamp, 0.38, 1.527, 0.07, 1.668, 1.19)
  for (const t of [-1, 1]) box(corner, 0.38 + t * 0.89, 1.53, 0.132, 0.12, 1.64, 0.454, carbon)
  for (const y of [0.83, 2.222]) box(corner, 0.38, y, 0.13, 1.764, 0.235, 0.437, carbon)
  wall(corner, glass, 0.38, 1.513, 0.35, 1.674, 1.12)
  const eastFrame = mount(g, 'east')
  for (const i of [-1, 0, 1]) {
    box(eastFrame, i * panelSpacing, 2.34, -0.04, 1.685, 1.69, 0.072, 0xe1dbd0)
    box(eastFrame, i * panelSpacing, 2.34, -0.08, 1.702, 1.707, 0.043, 0x82756a)
    textStrip(eastFrame, i * panelSpacing, 0.449, 0.684, 0.194, 0.086)
  }
  rail(eastFrame, 7.26, 0.654)
  temple(g)
}
function olympia(s, stone) {
  const g = group(s, 0, 0, 0)
  for (const [l, r] of [
    [649.6, 654.2],
    [654.2, 658.4],
    [658.4, 666.6],
    [666.6, 669.87],
  ]) {
    for (const [t, b] of [
      [337.8, 344.05],
      [344.05, 346.4],
      [346.4, 360.2],
      [360.2, 362.55],
      [362.55, 369.3],
    ])
      groin(g, stone, l, r, t, b)
  }
  const cz = 353.3 * U
  wall(g, stone, 649.85 * U, 3.55, cz, 20.2, 7.1, east)
  for (const z of [349.95, 356.62]) arch(g, stone, 652.18 * U, z * U, east, 4.22, 3.035, 1.905, 0.98, 6.4)
  wall(g, stone, 669.43 * U, 3.5, cz, 10.138, 7, west)
  wall(g, stone, 659 * U, 3.5, 338.15 * U, 12.17, 7)
  for (const x of [652.49, 662.34]) {
    const bay = group(g, x * U, 0, 338.22 * U)
    windowLight(bay, 2.46, 4.18, 0.55)
    arch(g, stone, x * U, 338.59 * U, 0, 2.52, 3.64, 1.08, 0.392)
  }
  for (const z of [345.19, 361.36]) {
    const cx = 656.3 * U
    const a = group(g, cx, 0, z * U)
    for (const sign of [-1, 1]) {
      wall(a, stone, sign * 1.487, 3.25, 0, 1.798, 6.5, east)
      wall(a, stone, 0, 3.25, sign * 0.899, 2.974, 6.5)
      box(a, 0, 0.074, sign * 0.914, 2.994, 0.148, 0.036, lintel)
    }
    arch(g, stone, 652.07 * U, z * U, 0, 2.951, 3.61, 1.638, 1.82)
    arch(g, stone, 662.523 * U, z * U, 0, 5.296, 3.61, 2.571, 1.81)
    arch(g, stone, 668.27 * U, z * U, 0, 2.016, 3.61, 1.235, 1.73)
    for (const x of [-0.698, 0.698]) {
      box(a, x, 2.937, 0.927, 0.146, 0.248, 0.023, 0x918676)
      box(a, x, 2.951, 0.95, 0.084, 0.118, 0.035, 0xe8dbb4)
    }
  }
  arch(g, stone, 656.29 * U, cz, east, 9.01, 3.61, 2.5, 2.938)
  for (const z of [341.6, 365.74]) arch(g, stone, 669.61 * U, z * U, east, 3.33, 3.61, 1.674, 1.33)
  wall(g, stone, 658.53 * U, 3.39, 368.66 * U, 5.787, 6.78)
  arch(g, stone, 664.82 * U, 368.77 * U, 0, 2.208, 3.61, 1.206, 0.52)
  arch(g, stone, 651.97 * U, 368.77 * U, 0, 2.974, 3.61, 1.576, 0.52)
  cases(g)
}

// The gilded plaster bands and reliefs are projected in separate curved
// strips. The picture itself is an independently selectable surface.
function dianaVault(g, tex) {
  const rise = 3.664,
    spring = 4.952,
    span = 4.72
  const coat = mat({ color: 0xd9cbb9, side: T.DoubleSide })
  const gilding = mat({ color: gilt, side: T.DoubleSide })
  const brightGold = mat({ color: bright, side: T.DoubleSide })
  const relief = mat({ map: tex('/rooms/diana-relief.jpg'), color: 0xfff8eb, side: T.DoubleSide })
  const plaster = mat({ map: tex('/rooms/diana25.jpg'), color: 0xfffde9, side: T.DoubleSide })
  function band(x1, x2, a1, a2, inset, material, uv = [0, 0, 1, 1]) {
    const [l, t, r, b] = uv
    grid(g, material, 1, Math.max(2, Math.ceil(Math.abs(a2 - a1) * 21)), (u, v) => {
      const a = a1 + (a2 - a1) * v
      return [
        x1 + u * (x2 - x1),
        spring + (rise - inset) * Math.cos(a),
        (span - inset) * Math.sin(a),
        l + (r - l) * u,
        t + (b - t) * v,
      ]
    })
  }
  band(-6.92, 6.92, -east, east, 0, coat)
  for (const [a, b] of [
    [-0.339, 0.339],
    [0.339, 0.496],
    [-0.496, -0.339],
    [0.496, 0.931],
    [-0.931, -0.496],
    [0.931, 1.02],
    [-1.02, -0.931],
    [1.02, 1.485],
    [-1.485, -1.02],
  ]) {
    for (const sign of [-1, 1]) {
      const segs = [
        [0, 1.335],
        [1.335, 2.112],
        [2.112, 4.72],
        [4.72, 5.47],
        [5.47, 6.69],
      ]
      for (const [lo, hi] of segs) {
        if (lo === 0 && a === -0.339) continue
        const x1 = sign * (lo + 0.043),
          x2 = sign * (hi - 0.043)
        const small = hi - lo < 1,
          frieze = b - a < 0.19
        const uv =
          small && frieze
            ? [0.202, 0.271, 0.277, 0.355]
            : frieze
              ? [0.283, 0.271, 0.713, 0.36]
              : small
                ? [0.084, 0.391, 0.194, 0.718]
                : lo === 0
                  ? [0.11, 0.74, 0.297, 0.943]
                  : [0.289, 0.391, 0.716, 0.731]
        band(x1, x2, a + 0.009, b - 0.009, 0.012, lo === 0 && !frieze ? plaster : relief, uv)
        for (const r of [x1, x2]) band(r - 0.013, r + 0.013, a, b, 0.045, gilding)
      }
    }
    for (const n of [a, b]) {
      band(-6.81, 6.81, n - 0.004, n + 0.004, 0.04, gilding)
      band(-6.81, 6.81, n + 0.003, n + 0.005, 0.05, brightGold)
    }
  }
  for (const [r, mat] of [
    [0.103, gilding],
    [0.072, brightGold],
    [0.045, gilding],
  ]) {
    for (const sign of [-1, 1]) {
      const x = sign * (1.221 + r / 2)
      band(x - r / 2, x + r / 2, -0.342, 0.342, 0.193 - r * 0.45, mat)
      band(-1.305, 1.305, sign * 0.333 - r * 0.137, sign * 0.333 + r * 0.137, 0.179 - r * 0.33, mat)
    }
  }
  for (const side of [-1, 1]) {
    for (const [y, d, h, c] of [
      [4.565, 0.09, 0.087, 0x997444],
      [4.653, 0.135, 0.128, gilt],
      [4.748, 0.19, 0.064, bright],
      [4.819, 0.22, 0.087, 0x916333],
      [4.907, 0.293, 0.13, gilt],
      [4.997, 0.345, 0.053, bright],
    ]) {
      box(g, 0, y, side * (4.719 - d * 0.5), 13.65, h, d, c)
      box(g, side * (6.763 - d * 0.5), y, 0, d, h, 9.425, c)
    }
    for (let j = -58; j <= 58; j++) box(g, j * 0.113, 4.819, side * 4.478, 0.068, 0.079, 0.074, bright)
    for (let j = -38; j <= 38; j++) box(g, side * 6.511, 4.819, j * 0.113, 0.074, 0.079, 0.063, bright)
    const x = side * 6.759
    grid(g, coat, 32, 1, (u, v) => [
      x,
      spring + 0.02 + rise * v * Math.sin(u * pi),
      span * Math.cos(u * pi),
      u,
      v,
    ])
    for (const off of [0, 0.145, 0.204, 0.245]) {
      grid(g, off === 0.145 ? brightGold : gilding, 44, 1, (u, v) => [
        x - side * (0.03 + off * 0.23),
        spring + (rise - off - 0.051 * v) * Math.sin(u * pi),
        (span - off - 0.051 * v) * Math.cos(u * pi),
        u,
        v,
      ])
    }
  }
}
function diana(s, stone, tex) {
  const cx = 705.2 * U,
    cz = 345.2 * U
  const g = group(s, cx, 0, cz)
  dianaVault(g, tex)
  wall(g, stone, 0, 2.42, -4.556, 13.588, 4.84)
  for (const side of [-1, 1]) {
    const dir = side === 1 ? west : east
    const edge = side === 1 ? 1.68 : -0.651
    const x = side * 6.618
    wall(g, stone, x, 2.416, (edge + 4.669) * 0.5, 4.669 - edge, 4.832, dir)
    const back = side === 1 ? -3.883 : -4.562
    wall(g, stone, x, 2.414, (-4.662 + back) / 2, 4.662 + back, 4.828, dir)
    wall(g, stone, x, 4.095, (edge + back) * 0.5, edge - back, 1.512, dir)
    box(g, x, 3.343, (edge + back) * 0.5, 0.126, 0.051, edge - back, cream)
    box(g, x - side * 0.016, 4.89, 0, 0.23, 0.183, 9.15, gilt)
    wall(g, stone, x, 4.779, 0, 9.156, 0.34, dir)
  }
  for (const sign of [-1, 1]) {
    wall(g, stone, sign * 6.142, 2.405, 4.563, 1.142, 4.81, pi)
    wall(g, stone, sign * 2.253, 2.405, 4.569, 2.137, 4.81, pi)
    box(g, sign * 2.253, 0.126, 4.476, 2.124, 0.252, 0.224, 0xbca88b)
  }
  for (const x of [-4.47, 0, 4.47]) {
    const bay = group(g, x, 0, 4.544, pi)
    windowLight(bay, 2.25, 3.62, 0.92)
    for (const side of [-1, 1]) {
      box(bay, side * 1.145, 2.692, 0.146, 0.062, 3.722, 0.32, cream)
      box(bay, side * 1.139, 2.58, 0.361, 0.029, 3.744, 0.108, gilt)
    }
    box(bay, 0, 0.45, 0.058, 2.232, 0.9, 0.11, lintel)
    box(bay, 0, 0.893, 0.234, 2.326, 0.122, 0.493, 0xd3bea0)
    box(bay, 0, 4.53, 0.175, 2.36, 0.122, 0.379, gilt)
  }
  for (const name of ['weavers', 'lapith', 'pier']) {
    const j = mount(s, name),
      small = name === 'pier'
    const w = small ? 1.4 : name === 'lapith' ? 3.016 : 3.071
    const h = small ? 1.611 : 2.439
    box(j, 0, 1.705, -0.052, w, h, 0.1, small ? 0x787269 : 0xe1dcd2)
    box(j, 0, 1.705, -0.122, w + 0.024, h + 0.023, 0.042, 0x73685b)
    textStrip(j, -w / 2 + 0.152, 1.658 - h / 2, 0.009, 0.193, 0.063)
    if (!small) rail(j, 3.224, 0.676)
  }
  const base = mount(s, 'head')
  box(base, 0, 0.167, 0, 1.164, 0.312, 1.394, 0x454549)
  box(base, 0, 0.046, 0, 1.093, 0.092, 1.31, 0x2b2622)
  box(base, 0, 0.36, 0, 0.682, 0.076, 0.649, iron)
  box(base, 0, 0.904, 0, 0.414, 1.034, 0.366, 0x5c5854)
  box(base, 0, 1.43, 0, 0.264, 0.027, 0.238, iron)
  post(base, 0, 1.466, -0.011, 0.021, 0.113, iron)
  caseGlass(base, 0, 1.204, 0, 0.626, 1.662, 0.626, glare())
}
export function greekRoom(scene, cuts, tex) {
  const stone = masonry(tex)
  olympia(scene, stone)
  diana(scene, stone, tex)
  cuts.push(...barriers)
}
export const greekFloor = `
 if(level==0. && plan.x>649.58 && plan.x<669.96 && plan.y>337.72 && plan.y<369.13){
   vec2 r=p-.65*vec2(662.27,353.29);
   vec2 tiles=p/.653;
   vec2 b=abs(fract(tiles)-.5);
   float joint=smoothstep(.495-fwidth(tiles.x)*.24,.5,max(b.x,b.y));
   float variation=fract(sin(dot(floor(tiles),vec2(21.1,46.91)))*41735.);
   float shade=max(abs(r.x)-.73,abs(r.y)-1.76);
   float cases=max(abs(r.x+3.62)-.476,abs(r.y)-2.61);
   float light=exp(-.18*abs(r.x-1.16)-.053*abs(r.y+7.5));
   color=vec3(.405,.316,.231)*(.96+variation*.122-joint*.169)*(.61+light*.78)*(.76+.43*texture2D(stone,p*.415).r);
   color+=gloss*(.24+.11*variation)*vec3(.83,.87,.96)*light;
   ao=(.77+.23*ao)*(.583+.417*smoothstep(-.05,.52,min(shade,cases)));
 }
 if(level==0. && plan.x>694.65 && plan.x<715.79 && plan.y>337.91 && plan.y<352.57){
   vec2 r=p-.65*vec2(705.2,345.2);
   vec2 d=abs(r);
   float redline=max(d.x/3.317,d.y/3.01);
   vec3 maroon=vec3(.19,.062,.042),snow=vec3(.702,.626,.517),slate=vec3(.127,.117,.106);
   vec3 mineral=texture2D(stone,p*.743).rgb;
   float q=sin(dot(r,vec2(13.1,14.17))+15.*mineral.r);
   vec3 pat=snow*.77;
   if(redline<.814){
    vec2 k=r/.33;
    float c=mod(floor(k.x)+floor(k.y),2.);
    pat=mix(snow,vec3(.593,.361,.193),c);
    if(length(fract(k)-.5)<.147)pat=slate;
    if(redline>.765)pat=mod(floor((d.x+d.y)*6.),2.)==0.?slate:snow;
   }else if(redline>1.064){
    vec2 h=abs(fract((r+vec2(.14,.222))/vec2(2.495,2.09))-.5);
    float k=max(h.x,h.y);
    pat=k>.447?maroon:k>.399?snow:k>.371?slate:mix(snow*.71,maroon,.14+.13*q);
    if(abs(d.x-5.092)<.227||abs(d.y-3.971)<.094)pat=maroon;
   }else if(redline>.971 && redline<1.017)pat=slate;
   float circle=length(d-vec2(3.284,2.978));
   if(circle<.546)pat=circle<.294?maroon:circle<.492?snow:slate;
   vec2 ray=normalize(p-cameraPosition.xz+vec2(.0001));
   float w=abs(mod(r.x+ray.x*(4.55-r.y)/max(.35,ray.y)+2.24,4.48)-2.24);
   float beam=smoothstep(.13,.83,ray.y)*exp(-.77*w*w);
   color=pat*(.51+.45*mineral+.053*q)+vec3(.69,.713,.845)*gloss*(.316+beam*1.43);
   float podium=max(abs(r.x+.195)-.577,abs(r.y-1.007)-.68);
   ao=(.86+.14*ao)*(.53+.47*smoothstep(-.04,.56,podium));
 }
`
