import * as T from 'three'
import { add } from '../../core/scene.js'
import { reliefBlock, stonePigment } from '../../shared/reliefBlock.js'
import angles from './pergamonViews.json' with { type: 'json' }

// [row,left,right] in 300 x 320 contain-fit. The second plates for
// MNC 2204, MND 47 and MND 1458 show a frontal view in colour.
const rows = {
  1714: [
    [33, 149, 163],
    [39, 133, 177],
    [53, 106, 198],
    [73, 91, 211],
    [93, 81, 219],
    [133, 74, 224],
    [179, 70, 226],
    [211, 70, 221],
    [226, 81, 212],
    [245, 88, 202],
    [262, 98, 192],
    [275, 116, 180],
    [279, 137, 168],
  ],
  1715: [
    [44, 141, 153],
    [52, 119, 184],
    [67, 98, 206],
    [87, 77, 225],
    [111, 64, 234],
    [132, 60, 239],
    [157, 74, 223],
    [178, 78, 211],
    [193, 85, 206],
    [215, 88, 194],
    [230, 89, 186],
    [240, 128, 183],
    [264, 157, 169],
  ],
  1716: [
    [27, 160, 169],
    [33, 137, 180],
    [41, 112, 196],
    [52, 102, 201],
    [83, 91, 213],
    [96, 95, 218],
    [112, 103, 213],
    [124, 105, 203],
    [153, 105, 209],
    [189, 101, 206],
    [227, 102, 208],
    [245, 103, 212],
    [271, 98, 212],
    [288, 101, 196],
    [299, 106, 184],
    [302, 140, 178],
  ],
  1717: [
    [12, 144, 154],
    [26, 134, 168],
    [32, 130, 221],
    [42, 116, 245],
    [55, 76, 252],
    [64, 52, 252],
    [80, 50, 251],
    [90, 53, 250],
    [138, 50, 252],
    [253, 44, 260],
    [317, 40, 265],
  ],
  1718: [
    [14, 153, 161],
    [30, 145, 174],
    [52, 83, 239],
    [61, 60, 251],
    [84, 59, 251],
    [202, 56, 254],
    [254, 54, 254],
    [294, 56, 254],
    [302, 78, 250],
    [306, 97, 219],
  ],
  1719: [
    [33, 65, 242],
    [40, 57, 241],
    [65, 61, 237],
    [176, 54, 244],
    [254, 52, 250],
    [292, 50, 251],
    [300, 103, 245],
  ],
  1720: [
    [13, 138, 145],
    [25, 133, 153],
    [39, 98, 189],
    [44, 88, 196],
    [52, 88, 196],
    [56, 96, 190],
    [61, 97, 189],
    [84, 96, 190],
    [91, 92, 195],
    [111, 94, 194],
    [146, 94, 197],
    [229, 89, 202],
    [261, 91, 204],
    [272, 87, 208],
    [304, 87, 209],
  ],
  1721: [
    [26, 142, 154],
    [35, 139, 164],
    [46, 112, 194],
    [48, 87, 207],
    [54, 90, 211],
    [61, 96, 204],
    [151, 98, 211],
    [218, 96, 214],
    [278, 94, 216],
    [301, 93, 211],
    [305, 108, 190],
  ],
  1722: [
    [12, 143, 150],
    [24, 123, 164],
    [33, 99, 198],
    [37, 89, 207],
    [45, 89, 206],
    [56, 95, 201],
    [157, 90, 207],
    [240, 84, 212],
    [298, 80, 213],
    [307, 87, 200],
  ],
}
const bump = (x, y) => Math.exp(-x * x - y * y)
function relief(id, u, v) {
  const t = u * 2 - 1,
    curve = Math.sqrt(Math.max(0, 1 - t * t))
  if (id < 1716) {
    const cheek = bump(t * 1.59, (v - 0.47) * 3.25)
    const nose = bump(t * 7.5, (v - 0.48) * 10)
    const lips = bump(t * 3.9, (v - 0.61) * 14)
    const brow = bump(t * 1.22, (v - 0.319) * 22)
    const eyes = bump((Math.abs(t) - 0.32) * 6, (v - 0.393) * 17)
    const hair = bump((Math.abs(t) - 0.666) * 6, (v - 0.235) * 9)
    return (
      0.504 +
      curve *
        (0.352 +
          0.053 * cheek +
          0.077 * nose +
          0.024 * lips +
          0.035 * brow -
          0.043 * eyes +
          0.065 * hair -
          0.125 * v ** 5)
    )
  }
  if (id === 1716) {
    const ripples = v > 0.53 ? Math.cos(33 * t + 3 * v) : Math.cos(117 * v + 4 * t * t + 4 * t)
    const cloth = 0.05 * ripples + 0.034 * Math.sin(5 * t + 8 * v)
    return (
      0.51 +
      curve * (0.382 + cloth + 0.082 * bump(t * 1.4, (v - 0.139) * 14) - 0.068 * bump(t, (v - 0.273) * 8))
    )
  }
  // Shallow niches with a reserved frame and a raised pediment.
  const [top, bottom] = {
    1717: [0.243, 0.948],
    1718: [0.252, 0.796],
    1719: [0.128, 0.583],
    1720: [0.331, 0.732],
    1721: [0.283, 0.662],
    1722: [0.273, 0.714],
  }[id]
  const field = Math.min((v - top) * 81, (bottom - v) * 81, (0.763 - Math.abs(t)) * 17)
  const niche = Math.min(1, Math.max(0, field))
  const figure =
    id === 1717 || id === 1720
      ? bump(t * 2.38, (v - (top + bottom) / 2) * 2.77)
      : bump((Math.abs(t) - 0.36) * 3.3, (v - (top + bottom) / 2) * 5)
  return 0.952 + 0.039 * bump(0, (v - top + 0.023) * 55) - niche * (0.25 - 0.207 * figure)
}
// Vessel diameter 167 cm and height 97.5 cm. The profile and the seams
// between photographs are estimates, see research/pergamon340.py.
const vessel = [
  [0, 0],
  [0, 0.259],
  [0.013, 0.355],
  [0.042, 0.457],
  [0.085, 0.541],
  [0.13, 0.595],
  [0.192, 0.653],
  [0.23, 0.683],
  [0.235, 0.694],
  [0.241, 0.693],
  [0.245, 0.688],
  [0.259, 0.699],
  [0.301, 0.724],
  [0.317, 0.732],
  [0.321, 0.741],
  [0.328, 0.741],
  [0.332, 0.738],
  [0.388, 0.775],
  [0.474, 0.815],
  [0.551, 0.835],
  [0.612, 0.832],
  [0.676, 0.818],
  [0.705, 0.806],
  [0.71, 0.81],
  [0.716, 0.809],
  [0.722, 0.803],
  [0.75, 0.794],
  [0.799, 0.772],
  [0.801, 0.775],
  [0.807, 0.773],
  [0.812, 0.765],
  [0.859, 0.728],
  [0.904, 0.665],
  [0.944, 0.566],
  [0.965, 0.473],
  [0.975, 0.328],
  [0.975, 0],
]
function lathe(w) {
  const g = new T.LatheGeometry(
    vessel.map(([y, r]) => new T.Vector2(r, y - w.height / 2)),
    256,
  )
  // Press the flutes into the two shoulders, leaving a smooth fillet
  // between tongues. Taper into the palmette bands at the ends.
  const a = g.attributes.position
  for (let i = 0; i < a.count; i++) {
    const y = a.getY(i) + w.height * 0.5
    if (y < 0.01 || y > 0.972 || (y > 0.23 && y < 0.812)) continue
    const x = a.getX(i),
      z = a.getZ(i),
      t = Math.atan2(x, z)
    const flutes = Math.pow(0.5 + 0.5 * Math.cos(104 * t), 3)
    const power = Math.min(1, (0.975 - y) * 25, y * 20, Math.abs(y - 0.23) * 36, Math.abs(y - 0.812) * 44)
    const k = 1 - 0.009 * power * flutes
    a.setXYZ(i, k * x, a.getY(i), k * z)
  }
  g.computeVertexNormals()
  return g
}
function marble(w, tex) {
  const plate = (i) => ({
    value: tex(i ? '/views/' + w.ark + '-' + i + '.jpg' : '/art/' + w.id + 's.jpg', 1500),
  })
  return new T.ShaderMaterial({
    uniforms: {
      east: plate(2),
      north: plate(1),
      west: plate(0),
      south: plate(3),
      grain: { value: tex('/textures/plaster.jpg') },
    },
    vertexShader: `varying vec3 p,V,N;
  void main(){
    p=position;V=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
    N=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
    fragmentShader: `varying vec3 p,V,N;
  uniform sampler2D east,north,west,south,grain;
  // Project onto the camera-facing extent of each plate. The two
  // mouldings set the vertical scale independently on each photograph.
  vec3 section(sampler2D pic,vec2 dir,float y,vec4 edges,float height,float cx,float halfWidth){
   float proj=dot(p.xz,dir)/.835;
   float s=dot(p.xz,vec2(dir.y,-dir.x))/.835;
   float x=cx+halfWidth*s*.984/(1.-.177*proj);
   float v=mix(edges.w,edges.z,clamp(y/.327,0.,1.));
   v=mix(v,edges.y,clamp((y-.327)/.385,0.,1.));
   v=mix(v,edges.x,clamp((y-.712)/.263,0.,1.));
   v=height*.5+(v-height*.5)*(.832/(1.-.17*proj));
   vec2 uv=vec2(x/1500.,1.-v/height);
   return texture2D(pic,uv).rgb*smoothstep(.656,.757,dot(normalize(p.xz),dir));
  }
  void main(){
   float y=p.y+.4875;
   vec3 n=normalize(N),eye=normalize(V);
   vec2 a=vec2(.697,-.717),b=vec2(a.y,-a.x);
   vec3 rock=section(east,a,y,vec4(66.,324.,696.,1056.),1068.,746.,667.)
      +section(north,b,y,vec4(83.,341.,689.,963.),1061.,751.,659.)*.94
      +section(west,-a,y,vec4(108.,379.,734.,1032.),1125.,737.,664.)
      +section(south,-b,y,vec4(33.,313.,679.,962.),1022.,752.,685.)*.985;
   float detail=texture2D(grain,(p.xy+p.z*.65)*5.).r;
   vec3 l=normalize(vec3(.71,.82,-.42));
   float direct=max(dot(n,l),0.);
   float window=pow(max(0.,dot(normalize(l+eye),n)),28.);
   float rim=pow(max(0.,1.-abs(dot(eye,n))),3.);
   rock=mix(vec3(.301,.258,.194),rock,smoothstep(.016,.093,y));
   rock*=vec3(1.124,1.016,.879)*(.823+.309*direct+.132*n.y)*(.936+.124*detail);
   rock+=vec3(.068,.051,.037)*window+vec3(.054,.043,.032)*rim;
   rock*=.36+.64*smoothstep(0.,.158,y);
   gl_FragColor=vec4(rock,1.);
   #include <colorspace_fragment>
  }`,
  })
}
export function pergamonObject(scene, w, tex) {
  const bowl = w.id === 1713
  const alt = [1715, 1721, 1722].includes(w.id) ? angles[w.ark][0] : null
  const mesh = add(
    scene,
    bowl ? lathe(w) : reliefBlock(w, rows[w.id], alt, relief),
    bowl ? marble(w, tex) : [stonePigment(w, tex, alt), stonePigment(w, tex, alt, true)],
    w.x,
    w.y,
    w.z,
    w.angle,
  )
  mesh.userData.art = w.id
  return mesh
}
