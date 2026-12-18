import * as T from 'three'
import { add, group, plane } from '../../core/scene.js'
import { block, frame } from '../ramesside/ramessideScene.js'
import { columnSet, northColumns, columnLine, pavillonOrigin, jamb, lintel } from './pavillon.js'
const pi = Math.PI,
  q = pi / 2,
  signs = [-1, 1]

// SN 729. The general photograph rectifies the leaves and side strips.
// The 2011 photograph sees through the open ironwork to a warm backing.
// Reject that backing so that the landing is visible through the ornament.
function metal(texture, kind) {
  const crest = kind === 'CROWN600'
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      plate: { value: crest ? texture('/rooms/crest600.jpg', 1800) : texture('/art/2052.jpg', 1500) },
    },
    defines: { [kind]: 1 },
    vertexShader: `varying vec2 st;varying vec3 V,N;
  void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   st=uv;N=mat3(modelMatrix)*normal;V=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
  }`,
    fragmentShader: `uniform sampler2D plate;varying vec2 st;varying vec3 V,N;
   void main(){
    vec3 v=normalize(V),n=normalize(N);
    if(dot(n,v)<0.)n=-n;
    vec3 c=texture2D(plate,st).rgb;
    float intensity=dot(c,vec3(.24,.67,.09));
    #ifdef CROWN600
     if(c.r>c.b*2.04+.044 && c.g>c.b*1.23+.009)discard;
     c=c*.74+vec3(.023,.018,.014);
    #elif defined(LEAVES600)
     if(intensity<.027 && st.y>.087)discard;
     c*=.73;
    #else
     c=vec3(.078,.059,.047);
    #endif
    float rim=pow(max(0.,1.-abs(dot(n,v))),2.);
    vec3 r=reflect(-v,n);
    float gleam=pow(max(dot(normalize(vec3(1.,.36,.12)),r),0.),14.);
    float top=pow(max(dot(normalize(vec3(-.44,.81,.29)),r),0.),11.);
    vec3 color=c*(.65+.29*n.x+.43*n.y+.27*intensity);
    color+=vec3(.155,.18,.232)*gleam*(.24+intensity)+vec3(.27,.183,.11)*top+vec3(.066,.051,.031)*rim;
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`,
  })
}
function fragment(g, m, width, height, x, y, z, rect, W = 1050, H = 1500) {
  const geometry = plane(width, height)
  const uv = geometry.attributes.uv
  const [l, t, r, b] = rect
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, (l + uv.getX(j) * (r - l)) / W, 1 - (b - uv.getY(j) * (b - t)) / H)
  return add(g, geometry, m, x, y, z)
}
function gate(g, texture) {
  const iron = metal(texture, 'FER600'),
    sheet = metal(texture, 'LEAVES600'),
    crest = metal(texture, 'CROWN600')
  // The pedestal windows in the front plate are separated by paired
  // spindles and four flower medallions. Keep the centreline unobstructed.
  for (const k of signs) {
    const pier = (k * (1.265 + jamb)) / 2
    fragment(
      g,
      sheet,
      1.265 - jamb,
      4.5,
      pier,
      2.25,
      0,
      k < 0 ? [198, 134, 278, 1380] : [779, 134, 861, 1380],
    )
    for (const x of [jamb, 1.244]) block(g, iron, k * x, 2.25, 0, 0.041, 4.5, 0.076)
    for (const y of [0.238, 1.637, 3.068, 4.332]) frame(g, iron, pier, y, 0, 0.215, 0.206, 0.019, 0.063)
    for (let i = 0; i < 2; i++) {
      const hinge = add(
        g,
        new T.CylinderGeometry(0.035, 0.035, 0.193, 14),
        iron,
        k * jamb,
        0.263 + 2.349 * i,
        -0.049,
      )
      hinge.rotation.y = 0.25
    }
    // Both leaves open west into the chapel. Reverse photo, 2019.
    const leaf = group(g, k * jamb, 0, -0.035, -k * q)
    const x = (-k * jamb) / 2
    fragment(
      leaf,
      sheet,
      jamb,
      lintel - 0.019,
      x,
      lintel / 2 + 0.013,
      0,
      k < 0 ? [278, 570, 530, 1380] : [530, 570, 779, 1380],
    )
    frame(leaf, iron, x, lintel / 2 + 0.013, 0, jamb - 0.041, lintel - 0.073, 0.021, 0.048)
    for (const dy of [0.161, lintel - 0.055]) block(leaf, iron, x, dy, 0, jamb, 0.039, 0.055)
    for (const sign of signs) {
      const oval = add(leaf, new T.TorusGeometry(0.273, 0.009, 8, 56), iron, x, 1.632, sign * 0.016)
      oval.scale.y = 1.391
      for (const side of signs) {
        for (const h of [0.72, 2.42]) {
          const sp = add(
            leaf,
            new T.CylinderGeometry(0.017, 0.018, 0.632, 12),
            iron,
            x + side * 0.193,
            h,
            sign * 0.007,
          )
          sp.rotation.y = 0.15
          for (const y of [-0.179, 0.179]) {
            const bead = add(
              leaf,
              new T.SphereGeometry(0.031, 12, 8),
              iron,
              x + side * 0.193,
              h + y,
              sign * 0.013,
            )
            bead.scale.y = 1.68
          }
        }
      }
    }
  }
  for (const [y, h] of [
    [lintel, 0.051],
    [3.169, 0.042],
    [3.39, 0.091],
    [4.479, 0.043],
  ])
    block(g, iron, 0, y, 0, 2.53, h, 0.09)
  fragment(g, sheet, 1.905, 0.434, 0, 3.161, 0, [281, 441, 778, 566])
  fragment(g, crest, 1.894, 1.036, 0, 3.938, 0.003, [79, 95, 1716, 944], 1800, 1200)
  for (const y of [3.177, 3.371, 4.462]) block(g, iron, 0, y, 0.019, 2.51, 0.013, 0.115)
}
// Use a sample of the stone itself for the shafts. No ARK is assigned
// to an individual base. Both open the same grouped selection.
function granite(texture) {
  return new T.ShaderMaterial({
    uniforms: { rose: { value: texture('/art/2055.jpg', 1500) } },
    vertexShader: `varying vec2 st;varying vec3 V,N;
  void main(){vec4 wp=modelMatrix*vec4(position,1.);V=cameraPosition-wp.xyz;N=mat3(modelMatrix)*normal;
   st=uv;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `uniform sampler2D rose;varying vec2 st;varying vec3 V,N;
   void main(){
    vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
    vec2 a=vec2(.624+.103*abs(2.*fract(4.*st.x)-1.),.114+.773*st.y);
    vec3 c=texture2D(rose,a).rgb;
    float sheen=pow(max(0.,dot(normalize(vec3(.82,.17,.46)),r)),11.);
    float f=.47+.59*max(0.,dot(n,normalize(vec3(1.,.4,.67))));
    c*=f*(.82+.26*sin(3.14159*st.y));
    c+=vec3(.432,.389,.355)*sheen;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
  })
}
function stone(tint) {
  return new T.ShaderMaterial({
    uniforms: { albedo: { value: new T.Color(tint) } },
    vertexShader: `varying vec3 N,V;void main(){vec4 p=modelMatrix*vec4(position,1.);
 N=mat3(modelMatrix)*normal;V=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 N,V;uniform vec3 albedo;void main(){
  vec3 n=normalize(N);
  vec3 c=albedo*(.58+.41*n.y+.207*n.x+.07*n.z)+.036*pow(max(0.,1.-abs(dot(normalize(V),n))),3.);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,
  })
}
function shafts(g, texture) {
  const dark = stone(0x625448),
    pale = stone(0xe0c8a8),
    shaft = granite(texture)
  for (const x of northColumns) {
    const pillar = group(g, x, 0, columnLine)
    block(pillar, dark, 0, 0.061, 0, 0.39, 0.087, 0.39)
    block(pillar, pale, 0, 0.13, 0, 0.357, 0.056, 0.357)
    for (const [y, r, d] of [
      [0.163, 0.156, 0.018],
      [0.193, 0.144, 0.011],
      [2.259, 0.136, 0.007],
      [2.275, 0.141, 0.007],
    ]) {
      add(pillar, new T.TorusGeometry(r, d, 9, 44), pale, 0, y, 0).rotation.x = -q
    }
    add(pillar, new T.CylinderGeometry(0.13, 0.13, 2.07, 64), shaft, 0, 1.236, 0)
    block(pillar, pale, 0, 2.355, 0, 0.364, 0.039, 0.35)
    add(pillar, new T.CylinderGeometry(0.16, 0.139, 0.072, 32), pale, 0, 2.315, 0)
    for (const s of signs) {
      for (const k of signs) {
        const face = group(pillar, s * 0.129, 2.313, k * 0.146, k < 0 ? pi : 0)
        const path = []
        for (let i = 0; i <= 46; i++) {
          const t = i / 46,
            r = 0.055 * (1 - t) + 0.004
          path.push(new T.Vector3(s * k * r * Math.sin(t * 3.9 * pi), r * Math.cos(t * 3.9 * pi), 0.014))
        }
        add(face, new T.TubeGeometry(new T.CatmullRomCurve3(path), 46, 0.0077, 8, false), pale)
      }
    }
  }
}
export function pavillonObject(scene, w, texture) {
  if (w.columnSet && w.id !== columnSet[0]) return []
  const g = w.grille
    ? group(scene, w.x, 0, w.z, w.angle)
    : group(scene, pavillonOrigin[0], 0, pavillonOrigin[1])
  if (w.grille) gate(g, texture)
  else shafts(g, texture)
  const targets = []
  g.traverse((o) => {
    if (!o.isMesh) return
    o.userData.art = w.id
    targets.push(o)
  })
  return targets
}
