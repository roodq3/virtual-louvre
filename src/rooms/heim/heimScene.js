import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import {
  heim,
  heimZone,
  heimOrigin,
  heimCuts,
  kerbs,
  islands,
  windows,
  wallCases,
  grisaille,
} from './heim.js'
import { roomFinishes, block, panel, windowBay, vault } from '../ramesside/ramessideScene.js'
import { pairedArches, perimeter, cabinet, mantel, detail } from '../myrina/myrinaScene.js'
import { glazing, caseCaption } from '../meynier/meynierScene.js'
const q = Math.PI / 2
function link(surface, x, z, ref, title) {
  x += heimOrigin[0]
  z += heimOrigin[1]
  surface.userData.roomCase = {
    zone: heimZone,
    ref,
    id: ref,
    title,
    ramesside: true,
    heim: true,
    x,
    z,
    view: [x, z],
  }
}
// The photograph of the east cove records the order and colour of the
// roundels. The west central panel is missing in the available views.
// Leave it dark rather than repeat the death of Pliny on that wall.
function cove(tex, side) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { SIDE: side },
    uniforms: {
      hall: { value: tex('/rooms/heim648.jpg', 2048) },
      boss: { value: tex('/rooms/jupiter648.jpg', 960) },

      first: { value: tex('/views/cl010060571-1.jpg', 960) },
      second: { value: tex('/views/cl010060571-2.jpg', 960) },
      third: { value: tex('/rooms/panel648.jpg', 960) },
    },
    vertexShader: `varying vec2 st;void main(){st=vec2(position.x,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D hall,boss,first,second,third;
 void main(){
 float v=clamp((st.y-.026)/.949,0.,1.);
 #if SIDE<2
 float u=clamp(st.x/mix(13.13,11.8,v)+.5,0.,1.);
 #else
 float u=clamp(st.x/mix(8.895,7.,v)+.5,0.,1.);
 #endif
 vec2 uv=mix(mix(vec2(203.,145.),vec2(631.,145.),u),mix(vec2(229.,80.),vec2(606.,80.),u),v);
 vec3 c=texture2D(hall,vec2(uv.x,632.-uv.y)/vec2(850.,632.)).rgb;
 #if SIDE==2
 if(abs(u-.5)<.142) {
 float border=smoothstep(.0,.026,min(.142-abs(u-.5),min(v,1.-v)*.19));
 c=mix(vec3(.42,.252,.081),vec3(.055,.023,.014),border);
 }
 #elif SIDE<2
 float d=abs(u-.5);
 if(d<.365) {
 if(d<.052){
 c=texture2D(boss,vec2(.472+(u-.5)*2.47,.008+.136*(1.-abs(2.*v-1.)))).rgb*.53;
 }else{
 vec2 p=vec2((d-.052)/.313,v);
 if(u<.5)p.x=1.-p.x;
 #if SIDE==0
 // The other northern scene is almost entirely outside the photograph.
 c=texture2D(second,vec2(.132+p.x*.745,.244+p.y*.51)).rgb;
 if(u<.5)c=mix(c,vec3(.055,.023,.014),smoothstep(.0,.03,min(min(p.x,1.-p.x)-.102,min(v,1.-v)-.079)));
 #else
 if(u<.5)c=texture2D(first,vec2(.126+p.x*.815,.212+p.y*.555)).rgb;
 else c=texture2D(third,vec2(.084+p.x*.837,.21+.643*p.y-.053*p.x)).rgb;
 #endif
 }
 }
 #endif
 gl_FragColor=vec4(c*(1.51+.3*v),1.);
 #include <colorspace_fragment>
 }`,
  })
}
// No metal hood on cabinet 20. The clear cover sits on a narrow pier
// that connects with the low reading desk at its western end.
function bellCase(g, m, entry, texture) {
  const [, x, z, a, w, d, [base]] = entry
  const p = group(g, x, base, z, a)
  block(g, m.iron, 5.72, 1.049, z, 1.654, 0.052, 0.309)
  block(p, m.light, 0, -0.006, 0, w, 0.012, d)
  block(p, m.iron, 0, 0.008, 0, 0.114, 0.016, 0.084)
  block(p, m.iron, 0, 0.12, -0.022, 0.005, 0.24, 0.005)
  const h = 0.431
  for (const side of [-1, 1]) {
    panel(group(p, 0, h / 2, (side * d) / 2, side > 0 ? 0 : Math.PI), m.glass, 0, 0, 0, w, h)
    panel(group(p, (side * w) / 2, h / 2, 0, side * q), m.glass, 0, 0, 0, d, h)
    for (const s of [-1, 1]) block(p, m.rim, (side * w) / 2, h / 2, (s * d) / 2, 0.002, h, 0.002)
    block(p, m.rim, 0, h, (side * d) / 2, w, 0.002, 0.002)
  }
  panel(p, m.glass, 0, h, 0, w, d).rotation.x = -q
  const label = group(p, 0, 0.013, 0.287)
  label.rotation.x = -1.26
  block(label, m.iron, 0, 0, 0, w, 0.133, 0.013)
  const face = panel(label, caseCaption(entry, texture), 0, 0, 0.008, w - 0.018, 0.105)
  link(face, x, z, 'shelf648_20', ['中央展柜 20', 'Central case 20'])
  const note = group(g, 4.868, 0.659, 4.067, -q)
  note.rotation.x = -0.855
  block(note, m.iron, 0, 0, 0, 0.341, 0.326, 0.04)
  panel(note, detail(texture, 'heim648', 0.298, 0.751, 0.042, 0.047), 0, 0, 0.022, 0.309, 0.276)
  block(g, m.iron, 4.873, 0.309, 4.067, 0.138, 0.494, 0.337)
}
// Project only the unobscured panes from AD100387 into the corresponding
// eastern wall cases. They share the wall inventory entry. These are
// photographic backgrounds, never counted as individually located works.
function caseInteriors(g, texture) {
  const image = texture('/rooms/heim648.jpg', 2048)
  for (const north of [true, false]) {
    const row = north ? group(g, 9.04, 0, 0.106) : group(g, 9.944, 0, 8.842, Math.PI)
    const pane = north ? 1.08 : 1.11
    // Left and right bounds, lintel, shelf and foot on each crop.
    const bounds = north
      ? [
          [100, 199, 95, 126, 454, 448, 643, 619],
          [215, 282, 132, 155, 446, 438, 613, 595],
        ]
      : [
          [129, 161, 154, 139, 405, 406, 542, 551],
          [171, 210, 136, 116, 408, 410, 556, 566],
          [222, 270, 106, 88, 412, 414, 573, 591],
        ]
    for (const [i, [l, r, tl, tr, ml, mr, bl, br]] of bounds.entries()) {
      const x = (north ? i - 1 : i - 0.5) * pane
      for (const high of [false, true]) {
        const [lo, hi] = high ? [1.346, 3.198] : [0.249, 1.257]
        const backing = panel(
          row,
          mat({ map: image, color: 0xffe4c9 }),
          x,
          (hi + lo) / 2,
          0.202,
          pane - 0.033,
          hi - lo,
        )
        const uv = backing.geometry.attributes.uv
        for (let k = 0; k < uv.count; k++) {
          const left = uv.getX(k) < 0.5
          const top = uv.getY(k) > 0.5
          const y = high
            ? top
              ? left
                ? tl
                : tr
              : (left ? ml : mr) - 5
            : top
              ? (left ? ml : mr) + 23
              : left
                ? bl
                : br
          const u = north ? ((left ? l : r) / 345) * 424 : 1607 + ((left ? l : r) / 417) * 562
          const v = north ? 474 + (y / 707) * 869 : 464 + (y / 654) * 882
          uv.setXY(k, u / 2200, 1 - v / 1635)
        }
      }
    }
  }
}
export function heimRoom(scene, cuts, texture) {
  const [X, Z] = heimOrigin
  for (const [x, z, w, d] of heimCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z),
    m = roomFinishes(texture, heimOrigin, 'heim')
  m.iron = mat({ color: 0x29282a })
  m.light = mat({ color: 0xfff3da })
  m.glass = glazing(heimOrigin, false, 6.565, 4.95, true)
  m.rim = mat({ color: 0x78928b, transparent: true, opacity: 0.575 })
  m.shelf = mat({ color: 0xb3ccc2, transparent: true, depthWrite: false, opacity: 0.125 })
  m.shade = mat({ color: 0x331e14, transparent: true, depthWrite: false, opacity: 0.33 })
  m.smoke = mat({ color: 0x432819, transparent: true, depthWrite: false, opacity: 0.238 })
  panel(g, m.oak, 6.565, 0.018, 4.485, 13.144, 8.989).rotation.x = -q
  pairedArches(g, m, texture, 6.565, false)
  for (const x of windows) windowBay(g, m, x)
  mantel(g, m, texture, 6.565, glazing(heimOrigin, true, 6.565, 4.95, true))
  caseInteriors(g, texture)
  perimeter(g, m, wallCases, grisaille, link, ['walls648', ['沿墙展柜 1 至 19', 'Wall cases 1 to 19']])
  for (const [x, z, h, w, d] of kerbs) block(g, m.cream, x, h * 0.5, z, w, h, d)
  for (const entry of islands) {
    if (entry[0] === 20) bellCase(g, m, entry, texture)
    else
      cabinet(g, m, entry, texture, {
        register: link,
        works: heim,
        top: entry[0] === 23 ? 1.87 : 1.766,
        caption: caseCaption(entry, texture, '22   /   24'),
        caseKey: (n) => 'shelf648_' + n,
        other: ['centre648', ['中央展柜 22、24', 'Central cases 22 and 24']],
        kerb: entry[0] !== 23,
      })
  }
  vault(
    g,
    m,
    [0, 1, 2, 3].map((i) => cove(texture, i)),
    false,
    'heim',
  )
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.iron, m.light, m.trim, m.lamp], 35)
}
