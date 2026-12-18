import * as T from 'three'
import { add, group, box, mat, plane } from '../../core/scene.js'
import { unit } from '../../core/palace.js'
const red = 0x92291d,
  bronze = 0x635248,
  silver = 0xc5bcb1,
  lead = 0x514843
const pi = Math.PI
// Soft pools of light from the case headers, with a contact shadow at the
// foot of each object. The visitor scene uses unlit materials throughout.
function wash(w, h, color, amount = 1) {
  const geometry = new T.PlaneGeometry(w, h, 18, 18),
    t = geometry.attributes.uv,
    data = []
  for (let i = 0; i < t.count; i++) {
    const x = t.getX(i) - 0.5,
      y = t.getY(i)
    const k =
      amount *
      (0.48 +
        0.49 * Math.exp(-3.4 * x * x - 2.2 * (y - 0.61) ** 2) +
        0.43 * Math.exp(-24 * (y - 0.81) ** 2 - 4 * x * x)) *
      (0.69 + 0.31 * Math.min(1, (0.5 - Math.abs(x)) * 10))
    data.push(...new T.Color(color).multiplyScalar(k).toArray())
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(data, 3))
  return geometry
}
function shade(a, x, y, z, w, d, k, vertical = false) {
  const shadow = add(
    a,
    plane(w, d),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { amount: { value: k } },
      vertexShader:
        'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;uniform float amount;void main(){gl_FragColor=vec4(.023,.009,.002,amount*(1.-smoothstep(.14,.5,length(p))));}',
    }),
    x,
    y,
    z,
  )
  if (!vertical) shadow.rotation.x = -pi / 2
  return shadow
}

