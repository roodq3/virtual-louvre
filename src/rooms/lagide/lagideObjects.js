import * as T from 'three'
import { add } from '../../core/scene.js'
import { reliefBlock, stonePigment } from '../../shared/reliefBlock.js'

// Tracings against 300 by 320 contain-fits of the object plates. Exclude
// contemporary supports, especially the thin metal plate below MND 947.
const profiles = {
  1724: [
    [37, 131, 140],
    [42, 117, 163],
    [49, 110, 181],
    [59, 103, 189],
    [70, 97, 196],
    [81, 86, 206],
    [86, 95, 207],
    [92, 84, 214],
    [110, 79, 219],
    [120, 85, 218],
    [132, 79, 213],
    [150, 81, 202],
    [167, 91, 197],
    [179, 106, 192],
    [190, 103, 189],
    [204, 105, 185],
    [214, 114, 185],
    [217, 125, 186],
    [233, 129, 189],
    [250, 130, 182],
    [261, 132, 172],
    [268, 142, 157],
    [270, 148, 152],
  ],
  1725: [
    [42, 165, 170],
    [46, 154, 176],
    [49, 131, 191],
    [52, 122, 196],
    [63, 118, 200],
    [77, 123, 203],
    [85, 120, 205],
    [100, 120, 207],
    [103, 120, 218],
    [116, 120, 222],
    [130, 115, 218],
    [149, 113, 212],
    [165, 112, 203],
    [173, 111, 194],
    [188, 110, 194],
    [195, 112, 194],
    [200, 118, 194],
    [202, 115, 161],
    [208, 114, 161],
    [220, 107, 160],
    [235, 104, 160],
    [244, 106, 157],
    [252, 104, 162],
    [264, 111, 159],
    [273, 108, 158],
    [281, 111, 159],
    [287, 118, 159],
    [291, 143, 158],
    [294, 149, 155],
  ],
  1726: [
    [37, 140, 147],
    [42, 115, 164],
    [47, 104, 177],
    [57, 95, 186],
    [73, 85, 194],
    [94, 79, 203],
    [113, 77, 201],
    [135, 80, 196],
    [150, 95, 188],
    [178, 100, 182],
    [201, 101, 185],
    [225, 102, 194],
    [231, 84, 205],
    [237, 82, 208],
    [246, 87, 207],
    [260, 98, 204],
    [273, 121, 196],
    [280, 143, 182],
    [281, 152, 168],
  ],
}
const oval = (x, y) => Math.exp(-x * x - y * y)
function contour(id, u, v) {
  const t = 2 * u - 1,
    r = Math.sqrt(Math.max(0, 1 - t * t))
  if (id === 1725) {
    const folds = Math.cos(39 * (v - 0.17 * t + 0.14 * t * t))
    const drape = 0.058 * folds * oval(0, (v - 0.397) * 4)
    const knee = 0.097 * oval((t - 0.26) * 2.8, (v - 0.68) * 5)
    return 0.514 + r * (0.36 + drape + knee + 0.067 * oval((v + 0.2 * t - 0.46) * 24, 0))
  }
  const nose = oval((t - 0.02) * 7.8, (v - 0.429) * 11)
  const eyes = oval((Math.abs(t) - 0.312) * 6, (v - 0.346) * 17)
  const brow = oval(t * 1.4, (v - 0.295) * 20)
  const mouth = oval(t * 4.4, (v - 0.507) * 20)
  const curl = oval((Math.abs(t) - 0.58) * 4, (v - 0.161) * 7)
  const throat = oval(t * 1.6, (v - 0.809) * 5)
  const cranium = Math.min(1, Math.sqrt(v * 6))
  return (
    0.502 +
    r *
      cranium *
      (0.398 + 0.094 * nose - 0.053 * eyes + 0.041 * brow + 0.025 * mouth + 0.049 * curl - 0.172 * throat)
  )
}

