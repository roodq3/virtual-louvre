import * as T from 'three'
import { group, box, add, mat, batch } from '../../core/scene.js'
import { center, mars, ports, spring, radius as R, halfBay as A, vaultHeight as top } from './mars.js'

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  sqrt = Math.sqrt
const w = mars.width / 2,
  h = mars.height / 2
const seam = 1.19,
  cap = (r) => top - 0.29 * r * r
const stone = 0xc8b8a7,
  gold = 0xc1954e
// u and v are normalised patch coordinates. The texture coordinates below
// are measured on the two source plates, with origin at their upper left.
function patch(g, material, m, n, fn, pw = 1482, ph = 780) {
  const pos = [],
    uv = [],
    idx = []
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= m; i++) {
      const [x, y, z, s, t] = fn(i / m, j / n)
      pos.push(x, y, z)
      uv.push(s / pw, 1 - t / ph)
      if (i && j) {
        const a = j * (m + 1) + i
        idx.push(a - m - 2, a - m - 1, a, a - m - 2, a, a - 1)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  return add(g, geo, material)
}
export function marsCanvas(scene, texture) {
  const g = group(scene, center[0], 0, center[1])
  const canvas = mat({ map: texture('/art/1377s.jpg'), side: T.DoubleSide })
  // INV 20043. The inner lip of the moulding is at r=1, independently of
  // the photographic aspect ratio. The axis runs east to west.
  const face = patch(
    g,
    canvas,
    128,
    18,
    (a, b) => {
      const r = b * seam,
        u = r * cos(a * 2 * pi),
        v = r * sin(a * 2 * pi)
      return [w * u, cap(r), h * v, 752 - 513 * u, 539 + 381 * v]
    },
    1500,
    1125,
  )
  face.userData.art = mars.id
  return face
}

const wallFinish = (texture) =>
  new T.ShaderMaterial({
    uniforms: { tile: { value: texture('/textures/plaster.jpg') } },
    vertexShader:
      'varying vec3 v; void main(){ v=vec3((uv-.5)*vec2(4.46,4.23),0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
 varying vec3 v;
 uniform sampler2D tile;
 void main(){
   vec2 p=v.xy+vec2(.0,2.115);
   vec2 grid=p/vec2(1.08,.411);
   grid.x+=.5*mod(floor(grid.y),2.);
   float variation=fract(sin(dot(floor(grid),vec2(78.23,30.57)))*4132.);
   vec2 edge=abs(fract(grid)-.5);
   float line=smoothstep(.491,.508,max(edge.x,edge.y));
   float s=.824+.091*variation-.042*line+.28*(texture2D(tile,p*.55).r-.73);
   s*=1.-.28*exp(-p.y*3.)-.26*exp(-abs(p.y-4.10)*4.)-.147*pow(abs(v.x)/2.24,4.);
   gl_FragColor=vec4(vec3(.567,.494,.416)*s,1.);
   #include <colorspace_fragment>
 }`,
  })

// The northern recesses are glazed, with a high transom and a pale shade.
// Their upper openings and the west soffit follow Sadi's views 1 and 3.
function windowBay(g, span, rise, depth, north, gilt) {
  const center = span > 1.5,
    width = center ? 1.9 : 1.68
  const bottom = 0.56,
    crown = spring + rise,
    shoulder = crown - 0.41
  const z = R + depth
  for (const side of [-1, 1]) {
    box(
      g,
      side * (width * 0.5 + 0.059),
      (bottom + shoulder) * 0.5,
      z - 0.053,
      0.119,
      shoulder - bottom + 0.123,
      0.11,
      0xcabb9d,
    )
    for (let i = 0; i < 10; i++) {
      const x = (side * (i + 0.5) * width) / 20
      const top = shoulder + 0.36 * sqrt(1 - ((x * 2) / width) ** 2)
      box(
        g,
        x,
        (top + bottom) * 0.5,
        z - 0.122,
        width / 20 + 0.001,
        top - bottom,
        0.025,
        [0xf8f4ec, 0xfaf8f1, 0xfffcf7, 0xf4f1ee, 0xfffdf8][i % 5],
      )
    }
  }
  box(g, 0, (crown + bottom) * 0.5, z - 0.152, 0.075, crown - bottom, 0.053, 0xb7ac96)
  box(g, 0, spring - 0.131, z - 0.173, width + 0.11, 0.074, 0.083, 0x8f7f69)
  box(g, 0, spring - 0.083, z - 0.196, width + 0.11, 0.024, 0.105, 0xe6dbbb)
  box(g, 0, 0.26, R + depth * 0.5, span * 2, 0.52, depth, 0xcab698)
  box(g, 0, 0.518, R + depth * 0.5 - 0.09, span * 2 + 0.1, 0.102, depth + 0.23, 0xe7d4b1)
  patch(
    g,
    north,
    48,
    2,
    (u, v) => {
      const x = span * cos(u * pi)
      return [x, spring + rise * v * sin(u * pi), z, 1070 - (x / span) * 57, 647 - v * 98]
    },
    1280,
    853,
  )
  box(g, 0, spring / 2, z, span * 2, spring, 0.09, 0xdbcca9)
  patch(g, gilt, 40, 2, (u, v) => [
    (width * 0.5 + 0.06 * v) * cos(pi * u),
    shoulder + (0.35 + 0.06 * v) * sin(pi * u),
    z - 0.164,
    810 * u,
    75 * v,
  ])
}

// The inner edge of each arch is continuous with its sloping spandrels.
function bay(g, i, photo, plaster, gilt, north, west) {
  const glazed = i >= 3 && i <= 5
  const door = glazed ? [0, i === 4 ? 1.66 : 1.15] : ports[i],
    [off, span] = door || [0, 0]
  const slant = i % 2 === 1
  const bench = i === 1 || i === 7
  const bayAngle = (-pi * i) / 4
  const rise = glazed ? (i === 4 ? 1.73 : 0.52) : span * 1.22
  const arch = (x) => (door ? sqrt(Math.max(0, 1 - ((x - off) / span) ** 2)) * rise : 0)
  const side = (l, r) => {
    if (r - l < 0.01) return
    const x = (l + r) / 2,
      width = r - l
    const panels = new T.PlaneGeometry(width, spring)
    const uv = panels.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setX(j, ((uv.getX(j) - 0.5) * width) / (2 * A) + 0.5)
    add(g, panels, plaster, x, spring / 2, R, pi)
    box(g, x, 0.131, R - 0.026, width, 0.257, 0.066, 0xb3a396)
    box(g, x, 0.022, R - 0.055, width, 0.044, 0.033, 0x6e6256)
    for (const [y, d, ht, c] of [
      [4.013, 0.04, 0.043, 0x76512c],
      [4.062, 0.055, 0.052, 0xd0ac73],
      [4.121, 0.106, 0.071, 0x8a5c2d],
      [4.17, 0.158, 0.036, 0xe4b564],
      [4.213, 0.192, 0.047, 0xf3dc9e],
    ]) {
      box(g, x, y, R - d / 2, width, ht, d, c)
    }
  }
  if (door) {
    side(-A, off - span)
    side(off + span, A)
    const tunnel = glazed ? 0.54 : i === 0 ? 2.61 : i === 2 ? 3.55 : 3.912
    for (const sign of [-1, 1]) {
      box(g, off + sign * (span + 0.066), spring / 2, R + tunnel / 2, 0.132, spring, tunnel, stone)
      box(g, off + sign * (span + 0.05), 0.133, R + tunnel / 2, 0.122, 0.266, tunnel, 0x9e8a7c)
    }
    if (glazed) windowBay(g, span, rise, tunnel, north, gilt)
    const eastWest = i === 2 || i === 6
    const soffit = glazed ? north : eastWest ? west : photo
    patch(
      g,
      soffit,
      54,
      10,
      (u, v) => {
        const angle = pi * u
        const strip = 1 - 0.228 * v
        return [
          off + span * cos(angle),
          spring + rise * sin(angle),
          R + tunnel * v,
          glazed
            ? i === 4
              ? 1045 - 191 * cos(angle) - 42 * v
              : 605 - 83 * cos(angle)
            : eastWest
              ? 639 - 326 * cos(angle)
              : 740 - 152 * cos(angle) * strip,
          glazed
            ? i === 4
              ? 698 - 313 * sin(angle) + 178 * v
              : 683 - 102 * sin(angle) + 71 * v
            : eastWest
              ? 690 - 258 * sin(angle) + 240 * v
              : 310 - 60 * v - (184 - 106 * v) * sin(angle),
        ]
      },
      soffit === photo ? 1482 : 1280,
      soffit === photo ? 780 : 853,
    )
    for (const depth of [0, 0.12, tunnel - 0.08]) {
      patch(g, gilt, 56, 1, (u, v) => [
        off + (span + 0.022) * cos(pi * u),
        spring + (rise + 0.021) * sin(pi * u),
        R + depth + 0.037 * v,
        u * 980,
        v * 76,
      ])
    }
  } else {
    side(-A, A)
    if (slant) {
      for (const k of [-1, 1]) {
        box(g, k * 1.771, 2.066, R - 0.067, 0.893, 4.132, 0.125, 0xbdae9f)
        box(g, k * 1.771, 0.136, R - 0.085, 0.893, 0.257, 0.139, 0xb39f8f)
        box(g, k * 1.771, 4.122, R - 0.166, 0.905, 0.055, 0.166, 0xb38545)
      }
    }
    if (bench) {
      box(g, 0, 0.133, R - 0.221, 2.64, 0.247, 0.438, 0x81766b)
      box(g, 0, 0.365, R - 0.224, 2.64, 0.223, 0.477, 0x1c1819)
      box(g, 0, 1.01, R - 0.086, 2.64, 1.08, 0.088, 0x211f20)
      box(g, 0, 0.492, R - 0.232, 2.64, 0.041, 0.472, 0x302a28)
      box(g, 0, 0.035, R - 0.452, 2.64, 0.029, 0.024, 0x40322a)
    }
  }
  // Map gilding, spandrels and sculpted reliefs to the eight vaulted bays.
  // The two photographed diagonal fields are kept distinct.
  // Dark fillets separate the gilded ribs at the spring of the dome.
  for (const sign of [-1, 1]) {
    patch(g, gilt, 24, 1, (u, v) => {
      const x = sign * (A - 0.044 * v)
      const east = x * cos(bayAngle) + R * sin(bayAngle)
      const south = R * cos(bayAngle) - x * sin(bayAngle)
      const sc = seam / Math.hypot(east / w, south / h)
      const a = (pi * u) / 2,
        fac = sc + (1 - sc) * cos(a) - 0.002
      return [x * fac, spring + (cap(seam) - spring) * sin(a) - 0.013, R * fac, 2500 * u, 52 * v]
    })
  }
  const stations = door ? [-A, off - span, off + span, A] : [-A, A]
  for (let k = 1; k < stations.length; k++) {
    const round = door && k === 2
    const surface = glazed ? north : i === 2 || i === 6 ? west : photo
    patch(
      g,
      surface,
      round ? 64 : 28,
      24,
      (u, v) => {
        const t = round ? (1 - cos(pi * u)) * 0.5 : u
        const x = stations[k - 1] * (1 - t) + stations[k] * t
        const east = x * cos(bayAngle) + R * sin(bayAngle)
        const south = R * cos(bayAngle) - x * sin(bayAngle)
        const scale = seam / Math.hypot(east / w, south / h)
        const y0 = spring + arch(x)
        const a = (pi * v) / 2,
          factor = scale + (1 - scale) * cos(a)
        const y = y0 + (cap(seam) - y0) * sin(a)
        const f = (x + A) / (2 * A)
        let px, py
        if (i === 3) {
          px = 595 - (x / A) * (187 - 23 * v)
          py = (708 - (151 * arch(x)) / rise) * (1 - v) + 354 * v
        } else if (i === 5) {
          // A second medallion sits over the northeast recess.
          px = 1126 - (x / A) * (148 - 18 * v)
          py = (412 - (96 * arch(x)) / rise) * (1 - v) + 8 * v
        } else if (glazed) {
          const b = round ? x / span : Math.sign(x) * (1 + (0.25 * (Math.abs(x) - span)) / (A - span))
          px = 995 - 188 * b - 53 * v
          py = (684 - (341 * arch(x)) / rise) * (1 - v) + (198 + 39 * b) * v
        } else if (surface === west) {
          const t = round
            ? (x - off) / span
            : k === 1
              ? -1 - (0.58 * (off - span - x)) / (A + off - span)
              : 1 + (0.58 * (x - off - span)) / (A - off - span)
          px = 652 - (i === 2 ? 1 : -1) * t * (353 + 25 * v)
          py = (748 - (384 * arch(x)) / rise) * (1 - v) + 13 * v
        } else if (slant) {
          const eastSide = i === 7
          px = (eastSide ? 318 : 1158) + (eastSide ? 190 : -190) * f
          py = (304 + 24 * (eastSide ? f : 1 - f)) * (1 - v)
          px += (eastSide ? 57 : -57) * v
        } else {
          const base = door
            ? round
              ? (x - off) / span
              : k === 1
                ? -1 - (0.58 * (off - span - x)) / (A + off - span)
                : 1 + (0.58 * (x - off - span)) / (A - off - span)
            : (1.56 * x) / A
          px = 741 - base * (154 - 32 * v)
          py = (306 - (round ? 187 * sin(pi * u) : 0)) * (1 - v)
        }
        return [x * factor, y, R * factor, px, Math.max(2, py)]
      },
      surface === photo ? 1482 : 1280,
      surface === photo ? 780 : 853,
    )
  }
}

// The southward sight line continues through the red vestibule. Wall runs
// stop at the western junction and at both edges of the threshold to 410.
function southPassage(g, photo, gilt) {
  function run(x, z, yaw, width) {
    const p = group(g, x, 0, z, yaw)
    patch(p, photo, 1, 1, (u, v) => [(u - 0.5) * width, 0.02 + v * 5.44, 0, 644 + u * 49, 581 - v * 128])
    for (const [y, thick, depth, color] of [
      [0.153, 0.306, 0.069, 0x675649],
      [0.32, 0.042, 0.092, 0x594130],
      [5.05, 0.047, 0.074, 0x7d4220],
      [5.119, 0.088, 0.12, gold],
      [5.184, 0.038, 0.165, 0xfad785],
      [5.293, 0.18, 0.18, 0xe8d6a4],
      [5.414, 0.068, 0.215, 0xb38543],
    ])
      box(p, 0, y, 0, width, thick, depth, color)
  }
  run(5.104, 12.91, pi / 2, 10.09)
  run(-3.48, 11.1, -pi / 2, 6.09)
  run(-2.068, 17.79, 0, 2.889)
  run(3.806, 17.81, 0, 2.69)
  run(-2.57, 8.23, 0, 1.964)
  run(3.55, 8.23, 0, 3.12)
  const wall = group(g, 0.918, 0, 17.79)
  patch(wall, photo, 40, 3, (u, v) => {
    const t = pi * u
    return [1.605 * cos(t), 5.438 + (1 - v) * (-1.68 + 1.616 * sin(t)), 0, 672 + u * 20, 492 - v * 40]
  })
  for (const x of [-1, 1]) {
    box(wall, 1.631 * x, 1.88, -0.054, 0.091, 3.775, 0.086, 0xb68042)
    box(wall, 1.671 * x, 1.88, -0.07, 0.045, 3.775, 0.062, 0xeed59a)
  }
  patch(wall, gilt, 48, 2, (u, v) => [
    (1.587 + 0.118 * v) * cos(pi * u),
    3.764 + (1.596 + 0.118 * v) * sin(pi * u),
    -0.067,
    u * 1320,
    v * 120,
  ])
  // Close the lunette above the marble band at the far end.
  const z = 17.79
  patch(g, photo, 56, 6, (u, v) => {
    const a = pi * u
    return [0.806 - 4.378 * cos(a), 5.41 + 3.69 * v * sin(a), z, 737 + 101 * cos(a), 447 - 99 * v * sin(a)]
  })
  box(g, 0.806, 5.456, z, 8.68, 0.094, 0.165, 0xcf9a50)
  // Return arch as seen from room 409. Its base follows the opening
  // across the full passage, so it never intersects the barrel vault.
  patch(g, photo, 128, 10, (u, v) => {
    const a = pi * u,
      x = 0.806 - 4.336 * cos(a)
    const ceiling = 5.42 + 3.58 * sin(a)
    const opening = spring + 1.22 * sqrt(Math.max(0, 1.67 ** 2 - (x - 0.195) ** 2))
    const lower = Math.max(Math.min(5.42, ceiling), opening)
    return [x, lower + v * (ceiling - lower), 8.03, 737 - 101 * cos(a), 442 - 96 * v * sin(a)]
  })
  const roof = (y, r, d) =>
    patch(g, photo, 48, 2, (u, v) => [
      0.806 - r * cos(pi * u),
      5.42 + y * sin(pi * u),
      8 + v * 10.02,
      616 + 246 * u,
      239 + v * d + 42 * (1 - sin(pi * u)),
    ])
  roof(3.58, 4.336, 91)
  for (const z of [8.24, 11.04, 14.58, 17.81]) {
    patch(g, gilt, 56, 2, (u, v) => [
      0.806 - 4.315 * cos(pi * u),
      5.416 + 3.54 * sin(pi * u),
      z + v * 0.17,
      u * 3700,
      v * 164,
    ])
  }
}

export function marsRoom(scene, texture) {
  const g = group(scene, center[0], 0, center[1])
  const photo = mat({ map: texture('/rooms/mars25.jpg'), side: T.DoubleSide })
  const gilt = mat({ map: texture('/textures/gold.jpg'), side: T.DoubleSide })
  const north = mat({ map: texture('/rooms/mars-north.jpg'), side: T.DoubleSide, color: 0xd9d8d7 })
  const west = mat({ map: texture('/rooms/mars-west.jpg'), side: T.DoubleSide, color: 0xd9d8d7 })
  const plaster = wallFinish(texture)
  southPassage(g, photo, gilt)
  for (let i = 0; i < 8; i++) {
    const p = group(g, 0, 0, 0, (-i * pi) / 4)
    bay(p, i, photo, plaster, gilt, north, west)
  }
  for (const r of [1.012, 1.056, 1.132, 1.154]) {
    patch(g, gilt, 128, 5, (u, v) => {
      const a = pi * u * 2,
        t = r + 0.0036 * cos(pi * v)
      return [w * t * cos(a), cap(t) - 0.009 * sin(pi * v), h * t * sin(a), u * 12034, v * 54]
    })
  }
  batch(scene, [photo, gilt, plaster, north, west], 18)
}

// Concentric marble inlay, concentric checks and the key border from MH250271.
export const marsFloor = `
 if(level==0. && plan.y>348. && plan.y<369. && abs(plan.x-681.85)<6.58){
   vec2 q=p-.65*vec2(681.85,342.);
   vec2 uv=abs(fract(q/.62)-.5);
   vec3 slab=vec3(.593,.447,.323);
   float mid=length(vec2(q.x,mod(q.y+.42,3.10)-1.55));
   if(mid<.322)slab=mid<.234?vec3(.26,.14,.076):vec3(.746,.648,.522);
   vec2 section=abs(vec2(abs(q.x)-1.894,mod(q.y,.916)-.458));
   float panel=max(section.x,section.y);
   if(panel<.343)slab=panel<.222?vec3(.458,.238,.123):vec3(.366,.138,.072);
   if(abs(abs(q.x)-2.42)<.24 || abs(abs(q.x)-1.39)<.043)slab=vec3(.298,.113,.055);
   color=slab*(.9-.1*smoothstep(.485,.499,max(uv.x,uv.y))+.14*texture2D(stone,p*.6).r);
   color+=gloss*vec3(.58,.51,.43)*exp(-.7*q.x*q.x);
   ao=.94-.18*smoothstep(2.613,4.3,abs(q.x));
 }
 if(level==0. && distance(plan,vec2(680.5,340.95))<9.74){
   vec2 q=p-.65*vec2(680.5,340.95);
   float r=length(q), a=atan(q.y,q.x);
   vec3 ivory=vec3(.695,.615,.501), ochre=vec3(.526,.286,.113);
   vec3 red=vec3(.241,.137,.082), green=vec3(.066,.072,.064);
   vec3 paint=ivory;
   float seam=0.;
   if(r<.134)paint=red;
   else if(r<.72)paint=mix(ochre,ivory,step(0.,sin(10.*a)));
   else if(r<.77)paint=red;
   else if(r<1.87){
     float t=a-1.570796*floor(a/1.570796+.5);
     vec2 s=r*vec2(cos(t),sin(t))-vec2(1.307,0.);
     paint=length(s)<.412?ochre:length(s)<.458?red:ivory;
     if(abs(s.x)+abs(s.y)<.314)paint=green;
   }else if(r<2.10)paint=green;
   else if(r<3.76){
     vec2 st=vec2(a*15.278875,(r-2.10)*4.216867);
     paint=mix(red,ivory,mod(floor(st.x)+floor(st.y),2.));
     vec2 e=abs(fract(st)-.5);
     seam=smoothstep(.48,.501+fwidth(st.y),max(e.x,e.y));
   }else if(r<3.96)paint=green;
   else if(r<4.6){
     vec2 m=vec2(fract(a*6.3662), (r-3.96)/.64);
     vec2 f=abs(m-.5);
     if(f.y>.437 || (m.x<.15&&m.y<.8) || (m.y>.67 && m.x<.78 && m.y<.8) ||
        (m.x>.65 && m.x<.78 && m.y>.27&&m.y<.8) || (m.y>.27&&m.y<.41&&m.x>.32)) paint=red;
   }else if(r<4.73)paint=red;
   else{
      vec2 st=(q+.3)/.612;
      vec2 e=abs(fract(st)-.5);
      seam=smoothstep(.49,.51,max(e.x,e.y));
      paint=mix(ochre,ivory,.66+.12*mod(floor(st.x)+floor(st.y),2.));
   }
   vec3 mineral=texture2D(stone,p*.514).rgb;
   color=paint*(.74+.34*mineral-.165*seam);
   vec2 ray=normalize(p-cameraPosition.xz+vec2(.0001));
   float reflection=exp(-.46*pow(abs(q.x+ray.x*(5.7-q.y)),2.))*smoothstep(.3,.93,ray.y);
   color+=(vec3(.40,.285,.181)*reflection +vec3(.14,.149,.15))*gloss;
   float shade=max(max(abs(q.y),abs(q.x)),abs(abs(q.y)+abs(q.x))*.7071);
   ao=1.-.24*smoothstep(4.57,5.53,shade);
   float light=exp(-.71*pow(abs(q.x+ray.x*(-5.35-q.y)),2.))*smoothstep(.22,.84,-ray.y);
   light+=.62*exp(-1.4*pow(abs(abs(q.x+ray.x*(-3.94-q.y))-3.94),2.))*smoothstep(.33,.69,-ray.y);
   color+=light*vec3(.58,.53,.49)*gloss;
 }
`
