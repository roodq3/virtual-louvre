import * as T from 'three'
import { box as tint, post, add, plane, group, mat, batch } from '../../core/scene.js'
import { unit } from '../../core/palace.js'
import { deckId, deckOrigin, caseCentre, deckPieces, uprights } from './viscontiDeck.js'
import { courtMaterial, viscontiObject, viscontiRoom } from './viscontiScene.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'
const [ox, oz] = deckOrigin.map((v) => v * unit),
  pi = Math.PI
const origin = 'vec3(' + ox.toFixed(4) + ',0.,' + oz.toFixed(4) + ')'
const vertexShader = `
  varying vec3 p;varying vec3 eye;
  #ifdef USE_COLOR
    varying vec3 c;
  #endif
  void main(){
    #ifdef USE_COLOR
      c=color;
    #endif
    vec4 wp=modelMatrix*vec4(position,1.);
    p=wp.xyz-${origin};
    eye=cameraPosition-wp.xyz;
    gl_Position=projectionMatrix*viewMatrix*wp;
  }`
const light = `
  varying vec3 p;varying vec3 eye;
  float hash(vec2 a){
    vec3 q=fract(a.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float pool(vec2 v){return exp(-dot(v,v));}
  float halo(vec2 q,vec2 size,float fade){
    return exp(-length(max(abs(q)-size,vec2(0.)))*fade);
  }
  vec2 wall(vec2 v){return mat2(.518,-.855,.855,.518)*v;}
  vec3 lamp(vec3 v){
    vec3 fill=mix(vec3(.69,.628,.56),vec3(1.,.977,.91),smoothstep(.08,2.5,v.y));
    float left=pool((v.xz-vec2(4.96,-4.37))*vec2(1.6,1.3));
    float right=pool((v.xz-vec2(8.917,-4.37))*vec2(1.43,1.4));
    float spot=pool(wall(v.xz-vec2(8.68,-11.25))*vec2(.93,1.4));
    return fill+vec3(.98,.8,.59)*(left+right+.97*spot)+vec3(.4,.55,.8)*smoothstep(-2.,7.,v.z);
  }
`
function finish(body) {
  return light + 'void main(){\n' + body + '\n#include <colorspace_fragment>\n}'
}
const iron = new T.ShaderMaterial({
  vertexColors: true,
  vertexShader,
  fragmentShader:
    'varying vec3 c;' +
    finish(`
    vec3 n=normalize(cross(dFdx(p),dFdy(p))),v=normalize(eye);
    float rim=pow(1.-clamp(dot(n,v),0.,1.),4.);
    vec3 ray=reflect(-v,n);
    vec3 m=c*lamp(p)*(.71+.29*smoothstep(0.,.48,p.y));
    if(p.y>2.8)m*=vec3(.75,.71,.65);
    float lobe=pow(max(0.,dot(ray,normalize(vec3(.064,.3,1.)))),14.);
    float soft=pow(max(0.,dot(ray,normalize(vec3(.3,.97,-.3)))),35.);
    m+=vec3(.106,.109,.12)*lobe+vec3(.15,.124,.106)*soft+rim*vec3(.046,.048,.052);
    m*=.974+.052*hash(floor(p.xz*281.+p.y*337.));
    gl_FragColor=vec4(m,1.);
  `),
})
function box(g, x, y, z, w, h, d, c) {
  const m = tint(g, x, y, z, w, h, d, c)
  m.material = iron
  return m
}
const crystal = new T.ShaderMaterial({
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
  vertexShader,
  fragmentShader: finish(`
    vec3 v=normalize(eye),n=normalize(cross(dFdx(p),dFdy(p)));
    vec3 ray=reflect(-v,n);
    float fresnel=pow(1.-abs(dot(v,n)),4.);
    vec2 h=p.xz+ray.xz*(4.6-p.y)/max(.1,ray.y);
    vec2 grid=abs(fract(h/vec2(1.53,1.3))-.5);
    float band=smoothstep(.062,.2,ray.y)*(1.-smoothstep(.47,.49,max(grid.x,grid.y)));
    float window=(1.-smoothstep(.11,.36,abs(ray.y)))*smoothstep(.23,.78,abs(ray.z));
    float glint=pool((grid-.5)*38.)*step(.26,ray.y);
    vec3 col=vec3(.087,.174,.224)+vec3(.5,.48,.465)*window+vec3(.47,.33,.19)*band;
    gl_FragColor=vec4(col+glint,.018+.195*fresnel+.041*band+.048*window+.31*glint);
  `),
})
function glass(g, x, y, z, w, h, d) {
  const shell = add(g, new T.BoxGeometry(w, h, d), crystal, x, y, z)
  const edge = 0x659093
  for (const s of [-1, 1]) {
    box(g, x, y + h / 2, z + (s * d) / 2, w, 0.007, 0.007, edge)
    box(g, x + (s * w) / 2, y + h / 2, z, 0.007, 0.007, d, edge)
    for (const t of [-1, 1]) box(g, x + (s * w) / 2, y, z + (t * d) / 2, 0.006, h, 0.006, edge)
  }
  return shell
}
// World-space slate, with a broad reflection from the backlit panorama, an
// opposing strip of daylight and softer contact shadows under each support.
function paving(g, texture) {
  const stone = new T.ShaderMaterial({
    vertexShader,
    uniforms: { slate: { value: texture('/textures/plaster.jpg') } },
    fragmentShader:
      'uniform sampler2D slate;' +
      finish(`
      vec2 st=p.xz/.85, tile=floor(st), f=fract(st);
      float tone=hash(tile), pores=texture2D(slate,st*.345+tone*.47).r;
      float grit=hash(floor(p.xz*392.));
      vec2 dist=min(f,1.-f),fw=max(fwidth(st),vec2(.0001));
      vec2 seam=1.-smoothstep(vec2(.0002),vec2(.00185)+fw,dist);
      float joint=max(seam.x,seam.y)/(1.+9.*length(fw));
      float vein=texture2D(slate,st*vec2(.51,.092)+tile*.217).r;
      float stone=.77+.117*tone+.14*pores+.087*vein+.066*grit;
      vec3 base=vec3(.163,.14,.118)*stone*lamp(p);
      vec2 rel=p.xz-vec2(6.586,-4.37);
      float penumbra=halo(rel+vec2(.075,.26),vec2(3.06,.53),2.53);
      float foot=halo(rel,vec2(3.03,.47),8.);
      float panel=halo(wall(p.xz-vec2(9.12,-10.524)),vec2(2.95,.38),2.7);
      float dark=(1.-.34*penumbra)*(1.-.68*foot)*(1.-.66*panel);
      ${uprights.map(([x, z]) => 'dark*=1.-.54*pool((p.xz-vec2(' + x.toFixed(3) + ',' + z.toFixed(3) + '))*vec2(3.7,2.6));').join('\n')}
      vec2 ray=-eye.xz/max(.25,eye.y);
      vec2 d=wall(p.xz-vec2(13.09,-2.17)), rr=wall(ray);
      float t=-d.y/min(-.001,rr.y);
      float screen=halo(vec2(d.x+rr.x*t,t-.98),vec2(1.65,.49),1.68)*step(rr.y,-.01);
      float sun=pool((p.xz-vec2(12.,-2.3))*vec2(.21,.175));
      float side=exp(-.46*abs(p.z-7.7));
      float back=pool((p.xz-vec2(29.,-10.))*vec2(.19,.43));
      vec3 gloss=vec3(.239,.385,.54)*(.68*screen+.553*sun+side+.53*back);
      vec2 above=p.xz+ray*4.47;
      float key=pool((fract(above/vec2(1.54,1.32))-.5)*4.);
      base+=gloss*(.56+.42*pores+.073*grit)+vec3(.011,.008,.004)*key;
      // Blur reflections across the stone grain, and darken beneath glass.
      base+=vec3(.024,.019,.016)*exp(-.04*abs(p.x-7.))*stone;
      vec2 reflected=p.xz+ray*.65;
      base*=1.-.56*halo(reflected-vec2(6.586,-4.37),vec2(3.02,.47),3.3);
      base*=1.-.66*halo(d,vec2(2.146,.24),7.);
      base*=1.-.54*halo(wall(p.xz-vec2(9.12,-10.524)),vec2(2.92,.29),4.8);
      base=mix(base,base*.59+vec3(.169,.154,.127),joint);
      gl_FragColor=vec4(base*dark,1.);
    `),
  })
  for (const [x, z, w, d] of [
    [-3.42, -14.12, 13.56, 24.32],
    [10.14, -14.12, 22.118, 16.735],
    [32.258, -14.12, 3.05, 24.32],
  ]) {
    add(g, plane(w, d), stone, x + w / 2, 0, z + d / 2).rotation.x = -pi / 2
  }
}
function height(x, z) {
  return (
    4.89 +
    0.864 * Math.cos(0.263 * x - 0.237 * z - 2.8) +
    0.643 * Math.cos(0.232 * x + 0.431 * z + 2.4) -
    0.54 * Math.cos(0.212 * z)
  )
}
function veil(g) {
  // Triangulated metal screen. A diamond lattice underneath the primary
  // triangles resolves into a continuous warm fabric at grazing angles.
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader,
    fragmentShader: finish(`
   vec2 q=vec2(p.x/1.54-p.z/2.64,p.z/1.32);
   vec3 a=vec3(q,q.x+q.y);
   vec3 dist=abs(fract(a+.5)-.5);
   vec3 bar=smoothstep(vec3(.0035),vec3(.009)+fwidth(a)*.8,dist);
   float frame=min(bar.x,min(bar.y,bar.z));
   vec2 threads=vec2(q.x+q.y*.45,q.y-q.x*.28)*87.;
   vec2 weave=abs(fract(threads)-.5);
   float gauze=(1.-smoothstep(.2,1.16,length(fwidth(threads))))*smoothstep(.24,.43,max(weave.x,weave.y));
   vec2 warp=vec2(q.x+q.y*.5,q.y*.84)*37.;
   vec2 net=abs(fract(warp)-.5);
   gauze+=.46*(1.-smoothstep(.29,.94,length(fwidth(warp))))*smoothstep(.29,.47,max(net.x,net.y));
   vec3 n=normalize(cross(dFdx(p),dFdy(p)));
   float bounce=.67+.192*sin(p.y*2.4)+.107*cos(p.z*.6+p.x*.39);
   float grain=hash(floor(q)+step(1.,fract(q.x)+fract(q.y))*.47);
   float shine=pow(abs(dot(n,normalize(vec3(.26,1.,.08)))),8.);
   float speck=hash(floor(p.xz*457.));
   vec3 c=mix(vec3(.226,.16,.087),vec3(.872,.746,.485),frame);
   c*=bounce+.084*grain+.118*(speck-.5)-.236*gauze;
   c+=vec3(.129,.116,.106)*shine;
   c+=vec3(.186,.277,.372)*smoothstep(4.,10.,p.z);
   gl_FragColor=vec4(c,1.);
 `),
  })
  const geo = new T.PlaneGeometry(38, 27, 98, 89),
    p = geo.attributes.position
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j) + 16.3,
      z = p.getY(j) - 0.97
    p.setXYZ(j, x, height(x, z), z)
  }
  add(g, geo, material)
  const lens = mat({ color: 0xfff6cd })
  const bulb = new T.CircleGeometry(0.037, 10)
  for (let j = -10; j <= 7; j++)
    for (let i = -9; i <= 27; i++) {
      const x = (i + j * 0.5) * 1.54,
        z = j * 1.32
      if (x < -0.95 || x > 34.7 || (i + 2 * j) % 3 !== 0) continue
      const lamp = group(g, x, height(x, z) - 0.092, z)
      post(lamp, 0, 0.025, 0, 0.013, 0.159, 0x574d40).material = iron
      const beam = group(lamp, 0, -0.063, 0)
      beam.rotation.z = 0.48 * Math.sin(x * 0.85)
      beam.rotation.x = 0.51 * Math.cos(z * 0.34)
      post(beam, 0, 0, 0, 0.056, 0.144, 0x655a49).material = iron
      if (j % 3 !== 0) add(beam, bulb, lens, 0, -0.073, 0).rotation.x = pi / 2
    }
  for (const [x, z, dx, dz] of uprights) {
    const h = height(x + dx * 4.7, z + dz * 4.7)
    const v = new T.Vector3(dx, 1, dz),
      length = v.length() * h
    const pin = post(g, x + (dx * h) / 2, h / 2, z + (dz * h) / 2, 0.119, length + 0.29, 0xbab6a7)
    pin.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    pin.material = iron
    post(g, x, 0.023, z, 0.13, 0.046, 0x685d51).material = iron
  }
}
// Crop only the room furnishings in the dated plate. The works themselves
// are independent volumes textured from catalogue photographs.
function patch(g, photo, x, y, z, w, h, bounds, angle = 0) {
  const [l, t, r, b] = bounds,
    geo = plane(w, h),
    uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (l + (r - l) * uv.getX(i)) / 1100, 1 - (b + (t - b) * uv.getY(i)) / 733)
  return add(g, geo, mat({ map: photo }), x, y, z, angle)
}
function exhibitsCase(g) {
  const [x, z] = caseCentre
  const q = group(g, x, 0, z)
  const panels = [-3.026, -1.058, 0.939, 3.026]
  box(q, 0, 0.052, 0, 5.938, 0.104, 0.842, 0x211f1d)
  box(q, 0, 0.45, 0, 6.04, 0.72, 0.914, 0x272524)
  for (let j = 0; j < 3; j++) {
    const a = panels[j],
      b = panels[j + 1],
      x = (a + b) / 2
    box(q, x, 0.453, 0, b - a - 0.007, 0.734, 0.928, 0x383633)
    box(q, x, 0.837, 0, b - a - 0.004, 0.044, 0.94, 0x6b6155)
    box(q, x, 0.857, 0, b - a - 0.06, 0.009, 0.899, 0x988b75)
    glass(q, x, 1.269, 0, b - a - 0.027, 0.817, 0.909)
    for (const side of [-1, 1]) {
      const label = group(q, a + 0.37, 0.867, side * 0.339)
      label.rotation.x = side * 0.12
      box(label, 0, 0, 0, 0.49, 0.018, 0.173, 0x292624)
      box(label, -0.15, 0.011, 0, 0.114, 0.003, 0.119, 0xe2d9bc)
      for (let k = 0; k < 6; k++)
        box(label, 0.06, 0.012, k * 0.017 - 0.047, k === 0 ? 0.16 : 0.23, 0.002, 0.004, 0xbfb29e)
      box(q, a + 0.046, 0.422, side * 0.465, 0.012, 0.021, 0.003, 0x191917)
    }
  }
  box(q, -1.623, 1.052, 0, 0.258, 0.386, 0.265, 0x3d3933)
  box(q, -1.623, 1.249, 0, 0.266, 0.008, 0.271, 0x6d6255)
  post(q, -1.623, 1.297, 0, 0.009, 0.119, 0x655649).material = iron
  box(q, 2.331, 0.862, 0, 0.611, 0.005, 0.201, 0x665c4f)
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 st;void main(){vec2 d=(st-.5)*4.7;gl_FragColor=vec4(.031,.026,.02,.55*exp(-dot(d,d)));}',
  })
  for (const u of [-1.623, 2.331]) add(q, plane(1.16, 0.71), shadow, u, 0.866, 0).rotation.x = -pi / 2
}
function glazing(g, photo) {
  const panel = group(g, 9.12, 0, -10.524, -1.026)
  box(panel, 0, 1.76, 0, 5.86, 3.52, 0.66, 0x887c6e)
  box(panel, 0, 0.091, 0, 5.89, 0.182, 0.72, 0x282522)
  box(panel, 0, 0.664, 0.463, 5.88, 0.099, 0.365, 0x534d45)
  for (let i = 0; i < 8; i++) box(panel, -2.555 + i * 0.73, 1.83, 0.344, 0.725, 3.352, 0.016, 0x9e9183)
  // Map and typographic header from the 2019 display, clear of the case.
  patch(panel, photo, -0.895, 1.889, 0.364, 2.424, 2.215, [123, 313, 307, 458])
  patch(panel, photo, 1.794, 2.48, 0.365, 1.76, 1.147, [330, 307, 451, 382])
  const screen = group(g, 13.09, 0, -2.17, -1.026)
  box(screen, 0, 1, 0, 4.28, 2, 0.374, 0x373732)
  box(screen, 0, 0.16, 0, 4.3, 0.32, 0.41, 0x232220)
  patch(screen, photo, 0, 1.095, 0.195, 4.22, 1.752, [761, 385, 1036, 493])
  // The silhouette of the Louvre masonry is seen through a separate
  // glass skin. Deep jambs catch a cool wash from the court.
  function facade(x, z, angle, length, doors) {
    const wall = group(g, x, 0, z, angle)
    for (const [a, b] of doors) {
      box(wall, (a + b) / 2, 3.91, -0.12, b - a, 2.49, 0.2, 0x413c38)
      for (const u of [a, b]) box(wall, u, 1.4, 0, 0.075, 2.8, 0.162, 0xa99f90)
      box(wall, (a + b) / 2, 1.39, -3.64, b - a, 2.78, 0.065, 0x70665a)
      box(wall, (a + b) / 2, 0.008, -1.8, b - a, 0.02, 3.64, 0x776f64)
      box(wall, (a + b) / 2, 2.733, -1.8, b - a, 0.081, 3.64, 0x878277)
      for (const u of [a, b]) box(wall, u, 1.39, -1.8, 0.053, 2.78, 3.64, 0x474640)
      box(wall, (a + b) / 2, 2.606, 0.046, 0.35, 0.12, 0.038, 0x6e9a8d)
    }
    const bays = Math.ceil(length / 1.62)
    for (let j = 0; j < bays; j++) {
      const size = length / bays,
        u = (j + 0.5) * size - length / 2
      let l = u - size / 2,
        r = u + size / 2
      for (const [a, b] of doors) {
        if (r > a && r <= b) r = a
        if (l >= a && l < b) l = b
      }
      if (r < l + 0.001) continue
      const v = (l + r) / 2,
        w = r - l
      box(wall, v, 3.32, -0.42, w, 6.64, 0.35, 0x575049)
      // Horizontal mullions and stone courses visible above the glazed skin.
      for (let k = 0; k < 9; k++) box(wall, v, 2.98 + 0.399 * k, -0.224, w - 0.015, 0.386, 0.064, 0x978470)
      box(wall, v, 2.89, -0.153, w, 0.089, 0.207, 0xc3b399)
      box(wall, v, 2.974, -0.183, w, 0.041, 0.118, 0x49433b)
      box(wall, l, 3.988, -0.138, 0.032, 2.45, 0.134, 0x6e6050)
      box(wall, v, 1.36, -0.181, w - 0.012, 2.72, 0.078, 0xb8ad9c)
      box(wall, v, 0.071, -0.014, w, 0.142, 0.125, 0x403c37)
      if (j % 4 === 1 || j % 4 === 2) {
        add(wall, plane(w - 0.09, 2.15), mat({ color: 0xfff9ec }), v, 1.61, -0.121)
        for (const k of [-1, 1])
          box(wall, v + (k * (w - 0.12)) / 2, 1.61, -0.063, 0.029, 2.15, 0.053, 0x8c8275)
        box(wall, v, 1.029, -0.076, w, 0.025, 0.047, 0x766e65)
        box(wall, v, 1.61, -0.056, 0.016, 2.146, 0.054, 0xb4aa94)
      } else {
        for (let k = 1; k < 9; k++) box(wall, v, 0.286 * k, -0.137, w, 0.012, 0.024, 0x908576)
      }
      box(wall, l, 1.39, 0.01, 0.022, 2.78, 0.057, 0x706454)
      box(wall, v, 2.75, 0.01, w, 0.105, 0.1, 0x382f29)
      add(wall, plane(w - 0.017, 2.57), crystal, v, 1.402, 0.022)
    }
  }
  facade(16.9, -13.951, 0, 36.1, [
    [-9.46, -7.25],
    [8.54, 10.54],
  ])
  facade(-1.21, -1.84, pi / 2, 24.32, [[3.7, 6.95]])
  facade(34.98, -1.84, -pi / 2, 24.32, [[-11.4, -9.94]])
  facade(4.47, 10.18, pi, 11.34, [])
  facade(21.2, 12.28, pi, 22.12, [])
  facade(33.65, 10.18, pi, 2.81, [])
  for (const x of [10.14, 32.26]) box(g, x, 3.2, 11.33, 0.107, 6.4, 2.48, 0xa59582)
  for (const [x, z, w, d] of deckPieces.slice(3)) {
    box(g, x, 0.057, z, w - 0.047, 0.114, d - 0.047, 0x373231)
    box(g, x, 0.449, z, w, 0.735, d, 0x595450)
    box(g, x, 0.828, z, w + 0.01, 0.031, d + 0.01, 0xc2ae88)
    glass(g, x, 1.37, z, w, 1.04, d)
  }
  // West end of the aperture, including the continuation of the low rail.
  glass(g, 10.14, 0.512, 6.41, 0.023, 1.024, 7.6)
  box(g, 10.14, 1.03, 6.41, 0.044, 0.032, 7.6, 0x948879)
}
export function buildDeck(texture, works) {
  const scene = new T.Scene(),
    g = group(scene, ox, 0, oz)
  scene.background = new T.Color(0xcfc4b4)
  scene.fog = new T.FogExp2(0xe7daca, 0.008)
  const photo = texture('/rooms/lower185.jpg')
  paving(g, texture)
  veil(g)
  exhibitsCase(g)
  glazing(g, photo)
  const below = group(scene, 0, -4.552, 0)
  viscontiRoom(below, [], true)
  box(below, ox + 21.62, -0.033, oz + 7.3, 26, 0.066, 17, 0x514c46)
  const pictures = []
  for (const w of works) {
    if (w.zone?.id === deckId) pictures.push(sculptureMesh(scene, w, texture))
    if (w.zone?.id === '292042') viscontiObject(below, w, texture)
  }
  batch(scene, [iron, courtMaterial])
  return { scene, pictures, reflect: () => {} }
}
