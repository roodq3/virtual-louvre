import * as T from 'three'
import { add, box, mat, plane, post } from '../../core/scene.js'
import { burialShelves } from './susaBurial.js'

const steel = 0x383633
const top = 1.56
const spine = 0.848
const block = 0.66
const boardFace = (c) => c.depth / 2 - 0.015
const halfPi = Math.PI / 2

// The upper and lower faces in the two photographs are lit by the same rails.
// Shade the narrow contact band of each bracket and the reflected pool under
// each glass edge in the colour of the backing, independent of the viewing ray.
function backing(shelves) {
  const height = top - shelves[0]
  const g = new T.PlaneGeometry(spine, height, 48, 104)
  const p = g.attributes.position
  const base = new T.Color(0xe1d7c6)
  const colour = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i) + (top + shelves[0]) / 2
    let light = 0.86 + 0.15 * (y - 0.92) + 0.036 * Math.cos(x * 13)
    for (const shelf of shelves.slice(2)) {
      const v = y - shelf
      light -= 0.15 * Math.exp(-Math.abs(v + 0.018) * 23)
      light -= 0.21 * Math.exp(-1100 * ((Math.abs(x) - 0.32) ** 2 + (v + 0.036) ** 2))
      light += 0.07 * Math.exp(-440 * (v - 0.049) ** 2)
    }
    const foot = Math.abs(x) < block / 2 ? shelves[1] : shelves[0]
    light *= 1 - 0.41 * Math.exp(-22 * Math.abs(y - foot))
    colour.push(light * base.r, light * base.g, light * base.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  return g
}

// These are crops of the printed strips, in the undistorted display copies.
// In the close-up of the south shelves the distant caption belongs to case 1.
// Both top rails therefore take their title from their own full-case image.
function legends(root, c, texture, mapped, target) {
  const back = c.back
  const face = boardFace(c)
  const caption = mat({
    map: texture(back ? '/rooms/susa-3-south.jpg' : '/rooms/susa-3.jpg'),
    color: 0xfff8ed,
  })
  const header = mapped(
    c.width - 0.061,
    0.104,
    (u, v) => {
      if (back) return [((119 + 1244 * u) * 1100) / 1460, ((612 - 17 * u + 62 * v) * 1100) / 1460]
      // Projective foreshortening of the north end of Rama's P5280659.
      const t = u / (0.62 + 0.38 * u)
      return [((303 + 996 * t) * 1100) / 1400, ((362 + 202 * t + (91 - 35 * t) * v) * 1100) / 1400]
    },
    back ? (1100 * 2200) / 1460 : 1650,
  )
  box(root, 0, 2.044, -0.008, c.width - 0.026, 0.115, 0.017, 0x2b2a2b)
  target(add(root, header, caption, 0, 2.044, 0.0016))
  const legend = back ? mat({ map: texture('/rooms/susa-3-shelves.jpg'), color: 0xfff6e9 }) : caption
  const scale = 1100 / (back ? 730 : 1400)
  // Only unobstructed parts of the upright legends. All vessels are solids.
  const labels = back
    ? [
        [-0.374, 1.49, 0.084, 0.091, 52, 102, 63, 51],
        [-0.388, 1.297, 0.053, 0.067, 58, 231, 45, 36],
        [-0.374, 1.019, 0.082, 0.103, 65, 456, 60, 63],
        [-0.374, 0.739, 0.083, 0.172, 76, 630, 55, 110],
        [0.374, 0.729, 0.084, 0.185, 590, 638, 50, 124],
      ]
    : [
        [-0.375, 1.477, 0.081, 0.122, 515, 901, 48, 76],
        [-0.375, 0.883, 0.081, 0.424, 517, 1214, 46, 247],
        [0.375, 1.033, 0.082, 0.133, 875, 1194, 34, 68],
      ]
  for (const [x, y, w, h, a, b, l, r] of labels) {
    const g = mapped(w, h, (u, v) => [(a + l * u) * scale, (b + r * v) * scale], back ? 1100 * scale : 1650)
    target(add(root, g, legend, x, y, -face + 0.0019))
  }
}

function rail(root, width) {
  const length = width - 0.126
  box(root, 0, 2.028, -0.061, length + 0.058, 0.027, 0.039, steel)
  box(root, 0, 2.015, -0.061, length + 0.032, 0.003, 0.022, 0x817765)
  for (let i = 0; i < 21; i++) {
    const x = length * (i / 20 - 0.5)
    const tilt = 0.26
    post(root, x, 2.001, -0.065, 0.011, 0.028, steel).rotation.x = tilt
    post(root, x, 1.987, -0.069, 0.0087, 0.002, 0xffebbb).rotation.x = tilt
  }
}

