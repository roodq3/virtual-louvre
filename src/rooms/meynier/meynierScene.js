import * as T from 'three'
import { add, group, mat, batch } from '../../core/scene.js'
import {
  meynier,
  meynierZone,
  meynierOrigin,
  meynierCuts,
  kerbs,
  islands,
  windows,
  wallCases,
  grisaille,
} from './meynier.js'
import { roomFinishes, block, panel, frame, windowBay, vault } from '../ramesside/ramessideScene.js'
import { pairedArches, perimeter, cabinet, detail, mantel } from '../myrina/myrinaScene.js'
const q = Math.PI / 2
function link(surface, x, z, ref, title) {
  x += meynierOrigin[0]
  z += meynierOrigin[1]
  surface.userData.roomCase = {
    zone: meynierZone,
    ref,
    id: ref,
    title,
    ramesside: true,
    meynier: true,
    x,
    z,
    view: [x, z],
  }
}
// Four-sided texture rectification from BO130018. Corner and central
// bands use separate coordinates because the wall flares below the frame.
function cove(tex, axis) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      hall: { value: tex('/rooms/meynier647.jpg', 2048) },
      paint: { value: tex('/rooms/vault647.jpg', 960) },
    },
    defines: { SIDE: axis },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D hall,paint;
 void main(){
 float v=clamp((st.y-.026)/.949,0.,1.);
 float u=clamp((st.x-.5)/mix(.996,.786,v)+.5,0.,1.);
 vec2 uv;
 #if SIDE==0
 uv=mix(mix(vec2(1037.,16.),vec2(864.,389.),u),mix(vec2(921.,12.),vec2(807.,277.),u),v);
 #elif SIDE==1
 uv=mix(mix(vec2(211.,389.),vec2(21.,21.),u),mix(vec2(262.,277.),vec2(117.,12.),u),v);
 #else
 uv=mix(mix(vec2(219.,395.),vec2(841.,397.),u),mix(vec2(266.,273.),vec2(805.,275.),u),v);
 #endif
 vec3 c=texture2D(hall,vec2(uv.x,1100.-uv.y)/1100.).rgb;
 #if SIDE==3
 vec2 inset=vec2(.5+(u-.495)*2.695,.127+.755*v);
 c=mix(c,texture2D(paint,inset).rgb,1.-smoothstep(.139,.145,abs(u-.495)));
 #endif
 gl_FragColor=vec4(c*(.99+.39*v),1.);
 #include <colorspace_fragment>
 }`,
  })
}
// Window lights reflected at the glass surface. Use the direction to
// the eye instead of drawing highlights in the same place on every pane.
export function glazing(origin, mirror = false, cx = 3.965, gap = 2.429, centre = false) {
  return new T.ShaderMaterial({
    transparent: !mirror,
    depthWrite: mirror,
    side: T.DoubleSide,
    uniforms: {
      bays: { value: new T.Vector3(cx, gap, centre ? 1 : 0) },
      base: { value: new T.Vector3(origin[0], 0, origin[1]) },
      opacity: { value: mirror ? 1 : 0.042 },
    },
    vertexShader: `uniform vec3 base;varying vec3 n,r;void main(){vec4 p=modelMatrix*vec4(position,1.);n=mat3(modelMatrix)*normal;r=p.xyz-base;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform vec3 base,bays;uniform float opacity;varying vec3 n,r;
 void main(){
 vec3 V=normalize(cameraPosition-base-r),N=normalize(n),R=reflect(-V,N);
 vec2 a=r.xy+R.xy*(r.z-.134)/max(-R.z,.001);
 float dx=abs(a.x-bays.x);
 vec2 b=vec2(min(abs(dx-bays.y),dx+100.*(1.-bays.z)),a.y-2.7);
 float pane=1.-smoothstep(-.03,.08,max(abs(b.x)-.57,abs(b.y)-2.06));
 pane*=.48+.52*smoothstep(.008,.06,abs(fract((a.y-2.584)/1.074+.5)-.5));
 float sheen=pow(1.-abs(dot(V,N)),4.);
 vec3 col=mix(vec3(.46,.583,.68),vec3(.145,.108,.076),opacity)+pane*vec3(.70,.77,.81);
 gl_FragColor=vec4(col,min(1.,opacity+.155*pane+.126*sheen));
 #include <colorspace_fragment>
 }`,
  })
}
function flatCase(g, m, x) {
  const p = group(g, x, 0, 0.617)
  for (const v of [-1, 1])
    for (const s of [-1, 1]) {
      const at = s * 0.627,
        d = v * 0.323
      add(p, new T.CylinderGeometry(0.043, 0.027, 0.483, 12), m.dark, at, 0.328, d)
      for (const h of [0.146, 0.44, 0.526])
        add(p, new T.CylinderGeometry(0.047, 0.05, 0.035, 12), m.gold, at, h, d)
    }
  for (const [y, h, finish] of [
    [0.092, 0.123, m.dark],
    [0.581, 0.115, m.dark],
    [0.637, 0.014, m.gold],
    [0.654, 0.023, m.plush],
  ])
    block(p, finish, 0, y, 0, 1.446, h, 0.808)
  const tray = group(p, 0, 0.742, 0)
  tray.rotation.x = -q
  frame(tray, m.dark, 0, 0, 0, 1.375, 0.731, 0.039, 0.173)
  frame(tray, m.gold, 0, 0, 0.093, 1.355, 0.714, 0.019, 0.024)
  for (const s of [-1, 1]) {
    const cover = panel(tray, m.glass, 0.344 * s, 0, 0.084, 0.679, 0.727)
    link(cover, x, 0.617, 'flat647', ['平柜 14、15', 'Flat cases 14 and 15'])
  }
}
// The glass fronts have a separate low label. Do not bake visitor
// descriptions into the scene. The inventory opens in the chosen language.
export function caseCaption([n, , , , w], texture, other = '10   /   12') {
  if (typeof document === 'undefined') return detail(texture, 'meynier647', 0.426, 0.683, 0.039, 0.009)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(((w - 0.052) / 0.105) * 128)
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#28272b'
  ctx.fillRect(0, 0, canvas.width, 128)
  ctx.fillStyle = '#f0e3c8'
  ctx.textAlign = 'center'
  ctx.font = n ? '52px Georgia, serif' : '34px Georgia, serif'
  ctx.fillText(n ? 'Vitrine   ' + n : other, canvas.width / 2, 82)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return mat({ map })
}
export function meynierRoom(scene, cuts, texture) {
  const [X, Z] = meynierOrigin
  for (const [x, z, w, d] of meynierCuts) cuts.push([X + x, Z + z, w, d])
  if (!texture) return
  const g = group(scene, X, 0, Z),
    m = roomFinishes(texture, meynierOrigin, 'meynier')
  m.iron = mat({ color: 0x28272b })
  m.light = mat({ color: 0xfff3d4 })
  m.glass = glazing(meynierOrigin)
  m.rim = mat({ color: 0x66776e, transparent: true, opacity: 0.63 })
  m.shelf = mat({ color: 0xa9bfb5, transparent: true, depthWrite: false, opacity: 0.123 })
  m.shade = mat({ color: 0x331e14, transparent: true, depthWrite: false, opacity: 0.33 })
  m.smoke = mat({ color: 0x432819, transparent: true, depthWrite: false, opacity: 0.238 })
  panel(g, m.oak, 3.965, 0.018, 4.485, 7.943, 8.989).rotation.x = -q
  for (const x of [-0.256, 8.186]) panel(g, m.oak, x, 0.014, 4.94, 0.831, 2.071).rotation.x = -q
  pairedArches(g, m, texture, 3.965, false)
  for (const x of windows) {
    windowBay(g, m, x)
    flatCase(g, m, x)
  }
  mantel(g, m, texture, 3.965, glazing(meynierOrigin, true))
  perimeter(g, m, wallCases, grisaille, link, ['walls647', ['沿墙展柜 1 至 9', 'Wall cases 1 to 9']])
  for (const [x, z, h, w, d] of kerbs) block(g, m.cream, x, h * 0.5, z, w, h, d)

  for (const entry of islands)
    cabinet(g, m, entry, texture, {
      register: link,
      works: meynier,
      top: 1.836,
      caption: caseCaption(entry, texture),
      caseKey: (n) => 'shelf647_' + n,
      other: ['centre647', ['中央展柜 10、12', 'Central cases 10 and 12']],
      kerb: entry[0] !== 0,
    })
  vault(
    g,
    m,
    [0, 1, 2, 3].map((i) => cove(texture, i)),
    false,
    'meynier',
  )
  batch(scene, [m.gold, m.red, m.cream, m.plush, m.dark, m.sky, m.iron, m.light, m.trim, m.lamp], 35)
}
