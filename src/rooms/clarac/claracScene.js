import * as T from 'three'
import { group, add, mat, batch } from '../../core/scene.js'
import { claracOrigin, claracCuts, portals, benches, windows, grisaille, C, D } from './clarac.js'
import { roomFinishes, block, panel, frame, portal, windowBay } from '../ramesside/ramessideScene.js'
import { perimeter, detail } from '../myrina/myrinaScene.js'
const q = Math.PI / 2,
  pi = Math.PI
function settle(g, m, z) {
  const p = group(g, 0.544, 0, z, q)
  const upholstery = mat({ color: 0x28232b })
  block(p, m.dark, 0, 0.328, 0, 1.515, 0.117, 0.429)
  block(p, upholstery, 0, 0.413, 0, 1.43, 0.088, 0.429)
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const x = a * 0.728,
        t = b * 0.204
      const line = new T.CatmullRomCurve3([
        new T.Vector3(x * 0.979, 0.035, t),
        new T.Vector3(x, 0.384, t),
        new T.Vector3(x * 1.018, 0.551, t),
      ])
      add(p, new T.TubeGeometry(line, 12, 0.027, 10), m.dark)
      for (const y of [0.047, 0.424, 0.521])
        add(p, new T.CylinderGeometry(0.034, 0.029, 0.018, 12), m.gold, x, y, t)
    }
    block(p, m.dark, a * 0.738, 0.567, 0, 0.079, 0.054, 0.492)
  }
}
function wall(g, m, x, z, yaw, w) {
  const p = group(g, x, 0, z, yaw)
  block(p, m.cream, 0, 2.791, -0.073, w, 5.568, 0.155)
  block(p, m.red, 0, 0.098, 0.048, w, 0.154, 0.129)
  for (const [height, b, d, finish] of [
    [1.057, 0.034, 0.089, m.gold],
    [3.674, 0.046, 0.091, m.gold],
    [4.719, 0.044, 0.093, m.gold],
  ]) {
    block(p, finish, 0, height, 0.039, w, b, d)
  }
}
// Re-letter the lintel along its local horizontal. Only the right
// part of the wooden door can be seen in AE240777.
function campana(m) {
  if (typeof document === 'undefined') return m.cream
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  const light = ctx.createLinearGradient(0, 0, 0, 128)
  light.addColorStop(0, '#b4a38d')
  light.addColorStop(0.28, '#d5c2ab')
  light.addColorStop(1, '#e0cdb9')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 1024, 128)
  ctx.font = '64px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#74624e'
  ctx.fillText('G A L E R I E    C A M P A N A', 512, 88)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return mat({ map })
}
function cornice(g, m, texture) {
  for (const [x, z, yaw, w] of [
    [C, 0.067, 0, 7.018],
    [C, 8.903, pi, 7.018],
    [0.067, D, q, 8.967],
    [6.953, D, -q, 8.967],
  ]) {
    const rail = group(g, x, 0, z, yaw)
    for (const [y, h, d, f] of [
      [4.811, 0.081, 0.19, m.cream],
      [4.866, 0.034, 0.206, m.gold],
      [5.004, 0.223, 0.178, m.gold],
      [5.154, 0.095, 0.21, m.cream],
      [5.222, 0.027, 0.251, m.gold],
      [5.297, 0.129, 0.239, m.cream],
      [5.369, 0.026, 0.276, m.gold],
      [5.417, 0.071, 0.268, m.cream],
      [5.465, 0.019, 0.316, m.gold],
    ]) {
      block(rail, f, 0, y, d * 0.389, w, h, d)
    }
    const motif = detail(texture, 'clarac649', 0.269, 0.145, 0.056, 0.045)
    const n = Math.ceil(w / 0.504)
    for (let i = 0; i < n; i++) panel(rail, motif, ((i + 0.5) * w) / n - w / 2, 5.013, 0.167, w / n, 0.227)
    for (let i = 0; i < w / 0.134; i++)
      block(rail, m.cream, i * 0.134 - w / 2, 5.299, 0.219, 0.072, 0.062, 0.102)
    for (const a of [-1, 1]) {
      const lamp = add(rail, new T.SphereGeometry(0.024, 10, 8), m.lamp, a * w * 0.246, 5.514, 0.282)
      lamp.scale.y = 0.55
    }
  }
  block(g, m.cream, C, 6.725, D, 7.03, 0.208, 8.97)
  const p = group(g, C, 6.576, D)
  p.rotation.x = q
  for (const [w, d, t, off] of [
    [3.562, 5.153, 0.03, 0.036],
    [3.64, 5.235, 0.027, 0.023],
    [4.735, 6.768, 0.022, 0.009],
  ]) {
    frame(p, m.gold, 0, 0, off, w, d, t, 0.036)
  }
}
export function claracRoom(scene, cuts, texture) {
  const [X, Z] = claracOrigin
  for (const [x, z, w, d] of claracCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z),
    m = roomFinishes(texture, claracOrigin, 'clarac')
  m.grey = mat({ color: 0x867b75 })
  panel(g, m.oak, C, 0.018, D, 7.034, 8.989).rotation.x = -q
  for (const [x, z, a] of portals) {
    const sign = Math.sign(a)
    panel(g, m.oak, x - sign * 0.369, 0.016, z, 0.975, 2.073).rotation.x = -q
    const arch = group(g, x, 0, z, a)
    portal(arch, m, 1.032, 3.216)
    wall(g, m, x, (z - 1.047) * 0.5, a, z - 1.047)
    wall(g, m, x, (z + 1.047 + 8.97) * 0.5, a, 8.97 - z - 1.047)
    for (const side of [-1, 1]) {
      const stem = group(arch, side * 1.704, 0, 0.163)
      for (const u of [-1, 1]) {
        block(stem, m.cream, u * 0.264, 2.798, 0, 0.345, 3.214, 0.124)
        block(stem, m.cream, u * 0.264, 4.377, 0, 0.43, 0.081, 0.207)
        for (const t of [-1, 1])
          add(stem, new T.TorusGeometry(0.071, 0.019, 8, 24), m.gold, u * 0.264 + t * 0.143, 4.457, 0.09)
      }
    }
    block(g, m.cream, x, 5.776, D, 0.137, 0.995, 8.974)
  }
  wall(g, m, C, 0.067, 0, 7.018)
  wall(g, m, C, 8.903, pi, 7.018)
  for (const x of windows) {
    windowBay(g, m, x)
    for (const sign of [-1, 1]) {
      const leaf = group(g, x + sign * 0.676, 0, 0.171, sign * 0.23)
      block(leaf, m.cream, 0, 2.435, 0, 0.22, 4.772, 0.177)
      for (const [y, h] of [
        [0.59, 0.783],
        [1.31, 0.39],
        [2.43, 1.69],
        [3.57, 0.39],
        [4.18, 0.677],
      ])
        frame(leaf, m.gold, 0, y, 0.103, 0.164, h, 0.012, 0.018)
    }
  }
  const south = group(g, C, 0, 8.84, pi)
  block(south, m.cream, 0, 1.663, 0.027, 1.83, 3.309, 0.114)
  frame(south, m.gold, 0, 1.657, 0.099, 1.84, 3.322, 0.086, 0.127)
  for (const s of [-1, 1]) {
    frame(south, m.gold, s * 0.422, 1.612, 0.105, 0.748, 2.937, 0.034, 0.021)
    block(south, m.gold, s * 0.434, 1.036, 0.126, 0.764, 0.049, 0.029)
  }
  // Closed doorway recorded in the Sully plan.
  panel(south, campana(m), 0, 3.507, 0.115, 1.84, 0.242)
  frame(south, m.gold, 0, 3.507, 0.117, 1.84, 0.242, 0.034, 0.047)
  for (const side of [-1, 1]) {
    block(south, m.gold, side * 0.957, 3.506, 0.097, 0.085, 0.307, 0.111)
    add(south, new T.SphereGeometry(0.029, 14, 10), m.gold, side * 0.088, 1.051, 0.187)
  }
  for (const [x, z, a, w] of [
    [1.355, 8.808, pi, 1.811],
    [5.665, 8.808, pi, 1.811],
    [C, 0.16, 0, 2.981],
    ...grisaille.filter((r) => Math.abs(r[3]) === q).map(([, x, z, a, w]) => [x, z, a, w]),
  ]) {
    const rail = group(g, x, 0, z, a)
    for (const [y, h] of [
      [0.621, 0.688],
      [2.409, 2.382],
    ]) {
      frame(rail, m.gold, 0, y, 0, w, h, 0.037, 0.04)
      frame(rail, m.gold, 0, y, -0.025, w + 0.096, h + 0.091, 0.013, 0.027)
    }
    if (Math.abs(a) === q) {
      panel(rail, m.grey, 0, 1.965, 0.015, w - 0.032, 1.538)
      frame(rail, m.gold, 0, 1.965, 0.02, w - 0.032, 1.538, 0.025, 0.024)
    }
  }
  for (const z of benches) settle(g, m, z)
  perimeter(g, m, [], grisaille)
  cornice(g, m, texture)
  batch(scene, [m.gold, m.red, m.cream, m.dark, m.sky, m.lamp, m.grey], 35)
}
