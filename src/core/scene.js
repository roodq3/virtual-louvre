import { joineryFinish, giltFinish, plasterFinish } from './finishes.js'
import { asset } from './assets.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { room, exhibits } from '../catalog/gallery.js'

const { halfWidth: W, front: F, back: B, depth: D, screen: S, height: H } = room
const mid = (F + B) / 2,
  L = F - B,
  pi = Math.PI
const mat = (arg) => new T.MeshBasicMaterial(arg)
const basic = (color) => mat({ color })
const plane = (w, h) => new T.PlaneGeometry(w, h)
const clamp = (x) => Math.min(1, Math.max(0, x))
function add(parent, geo, material, x = 0, y = 0, z = 0, angle = 0) {
  const obj = new T.Mesh(geo, material)
  obj.position.set(x, y, z)
  obj.rotation.y = angle
  parent.add(obj)
  return obj
}
function group(parent, x, y, z, angle = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = angle
  parent.add(g)
  return g
}
function box(parent, x, y, z, w, h, d, col) {
  const g = new T.BoxGeometry(w, h, d)
  // approximate illumination of trim under the luminous ceiling
  const colors = []
  for (const f of [0.68, 0.72, 1.36, 0.38, 1, 0.9]) {
    const c = new T.Color(col).multiplyScalar(f)
    for (let i = 0; i < 4; i++) colors.push(...c)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return add(parent, g, colored, x, y, z)
}
const colored = joineryFinish()
function post(p, x, y, z, r, h, c) {
  const g = new T.CylinderGeometry(r, r, h, 8)
  const colors = []
  for (let i = 0; i < g.attributes.position.count; i++) {
    const t = g.attributes.normal.getX(i)
    colors.push(
      ...new T.Color(c).multiplyScalar(0.25 + 0.55 * Math.abs(t) + 1.6 * Math.exp(-45 * (t - 0.34) ** 2)),
    )
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return add(p, g, colored, x, y, z)
}
function gradient(p, w, h, x, y, z, angle, tex, light, steps = 12) {
  const g = new T.PlaneGeometry(w, h, steps, steps)
  const values = []
  for (let i = 0; i < g.attributes.position.count; i++) {
    const a = g.attributes.position.getX(i),
      b = g.attributes.position.getY(i)
    values.push(...light(a, b))
    g.attributes.uv.setXY(i, a / 4, b / 4)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(values, 3))
  return add(p, g, plasterFinish(tex), x, y, z, angle)
}
function wall(p, w, h, x, z, a, tex, screen = false) {
  const g = group(p, x, 0, z, a)
  gradient(
    g,
    w,
    h,
    0,
    h / 2,
    0,
    0,
    tex,
    (u, v) => {
      let y = v + h / 2
      const edge = Math.min(w / 2 - Math.abs(u), h - y)
      let fade =
        (0.45 + 0.55 * (1 - Math.exp(-Math.max(0, edge) * 2.7))) * (0.51 + 0.49 * (1 - Math.exp(-y * 1.5)))
      const c = new T.Color(screen ? 0x222838 : 0x213043)
      c.lerp(new T.Color(0xabb5bd), Math.pow(y / h, 3.4) * (screen ? 0.32 : 0.71))
      c.multiplyScalar(
        1.78 * fade * (0.87 + 0.125 * Math.cos(u * 0.75) + 0.14 * Math.sin(y * 1.7 + u * 0.22)),
      )
      const glow = screen
        ? Math.exp(-0.19 * u * u - 0.25 * (y - 2.8) ** 2)
        : Math.pow(Math.cos(u * 0.62), 4) * Math.exp(-0.1 * (y - 4.8) ** 2)
      c.lerp(new T.Color(0x957c60), glow * (screen ? 0.118 : 0.076))
      return c
    },
    36,
  )
  const base = screen ? 0.32 : 0.37
  box(g, 0, base / 2, 0.012, w, base, 0.024, screen ? 0xb8a792 : 0x9f907a)
  box(g, 0, base, 0.016, w, 0.016, 0.023, 0x66554b)
  if (!screen) {
    box(g, 0, 5.81, 0.013, w - 0.08, 0.02, 0.026, 0x111824)
    box(g, 0, 5.83, 0.013, w - 0.08, 0.01, 0.022, 0x536174)
    for (let s of [-1, 1]) {
      box(g, s * (w / 2 - 0.12), h / 2, 0.02, 0.09, h, 0.04, 0x111721)
      box(g, s * (w / 2 - 0.2), h / 2, 0.04, 0.044, h, 0.06, 0x344154)
    }
  }
  return g
}
function ceiling(p, plaster) {
  const y = H + 1.85
  add(p, new T.BoxGeometry(W * 2, 0.1, L), basic(0xf5ebde), 0, y + 0.32, mid)
  // Coved recess around the gridded roof light
  for (const dir of [1, -1]) {
    for (const side of [0, 1]) {
      const len = side ? L : W * 2
      const g = group(
        p,
        side ? dir * W : 0,
        0,
        side ? mid : mid + (dir * L) / 2,
        side ? (-dir * pi) / 2 : dir === 1 ? pi : 0,
      )
      ;[
        [H - 0.1, 0.22, 0.26, 0x726353],
        [H - 0.01, 0.06, 0.42, 0xffeaca],
        [H + 0.06, 0.15, 0.49, 0xab9274],
        [H + 0.19, 0.16, 0.65, 0xffefd8],
        [H + 0.3, 0.07, 0.68, 0x816f60],
        [H + 0.38, 0.12, 0.85, 0xcdc1ae],
      ].forEach(([cy, h, d, c]) => box(g, 0, cy, d / 2, len, h, d, c))
      for (let i = 0; i < 28; i++) {
        const b = (i * pi) / 56,
          v = ((i + 0.5) * pi) / 56,
          r = 1.44
        const offset = 0.75 + r * (1 - Math.cos(v))
        const color = new T.Color(0xa99a89).lerp(new T.Color(0xfffcf5), 0.25 + 0.75 * Math.sin(b))
        const obj = box(g, 0, H + 0.43 + r * Math.sin(v), offset, len, 0.086, 0.026, color)
        const attr = obj.geometry.attributes.color
        for (let j = 0; j < attr.count; j++) attr.setXYZ(j, color.r, color.g, color.b)
        obj.rotation.x = v
        if (obj.position.y > y + 0.24) g.remove(obj)
      }
      for (let pos = -len / 2 + 0.45; pos < len / 2; pos += 0.76) {
        box(g, pos, H + 0.12, 0.538, 0.093, 0.073, 0.048, 0x463d34)
        box(g, pos, H + 0.126, 0.567, 0.046, 0.037, 0.013, 0xffefd1)
      }
    }
  }
  const roof = add(
    p,
    new T.PlaneGeometry(12.5, L - 6.4, 22, 44),
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;
    void main(){
      vec2 pane=v*vec2(11.,22.);
      vec2 d=abs(fract(pane)-.5);
      float shade=1.-.46*pow(length(v-.5)*1.5,2.)-.26*pow(2.*max(d.x,d.y),12.);
      float penumbra=exp(-51.*min(.5-d.x,.5-d.y));
      shade*=.986-.184*penumbra+.014*sin(pane.y*6.28318+1.571);
      float t=dot(floor(pane),vec2(18.73,79.166));
      vec3 c=vec3(1.32,1.295,1.213)*(shade+.056*fract(sin(t)*3897.));
      vec2 edge=.5-d;
      vec2 line=smoothstep(vec2(.011),.013+fwidth(pane)*.9,edge);
      c=mix(vec3(.046,.038,.032)+.056*smoothstep(.003,.009,min(edge.x,edge.y)),c,line.x*line.y);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    }),
    0,
    y - 0.055,
    mid,
  )
  roof.rotation.x = pi / 2
}
function floor(p, oak) {
  const shader = {
    ...Reflector.ReflectorShader,
    uniforms: {
      ...Reflector.ReflectorShader.uniforms,
      oak: { value: null },
      gloss: { value: 1 },
    },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 pos;
    void main(){ vUv=textureMatrix*vec4(position,1.); pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D oak,tDiffuse;uniform float gloss;
    varying vec4 vUv; varying vec3 pos;
    void main(){
      vec2 uv=pos.xz/7.45;
      vec3 wood=gloss<0.?textureLod(oak,uv,3.2).rgb:texture2D(oak,uv).rgb;
      float w=8.9-abs(pos.x);
      float d=min(w,min(pos.z+7.6,23.2-pos.z));
      float frame=length(max(vec2(0.),abs(pos.xz+vec2(0.,.36))-vec2(5.38,.42)));
      d=max(0.,min(frame,d));
      float ao=(1.-.53*exp(-d*1.22)-.32*exp(-d*10.));
      ao*=1.-.24*exp(-2.1*abs(pos.z-1.05))*(1.-smoothstep(2.6,4.,abs(pos.x)));
      float sideRail=abs(w-.69);
      float pins=length(vec2(sideRail,abs(fract((pos.z-7.8)/1.493)-.5)*1.493));
      ao*=1.-.2*exp(-sideRail*19.)-.45*exp(-pins*16.);
      // The handrail is an ellipse in plan. Let its four supports cast
      // separate tight contact shadows inside the broader diffuse penumbra.
      float ax=abs(pos.x);
      float contact=min(length(vec2(ax-1.32,pos.z-1.407)),length(vec2(ax-2.85,pos.z-1.009)));
      float rim=.45+1.04*sqrt(max(0.,1.-pos.x*pos.x/(3.38*3.38)));
      float railShade=length(vec2(max(0.,ax-3.38),pos.z-rim));
      ao*=1.-.76*exp(-contact*14.);
      ao*=1.-.265*exp(-4.8*railShade*railShade);
      ao*=1.-.25*exp(-3.6*abs(pos.z-.26))*(1.-smoothstep(.85,1.53,ax));
      float stripe=floor(uv.x*8.);
      // The 2048px oak scan has eight 256px chevron rows and 64px
      // board spacing. Reverse the grain on each successive row.
      float signX=1.-2.*mod(stripe,2.);
      vec2 plank=vec2(uv.x*8.,(uv.y+signX*uv.x)*32.);
      vec2 cut=.5-abs(fract(plank)-.5);
      vec2 width=max(vec2(.0003),fwidth(uv)*vec2(8.,36.));
      vec2 edge=(1.-smoothstep(vec2(.0008,.002),vec2(.0023,.008)+.43*width,cut))/(1.+width*9.);
      float gap=max(edge.x,edge.y);
      float grain=wood.r-textureLod(oak,uv,4.65).r;
      float plankTone=fract(sin(dot(floor(plank),vec2(112.57,35.69)))*8315.17)-.5;
      float sheen=.773+.166*sin(stripe*2.51+31.)+.245*plankTone;
      wood*=1.+grain*.57+plankTone*.062;
      wood*=1.-.29*gap;
      vec2 q=vUv.xy/vUv.w;
      q+=vec2(.017*signX,.042)*(grain+.33*plankTone);
      vec3 r=vec3(0.);if(gloss>0.){r=textureLod(tDiffuse,q,2.9).rgb;
      r+=textureLod(tDiffuse,q+vec2(0.,.038),4.).rgb;
      r+=textureLod(tDiffuse,q-vec2(0.,.038),4.).rgb;}
      float amount=.096+.235*pow(1.-normalize(cameraPosition-pos).y,3.);
      vec3 col=pow(max(wood,vec3(.0001)),vec3(1.14,1.09,1.16))*vec3(1.27,1.19,1.14)*(.56+.44*smoothstep(.0,6.,w));
      vec2 reflected=cameraPosition.xz+(pos.xz-cameraPosition.xz)*8.4;
      float sky=exp(-.009*pow(abs(reflected.x),2.)-.002*pow(abs(reflected.y-8.),2.));
      float grid=abs(cos(2.76*reflected.x)*cos(2.863*reflected.y));
      col+=vec3(.345,.321,.295)*sky*(.36+wood.r)*sheen*(.966+.034*grid);
      col*=1.-.072*exp(-.98*pow(abs(pos.z-2.),2.))*(1.-smoothstep(2.,5.,abs(pos.x)));
      col+=vec3(.099,.09,.086)*exp(-.103*pos.x*pos.x)*(.45+wood.r);
      col=mix(col,vec3(1.45,1.19,1.)*r/3.,max(gloss,0.)*amount*(.7+.3*sheen));
      gl_FragColor=vec4(col*ao,1.);
      #include <colorspace_fragment>
    }`,
  }
  const obj = new Reflector(plane(W * 2, L), {
    shader,
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
  })
  obj.position.z = mid
  obj.rotation.x = -pi / 2
  const target = obj.getRenderTarget()
  target.texture.type = T.UnsignedByteType
  target.texture.generateMipmaps = true
  target.texture.minFilter = T.LinearMipmapLinearFilter
  obj.material.uniforms.oak.value = oak
  p.add(obj)
  const reflect = obj.onBeforeRender
  return (enable, quick) => {
    obj.material.uniforms.gloss.value = quick ? -1 : enable ? 1 : 0
    obj.onBeforeRender = enable ? reflect : () => {}
  }
}
function rail(parent, length, z) {
  const n = Math.ceil(length / 1.55)
  for (let i = 0; i <= n; i++) post(parent, (i / n - 0.5) * length, 0.27, z, 0.012, 0.54, 0xb3a494)
  post(parent, 0, 0.54, z, 0.017, length, 0xc0b5a5).rotation.z = pi / 2
}
function island(p, tex) {
  const h = 8.55
  const g = wall(p, 9.36, h - 0.52, 0, 0, 0, tex, true)
  const rear = wall(p, 9.36, h - 0.52, 0, -D, pi, tex, true)
  rail(rear, 9.65, 0.64)
  box(p, 0, h / 2 - 0.22, -D / 2, 9.35, h - 0.55, D - 0.02, 0x222838)
  for (const s of [-1, 1]) {
    box(g, s * (S - 0.18), h / 2, -D / 2, 0.36, h, D + 0.16, 0xad9677)
    gradient(
      g,
      0.362,
      h,
      s * (S - 0.18),
      h / 2,
      0.082,
      0,
      tex,
      (x, y) =>
        new T.Color(0xbfae9a).multiplyScalar(
          1.35 + 0.22 * Math.cos(y * 1.35) + 0.14 * Math.sin(x * 15) - 0.73 * clamp(-3.45 - y),
        ),
      28,
    )
    box(g, s * 2.56, h - 0.414, 0, 4.21, 0.065, 0.07, 0xe5d7be)
    box(g, s * 1.1, 5.73, 0.017, 0.026, 4.56, 0.04, 0x111620)
    box(g, s * 1.088, 2.64, 0.044, 0.041, 2.95, 0.063, 0xece3d2)
  }
  box(g, 0, h - 0.17, -D / 2, 2 * S, 0.34, D + 0.16, 0xb2997a)
  box(g, 0, 0.16, -D / 2, 2 * S, 0.32, D + 0.16, 0xb9aa97)
  gradient(
    g,
    2 * S - 0.72,
    0.342,
    0,
    h - 0.17,
    0.083,
    0,
    tex,
    (x, y) => new T.Color(0xbfae9a).multiplyScalar(1.51 + 0.13 * Math.cos(x) + y),
    18,
  )
  gradient(
    g,
    2 * S - 0.72,
    0.318,
    0,
    0.16,
    0.083,
    0,
    tex,
    (x, y) => new T.Color(0x928372).multiplyScalar(1.25 + 0.18 * Math.cos(x) + y * 1.9),
    18,
  )
  box(g, 0, 4.13, 0.035, 2.21, 0.052, 0.072, 0xe9dfc7)
  box(g, 0, 4.65, 0.018, 2.21, 0.019, 0.035, 0x121d29)
  box(g, 0, 2.62, 0.029, 2.135, 2.92, 0.044, 0x181a20)
  gradient(
    g,
    2.126,
    2.91,
    0,
    2.62,
    0.054,
    0,
    tex,
    (x, y) => {
      const warm = 1.1 + 1.3 * clamp(y * 0.65 + 0.55) + 0.47 * Math.cos(2 * x)
      return new T.Color(0x262326).multiplyScalar(warm * (0.49 + 0.51 * clamp(5 * (1.064 - Math.abs(x)))))
    },
    26,
  )
  gradient(
    g,
    2.155,
    0.46,
    0,
    4.39,
    0.04,
    0,
    tex,
    (x, y) => new T.Color(0x6c7584).multiplyScalar(1.5 + 0.6 * Math.cos(2 * x) + y * 4),
    14,
  )
  for (let i = -3; i <= 3; i++) {
    const reflection = box(g, i * 0.27, 4.39, 0.056, 0.009, 0.44, 0.005, 0x414654)
    reflection.rotation.z = -i * 0.047
  }
  for (let i = 0; i < 3; i++) box(g, 0, 4.28 + i * 0.108, 0.052, 2.144, 0.007, 0.007, 0x454c58)
  box(g, 0, 0.91, 0.078, 2.07, 0.4, 0.16, 0xa87745)
  box(g, 0, 1.075, 0.165, 2.3, 0.18, 0.38, 0xcf945d)
  box(g, 0, 1.15, 0.165, 2.34, 0.036, 0.394, 0xffdaa3)
  gradient(
    g,
    2.302,
    0.167,
    0,
    1.07,
    0.358,
    0,
    tex,
    (x, y) =>
      new T.Color(0xdb9650).multiplyScalar(1.9 + 0.24 * Math.sin(124 * y + x * 5) + 0.55 * Math.cos(4 * x)),
    42,
  )
  gradient(
    g,
    2.065,
    0.31,
    0,
    0.862,
    0.162,
    0,
    tex,
    (x, y) => new T.Color(0xae7135).multiplyScalar(1.2 + 0.38 * Math.cos(x * 10) + y * 3.3),
    18,
  )
  const glass = add(
    g,
    plane(2.14, 2.88),
    mat({
      transparent: true,
      opacity: 0.048,
      color: 0xadcede,
      depthWrite: false,
    }),
    0,
    2.63,
    0.286,
  )
  glass.renderOrder = 3
  // Wooden visitor barrier with curved ends
  const pts = []
  for (let i = 0; i <= 64; i++) {
    const a = (pi * i) / 64
    pts.push(new T.Vector3(3.38 * Math.cos(a), 0.87, 0.45 + 1.04 * Math.sin(a)))
  }
  for (let i = 0; i < 64; i++) {
    const a = pts[i],
      b = pts[i + 1],
      m = a.clone().lerp(b, 0.5)
    const angle = Math.atan2(b.z - a.z, a.x - b.x)
    const hue = new T.Color(0xb57034).multiplyScalar(
      1 + 0.18 * Math.sin(i * 0.23) + 0.12 * Math.cos(i * 0.38),
    )
    box(p, m.x, 0.875, m.z, a.distanceTo(b) + 0.018, 0.103, 0.167, hue).rotation.y = angle
    box(p, m.x, 0.929, m.z, a.distanceTo(b) + 0.019, 0.018, 0.171, 0xeaa15c).rotation.y = angle
  }
  for (let x of [-2.85, -1.32, 1.32, 2.85])
    post(g, x, 0.42, 0.45 + 1.04 * Math.sqrt(1 - (x / 3.38) ** 2), 0.028, 0.84, 0xcebaa0)
}

function frame(g, work, gold) {
  const { width: w, height: h, fw, fh, id } = work
  box(g, 0, 0, 0.078, fw, fh, 0.142, 0x684323)
  if (id === 8) return // the reference includes the oval and the carved spandrels
  const fx = (fw - w) / 2,
    fy = (fh - h) / 2
  for (const s of [-1, 1]) {
    const horizontal = plane(fw, fy)
    const vertical = plane(fx, h)
    for (let i = 0; i < 4; i++) {
      const a = i % 2,
        b = i < 2 ? 1 : 0
      horizontal.attributes.uv.setXY(i, (a * fw) / fy / 2, s > 0 ? b : 1 - b)
      vertical.attributes.uv.setXY(i, (b * h) / fx / 2, s > 0 ? a : 1 - a)
    }
    add(g, horizontal, gold, 0, (s * (h + fy)) / 2, 0.155)
    add(g, vertical, gold, (s * (w + fx)) / 2, 0, 0.155)
    for (const [t, d, c] of [
      [0.025, 0.168, 0x714725],
      [0.09, 0.185, 0xf0c880],
      [0.61, 0.166, 0xa3793b],
      [0.95, 0.179, 0xffd58e],
      [1, 0.159, 0xb4884a],
    ]) {
      const th = t === 0.09 ? 0.105 : 0.05
      box(g, s * (w / 2 + t * fx), 0, d, fx * th, h + 2 * fy * t, 0.03, c)
      box(g, 0, s * (h / 2 + t * fy), d, w + 2 * fx * t, fy * th, 0.03, c)
    }
  }
}
function shade(g, w, h) {
  const pad = 0.56
  const geom = new T.PlaneGeometry(w + 2 * pad, h + 2 * pad, 1, 1)
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { size: { value: new T.Vector2(w, h) } },
    vertexShader:
      'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform vec2 size;void main(){
      vec2 delta=abs(v)-size*.5;
      float d=length(max(vec2(0.),delta));
      gl_FragColor=vec4(.001,.002,.006,.98*exp(-d*7.2)*smoothstep(0.,.1,.5-d));
      #include <colorspace_fragment>
    }`,
  })
  add(g, geom, shadow, 0, -0.086, 0.024)
}
function label(g, w) {
  const cvs = document.createElement('canvas')
  cvs.width = 512
  cvs.height = 256
  const c = cvs.getContext('2d')
  c.fillStyle = '#e6dfcf'
  c.fillRect(0, 0, 512, 256)
  c.fillStyle = '#242424'
  c.font = 'bold 32px Georgia'
  c.fillText(w.artist[1], 26, 52, 455)
  c.font = 'italic 29px Georgia'
  c.fillText(w.title[1], 26, 103, 455)
  c.font = '23px Arial'
  c.fillText(w.date[1] + '   ·   ' + w.medium[1], 26, 156)
  c.fillText(w.inv, 26, 224)
  c.fillRect(26, 182, 460, 2)
  const map = new T.CanvasTexture(cvs)
  map.colorSpace = T.SRGBColorSpace
  const obj = add(
    g,
    plane(0.23, 0.115),
    mat({ map }),
    w.id === 578
      ? -w.fw / 2 - 0.29
      : w.id === 530
        ? w.fw / 2 + 0.22
        : w.id === 531
          ? -w.fw / 2 - 0.21
          : w.id === 525 || w.id === 73
            ? -w.fw / 2 - 0.22
            : -w.fw / 2 + 0.1,
    w.id === 578
      ? 1.18 - w.y
      : w.zone?.n === '707'
        ? 1.25 - w.y
        : w.id === 73
          ? 1.04 - w.y
          : w.id === 525
            ? 1.1 - w.y
            : Math.max(0.63, w.y - w.fh / 2 - 0.135) - w.y,
    0.048,
  )
  if (w.grande || w.west || w.east) {
    obj.position.x = -w.fw * 0.5 + 0.093
    obj.position.y = Math.max(0.84, w.y - w.fh * 0.5 - 0.113) - w.y
  }
  if (w.portraitBay) obj.position.y = Math.max(1.175, w.y - w.fh / 2 - 0.095) - w.y
  if (w.redWall) {
    obj.rotation.x = 0
    obj.position.x = -w.fw / 2 + 0.12
    obj.position.y = Math.max(0.57, w.y - w.fh / 2 - 0.105) - w.y
  }
  if (w.carre) {
    obj.position.y = 0.912 - w.y
    obj.position.x =
      w.id === 483
        ? 0.682
        : w.id === 478
          ? 0.465
          : w.id === 477
            ? 0.28
            : w.id === 471
              ? 0.398
              : -w.fw / 2 + 0.137
    if ([485, 495, 494, 475, 491, 479].includes(w.id)) {
      obj.position.x = -w.fw / 2 - 0.212
      obj.position.y = 1.132 - w.y
    }
  }
  if (w.italian === 'north' || w.italian === 'east') {
    const sign = [1611, 1613, 1614, 1618].includes(w.id) ? -1 : 1
    // In the reverse view, both labels sit beside the bottom corners of Mola.
    const edge = w.italian === 'east' ? 0.976 : w.fw / 2 - 0.118
    const height = w.italian === 'east' ? 0.614 : 1.008
    obj.position.set(sign * edge, height - w.y, 0.044)
    obj.scale.set(0.96, 1.48, 1)
  }
  if (w.italian && w.n === '718') {
    // The labels for the upper octagons are beside the lower row in the room photo.
    const sign = w.station < 0 ? -1 : 1
    if ([1601, 1602, 1604, 1605].includes(w.id)) {
      const oct = w.id === 1601 || w.id === 1602
      const offset = oct ? 0.952 : 1.204
      obj.position.set(sign * offset, 1.048 - w.y, 0.039)
    } else {
      const inset = [1595, 1596, 1608, 1610].includes(w.id) ? 0.128 : -0.178
      const x = w.id === 1607 ? w.fw / 2 - 0.09 : w.id === 1609 ? w.fw / 2 + 0.152 : -w.fw / 2 + inset
      obj.position.set(x, 1.047 - w.y, 0.036)
    }
    obj.scale.set(1.008, 1.565, 1)
  }
  if (w.goya) {
    obj.position.set(-w.fw / 2 - (w.goya === 'W' ? 0.348 : 0.202), 1.059 - w.y, 0.046)
    obj.scale.setScalar(w.goya === 'W' ? 1.24 : 0.946)
  }
  if (w.sept) {
    obj.position.set(
      w.glazed ? 0 : w.id === 1284 ? w.fw / 2 + 0.24 : -w.fw / 2 - 0.19,
      (w.glazed ? 0.958 : w.id === 1294 ? 0.82 : 1.11) - w.y,
      w.glazed ? 0.122 : 0.047,
    )
    if (w.glazed) obj.scale.setScalar(0.78)
  }
  obj.rotation.x = w.glazed ? -0.84 : w.goya ? -0.38 : -0.29
}
function archedPicture(g, w, tex) {
  const radius = w.width / 2,
    center = w.height / 2 - radius
  const shape = new T.Shape()
  shape.moveTo(-radius, -w.height / 2)
  shape.lineTo(radius, -w.height / 2)
  shape.lineTo(radius, center)
  shape.absarc(0, center, radius, 0, Math.PI, false)
  shape.closePath()
  const panel = new T.ShapeGeometry(shape, 40)
  const p = panel.attributes.position
  for (let i = 0; i < p.count; i++)
    panel.attributes.uv.setXY(i, p.getX(i) / w.width + 0.5, p.getY(i) / w.height + 0.5)
  if (w.fresco) {
    const face = add(g, panel, mat({ map: tex }), 0, 0, 0.039)
    face.userData.art = w.id
    return face
  }
  for (const [r, d, depth, col] of [
    [0.09, 0.142, 0.097, 0x392719],
    [0.035, 0.025, 0.15, 0xd7a45e],
    [0.15, 0.03, 0.132, 0x866041],
  ]) {
    for (let i = 0; i < 48; i++) {
      const theta = (Math.PI * (i + 0.5)) / 48
      box(
        g,
        (radius + r) * Math.cos(theta),
        center + (radius + r) * Math.sin(theta),
        depth,
        d,
        (radius + r) * 0.068,
        0.096,
        col,
      ).rotation.z = theta
    }
    for (const k of [-1, 1]) box(g, (radius + r) * k, -radius / 2, depth, d, w.height - radius, 0.096, col)
    box(g, 0, -w.height / 2 - r, depth, w.width + 2 * r + d, d, 0.096, col)
  }
  for (const k of [-1, 1]) box(g, k * (radius + 0.087), center, 0.11, 0.25, 0.071, 0.22, 0xaf8649)
  if (w.id === 104) {
    // INV 777 has projecting side pilasters, block capitals and a broad
    // wooden base, wider than the semicircular moulding.
    const run = w.height - radius
    for (const k of [-1, 1]) {
      const x = k * (radius + 0.142)
      box(g, x, -radius / 2, 0.111, 0.174, run, 0.148, 0x4e3624)
      for (let j = -3; j <= 3; j++) box(g, x + j * 0.022, -radius / 2, 0.193, 0.009, run, 0.019, 0x805337)
      for (const [y, h, wide, c] of [
        [center - 0.07, 0.122, 0.229, 0x50341c],
        [center - 0.126, 0.019, 0.265, 0xc4985b],
        [center + 0.009, 0.035, 0.312, 0xb37a37],
        [center + 0.048, 0.033, 0.348, 0x54391c],
        [-w.height / 2 + 0.03, 0.092, 0.281, 0x684624],
        [-w.height / 2 + 0.089, 0.034, 0.31, 0xb78c42],
      ]) {
        box(g, x, y, 0.12, wide, h, 0.218, c)
      }
    }
    box(g, 0, -w.height / 2 - 0.109, 0.104, w.fw, 0.109, 0.225, 0x382217)
    box(g, 0, -w.height / 2 - 0.167, 0.119, w.fw, 0.034, 0.241, 0x7c5736)
  }
  const pic = add(g, panel, mat({ map: tex }), 0, 0, 0.128)
  pic.userData.art = w.id
  return pic
}
// Preserve the photographic margins in the viewer. On the wall only the
// painted area fits inside the opening of the gilded spandrels.
export function insetPicture(g, w, tex, gold) {
  const [u, v, a, b] = w.aperture
  add(g, plane(w.width, w.height), gold, 0, 0, 0.151)
  const panel = new T.CircleGeometry(1, 128)
  const pos = panel.attributes.position
  for (let i = 0; i < pos.count; i++)
    panel.attributes.uv.setXY(i, u + (pos.getX(i) * a) / 2, v + (pos.getY(i) * b) / 2)
  panel.scale(w.width / 2, w.height / 2, 1)
  for (const [shift, r, color] of [
    [0.008, 0.019, 0xd0a05a],
    [0.033, 0.007, 0x644427],
    [0.044, 0.004, 0xf2d08a],
  ]) {
    const ring = add(g, new T.TorusGeometry(w.width / 2 + shift, r, 8, 128), mat({ color }), 0, 0, 0.164)
    ring.scale.y = (w.height / 2 + shift) / (w.width / 2 + shift)
  }
  const face = add(g, panel, mat({ map: tex }), 0, 0, 0.156)
  face.userData.art = w.id
  return face
}
function painting(p, w, gold, tex) {
  const g = group(p, w.x, w.y, w.z, w.angle)
  if (w.arched || w.id === 104 || w.id === 530) {
    label(g, w)
    return archedPicture(g, w, tex)
  }
  if (w.id === 0) g.position.z = 0.067
  if (!w.fresco) shade(g, w.fw, w.fh)
  if (w.id !== 0) {
    const height = (w.wall === 'reverse' ? 7.82 : Math.max(w.fh / 2 + w.y, 5.805)) - w.y - w.fh / 2
    if (!w.zone && height > 0.02)
      for (const s of [-1, 1])
        box(g, w.fw * 0.376 * s, (w.fh + height) / 2, 0.013, 0.009, height, 0.012, 0x1b2029)
    if (w.zone?.n !== '701' || w.y < 5) label(g, w)
  }
  if (w.fresco) box(g, 0, 0, 0.079, w.width + 0.03, w.height + 0.03, 0.14, 0xad9984)
  else frame(g, w, gold)
  if (w.aperture) return insetPicture(g, w, tex, gold)
  if (w.diameter) {
    // Circular paintings sit inside square gilt spandrels, with their own moulding.
    const r = w.diameter / 2
    add(g, plane(w.width, w.height), gold, 0, 0, 0.151)
    for (const [offset, wire, colour] of [
      [0, 0.012, 0xb18a52],
      [0.021, 0.008, 0x644427],
    ])
      add(g, new T.TorusGeometry(r + offset, wire, 8, 96), mat({ color: colour }), 0, 0, 0.163)
    const panel = new T.CircleGeometry(r, 96)
    const pos = panel.attributes.position
    for (let i = 0; i < pos.count; i++)
      panel.attributes.uv.setXY(i, 0.5 + pos.getX(i) / w.width, 0.5 + pos.getY(i) / w.height)
    const face = add(g, panel, mat({ map: tex }), 0, 0, 0.155)
    face.userData.art = w.id
    return face
  }
  const front = add(
    g,
    plane(w.id === 8 ? w.fw : w.width, w.id === 8 ? w.fh : w.height),
    mat({ map: tex, color: new T.Color(1.09, 1.045, 1.02) }),
    0,
    0,
    0.152,
  )
  front.userData.art = w.id
  return front
}
function batch(scene, materials, size = Infinity) {
  scene.updateMatrixWorld()
  for (const material of materials) {
    const sectors = new Map()
    scene.traverse((m) => {
      if (m.material !== material) return
      const e = m.matrixWorld.elements
      const key = Math.floor(e[12] / size) * 32 + Math.floor(e[14] / size)
      if (!sectors.has(key)) sectors.set(key, [])
      sectors.get(key).push(m)
    })
    for (const list of sectors.values()) {
      const geometries = list.map((m) => m.geometry.applyMatrix4(m.matrixWorld))
      if (!geometries.length) continue
      const combined = mergeGeometries(geometries)
      if (!combined) continue
      for (const m of list) {
        m.removeFromParent()
        m.geometry.dispose()
      }
      add(scene, combined, material)
    }
  }
}
// Plan 1_142, and the tall windows, corner pilasters and return walls
// visible at the far end of states-vestibule.jpg.
function vestibule(scene, plaster) {
  const opening = room.northOpening,
    h = 4.55,
    width = W - opening
  for (const side of [-1, 1]) {
    const w = wall(scene, width, H, side * (opening + width / 2), B, 0, plaster)
    rail(w, width - 0.36, 0.7)
    const wing = group(scene, side * 6.91, 0, B)
    box(wing, 0, 3.03, 0.045, 1.085, 6.06, 0.09, 0x151e28)
    for (let row = 0; row < 7; row++)
      box(wing, 0, 0.62 + row * 0.778, 0.106, 0.953, 0.732, 0.018, row > 4 ? 0xbad8ff : 0x92add0)
    box(wing, 0, 8.2, 0.25, 1.45, 4.65, 0.53, 0xe6ddce)
    box(wing, -side * 0.76, H / 2, 0.31, 0.396, H, 0.62, 0x202c3c)
    box(wing, -side * 0.76, 0.18, 0.323, 0.402, 0.36, 0.647, 0xb2a28b)
    box(wing, side * 0.661, H / 2, 0.37, 0.68, H, 0.749, 0x1b2534)
  }
  const g = group(scene, 0, 0, B)
  box(g, 0, H / 2 + h / 2, -0.09, 2 * opening, H - h, 0.18, 0x263141)
  for (const s of [-1, 1]) {
    box(g, s * (opening + 0.09), h / 2, -0.97, 0.18, h, 2.01, 0x312e32)
    box(g, s * (opening + 0.056), h / 2, 0.04, 0.111, h, 0.081, 0x94806a)
    box(g, s * (opening + 0.026), h / 2, -1.85, 0.066, h, 0.22, 0xc4a370)
  }
  box(g, 0, h, -1, opening * 2, 0.072, 2.066, 0xad9c87)
  box(g, 0, h, 0.04, opening * 2 + 0.223, 0.12, 0.078, 0xb69c7d)
  box(g, 0, -0.032, -2.55, 8, 0.062, 5.11, 0x93714e)
  // View through the reveal towards the red gallery beyond the transition.
  box(g, 0, 4, -5.02, 24, 8, 0.12, 0x723632)
  box(g, 0, 0.46, -4.91, 24, 0.92, 0.16, 0x452427)
  for (const s of [-1, 1]) box(g, s * 4, 3, -3.535, 0.14, 6, 3.16, 0x652e30)
  box(g, 0, 5.35, -3.5, 8, 0.16, 3.22, 0xb5a997)
  box(g, 0, 0.94, -4.786, 24, 0.044, 0.14, 0xb89b64)
}
export function buildScene(invalidate) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x252838)
  const manager = new T.LoadingManager()
  manager.onLoad = invalidate
  const loader = new T.TextureLoader(manager)
  function texture(path, repeat = true) {
    const t = loader.load(asset(path))
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = path.includes('oak') ? 8 : path.includes('art') ? 4 : 2
    return t
  }
  const plaster = texture('/textures/plaster.jpg')
  const gold = giltFinish(texture('/textures/gold.jpg'))
  const reflect = floor(scene, texture('/textures/oak.jpg'))
  for (const s of [-1, 1]) {
    const side = wall(scene, L, H, W * s, mid, (-s * pi) / 2, plaster)
    rail(side, L - 0.95, 0.69)
    if (s === -1) {
      vestibule(scene, plaster)
      continue
    }
    const jamb = 6.09
    const end = wall(scene, 2 * jamb, H, 0, F, pi, plaster)
    rail(end, 2 * jamb, 0.7)
    for (const dir of [-1, 1]) {
      const u = ((jamb + W) / 2) * dir
      box(end, u, 7.52, 0, W - jamb, 6.2, 0.055, 0x726858)
      gradient(
        end,
        W - jamb - 0.135,
        6.13,
        u,
        7.49,
        0.089,
        0,
        plaster,
        (x, y) => {
          const edge = clamp(3 * (1.375 - Math.abs(x)))
          return new T.Color(0x8b8070).multiplyScalar(
            (0.83 + 0.28 * edge + 0.14 * y) * (0.62 + 0.38 * clamp(3.065 - y)),
          )
        },
        18,
      )
      box(end, u, 4.43, 0.085, W - jamb, 0.12, 0.22, 0xa29480)
      // Recess the reveals behind the painting instead of a flat plane
      // or a handrail across a traversable passage.
      const leaf = group(end, u, 0, 0)
      const span = W - jamb
      for (const sign of [-1, 1]) {
        box(leaf, (sign * span) / 2, 2.195, -1.068, 0.068, 4.39, 2.16, 0x343949)
        box(leaf, (sign * span) / 2, 0.183, -1.068, 0.086, 0.366, 2.16, 0x988675)
      }
      box(leaf, 0, 4.398, -1.062, span, 0.053, 2.158, 0xd6cabc)
      box(leaf, 0, -0.045, -1.064, span, 0.088, 2.162, 0xaf8458)
      const far = group(leaf, 0, 0, -2.14)
      gradient(far, span, 4.445, 0, 2.22, 0, 0, plaster, (x, y) =>
        new T.Color(0xe8dbc1).multiplyScalar(0.43 + 0.172 * y + 0.066 * dir * x),
      )
      box(far, 0, 0.191, 0.027, span, 0.382, 0.063, 0x836e5c)
      box(far, 0, 4.073, 0.098, 1.348, 0.025, 0.128, 0xfff6de)
    }
  }
  ceiling(scene, plaster)
  island(scene, plaster)
  const pictures = exhibits
    .filter((w) => !w.zone)
    .map((w) => painting(scene, w, gold, texture('/art/' + w.id + 's.jpg', false)))
  batch(scene, [colored, gold])
  return { scene, pictures, reflect }
}
export { frame, shade, label, group, add, box, colored, mat, post, plane, painting, batch }
