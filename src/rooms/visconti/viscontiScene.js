import * as T from 'three'
import { box as block, post, mat, add, plane, group } from '../../core/scene.js'
import { unit } from '../../core/palace.js'
import { courtX, courtZ, centre, sideScreens, top, pavement, along, across } from './visconti.js'
const ox = courtX * unit,
  oz = courtZ * unit,
  pi = Math.PI
// Project the light from the canopy and the two tracks into the court.
// World coordinates keep the wash continuous across the cut-up floor plate.
const courtVertex = `
 varying vec3 rel;
 varying vec2 st;
 #ifdef USE_COLOR
 varying vec3 tint;
 #endif
 void main(){
   vec4 wp=modelMatrix*vec4(position,1.);
   rel=wp.xyz-vec3(${ox.toFixed(4)},0.,${oz.toFixed(4)});
   st=uv;
   #ifdef USE_COLOR
   tint=color;
   #endif
   gl_Position=projectionMatrix*viewMatrix*wp;
 }`
const courtLighting = `
 varying vec3 rel;
 varying vec2 st;
 float pool(vec2 r){return exp(-dot(r,r));}
 float track(vec3 p){
   float phase=mod(p.x-.025,2.22)-1.11;
   float lamp=exp(-1.93*phase*phase);
   return (.68+.32*lamp)*pool(vec2((p.y-1.79)*.79,(p.z-1.13)*.84));
 }
 vec3 lightAt(vec3 p){
   float lit=track(p);
   float openRoof=smoothstep(1.,5.5,p.z)*(1.-smoothstep(9.8,14.,p.z));
   float poolA=pool((p.xz-vec2(13.,6.4))*vec2(.32,.48));
   float poolB=pool((p.xz-vec2(7.,8.6))*vec2(.41,.35));
   float poolC=pool((p.xz-vec2(19.1,8.4))*vec2(.39,.46));
   float end=pool(vec2((p.x-22.9)*1.4,(p.z-8.6)*.47));
   return vec3(.75,.745,.779)+openRoof*vec3(.094,.112,.143)
     +vec3(.50,.36,.247)*(lit+poolA+.84*poolB+.92*poolC+.85*end);
 }`
