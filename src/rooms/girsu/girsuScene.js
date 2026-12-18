import * as T from 'three'
import { group, box, plane, add, mat } from '../../core/scene.js'
import { byre } from './girsu.js'
// Normalised image boundaries. Keep both sides upright, with no mirrored imagery.
function emboss(g, shape, depth, width, height, uvRect, map, color) {
  const body = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 38 })
  add(g, body, mat({ color }), 0, 0, -depth - 0.001)
  const geo = new T.ShapeGeometry(shape, 38),
    { position, uv } = geo.attributes
  const [l, t, r, b] = uvRect
  for (let i = 0; i < position.count; i++)
    uv.setXY(
      i,
      l + (0.5 + position.getX(i) / width) * (r - l),
      1 - b + (0.5 + position.getY(i) / height) * (b - t),
    )
  return add(g, geo, mat({ map }))
}
export function girsuStele(scene, w, texture) {
  return ['', 'r'].map((suffix, i) => {
    const dir = i ? -1 : 1
    const a = group(scene, w.x + dir * 0.56, w.y, w.z, dir * w.angle)
    const bronze = 0x38312a
    box(a, 0, 0, -0.086, 1.93, 2.38, 0.14, bronze)
    box(a, 0, 0, -0.014, 1.81, 2.24, 0.009, 0x544f46)
    for (const side of [-1, 1]) {
      box(a, side * 0.914, 0, 0.016, 0.033, 2.23, 0.055, 0x191719)
      box(a, 0, side * 1.12, 0.016, 1.86, 0.033, 0.055, 0x191719)
    }
    box(a, 0, -0.94, 0.014, 1.45, 0.079, 0.073, 0x645748)
    const shape = new T.Shape()
    shape.moveTo(-0.65, -0.9)
    shape.lineTo(0.65, -0.9)
    shape.lineTo(0.65, 0.4)
    shape.bezierCurveTo(0.63, 0.675, 0.395, 0.9, 0, 0.9)
    shape.bezierCurveTo(-0.395, 0.9, -0.63, 0.675, -0.65, 0.4)
    shape.closePath()
    const inset = group(a, 0, 0, 0.028, 0)
    const face = emboss(
      inset,
      shape,
      0.038,
      w.width,
      w.height,
      i ? [0.111, 0.046, 0.876, 0.943] : [0.112, 0.074, 0.888, 0.955],
      texture('/art/' + w.id + suffix + 's.jpg'),
      0x857a64,
    )
    face.userData = { art: w.id, verso: !!i }
    add(
      a,
      plane(1.816, 2.23),
      mat({ color: 0xdaebf2, transparent: true, opacity: 0.035, depthWrite: false }),
      0,
      0,
      0.05,
    )
    return face
  })
}
const outlines = {
  cl010135944: [
    409,
    510,
    [
      [55, 82],
      [71, 58],
      [107, 43],
      [180, 38],
      [190, 66],
      [220, 40],
      [303, 70],
      [334, 101],
      [320, 160],
      [310, 246],
      [334, 294],
      [324, 372],
      [287, 420],
      [278, 476],
      [203, 474],
      [201, 426],
      [158, 380],
      [116, 365],
      [91, 271],
    ],
  ],
  cl010169540: [
    680,
    510,
    [
      [36, 106],
      [168, 78],
      [331, 64],
      [621, 67],
      [617, 120],
      [586, 127],
      [606, 182],
      [591, 206],
      [607, 235],
      [598, 336],
      [565, 460],
      [420, 467],
      [349, 438],
      [302, 402],
      [247, 383],
      [171, 292],
      [94, 216],
    ],
  ],
  cl010155610: [
    486,
    510,
    [
      [58, 232],
      [79, 207],
      [116, 126],
      [180, 104],
      [326, 126],
      [334, 155],
      [376, 149],
      [398, 200],
      [373, 218],
      [393, 251],
      [390, 366],
      [372, 373],
      [380, 437],
      [308, 452],
      [260, 447],
      [210, 464],
      [150, 422],
      [110, 316],
      [135, 268],
    ],
  ],
}

