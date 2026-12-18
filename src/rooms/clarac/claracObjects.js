import * as T from 'three'
import { add, group, mat, plane } from '../../core/scene.js'
import { claracOrigin, grisaille, C, D } from './clarac.js'
const q = Math.PI / 2
// Monochrome museum negatives have a different crop on each side.
// Calibrate the tonal range before applying the red ground from AE240777.
function band(texture, w, k) {
  const path = k ? '/views/' + w.ark + '-' + k + '.jpg' : '/art/' + w.id + '.jpg'
  const ranges = [
    [0.139, 0.537],
    [0.154, 0.676],
    [0.112, 0.536],
    [0.146, 0.674],
  ]
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      photo: { value: texture(path, 1500) },
      crop: { value: new T.Vector2(...ranges[k]) },
      limits: {
        value: new T.Vector2(
          ...[
            [0.021, 0.635],
            [0.035, 0.409],
            [0.028, 0.399],
            [0.148, 0.858],
          ][k],
        ),
      },
      corner: { value: texture('/rooms/cities649.jpg', 1150) },
    },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D photo,corner;uniform vec2 crop,limits;
 void main(){
 float t=clamp((st.x-.109)/.782,0.,1.);
 // Reserve a narrow red margin at the upper moulding, including
 // views from the far doorway where it projects over the figures.
 float v=1.-mix(crop.y,crop.x,min(st.y/.9,1.));
 float y=texture2D(photo,vec2(t,v)).g;
 float l=clamp((y-limits.x)/(limits.y-limits.x),0.,1.);
 float white=smoothstep(.041,.275,l)*(1.-smoothstep(.903,.929,st.y));
 vec3 c=mix(vec3(.258,.021,.013),vec3(.83,.735,.59)*(.262+.707*l),white);
 c*=.75+.25*cos(3.14159*(st.y-.52));
 if(abs(st.x-.5)>.389){
  // Rectify the gilded scroll at the southeast mitre in the 2019
  // reference and mirror it at the opposite end of each band.
  float e=clamp((abs(st.x-.5)-.389)/.111,0.,1.);
  vec2 xy=mix(mix(vec2(520.,275.),vec2(612.,290.),e),mix(vec2(530.,188.),vec2(586.,198.),e),st.y);
  vec3 gilt=texture2D(corner,vec2(xy.x/862.,1.-xy.y/1150.)).rgb;
  c=mix(c,gilt*1.38,smoothstep(.0,.082,e));
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
export function claracObject(scene, w, texture) {
  const g = group(scene, claracOrigin[0], 0, claracOrigin[1])
  if (w.id === 2014) {
    // Use the readable black inscription border in the field photograph,
    // with the colour catalogue plate over the inner opening.
    const p = group(g, C, 6.574, D)
    p.rotation.set(q, 0, q)
    add(p, plane(7.085, 5.056), mat({ map: texture('/rooms/homer649.jpg', 1350), side: T.DoubleSide }))
    add(
      p,
      plane(w.width, w.height),
      mat({ map: texture('/art/2014.jpg', 1500), side: T.DoubleSide }),
      0,
      0,
      0.008,
    )
  } else if (w.id === 2015) {
    for (const [k, x, z, yaw, len, high, inset] of [
      [0, 6.735, D, -q, 8.4, 7.09, 0.694],
      [1, C, 8.685, Math.PI, 6.45, 5.05, 0.788],
      [2, 0.285, D, q, 8.4, 7.09, 0.694],
      [3, C, 0.285, 0, 6.45, 5.05, 0.788],
    ]) {
      const p = group(g, x, 0, z, yaw)
      const geo = new T.PlaneGeometry(1, 1, 10, 24)
      const { position, uv } = geo.attributes
      for (let j = 0; j < position.count; j++) {
        const u = uv.getX(j),
          v = uv.getY(j)
        const t = 1 - Math.cos(v * q)
        position.setXYZ(j, (u - 0.5) * (len + (high - len) * t), 5.46 + 1.107 * Math.sin(v * q), inset * t)
      }
      geo.computeVertexNormals()
      add(p, geo, band(texture, w, k))
    }
  } else
    for (const [k, x, z, yaw, width] of grisaille) {
      const path = k ? '/views/' + w.ark + '-' + k + '.jpg' : '/art/2016.jpg'
      add(g, plane(width, 0.65), mat({ map: texture(path, 1280) }), x, 4.179, z, yaw)
    }
  const hits = []
  g.traverse((m) => {
    if (m.isMesh) {
      m.userData.art = w.id
      hits.push(m)
    }
  })
  return hits
}
