import { buildGate } from './apolloGate.js'
import * as T from 'three'
import { group, add, box, plane, mat, batch } from '../../core/scene.js'
import { arc, panels, world, axis, stations, sides, apollo } from './apollo.js'

const pi = Math.PI
const gold = 0xd7a34c,
  shade = 0x744120,
  glint = 0xffdc91,
  wood = 0xe9d1ab
// Parametric patches share a boundary on the vault. Coordinates u,v run
// from the upper left of the source photograph to its lower right.
function patch(parent, material, position, uv, columns = 28, rows = 12) {
  const geo = new T.PlaneGeometry(1, 1, columns, rows)
  const attrs = geo.attributes
  for (let i = 0; i < attrs.position.count; i++) {
    const a = attrs.uv.getX(i),
      b = 1 - attrs.uv.getY(i)
    if (position) attrs.position.setXYZ(i, ...position(a, b))
    if (uv) {
      const [u, v] = uv(a, b)
      attrs.uv.setXY(i, u, 1 - v)
    }
  }
  return add(parent, geo, material)
}
const span = (a, b, k) => a + (b - a) * k
const full = (a, b) => [a, b]
const facing = (side) => (a, b) => (side < 0 ? [1 - b, 1 - a] : [b, a])
function ceiling(g, decor, picture, gilt) {
  const h = pi / 2
  function section(bounds, surface, uv = full, inset = 0, n = 24, m = 4) {
    const [l, r, u, v] = bounds
    return patch(g, surface, (a, b) => [...arc(span(l, r, a), inset), span(u, v, b)], uv, n, m)
  }
  // Half domes at each end. Edges follow the same ellipse as the long barrel.
  for (const i of [0, 4]) {
    const end = i === 0 ? 1 : -1
    const [low, high] = i === 0 ? [0.81, 0.035] : [0.885, 0.19]
    picture(i, (m) =>
      patch(
        g,
        m,
        (a, b) => {
          const t = pi * (a - 0.5),
            phi = (1 - b) * h

          return [
            4.39 * Math.cos(phi) * Math.sin(t),
            5.94 + 3.74 * Math.sin(phi),
            30 + end * (-26.25 - 3.65 * Math.cos(t) * Math.cos(phi)),
          ]
        },
        (a, b) => [
          0.5 + end * (a - 0.5) * (0.26 + 0.73 * Math.sin(h * b)),
          span(high, low, 1 - Math.cos(h * b)),
        ],
        54,
        22,
      ),
    )
    // Broad entablature behind the curve
    const y = 5.95
    // Only close the crescent outside the lunette. A rectangular soffit
    // would hide the painting from visitors directly underneath it.
    patch(
      g,
      gilt,
      (u, v) => {
        const a = (u - 0.5) * pi
        return [4.39 * Math.sin(a), y, 30 - end * (30 - v * (3.75 - 3.65 * Math.cos(a)))]
      },
      (u, v) => [u * 12, v * 4],
      54,
      3,
    )
    for (let k = 0; k < 2; k++)
      patch(
        g,
        gilt,
        (a, b) => {
          const t = (a - 0.5) * pi
          return [
            (4.39 - 0.055 * b) * Math.sin(t),
            y + 0.025 + k * 0.068 + b * 0.07,
            30 - end * (26.25 + (3.655 - 0.065 * b) * Math.cos(t)),
          ]
        },
        (a, b) => [a * 18, b],
        56,
        2,
      )
    // Fill the spandrels above the outermost openings, behind the lunette.
    for (const side of [-1, 1]) {
      section(
        side < 0 ? [-h, 0, i ? 56.25 : 0, i ? 60 : 3.75] : [0, h, i ? 56.25 : 0, i ? 60 : 3.75],
        decor(87),
        facing(side),
        -0.015,
      )
    }
  }
  for (const [id, bounds] of Object.entries(panels)) {
    const i = Number(id)
    const [left, right] = bounds
    let uv = full
    if (left >= 0 || right <= 0) uv = facing(left < 0 ? -1 : 1)
    else if (i === 6) uv = (a, b) => [1 - a, b]
    else if (i === 5) uv = (a, b) => [a, 1 - b]
    else if ([3, 9, 10].includes(i)) uv = facing(-1)
    picture(i, (m) => section(bounds, m, uv))
  }
  const spans = [
    [3.75, 6.28],
    [11.72, 14.62],
    [20.98, 25.64],
    [34.36, 39.02],
    [45.38, 48.28],
    [53.72, 56.25],
  ]
  spans.forEach(([a, b], j) => {
    section([-0.57, 0.57, a, b], decor(39 + j), facing(-1))
    for (const side of [-1, 1])
      section(side === 1 ? [0.57, h, a, b] : [-h, -0.57, a, b], decor(j % 2 ? 125 : 135), facing(side))
  })
  for (const [a, b, t, id] of [
    [6.28, 11.72, 0.7, 82],
    [25.64, 34.36, 1.12, 81],
    [48.28, 53.72, 0.7, 79],
  ]) {
    for (const side of [-1, 1]) {
      section(side === 1 ? [t, h, a, b] : [-h, -t, a, b], decor(id === 81 && side < 0 ? 88 : id), (u, v) => {
        const [x, y] = facing(side)(u, v)
        return [x, (id === 81 ? 0.49 : 0.3) + y * (id === 81 ? 0.5 : 0.69)]
      })
    }
  }
  for (const z of spans.flat()) {
    for (const [offset, radius] of [
      [-0.052, 0.025],
      [0, 0.07],
      [0.052, 0.025],
    ]) {
      section([-h, h, z + offset - 0.032, z + offset + 0.032], gilt, (u, v) => [u * 20, v], radius, 52, 1)
    }
  }
}
// Thin projected and recessed bands around the panelled doors and wainscot.
function rim(g, x, y, z, w, h, thickness) {
  const t = thickness
  for (const k of [-1, 1]) {
    box(g, x, y + (k * h) / 2, z, w + t, t, 0.044, gold)
    box(g, x, y + k * (h / 2 - t * 0.5), z + 0.019, w, t * 0.19, 0.015, glint)
    box(g, x + (k * w) / 2, y, z, t, h, 0.044, gold)
    box(g, x + k * (w / 2 - t * 0.5), y, z + 0.019, t * 0.2, h, 0.015, glint)
  }
}
function walls(g, decor, picture, gilt) {
  function print(p, id, x, y, z, w, h, rotation = 0) {
    const m = add(p, plane(w, h), decor(id), x, y, z)
    m.rotation.z = rotation
    return m
  }
  function base(p, width) {
    box(p, 0, 0.426, 0.098, width, 0.84, 0.169, wood)
    box(p, 0, 0.06, 0.142, width, 0.116, 0.145, shade)
    box(p, 0, 0.831, 0.137, width, 0.067, 0.159, gold)
    box(p, 0, 0.873, 0.128, width, 0.025, 0.183, glint)
    print(p, 130, 0, 0.447, 0.187, 0.455, width - 0.34, pi / 2)
    rim(p, 0, 0.447, 0.192, width - 0.32, 0.48, 0.031)
  }
  function pilaster(p, x) {
    box(p, x, 2.85, 0.092, 0.21, 5.7, 0.155, shade)
    for (const d of [-0.076, 0.076]) box(p, x + d, 2.87, 0.18, 0.048, 5.6, 0.057, gold)
    add(p, plane(0.104, 4.83), gilt, x, 3.29, 0.19)
    print(p, 128, x, 5.52, 0.214, 0.298, 0.333)
    print(p, 130, x, 3.145, 0.231, 0.165, 4.336)
    print(p, 125, x, 0.46, 0.198, 0.18, 0.68)
  }
  // Use the four photographed frame corners to compensate for the uphill view.
  function portrait(p, i) {
    const w = apollo[i]
    const { fw, fh, y, uv } = w
    base(p, fw + 0.36)
    box(p, 0, 3.22, 0.07, fw + 0.34, 4.66, 0.12, wood)
    for (const side of [-1, 1]) pilaster(p, side * (fw / 2 + 0.128))
    const ledge = y - fh / 2
    box(p, 0, ledge - 0.075, 0.18, fw + 0.31, 0.15, 0.206, gold)
    box(p, 0, ledge - 0.049, 0.242, fw + 0.314, 0.089, 0.175, 0xfde4b6)
    rim(p, 0, (ledge + 0.805) / 2, 0.143, fw - 0.345, ledge - 1.162, 0.062)
    for (const s of [-1, 1])
      print(p, 125, s * (fw / 2 - 0.052), (ledge + 0.8) / 2, 0.155, 0.185, ledge - 0.97)
    rim(p, 0, y, 0.19, fw + 0.029, fh + 0.025, 0.066)
    picture(i, (m) => {
      const face = patch(
        p,
        m,
        (a, b) => [(a - 0.5) * fw, y + (0.5 - b) * fh, 0.2],
        (a, b) => {
          const v = b / (1.27 - 0.27 * b)
          return [
            span(span(uv[0], uv[2], a), span(uv[4], uv[6], a), v) / 100,
            span(span(uv[1], uv[3], a), span(uv[5], uv[7], a), v) / 100,
          ]
        },
        8,
        18,
      )
      const vertices = face.geometry.attributes.uv
      const colors = []
      for (let j = 0; j < vertices.count; j++) {
        const u = vertices.getX(j),
          v = vertices.getY(j)
        const light =
          (0.86 + 0.16 * Math.sin(pi * u)) *
          (i === 15 || i === 12 || i === 29 ? 1 : 0.44 + 0.56 * T.MathUtils.smoothstep(v, 0.22, 0.46))
        colors.push(light, light, light)
      }
      face.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      m.vertexColors = true
      return face
    })
  }
  function window(p, w, full) {
    const bottom = full ? 0.08 : 0.89,
      top = full ? 4.79 : 5.44
    const y = (bottom + top) / 2,
      h = top - bottom
    const pane = plane(w - 0.21, h, 8, 12),
      colors = []
    for (let i = 0; i < pane.attributes.uv.count; i++) {
      const u = pane.attributes.uv.getX(i),
        v = pane.attributes.uv.getY(i)
      const fade = 0.89 + 0.42 * Math.min(1, 5 * Math.min(u, v, 1 - u, 1 - v))
      colors.push(fade * 1.13, fade * 1.06, fade * (0.88 + v * 0.15))
    }
    pane.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    add(p, pane, mat({ vertexColors: true }), 0, y, 0.055)
    for (const sign of [-1, 1]) {
      const x = sign * (w / 2 - 0.19)
      const shutter = group(p, x, y, 0.154, -sign * 1.18)
      box(shutter, 0, 0, 0, 0.36, h, 0.07, wood)
      print(shutter, 122, 0, 0, 0.041, 0.34, h * 0.987)
      box(p, sign * (w / 2 - 0.305), y, 0.324, 0.047, h, 0.062, glint)
    }
    box(p, 0, y, 0.075, 0.047, h, 0.048, 0xe9d7bd)
    for (let k = 1; k < 4; k++) box(p, 0, bottom + (k * h) / 4, 0.074, w - 0.35, 0.043, 0.044, 0xeedfc9)
    if (!full) {
      box(p, 0, 0.85, 0.134, w, 0.085, 0.399, 0xffedcc)
      print(p, 105, 0, 0.428, 0.094, w - 0.12, 0.792)
      for (const s of [-1, 1]) box(p, s * (w / 2 - 0.15), 0.423, 0.227, 0.092, 0.846, 0.156, gold)
    }
  }
  function lintel(p, width, y) {
    print(p, 105, 0, y - 0.06, 0.06, width, 0.96)
    print(p, 128, 0, y + 0.035, 0.09, 0.716, 0.75)
    box(p, 0, y - 0.479, 0.139, width, 0.092, 0.17, gold)
    const cap = new T.TorusGeometry(width * 0.652, 0.052, 7, 34, 1.66)
    add(p, cap, gilt, 0, y - 1.36, 0.187).rotation.z = (pi - 1.66) / 2
  }
  function bay(p, width, style) {
    box(p, 0, 2.89, 0.015, width, 5.78, 0.035, 0x936138)
    if (style === 'window') window(p, width, false)
    else if (style === 'door') {
      print(p, 118, 0, 2.31, 0.066, width - 0.178, 4.57)
      rim(p, 0, 2.31, 0.088, width - 0.17, 4.57, 0.098)
      lintel(p, width, 5.066)
    } else {
      print(p, 105, 0, 3.127, 0.065, width - 0.081, 4.47)
      rim(p, 0, 3.14, 0.081, width - 0.184, 4.46, 0.06)
      base(p, width)
    }
  }
  function cornice(p, len) {
    for (const [y, h, d, color] of [
      [5.57, 0.096, 0.315, gold],
      [5.645, 0.053, 0.33, glint],
      [5.79, 0.244, 0.29, gold],
      [5.934, 0.07, 0.41, glint],
      [5.996, 0.053, 0.402, shade],
    ])
      box(p, 0, y, d * 0.5, len, h, d, color)
    // Continuous carved floral frieze below the spring line
    patch(
      p,
      decor(87),
      (u, v) => [(u - 0.5) * len, 5.91 - 0.243 * v, 0.304],
      (u, v) => [(u * len) / 3.94, 0.89 + 0.106 * v],
      2,
      2,
    )
  }
  for (const side of [-1, 1]) {
    const seq = side < 0 ? sides.west : sides.east
    const section = group(g, side * 4.5, 0, 30, (-side * pi) / 2)
    cornice(section, 60)
    for (const [j, i] of seq.entries()) {
      const centre = stations[j],
        position = (z) => group(section, side * (z - 30), 0, 0)
      portrait(position(centre), i)
      const l = centre + apollo[i].fw / 2 + 0.172
      if (j < seq.length - 1) {
        const r = stations[j + 1] - apollo[seq[j + 1]].fw / 2 - 0.172
        bay(
          position((l + r) / 2),
          r - l,
          side > 0 ? 'window' : [0, 2, 5, 8, 10].includes(j) ? 'door' : 'panel',
        )
      }
      if (j === 0 || j === seq.length - 1) {
        const width = stations[0] - apollo[i].fw / 2 - 0.17
        print(position(j ? 60 - width / 2 : width / 2), 122, 0, 2.808, 0.077, width, 5.53)
      }
    }
  }
  for (const sign of [-1, 1]) {
    const p = group(g, 0, 0, sign < 0 ? 0 : 60, sign < 0 ? 0 : pi)
    cornice(p, 9)
    const seq = sign < 0 ? sides.north : sides.south
    portrait(group(p, 2.94 * sign, 0, 0), seq[0])
    portrait(group(p, -2.94 * sign, 0, 0), seq[1])
    for (const k of [-1, 1]) {
      for (const x of [1.59, 4.19]) {
        box(p, x * k, 2.755, 0.091, 0.526, 5.51, 0.16, wood)
        for (let j = -3; j <= 3; j++) box(p, x * k + j * 0.063, 2.725, 0.181, 0.032, 5.32, 0.035, 0xc3a77d)
        print(p, 128, x * k, 5.325, 0.218, 0.539, 0.485)
      }
    }
    if (sign > 0) window(p, 2.74, true)
    else box(p, 0, 5.2, 0.01, 2.71, 0.76, 0.36, wood)
    lintel(p, 2.74, 5.17)
  }
}
export function buildApollo(scene, texture) {
  const [x, z] = world(0, 0)
  const g = group(scene, x, 0, z, axis)
  const targets = new Map(),
    materials = new Map()
  const gilt = mat({ map: texture('/textures/gold.jpg'), side: T.DoubleSide })
  function decor(i) {
    if (!materials.has(i))
      materials.set(
        i,
        mat({
          map: texture('/textures/ap' + i + '.jpg'),
          color: new T.Color(1.36, 1.16, 0.928),
          side: T.DoubleSide,
        }),
      )
    return materials.get(i)
  }
  function picture(i, draw) {
    const highlight = [14, 17, 21, 22, 23, 28, 30, 31, 32, 33, 35, 38].includes(i) ? 1.73 : 1.07
    const id = 600 + i
    const face = draw(
      mat({
        map: texture('/art/' + id + 's.jpg'),
        color: new T.Color(highlight * 1.08, highlight, highlight * 0.941),
        side: T.DoubleSide,
      }),
    )
    face.userData.art = id
    targets.set(id, face)
  }
  walls(g, decor, picture, gilt)
  const gate = buildGate(g, texture)
  targets.set(gate.userData.art, gate)
  ceiling(g, decor, picture, gilt)
  batch(scene, [...materials.values(), gilt], 18)
  return targets
}
