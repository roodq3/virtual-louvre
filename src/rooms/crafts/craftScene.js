import * as T from 'three'
import { add, plane, group, box, batch, mat } from '../../core/scene.js'
import { atelierWorks } from './atelier.js'
import { panel, woodFile } from './wood.js'
import { craftOrigin, displays, crafts, craftCases, woodPhotos } from './crafts.js'
import { craftFinish } from './craftFinish.js'

const half = Math.PI * 0.5,
  steel = 0x222124,
  base = 0x322722,
  red = 0xae6048

function stonework(g, m) {
  const block = (x, z, w, d, b = 0, h = 8.22) =>
    add(g, new T.BoxGeometry(w, h - b, d), m.WALL, x, (b + h) / 2, z)
  // West opening to 335, east opening to the next bay, south to the adjacent rooms.
  block(5.59, -0.013, 11.25, 0.15)
  block(-0.015, 2.99, 0.17, 6.01)
  block(-0.015, 9.615, 0.17, 2.86)
  block(-0.015, 7.09, 0.173, 2.22, 3.54)
  block(11.18, 2.463, 0.158, 4.975)
  block(11.18, 9.312, 0.158, 3.47)
  block(11.18, 6.244, 0.158, 2.648, 3.88)
  block(1.889, 11.051, 3.795, 0.158)
  block(8.596, 11.051, 5.265, 0.158)
  block(4.875, 11.051, 2.21, 0.158, 3.85)
  block(5.59, 5.527, 11.16, 11.048, 8.16, 8.255)
  add(g, new T.BoxGeometry(11.19, 0.048, 11.073), m.FLOOR, 5.59, -0.014, 5.527)
  // Short returns just inside the three thresholds, leaving the other rooms' door frames intact.
  for (const [s, t, w, d] of [
    [-0.19, 7.085, 0.641, 2.216],
    [11.387, 6.248, 0.654, 2.5],
    [4.875, 11.235, 2.204, 0.644],
  ])
    box(g, s, 0.003, t, w, 0.028, d, 0xb29b82)
  for (const [s, t, w, d] of [
    [5.59, 0.095, 11.05, 0.052],
    [0.086, 2.981, 0.05, 5.95],
    [0.086, 9.599, 0.05, 2.72],
    [11.08, 2.468, 0.055, 4.903],
    [11.08, 9.252, 0.054, 3.438],
    [1.886, 10.941, 3.735, 0.064],
    [8.56, 10.941, 5.202, 0.065],
  ])
    box(g, s, 0.066, t, w, 0.132, d, 0xba9e80)
}
function lettering(g, caption, x, y, z, width, height) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 120
  const ctx = canvas.getContext('2d')
  ctx.font = 'bold 66px Georgia,serif'
  ctx.fillStyle = '#fff0d0'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillText(caption, 768, 60, 1504)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  add(g, plane(width, height), mat({ map: texture, transparent: true, depthWrite: false }), x, y, z)
}
function plaque(g, x, y, z, width = 0.139) {
  box(g, x, y, z, width, 0.056, 0.004, 0xdbc9a8)
  for (let j = 0; j < 4; j++)
    box(
      g,
      x - width * 0.029,
      y + 0.012 - j * 0.008,
      z + 0.0026,
      width * (j ? 0.71 : 0.37),
      j ? 0.00175 : 0.003,
      0.001,
      0x786858,
    )
}
function photograph(g, tex, file, width, height, x, y, z, corners) {
  const geo = plane(width, height)
  if (corners) {
    const a = geo.attributes.uv
    for (let i = 0; i < a.count; i++) {
      const [u, v] = corners[i]
      a.setXY(i, u / 2200, 1 - v / 1562)
    }
  }
  add(g, geo, mat({ map: tex('/rooms/' + file + '.jpg', file.startsWith('wood') ? 2304 : 1640) }), x, y, z)
}
function shadow(g, x, y, z, width, depth, vertical = false) {
  const mesh = add(
    g,
    plane(width, depth),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 q; void main(){q=2.*uv-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q; void main(){ float r=dot(q,q);gl_FragColor=vec4(.071,.041,.019,.64*exp(-4.76*r)*(1.-smoothstep(.57,1.,r)));}`,
    }),
    x,
    y,
    z,
  )
  if (!vertical) mesh.rotation.x = -half
}
function mountStones(g, m, d) {
  for (let i = 0; i < 7; i++) {
    box(g, 0, 0.807 + i * 0.229, -d + 0.022, 3.067, 0.013, 0.01, 0x221e1c)
    box(g, 0, 0.819 + i * 0.229, -d + 0.022, 3.067, 0.004, 0.01, 0x786959)
  }
  lettering(g, '8. Le travail de la pierre : le bas-relief', -0.584, 2.247, -d + 0.047, 1.728, 0.109)
  lettering(g, 'Le rendu d’un volume en deux dimensions', -0.955, 2.068, -d + 0.044, 1.044, 0.062)
  lettering(g, 'Les étapes du travail : le dessin', 0.039, 2.066, -d + 0.044, 0.968, 0.058)
  lettering(g, 'Relief simple, relief dans le creux', -1.048, 1.391, -d + 0.044, 0.913, 0.063)
  const cx = displays[8][0]
  for (const a of crafts.filter((w) => w.number === 8)) {
    const u = a.t - displays[8][1],
      v = cx - a.s
    if (a.bay === 8) {
      box(g, u, 0.491, v, 0.512, 0.358, 0.523, red)
      shadow(g, u, 0.672, v, 0.6, 0.53)
    } else if (a.bay === 9 || a.bay === 11) {
      box(g, u, 0.317, v, a.fw + 0.009, 0.011, a.modelDepth + 0.025, steel)
      shadow(g, u, 0.325, v, a.fw * 1.43, a.modelDepth * 1.24)
    } else {
      shadow(g, u + 0.014, a.y - 0.019, -d + 0.032, a.fw * 1.69, a.height * 1.49, true)
      for (const k of [-1, 1])
        box(g, u + k * a.fw * 0.237, a.base + 0.003, v - 0.018, 0.007, 0.012, 0.065, 0x544638)
    }
    if (a.bay === 10)
      for (const k of [-1, 1])
        box(g, u + k * a.fw * 0.494, a.y, 0.002 + v, 0.027, 0.026, a.modelDepth + 0.02, steel)
    if (a.bay < 6 || a.bay === 7) plaque(g, u, a.base - 0.059, -d + 0.049, a.bay < 2 ? 0.105 : 0.128)
  }
  for (const x of [-1.196, -0.617, 0.189, 0.962]) plaque(g, x, 0.279, 0.001, 0.33)
}
function mountPots(g, m, d, tex) {
  lettering(g, '10. La terre cuite, le textile, la vannerie', 0.722, 2.295, -d + 0.038, 1.234, 0.091)
  lettering(g, 'La poterie peinte', -0.448, 2.188, -d + 0.038, 0.685, 0.055)
  lettering(g, 'La poterie, modelage et polissage', 0.182, 2.182, -d + 0.038, 0.833, 0.054)
  lettering(g, 'Le textile', 0.34, 1.543, -d + 0.037, 0.589, 0.047)
  lettering(g, 'La vannerie', 0.576, 0.629, -d + 0.037, 0.588, 0.053)
  const shelf = (x, y, w) => {
    add(g, new T.BoxGeometry(w, 0.03, d - 0.062), m.GLASS, x, y - 0.015, -d / 2)
    box(g, x, y - 0.019, -0.043, w, 0.044, 0.012, 0x837e71)
    box(g, x, y - 0.036, -d + 0.048, w, 0.06, 0.042, base)
    for (const k of [-1, 1])
      box(g, x + k * (w / 2 - 0.01), y - 0.023, -d / 2, 0.019, 0.038, d - 0.059, 0x938c7c)
  }
  shelf(0, 1.7, 2.706)
  shelf(0, 1.271, 2.706)
  shelf(0.634, 1.091, 1.414)
  shelf(0.387, 0.865, 1.909)
  const [cx, cz] = displays[10]
  for (const a of crafts.filter((w) => w.number === 10)) {
    const u = a.t - cz,
      v = cx - a.s
    const h = a.bay === 29 ? 0.31 : a.bay < 24 ? 1.7 : 1.271
    if (a.base > h)
      box(
        g,
        u,
        (h + a.base) / 2,
        v,
        a.id === 1803 ? 0.298 : 0.068,
        a.base - h,
        a.id === 1803 ? 0.115 : 0.062,
        base,
      )
    shadow(g, u, h + 0.002, v, a.fw * 1.45, a.modelDepth * 1.31)
    if (a.id === 1786) for (const k of [-1, 1]) box(g, u + k * 0.056, 1.775, v, 0.008, 0.131, 0.012, steel)
  }
  for (const a of crafts.slice(12, 24)) plaque(g, a.t - cz, 1.68, -0.034, 0.111)
  for (const u of [-1.2, -0.84, -0.542, -0.17, 0.144, 0.616, 1.031]) plaque(g, u, 1.25, -0.033, 0.207)
  // Fabrics and baskets in CD201334 stay grouped at their actual shelf heights.
  photograph(g, tex, 'craft334', 2.046, 0.37, 0.313, 0.503, -0.233, [
    [443, 1009],
    [993, 991],
    [443, 1111],
    [993, 1083],
  ])
  photograph(g, tex, 'craft334', 1.051, 0.103, 0.757, 1.329, -0.262, [
    [731, 821],
    [990, 820],
    [731, 851],
    [990, 845],
  ])
  photograph(g, tex, 'craft334', 1.21, 0.096, 0.667, 1.143, -0.252, [
    [664, 878],
    [988, 867],
    [664, 902],
    [988, 890],
  ])
  photograph(g, tex, 'craft334', 1.683, 0.19, 0.406, 0.962, -0.283, [
    [506, 904],
    [985, 895],
    [506, 960],
    [985, 948],
  ])
}
// The two tall columns share one exposure and a case-level target. Neither
// inventory suffix can be assigned to a side from that photograph.
const shafts = [1.276, 1.598]
function mountAtelier(g, m, d, tex) {
  for (let i = 0; i < 7; i++) {
    const h = 0.804 + i * 0.232
    box(g, 0, h, -d + 0.018, 3.58, 0.013, 0.01, 0x211e1a)
    box(g, 0, h + 0.008, -d + 0.018, 3.58, 0.003, 0.01, 0x5e564c)
  }
  lettering(g, '7. Le travail de la pierre : la ronde-bosse', -1.138, 2.317, -d + 0.051, 1.09, 0.092)
  lettering(g, 'Les étapes du travail', -1.024, 2.131, -d + 0.051, 0.467, 0.045)
  lettering(g, 'Les finitions : peinture, dorure, incrustations', -1.079, 1.424, -d + 0.051, 0.798, 0.051)
  lettering(g, 'Les vases en pierre', -0.025, 2.23, -d + 0.051, 0.527, 0.049)
  lettering(g, 'La fabrication des vases en pierre', 0.051, 0.969, -d + 0.051, 0.693, 0.047)
  lettering(g, 'La sculpture en ronde-bosse dans l’architecture', 1.142, 2.23, -d + 0.051, 1.024, 0.056)
  const shelf = (l, r, h) => {
    const x = (l + r) * 0.5,
      w = r - l
    add(g, new T.BoxGeometry(w, 0.014, d - 0.068), m.GLASS, x, h - 0.007, -d * 0.5)
    box(g, x, h - 0.026, -0.047, w, 0.03, 0.009, 0x827866)
    box(g, x, h - 0.004, -0.046, w, 0.006, 0.009, 0xc4c9a7)
    box(g, x, h - 0.028, -d + 0.043, w, 0.039, 0.027, steel)
    for (const side of [l, r]) box(g, side, h - 0.016, -d * 0.5, 0.008, 0.023, d - 0.065, 0x778474)
  }
  shelf(-1.778, -0.502, 1.565)
  shelf(-1.778, -0.502, 1.11)
  shelf(-0.493, 1.778, 1.775)
  for (const h of [1.551, 1.34, 1.11]) shelf(-0.493, 0.51, h)
  box(g, 0.646, 0.523, -0.416, 2.251, 0.42, 0.503, 0x292628)
  for (const [idx, x] of shafts.entries()) {
    shadow(g, x, 0.735, -0.389, 0.365, 0.375)
    add(g, new T.CylinderGeometry(0.137, 0.156, 0.074, 64), mat({ color: 0xd6bf97 }), x, 0.77, -0.389)
    const geo = new T.CylinderGeometry(0.082, 0.092, 0.74, 96, 80)
    const p = geo.attributes.position,
      uv = geo.attributes.uv
    for (let j = 0; j < p.count; j++) {
      const y = 0.5 + p.getY(j) / 0.74,
        a = Math.atan2(p.getX(j), p.getZ(j))
      const r = y > 0.74 && y < 0.857 ? 1.026 + 0.032 * Math.cos(246 * y) : 0.94 - 0.065 * Math.cos(9 * a)
      p.setXYZ(j, r * p.getX(j), p.getY(j), r * p.getZ(j))
      uv.setXY(j, ((idx ? 588 : 445) + p.getX(j) * 425) / 750, 1 - ((idx ? 877 : 888) - 336 * y) / 1125)
    }
    geo.computeVertexNormals()
    add(g, geo, mat({ map: tex('/rooms/atelier92459456.jpg', 2304) }), x, 1.177, -0.389)
  }
  const [cx, cz] = displays[7]
  for (const w of atelierWorks) {
    const u = cz - w.t,
      v = w.s - cx
    const level =
      w.base > 1.56 && w.base < 1.66
        ? 1.565
        : w.base >= 1.11 && w.base < 1.2
          ? 1.11
          : w.id === 1855
            ? 1.34
            : w.id === 1845
              ? 0.314
              : w.base
    if (level < w.base) {
      const color = [1837, 1838].includes(w.id) ? 0xdcc49a : base
      box(g, u, level + 0.004, v, w.fw * 1.04, 0.008, w.modelDepth * 1.08, color)
      box(
        g,
        u,
        (level + w.base) / 2,
        v,
        w.fw * (w.id === 1837 ? 0.58 : 0.23),
        w.base - level,
        w.modelDepth * 0.43,
        color,
      )
    }
    shadow(g, u, level + 0.002, v, w.fw * 1.42, Math.max(w.modelDepth, w.fh * Math.sin(w.tilt)) * 1.39)
    shadow(g, u + 0.022, w.y - 0.051, -d + 0.028, w.fw * 1.66, w.fh * 1.47, true)
    if (level > 1) plaque(g, u, level - 0.023, -0.04, Math.min(0.106, w.fw + 0.016))
  }
  for (const u of [-1.41, -0.965, -0.686, -0.3, 0.014, 0.31]) plaque(g, u, 0.264, 0.009, 0.174)
}

function display(g, m, i, tex) {
  const [s, t, width, d] = displays[i],
    wood = i === 9
  const a = group(g, s, 0, t, i === 7 ? half : wood ? 0 : -half)
  const height = i === 8 ? 2.473 : 2.577
  const block = (x, y, z, w, h, b) => add(a, new T.BoxGeometry(w, h, b), m.WALL, x, y, z)
  block(0, 2.377, -d - 0.064, width + 0.205, 4.762, 0.128)
  block(0, (4.758 + height) / 2, -d * 0.5, width + 0.207, 4.758 - height, d + 0.034)
  for (const k of [-1, 1]) {
    block(k * (width / 2 + 0.058), 2.382, -d * 0.5, 0.116, 4.764, d + 0.11)
    box(a, k * (width / 2 - 0.014), 1.424, -0.011, 0.022, 2.295, 0.043, steel)
  }
  box(a, 0, 0.153, -d * 0.5, width, 0.306, d, base)
  box(a, 0, 0.06, -d * 0.5, width - 0.067, 0.12, d - 0.012, 0x161412)
  box(a, 0, 0.307, -d * 0.5, width, 0.012, d, red)
  box(a, 0, 0.22, -0.008, width, 0.146, 0.04, steel)
  box(a, 0, height - 0.034, -d * 0.5, width, 0.07, d, steel)
  box(a, 0, height - 0.072, -d * 0.5, width - 0.031, 0.01, d - 0.071, 0xffedbc)
  add(a, plane(width, height - 0.39), m.BACK, 0, (height + 0.237) * 0.5, -d + 0.006)
  for (const k of [-0.44, -0.16, 0.16, 0.44]) {
    const hood = add(
      a,
      new T.CylinderGeometry(0.06, 0.06, 0.012, 18),
      mat({ color: 0xffedb9 }),
      k * width,
      height - 0.089,
      -0.087,
    )
    hood.scale.z = 0.796
  }
  if (i === 7) mountAtelier(a, m, d, tex)
  else if (i === 8) mountStones(a, m, d)
  else if (i === 10) mountPots(a, m, d, tex)
  else {
    for (const [j, f] of woodPhotos.entries())
      photograph(a, tex, woodFile(f), panel.width, panel.height, panel.offset(j), panel.y, panel.z)
  }
  const frames = wood || i === 7 ? 3 : 2
  for (let k = 0; k < frames; k++) {
    const centre = width * ((k + 0.5) / frames - 0.5)
    add(a, plane(width / frames - 0.003, height - 0.386), m.GLASS, centre, (height + 0.239) * 0.5, 0)
    if (k === 0) continue
    for (const dir of [-1, 1]) {
      const p = width * (k / frames - 0.5) + dir * 0.011
      box(a, p, (height + 0.238) * 0.5, -0.006, 0.003, height - 0.385, 0.002, 0x938e7c)
      for (const y of [0.355, 1.267, 1.689, height - 0.102])
        box(a, p, y, 0.002, 0.018, 0.015, 0.011, 0x776955)
    }
  }
}
export function craftRoom(scene, cuts, tex) {
  const [x, z] = craftOrigin
  for (const [i, [s, t, w, d]] of Object.entries(displays)) {
    cuts.push(
      i === '9'
        ? [x + s, z + t - d / 2 - 0.03, w / 2 + 0.112, d / 2 + 0.12]
        : [x + s + (i === '7' ? -1 : 1) * (d / 2 + 0.035), z + t, d / 2 + 0.119, w / 2 + 0.11],
    )
  }
  if (!tex) return
  const g = group(scene, x, 0, z)
  const finishes = Object.fromEntries(['GLASS', 'BACK', 'FLOOR', 'WALL'].map((k) => [k, craftFinish(tex, k)]))
  stonework(g, finishes)
  for (const n of [7, 8, 9, 10]) display(g, finishes, n, tex)
  batch(scene, Object.values(finishes))
}
export function craftTargets(scene) {
  return craftCases.flatMap((c) => {
    const wood = c.number === 9
    const mesh = add(
      scene,
      new T.BoxGeometry(
        wood ? 3.78 : 0.046,
        wood ? 2.22 : 0.162,
        wood ? 0.043 : displays[c.number][2] - 0.02,
      ),
      mat({ transparent: true, visible: false }),
      c.x,
      wood ? 1.416 : 0.219,
      wood ? c.z + panel.z - 0.027 : c.z,
    )
    mesh.userData.cabinet = c
    mesh.userData.overview = true
    if (c.number !== 7) return mesh
    const pair = shafts.map((u) => {
      const target = add(
        scene,
        new T.CylinderGeometry(0.083, 0.092, 0.74, 24),
        mesh.material,
        c.x + 0.012 - 0.389,
        1.177,
        c.z - u,
      )
      target.userData = { cabinet: c, overview: true }
      return target
    })
    return [mesh, ...pair]
  })
}
