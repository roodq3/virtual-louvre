import * as T from 'three'
import { unit as u } from '../../core/palace.js'
import { group, add, box, post, plane, mat, label } from '../../core/scene.js'

export function provencalRooms(scene, cuts) {
  // The opening alternates between the south (832) and north (833)
  // ends of the partitions. Keep the barriers inside the solid sections.
  for (const [x, z, dir, length] of [
    [638.5, 157.16, 1, 3.35],
    [626.7, 162.55, 1, 3.61],
    [624.1, 148.35, -1, 3.94],
  ]) {
    const wall = group(scene, x * u, 0, z * u, (dir * Math.PI) / 2)
    const span = length / 2
    for (const k of [-1, 1]) {
      for (const d of [0.15, 0.88]) post(wall, k * span, 0.27, d, 0.012, 0.54, 0x958c83)
      post(wall, k * span, 0.54, 0.515, 0.015, 0.73, 0x888076).rotation.x = Math.PI / 2
      post(wall, k * span * 0.34, 0.27, 0.88, 0.012, 0.54, 0x918981)
    }
    post(wall, 0, 0.54, 0.88, 0.016, length, 0x88837f).rotation.z = Math.PI / 2
    if (x === 624.1) post(wall, 0, 0.55, 0.876, 0.006, length, 0xe6e7eb).rotation.z = Math.PI / 2
    cuts.push([x * u + 0.436 * dir, z * u, 0.452, span])
    for (const k of [-1, 1]) box(wall, k * length * 0.28, 2.9, 0.02, 0.0047, 1.65, 0.009, 0x86837c)
  }
  const x = 644.15 * u,
    z = 162.125 * u
  const casework = group(scene, x, 0, z, Math.PI / 2)
  cuts.push([x, z, 0.29, 0.773])
  for (const d of [-1, 1]) {
    box(casework, 0.69 * d, 0.54, 0, 0.124, 1.08, 0.535, 0xb98a5a)
    box(casework, 0.69 * d, 0.023, 0, 0.13, 0.046, 0.54, 0x332417)
  }
  box(casework, 0, 1.027, 0, 1.55, 0.137, 0.548, 0xb99163)
  box(casework, 0, 1.109, 0, 1.55, 0.027, 0.551, 0x322f2c)
  for (const k of [-1, 1]) {
    for (const a of [-1, 1]) {
      post(casework, 0.276 * k + a * 0.174, 1.145, 0, 0.009, 0.071, 0x403a30)
      box(casework, 0.755 * k, 1.408, a * 0.249, 0.005, 0.577, 0.005, 0x97a4a5)
    }
    box(casework, 0, 1.698, k * 0.249, 1.51, 0.007, 0.006, 0x89a0a1)
  }
  const glass = mat({
    color: 0xb7e0ee,
    transparent: true,
    opacity: 0.057,
    depthWrite: false,
    side: T.DoubleSide,
  })
  add(casework, new T.BoxGeometry(1.516, 0.582, 0.502), glass, 0, 1.41, 0)
  // Low white ceilings and continuous track at the edges.
  for (const [l, h, t, b] of [
    [615.38, 625.83, 138.5, 158.55],
    [625.82, 638.48, 153.65, 166.29],
    [638.44, 650.63, 151.62, 166.29],
  ]) {
    const room = group(scene, (u * (l + h)) / 2, 0, (u * (t + b)) / 2),
      w = (h - l) * u,
      d = (b - t) * u
    box(room, 0, 3.89, 0, w + 0.022, 0.12, d + 0.004, 0xf6f4ee)
    for (const k of [-1, 1]) {
      box(room, 0, 3.8, (d / 2 - 0.092) * k, w, 0.065, 0.065, 0x353435)
      box(room, (w / 2 - 0.09) * k, 3.8, 0, 0.065, 0.065, d, 0x353435)
    }
  }
  for (const [x, z, w] of [
    [638.53, 157.22, 4.54],
    [626.73, 162.51, 4.87],
    [624.08, 148.2, 6.86],
  ]) {
    const d = x === 624.08 ? -1 : 1
    box(scene, x * u + d * 0.07, 0.106, z * u, 0.06, 0.214, w, 0xd1c7ba)
    box(scene, x * u + d * 0.073, 0.236, z * u, 0.071, 0.04, w, 0xeee8d9)
    box(scene, x * u + d * 0.052, 3.78, z * u, 0.094, 0.078, w, 0x292726)
  }
}

export function walnutPanel(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  box(g, 0, 0, 0, w.fw, w.fh, 0.034, 0x352721)
  return ['', 'r'].map((suffix, i) => {
    const surface = add(
      g,
      plane(w.width, w.height),
      mat({ map: texture('/art/' + w.id + suffix + 's.jpg') }),
      0,
      0,
      i ? -0.018 : 0.018,
      i * Math.PI,
    )
    surface.userData.art = w.id
    surface.userData.verso = !!i
    return surface
  })
}

export function boulbon(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  const { width, height } = w
  const arch = new T.Shape()
  const h = height / 2,
    r = width / 2
  arch.moveTo(-r, -h)
  arch.lineTo(r, -h)
  arch.lineTo(r, h - 0.225)
  arch.quadraticCurveTo(0, h + 0.214, -r, h - 0.225)
  arch.closePath()
  const frame = new T.ExtrudeGeometry(arch, {
    depth: 0.09,
    bevelSize: 0.04,
    bevelThickness: 0.017,
    bevelSegments: 4,
    curveSegments: 48,
  })
  add(g, frame, mat({ color: 0x33231e }), 0, 0, 0.013)
  const face = new T.ShapeGeometry(arch, 48)
  const { position, uv } = face.attributes
  for (let j = 0; j < position.count; j++)
    uv.setXY(j, 0.5 + (0.98 * position.getX(j)) / width, 0.5 + (0.977 * position.getY(j)) / height)
  const work = add(g, face, mat({ map: tex }), 0, 0, 0.125)
  work.userData.art = w.id
  label(g, w)
  return work
}
