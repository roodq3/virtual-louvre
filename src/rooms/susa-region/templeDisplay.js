import * as T from 'three'
import { group, box, add, plane, mat } from '../../core/scene.js'
import { templeShelves } from '../susa/susaTemple.js'
import { companions } from './accountGroups.js'
import { curls, curlShape } from './templeSolids.js'
import images from '../../catalog/caseImages.json' with { type: 'json' }

const steel = 0x33302b
// One cabinet with an off-centre spine. The large figure, tall stand
// and upper glass ledge are shared by the two views.
export function templeCabinet(root, c, texture, targets, mapped, glass) {
  const sign = c.back ? -1 : 1
  const shelves = templeShelves[Number(c.back)]
  const panelX = 0.215 * sign
  if (!c.back) {
    box(root, 0.215, 0.802, -0.29, 1.39, 1.058, 0.05, 0xb4ab9e)
    box(root, -0.72, 0.289, -0.255, 0.391, 0.032, 0.391, 0x665c51)
    box(root, -0.72, 0.6645, -0.255, 0.419, 0.719, 0.415, 0xbbae9d)
    for (const x of [-0.41, -0.1, 0.23, 0.57, 0.84]) box(root, x, 1.344, -0.29, 0.028, 0.027, 0.036, steel)
    const g = add(root, plane(1.417, 0.478), glass, 0.215, 1.364, -0.29)
    g.rotation.x = -Math.PI / 2
    for (const s of [-1, 1]) box(root, 0.215 + s * 0.708, 1.361, -0.29, 0.003, 0.008, 0.478, 0x477263)
  }
  box(root, 0.215 * sign, 1.361, -0.051, 1.417, 0.008, 0.003, 0x36584e)
  const sheet = add(
    root,
    plane(1.39, 1.058),
    mat({ color: c.back ? 0xd8cebf : 0xe0d6c4 }),
    panelX,
    0.802,
    -0.2645,
  )
  function overview(m) {
    m.userData = { cabinet: c, overview: true }
    targets.push(m)
  }
  overview(sheet)
  for (const x of [-0.376, 0.163, 0.298, 0.801]) {
    const seam = box(root, x * sign, 0.802, -0.264, 0.0025, 1.056, 0.0011, 0x7d7367)
    overview(seam)
  }
  // Extract narrow legend strips only, without any photographic exhibits.
  const labels = c.back
    ? [
        [-0.844, 1.092, 111, 198, 42, 155],
        [-0.221, 1.09, 535, 193, 58, 74],
        [0.38, 0.868, 977, 409, 30, 92],
      ]
    : [
        [-0.425, 1.13, 400, 477, 29, 120],
        [0.233, 1.108, 677, 474, 37, 135],
        [0.866, 1.077, 915, 473, 26, 177],
        [-0.425, 0.828, 402, 648, 24, 85],
      ]
  for (const [x, y, l, t, w, h] of labels) {
    const tab = add(
      root,
      mapped(0.073, 0.0022 * h, (u, v) => [l + w * u, t + h * v], c.imageHeight),
      mat({ map: texture(c.photo), color: 0xfff4e0 }),
      x,
      y,
      -0.263,
    )
    overview(tab)
  }
  function shelf(tier, left, right) {
    const h = shelves[tier],
      w = right - left,
      x = (right + left) / 2
    const pane = add(root, plane(w, 0.226), glass, x, h - 0.002, -0.15)
    pane.rotation.x = -Math.PI / 2
    box(root, x, h - 0.004, -0.037, w, 0.008, 0.003, 0x477267)
    for (const edge of [-1, 1]) {
      const sx = x + (edge * w) / 2
      box(root, sx, h - 0.004, -0.15, 0.003, 0.007, 0.226, 0x426354)
      box(root, sx - edge * 0.047, h - 0.016, -0.169, 0.007, 0.019, 0.19, 0x61594c)
      box(root, sx - edge * 0.047, h - 0.035, -0.248, 0.012, 0.065, 0.028, steel)
    }
  }
  if (c.back) {
    shelf(1, -0.884, 0.436)
    shelf(2, -0.18, 0.449)
    shelf(3, -0.888, -0.206)
  } else {
    shelf(1, -0.439, 0.232)
    shelf(2, 0.25, 0.862)
    shelf(3, -0.43, 0.174)
  }
  box(root, 0, 2.044, -0.007, 1.948, 0.117, 0.016, 0x303238)
  const plaque = mapped(0.44, 0.104, (u, v) => [154 + 197 * u, 22 + 18 * u + 60 * v], 1100)
  overview(add(root, plaque, mat({ map: texture('/rooms/susa-1.jpg') }), -0.725, 2.044, 0.002))
  // Small cylindrical luminaires along the inside lip of the metal rail.
  box(root, 0, 2.017, -0.049, 1.88, 0.026, 0.033, steel)
  const lens = mat({ color: 0xfff3cc })
  for (let n = 0; n < 20; n++) {
    const g = group(root, -0.9 + n * 0.094, 2.001, -0.049)
    g.rotation.x = 0.3
    add(g, new T.CylinderGeometry(0.011, 0.012, 0.026, 10), mat({ color: steel }))
    add(g, new T.CircleGeometry(0.009, 12), lens, 0, -0.0133, 0).rotation.x = Math.PI / 2
  }
}

