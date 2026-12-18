import * as T from 'three'
import { add, group, batch } from '../../core/scene.js'
import { block, frame, panel } from '../ramesside/ramessideScene.js'
import { bead, curve, turn } from '../rocaille/rocaille.js'
import { augusteOrigin, serviceSites, tableHeight as top } from './auguste.js'
import { augusteFinish, reflection } from './augusteFinish.js'

const [X, Z] = augusteOrigin,
  pi = Math.PI,
  q = pi / 2,
  sides = [-1, 1]
const ring = (g, m, r, y, w = 0.002) => {
  add(g, new T.TorusGeometry(r, w, 6, 48), m, 0, y, 0).rotation.x = q
}
function chisel(g, m, profile, flutes = 0, amount = 0.002) {
  const o = turn(g, m, profile, 0, 0, 0, flutes ? flutes * 4 : 56)
  if (flutes) {
    const geo = o.geometry,
      p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getX(i), p.getZ(i))
      const shift = amount * (Math.cos(flutes * a) - 0.35)
      p.setX(i, p.getX(i) + shift * Math.sin(a))
      p.setZ(i, p.getZ(i) + shift * Math.cos(a))
    }
    geo.computeVertexNormals()
  }
  return o
}
function finial(g, m, y) {
  const h = group(g, 0, y, 0)
  turn(h, m, [
    [0.023, 0],
    [0.025, 0.005],
    [0.011, 0.011],
    [0.014, 0.019],
    [0.019, 0.028],
    [0.016, 0.039],
    [0, 0.052],
  ])
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 8; k++) {
      const a = ((k + j * 0.5) * pi) / 4,
        r = j === 2 ? 0.012 : 0.016
      bead(h, m, r * Math.cos(a), 0.02 + j * 0.011, r * Math.sin(a), 0.004, 0.007, 0.004)
    }
}
function dish(g, m, r) {
  const k = r / 0.125
  const p = group(g, 0, 0, 0)
  p.scale.setScalar(k)
  chisel(p, m, [
    [0, 0.001],
    [0.084, 0.001],
    [0.097, 0.008],
    [0.101, 0.012],
    [0.122, 0.013],
    [0.125, 0.016],
    [0.12, 0.017],
    [0.101, 0.015],
    [0.096, 0.01],
    [0.088, 0.005],
    [0, 0.005],
  ])
  ring(p, m, 0.122, 0.016, 0.0017)
  ring(p, m, 0.098, 0.013, 0.0012)
}
function cover(g, m, big) {
  const b = group(g, 0, 0, 0)
  if (big) b.scale.setScalar(1.46)
  const o = chisel(
    b,
    m,
    [
      [0, 0.002],
      [0.134, 0.002],
      [0.138, 0.005],
      [0.137, 0.01],
      [0.121, 0.018],
      [0.11, 0.031],
      [0.097, 0.077],
      [0.099, 0.085],
      [0.096, 0.092],
      [0.102, 0.1],
      [0.1, 0.105],
      [0.089, 0.11],
      [0.053, 0.119],
      [0.013, 0.121],
      [0, 0.122],
    ],
    45,
    0.0017,
  )
  const { position: p } = o.geometry.attributes
  for (let i = 0; i < p.count; i++) {
    const v = 1 + 0.049 * Math.cos(5 * Math.atan2(p.getX(i), p.getZ(i)))
    p.setX(i, p.getX(i) * v)
    p.setZ(i, p.getZ(i) * v)
  }
  o.geometry.computeVertexNormals()
  const tip = group(b, 0, 0.12, 0)
  tip.scale.y = 0.86
  finial(tip, m, 0)
}
function tureen(g, m, shallow) {
  const stand = group(g, 0, 0, 0)
  if (shallow) stand.scale.z = 0.82
  dish(stand, m, shallow ? 0.249 : 0.229)
  const p = group(stand, 0, 0.013, 0)
  if (shallow) {
    p.scale.x = 1.09
    p.scale.y = 0.833
  }
  chisel(
    p,
    m,
    [
      [0.095, 0],
      [0.101, 0.007],
      [0.1, 0.018],
      [0.073, 0.025],
      [0.055, 0.042],
      [0.053, 0.073],
      [0.078, 0.089],
      [0.111, 0.108],
      [0.132, 0.135],
      [0.146, 0.17],
      [0.149, 0.223],
      [0.159, 0.238],
      [0.16, 0.249],
      [0.151, 0.255],
      [0.043, 0.255],
      [0, 0.255],
    ],
    40,
    0.0016,
  )
  for (const [r, y] of [
    [0.098, 0.015],
    [0.054, 0.06],
    [0.15, 0.209],
    [0.158, 0.248],
    [0.152, 0.269],
  ])
    ring(p, m, r, y, 0.004)
  chisel(
    p,
    m,
    [
      [0.15, 0.253],
      [0.156, 0.259],
      [0.151, 0.271],
      [0.128, 0.28],
      [0.092, 0.301],
      [0.064, 0.327],
      [0.026, 0.345],
      [0, 0.348],
    ],
    44,
    0.0018,
  )
  finial(p, m, 0.347)
  for (const s of sides) {
    const a = group(p, 0, 0, 0, s === 1 ? 0 : pi)
    curve(
      a,
      m,
      [
        [0.133, 0.157, 0],
        [0.186, 0.181, 0],
        [0.198, 0.231, 0],
        [0.166, 0.244, 0],
        [0.145, 0.211, 0],
      ],
      0.013,
    )
    bead(a, m, 0.198, 0.237, 0, 0.025, 0.029, 0.026)
    for (const j of sides) bead(a, m, 0.191, 0.213, 0.024 * j, 0.013, 0.031, 0.011)
    const k = add(a, new T.TorusGeometry(0.031, 0.0043, 6, 24), m, 0, 0.17, 0.145)
    k.rotation.x = -0.22
  }
}
function candelabrum(g, m) {
  chisel(
    g,
    m,
    [
      [0, 0.002],
      [0.08, 0.002],
      [0.084, 0.009],
      [0.079, 0.018],
      [0.065, 0.023],
      [0.056, 0.032],
      [0.038, 0.049],
      [0.025, 0.064],
      [0.016, 0.088],
      [0.013, 0.137],
      [0.021, 0.22],
      [0.022, 0.231],
      [0.017, 0.24],
      [0.021, 0.279],
      [0.029, 0.3],
      [0.025, 0.333],
      [0.009, 0.351],
      [0.008, 0.457],
      [0, 0.471],
    ],
    24,
    0.001,
  )
  for (const [a, b] of [
    [0.075, 0.016],
    [0.024, 0.068],
    [0.018, 0.129],
    [0.022, 0.24],
    [0.026, 0.314],
  ])
    ring(g, m, a, b)
  const socket = (x, h) => {
    const a = group(g, x, h, 0)
    turn(a, m, [
      [0.007, 0],
      [0.012, 0.006],
      [0.033, 0.009],
      [0.033, 0.014],
      [0.013, 0.016],
      [0.017, 0.028],
      [0.014, 0.061],
      [0.018, 0.068],
      [0.018, 0.078],
      [0.012, 0.078],
      [0.011, 0.063],
      [0, 0.063],
    ])
    ring(a, m, 0.032, 0.013)
    ring(a, m, 0.016, 0.068)
  }
  socket(0, 0.477)
  for (let i = 0; i < 3; i++) {
    const a = group(g, 0, 0, 0, (i * 2 * pi) / 3 - 0.11)
    curve(
      a,
      m,
      [
        [0.005, 0.305, 0],
        [0.04, 0.368, 0],
        [0.082, 0.346, 0.005],
        [0.14, 0.359, 0],
        [0.158, 0.401, 0],
        [0.149, 0.416, 0],
      ],
      0.0065,
      24,
    )
    curve(
      a,
      m,
      [
        [0.063, 0.351, 0],
        [0.092, 0.336, -0.002],
        [0.112, 0.348, 0],
        [0.09, 0.359, 0],
      ],
      0.0036,
    )
    bead(a, m, 0.023, 0.298, 0, 0.011, 0.023, 0.013)
    bead(a, m, 0.024, 0.325, 0, 0.01, 0.014, 0.01)
    curve(
      a,
      m,
      [
        [0.011, 0.121, 0],
        [0.026, 0.23, -0.005],
        [0.023, 0.279, 0.005],
        [0.03, 0.298, 0],
      ],
      0.007,
    )
    socket(0.151, 0.408)
  }
}
function cruets(g, m, glass) {
  const tray = group(g, 0, 0, 0)
  tray.scale.z = 0.57
  dish(tray, m, 0.16)
  ring(tray, m, 0.149, 0.022, 0.005)
  for (const s of sides) {
    const a = group(g, s * 0.066, 0.02, 0)
    for (const y of [0.013, 0.05, 0.074]) ring(a, m, 0.047, y, 0.0026)
    for (const j of sides)
      turn(
        a,
        m,
        [
          [0.005, 0.01],
          [0.002, 0.065],
          [0.005, 0.079],
        ],
        0.047 * j,
      )
    chisel(
      a,
      glass,
      [
        [0.026, 0.005],
        [0.04, 0.014],
        [0.043, 0.065],
        [0.039, 0.096],
        [0.023, 0.114],
        [0.015, 0.13],
        [0.016, 0.184],
        [0.021, 0.195],
        [0, 0.2],
      ],
      12,
      0.003,
    )
    ring(a, m, 0.02, 0.196, 0.004)
    turn(a, m, [
      [0.023, 0.196],
      [0.029, 0.202],
      [0.024, 0.211],
      [0.009, 0.217],
      [0.008, 0.227],
      [0, 0.23],
    ])
    bead(a, m, 0, 0.233, 0, 0.01, 0.014, 0.01)
    curve(
      g,
      m,
      [
        [s * 0.136, 0.03, 0],
        [s * 0.155, 0.053, 0],
        [s * 0.143, 0.068, 0],
        [s * 0.127, 0.06, 0],
      ],
      0.005,
    )
  }
}
function fold(g, m, front, side) {
  const geo = new T.PlaneGeometry(front ? 5.12 : 1.52, front ? 0.34 : 0.19, front ? 144 : 54, 8)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      k = 1 - geo.attributes.uv.getY(i)
    p.setZ(i, k * (0.014 + 0.009 * Math.cos(21 * x) + 0.004 * Math.cos(x * 56)))
    p.setY(i, p.getY(i) + k * k * 0.015 * Math.cos(8 * x))
  }
  geo.computeVertexNormals()
  add(
    g,
    geo,
    m,
    front ? 0 : side * 2.56,
    top - (front ? 0.17 : 0.095),
    5.64 + (front ? side * 0.76 : 0),
  ).rotation.y = front ? (side > 0 ? 0 : pi) : side * q
}
function table(g, m) {
  block(g, m.edge, 0, 0.417, 5.64, 4.92, 0.818, 1.378)
  block(g, m.rim, 0, 0.081, 5.64, 4.952, 0.021, 1.397)
  panel(g, m.linen, 0, top, 5.64, 5.12, 1.52).rotation.x = -q
  for (const s of sides) {
    fold(g, m.linen, true, s)
    fold(g, m.linen, false, s)
  }
}
function hang(g, m, w) {
  const geo = new T.PlaneGeometry(4.79, 2.85, 116, 24),
    p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    p.setZ(
      i,
      0.007 * Math.sin(11 * x + 0.4 * y) +
        0.003 * Math.cos(17.1 * x) * Math.sin(y) +
        0.014 * Math.exp(-5 * (y + 1.43)),
    )
    p.setY(i, y - 0.012 * Math.cos(x * 2.63) - 0.006 * Math.sin(5.7 * x))
  }
  geo.computeVertexNormals()
  const tapestry = add(g, geo, m.wool, w.x - X, w.y, w.z - Z)
  tapestry.rotation.y = pi
  tapestry.userData.art = w.id
  return tapestry
}
const mirrors = [-2.579, 2.579]
function reflections(g, objects) {
  const mats = new Map()
  for (const mirror of mirrors)
    for (const o of objects) {
      const key = o.material.uuid + mirror
      if (!mats.has(key)) mats.set(key, reflection(o.material, mirror))
      const proxy = add(g, o.geometry, mats.get(key))
      proxy.position.copy(o.position)
      proxy.rotation.copy(o.rotation)
      proxy.raycast = () => {}
    }
}
export function augusteRoom(scene, cuts, texture) {
  // The southern recess has no through opening. Keep the wide transverse route.
  for (const [x, z, w, d] of [
    [0, 5.998, 2.657, 1.164],
    [0, 0.091, 3.1, 0.085],
    [-3.05, 1.399, 0.071, 1.318],
    [2.834, 1.399, 0.071, 1.318],
    [-2.668, 4.39, 0.128, 0.173],
    [2.668, 4.39, 0.128, 0.173],
  ])
    cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = new T.Group(),
    m = augusteFinish(texture, false)
  panel(g, m.parquet, -0.106, 0.031, 2.176, 6.09, 4.323).rotation.x = -q
  panel(g, m.parquet, 0, 0.031, 5.724, 5.43, 2.782).rotation.x = -q
  panel(g, m.ceiling, -0.1, 4.176, 3.612, 6.1, 7.185).rotation.x = q
  block(g, m.charcoal, 0, 2.088, 7.193, 5.45, 4.176, 0.122)
  block(g, m.charcoal, -0.136, 2.088, 0.084, 6.038, 4.176, 0.121)
  for (const s of sides) {
    const x = s < 0 ? -3.05 : 2.834
    block(g, m.charcoal, x, 2.08, 1.393, 0.118, 4.172, 2.675)
    block(g, m.charcoal, x, 3.838, 3.537, 0.133, 0.674, 1.703)
    block(g, m.rim, x, 3.51, 3.537, 0.162, 0.042, 1.705)
    block(g, m.charcoal, (x + s * 2.627) / 2, 2.081, 4.381, Math.abs(x - s * 2.627) + 0.146, 4.162, 0.149)
    for (const y of [0.095, 0.143, 3.971, 4.066]) block(g, m.rim, x - s * 0.06, y, 1.386, 0.065, 0.032, 2.67)
    const a = group(g, s * 2.579, 0, 5.757, -s * q)
    block(a, m.charcoal, 0, 2.081, -0.117, 2.824, 4.162, 0.079)
    block(a, m.edge, 0, 1.98, -0.05, 2.437, 3.16, 0.022)
    frame(a, m.rim, 0, 1.985, 0, 2.352, 3.04, 0.044, 0.038)
    frame(a, m.edge, 0, 1.985, 0.012, 2.442, 3.132, 0.012, 0.031)
    block(a, m.edge, 0, 0.218, -0.01, 2.73, 0.428, 0.077)
    block(a, m.rim, 0, 0.14, 0.014, 2.734, 0.024, 0.088)
  }
  for (const y of [0.075, 0.154, 3.989, 4.048]) block(g, m.edge, -0.114, y, 0.165, 5.981, 0.031, 0.058)
  block(g, m.edge, 0, 4.127, 5.64, 5.31, 0.08, 0.084)
  for (let j = -2; j <= 2; j++) {
    const h = group(g, j * 1.1, 3.972, 5.64)
    turn(h, m.edge, [
      [0.073, 0],
      [0.074, 0.124],
      [0.051, 0.151],
      [0.044, 0.19],
    ])
    turn(h, m.lamp, [
      [0, 0.002],
      [0.061, 0.002],
      [0.067, 0.006],
    ])
  }
  batch(g, Object.values(m))
  g.position.set(X, 0, Z)
  scene.add(g)
}

export function augusteObject(scene, w, texture) {
  const g = new T.Group(),
    m = augusteFinish(texture)
  const tapestry = hang(g, m, w)
  const reflect = [tapestry]
  for (const site of serviceSites) {
    const b = new T.Group(),
      type = site.ref
    if (type === 'linen624') table(b, m)
    if (type === 'plates624') dish(b, m.metal, 0.125)
    if (type === 'pots624') tureen(b, m.metal, [9, 12, 18].includes(serviceSites.indexOf(site)))
    if (type === 'covers624' || type === 'large624') cover(b, m.metal, type === 'large624')
    if (type === 'lights624') candelabrum(b, m.metal)
    if (type === 'cruets624') cruets(b, m.metal, m.glass)
    batch(b, [m.metal, m.glass, m.linen, m.rim, m.edge])
    for (const obj of [...b.children]) {
      if (!obj.isMesh) continue
      if (type !== 'linen624') obj.position.set(site.x - X, top, site.z - Z)
      if (type !== 'linen624' || obj.material === m.linen) obj.userData.roomCase = site
      reflect.push(obj)
      g.add(obj)
    }
  }
  reflections(g, reflect)
  g.position.set(X, 0, Z)
  scene.add(g)
  return [tapestry]
}
