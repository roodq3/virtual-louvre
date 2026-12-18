import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { picotOrigin, picotCuts, picot, grisaille, islands } from './picot.js'
import { roomFinishes, block, panel, frame, portal, display, windowBay, vault } from '../ramesside/ramessideScene.js'
import { glassTable, wainscot } from '../vernet/vernetScene.js'
const pi = Math.PI,
  q = pi / 2
// UVs use the original uncropped photographs in the visitor's album.
function detail(texture, file, x, y, w, h) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      photo: { value: texture('/rooms/' + file + '.jpg', 2048) },
      bounds: { value: new T.Vector4(x, 1 - y - h, w, h) },
    },
    vertexShader:
      'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 st;uniform sampler2D photo;uniform vec4 bounds;
 void main(){
 vec3 c=texture2D(photo,bounds.xy+st*bounds.zw).rgb;
 gl_FragColor=vec4(c*(.76+.26*smoothstep(.0,.3,st.y)),1.);
 #include <colorspace_fragment>
 }`,
  })
}
function mantel(g, m, texture) {
  const p = group(g, 4.03, 0, 0.16)
  const inlay = (x, y, z, w, h, ...rect) => panel(p, detail(texture, 'mantel644', ...rect), x, y, z, w, h)
  block(p, m.dark, 0, 0.531, 0.227, 1.4, 1.056, 0.417)
  inlay(0, 0.566, 0.438, 1.23, 0.982, 0.315, 0.305, 0.352, 0.51)
  block(p, m.red, 0, 0.035, 0.327, 2.069, 0.056, 0.655)
  for (const dir of [-1, 1]) {
    const x = 0.819 * dir
    block(p, m.cream, x, 0.567, 0.277, 0.34, 1.054, 0.543)
    block(p, m.cream, x, 0.154, 0.291, 0.38, 0.236, 0.57)
    block(p, m.cream, x, 1.044, 0.273, 0.373, 0.076, 0.574)
    inlay(x, 0.638, 0.551, 0.174, 0.751, dir < 0 ? 0.098 : 0.825, 0.296, 0.067, 0.501)
    frame(p, m.gold, x, 0.638, 0.549, 0.176, 0.749, 0.008, 0.014)
  }
  block(p, m.cream, 0, 1.202, 0.277, 1.98, 0.247, 0.561)
  inlay(0, 1.208, 0.565, 1.797, 0.176, 0.105, 0.14, 0.79, 0.106)
  frame(p, m.gold, 0, 1.209, 0.563, 1.798, 0.177, 0.011, 0.018)
  for (const [y, w, h, d, finish] of [
    [1.347, 2.012, 0.055, 0.568, m.gold],
    [1.393, 2.064, 0.052, 0.594, m.cream],
    [1.432, 2.121, 0.042, 0.599, m.cream],
  ])
    block(p, finish, 0, y, d * 0.5, w, h, d)
  // Glazed panel above the shelf. The original is flanked by two cases.
  frame(p, m.gold, 0, 2.537, 0.104, 1.772, 2.103, 0.052, 0.062)
  panel(p, mat({ color: 0xbab7a2 }), 0, 2.537, 0.087, 1.772, 2.103)
}
function threshold(arch, m, texture) {
  const relief = new T.CircleGeometry(1.017, 64, 0, pi)
  const uv = relief.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 2 - 1)
  add(arch, relief, detail(texture, 'picot644', 0.421, 0.148, 0.158, 0.122), 0, 3.134, -0.101)
  for (const side of [-1, 1]) {
    block(arch, m.dark, 0.926 * side, 1.574, -0.155, 0.234, 3.148, 0.25)
    block(arch, m.gold, 0.852 * side, 1.575, 0.008, 0.09, 3.151, 0.09)
    block(arch, m.gold, 0.967 * side, 1.575, -0.018, 0.057, 3.151, 0.079)
  }
  block(arch, m.dark, 0, 3.131, -0.16, 2.062, 0.165, 0.253)
  block(arch, m.gold, 0, 3.098, 0.01, 1.796, 0.09, 0.091)
  block(arch, m.gold, 0, 3.203, -0.017, 2.015, 0.051, 0.08)
}
export function picotRoom(scene, cuts, texture) {
  const [X, Z] = picotOrigin
  for (const [x, z, w, d] of picotCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z),
    m = roomFinishes(texture, picotOrigin, 'picot')
  m.iron = mat({ color: 0x202023 })
  m.edge = mat({ color: 0xb6bbb6, transparent: true, opacity: 0.57 })
  m.white = mat({ color: 0xfff9e9 })
  panel(g, m.oak, 4.03, 0.018, 4.485, 8.073, 8.989).rotation.x = -q
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 0.064 : 7.996,
      yaw = sign * q
    panel(g, m.oak, x - sign * 0.32, 0.016, 4.94, 0.832, 2.071).rotation.x = -q
    for (const [z, w] of [
      [1.89, 3.82],
      [7.515, 2.96],
    ])
      wainscot(group(g, x, 0, z, yaw), m, w)
    const arch = group(g, x, 0, 4.94, yaw)
    portal(arch, m, 1.059, 3.217)
    if (sign === 1) threshold(arch, m, texture)
    for (const side of [-1, 1]) {
      const stem = group(arch, side * 1.667, 0, 0.18)
      for (const a of [-1, 1]) {
        block(stem, m.cream, a * 0.263, 2.81, 0, 0.339, 3.24, 0.112)
        block(stem, m.cream, a * 0.263, 4.331, 0, 0.418, 0.084, 0.209)
        for (const t of [-1, 1])
          add(stem, new T.TorusGeometry(0.066, 0.018, 8, 24), m.gold, a * 0.263 + t * 0.139, 4.426, 0.087)
      }
    }
    block(g, m.cream, x, 5.721, 4.48, 0.15, 0.77, 8.99)
    for (const z of [7.54, 1.731]) {
      const stand = display(g, m, x + sign * 0.043, z, yaw, 1.28, 1.3)
      if (sign === -1 && z > 5) stand.scale.z = 0.59
    }
  }
  wainscot(group(g, 4.03, 0, 0.061), m, 8.08)
  wainscot(group(g, 4.03, 0, 8.906, pi), m, 8.08)
  for (const x of [0.89, 7.17]) windowBay(g, m, x)
  for (const x of [2.347, 5.713]) display(g, m, x, 0.106, 0, 1.303, 1.3)
  mantel(g, m, texture)
  display(g, m, 4.03, 8.842, pi, 6.203, 1.3, [-1.86, -0.62, 0.62, 1.86]).scale.z = 0.83
  for (const [, x, z, a, w] of grisaille) {
    const rail = group(g, x, 4.179, z, a)
    for (const [pad, dep, thick, finish] of [
      [0, 0, 0.032, m.gold],
      [0.071, -0.022, 0.022, m.cream],
      [0.121, -0.036, 0.014, m.gold],
    ])
      frame(rail, finish, 0, 0, dep, w + pad, 0.65 + pad, thick, 0.038)
  }
  for (const entry of islands) {
    const [n, x, z, w, d, deck] = entry
    glassTable(
      g,
      m,
      entry,
      picot
        .filter((piece) => Math.abs(piece.s - x) < w / 2 && Math.abs(piece.t - z) < d / 2)
        .map((piece) => ({ ...piece, ramCase: n })),
    )
    if (n === 2) block(g, m.iron, x, deck * 0.5, z, w - 0.01, deck - 0.018, d - 0.01)
  }
  const disc = detail(texture, 'disc644', 0.069, 0.219, 0.923, 0.349)
  vault(g, m, [disc, disc, disc, disc], false, true)
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.iron, m.white, m.trim, m.lamp], 35)
}
