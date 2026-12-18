import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { group, add, box, plane, mat, batch } from '../../core/scene.js'
import { nile, nileOrigin, nileCases, boatCase, shelf } from './nile.js'
import { egyptFinish } from '../crypt/cryptFinish.js'
const pi = Math.PI,
  half = pi / 2,
  metal = 0x282935,
  blue = 0x4d5960,
  milk = 0xfff5db
function glazing() {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 v,n,p;
    void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      v=cameraPosition-p;n=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `varying vec3 v,n,p;
    void main(){
      vec3 V=normalize(v),N=normalize(n),R=reflect(-V,N);
      vec3 a=p-vec3(565.89,0.,223.08);
      float t=(-5.48-a.z)/min(-.001,R.z);
      float x=abs(a.x+R.x*t)-2.58,y=a.y+R.y*t;
      float pane=(1.-smoothstep(.94,1.051,abs(x)))*(1.-smoothstep(1.765,1.911,abs(y-3.298)))*smoothstep(.22,.52,-R.z);
      float bars=smoothstep(.01,.038,abs(mod(x+.206,.412)-.206))*smoothstep(.02,.057,abs(mod(y,.98)-.49));
      float fres=1.-abs(dot(N,V));
      float alpha=.026+pow(fres,3.)*.276+pane*(.034+.119*bars);
      gl_FragColor=vec4(vec3(.51,.656,.705)+pane*.25,alpha);
      #include <colorspace_fragment>
    }`,
  })
}
function glaze(g, m, w, h, x, y, z, r = 0) {
  add(g, plane(w, h), m, x, y, z, r)
  for (const side of [-1, 1]) {
    const d = (w * side) / 2
    box(g, x + d * Math.cos(r), y, z - d * Math.sin(r), 0.007, h, 0.007, 0x839c91)
  }
}
function shadow(g, width, height, x, y, z, wall = false) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;void main(){float h=max(0.,1.-dot(p,p));gl_FragColor=vec4(.105,.071,.046,h*h*.43);}`,
  })
  const a = add(g, plane(width, height), m, x, y, z, wall ? pi : 0)
  if (!wall) a.rotation.x = -half
  a.renderOrder = -1
}
// Project only the areas photographed in situ. An overview stays a
// cabinet target. No ARK or surrogate model is assigned to its pixels.
function photo(g, map, corners, x, y, z, w, h, angle, soft = false) {
  const geo = plane(w, h, 20, 8),
    u = geo.attributes.uv
  for (let i = 0; i < u.count; i++) {
    const a = u.getX(i),
      b = u.getY(i)
    const [l, t, r, s, bottom, end] = corners
    u.setXY(
      i,
      (l + a * (r - l)) / 1500,
      1 - ((1 - a) * (b * t + (1 - b) * bottom) + a * (b * s + (1 - b) * end)) / 1000,
    )
  }
  const m = mat({ map, side: T.DoubleSide })
  if (soft) {
    m.transparent = true
    m.depthWrite = false
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 st;\n' +
        shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nst=position.xy;')
      shader.fragmentShader =
        'varying vec2 st;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
    vec2 q=abs(st)/vec2(` +
            (w * 0.5).toFixed(5) +
            ',' +
            (h * 0.5).toFixed(5) +
            `);
    diffuseColor.a=(1.-smoothstep(.82,1.,max(q.x,q.y)))*(1.-smoothstep(.42,.72,diffuseColor.g));
    diffuseColor.rgb*=vec3(.98,.85,.72);
   `,
        )
    }
    m.customProgramCacheKey = () => String(w)
  }
  return add(g, geo, m, x, y, z, angle)
}
// Hand traces at width 1650 px, with the top 1203 source pixels
// excluded. Each group stays on its original side of a glass joint.
function lowerShelf(g, map, length) {
  const profiles = [
    [
      [
        131, 122, 136, 116, 164, 114, 171, 117, 171, 130, 163, 132, 161, 126, 155, 127, 154, 133, 148, 133,
        147, 127, 131, 129,
      ],
      [
        196, 116, 198, 111, 222, 109, 226, 112, 226, 124, 221, 125, 219, 120, 213, 121, 212, 126, 207, 126,
        206, 119, 197, 119,
      ],
      [261, 111, 266, 104, 287, 101, 291, 104, 291, 113, 287, 114, 285, 111, 269, 113, 265, 117, 261, 116],
      [325, 107, 329, 101, 343, 99, 348, 103, 347, 111, 326, 112],
      [383, 106, 385, 100, 394, 99, 395, 106],
      [
        428, 87, 433, 74, 471, 68, 482, 73, 484, 84, 481, 98, 473, 98, 471, 93, 455, 95, 453, 101, 445, 101,
        443, 91, 430, 89,
      ],
    ],
    [
      [561, 103, 568, 99, 594, 95, 593, 101],
      [610, 93, 651, 85, 651, 94, 611, 98],
      [658, 90, 675, 83, 723, 75, 725, 57, 730, 59, 732, 72, 741, 71, 741, 75, 731, 79, 748, 86, 671, 94],
      [784, 73, 801, 68, 803, 78, 787, 80],
      [813, 68, 831, 60, 860, 55, 856, 63, 844, 68, 815, 70],
    ],
    [
      [905, 80, 915, 75, 916, 81, 908, 83],
      [931, 74, 939, 69, 959, 66, 960, 60, 965, 63, 961, 75, 947, 79],
      [1067, 61, 1080, 38, 1092, 29, 1102, 28, 1100, 44, 1103, 61, 1080, 65],
    ],
    [
      [1143, 51, 1156, 43, 1166, 41, 1192, 45, 1211, 42, 1215, 48, 1173, 56, 1153, 58],
      [1229, 49, 1241, 42, 1246, 46, 1244, 50, 1239, 50, 1239, 55, 1236, 55, 1235, 50],
      [1255, 51, 1258, 39, 1262, 45, 1260, 53],
      [1271, 34, 1298, 30, 1298, 38, 1287, 39, 1286, 48, 1284, 48, 1284, 39, 1275, 39],
      [1307, 45, 1323, 37, 1327, 43],
    ],
    [
      [1341, 40, 1365, 42, 1368, 47, 1361, 47, 1361, 53, 1359, 53, 1358, 47],
      [1373, 41, 1386, 35, 1393, 42, 1385, 45, 1384, 50, 1381, 49, 1381, 45, 1375, 45],
      [1427, 27, 1439, 19, 1450, 24, 1450, 33, 1436, 34, 1437, 41, 1432, 41, 1431, 34],
      [1454, 27, 1463, 22, 1475, 22, 1476, 29, 1466, 32, 1465, 39, 1463, 39, 1463, 32],
      [1482, 32, 1499, 30, 1497, 36, 1482, 38],
    ],
  ]
  const seams = [85, 542, 892, 1151, 1364, 1544],
    pcs = []
  const m = mat({ map, side: T.DoubleSide })
  profiles.forEach((list, i) => {
    const scale = (length * 0.2) / (seams[i + 1] - seams[i])
    for (const outline of list) {
      const pts = []
      for (let j = 0; j < outline.length; j += 2) pts.push(new T.Vector2(outline[j], outline[j + 1]))
      const bottom = Math.max(...pts.map((p) => p.y))
      const geo = new T.ShapeGeometry(new T.Shape(pts))
      const pos = geo.attributes.position
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k),
          y = pos.getY(k)
        geo.attributes.uv.setXY(k, x / 1650, 1 - (1203 / 2112 + y / 1237.5))
        pos.setXYZ(k, (i - 2.5) * length * 0.2 + (x - seams[i]) * scale, 0.611 + (bottom - y) * scale, 0.19)
      }
      pcs.push(geo)
    }
  })
  add(g, mergeGeometries(pcs), m)
}
function cases(g, glass, tex) {
  const [sx, sz, length, depth] = boatCase
  const a = group(g, sx, 0, sz, pi)
  const white = mat({ color: 0xfff7de })
  const slab = (x, y, z, w, h, d) => add(a, new T.BoxGeometry(w, h, d), white, x, y, z)
  box(a, 0, 0.124, 0, length + 0.062, 0.234, depth + 0.077, 0x1a1c25)
  box(a, 0, 0.233, 0, length + 0.042, 0.048, depth + 0.058, blue)
  slab(0, 0.267, 0, length, 0.034, depth)
  slab(0, shelf - 0.015, 0, length - 0.052, 0.03, depth - 0.036)
  box(a, 0, shelf - 0.021, 0, length - 0.052, 0.011, depth - 0.031, 0xcad6bc)
  for (let j = 0; j <= 5; j++) {
    const x = (j / 5 - 0.5) * length
    box(a, x, 2.117, 0, 0.092, 0.071, depth + 0.043, metal)
    slab(x, 2.078, 0, 0.066, 0.008, depth * 0.915)
    for (const k of [-1, 1]) {
      if (j !== 5)
        glaze(a, glass, length * 0.2, 1.809, x + length * 0.1, 1.178, (k * depth) / 2, k > 0 ? 0 : pi)
      if (j > 0 && j < 5) box(a, x, 0.728, 0.24 * k, 0.029, 0.89, 0.027, metal)
    }
  }
  for (const k of [-1, 1]) {
    glaze(a, glass, depth, 1.805, (k * length) / 2, 1.177, 0, k * half)
    box(a, 0, 2.08, (k * depth) / 2, length, 0.012, 0.014, metal)
    box(a, 0, 0.299, k * 0.405, length, 0.012, 0.012, 0xb5ac9b)
  }
  for (const w of nile.slice(0, 8)) {
    shadow(a, w.width * 1.17, 0.31, sx - w.s + 0.035, shelf + 0.001, sz - w.t + 0.011)
    if (w.base > shelf)
      box(
        a,
        sx - w.s,
        (w.base + shelf) / 2,
        sz - w.t,
        w.width * 0.328,
        w.base - shelf,
        w.depth * 0.735,
        0xc3a67d,
      )
  }
  // Lower tier, five sections between the uprights. Trace the actual
  // silhouettes above each shelf from the 2019 side photograph.
  const plate = tex('/rooms/nileBoats.jpg', 2816)
  lowerShelf(a, plate, length)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * length * 0.2
    slab(x, 0.601, 0.186, length * 0.2, 0.021, 0.152)
    slab(x - 0.608, 0.442, 0.187, 0.014, 0.31, 0.15)
    for (let j = -2; j <= 2; j++) {
      box(a, x + j * 0.208, 0.317, 0.318, 0.178, 0.007, 0.105, 0xf7f4df).rotation.x = 0.38
      for (let l = 0; l < 3; l++)
        box(a, x + j * 0.208, 0.33 + l * 0.005, 0.304 - l * 0.012, 0.111, 0.002, 0.003, 0xb8ad99)
    }
  }
  batchTop(g, white)
}
function batchTop(g, m) {
  // Batch in world coordinates, never parent the merged mesh to a moved group.
  let root = g
  while (root.parent) root = root.parent
  batch(root, [m])
}
function walls(g, glass, tex) {
  const map = tex('/rooms/nile336.jpg', 1500)
  for (let j = 0; j < 3; j++) {
    const x = [-2.25, 0.09, 2.43][j],
      z = 5.226
    box(g, x, 1.58, z + 0.056, 2.022, 1.443, 0.076, 0xe2daca)
    const paint = new T.ShaderMaterial({
      vertexShader: `varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q;void main(){
     float glow=(.84+.16*cos(3.*(q.x-.5)))*smoothstep(.49,1.,q.y);
     vec3 c=vec3(.604,.551,.471)*(.76+.29*q.y)+glow*vec3(.52,.373,.207);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`,
    })
    add(g, plane(2.018, 1.434), paint, x, 1.58, z + 0.009, pi)
    for (const k of [-1, 1]) {
      box(g, x, 1.58 + 0.73 * k, z - 0.146, 2.063, 0.041, 0.411, metal)
      box(g, x + k * 1.013, 1.58, z + 0.015, 0.038, 1.467, 0.052, metal)
      glaze(g, glass, 0.367, 1.421, x + k * 1.014, 1.58, z - 0.166, k * half)
      box(g, x + k * 0.475, 0.886, z - 0.259, 0.321, 0.012, 0.117, milk).rotation.x = -0.275
    }
    box(g, x, 2.333, z - 0.123, 1.871, 0.091, 0.296, metal)
    box(g, x, 2.279, z - 0.177, 1.868, 0.013, 0.126, milk)
    glaze(g, glass, 2.028, 1.43, x, 1.58, z - 0.35, pi)
  }
  for (const w of nile.slice(8)) {
    shadow(g, w.width * 1.5, w.height * 1.62, w.s - 0.043, w.y - 0.04, 5.217, true)
    for (const k of [-1, 1])
      box(g, w.s + k * w.width * 0.235, w.base - 0.006, 5.167, 0.026, 0.013, 0.103, 0x786954)
  }
  // Figural groups flanking the two large slabs, clipped before the boat rail.
  photo(g, map, [877, 393, 923, 389, 472, 472], 0.592, 1.448, 5.211, 0.407, 0.649, pi, true)
  photo(g, map, [737, 436, 771, 436, 458, 460], 2.716, 1.432, 5.211, 0.449, 0.296, pi, true)
  const rear = group(g, 5.747, 0, 0, -half)
  box(rear, 0, 0.174, 0, 6.03, 0.329, 0.587, 0x191820)
  box(rear, 0, 1.343, -0.214, 6.024, 2.064, 0.106, metal)
  box(rear, 0, 2.345, 0, 6.023, 0.148, 0.56, metal)
  const bays = [
    [169, 373, 369, 380, 534, 526],
    [382, 379, 533, 381, 524, 517],
    [541, 381, 669, 381, 517, 512],
  ]
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 1.99
    photo(rear, map, bays[j], x, 1.305, -0.153, 1.931, 1.929, 0)
    box(rear, x, 2.25, 0.09, 1.855, 0.016, 0.117, 0xffe5b6)
    for (const k of [-1, 1]) {
      box(rear, x + k * 0.989, 1.307, 0, 0.051, 1.937, 0.548, metal)
      glaze(rear, glass, 0.964, 1.925, x + k * 0.483, 1.303, 0.273)
    }
  }
  const a = group(g, 1.48, 0, -1.96, -half)
  box(a, 0, 0.504, 0, 1.145, 1.001, 0.931, 0x191b22)
  box(a, 0, 1.019, 0, 1.123, 0.037, 0.916, milk)
  box(a, 0, 2.081, 0, 1.125, 0.088, 0.913, metal)
  for (const k of [-1, 1]) {
    glaze(a, glass, 1.106, 1.012, 0, 1.541, k * 0.447, k < 0 ? pi : 0)
    glaze(a, glass, 0.894, 1.012, k * 0.553, 1.541, 0, k * half)
    box(a, k * 0.34, 2.033, 0, 0.105, 0.013, 0.757, milk)
  }
  // The object seen here in 2021 has a round top. Keep its visible face
  // without assigning the current E 11220 dimensions to that silhouette.
  const shape = new T.Shape()
  shape.moveTo(-0.172, 0)
  shape.lineTo(0.172, 0)
  shape.lineTo(0.172, 0.2)
  shape.absarc(0, 0.2, 0.172, 0, pi)
  shape.closePath()
  const slab = new T.ExtrudeGeometry(shape, { depth: 0.078, bevelEnabled: false, curveSegments: 28 })
  const uv = slab.attributes.uv,
    pos = slab.attributes.position
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, (174.3 + pos.getX(j) * 151) / 1500, 1 - (496 - pos.getY(j) * 156) / 1000)
  add(a, slab, [mat({ map }), mat({ color: 0x97795a })], 0, 1.039, 0.022)
  shadow(a, 0.52, 0.39, 0, 1.04, 0.05)
}