function shelves(root, c, glass, levels) {
  const edge = mat({ color: 0x32564d, opacity: 0.78, transparent: true, depthWrite: false })
  const rear = boardFace(c) - 0.002
  const front = c.back ? 0.062 : 0.03
  const span = rear - front
  const centre = -(front + rear) / 2
  for (const y of levels.slice(2)) {
    add(root, plane(0.847, span), glass, 0, y - 0.003, centre).rotation.x = -halfPi
    add(root, new T.BoxGeometry(0.847, 0.007, 0.003), edge, 0, y - 0.0035, -front)
    for (const sign of [-1, 1]) {
      const x = sign * 0.322
      add(root, new T.BoxGeometry(0.003, 0.007, span), edge, sign * 0.422, y - 0.0035, centre)
      box(root, x, y - 0.01, centre - 0.013, 0.007, 0.012, span - 0.026, steel)
      box(root, x, y - 0.026, -rear + 0.009, 0.009, 0.047, 0.017, 0x48443e)
      box(root, x, y - 0.029, -rear + 0.046, 0.005, 0.007, 0.087, 0x7c766d).rotation.x = -0.41
    }
  }
}

export function burialCabinet(root, c, texture, targets, mapped, glass) {
  const levels = burialShelves[Number(c.back)]
  const [base, plinth] = levels
  const centre = -c.depth / 2
  const face = boardFace(c)
  const target = (mesh) => {
    mesh.userData = { cabinet: c, overview: true }
    targets.push(mesh)
  }
  if (!c.back) {
    // A stepped pedestal supports both large end jars, the pins on the
    // north and the tools on the south. Only one solid core and partition.
    box(root, 0, 0.281, centre, c.width - 0.099, 0.017, c.depth - 0.096, 0x615b53)
    box(root, 0, (0.289 + base) / 2, centre, c.width - 0.073, base - 0.289, c.depth - 0.057, 0xb7ab9c)
    box(root, 0, (base + plinth) / 2, centre, block, plinth - base, c.depth - 0.05, 0xb4a898)
    box(root, 0, (base + top) / 2, centre, spine, top - base, 0.03, 0xb9ad9c)
  }
  target(add(root, backing(levels), mat({ vertexColors: true }), 0, (base + top) / 2, -face + 0.0006))
  const seams = mat({ color: 0x544f47 })
  for (const sign of [-1, 1]) {
    const x = 0.322 * sign
    target(add(root, plane(0.003, top - plinth), seams, x, (plinth + top) / 2, -face + 0.0011))
    box(root, sign * (block / 2 + 0.001), 0.334, -0.028, 0.002, base - 0.29, 0.003, 0x675d51)
  }
  target(add(root, plane(block, plinth - 0.291), mat({ color: 0xb7ab9e }), 0, (plinth + 0.291) / 2, -0.0244))
  shelves(root, c, glass, levels)
  legends(root, c, texture, mapped, target)
  rail(root, c.width)
}
// Trim the shadow domain at each physical support; retain the original
// soft falloff where the cast continues to the edge of the glass.
function shadowPatch(root, material, x, y, w, h, bounds, at, horizontal = false) {
  const l = Math.max(bounds[0], x - w / 2)
  const r = Math.min(bounds[1], x + w / 2)
  const low = Math.max(bounds[2], y - h / 2)
  const high = Math.min(bounds[3], y + h / 2)
  if (r <= l || high <= low) return
  const g = plane(r - l, high - low)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, 0.5 + (l + (r - l) * uv.getX(i) - x) / w, 0.5 + (low + (high - low) * uv.getY(i) - y) / h)
  }
  const cx = (r + l) / 2
  const cy = (high + low) / 2
  if (horizontal) add(root, g, material, cx, at, -cy).rotation.x = -halfPi
  else add(root, g, material, cx, cy, -at)
}

