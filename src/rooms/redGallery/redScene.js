import * as T from 'three'
import { group, add, box, post, plane, mat } from '../../core/scene.js'
import { centre, redRooms } from './redGallery.js'

const half = 6.055
const pi = Math.PI
// The supports at the rim of the skylight divide the painted cove into bays.
// Sample just one interval between supports in Shonagon's CC0 photograph.
// Reproject it on a quarter-ellipse. The ends use the central cartouche.
function vault(g, L, map) {
  const edge = L - 2.16
  const xyz = [],
    uv = [],
    indices = []
  function quad(point, cols, rows) {
    const base = xyz.length / 3
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const [x, y, z, u, v] = point(i / cols, j / rows)
        const k = xyz.length / 3
        xyz.push(x, y, z)
        uv.push(u / 1093, 1 - v / 820)
        if (k > base && i && j) indices.push(k - 1, k - cols - 2, k, k, k - cols - 2, k - cols - 1)
      }
  }
  const count = 11
  for (const s of [-1, 1]) {
    for (let j = 0; j < count; j++) {
      quad(
        (t, v) => {
          const a = (v * pi) / 2,
            d = 2.16 * (1 - Math.cos(a)),
            h = 2.82 * Math.sin(a)
          const z = half - d
          const x = (L - d) * ((2 * (j + t)) / count - 1)
          const r = 1 / (1 / 35.9 + t * (1 / 28.7 - 1 / 35.9))
          return [x, 8.96 + h, z * s, 570 - z * r, 526 - (7.33 + h) * r]
        },
        8,
        10,
      )
    }
    quad(
      (t, v) => {
        const a = (v * pi) / 2,
          d = 2.16 * (1 - Math.cos(a)),
          h = 2.82 * Math.sin(a)
        const z = (half - d) * (t * 2 - 1)
        return [(L - d) * s, 8.96 + h, z, 572 + z * 18.7, 375 - h * 17.7]
      },
      20,
      10,
    )
    for (const [y, h, w, c] of [
      [8.44, 0.078, 0.14, 0x59392b],
      [8.51, 0.074, 0.18, 0xae7c42],
      [8.6, 0.118, 0.259, 0xd7b280],
      [8.71, 0.096, 0.34, 0x85552a],
      [8.79, 0.056, 0.354, 0xf4d884],
      [8.85, 0.084, 0.296, 0xa87b37],
      [8.948, 0.069, 0.241, 0xe7c086],
      [9.002, 0.065, 0.147, 0x794825],
    ]) {
      box(g, 0, y, half * s, 2 * L, h, w, c)
      box(g, L * s, y, 0, w, h, half * 2, c)
    }
    box(g, 0, 11.74, s * 3.91, edge * 2 + 0.1, 0.234, 0.196, 0xa17845)
    box(g, edge * s, 11.74, 0, 0.196, 0.234, 7.897, 0xad8654)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  add(g, geo, mat({ map, side: T.DoubleSide }))
  const sky = new T.PlaneGeometry(edge * 2 + 0.08, 7.92, 44, 12),
    tint = []
  for (let j = 0; j < sky.attributes.uv.count; j++) {
    const u = sky.attributes.uv.getX(j),
      v = sky.attributes.uv.getY(j)
    const l = 0.74 + 0.24 * Math.sin(pi * v) + 0.056 * Math.sin(23 * u + 2 * v)
    tint.push(l * 0.886, l * 0.97, l * 1.079)
  }
  sky.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  add(g, sky, mat({ vertexColors: true }), 0, 11.8, 0).rotation.x = pi / 2
  for (let j = 1; j < 66; j++) {
    const heavy = j % 6 === 0
    box(
      g,
      edge * (j / 33 - 1),
      11.741,
      0,
      heavy ? 0.057 : 0.018,
      heavy ? 0.136 : 0.045,
      7.817,
      heavy ? 0x53483b : 0x5a5952,
    )
  }
  for (let j = -5; j <= 5; j++)
    box(g, 0, 11.734, (3.9 * j) / 6, edge * 2, 0.05, j % 3 ? 0.018 : 0.038, 0x555651)
}

