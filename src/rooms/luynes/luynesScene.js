import * as T from 'three'
import { group, add, batch, mat } from '../../core/scene.js'
import { frame, panel, block } from '../ramesside/ramessideScene.js'
import { bead, rosette } from '../rocaille/rocaille.js'
import { relief } from '../../shared/cabinetRelief.js'
import { luynesOrigin } from './luynes.js'
import outline from './luynesOutline.json' with { type: 'json' }

const [X, Z] = luynesOrigin,
  q = Math.PI / 2,
  H = 3.53
// Use world positions so the light pools continue across adjacent surfaces.
function finish(color, kind, plaster = null) {
  return new T.ShaderMaterial({
    defines: { FINISH: kind },
    uniforms: {
      tint: { value: new T.Color(color) },
      origin: { value: new T.Vector3(X, 0, Z) },
      grain: { value: plaster },
    },
    vertexShader: `varying vec3 P,N,V;
  uniform vec3 origin;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    P=p.xyz-origin;
    V=cameraPosition-p.xyz;
    N=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`,
    fragmentShader: `varying vec3 P,N,V;
    uniform vec3 tint;
    uniform sampler2D grain;
    float spot(vec2 d){return exp(-dot(d,d));}
    void main(){
     float x=P.x,y=P.y,z=P.z;
     vec3 n=normalize(N),v=normalize(V);
     vec3 c=tint;
     float a=spot(vec2(z-1.08,(y-1.87)*.64)*1.47);
     float b=spot(vec2(z-2.62,(y-1.76)*.63)*1.81);
     float door=spot(vec2((x-2.18),y-2.83)*1.48);
     #if FINISH==0
       vec2 uv=vec2(n.x>.7||n.x<-.7?z:x,y);
       float f=texture2D(grain,uv*.45).g;
       float cloth=sin(uv.x*950.)*sin(y*1080.)*.012;
       float west=.37+.83*a+1.01*b+.52*spot(vec2((z-1.48)*4.,(y-3.02)*1.2));
       float side=.53+.55*door+.24*spot(vec2(x-1.,y-1.9));
       float shade=mix(side,west,max(n.x,0.));
       c*=shade*(.86+.23*f+cloth);
       c+=vec3(.27,.13,.105)*max(n.x,0.)*spot(vec2((z-1.14)*3.25,(y-2.27)*.93));
       c*=1.-.31*exp(-8.*abs(y-.125))-.27*exp(-8.*abs(y-3.14));
       c*=1.-.37*exp(-9.*max(x,z)*.1)*exp(-7.*min(abs(x),abs(z)));
     #elif FINISH==1
       vec2 p=P.xz/.74;
       float joint=smoothstep(.496,.5,max(abs(fract(p)-.5).x,abs(fract(p)-.5).y));
       float f=texture2D(grain,p*.32).r;
       c*=.64+.23*f-.17*joint+.052*sin(dot(floor(p),vec2(43.,79.)));
       c*=1.-.43*exp(-4.*abs(x))-.33*exp(-6.*abs(z));
       c+=vec3(.19,.18,.15)*spot(vec2(x-1.32,z-4.58)*.68);
       c+=vec3(.11,.04,.02)*spot(vec2(x-.48,z-1.26)*1.06);
     #elif FINISH==2
       float f=texture2D(grain,P.xy*.67+P.zy*.38).r;
       float vein=sin((x+z)*16.+y*33.+f*28.);
       c*=.63+f*.47+pow(max(0.,vein),10.)*.86;
     #elif FINISH==3
       vec3 light=normalize(vec3(1.4,3.25-y,1.76-z));
       float f=.75+.16*sin(y*813.+z*689.)*sin(z*239.-x*519.)+.11*cos(z*143.+y*125.);
       float spec=pow(max(dot(n,normalize(v+light)),0.),16.);
       c*=f*(.5+.73*max(dot(light,n),0.)+.32*a+.2*b);
       c+=vec3(1.,.74,.4)*spec*.51;
     #else
       c*=(.56+.26*door+.18*max(0.,n.y)+.08*abs(n.x))*(.85+.21*texture2D(grain,P.xy*.61+P.zy*.48).r);
     #endif
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`,
  })
}

function numberSign(g, surround) {
  block(g, surround, 2.05, 2.68, 0.081, 0.53, 0.281, 0.023)
  if (typeof document === 'undefined') return
  const sheet = document.createElement('canvas')
  sheet.width = 480
  sheet.height = 246
  const c = sheet.getContext('2d')
  c.fillStyle = '#9c8d72'
  c.fillRect(0, 0, 480, 246)
  c.fillStyle = '#f1eadd'
  c.font = '500 150px Georgia, serif'
  c.fillText('621', 32, 147)
  c.fillRect(34, 159, 416, 4)
  c.font = 'bold 36px sans-serif'
  c.fillStyle = '#282421'
  c.fillText('1    S U L L Y', 38, 217)
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  panel(g, mat({ map }), 2.05, 2.68, 0.095, 0.508, 0.264)
}

