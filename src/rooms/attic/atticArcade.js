import * as T from 'three'
import { add, group, box, plane, mat, batch } from '../../core/scene.js'
import { unit } from '../../core/palace.js'
import { finish } from './atticFinish.js'

// Transverse galleries on niveau0.svg. For each: room, west/east wall
// faces, north/south edge of the western opening, end of the apron.
// Gallery 339 has an extra southern opening to room 344.
export const bays = [
  [343, 753.1, 763.9, 339.1, 347.3, 752.1],
  [342, 765.5, 774.7, 340.7, 347.3, 763.9],
  [341, 776.3, 785.7, 340.7, 347.3, 774.7],
  [340, 787.1, 799.3, 340.7, 347.3, 785.7],
  [339, 800.9, 811.3, 340.7, 347.3, 799.3],
]
const x = (v) => (v - 718.1) * unit,
  z = (v) => (v - 339.1) * unit
const north = z(334.7),
  south = z(351.7),
  spring = 4.47
const pi = Math.PI
function cap(parent, m, c, d, w, sign) {
  const g = group(parent, c, 0, d, (sign * pi) / 2)
  for (const [y, h, a, color] of [
    [3.954, 0.063, 0.12, 0x6b4c38],
    [4.113, 0.258, 0.121, 0x796148],
    [4.263, 0.044, 0.15, 0xad8b60],
    [4.31, 0.051, 0.208, 0x705137],
    [4.393, 0.119, 0.256, 0x997c57],
    [4.47, 0.048, 0.307, 0xd4b389],
  ]) {
    box(g, 0, y, a / 2, w, h, a, color)
  }
  add(g, plane(w, 0.252), m.frieze, 0, 4.114, 0.124)
}
function doorway(p, m, l, r, a, b) {
  const mid = (a + b) / 2,
    radius = (b - a) * 0.5
  const depth = r - l
  const arch = new T.Shape()
  arch.moveTo(-radius, 0)
  arch.absarc(0, 0, radius, pi, 0, true)
  arch.lineTo(radius, 4.3)
  arch.lineTo(-radius, 4.3)
  arch.closePath()
  const g = new T.ExtrudeGeometry(arch, { depth, curveSegments: 42, bevelEnabled: false })
  g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
  add(p, g, m.vault, l, spring, mid, pi / 2)
  for (const [u, side] of [
    [l, -1],
    [r, 1],
  ]) {
    for (const [offset, spread, thick, hue] of [
      [0, 0.123, 0.072, m.fillet],
      [0.123, 0.038, 0.114, m.rim],
      [0.161, 0.091, 0.094, m.fillet],
      [0.252, 0.028, 0.127, m.rim],
    ]) {
      const ring = new T.RingGeometry(radius + offset, radius + offset + spread, 64, 1, 0, pi)
      add(p, ring, hue, u + side * thick, spring, mid, pi / 2)
    }
    for (const [v1, v2] of [
      [north, a],
      [b, south],
    ]) {
      const span = v2 - v1,
        cz = (v1 + v2) / 2
      add(p, plane(span, 4.08), m.stone, u + side * 0.083, 2.04, cz, pi / 2)
      add(p, plane(span, 4.35), m.vault, u + side * 0.006, 6.635, cz, pi / 2)
      cap(p, m, u + side * 0.086, cz, span, side)
      const sign = v2 === a ? 1 : -1
      add(p, plane(depth + 0.168, 4.47), m.stone, (l + r) / 2, spring / 2, sign > 0 ? a + 0.044 : b - 0.044)
    }
  }
}
function windowBay(g, m, width) {
  const w = Math.min(2.72, width * 0.45)
  const p = group(g, 0, 0, north + 0.137)
  for (const sign of [-1, 1]) {
    const span = (width - w) / 2
    const center = (sign * (w + span)) / 2
    box(p, center, 2.024, 0.048, span, 4.048, 0.112, 0x9c8b77)
    add(p, plane(span, 4.03), m.stone, center, 2.015, 0.106)
    box(p, sign * (w / 2 + 0.094), 2.266, 0.118, 0.224, 4.532, 0.342, 0xcfc1aa)
    box(p, sign * (w / 2 + 0.084), 0.411, 0.13, 0.29, 0.82, 0.384, 0x686056)
  }
  add(p, plane(w, 5.82), m.sky, 0, 3.215, 0.026)
  for (let i = -1; i <= 1; i++) box(p, (i * w) / 4, 3.21, 0.056, 0.034, 5.83, 0.05, 0xd7d2bf)
  for (let i = 0; i < 7; i++) box(p, 0, 0.31 + i * 0.97, 0.062, w, 0.034, 0.048, 0xcac5b4)
  box(p, 0, 0.15, 0.155, w, 0.3, 0.36, 0x786659)
}
// Intersect the transverse barrel with the two springing door arches.
// At 343 the opening from 346 is wider and offset relative to 342.
// Keep an allowance above the mouldings so the ribs remain in view.
function crossVault(w, west, east) {
  const nx = 72,
    nz = 92
  const vault = new T.PlaneGeometry(w, south - north, nx, nz)
  const { position } = vault.attributes
  for (let i = 0; i < position.count; i++) {
    const t = position.getX(i) / w
    const x = w * 0.5 * Math.sin(t * pi)
    const z = position.getY(i) + (north + south) * 0.5
    const end = x < 0 ? west : east
    const crown = end ? Math.sqrt(Math.max(0, (end[1] + 0.364) ** 2 - (z - end[0]) ** 2)) : 0
    const transverse = 0.5 * w * Math.cos(t * pi)
    position.setXYZ(i, x, spring + Math.max(transverse, crown), z)
  }
  vault.computeVertexNormals()
  return vault
}
export function arcade(scene, p, tex, materials) {
  const m = {
    ...materials,
    sky: mat({ color: 0xe0f0ff }),
    rim: mat({ color: 0x76593c, side: T.DoubleSide }),
    fillet: mat({ color: 0xb89b77, side: T.DoubleSide }),
    metal: mat({ color: 0x65574b }),
  }
  const back = group(p, 0, 0, 0)
  for (const [number, west, east, start, end, prev] of bays) {
    const l = x(west),
      r = x(east),
      w = r - l
    doorway(back, m, x(prev), l, z(start), z(end))
    const g = group(back, (r + l) / 2, 0, 0)
    const mouth = [z(344), 2.145]
    const arch = crossVault(w, number === 343 ? [2.665, 2.665] : mouth, number === 339 ? null : mouth)
    add(g, arch, m.vault)
    add(g, plane(w + 0.08, 8.61), m.stone, 0, 4.305, north + 0.092)
    windowBay(g, m, w)
    if (number === 339) {
      const material = finish(tex, 'stone')
      material.defines.LAGIDE = 1
      material.uniforms.axis = { value: (l + r) * 0.5 }
      material.uniforms.breccia = { value: tex('/rooms/pergamon339.jpg', 2200) }
      // The solid pier on niveau0.svg (804.1–807.7) separates two
      // passages to room 344. Carry the arch intrados over both paths.
      const head = group(g, -0.13, 0, south - 0.096, pi)
      const pier = 3.6 * unit
      cap(head, m, 0, 0, pier, 0)
      add(head, plane(pier, 3.975), material, 0, 1.9875, 0)
      add(head, plane(pier, 4.26), m.vault, 0, 6.6, 0)
      for (const side of [-1, 1]) {
        box(head, side * 1.146, 1.985, 0.014, 0.049, 3.956, 0.028, 0x634c3f)
        add(head, plane(1.035, 3.975), material, side * 1.169, 1.9875, -0.511, pi / 2)
      }
      for (const [c, radius] of [
        [-2.34, 1.04],
        [2.21, 1.17],
      ]) {
        const intrados = new T.CylinderGeometry(radius, radius, 1.19, 60, 1, true, -pi / 2, pi)
        add(g, intrados, m.vault, c, spring, south + 0.468).rotation.x = -pi / 2
        const upper = new T.Shape()
        upper.moveTo(-radius, 0)
        upper.absarc(0, 0, radius, pi, 0, true)
        upper.lineTo(radius, 4.24)
        upper.lineTo(-radius, 4.24)
        upper.closePath()
        for (const face of [south - 0.091, south + 1.056]) {
          add(g, new T.ShapeGeometry(upper, 36), m.vault, c, spring, face)
          for (const [offset, d, shade] of [
            [0, 0.078, m.fillet],
            [0.078, 0.031, m.rim],
            [0.109, 0.018, m.fillet],
          ]) {
            add(
              g,
              new T.RingGeometry(radius + offset, radius + offset + d, 60, 1, 0, pi),
              shade,
              c,
              spring,
              face + (face < south ? -1 : 1) * (0.014 + offset * 0.1),
            )
          }
        }
      }
      add(g, plane(2.715, 3.95), material, -w * 0.5 + 0.089, 1.975, south - 1.3575, pi / 2)
      add(g, plane(south - north, 8.61), material, w / 2 - 0.08, 4.305, (north + south) / 2, pi / 2)
      cap(g, m, w / 2 - 0.095, (north + south) / 2, south - north, -1)
    } else if (number === 340) {
      const material = finish(tex, 'stone')
      material.defines.PERGAMON = 1
      material.uniforms.axis = { value: (l + r) * 0.5 }
      material.uniforms.breccia = { value: tex('/rooms/aigai340.jpg', 2200) }
      const panel = group(g, 0, 0, south - 0.091, Math.PI)
      add(panel, plane(w + 0.08, 8.61), material, 0, 4.305, 0)
      // Central cornice and two blind arches in the wall of AD100459.
      for (const [c, d] of [
        [0, 2.79],
        [-3.698, 0.534],
        [3.698, 0.534],
      ]) {
        add(panel, plane(d, 3.951), material, c, 1.982, 0.076)
        cap(panel, m, c, 0.071, d, 0)
      }
      for (const sign of [-1, 1]) {
        const c = sign * 2.413
        const ring = new T.RingGeometry(1.019, 1.156, 64, 1, 0, pi)
        add(panel, ring, m.fillet, c, 4.457, 0.078)
        const reveal = new T.CylinderGeometry(1.018, 1.018, 0.086, 64, 1, true, -pi / 2, pi)
        add(panel, reveal, m.rim, c, 4.457, 0.04).rotation.x = -pi / 2
      }
    } else add(g, plane(w + 0.08, 8.61), m.stone, 0, 4.305, south - 0.091)
    const floor = finish(tex, 'paving')
    floor.defines['BAY' + number] = 1
    floor.uniforms.axis = { value: (l + r) / 2 }
    add(g, plane(w, south - north), floor, 0, 0.022, (south + north) / 2).rotation.x = -pi / 2
    add(
      g,
      plane(l - x(prev), (end - start) * unit),
      m.paving,
      (x(prev) - r) / 2,
      0.022,
      z((end + start) / 2),
    ).rotation.x = -pi / 2
    // Recessed light bars below the transverse barrel. Bright side faces
    // are shielded by the dark metal lip at walking height.
    for (const k of [-1, 1]) {
      const x0 = k * (w * 0.5 - 1.19),
        y = spring + Math.sqrt(w * w * 0.25 - x0 * x0) - 0.078
      add(g, new T.BoxGeometry(0.207, 0.048, 5.8), m.metal, x0, y, 2.66)
      for (let t = 0; t < 7; t++)
        add(g, plane(0.108, 0.104), m.lamp, x0, y - 0.026, 0.081 + t * 0.858).rotation.x = pi / 2
    }
  }
  batch(scene, [m.sky, m.rim, m.fillet, m.metal])
}