// Diffuse pools from the overhead spots and contact shadows on the backing.
function cabinetLining(width, height) {
  const wall = new T.PlaneGeometry(width, height, 168, 96)
  const colors = []
  for (let i = 0; i < wall.attributes.position.count; i++) {
    const x = wall.attributes.position.getX(i),
      y = wall.attributes.position.getY(i)
    let light = 0.64 + 0.2 * y - 0.29 * Math.pow(x / (width / 2), 8) - 0.4 * Math.pow(y / (height / 2), 6)
    for (const lamp of [-1.65, -0.76, 0.43, 1.28]) {
      const dy = 0.68 - y
      light += 0.64 * Math.exp(-Math.pow((x - lamp) / (0.32 + 0.19 * dy), 2) - Math.pow(dy / 0.6, 2))
    }
    for (const v of [-1.18, -0.37, 0.84, 1.73]) light -= 0.22 * Math.exp(-(((x - v) / 0.046) ** 2))
    const c = new T.Color(0xc8af8e).multiplyScalar(Math.max(0.085, light + 0.022 * Math.sin(i * 126.1)))
    colors.push(c.r, c.g, c.b)
  }
  wall.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return wall
}
function contact(g, x, y, z, w, h, level = false) {
  const a = add(
    g,
    plane(w, h),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:
        'varying vec2 p; void main(){float d=length((p-.5)*2.0);gl_FragColor=vec4(.065,.041,.024,.51*(1.0-smoothstep(.1,1.,d)));}',
    }),
    x,
    y,
    z,
  )
  if (level) a.rotation.x = -Math.PI / 2
}
export function urukCase(scene, c, texture, targets) {
  const g = group(scene, c.x, 0, c.z, c.angle)
  const rail = 0x433831,
    w = c.width,
    h = c.height,
    d = c.depth,
    y = c.y
  const pick = (mesh, item) => {
    if (mesh.material.vertexColors) mesh.material = mesh.material.clone()
    mesh.userData = { cabinet: c, item }
    targets.push(mesh)
  }
  box(g, 0, 0.08, -d / 2, w, 0.16, d, rail)
  box(g, 0, y + h / 2, -d / 2, w, 0.09, d, rail)
  for (const s of [-1, 1]) box(g, (s * w) / 2, y, -d / 2, 0.033, h, d, rail)
  const wall = add(g, cabinetLining(w, h), mat({ vertexColors: true }), 0, y, -d + 0.008)
  pick(wall)
  // Keep the other shelves free where reflections conceal the display.
  const backdrop = group(g, 0, y, -d + 0.025, 0)
  const dividers = [-1.18, -0.37, 0.84, 1.73]
  for (const x of dividers) box(backdrop, x, 0, 0, 0.014, h - 0.02, 0.02, 0x574937)
  for (const x of [-1.66, -0.77, 1.28]) {
    for (const level of [0.24, -0.17]) box(backdrop, x, level, 0.203, 0.78, 0.014, 0.4, 0x6d6a59)
  }
  box(g, 0, 0.69, -0.3, w - 0.05, 0.086, 0.58, 0xb8a48a)
  box(g, 0, 0.4, -0.42, w - 0.14, 0.5, 0.23, 0x594d41)
  for (const x of [-1.65, -0.76, 0.43, 1.28]) {
    box(g, x, 2.251, -0.27, 0.31, 0.018, 0.11, 0xd6c698)
    box(g, x, 2.263, -0.27, 0.35, 0.026, 0.15, 0x473c33)
  }
  for (const x of [-1.66, -0.77, 1.28])
    for (const level of [0.24, -0.17]) {
      contact(g, x, y + level - 0.059, -d + 0.012, 1.06, 0.18)
      box(g, x, y + level - 0.012, -0.18, 0.78, 0.002, 0.017, 0xa6b6b1)
    }
  for (const s of [-0.26, 0.76]) {
    box(g, s, 1.195, -0.47, 0.021, 0.022, 0.233, 0x32291d)
    box(g, s, 1.176, -0.573, 0.024, 0.058, 0.03, 0x543d24)
  }
  contact(g, 0.25, 1.139, -d + 0.012, 1.53, 0.245)

  box(g, 0.252, 1.203, -0.339, 1.16, 0.013, 0.506, 0x4c574c)
  box(g, 0.252, 1.207, -0.085, 1.16, 0.002, 0.005, 0xc2cfbe)
  box(g, 0.252, 1.2, -0.085, 1.16, 0.005, 0.005, 0x20322f)
  for (const o of c.items) {
    const [u, b, k, width, height, depth] = byre[o.ark]
    const a = group(g, u, b, -k, 0)
    const [iw, ih, vertices] = outlines[o.ark],
      xs = vertices.map((p) => p[0]),
      ys = vertices.map((p) => p[1])
    const l = Math.min(...xs),
      r = Math.max(...xs),
      t = Math.min(...ys),
      bt = Math.max(...ys)
    const shape = new T.Shape(
      vertices.map(
        ([x, y]) => new T.Vector2(((x - l) / (r - l) - 0.5) * width, (0.5 - (y - t) / (bt - t)) * height),
      ),
    )
    if (k > 0.4) {
      contact(g, u - 0.022, b - 0.054, -d + 0.014, width * 1.75, height * 1.6)
      add(
        g,
        new T.ShapeGeometry(shape),
        mat({ color: 0x25170e, transparent: true, opacity: 0.17, depthWrite: false }),
        u - 0.012,
        b - 0.038,
        -d + 0.016,
      )
    } else {
      contact(g, u, 1.211, -k - depth / 2, width * 1.75, 0.133, true)
      const hole = new T.Path(
        [
          [247, 281],
          [315, 282],
          [293, 311],
          [255, 310],
        ].map(
          ([x, y]) => new T.Vector2(((x - l) / (r - l) - 0.5) * width, (0.5 - (y - t) / (bt - t)) * height),
        ),
      )
      shape.holes.push(hole)
    }
    const face = emboss(
      a,
      shape,
      depth,
      width,
      height,
      [l / iw, t / ih, r / iw, bt / ih],
      texture('/objects/' + o.ark + '.jpg'),
      0x75654e,
    )
    pick(face, o)
    if (k > 0.4) box(a, 0, 0, -0.079, 0.011, 0.055, 0.083, rail)
    else box(a, 0, -height / 2, -0.04, 0.07, 0.009, 0.067, rail)
  }
  for (const x of [-1.56, -0.52, 0.52, 1.56]) {
    add(
      g,
      plane(1.036, h),
      mat({ color: 0xb8d1d5, transparent: true, opacity: 0.06, depthWrite: false }),
      x,
      y,
      0,
    )
    pick(box(g, x - 0.52, y, 0, 0.004, h, 0.005, 0x3b3128))
  }
}
