import * as T from 'three'
import { add, box, group, mat } from '../../core/scene.js'
import { khorsabad } from './khorsabad.js'
import { unit as u } from '../../core/palace.js'

const gate = [402, 414],
  bulls = [...gate, 416, 459, 460]
const faces = [447, 455, 411, 446, 456, 412, 415, 451, 457]
// Four corners measured on the uncropped museum images. For a file with
// two adjacent slabs, map each half to its own relief and inventory number.
const quad = {
  403: [0.2, 0.045, 0.72, 0.045, 0.72, 0.966, 0.2, 0.966],
  405: [0.093, 0.084, 0.96, 0.079, 0.96, 0.949, 0.09, 0.949],
  406: [0.034, 0.044, 0.51, 0.044, 0.51, 0.967, 0.034, 0.967],
  433: [0.51, 0.044, 0.966, 0.044, 0.966, 0.967, 0.51, 0.967],
  407: [0.012, 0.015, 0.976, 0.015, 0.991, 0.982, 0.012, 0.984],
  417: [0.215, 0.047, 0.747, 0.046, 0.756, 0.961, 0.214, 0.961],
  421: [0.06, 0.049, 0.927, 0.044, 0.943, 0.954, 0.077, 0.955],
  429: [0.289, 0.026, 0.693, 0.03, 0.713, 0.969, 0.294, 0.978],
  430: [0.047, 0.057, 0.945, 0.064, 0.947, 0.952, 0.039, 0.962],
  431: [0.063, 0.024, 0.941, 0.034, 0.92, 0.964, 0.06, 0.96],
  437: [0.034, 0.02, 0.922, 0.018, 0.991, 0.98, 0.037, 0.98],
  438: [0.03, 0.026, 0.932, 0.023, 0.983, 0.961, 0.037, 0.963],
  444: [0.02, 0.354, 0.982, 0.354, 0.982, 0.978, 0.02, 0.978],
  443: [0.014, 0.01, 0.979, 0.01, 0.979, 0.99, 0.014, 0.99],
  442: [0.018, 0.009, 0.974, 0.009, 0.974, 0.985, 0.018, 0.985],
  408: [0.026, 0.008, 0.977, 0.008, 0.977, 0.987, 0.026, 0.987],
  402: [0.255, 0.038, 0.91, 0.203, 0.925, 0.852, 0.171, 0.98],
  414: [0.105, 0.2, 0.792, 0.035, 0.925, 0.976, 0.09, 0.843],
  416: [0.159, 0.085, 0.864, 0.023, 0.927, 0.959, 0.167, 0.961],
  459: [0.04, 0.226, 0.897, 0.166, 0.935, 0.783, 0.04, 0.78],
  460: [0.121, 0.03, 0.902, 0.06, 0.908, 0.937, 0.129, 0.94],
}
const crops = {
  447: [0.121, 0.19, 0.841, 0.805],
  455: [0.183, 0.166, 0.851, 0.797],
  411: [0.135, 0.127, 0.867, 0.878],
  446: [0.129, 0.194, 0.902, 0.823],
  456: [0.115, 0.15, 0.907, 0.913],
  412: [0.136, 0.118, 0.853, 0.894],
  415: [0.148, 0.097, 0.87, 0.911],
  451: [0.119, 0.13, 0.877, 0.902],
  457: [0.133, 0.109, 0.907, 0.887],
}
const outlines = {
  447: [
    [0, 0.62],
    [0.04, 0.34],
    [0.2, 0.1],
    [0.54, 0],
    [0.84, 0.1],
    [0.995, 0.37],
    [0.98, 1],
    [0.42, 0.91],
    [0.07, 0.81],
  ],
  455: [
    [0, 0.86],
    [0.16, 0.43],
    [0.18, 0.19],
    [0.39, 0.017],
    [0.66, 0],
    [0.88, 0.18],
    [0.98, 0.49],
    [1, 1],
  ],
  411: [
    [0, 0.78],
    [0.07, 0.53],
    [0.2, 0.16],
    [0.47, 0],
    [0.83, 0.13],
    [1, 0.32],
    [0.92, 0.57],
    [0.96, 1],
    [0.66, 0.95],
    [0.61, 0.85],
  ],
  446: [
    [0.023, 1],
    [0, 0.71],
    [0.22, 0.54],
    [0.18, 0.29],
    [0.33, 0.075],
    [0.67, 0],
    [0.86, 0.1],
    [1, 0.34],
    [0.965, 0.62],
    [0.765, 0.9],
  ],
  456: [
    [0.07, 0.89],
    [0, 0.41],
    [0.115, 0.06],
    [0.5, 0],
    [0.83, 0.2],
    [1, 1],
  ],
  412: [
    [0.17, 0.95],
    [0, 0.57],
    [0.1, 0.25],
    [0.35, 0],
    [0.78, 0.073],
    [1, 0.68],
    [0.88, 0.867],
    [0.41, 1],
  ],
  415: [
    [0.04, 1],
    [0.1, 0.54],
    [0.02, 0.35],
    [0.11, 0.204],
    [0.33, 0.027],
    [0.65, 0],
    [0.88, 0.22],
    [1, 0.81],
    [0.94, 1],
  ],
  451: [
    [0, 0.96],
    [0.034, 0.73],
    [0.17, 0.61],
    [0.23, 0.22],
    [0.39, 0.04],
    [0.66, 0.014],
    [0.94, 0.28],
    [1, 0.93],
  ],
  457: [
    [0.07, 0.86],
    [0, 0.44],
    [0.094, 0.034],
    [0.66, 0],
    [0.982, 0.26],
    [0.949, 0.47],
    [0.696, 0.636],
    [0.501, 0.982],
  ],
}
function imageUV(map, x, y) {
  const [a, b, c, d, e, f, g, h] = map
  return [
    (a * (1 - x) + c * x) * (1 - y) + (g * (1 - x) + e * x) * y,
    1 - ((b * (1 - x) + d * x) * (1 - y) + (h * (1 - x) + f * x) * y),
  ]
}
function relief(g, w, tex) {
  const [a, b, c, d] = crops[w.id] || [0, 0, 1, 1],
    outline = outlines[w.id] || [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]
  const map = quad[w.id] || [a, b, c, b, c, d, a, d]
  const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2((x - 0.5) * w.width, (0.5 - y) * w.height)))
  const body = new T.ExtrudeGeometry(shape, {
    depth: 0.066,
    bevelSize: 0.004,
    bevelThickness: 0.003,
    bevelSegments: 2,
  })
  const front = new T.ShapeGeometry(shape)
  const { position, uv } = front.attributes
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, ...imageUV(map, position.getX(i) / w.width + 0.5, 0.5 - position.getY(i) / w.height))
  return [
    add(g, front, mat({ map: tex('/art/' + w.id + 's.jpg') }), 0, 0, 0.041),
    add(g, body, mat({ color: 0xa79681 }), 0, 0, -0.029),
  ]
}
// A carved wall panel with independently modelled head, chest, haunch
// and legs. At the two gate jambs the front and flank are photographed
// from different viewpoints. The top of the tiara rises above the stone.
function lamassu(g, w, tex) {
  const { id, width: W, height: H } = w
  const left = id === 402 || id === 460,
    turn = id === 459,
    sign = left ? -1 : 1
  const files = { 402: 3, 414: 3, 416: 1, 460: 1 }
  const side = tex(id === 459 ? '/art/459.jpg' : '/views/' + w.ark + '-' + files[id] + '.jpg')
  const front = tex(id === 414 ? '/views/' + w.ark + '-10.jpg' : '/art/402.jpg')
  const all = [],
    D = gate.includes(id) ? 0.96 : 1
  function surface(nx, ny, map, point) {
    const vertices = [],
      indices = [],
      uv = []
    for (let i = 0; i <= ny; i++)
      for (let j = 0; j <= nx; j++) {
        const [x, y, z, a, b] = point(j / nx, i / ny)
        vertices.push(x, y, z)
        uv.push(a, b)
        if (j && i) {
          const p = i * (nx + 1) + j
          indices.push(p, p - 1, p - nx - 2, p, p - nx - 2, p - nx - 1)
        }
      }
    const mesh = new T.BufferGeometry()
    mesh.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    mesh.setIndex(indices)
    all.push(add(g, mesh, mat({ map, side: T.DoubleSide }), 0, 0, 0))
  }
  const bump = (x, s) => Math.exp(-(x * x) / (s * s))
  function point(t, y) {
    const belly = bump(t - 0.48, 0.41) * bump(y - 0.565, 0.17)
    const chest = bump(t - 0.866, 0.118) * bump(y - 0.52, 0.27)
    const wing = bump(t - 0.4, 0.43) * bump(y - 0.26, 0.164)
    const head = bump(t - 0.901, 0.094) * bump(y - 0.205, 0.19)
    const haunch = bump(t - 0.253, 0.135) * bump(y - 0.52, 0.164)
    const legs = [0.12 + 0.27 * (1 - y), 0.36 - 0.25 * (1 - y), 0.65 + 0.43 * (1 - y), 0.887 - 0.16 * (1 - y)]
    const stride = Math.max(...legs.map((a) => bump(t - a, 0.044))) * Math.min(1, Math.max(0, (y - 0.59) * 6))
    const z =
      -0.24 +
      Math.min(
        0.83,
        0.19 * belly +
          0.165 * wing +
          0.33 * chest +
          0.21 * haunch +
          0.32 * stride +
          (turn ? 0.83 : 0.42) * head,
      )
    if (!turn && t > 0.69) {
      // Cut at the outer edge of the curls. All features facing the
      // threshold, including both forelegs, belong on the end surface.
      const f = Math.min(1, (t - 0.69) / 0.239)
      const width = 0.295 + 0.11 * bump(y - 0.54, 0.175) - 0.047 * bump(y - 0.79, 0.087)
      const v = z * (1 - f) + width * f
      const x = left ? 1 - t : t
      const [a, b] = imageUV(quad[id], x, y)
      const shift = id === 402 ? 0.117 : id === 414 ? -0.125 : id === 460 ? 0.056 : -0.041
      return [(x - 0.5) * W, (0.5 - y) * H, v * D, a + (shift * (t - 0.69)) / 0.239, b]
    }
    const x = left ? 1 - t : t
    return [(x - 0.5) * W, (0.5 - y) * H, z * D, ...imageUV(quad[id], x, y)]
  }
  // On the gate the side view is foreshortened near the nose.
  const nose = turn ? 1 : 0.929
  surface(65, 54, side, (x, y) => point(nose * x, y))
  // Horizontal limits of the silhouette in the two front photographs.
  const lines =
    id === 414
      ? [
          [0, 173, 214],
          [0.12, 171, 217],
          [0.22, 166, 218],
          [0.32, 170, 218],
          [0.45, 162, 215],
          [0.55, 161, 211],
          [0.68, 159, 208],
          [0.76, 159, 200],
          [0.91, 157, 198],
          [0.97, 151, 197],
          [1, 148, 198],
        ]
      : [
          [0, 117, 174],
          [0.11, 109, 174],
          [0.195, 101, 178],
          [0.31, 100, 172],
          [0.41, 96, 174],
          [0.54, 92, 186],
          [0.65, 94, 183],
          [0.73, 99, 176],
          [0.91, 103, 178],
          [1, 98, 193],
        ]
  function frontImage(t, y) {
    const i = lines.findIndex((r, k) => k > 0 && r[0] >= y)
    const [ay, l, r] = lines[i - 1],
      [by, m, n] = lines[i]
    const f = (y - ay) / (by - ay),
      a = t * (r - l) + l,
      b = t * (n - m) + m
    return id === 414
      ? [(a + (b - a) * f) / 257, 1 - (57 + y * 268 + 9 * t) / 400]
      : [(a + (b - a) * f) / 300, 1 - (18 + y * 363 - 7 * t * y) / 400]
  }
  if (!turn) {
    surface(36, 64, front, (t, y) => {
      const [x, v, z] = point(nose, y)
      const a = left ? 1 - t : t
      const lip =
        0.083 * bump(y - 0.338, 0.11) + 0.094 * bump(y - 0.945, 0.037) + 0.023 * bump(y - 0.22, 0.06)
      const curve = Math.sin(t * Math.PI)
      const forward = (W * (1 - nose) + lip) * curve ** 0.37
      const depth = z * (1 - t) - 0.487 * t
      return [x + sign * forward, v, depth, ...frontImage(a, y)]
    })
  }
  // Close the back and edges of the stone rather than leaving a plane.
  for (const end of [0, 1]) {
    surface(65, 1, side, (x, y) => {
      const p = point(x * nose, end)
      p[2] += (-0.51 - p[2]) * y
      return p
    })
  }
  surface(1, 54, side, (t, y) => {
    const p = point(0, y)
    p[2] += (-0.51 - p[2]) * t
    return p
  })
  if (!turn) {
    surface(1, 54, side, (t, y) => {
      const p = point(nose, y)
      p[2] = -0.487 - 0.018 * t
      p[0] = sign * (W * (nose - 0.5) + W * (1 - nose) * t)
      return p
    })
  }
  const block = box(g, 0, 0, -0.496, W * 0.991, H - 0.005, 0.044, 0xbbae99)
  block.material = mat({ color: 0xbbae99 })
  all.push(block)
  return all
}
function altar(g, tex) {
  const photo = tex('/art/450.jpg')
  const triangle = new T.CylinderGeometry(0.335, 0.341, 0.741, 3, 1, false, Math.PI / 3)
  const top = new T.CylinderGeometry(0.34, 0.34, 0.09, 64)
  const result = []
  for (const [geo, offset] of [
    [triangle, -0.045],
    [top, 0.37],
  ]) {
    const { position, uv } = geo.attributes
    for (let i = 0; i < position.count; i++)
      uv.setXY(i, 0.492 + position.getX(i) * 0.95, 0.488 + (position.getY(i) + offset) * 0.775)
    if (geo === top) {
      for (let i = 0; i < position.count; i++) {
        const vert = geo.attributes.normal.getY(i) > 0.5
        uv.setXY(
          i,
          0.48 + position.getX(i) * 0.75,
          vert ? 0.726 + position.getZ(i) * 0.032 : 0.687 + position.getY(i) * 0.72,
        )
      }
    }
    result.push(add(g, geo, mat({ map: photo }), 0, offset, 0))
  }
  for (let i = 0; i < 3; i++) {
    const a = group(g, 0, -0.34, 0, ((2 * i + 1) * Math.PI) / 3)
    for (const k of [-1, 0, 1])
      result.push(
        add(a, new T.SphereGeometry(0.033, 12, 8), mat({ color: 0xa89782 }), k * 0.045, -0.026, 0.284),
      )
  }
  return result
}
export function courtObject(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  const surfaces = bulls.includes(w.id)
    ? lamassu(g, w, tex)
    : w.id === 450
      ? altar(g, tex)
      : relief(g, w, tex)
  for (const mesh of surfaces) mesh.userData.art = w.id
  return surfaces
}
export function courtRoom(s, cuts) {
  for (const w of khorsabad.filter((w) => w.court)) {
    const { id, width, height, x, y, z, angle } = w,
      g = group(s, x, 0, z, angle)
    const bull = bulls.includes(id),
      base = y - height / 2
    const altar = id === 450,
      head = faces.includes(id)
    const a = altar ? 1.67 : width + (bull ? 0.07 : head ? 0.012 : 0.046),
      d = altar ? 1.02 : bull ? 1.1 : head ? 0.09 : 0.27
    const backing = gate.includes(id) ? 0 : bull ? 0.02 : head ? -0.045 : altar ? 0 : -0.112
    const nx = Math.sin(angle),
      nz = Math.cos(angle)
    cuts.push([
      x + nx * backing,
      z + nz * backing,
      (a * Math.abs(nz) + d * Math.abs(nx)) / 2,
      (d * Math.abs(nz) + a * Math.abs(nx)) / 2,
    ])
    if (head) continue
    if (!gate.includes(id) && !altar) {
      const h = bull || [403, 417].includes(id) ? 5.94 : 3.67
      const off = bull ? -0.523 : -0.11
      box(g, 0, h / 2, off, a + 0.017, h, 0.134, 0xe7dac6)
      box(g, 0, h, off + 0.03, a + 0.02, 0.05, 0.19, 0xeee6d5)
    }
    const plinth = altar ? 1.67 : a
    box(g, 0, base / 2, backing, plinth, base, d, bull ? 0xac9e8c : altar ? 0xc3b6a2 : 0xe1d2bf)
    box(g, 0, 0.014, backing, plinth + 0.014, 0.027, d + 0.02, 0x655a4e)
  }
  // The arch continues into the thickness of the gate.
  const gateShell = group(s, 664.25 * u, 0, 112.94 * u, -Math.PI / 2)
  const spring = 4.17,
    r = 1.34,
    h = 7.32
  const shape = new T.Shape()
  shape.moveTo(-r - 0.34, h)
  shape.lineTo(-r - 0.34, spring)
  shape.lineTo(-r, spring)
  for (let i = 0; i <= 48; i++)
    shape.lineTo(-r * Math.cos((i * Math.PI) / 48), spring + r * Math.sin((i * Math.PI) / 48))
  shape.lineTo(r + 0.34, spring)
  shape.lineTo(r + 0.34, h)
  shape.closePath()
  const soffit = new T.ExtrudeGeometry(shape, { depth: 4.37, bevelEnabled: false })
  add(gateShell, soffit, [mat({ color: 0xe1d3ba }), mat({ color: 0xbfae95 })], 0, 0, -2.185)
  // Unify the plaster of the facade above the stone cladding.
  for (const [z, length, xx] of [
    [108.46, 2.92, 661.11],
    [125.82, 13.58, 661.51],
  ]) {
    const edge = group(s, xx * u, 0, z * u, -Math.PI / 2 + (z > 120 ? 0.033 : 0))
    box(edge, 0, 4.95, -0.07, length, 3.24, 0.14, 0xe6d8c4)
    box(edge, 0, 3.63, 0.004, length, 0.071, 0.086, 0xddceb8)
  }
  box(s, 660.84 * u, 4.83, 102.63 * u, 11.21, 2.54, 0.122, 0xecdeca)
  for (const [px, pz, W, rot] of [
    [663.78, 120.11, 4.52, 1],
    [665.96, 116.86, 3.38, 0],
  ]) {
    const h = group(s, px * u, 0, pz * u, (rot * Math.PI) / 2 + (rot ? 0.038 : 0))
    box(h, 0, 3.03, -0.109, W, 6.06, 0.187, 0xe4d6bc)
    box(h, 0, 3.6, 0.014, W, 0.038, 0.09, 0xd2c4ac)
  }
  // The ashlar and black string course continue above the court walls.
  for (const k of [-1, 1]) {
    box(s, 653.6 * u, 6.41, (118.75 + k * 18.05) * u, 11.45, 0.104, 0.393, 0x655848)
    for (let j = -20; j <= 20; j++)
      box(s, 653.6 * u + j * 0.272, 6.01, (118.75 + k * 18.05) * u, 0.084, 0.132, 0.429, 0x695e52)
  }
  for (const [x, z, width] of [
    [654, 102.36, 2.54],
    [657.72, 102.36, 2.45],
    [662.71, 102.36, 4.15],
    [667.6, 102.36, 2.31],
  ]) {
    box(s, x * u, 3.27, z * u, width, 0.075, 0.307, 0xe0d1bf)
  }
}
