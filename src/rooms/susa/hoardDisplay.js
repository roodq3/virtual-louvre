import * as T from 'three'
import { group, box, add, plane, mat } from '../../core/scene.js'
import { hoardShelves } from './susaHoard.js'
import { companions } from '../susa-region/accountGroups.js'
const steel = 0x35332f
// The pillar, divider, lamps and long upper shelf belong to a single vitrine.
export function hoardCabinet(root, c, texture, targets, mapped, glass) {
  const side = c.back ? -1 : 1
  const levels = hoardShelves[Number(c.back)]
  function target(m) {
    m.userData = { cabinet: c, overview: true }
    targets.push(m)
  }
  if (!c.back) {
    box(root, -0.23, 0.799, -0.32, 1.49, 1.052, 0.05, 0x998e7c)
    box(root, 0.763, 0.29, -0.315, 0.41, 0.034, 0.414, 0x514a42)
    box(root, 0.763, 0.6665, -0.315, 0.441, 0.719, 0.445, 0xb7a897)
    const pane = add(root, plane(1.513, 0.53), glass, -0.23, 1.361, -0.32)
    pane.rotation.x = -Math.PI / 2
    for (const x of [-0.987, 0.527]) box(root, x, 1.358, -0.32, 0.004, 0.008, 0.53, 0x457467)
    for (const x of [-0.94, -0.56, -0.25, 0.11, 0.48]) box(root, x, 1.339, -0.32, 0.027, 0.028, 0.044, steel)
  }
  box(root, -0.23 * side, 1.358, -0.055, 1.514, 0.008, 0.003, 0x416459)
  target(add(root, plane(1.49, 1.052), mat({ color: 0xe1d5c0 }), -0.23 * side, 0.799, -0.2946))
  for (const x of [-0.852, -0.295, -0.156, 0.404])
    target(box(root, x * side, 0.8, -0.294, 0.003, 1.048, 0.001, 0x675d50))
  // Narrow printed legends from the two photographs, cropped short of the artefacts.
  const labels = c.back
    ? [
        [-0.451, 1.187, 109, 145, 29, 81],
        [0.247, 1.171, 383, 136, 45, 119],
        [0.915, 1.184, 664, 130, 36, 83],
      ]
    : [
        [-0.917, 1.133, 67, 178, 17, 83],
        [-0.225, 1.124, 279, 172, 27, 104],
        [0.455, 1.107, 516, 171, 23, 141],
      ]
  for (const [x, y, l, t, w, h] of labels) {
    const label = mapped(
      0.091,
      2 * (1.312 - y),
      (u, v) => [((l + w * u) * 10) / 7, ((t + h * v) * 10) / 7],
      c.imageHeight,
    )
    target(add(root, label, mat({ map: texture(c.photo), color: 0xfff6e6 }), x, y, -0.293))
  }
  function shelf(tier, l, r) {
    const y = levels[tier],
      x = (l + r) / 2,
      w = r - l
    const m = add(root, plane(w, 0.266), glass, x, y - 0.003, -0.16)
    m.rotation.x = -Math.PI / 2
    box(root, x, y - 0.004, -0.027, w, 0.008, 0.003, 0x446858)
    for (const edge of [-1, 1]) {
      const k = x + (edge * w) / 2
      box(root, k, y - 0.004, -0.16, 0.004, 0.008, 0.266, 0x486658)
      const sx = k - edge * 0.054
      box(root, sx, y - 0.016, -0.175, 0.007, 0.022, 0.239, steel)
      box(root, sx, y - 0.041, -0.287, 0.008, 0.068, 0.017, steel)
      box(root, sx, y - 0.032, -0.245, 0.006, 0.009, 0.088, 0x857867).rotation.x = 0.42
    }
  }
  if (c.back) {
    shelf(0, -0.467, 0.253)
    shelf(1, 0.291, 0.948)
    shelf(2, -0.49, 0.257)
  } else {
    shelf(0, -0.231, 0.469)
    shelf(1, -0.946, -0.268)
    shelf(2, -0.237, 0.474)
  }
  box(root, 0, 2.044, -0.007, 2.016, 0.113, 0.016, 0x28292a)
  const banner = mapped(0.64, 0.101, (u, v) => [128 + 219 * u, 518 - 42 * u + 42 * v], 1650)
  target(add(root, banner, mat({ map: texture('/rooms/susa-2.jpg') }), -0.673, 2.044, 0.002))
  box(root, 0, 2.017, -0.053, 1.96, 0.023, 0.032, steel)
  const lens = mat({ color: 0xfff2cd })
  for (let n = 0; n < 21; n++) {
    const spot = group(root, -0.946 + n * 0.0946, 2, -0.053)
    spot.rotation.x = 0.27
    add(spot, new T.CylinderGeometry(0.01, 0.012, 0.023, 12), mat({ color: steel }))
    add(spot, new T.CircleGeometry(0.009, 12), lens, 0, -0.0119, 0).rotation.x = Math.PI / 2
  }
}

export function hoardSupport(root, item, m, targets, floor, shade, contact) {
  const {
    at: [x, y, d],
    size: [h, w, depth],
    form: f,
  } = item.shape
  const width = w / 100
  if (y < 1.32 && x < 0.94 && x > -0.935) {
    const drop = f.onBoard ? 0.005 : 0.024
    add(root, plane(width * 1.71, h * 0.017), shade, x + 0.012, y + h * 0.004 - drop, -0.292)
  }
  if (f.onBoard) {
    const pins = w < 9 ? [0] : [-0.27, 0.27]
    for (const v of pins) {
      const gap = 0.296 - d + depth * 0.003
      box(root, x + v * width, y - 0.001, -0.296 + gap / 2, 0.005, 0.003, gap, steel)
      box(root, x + v * width, y + 0.003, -0.296 + gap, 0.005, 0.009, 0.002, steel)
    }
    return
  }
  if (f.no === 69 || f.no === 32) return
  const spot = add(root, plane(width * 1.5, depth * 0.016), contact, x + 0.003, floor + 0.0008, -d - 0.002)
  spot.rotation.x = -Math.PI / 2
  if (f.kind === 'roll') companions(root, item, m, targets, floor)
  if (!f.lift) return
  if (f.no === 64) {
    box(root, x, floor + 0.0024, -d, 0.083, 0.0048, 0.096, 0x664930)
    return
  }
  box(root, x, floor + 0.001, -d, Math.max(0.026, width * 0.606), 0.002, 0.026, steel)
  box(root, x, (floor + y) / 2, -d, 0.0019, y - floor + 0.002, 0.0019, steel)
}
