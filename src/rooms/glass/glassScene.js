import * as T from 'three'
import { group, box, plane, mat, post, add } from '../../core/scene.js'
import { glassOrigin, gw, gd, lip, rise, top, planes, pier, over, shelf } from './glass.js'
import { finish } from '../grande/grandeScene.js'
const pi = Math.PI
const gilt = 0xca9544,
  umber = 0x6b411e,
  ivory = 0xf9d786,
  dark = 0x24222a
// Texture coordinates on AE240208 and the five historical views in glassPhotos.
// Reuse only the architectural details. Works have independent geometry and images.
function detail(g, tex, source, x, y, z, w, h, uv, color = 0xffffff) {
  const geo = plane(w, h),
    attr = geo.attributes.uv
  const [sw, sh] =
    source === 'cuve24'
      ? [1482, 750]
      : source === 'bijou13'
        ? [960, 1333]
        : source === 'bijou19' || source === 'bijou20'
          ? [960, 720]
          : [960, 1280]
  const [l, t, r, b] = uv
  for (let i = 0; i < 4; i++) attr.setXY(i, (i % 2 ? r : l) / sw, 1 - (i < 2 ? t : b) / sh)
  return add(g, geo, mat({ map: tex('/rooms/' + source + '.jpg'), color }), x, y, z)
}
function border(g, x, y, z, w, h, f, colour) {
  for (const s of [-1, 1]) {
    box(g, x, y + (s * (h + f)) / 2, z, w + 2 * f, f, 0.028, colour)
    box(g, x + (s * (w + f)) / 2, y, z, f, h, 0.028, colour)
  }
}
function mould(g, x, y, z, w, h, size = 0.094) {
  for (const [a, b, c] of [
    [0, 0.18, ivory],
    [0.18, 0.24, umber],
    [0.42, 0.44, gilt],
    [0.86, 0.14, ivory],
  ]) {
    border(g, x, y, z + size * (0.52 - Math.abs(a - 0.46)), w + size * a * 2, h + size * a * 2, size * b, c)
  }
}
function ornaments(g, tex, x, y, z, w, h) {
  detail(g, tex, 'cuve24', x, y, z, w, h, [428, 253, 546, 289])
  border(g, x, y, z + 0.009, w, h, 0.019, gilt)
}
function windowBay(g, tex, j, south) {
  const x = j * 3.72,
    y = 2.736,
    w = 1.999
  // Each opening has its own reveal, wood mullions and a projecting sill.
  const wood = 0x51311c
  if (south) {
    const [l, r] = [
      [218, 372],
      [619, 799],
      [1047, 1206],
    ][j + 1]
    detail(g, tex, 'cuve24', x, y, 0.016, w, 3.846, [l, 107, r, 548])
  } else if (!j) detail(g, tex, 'bijou19', x, y, 0.016, w, 3.846, [153, 301, 257, 662])
  else
    detail(
      g,
      tex,
      'bijou20',
      x,
      y,
      0.016,
      w,
      3.846,
      j < 0 ? [572, 325, 510, 627] : [510, 325, 572, 627],
      0xb2a699,
    )
  for (const s of [-1, 1]) {
    const c = group(g, x + s * (w * 0.5 + 0.004), 0, 0.135, (-s * pi) / 2)
    box(c, 0, 2.57, -0.043, 0.25, 5.14, 0.082, wood)
    detail(c, tex, 'cuve24', 0, 2.58, 0.004, 0.252, 4.947, [112, 113, 151, 555])
    box(g, x + s * 1.035, 2.64, 0.244, 0.073, 5.28, 0.112, gilt)
    detail(g, tex, 'cuve24', x + s * 1.034, 2.659, 0.305, 0.076, 5.05, [1283, 153, 1306, 615])
    box(g, x + s * 0.992, y, 0.058, 0.061, 3.874, 0.089, wood)
    box(g, x + s * 0.961, y, 0.106, 0.008, 3.789, 0.012, ivory)
    detail(g, tex, 'cuve24', x + s * 0.492, 0.48, 0.098, 0.927, 0.454, [625, 582, 692, 629])
    border(g, x + s * 0.492, 0.48, 0.114, 0.92, 0.439, 0.036, gilt)
  }
  box(g, x, y, 0.069, 0.042, 3.85, 0.048, wood)
  box(g, x, 2.79, 0.103, 0.022, 0.311, 0.031, gilt)
  if (south)
    for (const a of [-1, 0, 1]) {
      box(g, x, y + 0.96 * a, 0.035, w, 0.019, 0.029, wood)
      box(g, x, y + 0.96 * a + 0.011, 0.05, w, 0.006, 0.006, gilt)
    }
  box(g, x, 0.802, 0.13, w + 0.01, 0.071, 0.235, 0x312d29)
  box(g, x, 0.144, 0.11, w + 0.014, 0.19, 0.18, 0x232026)
  box(g, x, 4.716, 0.114, w, 0.069, 0.198, wood)
  detail(g, tex, 'cuve24', x, 4.963, 0.11, 1.99, 0.428, [611, 63, 816, 94])
  mould(g, x, 4.948, 0.136, 1.925, 0.343, 0.04)
  box(g, x, 5.265, 0.188, 2.137, 0.073, 0.19, gilt)
}
function showcase(g, tex, sign) {
  const q = group(g, sign * pier, 0, 0.004)
  const wood = 0x20181a,
    w = 1.384
  box(q, 0, 1.592, 0.026, w, 3.183, 0.048, wood)
  const lit = finish(`void main(){
 float x=st.x,y=st.y;
 float rim=pow(max(0.,1.-4.*x*(1.-x)),3.);
 vec3 c=mix(vec3(.83,.73,.624),vec3(.94,.79,.618),y);
 c*=.64+.167*noise(st*7.)-.25*rim-.16*exp(-14.*y)+.057*exp(-8.*(1.-y));
 gl_FragColor=vec4(c,1.);}`)
  add(q, plane(1.221, 2.623), lit, 0, 1.721, 0.062)
  for (const s of [-1, 1]) {
    box(q, 0.655 * s, 1.579, 0.303, 0.061, 3.146, 0.537, wood)
    post(q, 0.645 * s, 1.58, 0.579, 0.043, 3.145, 0x30252d)
    for (const a of [0.239, 0.27, 1.15, 1.18, 2.988, 3.096]) post(q, 0.645 * s, a, 0.579, 0.049, 0.021, gilt)
    box(q, 0.61 * s, 1.604, 0.547, 0.008, 2.728, 0.032, gilt)
  }
  for (const y of [shelf - 0.004, 1.204]) {
    box(q, 0, y - 0.047, 0.319, 1.23, 0.086, 0.497, 0xd6bc93)
    box(q, 0, y - 0.102, 0.311, 1.314, 0.048, 0.543, wood)
    box(q, 0, y - 0.088, 0.596, 1.336, 0.009, 0.023, gilt)
  }
  box(q, 0, 0.161, 0.318, w, 0.32, 0.602, wood)
  box(q, 0, 3.078, 0.302, w, 0.166, 0.6, wood)
  box(q, 0, 3.185, 0.307, 1.446, 0.041, 0.626, gilt)
  detail(q, tex, 'cuve24', 0, 3.073, 0.609, 1.137, 0.134, [411, 308, 538, 327])
  for (const y of [3.164, 2.974, 1.126, 0.304]) box(q, 0, y, 0.606, w, 0.016, 0.021, gilt)
  for (const y of [2.948, 1.068]) box(q, 0, y, 0.425, 1.12, 0.007, 0.031, 0xffe0b5)
  // A faint, angle-dependent reflection of the window opposite the vitrines.
  const glass = finish(`void main(){
  vec3 eye=normalize(v);
  float fres=pow(1.-abs(dot(eye,normalize(n))),3.);
  float highlight=1.-smoothstep(.01,.067,abs(fract(st.x*.83+eye.x*.1+st.y*.22)-.24));
  gl_FragColor=vec4(.79,.868,.97,.026+.13*fres+.035*highlight);}`)
  glass.transparent = true
  glass.depthWrite = false
  add(q, plane(1.218, 2.665), glass, 0, 1.636, 0.569)
}
function endWall(g, tex, side, cut, fabric) {
  const west = side === 'W',
    sign = west ? -1 : 1
  const openX = west ? over : -over,
    openSpan = 1.24
  const left = openX - openSpan,
    right = openX + openSpan
  for (const [a, b] of [
    [-gd, left],
    [right, gd],
  ]) {
    const mid = (a + b) * 0.5
    box(g, mid, lip / 2, -0.055, b - a, lip, 0.1, dark)
    add(g, plane(b - a, lip), fabric, mid, lip / 2, 0)
    cut(sign * (gw + 0.052), sign * mid, 0.187, (b - a) / 2)
    box(g, mid, 0.108, 0.054, b - a, 0.215, 0.119, dark)
  }
  // Connect each portal to its offset passage, retaining the plan mask beyond.
  const lower = west ? -1.44 : 1.315
  // Keep the two deep door reveals closed against the room shell. The east
  // opening steps to the south before it meets 660 on the plan.
  for (const [a, b] of [
    [-gd, -3.92],
    [lower, gd],
  ]) {
    const depth = 0.998
    cut(sign * (gw + depth / 2), (a + b) / 2, depth / 2, (b - a) / 2)
    box(g, (sign * (a + b)) / 2, 1.961, -depth / 2 - 0.021, b - a, 3.922, depth, 0x554332)
    const end = sign * (a === lower ? a : b)
    const jamb = group(g, end, 1.968, -depth / 2, (sign * (a === lower ? -1 : 1) * pi) / 2)
    detail(jamb, tex, 'bijou18', 0, 0, 0.013, 0.93, 3.87, [172, 187, 243, 1183])
  }
  if (!west) {
    box(g, -0.061, 1.94, -0.124, 2.744, 3.88, 0.118, 0x664822)
    box(g, -0.06, 3.921, -0.524, 2.76, 0.108, 0.95, 0x836443)
  }
  box(g, openX, 4.756, -0.061, 2 * openSpan, 1.71, 0.114, dark)
  box(g, openX, 3.916, -0.439, 2 * openSpan, 0.112, 1.02, 0x836443)
  for (const s of [-1, 1]) {
    const x = s * over
    if (x !== openX) detail(g, tex, 'bijou18', x, 1.958, 0.033, 2.48, 3.916, [283, 395, 661, 1188])
    mould(g, x, 1.926, 0.061, 2.466, 3.99, 0.143)
    const margin = s * 4.255
    detail(g, tex, 'bijou18', margin, 2.65, 0.052, 0.443, 5.25, [172, 187, 243, 1183])
    border(g, margin, 2.621, 0.064, 0.421, 5.06, 0.033, gilt)
  }
  detail(
    g,
    tex,
    west ? 'bijou19' : 'bijou20',
    0,
    2.941,
    0.022,
    2.263,
    2.304,
    west ? [713, 298, 845, 445] : [142, 321, 262, 482],
    0xc2bdac,
  )
  mould(g, 0, 2.935, 0.063, 2.267, 2.314, 0.148)
  ornaments(g, tex, 0, 4.582, 0.037, 2.261, 0.451)
  if (west) {
    box(g, 0, 0.716, 0.156, 2.65, 1.43, 0.303, 0x433d3e)
    box(g, 0, 0.613, 0.341, 1.94, 1.226, 0.043, 0x1f1918)
    for (const s of [-1, 1]) {
      box(g, s * 1.163, 0.674, 0.34, 0.191, 1.344, 0.201, 0x504c48)
      post(g, s * 1.127, 0.664, 0.461, 0.056, 1.318, gilt)
      box(g, s * 1.163, 0.112, 0.397, 0.334, 0.224, 0.267, 0x2c2823)
    }
    box(g, 0, 1.42, 0.243, 2.72, 0.104, 0.53, 0x332e2d)
    box(g, 0, 1.34, 0.431, 2.61, 0.051, 0.121, gilt)
    detail(g, tex, 'bijou20', 0, 1.502, 0.035, 2.286, 0.238, [145, 546, 288, 592])
    cut(-gw + 0.217, 0, 0.319, 1.346)
  } else {
    detail(g, tex, 'bijou19', 0, 0.851, 0.016, 2.26, 1.192, [729, 526, 855, 575])
    border(g, 0, 0.85, 0.041, 2.26, 1.2, 0.046, gilt)
  }
}
// Quarter-ellipse from each springing to the central coffer. The tapering
// corner sections share exactly the same vertices with adjacent sides.
function coveStrip(side, part) {
  const length = side === 'E' || side === 'W' ? gd : gw
  const depth = side === 'E' || side === 'W' ? gw : gd
  const [cx, cz, angle] = planes[side],
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const pts = [],
    uv = [],
    idx = []
  for (let k = 0; k <= 36; k++) {
    const a = (k * pi) / 72,
      f = 1 - Math.cos(a),
      reach = length - (length - 2.77) * f
    const w = 2.65
    const limits = part < 0 ? [-reach, -w] : part > 0 ? [w, reach] : [-w, w]
    for (let i = 0; i <= 1; i++) {
      const x = limits[i]
      pts.push(
        cx + x * nz + nx * (depth - 2.77) * f,
        lip + rise * Math.sin(a),
        cz - x * nx + nz * (depth - 2.77) * f,
      )
      if (!part) uv.push(i, k / 36)
      else
        uv.push((part === 1 ? 793 : 939) - (part === 1 ? -1 : 1) * 146 * i, 1 - (321 - (247 * k) / 36) / 1333)
    }
    if (k) {
      const j = k * 2
      idx.push(j - 2, j - 1, j + 1, j - 2, j + 1, j)
    }
  }
  if (part) for (let i = 0; i < uv.length; i += 2) uv[i] /= 960
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
export function glassRoom(scene, cuts, tex) {
  const g = group(scene, glassOrigin[0], 0, glassOrigin[1])
  const cut = (x, z, a, b) => cuts.push([glassOrigin[0] + x, glassOrigin[1] + z, a, b])
  const fabric = finish(`void main(){
 vec2 q=p.xy;
 float t=.5+.5*sin(7.*q.x+2.*q.y+patina(q*1.8)*18.);
 vec3 c=mix(vec3(.068,.066,.075),vec3(.163,.145,.14),.75*patina(q*2.)+.25*t);
 c+=.058*pow(t,12.);
 float side=1.-.28*smoothstep(.64,1.,abs(2.*st.y-1.));
 gl_FragColor=vec4(c*side,1.);}`)
  for (const [side, [x, z, angle]] of Object.entries(planes)) {
    const wall = group(g, x, 0, z, angle)
    const end = side === 'W' || side === 'E',
      width = 2 * (end ? gd : gw)
    if (end) endWall(wall, tex, side, cut, fabric)
    else {
      const south = side === 'S'
      add(wall, plane(width, lip), fabric, 0, lip / 2, 0)
      box(wall, 0, 0.089, 0.032, width, 0.178, 0.063, dark)
      for (let j = -1; j <= 1; j++) windowBay(wall, tex, j, south)
      for (const s of [-1, 1]) {
        ornaments(wall, tex, s * pier, 3.432, 0.037, 1.071, 0.295)
        ornaments(wall, tex, s * pier, 5.305, 0.037, 1.075, 0.289)
        for (const k of [-1, 1]) box(wall, s * pier + k * 0.731, 2.793, 0.053, 0.022, 5.586, 0.101, gilt)
        if (south) {
          showcase(wall, tex, s)
          cut(-s * pier, gd - 0.328, 0.704, 0.333)
        } else {
          detail(wall, tex, 'cuve24', s * pier, 1.756, 0.036, 1.24, 2.776, [628, 581, 696, 627])
          border(wall, s * pier, 1.756, 0.057, 1.246, 2.78, 0.036, gilt)
        }
        detail(wall, tex, 'bijou18', s * 5.329, 2.65, 0.052, 0.604, 5.25, [172, 187, 243, 1183])
        cut(3.65 * s, south ? gd - 0.127 : -gd + 0.127, 1.13, 0.171)
        cut(0, south ? gd - 0.127 : -gd + 0.127, 1.14, 0.171)
      }
    }
    for (const [y, h, d, c] of [
      [5.447, 0.061, 0.104, gilt],
      [5.5, 0.063, 0.153, umber],
      [5.542, 0.038, 0.181, ivory],
      [5.602, 0.075, 0.249, gilt],
    ]) {
      box(wall, 0, y, d * 0.5, width, h, d, c)
    }
    for (let i = 1; i < width / 0.13; i++)
      box(wall, -width / 2 + i * 0.13, 5.496, 0.157, 0.056, 0.063, 0.069, 0xeac77e)
    for (const sign of [-1, 1])
      add(
        g,
        coveStrip(side, sign),
        mat({ map: tex('/rooms/bijou13.jpg'), side: T.DoubleSide, color: 0xe3c595 }),
      )
  }
  const lid = group(g, 0, top, 0, -pi / 2)
  lid.rotation.order = 'YXZ'
  lid.rotation.x = pi / 2
  box(lid, 0, 0, -0.031, 5.57, 5.57, 0.055, 0x6c3426)
  mould(lid, 0, 0, 0.022, 4.676, 5.028, 0.144)
  mould(lid, 0, 0, 0.023, 5.293, 5.332, 0.094)
  for (const sign of [-1, 1]) {
    for (let j = -12; j <= 12; j++)
      box(lid, sign * 2.58, j * 0.208, 0.026, 0.066, 0.066, 0.052, gilt).rotation.z = pi / 4
  }
}
// Radius fractions and traced image bounds from the frontal catalogue plates.
// The mounting photographs only resolve the front of each vessel.
const profiles = {
  1346: [
    [0.177, 0.858, 0.253, 0.499],
    [
      [0, 0.693],
      [0.044, 0.698],
      [0.065, 0.59],
      [0.154, 0.396],
      [0.248, 0.516],
      [0.316, 0.889],
      [0.422, 1],
      [0.598, 0.979],
      [0.804, 0.803],
      [0.918, 0.577],
      [0.95, 0.481],
      [1, 0.524],
    ],
  ],
  1354: [
    [0.244, 0.939, 0.302, 0.493],
    [
      [0, 0.629],
      [0.051, 0.66],
      [0.073, 0.549],
      [0.111, 0.427],
      [0.223, 0.39],
      [0.244, 0.614],
      [0.31, 0.84],
      [0.413, 1],
      [0.548, 0.976],
      [0.667, 0.84],
      [0.836, 0.469],
      [0.892, 0.316],
      [0.925, 0.287],
      [0.965, 0.518],
      [1, 0.532],
    ],
  ],
  1355: [
    [0.126, 0.913, 0.277, 0.479],
    [
      [0, 0.809],
      [0.045, 0.817],
      [0.075, 0.637],
      [0.139, 0.52],
      [0.302, 0.47],
      [0.354, 0.827],
      [0.428, 0.989],
      [0.56, 0.957],
      [0.741, 0.692],
      [0.829, 0.399],
      [0.899, 0.299],
      [0.942, 0.49],
      [0.982, 0.496],
      [1, 0.435],
    ],
  ],
  1356: [
    [0.157, 0.94, 0.267, 0.496],
    [
      [0, 0.887],
      [0.039, 0.923],
      [0.105, 0.62],
      [0.142, 0.565],
      [0.292, 0.53],
      [0.321, 0.84],
      [0.405, 1],
      [0.547, 0.963],
      [0.689, 0.763],
      [0.825, 0.471],
      [0.895, 0.288],
      [0.955, 0.49],
      [1, 0.46],
    ],
  ],
  1357: [
    [0.221, 0.92, 0.29, 0.507],
    [
      [0, 0.725],
      [0.045, 0.72],
      [0.073, 0.55],
      [0.178, 0.459],
      [0.256, 0.527],
      [0.325, 0.755],
      [0.487, 0.947],
      [0.613, 1],
      [0.719, 0.951],
      [0.801, 0.81],
      [0.865, 0.581],
      [0.906, 0.442],
      [0.953, 0.591],
      [1, 0.588],
    ],
  ],
  1363: [
    [0.289, 0.941, 0.28, 0.514],
    [
      [0, 0.851],
      [0.049, 0.88],
      [0.079, 0.664],
      [0.144, 0.507],
      [0.202, 0.614],
      [0.286, 0.89],
      [0.366, 0.973],
      [0.552, 1],
      [0.665, 0.91],
      [0.798, 0.615],
      [0.854, 0.294],
      [0.919, 0.365],
      [0.94, 0.604],
      [1, 0.632],
    ],
  ],
}
function vessel(g, w, tex) {
  const [[v0, v1, ru, cu], points] = profiles[w.id],
    r = w.width * 0.5,
    h = w.height,
    blue = w.id === 1346,
    apulian = w.id === 1363
  const surface = new T.LatheGeometry(
    points
      .slice()
      .reverse()
      .map(([t, radius]) => new T.Vector2(r * radius, h * (0.5 - t))),
    64,
  )
  const pos = surface.attributes.position
  for (let i = 0; i < pos.count; i++) {
    surface.attributes.uv.setXY(i, cu + (ru * pos.getX(i)) / r, 1 - v0 - (0.5 - pos.getY(i) / h) * (v1 - v0))
  }
  const clay = blue ? 0x778475 : 0x36201c
  // Hold the lip open. No fabricated ornament on the unrecorded back.
  const body = add(g, surface, mat({ map: tex, side: T.DoubleSide }))
  const tint = []
  for (let i = 0; i < pos.count; i++) {
    const k = pos.getZ(i) / r,
      light = 0.21 + 0.87 * Math.max(0, k) ** 0.49
    tint.push(light, light, light)
  }
  surface.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  body.material.vertexColors = true
  const mouth = r * points[0][1]
  add(g, new T.TorusGeometry(mouth, 0.0055, 7, 44), mat({ color: clay }), 0, h * 0.5, 0).rotation.x = pi / 2

  const inner = new T.CylinderGeometry(mouth * 0.955, mouth * 0.55, h * 0.25, 48, 1, true)
  add(g, inner, mat({ color: blue ? 0x435953 : 0x211617, side: T.BackSide }), 0, h * 0.375, 0)
  add(
    g,
    new T.CircleGeometry(mouth * 0.58, 48),
    mat({ color: blue ? 0x202f2a : 0x170e0c }),
    0,
    h * 0.252,
    0,
  ).rotation.x = -pi / 2
  const shade = finish(`void main(){
 vec2 d=(st-.5)*2.;
 gl_FragColor=vec4(.144,.057,.018,.63*(1.-smoothstep(.15,1.,length(d))));
 }`)
  shade.transparent = true
  shade.depthWrite = false
  add(g, plane(r * 2.93, r * 2.36), shade, 0.009, -h * 0.5 + 0.001, -0.009).rotation.x = -pi / 2
  const loop = blue
    ? [
        [0.61, 0.237],
        [0.87, 0.355],
        [0.894, 0.194],
        [0.823, 0.11],
      ]
    : apulian
      ? [
          [0.68, 0.463],
          [1.02, 0.662],
          [1.14, 0.42],
          [1, 0.064],
          [0.849, -0.02],
        ]
      : [
          [0.55, 0.413],
          [0.834, 0.414],
          [0.867, 0.298],
          [0.826, 0.177],
          [0.789, 0.115],
        ]
  for (const sign of [-1, 1]) {
    const curve = new T.CatmullRomCurve3(loop.map(([x, y]) => new T.Vector3(x * r * sign, y * h, 0)))
    add(
      g,
      new T.TubeGeometry(curve, 24, blue ? 0.012 : 0.0089, 9, false),
      mat({ color: blue ? 0x879993 : 0x35211f }),
    )
    if (apulian) {
      for (const k of [1, 2]) {
        const [x, y] = loop[k]
        add(
          g,
          new T.CylinderGeometry(0.017, 0.017, 0.023, 15),
          mat({ color: 0xa9673d }),
          sign * x * r,
          h * y,
          0,
        ).rotation.x = pi / 2
        add(
          g,
          new T.TorusGeometry(0.0135, 0.002, 6, 17),
          mat({ color: 0x48251a }),
          sign * x * r,
          h * y,
          0.012,
        )
      }
      add(g, new T.TorusGeometry(0.038, 0.0063, 6, 28), mat({ color: clay }), r * sign, 0.026, 0)
    }
  }
  return body
}
export function glassArt(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  let front
  if (w.cove) {
    const q = group(scene, glassOrigin[0], 0, glassOrigin[1])
    front = add(q, coveStrip(w.glass, 0), mat({ map: tex, side: T.DoubleSide }))
  } else if (w.ceiling) {
    front = add(g, plane(w.width, w.height), mat({ map: tex }))
    front.rotation.x = pi / 2
  } else if (profiles[w.id]) front = vessel(g, w, tex)
  else {
    const ivoryPanel = w.id === 1364
    if (!w.glassCase) mould(g, 0, 0, -0.035, w.width, w.height, 0.051)
    else box(g, 0, 0, -0.016, w.fw, w.fh, 0.027, ivoryPanel ? 0x655140 : 0x563925)
    const geo = plane(ivoryPanel ? w.fw : w.width, w.height)
    if (ivoryPanel) {
      const uv = geo.attributes.uv
      for (let i = 0; i < 4; i++) uv.setXY(i, i % 2 ? 0.928 : 0.082, i < 2 ? 0.939 : 0.043)
    }
    front = add(g, geo, mat({ map: tex }))
  }
  front.userData.art = w.id
  if (w.glassCase)
    g.traverse((m) => {
      if (m.isMesh) m.userData.art = w.id
    })
  return w.glassCase ? g.children.filter((obj) => obj.isMesh) : front
}