// The traced front is registered to the museum image, the exposed edge to
// the recorded thickness. Do not mirror the relief onto the unobserved back.
function stone(a, outline, w, h, d, texture) {
  const points = []
  for (let i = 0; i < outline.length; i += 2) points.push(new T.Vector2(outline[i], outline[i + 1]))
  const bounds = new T.Box2().setFromPoints(points),
    { min, max } = bounds
  const sx = w / (max.x - min.x),
    sy = h / (max.y - min.y)
  const shape = new T.Shape(
    points.map((p) => new T.Vector2((p.x - (max.x + min.x) / 2) * sx, (max.y - p.y) * sy)),
  )
  const surface = new T.ShapeGeometry(shape)
  const v = surface.attributes.position
  for (let i = 0; i < v.count; i++)
    surface.attributes.uv.setXY(
      i,
      (v.getX(i) / sx + (max.x + min.x) / 2) / 200,
      1 - (max.y - v.getY(i) / sy) / 200,
    )
  const edge = new T.ExtrudeGeometry(shape, { depth: d - 0.001, bevelEnabled: false })
  const side = edge.attributes.position,
    colors = []
  for (let i = 0; i < side.count; i++) {
    const n = edge.attributes.normal
    const k = 0.62 + 0.16 * n.getX(i) + 0.22 * n.getY(i) + 0.025 * Math.cos(side.getY(i) * 315)
    colors.push(k, k * 0.85, k * 0.65)
  }
  edge.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const body = add(a, edge, mat({ vertexColors: true }), 0, 0, -d / 2)
  const relief = add(a, surface, mat({ map: texture }), 0, 0, d / 2)
  return [relief, body]
}
// Profile and handles of the three pots seen from the end of the case.
function ceramic(a, w, h, texture, key) {
  const jug = key === 'cl010147554',
    urn = key === 'cl010169394'
  const profile = jug
    ? [
        [0.12, 0],
        [0.17, 0.04],
        [0.15, 0.09],
        [0.31, 0.2],
        [0.411, 0.37],
        [0.4, 0.55],
        [0.33, 0.63],
        [0.105, 0.72],
        [0.105, 0.94],
        [0.155, 0.97],
        [0.155, 1],
      ]
    : urn
      ? [
          [0.19, 0],
          [0.31, 0.04],
          [0.46, 0.25],
          [0.5, 0.55],
          [0.43, 0.77],
          [0.33, 0.89],
          [0.31, 0.97],
          [0.32, 1],
        ]
      : [
          [0.185, 0],
          [0.235, 0.038],
          [0.425, 0.32],
          [0.493, 0.49],
          [0.5, 0.56],
          [0.468, 0.64],
          [0.348, 0.79],
          [0.322, 0.876],
          [0.24, 0.95],
          [0.26, 0.97],
          [0.26, 1],
        ]
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(w * r, h * y)),
    48,
  )
  const range = jug
    ? [0.51, 0.28, 0.298, 0.85]
    : urn
      ? [0.505, 0.274, 0.224, 0.898]
      : [0.49, 0.296, 0.2, 0.918]
  const p = g.attributes.position
  const cols = []
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / h,
      x = p.getX(i) / w
    g.attributes.uv.setXY(i, range[0] + x * range[1] * 0.99, 1 - range[3] + y * (range[3] - range[2]))
    const k = 0.65 + 0.35 * Math.abs(g.attributes.normal.getZ(i)) + 0.16 * g.attributes.normal.getY(i)
    cols.push(k, k, k)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  const body = add(a, g, mat({ map: texture, vertexColors: true, side: T.DoubleSide }), 0, 0, 0)
  const rim = profile.at(-1)[0] * w
  const lip = add(a, new T.TorusGeometry(rim, 0.004, 8, 36), mat({ color: 0xe1c59a }), 0, h, 0)
  lip.rotation.x = pi / 2
  const top = add(a, new T.CircleGeometry(rim, 32), mat({ color: 0x533627 }), 0, h - 0.002, 0)
  top.rotation.x = -pi / 2
  const parts = [body, lip, top]
  for (const sign of jug ? [1] : [-1, 1]) {
    const path = new T.CatmullRomCurve3(
      (jug
        ? [
            [0.12, 0.93],
            [0.33, 1],
            [0.36, 0.84],
            [0.29, 0.61],
          ]
        : [
            [0.3, 0.875],
            [0.47, 0.86],
            [0.47, 0.756],
            [0.408, 0.678],
          ]
      ).map(([x, y]) => new T.Vector3(sign * x * w, h * y, 0)),
    )
    parts.push(add(a, new T.TubeGeometry(path, 16, 0.045 * w, 8), mat({ color: 0xc7a476 }), 0, 0, 0))
  }
  if (jug) {
    const spout = add(
      a,
      new T.CylinderGeometry(0.006, 0.011, 0.04, 14),
      mat({ color: 0xb89a6b }),
      -0.038,
      h * 0.512,
      0,
    )
    spout.rotation.z = 1.16
    parts.push(spout)
  }
  return parts
}
function necklace(a, w, h, texture) {
  const g = new T.RingGeometry(0.84, 1, 80)
  const v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i)
    g.attributes.uv.setXY(i, 0.51 + x * 0.345, 0.505 + y * 0.369)
    v.setXYZ(i, x * w * 0.5, y * h * 0.5, 0)
  }
  g.computeBoundingSphere()
  return [add(a, g, mat({ map: texture }), 0, h * 0.5, 0)]
}
export function punicCase(scene, c, texture, targets) {
  const a = group(scene, c.x, 0, c.z, c.angle)
  const island = c.number === 3,
    w = c.width,
    top = island ? 2.22 : 2.45,
    sill = island ? 0.28 : 0.72
  const depth = island ? c.depth * 0.5 : c.depth
  const target = (o, item) => {
    if (o.material.vertexColors) o.material = o.material.clone()
    o.userData.cabinet = c
    if (item) o.userData.item = item
    targets.push(o)
    return o
  }
  const back = target(
    add(
      a,
      wash(island ? w - 0.29 : w, top - sill, island ? 0x77332c : 0xb7130d),
      mat({ vertexColors: true }),
      0,
      (top + sill) * 0.5,
      -depth + 0.036,
    ),
  )
  if (island) {
    if (!c.back) shade(a, 0, 0.018, -depth, w + 1.3, 2 * depth + 1.46, 0.63)
    back.scale.y = 0.82
    back.position.y = 1.044
    box(a, 0, 0.146, -depth / 2, w + 0.045, 0.292, depth, 0xa5998d)
    box(a, 0, 0.535, -depth / 2 - 0.06, w - 0.34, 0.506, depth - 0.184, red)
    box(a, 0, 0.797, -depth / 2 - 0.07, w - 0.34, 0.022, depth - 0.194, 0xbb3929)
    const topLight = add(
      a,
      wash(w - 0.34, depth - 0.194, 0xb13b24),
      mat({ vertexColors: true }),
      0,
      0.809,
      -depth / 2 - 0.07,
    )
    topLight.rotation.x = -pi / 2
    for (const k of [-1, 1]) box(a, k * (w / 2 - 0.16), 1.08, -depth + 0.025, 0.029, 1.73, 0.048, 0x9a2217)
    box(a, 0, 1.084, -depth + 0.024, w - 0.296, 1.702, 0.021, 0x942b21)
    box(a, 0, top + 0.034, -depth / 2, w + 0.06, 0.068, depth, 0x928776)
    for (const side of [-1, 1]) {
      box(a, (side * w) / 2, 1.125, 0.002, 0.075, 2.25, 0.061, silver)
      box(a, (side * w) / 2, top - 0.023, -depth / 2, 0.07, 0.048, depth, lead)
      const end = add(
        a,
        plane(depth, top - sill),
        mat({ color: 0xd6eeff, transparent: true, opacity: 0.042, depthWrite: false }),
        (side * w) / 2,
        1.25,
        -depth / 2,
        (side * pi) / 2,
      )
      end.renderOrder = 2
    }
    for (let i = -4; i <= 4; i++) box(a, i * 0.316, top - 0.021, -depth / 2, 0.032, 0.042, depth, 0x635346)
    for (let j = -6; j <= 6; j++) box(a, j * 0.235, top - 0.052, -0.094, 0.025, 0.019, 0.021, 0xfffcea)
    box(a, 0, top, -0.012, w, 0.048, 0.062, silver)
    box(a, 0, 0.29, -0.01, w, 0.018, 0.041, bronze)
  } else {
    shade(a, 0, 0.018, -0.097, w + 0.98, 0.82, 0.48)
    box(a, 0, 0.352, -depth * 0.5, w + 0.123, 0.715, depth, 0xab9380)
    box(a, 0, 0.778, -depth * 0.5, w, 0.165, depth - 0.032, red)
    for (const side of [-1, 1]) {
      box(a, side * (w / 2 + 0.021), 1.54, -depth * 0.5, 0.047, 1.95, depth, 0xb79b80)
      box(a, side * (w / 2 + 0.011), 1.5, 0, 0.014, 1.91, 0.023, bronze)
    }
    box(a, 0, top + 0.016, -depth * 0.5, w + 0.1, 0.044, depth, bronze)
    box(a, 0, top - 0.017, -0.051, w - 0.064, 0.014, 0.024, 0xffebcb)
  }
  const label = target(
    add(a, plane(w - 0.06, 0.142), mat({ color: 0xf9f3e3 }), 0, island ? 0.742 : 0.801, -0.067),
  )
  label.rotation.x = -0.5
  for (let k = -3; k <= 3; k++)
    for (let l = 0; l < 3; l++) {
      box(
        a,
        (k * w) / 8 - 0.008 * l,
        label.position.y + 0.024 - l * 0.017,
        -0.051 - (0.024 - l * 0.017) * 0.55,
        w * 0.083 - l * 0.014,
        0.003,
        0.001,
        0x8f8376,
      )
    }
  const glass = add(
    a,
    plane(w, top - sill),
    mat({ color: 0xb9d8ed, opacity: 0.035, transparent: true, depthWrite: false }),
    0,
    (top + sill) * 0.5,
    0.004,
  )
  glass.renderOrder = 2
  for (const item of c.items) {
    const [x, y, d] = item.shape.at,
      [height, width, deep] = item.shape.size.map((m) => m * 0.01)
    const origin = group(a, x, y, -d)
    const tex = texture('/objects/' + item.ark + '.jpg')
    const parts = !item.shape.outline.length
      ? necklace(origin, width, height, tex)
      : island && !c.back
        ? ceramic(origin, width, height, tex, item.ark)
        : stone(origin, item.shape.outline, width, height, deep, tex)
    for (const p of parts) target(p, item)
    const plinthY = island ? 0.808 : 0.858,
      rise = y - plinthY
    const suspended = d > 0.46 && !island
    if (!suspended) {
      shade(a, x, y + 0.001, -d, width * 1.25, deep * 1.27, 0.7)
      shade(a, x + 0.02, plinthY + 0.003, -d, width + 0.164, deep + 0.143, 0.55)
    }
    shade(a, x + 0.036, y + height * 0.36, -depth + 0.041, width + 0.15, height + 0.145, 0.58, true)
    if (suspended) {
      target(box(a, x, y + height * 0.5, -depth + 0.052, width + 0.058, height + 0.081, 0.04, 0xb63023), item)
    } else {
      const base = box(a, x, plinthY + rise * 0.5, -d, width + 0.056, rise, deep + 0.062, 0xac3528)
      target(base)
      box(a, x, y - 0.003, -d, width + 0.016, 0.005, deep + 0.018, 0x6d3326)
      box(a, x + width * 0.31, plinthY + 0.003, -0.167, 0.046, 0.006, 0.025, 0xf9e4ba)
    }
  }
}

