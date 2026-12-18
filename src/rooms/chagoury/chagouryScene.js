import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { mapped, printed } from '../dange/dangeScene.js'
import { chagouryOrigin, chagouryCuts, floor606, centre606 as cx } from './chagoury.js'
import { finish } from './chagouryFinish.js'
const q = Math.PI / 2
function shell(g, m, w, n) {
  block(g, m.damask, 0, 2.613, 0, w, 5.22, 0.07)
  block(g, m.ivory, 0, 0.49, 0.039, w, 0.98, 0.055)
  for (const [y, h, d, mat] of [
    [0.067, 0.134, 0.126, 'marble'],
    [0.148, 0.021, 0.107, 'gilt'],
    [0.902, 0.049, 0.111, 'marble'],
    [0.951, 0.029, 0.121, 'gilt'],
    [0.992, 0.064, 0.146, 'ivory'],
    [4.784, 0.037, 0.144, 'gilt'],
    [4.838, 0.072, 0.188, 'ivory'],
    [5.085, 0.054, 0.197, 'gilt'],
    [5.147, 0.077, 0.245, 'ivory'],
    [5.193, 0.037, 0.292, 'gilt'],
  ]) {
    block(g, m[mat], 0, y, d / 2, w, h, d)
  }
  for (let i = 0; i < n; i++) {
    const a = w / n,
      x = -w / 2 + (i + 0.5) * a
    frame(g, m.gilt, x, 2.89, 0.046, a - 0.189, 3.586, 0.023, 0.022)
    frame(g, m.ivory, x, 2.89, 0.042, a - 0.113, 3.669, 0.024, 0.016)
    block(g, m.marble, x, 0.523, 0.069, a - 0.249, 0.55, 0.024)
    frame(g, m.gilt, x, 0.523, 0.08, a - 0.231, 0.568, 0.017, 0.024)
    frame(g, m.ivory, x, 0.523, 0.084, a - 0.192, 0.609, 0.027, 0.021)
  }
  // OA 12300. The carved cornice is continuous in the room photograph.
  const times = Math.ceil(w / 4.45)
  for (let i = 0; i < times; i++)
    mapped(
      g,
      m.crest,
      ((i + 0.5) * w) / times - w / 2,
      4.971,
      0.135,
      w / times,
      0.214,
      [12, 16, 438, 16, 438, 39, 12, 39],
      450,
      307,
    )
}
function fireplace(g, m) {
  const marble = group(g, 2.75, 0, 2.31, q)
  block(marble, m.ebony, 0, 0.623, 0.089, 1.631, 1.234, 0.073)
  block(marble, m.marble, 0, 0.014, 0.445, 1.959, 0.025, 0.936)
  block(marble, m.marble, 0, 1.241, 0.296, 1.892, 0.078, 0.599)
  block(marble, m.gilt, 0, 1.19, 0.238, 1.824, 0.016, 0.513)
  block(marble, m.marble, 0, 1.121, 0.264, 1.711, 0.161, 0.485)
  for (const a of [-1, 1]) {
    block(marble, m.marble, a * 0.731, 0.563, 0.257, 0.229, 1.118, 0.47)
    block(marble, m.marble, a * 0.732, 0.106, 0.288, 0.256, 0.212, 0.49)
    block(marble, m.gilt, a * 0.629, 0.6, 0.477, 0.018, 0.98, 0.023)
    mapped(
      marble,
      m.fire,
      a * 0.725,
      0.55,
      0.54,
      0.195,
      1.082,
      a < 0 ? [86, 371, 104, 371, 104, 464, 86, 464] : [232, 371, 250, 371, 250, 464, 232, 464],
      340,
      510,
    )
  }
  mapped(marble, m.fire, 0, 1.132, 0.511, 1.693, 0.159, [88, 357, 247, 357, 247, 373, 88, 373], 340, 510)
}
function daylight(g, m) {
  block(g, m.ivory, 0, 2.55, -0.178, 13.696, 5.203, 0.281)
  for (const x of [-3, 0, 3]) {
    panel(g, m.day, x, 2.365, 0.077, 2.27, 4.121)
    for (let i = -1; i <= 1; i++) {
      block(g, m.ivory, x + i * 0.564, 2.365, 0.106, 0.035, 4.1, 0.078)
      block(g, m.ivory, x, 2.469 + i * 0.997, 0.11, 2.26, 0.037, 0.07)
    }
    frame(g, m.ivory, x, 2.365, 0.146, 2.161, 4.108, 0.11, 0.16)
    frame(g, m.gilt, x, 2.365, 0.229, 2.47, 4.326, 0.028, 0.04)
    for (const s of [-1, 1]) {
      const geo = new T.PlaneGeometry(0.85, 4.43, 46, 24),
        p = geo.attributes.position
      for (let j = 0; j < p.count; j++) {
        const t = p.getX(j),
          v = p.getY(j),
          gather = Math.exp(-((v + 0.76) ** 2) / 1.42)
        p.setXYZ(
          j,
          t * (1 - 0.59 * gather) + s * 0.16 * gather,
          v + 0.031 * Math.cos(29 * t),
          0.072 * Math.sin(34 * t) + 0.023 * Math.sin(72 * t) + 0.095 * Math.abs(v),
        )
      }
      geo.computeVertexNormals()
      add(g, geo, m.curtain, x + s * 0.901, 2.409, 0.348)
      block(g, m.gilt, x + s * 1.06, 1.656, 0.491, 0.357, 0.059, 0.061)
    }
  }
  for (const s of [-1, 1]) shell(group(g, s * 5.63, 0, 0), m, 2.37, 1)
}
export function chagouryRoom(scene, cuts, texture) {
  const [x, z] = chagouryOrigin
  for (const [s, t, w, h] of chagouryCuts) cuts.push([x + s, z + t, w, h])
  if (!texture) return
  const g = group(scene, x, floor606, z)
  const m = Object.fromEntries(
    ['ivory', 'gilt', 'marble', 'ebony', 'damask', 'curtain', 'parquet', 'ceiling', 'day'].map((k) => [
      k,
      finish(texture, k),
    ]),
  )
  m.crest = printed(texture, 2102)
  m.fire = finishPhoto(texture, '/rooms/fire606.jpg')
  panel(g, m.parquet, cx, 0, 4.875, 13.651, 9.751).rotation.x = -q
  panel(g, m.ceiling, cx, 5.22, 4.875, 13.651, 9.751).rotation.x = q
  const north = group(g, cx, 0, 0.05)
  shell(north, m, 8.2, 5)
  shell(group(g, 2.776, 0, 2.161, q), m, 4.254, 3)
  shell(group(g, 10.874, 0, 2.161, -q), m, 4.254, 1)
  fireplace(g, m)
  // Shallow returns stop at the public cross-passage on the floor plan.
  for (const s of [-1, 1]) {
    shell(group(g, cx + s * 5.441, 0, 4.243), m, 2.77, 2)
    const side = group(g, cx + s * 6.784, 0, 7.876, -q * s)
    shell(side, m, 3.762, 2)
    block(side, m.ivory, -s * 2.79, 4.331, 0, 1.862, 1.789, 0.146)
    block(side, m.gilt, -s * 2.804, 3.424, 0.041, 1.914, 0.053, 0.097)
  }
  daylight(group(g, cx, 0, 9.692, Math.PI), m)
  for (const a of [0.127, 0.323, 0.529])
    add(g, new T.TorusGeometry(a, 0.018, 7, 48), m.gilt, 6.67, 5.196, 3.06).rotation.x = q
  batch(scene, Object.values(m), 9)
}
function finishPhoto(texture, path) {
  return new T.MeshBasicMaterial({ map: texture(path, 1500), side: T.DoubleSide })
}
