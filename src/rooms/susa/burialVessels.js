import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// SB inventory numbers, 231 / 3. Profiles traced on the centred 200-unit
// plates, in order from foot to rim. Each row starts with the axis, estimated
// depth foreshortening and wall gauge, followed by pairs of radius and scanline.
// susaGeometry scales the complete object to the measurements in the catalogue.
// prettier-ignore
const traces = {
  13827:[98,.115,2.4, 21,181,22,180,22,177,21,176,28,172,36,165,44,155,51,142,55,130,56,118,55,107,53,103,55,102,55,100,51,98,47,92,41,87,33,82,25,79,16,77,15,76,15,70,18,69,18,67.5,17,67],
  5885:[101,.09,2.5, 15,184,16,183,16,181,23,179,31,174,39,167,46,158,52,148,55,137,56,122,55,109,52,101,50,98,51,97,51,95,46,94,39,85,35,80,34,78,32,77,31,75,28,74,24,72,23,70,24,67,24,65.5],
  13832:[100,.11,2.6, 15,178,17,176,17,172,24,168,30,162,37,151,43,136,46,122,48,107,48,98,47,95,30,78,24,71,22,67,23,61,24,58,28,54,27,52],
  369:[99,.12,2.7, 18,178,22,176,23,171,29,164,36,149,41,130,45,109,45,96,44,93,32,82,26,73,24,66,25,61,30,55,31,53,29,52],
  3051:[100,.135,2.6, 17,183,18,182,16,176,21,170,27,159,31,142,34,124,36,103,36,87,38,86,38,84,35,83,30,78,24,75,20,73,19,70,19,54,20,52,23,50,23,48.5],
  3095:[101,.06,2.6, 15,185,16,178,17,163,19,149,22,137,26,127,33,112,36,100,38,85,38,82,29,73,22,67,21,62,26,56,26,54.5],
  2860:[98,.215,3.5, 29,149,30,148,30,143,34,141,40,136,46,128,50,119,51,112,52,96,52,90,51,88,45,86,41,83,40,80,41,77,43,76,51,74,52,72],
  3052:[98,.135,2.5, 29,180,30,178,30,176,28,177,23,173,20,168,20,167,20,159,20,157,19,144,19,129,19.5,118,19,105,20,102,20,100,19,98,20,95,21,94,21,91,33,83,41,76,43,74,43,72,44,70,44,69],
  2839:[99,.095,2.3, 16,176,18,175,18,173,26,168,34,161,42,150,48,136,51,118,51,100,50,92,47,90,42,82,34,74,31,72,30,69,23,64,21,62,21,56,24,54,23,52],
  2840:[99,.11,2.4, 16,178,18,177,17,174,25,170,33,164,41,156,47,145,51,132,52,119,50,107,49,104,50,102,50,101,43,93,34,83,29,78,26,77,25,75,21,74,20,71,22,66,23,64],
  11838:[101,.18,4.1, 34,155,39,154,42,151,48,138,56,117,61,101,61,99,59,98],
  4098:[110,.12,4.4, 24,138,29,137,34,133,41,123,45,112,46,100,46,92,45,88,43,86],
  11849:[99,.285,3.4, 15,139,20,137,29,125,43,106,52,94,51,92.5],
  2865:[106,.16,2.3, 10,165,13,164,17,160,23,156,28,150,33,140,36,129,37,120,36,114,32,109,24,103,18,99,15,96,14,91,14,75,16,70,22,66,23,64,22,63],
  13830:[99,.27,2.4, 9,165,16,163,24,158,33,149,41,136,47,124,47,122,24,111,21,109,20,101,23,93,29,85,29,82],
  376:[107,.145,2.7, 17,162,20,160,21,156,27,154,29,151,29,148,35,145,36,143,36,141,39,134,43,121,44,114,44,110,41,107,34,104,24,100,17,99,12,96,10,91,10,85,11,80,15,76,21,72,21,71],
  13828:[99,.17,2.5, 15,165,21,162,30,155,37,147,43,137,46,125,46,118,43,108,36,100,27,94,20,90,17,87,16,82,18,76,20,74,19,72],
  2842:[98,.11,2.5, 14,165,23,163,31,158,40,149,48,135,52,120,53,108,51,98,45,88,35,80,23,75,16,71,15,67,17,63,15,61,17,57,22,54,21,52],
  11213:[97,.145,1.5, 24,159,26,158,25,153,27,150,40,137,54,120,55,116,54,113,49,103,45,93,45,89,50,87,50,84],
  12687:[99,.07,1.5, 6,152,14,150,24,145,34,138,42,129,47,119,49,108,50,96,49,89],
  12649:[99,.165,2.2, 11,158,15,157,17,155,28,153,35,150,39,146,46,114,47,107,45,104,37,99,34,97,32,84,37,82,37,79],
  3064:[99,.20,3.3, 15,171,16,169,14,165,14,158,19,152,25,142,31,129,34,111,34,108,31,105,23,101,19,97,18,91,18,80],
}