function smallCurls(root, item, m, targets) {
  const [x, y, d] = item.shape.at
  const [w, h] = images[item.ark]
  for (const piece of curls.slice(1))
    curlShape(piece, (geometry, sample) => {
      const { uv, position: p } = geometry.attributes
      const coverage = []
      for (let i = 0; i < p.count; i++) {
        const [a, b, c] = sample(p.getX(i), p.getY(i), p.getZ(i))
        uv.setXY(
          i,
          0.5 + ((a - 100) * Math.max(w, h)) / w / 200,
          0.5 - ((b - 100) * Math.max(w, h)) / h / 200,
        )
        coverage.push(c)
      }
      geometry.setAttribute('coverage', new T.Float32BufferAttribute(coverage, 1))
      geometry.computeBoundingBox()
      const part = add(
        root,
        geometry,
        m.material,
        x + piece[0] / 100,
        y - geometry.boundingBox.min.y,
        -d + piece[2] / 100,
      )
      part.userData = { ...m.userData, companion: true }
      targets.push(part)
    })
}

export function templeSupport(root, item, m, targets, floor, shade, contact) {
  const {
    at: [x, y, d],
    size: [h, w, depth],
    form: f,
  } = item.shape
  const lift = f.lift || 0
  const width = w / 100
  if (y < 1.32 && x > -0.9 && x < 0.88) {
    add(root, plane(width * 1.8, h * 0.016), shade, x + 0.016, y + h * 0.003, -0.2628)
  }
  if (f.onBoard) {
    for (const s of [-1, 1]) {
      box(root, x + s * width * 0.3, y - 0.001, -0.247, 0.006, 0.003, 0.04, steel)
      box(root, x + s * width * 0.504, y + h * 0.006, -0.247, 0.004, 0.004, 0.039, steel)
    }
    return
  }
  const spot = add(root, plane(width * 1.6, depth * 0.018), contact, x + 0.005, floor + 0.001, -d - 0.004)
  spot.rotation.x = -Math.PI / 2
  if (f.temple === 'curls') smallCurls(root, item, m, targets)
  if (f.kind === 'roll') companions(root, item, m, targets, floor)
  if (!lift) return
  if (f.temple === 'stand') {
    const support = new T.MeshPhongMaterial({
      color: 0xe9f4ef,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
    add(root, new T.BoxGeometry(width * 0.95, lift * 0.8, width * 0.84), support, x, floor + lift * 0.4, -d)
    add(root, new T.CylinderGeometry(0.004, 0.004, lift * 0.3, 12), support, x, floor + 0.92 * lift, -d)
    return
  }
  const pillar = item.ark === 'cl010174508'
  const block = item.ark === 'cl010127983'
  const split = item.ark === 'cl010174499'
  const height = block ? lift : Math.min(lift, pillar ? 0.04 : width * 0.085)
  box(
    root,
    x,
    floor + height * 0.5,
    -d,
    Math.max(0.017, width * (pillar ? 1.23 : 0.98)),
    height,
    Math.max(0.018, depth * 0.011),
    steel,
  )
  if (block || height === lift) return
  const radius = pillar ? 0.009 : width > 0.07 ? 0.003 : 0.0015
  for (const u of split ? [-0.047, 0.047] : [0])
    add(
      root,
      new T.CylinderGeometry(radius, radius, lift - height + 0.005, 10),
      mat({ color: steel }),
      x + u,
      floor + (lift + height) / 2,
      -d,
    )
}