export function luynesRoom(scene, cuts, texture) {
  // North leaf is closed in the 2025 photograph. The two public doors are offset.
  cuts.push(
    [X + 0.063, Z + 2.09, 0.115, 2.05],
    [X + 1.45, Z + 0.055, 1.45, 0.052],
    [X + 2.87, Z + 4.05, 0.055, 1.75],
    [X + 1.41, Z + 5.79, 1.5, 0.043],
  )
  if (!texture) return
  const stone = texture('/textures/plaster.jpg'),
    m = {
      red: finish(0x8e253d, 0, stone),
      floor: finish(0xe5d9cc, 1, stone),
      skirt: finish(0x343139, 2, stone),
      gilt: finish(0xce9f59, 3),
      trim: finish(0xf8f4e9, 4, stone),
      door: finish(0xd9cec1, 4, stone),
      black: mat({ color: 0x2a2325 }),
      lamp: mat({ color: 0xfffee8 }),
      brass: mat({ color: 0xa59273 }),
    }
  const g = new T.Group()
  panel(g, m.floor, 1.46, 0.028, 2.93, 2.91, 5.84).rotation.x = -q
  panel(g, m.trim, 1.46, H, 2.93, 2.93, 5.86).rotation.x = q
  function wall(x, z, r, W) {
    const b = group(g, x, 0, z, r)
    block(b, m.red, 0, H / 2, 0, W, H, 0.036)
    block(b, m.skirt, 0, 0.088, 0.033, W, 0.134, 0.042)
    for (const [y, h, d] of [
      [3.346, 0.371, 0.063],
      [3.144, 0.041, 0.085],
      [3.116, 0.014, 0.064],
      [3.17, 0.038, 0.108],
      [3.431, 0.047, 0.094],
      [3.489, 0.049, 0.132],
      [3.523, 0.039, 0.187],
    ]) {
      block(b, m.trim, 0, y, d / 2, W, h, d)
    }
    block(b, m.black, 0, 3.457, 0.072, W, 0.011, 0.04)
    return b
  }
  wall(0.034, 2.075, q, 4.11)
  wall(1.45, 0.035, 0, 2.9)
  wall(2.84, 4.03, -q, 3.52)
  wall(1.43, 5.775, Math.PI, 2.85)
  block(g, m.door, 2.046, 1.037, 0.067, 1.16, 2.06, 0.035)
  for (const [w, h, b, d] of [
    [1.154, 2.056, 0.052, 0.046],
    [1.234, 2.098, 0.031, 0.062],
    [1.282, 2.125, 0.019, 0.052],
  ]) {
    for (const sign of [-1, 1]) block(g, m.trim, 2.046 + (sign * (w + b)) / 2, h / 2, 0.088, b, h, d)
    block(g, m.trim, 2.046, h + b / 2, 0.088, w + 2 * b, b, d)
  }
  bead(g, m.gilt, 2.488, 1.015, 0.134, 0.044)
  numberSign(g, m.brass)
  // Dark hanging cords and the track with adjustable fittings seen above the two frames.
  for (const z of [0.69, 1.44, 2.346, 2.894]) block(g, m.black, 0.071, 2.28, z, 0.008, 1.71, 0.006)
  block(g, m.black, 2.49, H - 0.044, 2.45, 0.056, 0.058, 4.42)
  for (const z of [0.47, 1.06, 2.59, 3.14]) {
    const light = group(g, 2.49, H - 0.13, z)
    light.rotation.z = -0.9
    add(light, new T.CylinderGeometry(0.035, 0.056, 0.154, 16), m.black)
    add(light, new T.CylinderGeometry(0.046, 0.046, 0.008, 16), m.lamp, 0, -0.077, 0)
  }
  // Stone-lined doorway to 616 and a clear return into 622.
  for (const [x, z, w] of [
    [0.045, 4.952, 1.6],
    [2.83, 1.182, 2.076],
  ]) {
    const b = group(g, x, 0, z, q)
    for (const sign of [-1, 1]) {
      block(b, m.trim, (sign * (w + 0.056)) / 2, 1.47, 0, 0.061, 2.94, 0.152)
      block(b, m.skirt, (sign * (w + 0.056)) / 2, 0.083, 0, 0.066, 0.128, 0.168)
    }
    block(b, m.trim, 0, 3.219, 0, w + 0.122, 0.622, 0.165)
    block(b, m.door, 0, 2.918, 0, w + 0.178, 0.063, 0.214)
  }
  batch(g, Object.values(m))
  g.position.set(X, 0, Z)
  scene.add(g)
}

