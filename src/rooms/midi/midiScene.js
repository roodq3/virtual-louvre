import * as T from 'three'
import { add, mat, plane, group, box, batch } from '../../core/scene.js'
import { midiFinish } from './midiFinish.js'
import { midiOrigin, midiCuts, columnZ } from './midi.js'
const pi = Math.PI
const stone = (p, m, x, y, z, w, h, d) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z)
const profile = (p, m, x, y, z, rings, sides = 26) =>
  add(
    p,
    new T.LatheGeometry(
      rings.map(([r, h]) => new T.Vector2(r, h)),
      sides,
    ),
    m,
    x,
    y,
    z,
  )
function railing(g, m, x, z, length, angle) {
  const a = group(g, x, 0, z, angle)
  for (const [y, h, w] of [
    [0.09, 0.18, 0.24],
    [0.193, 0.037, 0.284],
    [0.249, 0.071, 0.236],
    [0.895, 0.063, 0.217],
    [0.953, 0.046, 0.245],
    [1.003, 0.062, 0.285],
  ])
    stone(a, m, 0, y, 0, length, h, w)
  const count = Math.round(length / 0.263)
  for (let i = 0; i < count; i++) {
    const x = length * ((i + 0.5) / count - 0.5)
    profile(
      a,
      m,
      x,
      0,
      0,
      [
        [0.093, 0.279],
        [0.093, 0.313],
        [0.076, 0.329],
        [0.063, 0.356],
        [0.073, 0.396],
        [0.087, 0.428],
        [0.082, 0.474],
        [0.063, 0.517],
        [0.042, 0.631],
        [0.043, 0.694],
        [0.063, 0.752],
        [0.083, 0.791],
        [0.072, 0.827],
        [0.097, 0.842],
        [0.097, 0.867],
      ],
      12,
    )
  }
}
function order(g, m, x, z) {
  const p = group(g, x, 0, z)
  for (const [y, h, w] of [
    [0.532, 1.064, 0.778],
    [0.06, 0.12, 0.891],
    [0.176, 0.095, 0.845],
    [0.956, 0.079, 0.818],
    [1.036, 0.084, 0.89],
    [1.119, 0.064, 0.833],
    [7.208, 0.108, 0.946],
    [7.302, 0.081, 1.003],
  ])
    stone(p, m, 0, y, 0, w, h, w)
  profile(
    p,
    m,
    0,
    0,
    0,
    [
      [0.401, 1.142],
      [0.41, 1.171],
      [0.393, 1.207],
      [0.351, 1.222],
      [0.336, 1.251],
      [0.357, 1.291],
      [0.36, 1.312],
      [0.338, 1.349],
      [0.304, 1.36],
      [0.306, 1.538],
      [0.255, 6.407],
      [0.275, 6.439],
      [0.277, 6.479],
      [0.253, 6.498],
      [0.298, 6.513],
      [0.298, 6.543],
      [0.256, 6.554],
      [0.286, 6.79],
      [0.318, 6.956],
      [0.396, 7.141],
      [0.419, 7.176],
    ],
    34,
  )
  // Two offset crowns of leaves, flared towards the volutes.
  for (let layer = 0; layer < 2; layer++)
    for (let j = 0; j < 10; j++) {
      const leaf = group(p, 0, 6.52 + layer * 0.173, 0, ((j + layer * 0.5) * pi) / 5)
      for (let k = -1; k <= 1; k++) {
        const blade = add(leaf, new T.SphereGeometry(1, 7, 5), m, k * 0.046, 0.137, 0.289 + layer * 0.054)
        blade.scale.set(0.034, 0.138 - Math.abs(k) * 0.023, 0.041)
        blade.rotation.x = 0.44
        blade.rotation.z = -k * 0.28
      }
      const tip = add(leaf, new T.SphereGeometry(1, 7, 5), m, 0, 0.227, 0.369 + layer * 0.045)
      tip.scale.set(0.06, 0.049, 0.073)
    }
  for (let j = 0; j < 4; j++) {
    const scroll = group(p, 0, 7.058, 0, ((j + 0.5) * pi) / 2)
    add(scroll, new T.TorusGeometry(0.083, 0.034, 6, 15), m, 0, 0, 0.488, pi / 2)
    stone(scroll, m, 0, 0.064, 0.492, 0.152, 0.065, 0.205)
  }
}
function lightBay(g, m, x, z, angle, w, y = 2.68, h = 3.84) {
  const a = group(g, x, 0, z, angle)
  stone(a, m.wall, 0, y, -0.04, w + 0.63, h + 0.44, 0.18)
  box(a, 0, y, 0.057, w + 0.134, h + 0.17, 0.078, 0x604637)
  add(a, plane(w, h), m.sky, 0, y, 0.124)
  for (const k of [-1, 1]) {
    stone(a, m.pale, k * (w / 2 + 0.159), y, 0.093, 0.167, h + 0.344, 0.34)
    stone(a, m.pale, 0, y + k * (h / 2 + 0.137), 0.108, w + 0.59, 0.136, 0.369)
  }
  box(a, 0, y, 0.157, 0.076, h, 0.072, 0x6c4e39)
  for (let j = -2; j <= 2; j++) box(a, 0, y + (j * h) / 6, 0.151, w, 0.052, 0.066, 0x684b36)
}
function alcove(g, m, x, z, angle) {
  const a = group(g, x, 0, z, angle)
  const r = 1.026
  // A blind arched recess on the centre line of each end wall.
  const material = mat({ color: 0x99836c })
  const shade = new T.Shape()
  shade.moveTo(-r, 0)
  shade.lineTo(-r, 3.5)
  for (let i = 0; i <= 36; i++) shade.lineTo(-r * Math.cos((pi * i) / 36), 3.5 + r * Math.sin((pi * i) / 36))
  shade.lineTo(r, 0)
  shade.closePath()
  const mesh = new T.ShapeGeometry(shade)
  const co = [],
    pos = mesh.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i)
    const f = 0.835 - 0.274 * t + 0.17 * Math.sin(pos.getY(i) * 0.747)
    co.push(f, f * 0.984, f * 0.944)
  }
  mesh.setAttribute('color', new T.Float32BufferAttribute(co, 3))
  material.vertexColors = true
  add(a, mesh, material, 0, 0, 0.008)
  for (let i = 0; i < 38; i++) {
    const t = (pi * (i + 0.5)) / 38
    stone(
      a,
      m,
      Math.cos(t) * (r + 0.031),
      3.5 + Math.sin(t) * (r + 0.031),
      0.044,
      0.068,
      0.09,
      0.106,
    ).rotation.z = t
  }
  for (const k of [-1, 1]) {
    stone(a, m, k * (r + 0.031), 1.75, 0.044, 0.068, 3.5, 0.106)
    stone(a, m, k * 1.335, 3.629, 0.075, 0.344, 7.256, 0.199)
    for (const [y, w, h] of [
      [0.257, 0.42, 0.408],
      [0.526, 0.48, 0.127],
      [6.901, 0.42, 0.483],
      [7.195, 0.584, 0.109],
    ])
      stone(a, m, k * 1.335, y, 0.198, w, h, 0.26)
  }
}
function palace(g, m) {
  const wall = (...args) => stone(g, m.wall, ...args)
  // West portal into 641 and asymmetric north doorway into 640.
  wall(-5.844, 4.832, 0.988, 0.223, 9.662, 1.975)
  wall(-5.986, 4.832, 9.769, 0.134, 9.662, 10.394)
  wall(-5.986, 6.926, 3.274, 0.134, 5.475, 2.612)
  wall(1.437, 4.831, 0.067, 9.209, 9.662, 0.101)
  wall(-4.57, 6.941, 0.073, 2.93, 5.436, 0.129)
  wall(5.978, 4.84, 7.384, 0.15, 9.68, 14.88)
  wall(0, 4.792, 14.788, 12.188, 9.77, 0.197)
  // Dressed returns at the two open portals.
  for (const z of [1.988, 4.58]) {
    stone(g, m.pale, -6.04, 2.17, z, 0.812, 4.36, 0.13)
    stone(g, m.pale, -5.739, 2.153, z, 0.164, 4.33, 0.231)
  }
  stone(g, m.pale, -5.985, 4.323, 3.271, 0.797, 0.214, 2.814)
  for (const x of [-5.825, -3.124]) stone(g, m.pale, x, 2.16, 0.026, 0.144, 4.356, 0.715)
  stone(g, m.pale, -4.47, 4.315, 0.027, 2.822, 0.191, 0.692)
  alcove(g, m.pale, 0, 0.135, 0)
  alcove(g, m.pale, 0, 14.681, pi)
  for (const k of [-1, 1]) {
    lightBay(g, m, k * 3.712, 14.64, pi, 1.862, 2.51, 3.875)
    for (const z of columnZ) order(g, m.pale, k * 1.615, z)
    for (const [y, h, d] of [
      [7.371, 0.074, 0.924],
      [7.503, 0.197, 0.858],
      [7.66, 0.139, 1.024],
      [7.762, 0.07, 1.103],
      [7.833, 0.066, 1.178],
    ]) {
      stone(g, m.pale, k * 1.615, y, 10.164, d, h, 9.141)
      stone(g, m.pale, k * 5.897, y, 7.38, 0.36 + (d - 0.84), h, 14.52)
      stone(g, m.pale, 0, y, k === 1 ? 14.546 : 0.281, 11.76, h, 0.36 + (d - 0.84))
    }
    for (let i = 0; i < 43; i++) stone(g, m.pale, k * 1.615, 7.622, 5.8 + i * 0.207, 1.067, 0.105, 0.11)
    for (const z of [1.334, 5.142, 9.771, 14.128]) {
      if (k < 0 && (z === 9.771 || z === 1.334)) continue
      stone(g, m.pale, k * 5.861, 3.689, z, 0.266, 7.257, 0.4)
    }
  }
  lightBay(g, m, 5.92, 3.395, -pi / 2, 2.331, 2.32, 4.125)
  lightBay(g, m, 5.919, 7.392, -pi / 2, 1.865, 2.817, 4.624)
  // High glazed door with a fanlight on the west wall.
  const a = group(g, -5.909, 0, 9.81, pi / 2)
  const glass = new T.CircleGeometry(1, 48, 0, pi)
  add(a, glass, mat({ color: 0x695b4d }), 0, 6.42, 0.055).scale.set(1.89, 1.56, 1)
  box(a, 0, 3.216, 0.027, 3.948, 6.456, 0.081, 0x473324)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 9; j++)
      box(
        a,
        (i - 2.5) * 0.631,
        0.48 + 0.659 * j,
        0.082,
        0.565,
        0.583,
        0.041,
        0x574e43 + 0x040404 * ((j + i) % 3),
      )
  for (let j = 0; j < 32; j++) {
    const t = (pi * (j + 0.5)) / 32
    box(a, 1.905 * Math.cos(t), 6.422 + 1.577 * Math.sin(t), 0.09, 0.114, 0.214, 0.11, 0x70513b).rotation.z =
      t
  }
  for (let j = 1; j < 8; j++) {
    const r = (pi * j) / 8
    const dx = 1.905 * Math.cos(r),
      dy = 1.577 * Math.sin(r)
    box(a, dx / 2, 6.422 + dy / 2, 0.107, Math.hypot(dx, dy), 0.054, 0.079, 0x473224).rotation.z = Math.atan2(
      dy,
      dx,
    )
  }
  // Shallow coffered ceiling between the entablatures.
  stone(g, m.wall, 0, 9.486, 7.309, 12.34, 0.205, 15.06)
  for (const x of [-5.762, -3.642, -1.611, 0, 1.611, 3.642, 5.762])
    stone(g, m.pale, x, 9.268, 7.305, 0.192, 0.28, 14.724)
  for (const z of [0.318, 3.189, 6.234, 10.266, 14.399]) stone(g, m.pale, 0, 9.187, z, 11.802, 0.169, 0.24)
  // The navy bench in the reverse photographs sits against the blind niche.
  box(g, 0, 0.315, 0.445, 2.386, 0.336, 0.649, 0x24283a)
  box(g, 0, 0.647, 0.254, 2.397, 0.495, 0.171, 0x20243a)
  for (const k of [-1, 1]) box(g, k * 1.006, 0.084, 0.415, 0.087, 0.161, 0.492, 0x343135)
}
function bridge(g, m) {
  for (const k of [-1, 1]) {
    railing(g, m.pale, k * 1.56, 8.24, 3.241, pi / 2)
    railing(g, m.pale, k * 1.56, 12.265, 3.236, pi / 2)
    railing(g, m.pale, k * 4.701, 6.012, 2.553, 0)
    // The stair returns below the bridge. The inter-level link remains at
    // the west head of the stair, inside the footprint on the visitor plan.
    for (let i = 0; i < 26; i++) {
      const y = -0.063 - 0.143 * i,
        z = 6.153 + 0.249 * i
      stone(g, m.pale, k * 3.922, y, z, 3.858, 0.137, 0.251)
      stone(g, m.wall, k * 3.922, y - 0.091, z + 0.124, 3.858, 0.194, 0.035)
    }
    stone(g, m.wall, k * 5.943, -1.955, 10.47, 0.22, 4.013, 8.871)
    stone(g, m.wall, k * 3.796, -1.955, 14.701, 4.56, 4.01, 0.175)
    stone(g, m.pale, k * 3.842, -3.724, 13.707, 4.133, 0.19, 2.264)
    stone(g, m.wall, k * 1.56, -1.94, 10.361, 0.233, 4.026, 8.77)
  }
  railing(g, m.pale, 0, 14.226, 2.482, 0)
  // Returned cornice of the bridge and the polished marble object plinths.
  for (const z of columnZ) for (const k of [-1, 1]) stone(g, m.wall, k * 1.61, -1.94, z, 0.687, 4.031, 0.605)
  stone(g, m.pale, 0, 0.551, 10.3, 1.18, 1.076, 3.44)
  stone(g, m.pale, -5.475, 1.21, 1.19, 0.404, 0.098, 0.402)
  profile(
    g,
    m.red,
    -5.475,
    0,
    1.19,
    [
      [0.214, 0],
      [0.214, 0.133],
      [0.185, 0.164],
      [0.172, 0.248],
      [0.172, 1.118],
      [0.189, 1.154],
      [0.189, 1.181],
    ],
    32,
  )
}
export function midiRoom(scene, cuts, texture) {
  const [X, Z] = midiOrigin
  for (const [x, z, w, d] of midiCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z)
  const m = {
    pale: midiFinish(texture, 'MIDI_LIME'),
    wall: midiFinish(texture, 'MIDI_WALL'),
    floor: midiFinish(texture, 'MIDI_FLOOR'),
    sky: midiFinish(texture, 'MIDI_SKY'),
    red: midiFinish(texture, 'MIDI_ROUGE'),
  }
  add(g, plane(12.116, 6.187), m.floor, 0, 0.014, 3.059).rotation.x = -pi / 2
  add(g, plane(2.992, 8.661), m.floor, 0, 0.014, 10.467).rotation.x = -pi / 2
  palace(g, m)
  bridge(g, m)
  batch(scene, [m.pale, m.wall, m.red, m.sky], 30)
}