// LL 93. Rim, ogee, shaft, lower mouldings and foot. Height in metres.
// The inscribed loop opens towards the camera in AD100457.
const profile = [
  [0, 0],
  [0, 0.283],
  [0.004, 0.295],
  [0.014, 0.3],
  [0.062, 0.3],
  [0.072, 0.297],
  [0.078, 0.286],
  [0.079, 0.281],
  [0.085, 0.28],
  [0.092, 0.272],
  [0.096, 0.267],
  [0.109, 0.258],
  [0.122, 0.256],
  [0.128, 0.251],
  [0.538, 0.251],
  [0.546, 0.254],
  [0.554, 0.261],
  [0.565, 0.268],
  [0.567, 0.273],
  [0.574, 0.274],
  [0.584, 0.286],
  [0.589, 0.287],
  [0.596, 0.292],
  [0.624, 0.292],
  [0.629, 0.288],
  [0.632, 0.248],
  [0.636, 0.242],
  [0.68, 0.242],
  [0.685, 0.236],
  [0.685, 0],
]
function altar() {
  const points = []
  for (let i = 0; i < profile.length; i++) {
    const [y, r] = profile[i]
    points.push(new T.Vector2(r, y - 0.3425))
    if (y === 0.128)
      for (let j = 1; j < 116; j++) points.push(new T.Vector2(r, y - 0.3425 + (0.41 * j) / 116))
  }
  const g = new T.LatheGeometry(points, 256),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 0.3425
    if (y <= 0.129 || y >= 0.537) continue
    const x = p.getX(i),
      z = p.getZ(i),
      phi = Math.atan2(x, z)
    const loop = 0.5 + 0.5 * Math.cos(4 * phi)
    const ridge = 0.434 - 0.188 * Math.pow(loop, 0.72)
    const arc = oval(0, (y - ridge) / 0.047)
    const broad = 0.16 + 0.131 * Math.min(1, Math.max(0, (y - 0.281) * 8))
    const skull = oval(Math.sqrt(loop) / broad, (y - 0.355) * 10)
    const horn = oval((Math.sqrt(loop) - 0.357) * 8, (y - 0.431) * 36)
    const k = 1 + (0.031 * arc + 0.029 * skull + 0.015 * horn) / 0.251
    p.setXYZ(i, x * k, p.getY(i), z * k)
  }
  g.computeVertexNormals()
  return g
}
function theranMarble(w, tex) {
  const plate = (i) => ({ value: tex('/views/' + w.ark + '-' + i + '.jpg', 1500) })
  return new T.ShaderMaterial({
    uniforms: {
      inscription: plate(1),
      right: plate(2),
      skull: plate(3),
      left: plate(4),
      grain: { value: tex('/textures/plaster.jpg') },
    },
    vertexShader: `varying vec3 p,N,V;
 void main(){p=position;N=mat3(modelMatrix)*normal;
 V=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `varying vec3 p,N,V;
 uniform sampler2D inscription,right,skull,left,grain;
 // Map the upper and lower shoulders separately to allow for camera tilt.
 vec3 strip(sampler2D pic,float angle,float y,vec4 bounds,float radius,float width){
 float u=sin(radians(clamp(angle,-67.,67.)));
 float t=mix(bounds.w,bounds.z,clamp((y-.004)/.105,0.,1.));
 t=mix(t,bounds.y,clamp((y-.109)/.44,0.,1.));
 t=mix(t,bounds.x,clamp((y-.549)/.13,0.,1.));
 // Avoid sampling the dark photographic surround at glancing angles.
 float x=.5+clamp(u*radius/width*(1.+.071*cos(radians(angle))),-.318,.318);
 return texture2D(pic,vec2(x,1.-t/300.)).rgb;
 }
 void main(){
 vec3 n=normalize(N),eye=normalize(V);
 float y=p.y+.3425;
 float a=degrees(atan(p.x,p.z));
 if(a< -64.)a+=360.;
 vec3 c=strip(inscription,a,y,vec4(30.,82.,214.,273.),97.4,240.4);
 c=mix(c,strip(right,a-77.,y,vec4(22.,79.,209.,274.),87.,250.),smoothstep(23.,34.,a));
 c=mix(c,strip(skull,a-139.2,y,vec4(54.,104.,222.,275.),77.,225.)*1.084,smoothstep(97.,111.,a));
 c=mix(c,strip(left,a-199.4,y,vec4(30.,83.,211.,269.),85.,247.8),smoothstep(161.,176.,a));
 // Only the undecorated centre of a garland is repeated on the missing arc.
 c=mix(c,strip(right,a-256.,y,vec4(22.,79.,209.,274.),87.,250.),smoothstep(247.,256.,a));
 c=mix(c,strip(inscription,a-360.,y,vec4(30.,82.,214.,273.),97.4,240.4),smoothstep(291.,296.,a));
 float dust=texture2D(grain,vec2(p.x+p.y,p.z+p.y)*4.).r;
 float cap=smoothstep(.623,.638,y)*smoothstep(.35,.87,n.y);
 c=mix(c,vec3(.514,.448,.371)*(.526+.76*dust),cap);
 vec3 l=normalize(vec3(.54,.862,-.37));
 float diffuse=clamp(dot(l,n),0.,1.);
 float glint=pow(max(0.,dot(n,normalize(l+eye))),34.);
 float shadow=1.-.417*exp(-pow(abs((y-.544)/.032),2.));
 c*=vec3(1.09,.982,.842)*(.443+.614*diffuse+.087*n.y)*shadow*(.808+.35*dust);
 c+=vec3(.092,.078,.051)*glint;
 c*=.42+.58*smoothstep(0.,.068,y);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
export function lagideObject(scene, w, tex) {
  const round = w.id === 1723
  const mesh = add(
    scene,
    round ? altar() : reliefBlock(w, profiles[w.id], null, contour),
    round ? theranMarble(w, tex) : [stonePigment(w, tex, null), stonePigment(w, tex, null, true)],
    w.x,
    w.y,
    w.z,
    w.angle,
  )
  mesh.userData.art = w.id
  return mesh
}