function gilding(g, w, h, gold, dark, bright, caseFrame) {
  const edge = caseFrame ? 0.071 : 0.085
  for (const [offset, size, d, material] of [
    [0, 0.008, 0.031, bright],
    [0.008, 0.006, 0.026, gold],
    [0.014, 0.008, 0.021, dark],
    [0.022, 0.005, 0.029, bright],
    [0.027, edge - 0.042, 0.021, gold],
    [edge - 0.015, 0.004, 0.028, dark],
    [edge - 0.011, 0.008, 0.031, bright],
    [edge - 0.003, 0.003, 0.024, gold],
  ]) {
    frame(g, material, 0, 0, 0.026 + offset * 0.25, w + 2 * offset, h + 2 * offset, size, d)
  }
  for (const side of [-1, 1]) {
    for (const vertical of [false, true]) {
      const length = vertical ? h : w
      const b = group(g, vertical ? side * (w / 2 + 0.046) : 0, vertical ? 0 : side * (h / 2 + 0.046), 0.052)
      if (vertical) b.rotation.z = q
      const count = Math.round(length / 0.061)
      for (let i = 0; i < count; i++) {
        const x = length * ((i + 0.5) / count - 0.5)
        for (const s of [-1, 1]) {
          const leaf = bead(b, gold, x + side * 0.004, s * 0.008, 0.001, 0.018, 0.007, 0.005)
          leaf.rotation.z = side * s * 0.64
        }
        bead(b, bright, x + 0.024, 0, 0.003, 0.006, 0.006, 0.005)
        for (const sign of [-1, 1]) bead(b, dark, x, sign * 0.009, -0.003, 0.022, 0.009, 0.0035)
      }
    }
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) rosette(g, gold, s * (w / 2 + 0.046), t * (h / 2 + 0.046), 0.059, 0.026)
  if (!caseFrame) {
    bead(g, gold, 0, h / 2 + 0.055, 0.069, 0.142, 0.086, 0.038)
    bead(g, dark, 0, h / 2 + 0.055, 0.094, 0.107, 0.064, 0.018)
    bead(g, gold, 0, h / 2 + 0.055, 0.102, 0.099, 0.056, 0.014)
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20
      bead(g, bright, 0.113 * Math.cos(a), h / 2 + 0.055 + 0.068 * Math.sin(a), 0.094, 0.006, 0.006, 0.005)
    }
    for (const k of [-1, 1]) rosette(g, gold, 0.129 * k, h / 2 + 0.073, 0.078, 0.034)
  }
}
export function luynesObject(scene, w, texture) {
  const b = new T.Group(),
    isCase = w.id === 2516
  const gold = finish(0xc1874c, 3),
    dark = finish(0x6b4027, 3),
    bright = finish(0xf5cd83, 3)
  const width = isCase ? 0.675 : w.width,
    height = isCase ? 0.919 : w.height
  const wood = mat({ color: 0x402515 }),
    lining = mat({ color: 0x100f28 })
  const paint = mat({ map: texture('/art/' + w.id + 's.jpg', 1500) })
  // Layered penumbra across the red cloth, with a darker contact edge.
  for (let k = 0; k < 6; k++) {
    const shadow = panel(
      b,
      mat({ color: 0x160513, transparent: true, opacity: 0.152, depthWrite: false }),
      -0.032,
      -0.092,
      0.055 - (w.x - X) + k * 0.0003,
      width + 0.148 + 0.009 * k,
      height + 0.155 + 0.009 * k,
    )
    shadow.renderOrder = -1
  }
  frame(b, wood, 0, 0, -0.017, width, height, isCase ? 0.07 : 0.082, 0.086)
  if (isCase) {
    block(b, lining, 0, 0, -0.063, width, height, 0.04)
    block(b, lining, 0, 0, -0.032, 0.291, 0.461, 0.035)
    frame(b, lining, 0, 0, -0.009, width - 0.021, height - 0.021, 0.014, 0.092)
    const piece = group(b, 0, -w.height / 2, 0)
    relief(piece, w, paint, outline, w.thickness, gold)
    const glass = panel(
      b,
      mat({ color: 0x72809a, opacity: 0.036, depthWrite: false, transparent: true }),
      0,
      0,
      0.052,
      width,
      height,
    )
    glass.renderOrder = 4
  } else {
    panel(b, paint, 0, 0, 0, w.width, w.height)
    block(b, wood, 0, 0, -0.025, width, height, 0.042)
  }
  gilding(b, width, height, gold, dark, bright, isCase)
  const cardX = isCase ? -0.536 : 0.748
  block(b, mat({ color: 0xddd0be }), cardX, -0.49, 0.076 - (w.x - X), 0.131, 0.15, 0.012)
  const ink = mat({ color: 0x938178 })
  for (let i = 0; i < 8; i++) {
    const l = [0.072, 0.049, 0.091, 0.102, 0.094, 0.074, 0.092, 0.057][i]
    panel(b, ink, cardX - 0.049 + l / 2, -0.438 - i * 0.014, 0.083 - (w.x - X), l, i === 0 ? 0.005 : 0.002)
  }
  batch(b, [gold, bright, dark, wood, ink, lining])
  b.rotation.y = w.angle
  b.position.set(w.x, w.y, w.z)
  scene.add(b)
  const hits = []
  b.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