const tau = 2 * Math.PI
const front = (z, r) => T.MathUtils.smoothstep(z / Math.max(0.01, r), 0.04, 0.42)

// Close the seam and share a single vertex at each pole to avoid degenerate
// triangles. Keep the plate coordinates attached to their original ring even
// where the surviving rim is bent or chipped.
function turn(include, path, place, sides = 64) {
  const points = [],
    samples = [],
    indices = []
  // Each face uses a single plate. Split the UV seam where the north and
  // south views meet, so the shader never interpolates across two photos.
  function index(v, back) {
    const key = back ? 'south' : 'north'
    if (v[key] === undefined) {
      v[key] = samples.length
      samples.push(back ? v.back : v.uv)
      points.push(...v.position)
    }
    return v[key]
  }
  // The pierced pedestal returns down the inside and back up the outside.
  // Join the matching edges of each aperture with an inward-facing channel.
  const channels = []
  function quad(a, b, c, d) {
    const [p, q, r, s] = [a, b, c, d].map((v) => index({ position: v.position, uv: [98, 165, 2.46] }, false))
    indices.push(p, q, r, p, r, s)
  }
  let previous
  path.forEach(([radius, row], j) => {
    const ring = []
    for (let i = 0; i < (radius ? sides : 1); i++) {
      const angle = (tau * i) / sides
      const [position, uv, back, port] = place(radius, row, angle, j)
      ring.push({ position, uv, back, port })
    }
    if (previous) {
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides
        const a = previous[i % previous.length],
          b = previous[k % previous.length]
        const c = ring[i % ring.length],
          d = ring[k % ring.length]
        if (a.port && b.port && c.port && d.port) {
          if (!channels[i]) channels[i] = [a, b, c, d]
          else {
            const [tl, tr, bl, br] = channels[i]
            quad(a, b, br, bl)
            quad(c, tl, tr, d)
            if (a.port === -2) quad(a, bl, tl, c)
            if (b.port === 2) quad(b, d, tr, br)
          }
          continue
        }
        const back = a.back && b.back && c.back && d.back
        if (a !== b) indices.push(index(a, back), index(b, back), index(c, back))
        if (c !== d) indices.push(index(b, back), index(d, back), index(c, back))
      }
    }
    previous = ring
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(2 * samples.length), 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  include(g, (x, y, z, i) => samples[i])
}

// The two monumental jars are seen from both aisles. Measure the rear panels
// on Darafsh 1168 (1260 x 1902), cropping above the bowls and triple pot.
// Negative coverage addresses susaSlip's second plate in 2200 x 1817 units.
function south(n, x, v, z) {
  let u, row
  if (n === 13827) {
    u = 996 - 1.96 * x + 0.05 * (v - 67) - 0.08 * z
    row = 1176 + 2.08 * (v - 67) - 0.39 * z
    row = Math.min(row, 1380 + 0.55 * Math.max(0, u - 974), 1414)
  } else {
    u = 291 - 2.04 * x + 0.036 * (v - 65)
    row = 1138 + 2.3 * (v - 65) - 0.37 * z + 0.13 * x
    row = Math.min(row, 1397 + 0.13 * (u - 260))
  }
  return [(u * 2200) / 1260, (row * 1817) / 1902, -1]
}

function body(n, include) {
  const both = n === 13827 || n === 5885
  const [cx, pitch, gauge, ...raw] = traces[n]
  const side = []
  for (let i = 0; i < raw.length; i += 2) side.push([raw[i], raw[i + 1]])
  const base = raw[1],
    lip = raw.at(-1)
  const floor = n === 3052 ? 92 : base - 2 * gauge
  const foot =
    n === 3052
      ? [
          [0, 100],
          [16, 100],
          [16, 125],
          [16.5, 151],
          [17, 159],
          [17, 167],
          [17, 169],
          [22, 175],
          [27, 180],
        ]
      : n === 11213
        ? [
            [0, 148],
            [21, 148],
            [23, 151],
            [23, 159],
          ]
        : n === 12649
          ? [
              [0, 156],
              [8, 158],
            ]
          : [[0, base]]
  const outer = [...foot, ...side]
  const rim = outer.length
  const inner = side
    .filter(([, v]) => v < floor)
    .reverse()
    .map(([r, v]) => [r - gauge, v])
  const path = [...outer, [inner[0][0] + 0.05, lip - 0.1], ...inner, [0, floor]]
  turn(
    include,
    path,
    (r, v, t, j) => {
      const a = Math.sin(t),
        b = Math.cos(t)
      const x = a * r,
        z = b * r
      const edge = 1 - T.MathUtils.smoothstep(v - lip, 0, 20)
      let wear = edge * (0.25 * Math.sin(3 * t) + 0.19 * Math.cos(5 * t))
      if (n === 4098 || n === 3064 || n === 12687)
        wear += edge * (0.68 * Math.sin(5 * t) + 0.6 * Math.sin(9 * t) + 0.48 * Math.cos(17 * t))
      if (n === 12649) wear -= 3 * a * edge
      const swell = 1 + 0.004 * Math.sin(3 * t + v * 0.04) + 0.004 * Math.cos(5 * t)
      const xyz = [x * swell, -v - wear, z * swell]
      let port
      if (n === 3052 && (v === 159 || v === 167)) {
        const delta = (Math.round((t * 64) / tau) % 16) - 8
        if (Math.abs(delta) <= 2) {
          port = delta || 'middle'
          xyz[1] = -163 + Math.sign(163 - v) * 3.25 * Math.sqrt(1 - 0.234 * delta * delta)
        }
      }
      // The opening of a broad stone bowl shows its own photographed inner surface.
      if (j > rim) {
        if (n === 11838 || n === 11849) return [xyz, [cx + x * 0.91, lip + pitch * z * 0.8, 0.44]]
        const light = 1 - T.MathUtils.smoothstep(v - lip, 0, Math.min(36, floor - lip))
        return [xyz, [cx + x * 0.9, lip + pitch * z * 0.7, 2.28 + 0.65 * light]]
      }
      const tilt = n === 12649 ? -3 * a * edge : 0
      const u = cx + x * 0.942
      const row = v + Math.max(0, z) * pitch + tilt + 1.1 * edge
      const facing = front(z, r)
      const reverse = both && z < -r * 0.065 && j >= foot.length && j < rim ? south(n, x, v, z) : null
      return [xyz, [u, row, j < foot.length ? (n === 3052 ? 2.23 : 0) : facing * 0.98], reverse, port]
    },
    both ? 88 : 64,
  )
}

function oval(include, x, y, z, w, h, d, sample, angle = 0) {
  include(new T.SphereGeometry(1, 16, 10).scale(w, h, d).rotateZ(angle).translate(x, y, z), sample)
}

function strand(include, path, r, sample) {
  const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
  include(new T.TubeGeometry(curve, 18, r, 9, false), sample)
}

// Both handles bridge shoulder and lip. The small one is photographed in
// profile by the collections service but faces out towards the case glass.
function figure(n, include) {
  const small = n === 3064
  const offset = small ? -1 : 3
  const level = small ? 80 : 53
  const ink = (x, y, z) =>
    small ? [99 + Math.min(z * 0.88, 31), -y + 1, 0.73] : [100 + x * 0.93, -y + 2.7, 0.9]
  const joint = (x, v, z, w, h, d) => oval(include, offset + x, -level - v, z, w, h, d, ink)
  const arc = (pts, r) =>
    strand(
      include,
      pts.map(([x, v, z]) => [offset + x, -level - v, z]),
      r,
      ink,
    )
  arc(
    [
      [0, 1, 16],
      [0, 1, 22],
      [0, 5, 25],
      [0, 16, 25],
      [0, 23, 27],
      [0, 27, 29],
    ],
    3.9,
  )
  joint(0, 4, 24, 5.5, 5.8, 4)
  joint(0, 4, 28, 1.3, 2, 1.5)
  joint(0, 12, 25.5, 5, 6.2, 3.2)
  for (const s of [-1, 1]) {
    arc(
      [
        [s * 3, 10, 26],
        [s * 7, 7, 26],
        [s * 7, 1, 25],
        [s * 4, 0, 23],
      ],
      1.55,
    )
    joint(s * 2.5, 11, 28, 1.9, 1.8, 1.9)
    arc(
      [
        [s * 2, 15, 26],
        [s * 2, 20, 28],
        [s * 3, 27, 29],
      ],
      1.8,
    )
  }
}

function spout(n, include) {
  const right = n === 376
  const [x0, v0, x1, v1] = right ? [31, 118, 68, 67] : [30, 123, 50, 77]
  const len = Math.hypot(x1 - x0, v0 - v1)
  const ax = (x1 - x0) / len,
    ay = (v0 - v1) / len
  const neck = right ? 8.8 : 5.8
  const path = [
    [neck, 0],
    [neck * 0.92, 0.23],
    [4.7, 0.55],
    [3.7, 0.93],
    [3.9, 0.98],
    [3.5, 1],
    [2, 1],
    [2.2, 0.96],
    [3, 0.55],
    [neck - 2, 0],
  ]
  turn(
    include,
    path,
    (r, t, a, j) => {
      const w = r * Math.cos(a),
        z = -r * Math.sin(a)
      const x = x0 + (x1 - x0) * t + w * ay
      const v = v0 + (v1 - v0) * t + w * ax
      // Only the pouring tube changes side between the two views. Do not
      // reverse the painted panels on the body of the pitcher.
      const u = (right ? 77 - 36 * t : 76 - 20 * t) - w * ay * 0.72
      const row = v - w * ax * 0.28
      return [
        [right ? x : -x, -v, right ? z : -z],
        [u, row, j < 6 ? 0.92 * front(right ? z : -z, r) : 2.45],
      ]
    },
    28,
  )
  if (right) {
    for (const [r, v, count] of [
      [24, 100, 3],
      [31, 103, 4],
      [38, 105.5, 5],
    ]) {
      for (let i = 0; i < count; i++) {
        const angle = 0.245 * (i - (count - 1) / 2)
        const x = r * Math.sin(angle),
          z = r * Math.cos(angle)
        oval(include, x, -v, z, 1.35, 1.7, 1.35, () => [108, 111, 0.85])
      }
    }
  }
}

function ram(include) {
  const ivory = (x, y, z) => [110 + x * 0.97, -y + Math.max(0, z) * 0.14, 0.88 * front(z, 12)]
  oval(include, -45, -99, 0, 15, 14, 19, ivory)
  oval(include, -57, -99, 0, 12, 15, 16, ivory, -0.32)
  oval(include, -60, -107, 0, 9, 9, 11, ivory, -0.3)
  for (const sign of [-1, 1]) {
    const curl = []
    for (let i = 0; i <= 21; i++) {
      const a = i * 0.318
      const r = 11 - i * 0.35
      curl.push([-59 + r * Math.cos(a), -99 + r * Math.sin(a), sign * (11 + (5 * i) / 21)])
    }
    strand(include, curl, 2.7, ivory)
    oval(include, -55, -99, sign * 16, 3.1, 3.6, 3.1, ivory)
  }
}

// Each mouth was measured separately on the overhead plate. The shoulders
// meet at a clay bridge, with three distinct cavities retained underneath.
function triple(include) {
  const path = [
    [0, 43],
    [12, 43],
    [17, 41],
    [23, 36],
    [28, 29],
    [31, 20],
    [31, 18],
    [27, 15],
    [24, 13],
    [21, 11],
    [20, 9],
    [20, 1],
    [19, 0],
    [17.4, 0],
    [17.4, 10],
    [19, 12],
    [27, 19],
    [26, 27],
    [20, 35],
    [14, 39],
    [0, 39],
  ]
  for (const [dx, dz, cx, cy] of [
    [-31, 18, 59, 102],
    [31, 18, 131, 102],
    [0, -35, 100, 60],
  ]) {
    turn(
      include,
      path,
      (r, v, t, j) => {
        const x = r * Math.sin(t),
          z = r * Math.cos(t)
        const u = cx + 0.93 * x
        const row = cy + 0.67 * Math.min(v, 20) + 0.67 * z
        const weight =
          j >= 13
            ? 2.84 - 0.018 * v
            : T.MathUtils.smoothstep(z + 14 - v * 0.55, -3, 8) * (1 - T.MathUtils.smoothstep(v, 18, 23))
        return [
          [dx + x, -v, dz + z],
          [u, row, weight],
        ]
      },
      48,
    )
  }
  oval(include, 0, -22, 0, 11, 7, 11, () => [96, 101, 0.94])
}

// Extruded panels retain the actual openings, even when seen from above.
function panel(width, height, depth, holes) {
  const q = new T.Shape()
  const w = width / 2,
    h = height / 2
  q.moveTo(-w, -h)
  q.lineTo(w, -h)
  q.lineTo(w, h)
  q.lineTo(-w, h)
  q.closePath()
  for (const [x, y, r] of holes) {
    const hole = new T.Path()
    hole.absarc(x, y, r, 0, tau, true)
    q.holes.push(hole)
  }
  const raw = new T.ExtrudeGeometry(q, {
    depth,
    bevelSegments: 2,
    bevelSize: 0.65,
    bevelThickness: 0.65,
    curveSegments: 10,
  })
  return mergeVertices(raw.translate(0, 0, -depth / 2))
}

// Raised central stalk, paired birds and flaring lower edge of the moulded
// front. Preserve the incisions in the photo rather than engraving them twice.
function relief() {
  const plate = new T.BoxGeometry(79, 79, 6, 40, 40, 1)
  const p = plate.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const band = T.MathUtils.smoothstep(-y, 16, 34)
    const pad = (a, b, w, h) => Math.exp(-(((Math.abs(x) - a) / w) ** 2 + ((y - b) / h) ** 2))
    const central = pad(0, 1, 6, 26) + pad(6, 5, 6, 16)
    const birds = pad(22, 5, 8, 8) + pad(25, -5, 9, 14) + pad(30, -14, 7, 10)
    p.setXYZ(i, x * (1 + 0.075 * band), y, z > 0 ? z + 1.9 * central + 2.1 * birds + band : z)
  }
  plate.computeVertexNormals()
  return plate
}

