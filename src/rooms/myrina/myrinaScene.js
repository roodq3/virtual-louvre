import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import { myrinaOrigin, myrinaCuts, myrina, grisaille, islands, wallCases, myrinaZone } from './myrina.js'
import { roomFinishes, block, panel, frame, portal, display, windowBay, vault } from '../ramesside/ramessideScene.js'
import { wainscot } from '../vernet/vernetScene.js'
const pi = Math.PI,
  q = pi / 2
// UVs use the original uncropped photographs in the visitor's album.
export function detail(texture, file, x, y, w, h) {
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
// Four Pompeian views on the cove. Rectify the sloping edges of the
// vase and leaf ornament separately from the frontal city photographs.
function town(tex, name) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      scene646: { value: tex('/rooms/' + name + '646.jpg', 1024) },
      corner: { value: tex('/rooms/vases646.jpg', 1024) },
    },
    vertexShader:
      'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 st;uniform sampler2D scene646,corner;
 void main(){
 vec2 p=vec2(abs(st.x-.5),st.y);
 float u=clamp((p.x-.201)/(.295-.105*p.y),0.,1.);
 vec2 lower=mix(vec2(.108,.619),vec2(.537,.254),u);
 vec2 upper=mix(vec2(.207,.907),vec2(.537,.61),u);
 vec2 uv=mix(lower,upper,p.y);
 vec3 a=texture2D(corner,uv).rgb;
 vec3 b=texture2D(scene646,vec2(.5+(st.x-.5)*2.17,.17+.65*st.y)).rgb;
 gl_FragColor=vec4(mix(b,a,smoothstep(.196,.202,p.x))*(.72+.31*p.y),1.);
 #include <colorspace_fragment>
 }`,
  })
}
export function mantel(g, m, texture, cx = 4.03, reflection = null) {
  const p = group(g, cx, 0, 8.812, pi)
  const stone = mat({ color: 0x272835 })
  block(p, m.dark, 0, 0.604, 0.113, 1.694, 1.18, 0.209)
  block(p, stone, 0, 0.086, 0.301, 2.085, 0.12, 0.647)
  for (const a of [-1, 1]) {
    block(p, stone, a * 0.865, 0.639, 0.237, 0.243, 1.105, 0.47)
    block(p, m.gold, a * 0.865, 0.167, 0.249, 0.262, 0.083, 0.485)
    frame(p, m.gold, a * 0.864, 0.66, 0.477, 0.201, 0.87, 0.011, 0.016)
    for (const r of [0.061, 0.081])
      add(p, new T.TorusGeometry(r, 0.007, 6, 22), m.gold, a * 0.863, 0.65, 0.488)
  }
  block(p, stone, 0, 1.23, 0.243, 1.974, 0.216, 0.486)
  for (const y of [1.131, 1.312, 1.367]) block(p, m.gold, 0, y, 0.257, 2.012, 0.019, 0.512)
  block(p, stone, 0, 1.41, 0.26, 2.047, 0.066, 0.53)
  frame(p, m.gold, 0, 2.552, 0.102, 1.824, 2.149, 0.055, 0.077)
  panel(
    p,
    reflection || detail(texture, 'music646', 0.84, 0.198, 0.112, 0.402),
    0,
    2.552,
    0.079,
    1.824,
    2.149,
  )
}
// An entry on a cabinet opens the historical inventory, including objects
// without a verified 3D position. Keep the label separate from the glass.
function link(surface, x, z, ref, title) {
  const a = myrinaOrigin[0] + x,
    b = myrinaOrigin[1] + z
  surface.userData.roomCase = {
    zone: myrinaZone,
    ref,
    id: ref,
    title,
    ramesside: true,
    myrina: true,
    x: a,
    z: b,
    view: [a, b],
  }
}
export function cabinet(g, m, entry, tex, options = {}) {
  const {
    works = myrina,
    register = link,
    caption,
    caseKey = (n) => 'case' + n,
    other = ['flanks', ['中央展柜 12、14', 'Central cases 12 and 14']],
  } = options

  const [n, x, z, yaw, w, d, levels] = entry
  const p = group(g, x, 0, z, yaw),
    base = levels[0] - 0.121,
    top = options.top ?? (n === 13 ? 2.052 : 2.244)
  if (options.kerb) {
    block(p, m.cream, 0, base / 2, 0, w - 0.057, base, d - 0.079)
    for (const a of [-1, 1])
      block(p, m.iron, 0, base / 2 + 0.036, a * (d / 2 - 0.038), w, base - 0.072, 0.031)
  } else block(p, m.iron, 0, base / 2, 0, w, base, d)
  block(p, m.dark, 0, 0.053, 0, w + 0.006, 0.082, d + 0.012)
  for (const [y, sign] of [
    [base, 1],
    [top, -1],
  ]) {
    block(p, m.iron, 0, y, 0, w, 0.072, d)
    block(p, m.light, 0, y + 0.039 * sign, 0, w - 0.132, 0.009, d - 0.091)
  }
  for (const v of [-1, 1]) {
    const height = top - base
    panel(group(p, 0, (top + base) * 0.5, (v * d) / 2, v > 0 ? 0 : pi), m.glass, 0, 0, 0, w - 0.068, height)
    panel(group(p, v * (w / 2 - 0.036), (top + base) * 0.5, 0, v * q), m.glass, 0, 0, 0, d, height)
    for (const a of [-1, 1])
      block(p, m.iron, v * (w / 2 - 0.029), (top + base) / 2, a * (d / 2 - 0.012), 0.058, height, 0.036)
  }
  for (const y of levels) {
    block(p, m.shelf, 0, y - 0.006, 0, w - 0.092, 0.012, d - 0.055)
    for (const a of [-1, 1]) block(p, m.rim, 0, y - 0.005, a * (d / 2 - 0.028), w - 0.072, 0.012, 0.006)
  }
  const lip = group(p, 0, base - 0.013, d / 2 + 0.033)
  lip.rotation.x = -0.892
  block(lip, m.iron, 0, 0, 0, w, 0.132, 0.014)
  const face = panel(
    lip,
    caption || detail(tex, 'music646', 0.374, 0.747, 0.198, 0.015),
    0,
    0,
    0.009,
    w - 0.052,
    0.105,
  )
  if (n) {
    register(face, x, z, caseKey(n), ['中央展柜 ' + n, 'Central case ' + n])
    for (const work of works.filter((o) => o.ramCase === n)) {
      const { mount, fw, fd, row, s, t } = work
      const y = levels[row]
      if (mount) {
        const cube = work.id === 1985 || work.id === 1993
        const h = work.id === 2011 ? mount : cube ? mount * 0.74 : 0.009
        block(g, m.iron, s, y + h * 0.5, t, Math.max(0.043, fw * 0.59), h, Math.max(0.038, fd * 0.73))
        add(g, new T.CylinderGeometry(0.0024, 0.0028, mount, 10), m.iron, s, y + mount / 2, t)
      }
      const shade = add(g, new T.CircleGeometry(1, 26), m.shade, s, y + 0.001, t)
      shade.rotation.x = -q
      shade.scale.set(0.57 * fw, 0.51 * fd, 1)
    }
  } else {
    register(face, x, z, ...other)
    // The long side cases are seen obliquely in both dated photographs.
    // Keep an inventory entry on each pane while individual shelves are unknown.
    for (const a of [-1, 1]) {
      const pane = panel(
        group(p, 0, (top + base) / 2, a * (d / 2 + 0.001), a > 0 ? 0 : pi),
        m.smoke,
        0,
        0,
        0,
        w - 0.116,
        top - base - 0.08,
      )
      pane.userData.roomCase = face.userData.roomCase
    }
  }
}

function threshold(arch, m, texture) {
  const relief = new T.CircleGeometry(1.017, 64, 0, pi)
  const uv = relief.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 2 - 1)
  add(arch, relief, detail(texture, 'music646', 0.216, 0.165, 0.202, 0.135), 0, 3.134, -0.101)
  for (const side of [-1, 1]) {
    block(arch, m.dark, 0.926 * side, 1.574, -0.155, 0.234, 3.148, 0.25)
    block(arch, m.gold, 0.852 * side, 1.575, 0.008, 0.09, 3.151, 0.09)
    block(arch, m.gold, 0.967 * side, 1.575, -0.018, 0.057, 3.151, 0.079)
  }
  block(arch, m.dark, 0, 3.131, -0.16, 2.062, 0.165, 0.253)
  block(arch, m.gold, 0, 3.098, 0.01, 1.796, 0.09, 0.091)
  block(arch, m.gold, 0, 3.203, -0.017, 2.015, 0.051, 0.08)
}
export function myrinaRoom(scene, cuts, texture) {
  const [X, Z] = myrinaOrigin
  for (const [x, z, w, d] of myrinaCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z),
    m = roomFinishes(texture, myrinaOrigin, 'myrina')
  m.iron = mat({ color: 0x202023 })
  m.rim = mat({ color: 0x6a7870, transparent: true, opacity: 0.68 })
  m.light = mat({ color: 0xfff1d2 })
  m.shade = mat({ color: 0x331e14, transparent: true, depthWrite: false, opacity: 0.29 })
  m.smoke = mat({ color: 0x51392b, transparent: true, depthWrite: false, opacity: 0.19 })
  m.shelf = mat({ color: 0xb6bbb6, transparent: true, opacity: 0.136, depthWrite: false })

  panel(g, m.oak, 4.03, 0.018, 4.485, 8.073, 8.989).rotation.x = -q
  pairedArches(g, m, texture, 4.03, true)
  for (const x of [0.89, 7.17]) windowBay(g, m, x)
  mantel(g, m, texture)
  perimeter(g, m, wallCases, grisaille, link, ['walls646', ['沿墙展柜 1 至 10', 'Wall cases 1 to 10']])
  for (const entry of islands) cabinet(g, m, entry, texture)
  vault(
    g,
    m,
    ['retina', 'herculanum', 'pompeii', 'stabiae'].map((n) => town(texture, n)),
    false,
    'myrina',
  )
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.iron, m.light, m.trim, m.lamp], 35)
}

export function pairedArches(g, m, texture, cx, east) {
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 0.064 : 2 * cx - 0.064,
      yaw = sign * q
    panel(g, m.oak, x - sign * 0.32, 0.016, 4.94, 0.832, 2.071).rotation.x = -q
    for (const [z, w] of [
      [1.89, 3.82],
      [7.515, 2.96],
    ])
      wainscot(group(g, x, 0, z, yaw), m, w)
    const arch = group(g, x, 0, 4.94, yaw)
    portal(arch, m, 1.059, 3.217)
    if (sign === -1 && east) threshold(arch, m, texture)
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
  }
  wainscot(group(g, cx, 0, 0.061), m, 2 * cx + 0.02)
  wainscot(group(g, cx, 0, 8.906, pi), m, 2 * cx + 0.02)
}
export function perimeter(g, m, wallCases, grisaille, register, inventory) {
  for (const [x, z, yaw, w, splits] of wallCases) {
    const stand = display(g, m, x, z, yaw, w, 1.3, splits)
    const pane = panel(stand, m.smoke, 0, 1.714, 0.742, w - 0.069, 2.981)
    register(pane, x, z, ...inventory)
    for (const y of [0.789, 1.875, 2.523]) {
      block(stand, m.shelf, 0, y, 0.42, w - 0.074, 0.015, 0.559)
      block(stand, m.rim, 0, y, 0.699, w - 0.083, 0.012, 0.005)
    }
  }
  for (const [, x, z, a, w] of grisaille) {
    const rail = group(g, x, 4.179, z, a)
    for (const [pad, dep, thick, finish] of [
      [0, 0, 0.032, m.gold],
      [0.071, -0.022, 0.022, m.cream],
      [0.121, -0.036, 0.014, m.gold],
    ])
      frame(rail, finish, 0, 0, dep, w + pad, 0.65 + pad, thick, 0.038)
  }
}
