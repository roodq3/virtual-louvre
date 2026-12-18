import * as T from 'three'
import { add } from '../../core/scene.js'
const pi = Math.PI
function bead(g, m, x, y, z, a, b = a, c = a) {
  const geo = new T.SphereGeometry(1, 12, 9).scale(a, b, c)
  return add(g, geo, m, x, y, z)
}
function curve(g, m, points, r, n = 16) {
  return add(
    g,
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), n, r, 7),
    m,
  )
}
function turn(g, m, points, x = 0, y = 0, z = 0, sides = 24) {
  return add(
    g,
    new T.LatheGeometry(
      points.map((p) => new T.Vector2(...p)),
      sides,
    ),
    m,
    x,
    y,
    z,
  )
}
function crop(geo, x, y, w, h) {
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, x + uv.getX(i) * w, 1 - y - h + uv.getY(i) * h)
}
function rosette(g, m, x, y, z, k) {
  bead(g, m, x, y, z, k * 0.51, k * 0.54, k * 0.38)
  for (let j = 0; j < 7; j++) {
    const a = (2 * pi * j) / 7
    bead(
      g,
      m,
      x + 0.7 * k * Math.sin(a),
      y + 0.7 * k * Math.cos(a),
      z,
      k * 0.219,
      k * 0.44,
      k * 0.184,
    ).rotation.z = -a
  }
}
function candle(g, m, x, y, z, k) {
  turn(
    g,
    m.gilt,
    [
      [0.009, -0.056],
      [0.045, -0.024],
      [0.043, -0.015],
      [0.015, -0.011],
      [0.025, 0.024],
      [0, 0.026],
    ].map(([a, b]) => [a * k, b * k]),
    x,
    y,
    z,
    12,
  )
  add(g, new T.CylinderGeometry(0.012 * k, 0.014 * k, 0.152 * k, 9), m.porcelain, x, y + 0.096 * k, z)
  bead(g, m.flame, x, y + 0.186 * k, z, 0.012 * k, 0.029 * k, 0.012 * k)
}
function pendant(g, m, x, y, z, k) {
  curve(
    g,
    m.gilt,
    [
      [x, y + 0.08 * k, z],
      [x, y, z],
    ],
    0.003,
    3,
  )
  bead(g, m.crystal, x, y - 0.009 * k, z, 0.016 * k)
  const geo = new T.OctahedronGeometry(1).scale(0.032 * k, 0.065 * k, 0.029 * k)
  geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
  add(g, geo, m.crystal, x, y - 0.081 * k, z)
}
export { bead, curve, turn, crop, rosette, candle, pendant }