export const courtMaterial = new T.ShaderMaterial({
  vertexColors: true,
  vertexShader: courtVertex,
  fragmentShader:
    courtLighting +
    `
 varying vec3 tint;
 float hash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
 void main(){
   vec3 p=rel;
   vec3 n=normalize(cross(dFdx(p),dFdy(p)));
   vec3 eye=normalize(cameraPosition-(p+vec3(${ox.toFixed(4)},0.,${oz.toFixed(4)})));
   vec2 uv=abs(n.y)>.7?p.xz:vec2(p.x*.932+p.z,p.y);
   vec3 c=tint;
   float fleck=hash(floor(uv*316.));
   float ridge=sin(1218.*uv.x)*sin(517.*uv.y);
   float fine=1.-smoothstep(.001,.007,length(fwidth(uv)));
   float grain=1.+.027*(fleck-.5)+.023*ridge*fine+.006*sin(413.*uv.x+.65*sin(uv.y*65.))*fine;
   float floorBounce=smoothstep(.04,1.24,p.y);
   if(p.y<3.65){
     c*=lightAt(p)*(.69+.31*floorBounce);
     if(p.z<.28){
       // Recess behind the independent, freestanding supports.
       float wash=exp(-3.4*pow(abs(p.y-2.89),2.));
       c*=.36+.38*wash+.13*floorBounce;
     }else if(p.z<1.17&&p.y>.23){
       c*=vec3(.86,.873,.92)*(.78+.29*smoothstep(.22,.86,p.y));
     }
     if(n.y<-.9&&p.y>3.43){
       float trackD=min(abs(p.z-1.665),abs(p.z-14.166));
       float s=pow(abs(trackD-.946),2.);
       c*=vec3(1.08,.84,.60)*(.38+.34*exp(-s*9.)+.21*smoothstep(1.,4.,p.z));
     }
     if(p.z>14.9||p.x>23.47)c*=.46;
   }else{
     float a=smoothstep(3.64,4.76,p.y);
     c*=mix(vec3(.51,.507,.542),vec3(.94,.98,1.05),a);
     c*=.87+.16*cos(.34*p.x+.16*p.z);
   }
   float rim=pow(1.-abs(dot(n,eye)),3.);
   c+=vec3(.028,.025,.023)*rim;
   gl_FragColor=vec4(c*grain,1.);
   #include <colorspace_fragment>
 }`,
})
function mosaicMaterial(tex) {
  return new T.ShaderMaterial({
    uniforms: { imageMap: { value: tex } },
    vertexShader: courtVertex,
    fragmentShader:
      courtLighting +
      `
    uniform sampler2D imageMap;
    void main(){
      vec3 c=texture2D(imageMap,st).rgb;
      // Maintain the same lighting across adjacent inventory boundaries.
      c*=mix(vec3(1.),lightAt(rel),.71);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
}

function box(parent, x, y, z, w, h, d, colour) {
  if (colour?.isMaterial) return add(parent, new T.BoxGeometry(w, h, d), colour, x, y, z)
  const m = block(parent, x, y, z, w, h, d, colour)
  m.material = courtMaterial
  return m
}
const silk = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `varying vec2 st; varying float h;
  void main(){st=uv;h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 st; varying float h;
  void main(){
    vec2 p=st*vec2(15.,12.);
    vec3 f=vec3(p,p.x+p.y);
    vec3 t=abs(fract(f+.5)-.5);
    vec3 grid=smoothstep(vec3(.002),vec3(.006)+fwidth(f),t);
    float crossBar=min(grid.x,min(grid.y,grid.z));
    float lamp=length(t.xy*vec2(1.,.92));
    vec2 m=abs(fract(p*vec2(81.,64.))-.5);
    float wire=(1.-smoothstep(.15,.55,length(fwidth(p))*68.))*smoothstep(.22,.48,max(m.x,m.y));
    float tone=.76+.048*sin(h*3.1)+.052*sin(p.x*.77+p.y*.55)+.022*fract(sin(dot(floor(p),vec2(42.,17.)))*4667.);
    vec3 col=mix(vec3(.205,.155,.127),vec3(.975,.956,.931)*(tone-.23*wire),.06+.94*crossBar);
    col*=.16+.84*smoothstep(.009,.021+length(fwidth(p)),lamp);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`,
})
const smoke = mat({
  color: 0xcfe6ef,
  transparent: true,
  opacity: 0.129,
  side: T.DoubleSide,
  depthWrite: false,
})
function canopy(g) {
  // The long and transverse edges have different sags. Model the metal
  // triangulation on the warped surface, leaving the void open to the floor.
  const geo = new T.PlaneGeometry(25.1, 17.54, 60, 48)
  const p = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i)
    const h = 8.51 + 0.617 * Math.cos(x * 0.286 + z * 0.173) - 0.524 * Math.cos(z * 0.376 - x * 0.119)
    p.setXYZ(i, x, h, z)
    uv.setX(i, uv.getX(i) + 0.4 * uv.getY(i))
  }
  add(g, geo, silk, 11.87, 0, 8.01)
}
function caption(g) {
  if (typeof document === 'undefined') return
  const panel = document.createElement('canvas')
  panel.width = 1024
  panel.height = 176
  const c = panel.getContext('2d')
  c.font = '65px Georgia,serif'
  c.textAlign = 'center'
  c.letterSpacing = '6px'
  c.fillStyle = '#695b51'
  c.fillText('ORIENT MÉDITERRANÉEN', 512, 64, 1000)
  c.fillText('DANS L’EMPIRE ROMAIN', 512, 148, 980)
  const tex = new T.CanvasTexture(panel)
  tex.colorSpace = T.SRGBColorSpace
  add(g, plane(1.759, 0.303), mat({ map: tex, transparent: true, depthWrite: false }), 5.8, 2.397, 0.989)
}
export function viscontiRoom(s, cuts, fromAbove = false) {
  const g = group(s, ox, 0, oz)
  const cut = (x, z, w, d) => cuts.push([ox + x, oz + z, w / 2, d / 2])
  const slab = (x, z, w, d) => {
    box(g, x, 0.115, z, w, 0.137, d, 0x504841)
    box(g, x, 0.051, z, w - 0.084, 0.102, d - 0.084, 0x241f1c)
    box(g, x, 0.181, z, w, 0.017, d, 0xbfb8ae)
    cut(x, z, w, d)
  }
  const shell = 0x4e4945
  if (!fromAbove) {
    box(g, 11.86, 4.89, 0.024, 23.72, 9.78, 0.091, shell)
    box(g, 11.86, 4.89, 16.123, 23.72, 9.78, 0.095, shell)
    box(g, 23.65, 4.89, 8.08, 0.115, 9.78, 16.16, 0x4a403a)
    box(g, 0.064, 4.89, 5.63, 0.14, 9.78, 11.26, shell)
    box(g, 0.062, 6.4, 13.72, 0.147, 6.8, 5.06, shell)
    canopy(g)
  } else {
    box(g, 0.02, 2.246, 8.08, 0.08, 4.49, 16.16, shell)
    box(g, 23.65, 2.246, 8.08, 0.115, 4.49, 16.16, shell)
    box(g, 11.86, 2.246, 16.123, 23.72, 4.49, 0.095, shell)
    box(g, 11.86, 2.246, 0.024, 23.72, 4.49, 0.091, shell)
  }
  // The bridge returns at the far end behind the pair of Daphne panels.
  box(g, 22.92, 4.094, 7.752, 1.59, 0.884, 8.858, 0x90857b)
  box(g, 22.92, 3.841, 7.752, 1.62, 0.022, 8.858, 0x4d4541)
  box(g, 22.118, 5.045, 7.752, 0.023, 1.026, 8.858, smoke)
  box(g, 22.118, 5.565, 7.752, 0.039, 0.033, 8.858, 0x93887a)
  for (let z = 3.36; z < 12.2; z += 1.75) box(g, 22.118, 5.045, z, 0.032, 1.026, 0.026, 0x93887a)
  if (!fromAbove)
    for (let j = 0; j < 6; j++) {
      box(g, 23.575, 6.287, 4.01 + 1.49 * j, 0.127, 3.25, 1.416, 0xe7dfcf)
      box(g, 23.475, 7.512, 4.01 + 1.49 * j, 0.11, 0.078, 1.52, 0xc4bbaf)
    }
  for (let x = 0.625; x < 23.8; x += 1.567) {
    const g2 = group(g, x, 0, 0.116)
    box(g2, 0, 1.719, 0, 1.534, 3.4, 0.055, 0x645c56)
    box(g2, 0, 0.095, 0.036, 1.552, 0.18, 0.12, 0x372f2b)
  }
  for (const [z, d, lip] of [
    [1.665, 3.33, 3.33],
    [14.166, 3.98, 12.176],
  ]) {
    box(g, 11.86, 4.094, z, 23.8, 0.884, d, 0xaca9a8)
    box(g, 11.86, 3.849, z, 23.83, 0.024, d + 0.046, 0x534d48)
    box(g, 11.86, 5.037, lip, 23.724, 1.003, 0.019, smoke)
    box(g, 11.86, 5.548, lip, 23.749, 0.034, 0.035, 0xadaba4)
    for (let x = 0.052; x < 23.74; x += 1.968) box(g, x, 5.033, lip, 0.014, 0.998, 0.026, 0xaaa7a1)
    for (const k of [-1, 1]) {
      const t = z + 0.946 * k
      box(g, 11.86, 3.638, t, 23.7, 0.045, 0.153, 0x221e1b)
      for (let x = 0.58; x < 23.44; x += 1.11) {
        post(g, x, 3.597, t, 0.044, 0.073, 0x312925)
        add(g, new T.CircleGeometry(0.039, 12), mat({ color: 0xffefdb }), x, 3.554, t).rotation.x = pi / 2
      }
    }
  }
  for (const [x, z, h, lean, r] of [
    [0.295, 2.54, 9.675, 0.121, 0.113],
    [14.92, 3.044, 9.642, -0.02, 0.131],
    [21.99, 4.46, 9.635, -0.108, 0.124],
    [10.85, 0.576, 3.67, 0, 0.319],
    [19.69, 0.581, 3.67, 0, 0.317],
  ]) {
    if (fromAbove && h > 4) continue
    const c = group(g, x, 0, z)
    c.rotation.z = -lean
    const shaft = post(c, 0, h / 2, 0, r, h, r > 0.2 ? 0x70675e : 0xc1bebb)
    shaft.material = courtMaterial
    cut(x + lean, z, r * 2.3 + Math.abs(lean) * 2, r * 2.25)
  }
  for (const [x, w] of sideScreens) {
    const header = x === 5.8
    box(g, x, 1.459, 0.868, w, header ? 2.601 : 2.327, 0.235, header ? 0xd8cac0 : 0xbdb6b5)
    box(g, x, 0.135, 0.79, w + 0.052, 0.196, 0.61, 0x9c9893)
    box(g, x, 0.057, 0.79, w - 0.048, 0.112, 0.556, 0x3e3632)
    cut(x, 0.743, w + 0.054, 0.718)
  }
  caption(g)
  for (const x of [1.38, 3.28, 8.81, 12.53, 13.68, 14.88, 17.75]) {
    box(g, x, 0.232, 1.072, 0.238, 0.033, 0.096, 0x504943)
    box(g, x, 0.251, 1.072, 0.207, 0.006, 0.081, 0xefe7d1)
  }
  box(g, 23.24, 1.493, centre, 0.448, 2.981, 5.193, 0xb3a499)
  box(g, 23.023, 2.33, centre, 0.055, 0.77, 4.01, 0xead7b4)
  cut(23.24, centre, 0.535, 5.193)
  // South and north aisles project past the central panels to different lengths.
  for (const [i, j, a, b] of [
    [430, 16, 533, 668],
    [24, 95, 126, 668],
    [126, 228, 430, 676],
  ]) {
    slab(along((j + b) / 2), across((i + a) / 2), along(b) - along(j), across(i) - across(a))
  }
  slab(19.34, centre, 4.354, 5.762)
}
export const courtFloor = `
 if(level== -1. && plan.x>571.5 && plan.x<608.2 && plan.y>396.3 && plan.y<421.4){
   vec2 q=p-vec2(371.54,257.66);
   vec2 tiles=q/vec2(1.132,.89);
   vec2 edge=abs(fract(tiles)-.5);
   vec2 gap=.5-edge;
   vec2 joint=smoothstep(vec2(.001),vec2(.004)+fwidth(tiles),gap);
   float variation=fract(sin(dot(floor(tiles),vec2(17.,37.4)))*39332.);
   float light=.484+.251*texture2D(stone,p*.18).g+.089*variation+.22*joint.x*joint.y;
   float spot=(1.-smoothstep(.25,1.56,length(vec2(mod(q.x+.262,1.91)-.955,q.y-1.32))));
   color=mix(vec3(.134,.126,.118),vec3(.241,.196,.144),spot)*light;
   vec2 ray=loc.xz-cameraPosition.xz;
   vec2 reflected=q+ray*(3.55/max(.6,cameraPosition.y));
   float lamp=length(vec2(mod(reflected.x-.025,1.11)-.555,reflected.y-2.611));
   float grain=texture2D(stone,p*1.39).r;
   color+=vec3(.041,.029,.014)*exp(-lamp*lamp*4.2)*(.37+grain);
   color+=vec3(.043,.046,.052)*exp(-.043*(reflected.y-7.)*(reflected.y-7.))*gloss;
   color*=.45+.55*smoothstep(.12,1.16,min(abs(q.y-.721),abs(q.x-23.41)));
   vec2 edgeA=max(abs(q-vec2(7.782,8.68))-vec2(7.138,5.64),vec2(0.));
   color*=1.-.51*exp(-7.1*length(edgeA));
   vec2 edgeB=max(abs(q-vec2(19.345,8.66))-vec2(2.315,3.04),vec2(0.));
   color*=1.-.47*exp(-7.1*length(edgeB));
 }
`
// The two Daphne records share a photograph. Frame the surviving upper
// strip and the battle separately, keeping the empty infill on the mount.
const windows = {
  1533: [0.072, 0.044, 0.935, 0.951],
  1534: [0.026, 0.042, 0.977, 0.956],
  1535: [0.072, 0.04, 0.927, 0.963],
  1536: [0.064, 0.05, 0.94, 0.952],
  1537: [0.049, 0.096, 0.959, 0.908],
  1538: [0.064, 0.069, 0.953, 0.943],
  1539: [0.026, 0.116, 0.964, 0.889],
  1540: [0.163, 0.096, 0.659, 0.356],
  1541: [0.032, 0.37, 0.974, 0.932],
  1542: [0.009, 0.009, 0.989, 0.99],
}
function surface(g, w, tex, x, y, z, width, height, crop, horizontal = false) {
  const geo = plane(width, height),
    uv = geo.attributes.uv
  const [l, t, r, b] = crop
  for (let i = 0; i < 4; i++) uv.setXY(i, l + uv.getX(i) * (r - l), 1 - b + uv.getY(i) * (b - t))
  const m = add(g, geo, mosaicMaterial(tex), x, y, z)
  if (horizontal) m.rotation.x = -pi / 2
  m.userData.art = w.id
  return m
}
export function viscontiObject(s, w, texture) {
  const parts = pavement[w.id]
  if (parts) {
    // The museum supplies a single high resolution orthographic overview
    // of the excavation. Use independent faces for the inventory numbers.
    const tex = texture('/views/cl010250194-1.jpg', 1500)
    return parts.map(([l, t, r, b]) => {
      const x = ox + along((t + b) / 2),
        z = oz + across((l + r) / 2)
      const g = group(s, x, top, z, pi / 2)
      return surface(
        g,
        w,
        tex,
        0,
        0,
        0,
        across(l) - across(r),
        along(b) - along(t),
        [l / 550, t / 692, r / 550, b / 692],
        true,
      )
    })
  }
  const tex = texture('/art/' + w.id + 's.jpg', 1500)
  if (w.id === 1542) return surface(s, w, tex, w.x, top, w.z, 4.323, 5.73, windows[w.id], true)
  const g = group(s, w.x, w.y, w.z, w.angle)
  box(g, 0, 0, -0.013, w.fw + 0.006, w.fh + 0.006, 0.096, 0xc5ac8c)
  return surface(g, w, tex, 0, 0, 0.037, w.fw, w.fh, windows[w.id])
}