function filter(include) {
  const paint = (x, y, z) => [100 + 0.915 * x, -y + 0.15 * z, 0.96]
  for (const s of [-1, 1]) {
    const plate = s === 1 ? relief() : panel(79, 79, 5, [])
    include(plate.translate(0, -113, s * 30), s === 1 ? paint : undefined)
    const holes = s === 1 ? [[0, -23, 4.8]] : []
    include(
      panel(55, 79, 6, holes)
        .rotateY((s * Math.PI) / 2)
        .translate(s * 37, -113, 0),
    )
    for (const x of [-37, 37]) {
      oval(include, x, -72, s * 29, 3, 5, 6, s === 1 ? paint : undefined)
    }
  }
  oval(include, -1, -72, 30, 7, 4, 4, paint)
  for (const [w, h, d, v] of [
    [82, 5, 67, 78],
    [86, 6, 70, 147],
    [92, 11, 73, 155],
  ]) {
    const border = panel(w, h, 4, [])
    for (const s of [-1, 1]) {
      include(border.clone().translate(0, -v, (s * d) / 2), s === 1 ? paint : undefined)
      include(
        panel(d, h, 4, [])
          .rotateY(Math.PI / 2)
          .translate(s * (w / 2 - 2), -v, 0),
      )
    }
  }
  // Perforated tray, then two open drains in the upright feet.
  const holes = []
  for (let x = -24; x <= 24; x += 12) for (let z = -18; z <= 18; z += 12) holes.push([x, z, 1.8])
  include(
    panel(72, 57, 3, holes)
      .rotateX(-Math.PI / 2)
      .translate(0, -143, 0),
    () => [110, 97, 2.82],
  )
  for (const s of [-1, 1]) {
    const foot = panel(28, 68, 9, [[0, 0, 7]])
    include(foot.rotateX(-Math.PI / 2).translate(s * 29, -159, 0), (x, y, z) => [
      100 + 0.91 * x,
      -y + z * 0.14,
      0.8 * front(z, 30),
    ])
  }
}

export function burialVessel(f, include) {
  const n = f.no
  if (n === 13831) return filter(include)
  if (n === 2857) return triple(include)
  body(n, include)
  if (n === 3051 || n === 3064) figure(n, include)
  if (n === 2865 || n === 376) spout(n, include)
  if (n === 4098) ram(include)
  if (n === 2860) {
    for (let i = 0; i < 10; i++) {
      const a = ((i + 0.4) * tau) / 10
      const stem = new T.CylinderGeometry(2.1, 3.2, 16, 12)
      stem.scale(1, 1, 1.32).translate(0, -81, 49).rotateY(a)
      include(stem, () => [109, 102, 0.92])
    }
  }
}
