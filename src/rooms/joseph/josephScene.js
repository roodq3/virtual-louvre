import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { josephOrigin, josephCuts, joseph, grisaille, islands } from './joseph.js'
import { roomFinishes, block, panel, frame, portal, display, windowBay, vault } from '../ramesside/ramessideScene.js'
import { glassTable, wainscot } from '../vernet/vernetScene.js'
const pi = Math.PI,
  q = pi / 2
function mount(g, m, w) {
  const h = w.y - w.fh / 2
  const shelf = [1936, 1937, 1938, 1939, 1940, 1954, 1958, 1959].includes(w.id) ? 0.27 : 1.365
  if (w.ramCase === 9) {
    for (const sign of [-1, 1])
      block(g, m.trim, w.s + 0.068, h + 0.01, w.t + sign * w.fw * 0.39, 0.164, 0.007, 0.011)
  } else if (h > shelf + 0.002) {
    const tall = w.id === 1952 || w.id === 1953
    block(
      g,
      tall ? m.iron : w.ramCase === 6 ? m.white : m.dark,
      w.s,
      (shelf + h) * 0.5,
      w.t,
      tall ? 0.009 : w.fw + 0.02,
      h - shelf,
      tall ? 0.009 : w.fd + 0.017,
    )
    if (tall) block(g, m.iron, w.s, shelf + 0.003, w.t, w.fw + 0.01, 0.006, w.fd + 0.012)
  }
  if (w.ramCase === 9) return
  const halo = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;void main(){gl_FragColor=vec4(.16,.086,.035,.45*exp(-16.*dot(p,p)));}',
  })
  panel(
    g,
    halo,
    w.s,
    shelf + 0.002,
    w.t,
    Math.min(1.26, w.fw * 1.58),
    Math.min(0.377, w.fd * 1.56),
  ).rotation.x = -q
}
// Reference photographs of the west bronze relief, northeastern sightline
// and corner swags. Only the narrow strips visible in the views are sampled.
function cove(texture, file, rect) {
  const [x, y, w, h] = rect
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      photo: { value: texture('/rooms/' + file + '.jpg', 2048) },
      bounds: { value: new T.Vector4(x, 1 - y - h, w, h) },
    },
    vertexShader:
      'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform sampler2D photo;uniform vec4 bounds;
 void main(){vec3 c=texture2D(photo,bounds.xy+p*bounds.zw).rgb;
 gl_FragColor=vec4(c*(.66+.31*smoothstep(0.,.35,p.y)),1.);
 #include <colorspace_fragment>
 }`,
  })
}
export function josephRoom(scene, cuts, texture) {
  const [X, Z] = josephOrigin
  for (const [x, z, w, d] of josephCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z)
  const m = roomFinishes(texture, josephOrigin, true)
  m.iron = mat({ color: 0x201f1d })
  m.edge = mat({ color: 0xb6bbb6, transparent: true, opacity: 0.57 })
  m.white = mat({ color: 0xfff6e3 })
  panel(g, m.oak, 5.785, 0.018, 4.485, 11.588, 8.991).rotation.x = -q
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 0.064 : 11.506,
      yaw = sign * q
    panel(g, m.oak, x - sign * 0.537, 0.015, 4.94, 1.24, 2.09).rotation.x = -q
    for (const [z, w] of [
      [1.89, 3.82],
      [7.515, 2.96],
    ])
      wainscot(group(g, x, 0, z, yaw), m, w)
    const arch = group(g, x, 0, 4.94, yaw)
    portal(arch, m, 1.059, 3.217)
    // Recessed panels and gilded rosettes on the intrados.
    for (let i = 0; i < 11; i++) {
      const a = ((i + 0.5) * pi) / 11
      const bay = group(arch, 1.06 * Math.cos(a), 3.217 + 1.06 * Math.sin(a), -0.416)
      bay.rotation.order = 'ZXY'
      bay.rotation.z = a - pi / 2
      bay.rotation.x = pi / 2
      block(bay, m.cream, 0, 0, -0.035, 0.31, 0.791, 0.078)
      frame(bay, m.gold, 0, 0, 0.012, 0.218, 0.35, 0.018, 0.022)
      panel(bay, m.dark, 0, 0, 0.011, 0.215, 0.346)
      for (let k = 0; k < 6; k++) {
        const t = (k * pi) / 3
        add(
          bay,
          new T.SphereGeometry(0.031, 8, 6),
          m.gold,
          0.045 * Math.cos(t),
          0.067 * Math.sin(t),
          0.023,
        ).scale.set(0.92, 1.34, 0.6)
      }
    }
    block(g, m.cream, x, 5.721, 4.48, 0.15, 0.77, 8.99)
    display(g, m, x + sign * 0.043, 7.495, yaw, 1.425, 1.301)
    display(g, m, x + sign * 0.043, 1.709, yaw, 1.525, 1.301)
  }
  wainscot(group(g, 5.785, 0, 0.061), m, 11.595)
  wainscot(group(g, 5.785, 0, 8.906, pi), m, 11.593)
  for (const x of [1.41, 5.78, 10.167]) windowBay(g, m, x)
  for (const x of [3.638, 7.94]) {
    display(g, m, x, 0.106, 0, 2.9, 1.3, [0])
    for (const s of [-1, 1]) block(g, m.dark, x + s * 0.729, 0.75, 0.818, 0.038, 1.068, 0.062)
  }
  for (const x of [2.735, 8.635]) {
    display(g, m, x, 8.842, pi, 4.102, 1.3, [-0.682, 0.682])
    for (const s of [-1, 0, 1]) block(g, m.dark, x + s * 1.365, 0.75, 8.111, 0.04, 1.066, 0.061)
  }
  const mirror = group(g, 5.695, 0, 8.841, pi)
  frame(mirror, m.gold, 0, 2.427, 0.148, 1.35, 2.3, 0.066, 0.069)
  panel(mirror, m.cream, 0, 2.427, 0.12, 1.35, 2.3)
  for (const [, x, z, a, w] of grisaille) {
    const rail = group(g, x, 4.179, z, a)
    for (const [pad, dep, thick, finish] of [
      [0, 0, 0.032, m.gold],
      [0.071, -0.022, 0.022, m.cream],
      [0.121, -0.036, 0.014, m.gold],
    ])
      frame(rail, finish, 0, 0, dep, w + pad, 0.65 + pad, thick, 0.038)
  }
  for (const ob of joseph) if (ob.ramCase && ![7, 17].includes(ob.ramCase)) mount(g, m, ob)
  for (const entry of islands) {
    glassTable(g, m, entry, joseph)
    if (!entry[0])
      block(
        g,
        m.iron,
        entry[1],
        entry[5] * 0.5,
        entry[2],
        entry[3] - 0.028,
        entry[5] - 0.018,
        entry[4] - 0.015,
      )
  }
  const garland = cove(texture, 'vine643', [0.168, 0.075, 0.185, 0.094])
  const bands = [
    garland,
    garland,
    cove(texture, 'cove643', [0.003, 0.103, 0.994, 0.296]),
    cove(texture, 'gallery643', [0.003, 0.104, 0.336, 0.075]),
  ]
  vault(g, m, bands, true)
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.iron, m.white, m.trim, m.lamp], 35)
}