export function nileRoom(scene, cuts, tex) {
  const [x, z] = nileOrigin
  cuts.push(
    [x + 0.22, z + 1.48, 3.24, 0.48],
    [x + 5.74, z, 0.334, 3.023],
    [x + 1.48, z - 1.96, 0.48, 0.575],
    [x + 0.09, z + 5.162, 3.39, 0.319],
  )
  if (!tex) return
  const g = group(scene, x, 0, z)
  const m = egyptFinish(tex, nileOrigin, 0, 'NILE'),
    floor = egyptFinish(tex, nileOrigin, 0, 'NILEFLOOR')
  const block = (s, t, b, w, h, d) => add(g, new T.BoxGeometry(w, h, d), m, s, t, b)
  add(g, new T.BoxGeometry(12.158, 0.088, 11.048), floor, 0, -0.037, 0)
  for (const k of [-1, 1]) {
    block(k * 6.117, 2.13, 0, 0.187, 4.26, 6.525)
    block(k * 6.117, 6.869, 0, 0.19, 6.028, 10.975)
    block(k * 6.349, 1.961, 0, 0.397, 3.922, 6.524)
    block(k * 6.356, 6.846, 0, 0.408, 6.027, 11.02)
    box(g, k * 5.993, 0.068, 0, 0.082, 0.131, 6.512, 0xab9887)
  }
  // South-west return and cross-passage to room 333.
  block(1.424, 4.012, 5.544, 10.225, 8.034, 0.184)
  block(-4.927, 5.947, 5.544, 2.558, 4.106, 0.184)
  box(g, 1.412, 0.071, 5.425, 10.19, 0.133, 0.084, 0xbba792)
  block(0, 4.022, -5.568, 13.047, 8.044, 0.2)
  box(g, 0, 0.069, -5.432, 12.037, 0.136, 0.086, 0xae987d)
  const roof = new T.CylinderGeometry(5.492, 5.492, 12.241, 64, 1, true, 0, pi)
  roof.rotateZ(half)
  add(g, roof, m, 0, 4.13, 0)
  for (const k of [-1, 1]) {
    const a = k * 2.58
    box(g, a, 3.245, -5.434, 2.061, 3.882, 0.038, 0xfaf7eb)
    for (let j = -2; j <= 2; j++) box(g, a + j * 0.402, 3.245, -5.385, 0.023, 3.901, 0.037, 0xadaaa6)
    for (let j = -2; j <= 2; j++) box(g, a, 3.245 + j * 0.973, -5.378, 2.084, 0.032, 0.046, 0xaaa6a2)
    box(g, a, 1.294, -5.32, 2.334, 0.091, 0.29, 0xd6c7b2)
    for (const side of [-1, 1]) box(g, a + side * 1.085, 3.256, -5.361, 0.11, 4.011, 0.186, 0xe6dac8)
    for (const v of [-1, 0, 1]) {
      box(g, 1.426 + v * 0.171, 4.206, k * 5.424, 0.12, 0.285, 0.06, metal)
      if (v) box(g, 1.426 + v * 0.171, 4.241, k * 5.388, 0.096, 0.174, 0.017, 0xfff7d9)
    }
  }
  const glass = glazing()
  cases(g, glass, tex)
  walls(g, glass, tex)
  batch(scene, [m, glass])
}
// Only the backing and the shelf beneath the boats are pickable as a
// group. Glass panes never intercept the ray to an individual work.
export function nileTargets(scene) {
  const targets = []
  for (const [i, x, y, z, w, h, d] of [
    [2, 0.22, 0.64, 1.48, 6.414, 1.088, 0.887],
    [3, -2.25, 1.584, 5.234, 2.04, 1.47, 0.012],
    [4, 0.09, 1.584, 5.234, 2.04, 1.47, 0.012],
    [5, 2.43, 1.584, 5.234, 2.04, 1.47, 0.012],
    [6, 1.48, 1.067, -1.96, 0.93, 2.073, 1.12],
    [7, 5.716, 1.188, 0, 0.531, 2.405, 6.02],
  ]) {
    const a = add(
      scene,
      new T.BoxGeometry(w, h, d),
      mat({ visible: false, transparent: true }),
      x + nileOrigin[0],
      y,
      z + nileOrigin[1],
    )
    a.userData.cabinet = nileCases[i - 1]
    a.userData.overview = true
    targets.push(a)
  }
  return targets
}
