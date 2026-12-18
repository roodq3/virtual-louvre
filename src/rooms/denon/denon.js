// Salon Denon, 701. The floor plan fixes the five openings. Heights, benches
// and clerestory projection are registered to the photographs in SOURCES.md.
import * as T from 'three'
import { group, add, box, post, plane, mat } from '../../core/scene.js'
import { unit } from '../../core/palace.js'

const x0 = 533.1 * unit,
  z0 = 350.1 * unit
const r = 8.2,
  stone = 0x211c22,
  gilt = 0xb4844a
export const denonHeader = { bottom: 5.48, top: 11.27, halfSpan: r, x: x0, z: z0 }
const { bottom, top } = denonHeader

function surround(g, x, w, deep) {
  for (const [extra, d, c] of [
    [0.29, 0.035, 0x553430],
    [0.24, 0.056, 0x211d22],
    [0.16, 0.085, 0x34252a],
    [0.13, 0.104, 0x15151a],
    [0.025, 0.13, 0x30292c],
  ]) {
    for (const k of [-1, 1]) box(g, x + (k * (w + extra)) / 2, bottom / 2, -r + d, extra, bottom, 0.08, c)
    box(g, x, bottom + extra / 2, -r + d, w + extra * 2, extra, 0.08, c)
  }
  if (deep) {
    for (const k of [-1, 1]) {
      box(g, x + k * (w / 2 + 0.018), bottom / 2, -r - 0.44, 0.073, bottom, 0.98, stone)
      for (let y = 0.16; y < bottom; y += 1.04)
        box(g, x + (k * w) / 2, y, -r - 0.44, 0.062, 0.052, 0.9, 0x453538)
    }
    box(g, x, (bottom + 9.79) / 2, -r - 0.46, w + 0.15, 9.79 - bottom, 0.9, stone)
  }
}

function lightWell(g, x, w) {
  surround(g, x, w, false)
  const glass = new T.PlaneGeometry(w, bottom, 8, 14)
  const colors = []
  for (let i = 0; i < glass.attributes.position.count; i++) {
    const { position: p } = glass.attributes
    const u = p.getX(i) / w,
      v = p.getY(i) / bottom
    colors.push(...new T.Color(0xd6e8fa).multiplyScalar(0.47 + 0.56 * Math.cos(u * 2.8) + 0.27 * v))
  }
  glass.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  add(g, glass, mat({ vertexColors: true }), x, bottom / 2, -r + 0.01)
  box(g, x, 0.55, -r + 0.03, w, 1.1, 0.03, 0x33292b)
  for (const k of [-1, 1]) box(g, x + (k * w) / 6, bottom / 2, -r + 0.064, 0.083, bottom, 0.085, stone)
  for (const v of [1.12, 3.35, 4.38]) box(g, x, v, -r + 0.091, w, 0.12, 0.08, stone)
}

function facing(g, l, h, base, ceil, silk) {
  const p = new T.PlaneGeometry(h - l, ceil - base, Math.ceil((h - l) * 6), Math.ceil((ceil - base) * 6))
  const { position, uv } = p.attributes,
    colors = []
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + (l + h) / 2,
      y = position.getY(i) + (base + ceil) / 2
    const spot = (1 + Math.cos(x * 1.28)) * 0.5
    const light =
      (0.56 + 0.25 * Math.sin(0.27 * y) + 0.18 * spot + 0.42 * Math.exp(-0.73 * (y - 10.45) ** 2) * spot) *
      (0.49 + 0.51 * Math.min(1, (r - Math.abs(x)) * 0.79)) *
      (1 - 0.54 * Math.exp(-1.37 * y))
    colors.push(...new T.Color(0xab4d46).multiplyScalar(light))
    uv.setXY(i, x / 3, y / 3)
  }
  p.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  add(g, p, silk, (l + h) / 2, (ceil + base) / 2, -r)
  if (!base) {
    box(g, (l + h) / 2, 0.21, -r + 0.02, h - l, 0.42, 0.065, stone)
    box(g, (l + h) / 2, 0.45, -r + 0.04, h - l, 0.055, 0.083, 0x382329)
  }
}