// Photo-defined panels and cornices of the western bay of Hall Colbert.
// Floor, portals, case openings and the free-standing island remain 3D.
export function colbert(s, texture, mapped) {
  const image = texture('/rooms/colbert.jpg')
  function panel(g, w, h, x, y, z, [x0, y0, x1, y1, x2 = x1, y2, x3 = x0, y3 = y2]) {
    const p = (u, v) => [
      (x0 + (x1 - x0) * u) * (1 - v) + (x3 + (x2 - x3) * u) * v,
      (y0 + (y1 - y0) * u) * (1 - v) + (y3 + (y2 - y3) * u) * v,
    ]
    return add(
      g,
      mapped(
        w,
        h,
        (u, v) => {
          const [x, y] = p(u, v)
          return [(((x * 1100) / 1200) * 1960) / 2048, (y * 1467) / 1536]
        },
        898,
      ),
      mat({ map: image }),
      x,
      y,
      z,
    )
  }
  const west = group(s, 628.13 * unit, 0, 160.6 * unit, pi / 2)
  const plaster = 0xa99485
  const face = (x, y, w, h) => box(west, x, y, -0.31, w, h, 0.595, plaster)
  face(0, 3.598, 7.42, 2.28)
  add(west, wash(7.39, 0.818, plaster), mat({ vertexColors: true }), 0, 2.861, 0.002)
  for (const x of [-2.88, 0, 2.88])
    add(west, wash(x === 0 ? 0.45 : 1.635, 2.46, plaster), mat({ vertexColors: true }), x, 1.23, 0.003)
  face(0, 1.23, 0.458, 2.46)
  for (const sign of [-1, 1]) face(sign * 2.852, 1.23, 1.71, 2.46)
  for (const x of [-2.43, -0.234, 0.234, 2.43]) box(west, x, 3.56, 0, 0.008, 2.18, 0.009, 0x816c58)
  for (const y of [2.67, 3.8, 4.72]) box(west, 0, y, 0, 7.39, 0.011, 0.01, 0x8b7663)
  panel(west, 7.35, 1.32, 0, 3.93, 0.013, [278, 238, 887, 238, 887, 345])
  add(
    west,
    mapped(1.29, 2.51, (u, v) => [(1867 + 282 * u + 12 * v) / 2.56, (1115 + 553 * v) / 2.56], 825),
    mat({ map: texture('/rooms/carthage-2023.jpg') }),
    2.78,
    1.46,
    0.032,
  )
  panel(west, 7.4, 2.685, 0, 6.072, 0, [266, 0, 928, 0, 891, 232, 273, 232])
  box(west, 0, 7.89, -0.25, 7.4, 1.03, 0.56, 0xd6c2a3)
  for (const sign of [-1, 1]) {
    const side = group(s, 631.78 * unit, 0, (160.6 + sign * 5.68) * unit, sign === 1 ? pi : 0)
    if (sign === 1) box(side, 0, 2.36, -0.027, 6.62, 4.72, 0.096, plaster)
    else {
      box(side, -2.5, 2.37, 0.34, 1.615, 4.74, 0.738, plaster)
      box(side, -0.76, 3.61, 0.34, 1.835, 2.28, 0.738, plaster)
      box(side, 1.28, 2.36, 0.34, 2.27, 4.72, 0.738, plaster)
    }
    for (const y of [3.54, 4.68])
      box(side, 0, y, sign === 1 ? 0.04 : 0.72, sign === 1 ? 6.56 : 5.01, 0.016, 0.008, 0x817162)
    for (const [y, h, d, color] of [
      [4.76, 0.092, 0.16, 0xd8c8b0],
      [4.925, 0.23, 0.09, 0x735541],
      [5.091, 0.11, 0.19, 0xdfc4a2],
      [5.28, 0.27, 0.124, 0xd4bca2],
    ]) {
      box(side, 0, y, d * 0.5, 6.6, h, d, color)
    }
    if (sign === 1) panel(side, 2.66, 2.35, -0.66, 1.431, 0.072, [52, 354, 195, 408, 195, 686, 52, 766])
    else panel(side, 2.14, 2.35, 1.32, 1.431, 0.74, [1010, 383, 1161, 352, 1161, 767, 1010, 687])
  }
}
