import * as T from 'three'
import { group, box as plainBox, post, mat, plane, add, batch } from '../../core/scene.js'
import { cases, studies, studyFixtures, floors, vessels } from './islamStudies.js'
const pi = Math.PI
const vert = `
 varying vec3 eye; varying vec3 wp; varying vec2 st;
 #ifdef USE_COLOR
 varying vec3 c;
 #endif
 void main(){
 #ifdef USE_COLOR
 c=color;
 #endif
 vec4 o=modelMatrix*vec4(position,1.);
 wp=o.xyz;eye=cameraPosition-wp;st=uv;
 gl_Position=projectionMatrix*viewMatrix*o;
 }`
const common = `
 varying vec3 eye;varying vec3 wp;varying vec2 st;
 float hash(vec2 x){vec3 y=fract(x.xyx*vec3(.1031,.103,.0973));y+=dot(y,y.yzx+33.33);return fract((y.x+y.y)*y.z);}
 float spot(vec2 r){return exp(-dot(r,r));}
 float rim(vec2 p,vec2 h,float k){return exp(-k*length(max(abs(p)-h,vec2(0.))));}
 `
function material(body, args = {}, decl = '') {
  return new T.ShaderMaterial({
    ...args,
    vertexShader: vert,
    fragmentShader:
      common +
      decl +
      `
 void main(){
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   vec3 v=normalize(eye);
   vec3 ray=reflect(-v,n);
   float edge=1.-clamp(dot(n,v),0.,1.);
   ${body}
   #include <colorspace_fragment>
 }`,
  })
}
const finish = material(
  `
 float grain=hash(floor(wp.xz*290.+wp.y*212.));
 float bounce=smoothstep(.05,.43,wp.y);
 float key=pow(max(dot(ray,normalize(vec3(-.4,.89,.34))),0.),19.);
 vec3 l=mix(vec3(.39,.305,.26),vec3(1.,.973,.954),bounce);
 if(wp.z<250.)l*=vec3(.89,.851,.76);
 vec3 color=c*l*(.955+.079*grain)+.025*pow(edge,3.)+.062*key;
 gl_FragColor=vec4(color,1.);
`,
  { vertexColors: true },
  'varying vec3 c;',
)
const glass = material(
  `
 float top=smoothstep(.2,.51,ray.y);
 vec2 v0=wp.xz+ray.xz*(3.18-wp.y)/max(.01,ray.y);
 vec2 d=abs(fract(v0/vec2(1.24,1.58))-.5);
 top*=1.-smoothstep(.018,.078,length(fwidth(v0)));
 float star=spot((d-.5)*43.)*top;
 float streak=spot((d-.5)*vec2(7.,41.))*top;
 float ribbon=(1.-smoothstep(.006,.031,abs(d.y-.49)))*top;
 float glare=spot(vec2(abs(ray.y-.235)*7.,0.));
 float fres=pow(edge,4.);
 vec3 col=mix(vec3(.079,.184,.212),vec3(.67,.68,.73),glare)+vec3(1.,.93,.81)*(star+.5*streak);
 gl_FragColor=vec4(col,.013+.118*fres+.024*glare+.06*ribbon+.39*star+.12*streak);
`,
  { transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true },
)
const diffuse = material(
  `
 vec2 d=(st-.5)*2.;
 float a=1.-smoothstep(.17,1.,length(d));
 gl_FragColor=vec4(.012,.008,.007,.64*a);
`,
  { transparent: true, depthWrite: false },
)
function box(g, ...p) {
  const o = plainBox(g, ...p)
  o.material = finish
  return o
}
const lamp = mat({ color: 0xfff3da })
const fmt = (n) => n.toFixed(5)
function paving(g, room, plaster) {
  const {
      zone,
      w,
      d,
      origin: [a, b],
    } = room,
    dark = zone === vessels
  const parts = studyFixtures(zone)
    .map(([x, z, s, t, yaw]) => {
      const c = fmt(Math.cos(yaw)),
        r = fmt(Math.sin(yaw))
      return `{
     mat2 m=mat2(${c},${r},${fmt(-Math.sin(yaw))},${c});
     vec2 h=vec2(${fmt(s / 2)},${fmt(t / 2)});
     vec2 q=m*(p-vec2(${fmt(x)},${fmt(z)}));
     ao*=(1.-.66*rim(q,h,12.))*(1.-.44*rim(q+vec2(.112,.09),h,2.8));
     vec2 dir=m*dir2;
     float ref=rim(q+.92*dir,vec2(h.x*.85,.095),4.2);
     float strip=rim(q+.41*dir,h,5.);
     float spread=rim(q,h,1.25);
     flood+=.36*spread+ref*.7;
     ao*=1.-.48*strip;
   }`
    })
    .join('\n')
  const floor = material(
    `
  vec2 p=wp.xz-vec2(${fmt(a)},${fmt(b)}),size=vec2(${fmt(w)},${fmt(d)});
  vec2 uv=p/.835,tile=floor(uv),f=fract(uv);
  vec2 fw=max(fwidth(uv),vec2(.00001));
  vec2 seam=1.-smoothstep(vec2(.0004),fw+.0022,min(f,1.-f));
  float joint=max(seam.x,seam.y)/(1.+8.*length(fw));
  vec2 near=min(p,size-p);
  float wall=max(.0,min(near.x,near.y));
  float ao=(1.-.43*exp(-13.*wall))*(1.-.36*exp(-1.67*wall));
  float stone=texture2D(grit,uv*.377+hash(tile)).r;
  float vein=texture2D(grit,uv*vec2(.133,.635)).r;
  float noise=hash(floor(p*467.));
  float variation=.755+.17*hash(tile)+.14*stone+.164*vein+.063*noise;
  vec2 dir2=-eye.xz/max(.32,eye.y);
  float flood=0.;
  ${parts}
  vec2 lightCoord=p+3.13*dir2;
  float glint=spot((fract(lightCoord/vec2(1.24,1.58))-.5)*vec2(5.,8.));
  float pools=spot((fract(p/vec2(2.48,3.16))-.5)*vec2(2.2,2.2));
  vec3 albedo=${dark ? 'vec3(.058,.049,.043)' : 'vec3(.261,.242,.233)'}*variation;
  vec3 reflection=${dark ? 'vec3(.114,.086,.061)' : 'vec3(.109,.118,.151)'}*(flood+glint*.145+pools*.34)*(.66+.41*stone);
  vec3 color=albedo+reflection;
  color=mix(color,color*.55+${dark ? 'vec3(.111,.095,.082)' : 'vec3(.21,.2,.19)'},joint);
  gl_FragColor=vec4(color*ao,1.);`,
    { uniforms: { grit: { value: plaster } } },
    'uniform sampler2D grit;',
  )
  const floorPlane = add(g, plane(w, d), floor, w / 2, 0.016, d / 2)
  floorPlane.rotation.x = -pi / 2
}
function shell(g, room, plaster) {
  const { zone, w, d, h } = room,
    dim = zone === vessels
  const wall = material(
    `
    vec2 q=vec2(wp.x+wp.z,wp.y);
    float stone=texture2D(grit,q*vec2(.41,.392)).r;
    float variation=.81+.285*stone+.068*hash(floor(q*228.));
    vec2 lamps=abs(fract((q+vec2(.26,0.))/vec2(2.41,7.))-.5);
    float light=.58+.3*smoothstep(.16,1.8,q.y)+.5*spot(lamps*vec2(3.9,7.));
    float bar=abs(fract(q.x/1.235)-.5);
    float metal=smoothstep(.496,.5,bar);
    vec3 color=${dim ? 'vec3(.041,.034,.028)' : 'vec3(.128,.112,.105)'}*light*variation;
    color*=.58+.42*smoothstep(.04,.68,q.y);
    color+=.033*pow(edge,4.);
    gl_FragColor=vec4(color*(1.-.36*metal),1.);
 `,
    { uniforms: { grit: { value: plaster } } },
    'uniform sampler2D grit;',
  )
  function panel(x, z, length, rot) {
    const p = group(g, x, 0, z, rot)
    add(p, plane(length, h), wall, 0, h / 2, 0)
    box(p, 0, 0.072, 0.016, length, 0.114, 0.03, 0x252322)
    box(p, 0, 0.129, 0.019, length, 0.007, 0.032, 0x938678)
    box(p, 0, h - 0.058, 0.026, length, 0.106, 0.049, 0x211e1c)
  }
  const parts = dim
    ? [
        [0, 7.36],
        [9.78, 25.12],
        [27.65, w],
      ]
    : [[0, w]]
  for (const [i, j] of parts) {
    panel((i + j) / 2, 0.119, j - i, 0)
    if (dim) panel((i + j) / 2, d - 0.112, j - i, pi)
  }
  if (dim) {
    for (const [x, length] of [
      [8.57, 2.42],
      [26.385, 2.53],
    ])
      for (const z of [0.11, d - 0.11]) {
        // Cover only the measured wall thickness. Leave the aperture clear.
        const side = z < 1 ? -1 : 1
        const passage = z + side * 0.443
        box(g, x, 2.617, passage, length, 0.118, 0.915, 0x332f2b)
        box(g, x, 0.006, passage, length, 0.017, 0.915, 0x4b443e)
        for (const end of [-1, 1])
          box(g, x + end * (length / 2 - 0.058), 1.285, passage, 0.089, 2.557, 0.914, 0x3c352f)
        box(g, x, 2.914, z, length, 0.819, 0.151, 0x363431)
        for (const i of [-1, 1]) box(g, x + i * (length / 2 - 0.03), 1.298, z, 0.06, 2.55, 0.142, 0x504939)
        box(g, x, 2.55, z, 0.49, 0.173, 0.184, 0x44685a)
        box(g, x, 2.569, z, 0.353, 0.031, 0.199, 0xd0ead1)
      }
  } else {
    panel(3.02, d - 0.09, 6.05, pi)
    // The spur between the two walls continues towards the passage.
    panel(6.05, 4.024, 1.092, -pi / 2)
    panel(6.816, 4.412, 1.896, pi / 2)
    panel(6.447, 3.359, 0.785, pi)
    panel(8.578, 3.312, 1.79, pi)
    panel(7.68, 3.548, 0.496, -pi / 2)
    panel(8.59, 3.879, 1.821, 0)
    panel(9.46, 3.521, 0.41, pi / 2)
  }
  panel(0.081, d / 2, d, pi / 2)
  if (dim) panel(w - 0.087, d / 2, d, -pi / 2)
  const ceiling = material(`
  vec2 uv=wp.xz/vec2(1.24,1.58),f=abs(fract(uv)-.5);
  float gl=spot((f-.5)*4.3);
  float line=smoothstep(.496,.5,max(f.x,f.y));
  float noise=hash(floor(wp.xz*312.));
  vec3 m=${dim ? 'vec3(.093,.077,.054)' : 'vec3(.283,.261,.246)'}*(.78+.23*hash(floor(uv))+.068*noise+.54*gl);
  gl_FragColor=vec4(m*(1.-.28*line),1.);
 `)
  add(g, plane(w, d), ceiling, w / 2, h, d / 2).rotation.x = pi / 2
  for (let i = 0.8; i < d - 0.19; i += 1.58) {
    box(g, w / 2, h - 0.032, i, w - 0.23, 0.046, 0.092, 0x191817)
    for (let x = 0.71; x < w - 0.2; x += 1.24) {
      const t = group(g, x, h - 0.047, i)
      t.rotation.z = 0.49 * Math.sin(3 * x + i)
      box(t, 0, -0.045, 0, 0.036, 0.094, 0.031, 0x191819)
      const head = post(t, 0, -0.12, 0, 0.072, 0.131, 0x353233)
      head.material = finish
      const disk = add(t, new T.CircleGeometry(0.056, 20), lamp, 0, -0.187, 0)
      disk.rotation.x = pi / 2
    }
  }
  if (!dim) {
    box(g, w * 0.45, h - 0.145, 0.84, w * 0.89, 0.239, 0.268, 0x807b76)
    box(g, w * 0.45, h - 0.123, 1.012, w * 0.89, 0.165, 0.11, 0xbccddd)
  }
}
function cabinet(root, k, spec) {
  const [x, z, w, d, a, h] = spec
  const g = group(root, x, 0, z, a)
  const dark = k >= 4
  const light = dark ? 0x6a6055 : 0xb2a59f
  const frame = dark ? 0x322e29 : 0x77726d
  if (k === 3) {
    box(g, 0, 1.52, -0.002, w, 2.724, 0.15, 0x55504b)
    box(g, 0, 0.119, 0, w, 0.132, d + 0.098, 0x77716e)
    return g
  }
  box(g, 0, 0.069, 0, w - 0.11, 0.079, d - 0.115, 0x231e1a)
  box(g, 0, 0.135, 0, w, 0.084, d, frame)
  box(g, 0, 0.185, 0, w, 0.023, d, dark ? 0x978982 : 0xd3c7b8)
  if (k < 2) {
    for (const i of [-1, 1]) {
      box(g, i * w * 0.232, 1.127, -0.134, w * 0.454, 1.855, 0.119, 0xcebdb6)
      box(g, i * w * 0.232, 0.229, -0.118, w * 0.453, 0.04, 0.137, 0xb3a7a0)
    }
    for (const yy of [1.756, 1.039]) {
      box(g, w * 0.444, yy, -0.063, 0.116, 0.52, 0.012, 0x573e48)
      for (let j = 0; j < 14; j++)
        box(
          g,
          w * 0.444,
          yy + 0.18 - j * 0.025,
          -0.055,
          0.072 + 0.014 * Math.cos(j * 0.8),
          0.005,
          0.003,
          j % 5 === 0 ? 0xe9cfb8 : 0xc5afa9,
        )
    }
  } else {
    const top = [1.008, 0, 1.265, 1.079, 1.22][k - 2]
    box(g, 0, (top + 0.185) / 2, 0, w - 0.18, top - 0.193, d - 0.179, light)
    box(g, 0, top - 0.033, 0, w - 0.16, 0.049, d - 0.163, dark ? 0x867d69 : 0xd4c5b6)
    if (dark) {
      const lit = material(`
       vec2 edgeDist=min(st,1.-st);
       float shade=smoothstep(.003,.074,edgeDist.y)*smoothstep(.003,.016,edgeDist.x);
       float micro=.973+.052*hash(floor(wp.xz*377.));
       float wash=.944+.093*cos(3.1415926*st.x);
       gl_FragColor=vec4(vec3(1.,.921,.708)*(.746+.297*shade)*micro*wash,1.);
     `)
      add(g, plane(w - 0.162, d - 0.177), lit, 0, top, 0).rotation.x = -pi / 2
    }
    const strip = group(g, 0, top - 0.061, d / 2 - 0.062)
    strip.rotation.x = -1.17
    box(strip, 0, 0, 0, w - 0.21, 0.124, 0.008, 0x665653)
    for (let u = -w / 2 + 0.182; u < w / 2 - 0.212; u += 0.202) {
      box(strip, u, 0, 0.007, 0.173, 0.099, 0.005, 0x94897c)
      for (let j = 0; j < 4; j++)
        box(strip, u, 0.031 - 0.019 * j, 0.011, 0.116 + Math.sin(j) * 0.018, 0.004, 0.002, 0xe4d9c6)
    }
  }
  const t = 0.195
  add(g, new T.BoxGeometry(w, h - t, d), glass, 0, (h + t) / 2, 0)
  const edge = dark ? 0x456363 : 0x558785
  for (const i of [-1, 1]) {
    box(g, 0, h, (i * d) / 2, w, 0.008, 0.008, edge)
    box(g, (i * w) / 2, h, 0, 0.008, 0.008, d, edge)
    for (const j of [-1, 1]) box(g, (i * w) / 2, (h + t) / 2, (j * d) / 2, 0.008, h - t, 0.008, edge)
    box(g, 0, h - 0.027, i * (d / 2 - 0.087), w - 0.078, 0.027, 0.045, 0x6f6a57)
    box(g, 0, h - 0.045, i * (d / 2 - 0.087), w - 0.096, 0.008, 0.025, 0xeae8d9)
  }
  return g
}
const profiles = {
  bowl: [
    [0, 0],
    [0.32, 0],
    [0.33, 0.086],
    [0.29, 0.12],
    [0.508, 0.18],
    [0.72, 0.33],
    [0.89, 0.635],
    [1, 1],
    [0.95, 0.994],
    [0.799, 0.636],
    [0.695, 0.45],
    [0.535, 0.323],
    [0.33, 0.235],
    [0, 0.21],
  ],
  cup: [
    [0, 0],
    [0.792, 0],
    [0.82, 0.064],
    [0.81, 0.123],
    [0.965, 0.94],
    [1, 0.97],
    [1, 1],
    [0.866, 0.983],
    [0.71, 0.092],
    [0, 0.089],
  ],
  vase: [
    [0, 0],
    [0.53, 0],
    [0.614, 0.056],
    [0.8, 0.166],
    [0.967, 0.312],
    [1, 0.424],
    [0.961, 0.535],
    [0.76, 0.635],
    [0.55, 0.668],
    [0.55, 0.763],
    [0.704, 0.942],
    [0.763, 1],
    [0.656, 0.998],
    [0.482, 0.757],
    [0.371, 0.567],
    [0, 0.472],
  ],
  orb: [
    [0, 0],
    [0.48, 0],
    [0.79, 0.085],
    [0.94, 0.235],
    [1, 0.43],
    [0.968, 0.58],
    [0.854, 0.73],
    [0.44, 0.86],
    [0.416, 0.955],
    [0.485, 1],
    [0.322, 0.984],
    [0.331, 0.83],
    [0, 0.74],
  ],
  bottle: [
    [0, 0],
    [0.58, 0],
    [0.812, 0.081],
    [0.941, 0.179],
    [1, 0.31],
    [0.9, 0.451],
    [0.702, 0.54],
    [0.378, 0.627],
    [0.245, 0.705],
    [0.239, 0.952],
    [0.272, 0.969],
    [0.271, 1],
    [0.149, 1],
    [0.115, 0.646],
    [0, 0.552],
  ],
  flask: [
    [0, 0],
    [0.771, 0.013],
    [0.824, 0.62],
    [0.796, 0.773],
    [0.499, 0.801],
    [0.235, 0.87],
    [0.235, 1],
    [0.14, 0.989],
    [0.12, 0.86],
    [0, 0.745],
  ],
  long: [
    [0, 0],
    [0.525, 0.03],
    [0.866, 0.092],
    [0.988, 0.171],
    [1, 0.256],
    [0.93, 0.34],
    [0.822, 0.407],
    [0.646, 0.463],
    [0.29, 0.531],
    [0.131, 0.612],
    [0.146, 0.746],
    [0.208, 0.768],
    [0.131, 0.801],
    [0.154, 0.923],
    [0.295, 0.983],
    [0.287, 1],
    [0.147, 0.995],
    [0.085, 0.942],
    [0.07, 0.564],
    [0, 0.553],
  ],
  lid: [
    [0, 0],
    [0.631, 0],
    [0.553, 0.071],
    [0.937, 0.288],
    [1, 0.476],
    [0.862, 0.566],
    [0.97, 0.59],
    [0.981, 0.621],
    [0.642, 0.735],
    [0.185, 0.805],
    [0.091, 0.883],
    [0.185, 0.931],
    [0.161, 0.978],
    [0, 1],
  ],
}
function dish(w) {
  // Rotate the profile into the vertical display plane. The first two
  // rings are behind the rim, the last three form the shallow well.
  const r = w.width / 2
  const p = [
    [0, -0.047],
    [0.37, -0.047],
    [0.38, -0.04],
    [0.628, -0.032],
    [0.943, -0.006],
    [1, 0.008],
    [0.968, 0.014],
    [0.817, 0.007],
    [0.63, -0.015],
    [0.49, -0.022],
    [0, -0.022],
  ]
  const geo = new T.LatheGeometry(
    p.map(([q, y]) => new T.Vector2(q * r, y)),
    52,
  )
  geo.rotateX(pi / 2)
  const { position: t, uv } = geo.attributes
  for (let i = 0; i < t.count; i++) uv.setXY(i, 0.5 + t.getX(i) / w.width, 0.5 + t.getY(i) / w.width)
  return geo
}
function finishObject(w, texture) {
  const {
    point: [x, y, rx, ry],
    room: {
      pixels: [width, height],
    },
  } = w
  const dark = w.k >= 4
  const glaze = material(
    `
   vec2 puv=region.xy+(st-.5)*region.zw;
   vec3 surface=texture2D(photo,puv).rgb;
   vec2 px=1./vec2(textureSize(photo,0));
   vec3 around=texture2D(photo,puv+vec2(px.x,0.)).rgb+texture2D(photo,puv-vec2(px.x,0.)).rgb
      +texture2D(photo,puv+vec2(0.,px.y)).rgb+texture2D(photo,puv-vec2(0.,px.y)).rgb;
   vec3 detail=surface-.25*around;
   surface=clamp(surface+.57*detail,.035*surface,vec3(1.));
   float key=max(0.,dot(n,normalize(vec3(.43,.981,.168))));
   float spec=pow(max(dot(ray,normalize(vec3(-.41,.74,.51))),0.),24.);
   float bar=spot(vec2((ray.y-.74)*14.,ray.z*.86));
   float shine=pow(edge,3.);
   float gleam=spot(vec2((ray.x+.5)*16.,(ray.y-.34)*4.));
   float grain=hash(floor(wp.xz*640.+wp.y*560.));
   vec3 base=surface*(.975+.081*grain);
   if(underlit){
      float fres=.21+.67*shine+.9*pow(max(0.,-n.y),3.);
      base=body*(.426+.79*key+fres)+surface*.19;
      base+=body*vec3(1.,.83,.61)*1.51*exp(-8.*st.y);
      base+=vec3(.65,.75,.95)*gleam*.51;
      float band=smoothstep(.927,.989,st.y);
      float lightEdge=smoothstep(.70,.999,abs(dot(n,vec3(0.,1.,0.))));
      base+=.245*bar+.073*shine+vec3(.061,.049,.027)*band;
      base+=.028*lightEdge+.069*shine*pow(abs(sin(n.x*8.)),6.);
      base*=.967+.06*grain;
   }else{
      base*=.879+.32*key;
   }
   gl_FragColor=vec4(base+.203*spec+.068*bar+.047*shine,1.);
 `,
    {
      side: T.DoubleSide,
      uniforms: {
        photo: { value: texture },
        body: { value: new T.Color(w.tint ?? 0xffffff) },
        underlit: { value: dark && w.kind !== 'dish' },
        region: {
          value: new T.Vector4(x / width, 1 - y / height, (rx * 1.95) / width, (ry * 1.95) / height),
        },
      },
    },
    'uniform sampler2D photo;uniform vec3 body;uniform vec4 region;uniform bool underlit;',
  )
  return glaze
}
function mount(g, w, texture) {
  let geo
  const { height: h, width: d, kind } = w
  if (kind === 'dish') geo = dish(w)
  else if (['panel', 'tile'].includes(kind)) {
    geo = new T.BoxGeometry(d, h, 0.038)
    if (kind === 'panel') geo.translate(0, 0, 0.112)
  } else {
    const shape = profiles[kind].map(([r, t]) => new T.Vector2((r * d) / 2, (t - 0.5) * h))
    geo = new T.LatheGeometry(shape, 44)
    const { uv, position } = geo.attributes
    for (let i = 0; i < uv.count; i++) {
      const x = position.getX(i) / d,
        y = position.getY(i) / h
      uv.setXY(i, 0.5 + x, 0.5 + y)
    }
  }
  const obj = add(g, geo, finishObject(w, texture), w.u, w.y, w.v)
  obj.userData.study = w
  if (w.k < 2) {
    const spread = w.kind === 'dish' ? 1.3 : 1.64
    add(g, plane(d * spread, h * spread), diffuse, w.u + 0.057, w.y - 0.119, -0.071)
    add(g, plane(d * 1.07, h * 1.07), diffuse, w.u + 0.028, w.y - 0.047, -0.069)
    const back = w.kind === 'dish' ? -0.032 : w.kind === 'tile' ? -0.025 : 0.048
    box(g, w.u, w.y - 0.01, (back - 0.075) / 2, Math.min(0.022, d * 0.154), h * 0.11, back + 0.075, 0x5b534c)
  } else if (w.k !== 3) {
    add(g, plane(d * 1.63, d * 1.2), diffuse, w.u, w.y - h / 2 + 0.005, w.v).rotation.x = -pi / 2
    if (kind === 'dish') box(g, w.u, w.y - 0.081, w.v - 0.077, 0.024, h * 0.62, 0.033, 0x665034)
    if (kind === 'flask')
      for (let j = 0; j < 5; j++) {
        const ring = add(
          g,
          new T.TorusGeometry(0.419 * d, 0.0024, 5, 28),
          mat({ color: 0x714525 }),
          w.u,
          w.y - h * 0.364 + j * h * 0.19,
          w.v,
        )
        ring.rotation.x = pi / 2
      }
  }
  return obj
}
export function buildStudyGalleries(scene, texture) {
  const pictures = []

  const plaster = texture('/textures/plaster.jpg')
  for (const room of floors) {
    const g = group(scene, room.origin[0], 0, room.origin[1])
    paving(g, room, plaster)
    shell(g, room, plaster)
    const image = texture('/rooms/' + room.file + '.jpg')
    for (const spec of studyFixtures(room.zone)) {
      const k = cases.indexOf(spec)
      if (k < 0) {
        const [x, z, w, d] = spec
        box(g, x, 0.045, z, w - 0.048, 0.061, d - 0.048, 0x272021)
        box(g, x, 0.416, z, w, 0.713, d, 0x524c43)
        box(g, x, 0.777, z, w, 0.029, d, 0x736556)
        const stand = group(g, x - 0.07, 0.912, z, -pi / 2)
        stand.rotation.x = -0.935
        box(stand, 0, 0, 0, 0.483, 0.28, 0.053, 0x161512)
        const uv = plane(0.422, 0.218)
        const coord = uv.attributes.uv
        for (let i = 0; i < 4; i++)
          coord.setXY(i, (114 + coord.getX(i) * 114) / 2200, 1 - (795 - coord.getY(i) * 37) / 1466)
        add(stand, uv, mat({ map: image }), 0, 0, 0.028)
        continue
      }
      const stand = cabinet(g, k, spec)
      for (const w of studies) if (w.k === k) pictures.push(mount(stand, w, image))
    }
  }
  batch(scene, [finish, glass, diffuse, lamp], 8)
  return pictures
}