// Order N, E, S, W. The lateral doors in the plan are not symmetric
// about the room centre. Local horizontal is left to right from the floor.
export function denonFurniture(s, cuts) {
  const room = group(s, x0, 0, z0)
  for (const side of [-1, 1]) {
    const x = 4.51 * side,
      z = -2.4
    box(room, x, 0.46, z, 4.5, 0.072, 1.1, 0x3c2125)
    box(room, x, 0.42, z, 4.52, 0.04, 1.12, 0x211d26)
    for (const k of [-1, 1]) {
      box(room, x + k * 0.75, 0.498, z, 0.012, 0.005, 1.1, 0x24191f)
      for (const a of [-1.91, 0, 1.91]) post(room, x + a, 0.21, z + 0.4 * k, 0.022, 0.42, 0xbac1c9)
    }
    const shadow = add(
      room,
      plane(4.7, 1.4),
      mat({ color: 0x210e06, transparent: true, opacity: 0.19, depthWrite: false }),
      x,
      0.005,
      z,
    )
    shadow.rotation.x = -Math.PI / 2
    cuts.push([x0 + x, z0 + z, 2.25, 0.55])
  }
}

// Project a trapezoidal crop on the vertical window register. The soffit
// and mullions, rail, cornice bosses and top panels use distinct depths.
function clerestory(g, tex, south) {
  const p = new T.PlaneGeometry(r * 2, 6.12, 28, 16)
  const { position, uv } = p.attributes
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    const t = 1 - v
    const left = 0.167 - 0.063 * t,
      right = 0.842 + 0.096 * t
    uv.setXY(i, left + u * (right - left), 1 - (0.14 + t * (0.289 - 0.008 * u)))
    position.setZ(i, 0.22 * Math.pow(2 * u - 1, 8))
  }
  add(g, p, mat({ map: tex, color: new T.Color().setScalar(south ? 0.46 : 1.18) }), 0, top + 3.055, -r)
  for (const [y, h, depth, color] of [
    [0, 0.07, 0.1, 0x49322a],
    [0.81, 0.087, 0.32, 0x402818],
    [0.91, 0.037, 0.38, 0xfada92],
    [1, 0.158, 0.51, 0x604328],
    [1.13, 0.048, 0.55, 0xe6b774],
    [1.22, 0.075, 0.6, stone],
  ]) {
    box(g, 0, top + y, -r + depth / 2, 2 * r, h, depth, color)
  }
  for (let k = -9; k <= 9; k++) {
    const x = 0.84 * k
    box(g, x, top + 0.55, -r + 0.114, 0.22, 0.46, 0.23, 0x72452d)
    box(g, x, top + 0.65, -r + 0.22, 0.27, 0.09, 0.14, gilt)
    box(g, x, top + 0.39, -r + 0.18, 0.17, 0.17, 0.12, 0x845333).rotation.z = Math.PI / 4
    post(g, x, top + 1.55, -r + 0.51, 0.018, 0.62, 0x3a2f25)
  }
  for (const y of [1.5, 1.84]) box(g, 0, top + y, -r + 0.51, r * 2 - 0.92, 0.035, 0.048, 0x403732)
  for (let k = -3; k <= 3; k++) {
    const x = 2.35 * k
    box(g, x, top + 1.42, -r + 0.48, 0.31, 0.19, 0.3, 0x251f22)
    box(g, x, top + 1.43, -r + 0.633, 0.24, 0.096, 0.008, 0xffe7bf)
  }
}
function cove(parent, id, texture) {
  const p = new T.PlaneGeometry(1, 1, 56, 40)
  const { position, uv } = p.attributes
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i),
      t = uv.getY(i)
    const span = r - (5.65 * (1 - Math.cos(t * 1.47))) / (1 - Math.cos(1.47))
    position.setXYZ(i, (2 * a - 1) * span, top + 6.1 + 5.83 * Math.sin(t * 1.47), -span)
    const crop = 0.014 + 0.232 * t ** 3
    uv.setXY(i, crop + (1 - 2 * crop) * a, 0.032 + 0.95 * t)
  }
  p.computeBoundingSphere()
  const pic = add(
    parent,
    p,
    mat({ map: texture('/art/' + id + 's.jpg'), color: new T.Color(1.96, 1.76, 1.56), side: T.DoubleSide }),
  )
  pic.userData.art = id
  return pic
}
export function denonGallery(s, texture) {
  const room = group(s, x0, 0, z0)
  const silk = mat({ vertexColors: true, map: texture('/textures/plaster.jpg'), side: T.DoubleSide })
  const surfaces = new Map()
  const ids = [564, 551, 552, 553]
  for (let k = 0; k < 4; k++) {
    const g = group(room, 0, 0, 0, (-k * Math.PI) / 2)
    const openings = [
      [],
      [
        [0.26, 2.11],
        [5.85, 2.08],
      ],
      [[0, 2.29]],
      [
        [-5.85, 2.08],
        [-0.26, 2.11],
      ],
    ][k]
    let l = -r
    for (const [x, w] of openings) {
      facing(g, l, x - w / 2, 0, bottom, silk)
      surround(g, x, w, true)
      l = x + w / 2
    }
    facing(g, l, r, 0, bottom, silk)
    facing(g, -r, r, bottom, top, silk)
    box(g, 0, bottom - 0.008, -r + 0.009, r * 2, 0.028, 0.019, 0x71322f)
    box(g, 0, 10.87, -r + 0.026, 14.68, 0.033, 0.056, 0x462623)
    for (let a = -7; a <= 7; a++) box(g, a, 10.87, -r + 0.049, 0.16, 0.087, 0.074, 0x2e2224)
    if (!k) for (const a of [-5.85, 0, 5.85]) lightWell(g, a, 2.15)
    else if (k === 2) {
      for (const side of [-1, 1]) {
        const x = side * 6.56
        surround(g, x, 2.24, false)
        box(g, x, 1.93, -r + 0.138, 3.01, 3.86, 0.32, 0x873432)
        box(g, x, 3.91, -r + 0.19, 3.06, 0.105, 0.35, 0x9e4440)
        box(g, x, 1.02, -r + 0.31, 1.19, 2.04, 0.072, stone)
        for (const a of [-1, 1]) box(g, x + a * 0.58, 1.04, -r + 0.37, 0.077, 2.08, 0.056, 0x34262a)
        box(g, x, 2.08, -r + 0.39, 1.26, 0.09, 0.091, 0x362326)
        nicheTrim(g, x)
      }
    } else lightWell(g, k === 1 ? -5.73 : 5.73, 2.14)
    clerestory(g, texture('/rooms/denon0.jpg'), k === 2)
    surfaces.set(ids[k], cove(g, ids[k], texture))
  }
  // The photograph runs through the central medallion. Mirror the half
  // across its diameter, retaining the relief and four lobes of the rosette.
  for (const side of [-1, 1]) {
    const p = plane(5.12, 2.56),
      uv = p.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.343 + 0.415 * uv.getX(i), 0.822 + 0.157 * uv.getY(i))
    const part = add(
      room,
      p,
      mat({ map: texture('/rooms/denon7.jpg'), color: new T.Color(2.9, 2.62, 2.24), side: T.DoubleSide }),
      0,
      23.17,
      side * 1.28,
    )
    part.rotation.x = (-side * Math.PI) / 2
  }
  return surfaces
}
function nicheTrim(g, x) {
  for (const side of [-1, 1]) box(g, x + side * 1.42, 1.94, -r + 0.31, 0.062, 3.8, 0.071, 0x71302d)
}