function arrowStand(root, item, x, z, base, height) {
  const n = item.shape.form.no
  const left = n === 20877 || n === 20876
  const partner = { 20877: 20874, 20874: 20877, 20876: 20875, 20875: 20876 }[n]
  const other = item.cabinet.items.find((o) => o.shape.form.no === partner)
  if (left || !other) {
    const [next, , d] = other?.shape.at || [x, height, -z]
    box(
      root,
      (x + next) / 2,
      base + 0.0016,
      (z - d) / 2,
      Math.abs(next - x) + 0.031,
      0.0032,
      Math.abs(z + d) + 0.024,
      steel,
    )
  }
  post(root, x, base + height / 2, z, 0.0009, height + 0.002, steel)
}

// Foot radii and axes correspond to the vessels rather than their spouts.
const foot = {
  376: [-0.0205, 0.0259],
  13828: [0, 0.0127],
  13830: [0, 0.00515],
  2842: [0, 0.0161],
}
function cradle(root, x, z, base, radius, lift) {
  const wire = 0.001
  const rim = radius + wire
  const ring = new T.TorusGeometry(rim, wire, 6, 28)
  add(root, ring, mat({ color: steel }), x, base + lift, z).rotation.x = halfPi
  for (let i = 0; i < 3; i++) {
    const theta = (i / 3) * 2 * Math.PI
    const a = Math.sin(theta)
    const b = Math.cos(theta)
    post(root, x + rim * a, base + lift / 2, z + rim * b, wire, lift + wire, steel)
    const clip = box(root, x + radius * a, base + lift - wire, z + radius * b, 0.002, 0.002, 0.007, steel)
    clip.rotation.y = theta
  }
}

export function burialSupport(root, item, m, targets, floor, shade, contact) {
  const {
    at: [x, y, d],
    size,
    form,
    tier,
  } = item.shape
  const c = item.cabinet
  const [h, w, depth] = size.map((v) => v / 100)
  const board = boardFace(c)
  const lift = y - floor
  const n = form.no
  const hook = n === 6626 || n === 14264
  if (tier > 0 && h > 0.018) {
    const upper = tier === 1 ? burialShelves[Number(c.back)][2] : top
    const fall = hook ? 0.006 : 0.034
    shadowPatch(
      root,
      shade,
      x + fall / 2,
      y + h * 0.43 - fall,
      w * 1.8,
      h * 1.68,
      [-spine / 2, spine / 2, floor, upper],
      board - 0.0025,
    )
  }
  if (hook) {
    // The two necklaces are hung from the panel rather than propped on rods.
    for (const side of [-1, 1]) {
      const u = x + side * w * 0.42
      const v = y + h - (n === 6626 ? 0.011 : 0.003)
      const reach = board - d + depth / 2
      post(root, u, v, -board + reach / 2, 0.0013, reach, steel).rotation.x = halfPi
      post(root, u, v, -board + reach, 0.0028, 0.003, 0x6e634c).rotation.x = halfPi
    }
    return
  }
  const limit = tier === 0 ? c.width / 2 - 0.037 : tier === 1 ? block / 2 : spine / 2
  const near = tier === 0 ? 0.029 : tier === 1 ? 0.025 : c.back ? 0.062 : 0.03
  const far = tier === 0 ? c.depth - 0.029 : board
  const dx = foot[n]?.[0] || 0
  const factor = lift > 0 ? 0.91 : h > 0.14 ? 1.22 : 1.45
  shadowPatch(
    root,
    lift > 0 ? shade : contact,
    x + dx,
    d + 0.001,
    w * factor,
    depth * factor,
    [-limit, limit, near, far],
    floor + 0.0006,
    true,
  )
  // The first two wheel nails stand upright on small square plates.
  if (n === 15557) {
    for (const offset of [-0.09707, -0.07057]) {
      box(root, x + offset, floor + 0.0005, -d + 0.03054, 0.015, 0.001, 0.015, steel)
    }
  }
  if (lift < 0.0001) return
  if (form.burial === 'rock') {
    arrowStand(root, item, x, -d, floor, lift)
  } else if (foot[n]) {
    cradle(root, x + dx, -d, floor, foot[n][1], lift)
  } else if (n === 2744 || n === 6809) {
    const mace = n === 2744
    const u = mace ? x : x - 0.386 * w
    const width = mace ? 0.052 : 0.098
    box(root, mace ? x : u + 0.032, floor + 0.002, -d, width, 0.004, 0.062, steel)
    post(root, u, floor + lift / 2, -d, mace ? 0.003 : 0.002, lift + 0.004, steel)
    if (mace) post(root, u, y - 0.001, -d, 0.0115, 0.002, steel)
  }
}
