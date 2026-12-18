import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add, group, box, plane, mat } from '../../core/scene.js'
import { apulia, southItaly, cabinet4, shelf4, displayRun } from './apulia.js'
import { caption } from '../monuments/monumentScene.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'

const pi = Math.PI

// Traced sections of Cp 3660 and MNC 2200. The profile doubles back
// inside each cup so the lip, bowl and base also read from above.
const cup = [
  [0, 0],
  [0.204, 0],
  [0.21, 0.012],
  [0.205, 0.03],
  [0.146, 0.045],
  [0.087, 0.068],
  [0.078, 0.174],
  [0.093, 0.19],
  [0.067, 0.212],
  [0.073, 0.307],
  [0.1, 0.332],
  [0.18, 0.349],
  [0.222, 0.389],
  [0.226, 0.428],
  [0.23, 0.659],
  [0.26, 0.738],
  [0.295, 0.766],
  [0.323, 0.775],
  [0.327, 0.79],
  [0.312, 0.805],
  [0.294, 0.799],
  [0.28, 0.777],
  [0.245, 0.752],
  [0.207, 0.648],
  [0.201, 0.447],
  [0.19, 0.419],
  [0.16, 0.38],
  [0, 0.36],
]
const glass = [
  [0, 0],
  [0.268, 0],
  [0.298, 0.022],
  [0.293, 0.052],
  [0.256, 0.103],
  [0.314, 0.162],
  [0.382, 0.26],
  [0.45, 0.49],
  [0.498, 0.87],
  [0.5, 0.974],
  [0.49, 1],
  [0.462, 0.996],
  [0.462, 0.924],
  [0.447, 0.817],
  [0.42, 0.55],
  [0.36, 0.333],
  [0.286, 0.23],
  [0.207, 0.159],
  [0, 0.13],
]
function tube(points, radius) {
  return new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
    36,
    radius,
    10,
    false,
  )
}
function drinkingCup(scene, w, tex) {
  const clear = w.id === 1691
  // The rim of Cp 3660 measures 11.7 cm. Its handles extend to 17.6 cm.
  // Normalise the trace of the lip independently of the handle curves.
  const span = clear ? w.depth : w.depth / (2 * 0.327),
    h = w.height
  const profiles = (clear ? glass : cup).map(([r, y]) => new T.Vector2(r * span, (y - 0.5) * h))
  const pieces = [new T.LatheGeometry(profiles, 88)]
  for (const sign of [-1, 1]) {
    const line = (ps, d) =>
      pieces.push(
        tube(
          ps.map(([x, y]) => [x * sign * w.width, (y - 0.5) * h, 0]),
          d,
        ),
      )
    if (clear) {
      const grip = .0048
      const end = w.width / 2 - grip
      pieces.push(new T.SphereGeometry(grip, 16, 10).translate(sign * end, .426 * h, 0))
      line(
        [
          [0.273, 0.908],
          [0.31, 0.926],
          [0.402, 0.927],
          [end / w.width, 0.926],
        ],
        grip,
      )
      line(
        [
          [0.297, 0.924],
          [0.392, 0.899],
          [0.41, 0.793],
          [0.396, 0.698],
          [0.436, 0.641],
        ],
        0.0034,
      )
      line(
        [
          [0.281, 0.679],
          [0.335, 0.705],
          [0.398, 0.696],
        ],
        0.004,
      )
    } else {
      line(
        [
          [0.198, 0.418],
          [0.268, 0.529],
          [0.399, 0.759],
          [0.467, 0.861],
          [0.476, 0.92],
          [0.442, 0.968],
          [0.369, 0.986],
          [0.264, 0.965],
          [0.204, 0.89],
          [0.22, 0.82],
          [0.314, 0.791],
        ],
        0.00332,
      )
      line(
        [
          [0.168, 0.442],
          [0.229, 0.47],
          [0.295, 0.519],
          [0.34, 0.521],
        ],
        0.0023,
      )
      line(
        [
          [0.197, 0.784],
          [0.274, 0.79],
          [0.362, 0.77],
          [0.42, 0.763],
        ],
        0.0032,
      )
    }
  }
  const geo = mergeGeometries(pieces)
  pieces.forEach((p) => p.dispose())
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      glaze: { value: tex('/art/' + w.id + 's.jpg', 1200) },
      reverse: { value: tex(clear ? '/art/1691s.jpg' : '/views/' + w.ark + '-3.jpg', 1100) },
      size: { value: new T.Vector2(w.width, w.height) },
      clearCup: { value: clear ? 1 : 0 },
    },
    vertexShader: `
   varying vec3 n,v,pos;
   void main(){
    pos=position;n=normal;
    v=(vec4(cameraPosition-(modelMatrix*vec4(position,1.)).xyz,0.)*modelMatrix).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   uniform sampler2D glaze,reverse;
   uniform vec2 size;
   uniform float clearCup;
   varying vec3 n,v,pos;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    if(dot(N,V)<0.)N=-N;
    vec3 R=reflect(-V,N);
    float y=.5+pos.y/size.y;
    float u=pos.x/size.x;
    float grazing=pow(1.-abs(dot(N,V)),3.);
    vec3 warm=vec3(1.,.827,.618);
    float top=smoothstep(.43,.67,R.y);
    float sheen=pow(max(0.,dot(R,normalize(vec3(-.3,.89,.2)))),28.);
    vec3 pigment;
    if(clearCup>.5){
      vec3 map=texture2D(glaze,vec2(.497+.786*u,.192+.554*y)).rgb;
      vec3 tone=mix(vec3(.185,.104,.037),vec3(.686,.599,.38),smoothstep(.04,.78,map.g));
      pigment=tone*(.78+.19*N.y+.096*N.x);
      if(abs(u)>.29)pigment=mix(pigment,vec3(.374,.295,.15),.48);
      pigment+=warm*(.068*top+.39*grazing+.49*sheen);
      pigment+=vec3(.41,.5,.61)*pow(max(0.,dot(R,normalize(vec3(.18,.32,.91)))),43.);
    }else{
      vec2 coord=vec2(.489+u*.754,.073+y*.798);
      vec3 slip=texture2D(glaze,coord).rgb;
      float body=smoothstep(.373,.404,y)*(1.-smoothstep(.732,.786,y))*(1.-smoothstep(.173,.226,abs(u)));
      vec2 alt=vec2(.487-1.88*u,.117+1.87*(y-.387));
      vec3 verso=texture2D(reverse,alt).rgb;
      pigment=mix(slip,verso,body*smoothstep(.0,.06,-pos.z));
      float patina=smoothstep(.02,.143,pigment.g);
      pigment=mix(vec3(.42,.299,.177),pigment,patina);
      if(y>.42&&dot(N.xz,pos.xz)<0.)pigment=mix(pigment,vec3(.4,.188,.078),.75);
      pigment*=.8+.246*N.y+.15*abs(N.z)+.088*N.x;
      pigment+=warm*(.12*sheen+.087*grazing);
    }
    pigment*=.65+.35*smoothstep(0.,.13,y);
    gl_FragColor=vec4(pigment,1.);
    #include <colorspace_fragment>
   }`,
  })
  const mesh = add(scene, geo, m, w.x, w.y, w.z, w.angle)
  mesh.userData.art = w.id
  return mesh
}
export function apuliaObject(scene, w, tex) {
  if (w.shelf) return drinkingCup(scene, w, tex)
  if (w.id !== 1692) return sculptureMesh(scene, w, tex)
  // Cp 5209. The height in the register includes the high arched handle.
  const h = w.height * 0.902
  const figure = sculptureMesh(scene, { ...w, fh: h, y: w.base + h / 2 }, tex)
  const loop = tube(
    [
      [0, 0.284, -0.037],
      [0, 0.331, -0.083],
      [0, 0.502, -0.111],
      [0, 0.573, -0.107],
      [0, 0.605, -0.078],
      [0, 0.604, -0.039],
      [0, 0.581, -0.019],
      [0, 0.523, -0.024],
    ],
    0.012,
  )
  loop.translate(0, -h / 2, 0)
  const tones = []
  const n = loop.attributes.normal
  for (let i = 0; i < n.count; i++) {
    const light = 0.74 + 0.13 * n.getX(i) + 0.18 * n.getY(i) + 0.21 * n.getZ(i)
    tones.push(0.5 * light, 0.282 * light, 0.143 * light)
  }
  loop.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  const handle = add(figure, loop, mat({ vertexColors: true }))
  handle.userData.art = w.id
  return figure
}
// Exposed stone visible through the cases in the installation photograph.
// Reconstruct the sheen of the window in the glass independently of the wall.
function surface(tex, layer) {
  const pane = layer === 'PANE'
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: pane,
    depthWrite: !pane,
    defines: { [layer]: 1 },
    uniforms: {
      shot: { value: tex('/rooms/monuments342.jpg', 2200) },
      stone: { value: tex('/textures/plaster.jpg') },
      offset: { value: new T.Vector3(southItaly[0], 0, southItaly[1]) },
    },
    vertexShader: `
    uniform vec3 offset;
    varying vec3 n,p,V;varying vec2 a;
    void main(){
      vec3 world=(modelMatrix*vec4(position,1.)).xyz;
      n=mat3(modelMatrix)*normal;p=world-offset;V=cameraPosition-world;a=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 n,p,V;varying vec2 a;
    uniform sampler2D shot,stone;
    float sq(float v){return v*v;}
    float band(float v,float w,float f){return 1.-smoothstep(w-f,w+f,abs(v));}
    float shadow(vec2 d, vec2 r){return exp(-dot(d/r,d/r));}
    vec3 at(vec2 q){return texture2D(shot,vec2(q.x/1230.,1.-q.y/923.62)).rgb;}
    void main(){
     vec3 N=normalize(n),v=normalize(V),ray=reflect(-v,N);
     vec3 pigment;
     float alpha=1.;
     #ifdef PANE
       vec2 hit=p.xy+ray.xy*(p.z+5.8)/max(.06,abs(ray.z));
       float arch=band(hit.x,1.39,.127)*band(hit.y-3.26,2.68,.131);
       float mullion=max(band(mod(hit.x+.34,.68)-.34,.025,.057),band(mod(hit.y,.97)-.485,.026,.056));
       vec3 sky=vec3(.732,.824,1.)*(1.-.59*mullion);
       float light=pow(max(0.,dot(v,normalize(vec3(.18,-.21,-1.)))),48.);
       pigment=mix(vec3(.105,.064,.049)+.09*light,sky,arch);
       alpha=.026+.052*arch+.2*pow(1.-abs(dot(v,N)),3.);
       float strip=exp(-sq((ray.y-.39)*39.))*band(ray.x,.21,.053);
       pigment+=vec3(.704,.61,.482)*strip;
       alpha+=.077*strip;
     #endif
     #ifdef BACK
       vec2 q=vec2(p.x*.513+.063*p.y,p.y*.489);
       vec2 uv=abs(fract(.5*q+vec2(.17,.01))*2.-1.);
       vec3 marble=at(vec2(29.,7.)+uv*vec2(184.,323.));
       float drift=texture2D(stone,q*.58).r;
       vec3 fleck=at(vec2(343.,198.)+vec2(193.,161.)*fract(vec2(drift*.37+.22*p.x,.37*p.y)));
       vec2 micro=abs(fract(.87*q+.027*drift)*2.-1.);
       vec3 sparkle=at(vec2(42.,13.)+vec2(141.,305.)*micro);
       pigment=mix(marble,fleck,.32)*vec3(.826,.708,.586);
       pigment+=.14*sparkle*vec3(1.,.854,.697);
       float seam=max(band(abs(p.x)-.785,.008,.006),band(p.y-2.315,.007,.003));
       float c=band(p.x,.736,.069);
       float bright=c+.83*band(abs(p.x)-1.405,.409,.069);
       float beam=bright*exp(-sq((p.y-2.003)*1.43));
       float light=.55+.24*p.y+.37*beam;
       light+=1.124*bright*exp(-sq((p.y-2.168)*9.65));
       vec2 k=vec2(-p.x,p.y);
       float s=shadow(k-vec2(-.477,.925),vec2(.163,.414))+
         shadow(k-vec2(.12,.944),vec2(.143,.355))+
         shadow(k-vec2(.41,.94),vec2(.162,.389))+
         shadow(k-vec2(-.479,1.703),vec2(.136,.177))+
         shadow(k-vec2(.3,1.651),vec2(.215,.128));
       pigment*=light*(1.-.23*seam)*(1.-.46*s);
       pigment+=vec3(.062,.028,.012)*beam;
     #endif
     #ifdef BASE
       vec2 b=vec2(a.x*3.2,a.y*.73);
       float grain=texture2D(stone,b).g;
       pigment=vec3(.087,.102,.123)*(.748+.44*grain)*(.48+.52*smoothstep(.0,.23,a.y));
       pigment*=1.-.28*band(a.y-.92,.08,.09);
     #endif
     gl_FragColor=vec4(pigment,alpha);
     #include <colorspace_fragment>
    }`,
  })
}
function shadowPatch() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 a;void main(){a=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 a;void main(){float r=dot(a,a);gl_FragColor=vec4(.054,.03,.016,.47*exp(-22.*r)+.33*exp(-81.*r));}`,
  })
}
export function apuliaRoom(scene, cuts, m, tex) {
  const group342 = group(scene, southItaly[0], 0, southItaly[1])
  const [cx, cz] = cabinet4
  const g = group(group342, cx, 0, cz, pi)
  for (const [x, z, w, d] of displayRun) cuts.push([southItaly[0] + x, southItaly[1] + z, w, d])
  const pane = surface(tex, 'PANE'),
    back = surface(tex, 'BACK'),
    base = surface(tex, 'BASE'),
    shade = shadowPatch()
  const steel = 0x222226,
    graphite = 0x38383a,
    trim = 0x625649
  add(g, plane(5.688, 3.85), back, 0, 1.991, -0.472)
  box(g, 0, 0.191, 0, 4.26, 0.34, 0.884, 0x454b53)
  add(g, plane(4.258, 0.34), base, 0, 0.192, 0.444)
  box(g, 0, 0.329, 0, 4.27, 0.025, 0.89, 0x222327)
  for (const [offset, width] of [
    [0, 1.57],
    [1.43, 0.96],
    [-1.43, 0.96],
  ]) {
    const c = group(g, offset, 0, 0)
    const half = width * 0.5
    box(c, 0, 0.495, 0.014, width, 0.298, 0.8, graphite)
    box(c, 0, 0.632, 0.027, width - 0.053, 0.024, 0.725, 0x837766)
    for (const side of [-1, 1]) {
      for (const depth of [-0.369, 0.392]) {
        box(c, side * (half - 0.021), 1.435, depth, 0.042, 1.716, 0.046, steel)
        box(c, side * (half - 0.043), 1.445, depth - 0.019, 0.006, 1.663, 0.012, trim)
      }
      add(c, plane(0.73, 1.55), pane, side * (half - 0.02), 1.413, 0.014, pi / 2)
      for (let j = 0; j < 5; j++)
        box(c, side * (half - 0.044), 0.771 + j * 0.323, 0.349, 0.013, 0.017, 0.017, 0xb09269)
      box(c, side * (half - 0.056), 1.558, 0.007, 0.037, 0.019, 0.708, trim)
    }
    for (const [y, h] of [
      [0.638, 0.037],
      [2.242, 0.08],
    ]) {
      box(c, 0, y, 0.392, width, h, 0.048, steel)
      box(c, 0, y - h * 0.51, 0.379, width - 0.055, 0.006, 0.014, trim)
    }
    box(c, 0, 2.275, 0, width, 0.092, 0.792, steel)
    box(c, 0, 2.322, 0, width - 0.072, 0.03, 0.725, graphite)
    for (let i = 0; i < 2; i++) {
      box(c, 0, 2.22, -0.15 + i * 0.362, width - 0.096, 0.057, 0.09, trim)
      add(c, plane(width - 0.135, 0.077), m.lamp, 0, 2.188, -0.15 + i * 0.362).rotation.x = pi / 2
    }
    add(c, plane(width - 0.076, 1.557), pane, 0, 1.424, 0.392)
    const y = offset === 0 ? shelf4[1] : 1.05
    add(c, plane(width - 0.084, 0.688), pane, 0, y, 0.004).rotation.x = pi / 2
    box(c, 0, y - 0.006, 0.349, width - 0.084, 0.013, 0.005, 0x6f958a)
    box(c, 0, y, 0.35, width - 0.083, 0.0031, 0.004, 0xb7ccc0)
  }
  for (const w of apulia) {
    const width = w.shelf ? w.depth * 0.65 : w.width
    const d = w.shelf ? w.depth * 0.65 : w.depth
    const objectShade = add(g, plane(width * 2.82, d * 2.76), shade, cx - w.s, w.base + 0.0012, cz - w.t)
    objectShade.rotation.x = -pi / 2
    objectShade.renderOrder = 1
  }
  caption(g, 0, 0.298, 0.675, 0, [1690, 1691, 1692, 1693, 1694], 1.401, apulia)
  // The room's tall interpretive sign stands just off the western arch.
  // The printed face is sampled from the original photograph, with the
  // two receding edges straightened using its four corners.
  const board = group(group342, -2.48, 0, 3.1, pi / 2)
  box(board, 0, 1.126, 0, 0.83, 2.212, 0.073, 0x262323)
  const panel = plane(0.826, 2.193)
  for (let i = 0; i < 4; i++) {
    const px = [463, 551, 461, 551][i],
      py = [404, 399, 716, 726][i]
    panel.attributes.uv.setXY(i, px / 1230, 1 - py / 923.62)
  }
  add(board, panel, mat({ map: tex('/rooms/monuments342.jpg', 2200) }), 0, 1.128, 0.037)
}