function panelling(w, a, b, hue, base = 0) {
  const height = 9.01 - base
  const geom = new T.PlaneGeometry(b - a, height, Math.ceil((b - a) * 2), 14)
  const tint = [],
    p = geom.attributes.position,
    colour = new T.Color(hue)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + height / 2 + base
    const x = p.getX(i) + (a + b) / 2
    const l =
      (0.49 +
        0.59 * (1 - Math.exp(-1.27 * y)) +
        0.18 * Math.cos(1.15 * x + 0.03 * y) +
        0.07 * Math.sin(2.16 * x) -
        0.3 * Math.exp(-1.23 * (9.01 - y))) *
      (0.93 + 0.08 * Math.cos(0.74 * y - 2))
    tint.push(l * colour.r, colour.g * (l + 0.015 * y), colour.b * (l + 0.016 * y))
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  add(w, geom, mat({ vertexColors: true }), (a + b) / 2, height / 2 + base, 0)
  if (!base) {
    box(w, (a + b) / 2, 0.18, 0.022, b - a, 0.36, 0.058, 0x392a29)
    box(w, (a + b) / 2, 0.358, 0.035, b - a, 0.035, 0.084, 0x816a53)
  }
}
function end(g, s, L, double, hue) {
  const p = group(g, L * s, 0, 0, (-s * pi) / 2)
  if (double) {
    panelling(p, -half, -3.932, hue)
    panelling(p, -1.666, 1.666, hue)
    panelling(p, 3.932, half, hue)
    for (const sign of [-1, 1]) {
      const x = 2.799 * sign
      panelling(p, x - 1.133, x + 1.133, hue, 5.45)
      for (const dx of [-1, 1]) {
        box(p, x + dx * 1.064, 2.73, -0.387, 0.135, 5.46, 0.89, 0x3f302e)
        box(p, x + dx * 1.13, 2.768, 0.062, 0.049, 5.536, 0.06, 0x7d6545)
      }
      box(p, x, 5.455, -0.37, 2.266, 0.134, 0.86, 0x422e28)
      box(p, x, 5.536, 0.052, 2.308, 0.056, 0.062, 0x8d6942)
    }
  } else {
    // The arch is open down to floor level. The wall above the intrados
    // shares the same radius as the gilt moulding and deep stone reveal.
    const R = 1.706,
      Y = 5.69
    for (const k of [-1, 1]) {
      panelling(p, k > 0 ? R : -half, k > 0 ? half : -R, hue)
      box(p, k * (R + 0.032), Y * 0.5, -0.31, 0.119, Y, 0.818, 0xd2b28e)
      box(p, k * (R + 0.115), Y * 0.5, 0.036, 0.053, Y, 0.062, 0xba8c57)
    }
    const shape = new T.Shape()
    shape.moveTo(-R, Y)
    shape.absarc(0, Y, R, pi, 0, true)
    shape.lineTo(R, 9)
    shape.lineTo(-R, 9)
    shape.closePath()
    add(p, new T.ShapeGeometry(shape, 40), mat({ color: hue, side: T.DoubleSide }))
    add(p, new T.TorusGeometry(R, 0.076, 8, 54, pi), mat({ color: 0xead6b1 }), 0, Y, 0.047)
    add(p, new T.TorusGeometry(R + 0.108, 0.033, 8, 54, pi), mat({ color: 0xaa7f43 }), 0, Y, 0.047)
    add(
      p,
      new T.CylinderGeometry(R, R, 0.86, 52, 1, true, -pi / 2, pi),
      mat({ color: 0xbca587, side: T.DoubleSide }),
      0,
      Y,
      -0.4,
    ).rotation.x = -pi / 2
  }
}

function seating(g, x) {
  const p = group(g, x, 0, 0)
  for (const side of [-1, 1]) {
    box(p, 0, 0.39, side * 0.412, 3.52, 0.065, 0.084, 0x3c291f)
    for (const dx of [-1.59, 0, 1.59]) {
      box(p, dx, 0.195, side * 0.395, 0.063, 0.39, 0.066, 0x392922)
      box(p, dx, 0.044, side * 0.395, 0.072, 0.086, 0.075, 0x946f3c)
    }
  }
  for (let j = 0; j < 4; j++) {
    box(p, (j - 1.5) * 0.877, 0.465, 0, 0.873, 0.13, 0.962, 0x303242)
    box(p, (j - 1.5) * 0.877, 0.465, 0, 0.876, 0.012, 0.974, 0x4f5360)
  }
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 d; void main(){ d=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 d; void main(){vec2 a=max(abs(d)-vec2(1.56,.29),vec2(0.));gl_FragColor=vec4(.065,.029,.009,.62*exp(-4.*dot(a,a)));}',
  })
  add(p, plane(5.68, 3.28), shadow, 0, 0.009, 0).rotation.x = -pi / 2
}
export function furnishRed(s, cuts, map) {
  for (const room of redRooms) {
    const cx = (room.lo + room.hi) * 0.5
    const L = (room.hi - room.lo) * 0.5 - 0.111
    // Node navigation checks need only footprints, with no texture loader.
    for (const x of room.seats) cuts.push([cx + x, centre, 1.759, 0.477])
    for (const k of [-1, 1]) cuts.push([cx, centre + k * 5.854, L, 0.303])
    if (!map) continue
    const g = group(s, cx, 0, centre)
    vault(g, L, map)
    for (const x of room.seats) seating(g, x)
    const tone = room.n === '700' ? 0x823e38 : 0x88443a
    for (const k of [-1, 1]) {
      const p = group(g, 0, 0, half * k, k === -1 ? 0 : pi)
      panelling(p, -L, L, tone)
      box(p, 0, 5.55, 0.008, 2 * L, 0.014, 0.012, 0x5f3027)
      for (let j = -7; j <= 7; j++) box(p, (L * j) / 8, 4.46, 0.008, 0.01, 8.19, 0.014, 0x64332e)
      box(p, 0, 0.544, 0.548, 2 * L - 0.584, 0.013, 0.013, 0x917e65)
      const count = Math.round((2 * L) / 1.88)
      for (let j = 0; j <= count; j++) {
        const x = ((2 * j) / count - 1) * (L - 0.296)
        post(p, x, 0.27, 0.548, 0.013, 0.54, 0xa8977c)
        box(p, x, 0.022, 0.548, 0.113, 0.044, 0.113, 0x80654b)
      }
      end(g, k, L, k === room.paired, tone)
    }
  }
}
