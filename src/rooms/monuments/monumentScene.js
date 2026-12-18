import * as T from 'three'
import { add, group, box, plane, mat } from '../../core/scene.js'
import { monuments, anchor, fixtures } from './monuments.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'
import { graveRelief } from '../graveRelief/graveRelief.js'

const bronze = 0x443329,
  shadow = 0x241f1d,
  plinth = 0x504a45,
  pi = Math.PI
export function caption(g, x, z, y, angle, ids, width, works = monuments) {
  const stand = group(g, x, y, z, angle)
  stand.rotation.order = 'YXZ'
  stand.rotation.x = -1.253
  box(stand, 0, 0, 0, width, 0.136, 0.012, bronze)
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * 1000)
  canvas.height = 132
  const c = canvas.getContext('2d')
  c.fillStyle = '#e0d4bc'
  c.fillRect(0, 0, canvas.width, 132)
  const w = canvas.width / ids.length
  ids.forEach((id, i) => {
    const item = works.find((m) => m.id === id)
    const x = w * i + 16
    c.fillStyle = '#423224'
    c.font = 'bold 21px serif'
    c.fillText(item.title[0], x, 35, w - 32)
    c.font = '18px serif'
    c.fillText(item.title[1], x, 61, w - 32)
    c.fillStyle = '#7f6045'
    c.font = '16px sans-serif'
    c.fillText(item.date[0] + '  ·  ' + item.inv, x, 88, w - 32)
    c.fillText(item.medium[1], x, 110, w - 32)
  })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  add(stand, plane(width - 0.005, 0.132), mat({ map }), 0, 0, 0.0063)
}
function table(g, x, z, w, d) {
  box(g, x, 0.17, z, w - 0.26, 0.302, d - 0.25, 0x332f2d)
  box(g, x, 0.294, z, w - 0.04, 0.049, d - 0.06, shadow)
  box(g, x, 0.392, z, w, 0.151, d, plinth)
  box(g, x, 0.466, z, w, 0.008, d, 0x7c7064)
  // Thin perimeter guard with short dark brass uprights.
  for (const side of [-1, 1]) {
    const t = z + side * (d / 2 - 0.055)
    box(g, x, 0.569, t, w - 0.108, 0.011, 0.011, bronze)
    for (let n = 0; n <= 6; n++) box(g, x + (w - 0.11) * (n / 6 - 0.5), 0.518, t, 0.013, 0.102, 0.013, shadow)
    if (d > 1) {
      const s = x + side * (w / 2 - 0.055)
      box(g, s, 0.569, z, 0.011, 0.011, d - 0.108, bronze)
      box(g, s, 0.52, z, 0.014, 0.1, 0.014, shadow)
    }
  }
}
export function monumentsRoom(scene, cuts, m) {
  const g = group(scene, anchor[0], 0, anchor[1])
  for (const [x, z, u, v] of fixtures) cuts.push([x + anchor[0], z + anchor[1], u, v])
  table(g, 3.49, 0, 4.62, 2.26)
  table(g, 3.51, 4.44, 6.62, 0.94)
  box(g, 4.624, 0.625, 4.455, 1.07, 0.31, 0.52, 0x494540)
  const pad = mat({ transparent: true, depthWrite: false, opacity: 0.52, map: contactMap(), color: 0x150e0b })
  for (const w of monuments.filter((a) => a.bay !== 2)) {
    const centre = w.bay ? w.t + w.depth * 0.5 : w.t
    const span = w.bay || w.id === 1679 ? w.width : w.depth
    const h = w.bay || w.id === 1679 ? w.depth : w.width
    const shade = add(g, plane(span + 0.38, h + 0.33), pad, w.s, w.id === 1685 ? 0.782 : 0.471, centre)
    shade.rotation.x = -pi / 2
    if (w.bay) {
      caption(g, w.s, 4.028, 0.588, pi, [w.id], Math.min(0.48, w.width * 0.89))
      // Keep the rear brace behind surviving marble.
      box(
        g,
        w.s,
        0.47 + w.height * 0.32,
        centre + w.depth * 0.5 + 0.037,
        0.056,
        w.height * 0.64,
        0.072,
        bronze,
      )
    } else {
      box(g, w.s, (w.base + 0.47) / 2, w.t, span + 0.082, w.base - 0.47, h + 0.05, 0x453b30)
    }
  }
  // LL 415 is photographed on a rectangular stone base. The catalogue
  // photograph includes its top in perspective. Model it separately so
  // the top surface is horizontal and the paws meet it without streaks.
  box(g, 5.19, 0.562, 0, 0.605, 0.106, 1.6, 0xc3b094)
  box(g, 5.19, 0.614, 0, 0.599, 0.006, 1.594, 0xb4a38c)
  for (const [z, width] of [
    [0.534, 0.557],
    [-0.342, 0.158],
    [-0.625, 0.194],
  ]) {
    add(g, plane(0.402, width), pad, 5.19, 0.618, z).rotation.x = -pi / 2
  }
  box(g, 2.674, 0.746, -0.505, 0.442, 0.546, 0.531, 0x453c33)
  caption(g, 1.245, -0.84, 0.595, -pi / 2, [1677], 0.43)
  caption(g, 2.73, -1.04, 0.595, pi, [1678], 0.49)
  caption(g, 2.73, 1.04, 0.595, 0, [1679], 0.48)
  caption(g, 5.736, 0.546, 0.595, pi / 2, [1680], 0.53)
  const c = group(g, 6.968, 0, -3.36, -pi / 2)
  box(c, 0, 0.52, 0.348, 2.56, 1.006, 0.675, 0x37414c)
  box(c, 0, 1.036, 0.359, 2.56, 0.036, 0.668, shadow)
  box(c, 0, 1.61, 0.23, 2.56, 1.115, 0.195, 0x57392c)
  add(c, plane(2.554, 1.112), m.lining, 0, 1.61, 0.33)
  add(c, plane(2.56, 1.116), m.glass, 0, 1.61, 0.54)
  for (const k of [-1, 1]) {
    add(c, plane(0.217, 1.113), m.glass, k * 1.28, 1.61, 0.434, pi / 2)
    box(c, k * 1.28, 1.61, 0.54, 0.01, 1.114, 0.01, shadow)
    box(c, 0, 1.61 + 0.557 * k, 0.54, 2.56, 0.009, 0.011, shadow)
  }
  caption(c, -0.41, 0.602, 1.09, 0, [1681, 1682], 1.53)
}
function contactMap() {
  const size = 64
  const data = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const d = Math.max(Math.abs(i - 31.5), Math.abs(j - 31.5))
      data.set([255, 255, 255, 255 * Math.exp(-0.027 * Math.max(0, d - 19) ** 2)], 4 * (j * size + i))
    }
  const t = new T.DataTexture(data, size, size)
  t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}
export function monumentObject(scene, w, tex) {
  return w.bay === 0 ? sculptureMesh(scene, w, tex) : graveRelief(scene, w, tex)
}
