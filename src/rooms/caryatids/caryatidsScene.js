import * as T from 'three'
import { add, box, group, post, plane, mat, batch } from '../../core/scene.js'
import { origin, obstacles, crossArches, choir, plinthSites, southRails, backColumns } from './caryatids.js'
import { sculptureMesh } from '../../shared/sculptureMesh.js'

const pi = Math.PI
const half = 6.37,
  length = 29.25
const plaster = 0xcdb996,
  cream = 0xe5d5b9,
  bronze = 0x493c32
// All the curved surfaces use the same indexed format so the gallery can
// be merged into a small number of draw calls, independent of bay count.
function surface(parent, material, n, m, point) {
  const xyz = [],
    uv = [],
    indices = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y, z, s, t] = point(i / n, j / m, j)
      xyz.push(x, y, z)
      uv.push(s, t)
      if (i && j) {
        const k = j * (n + 1) + i
        indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return add(parent, geo, material)
}
function turned(parent, material, x, z, profile, n = 32, fold = 0) {
  return surface(parent, material, n, profile.length - 1, (u, v, j) => {
    const [r, h, relief = 0, dx = 0, dz = 0] = profile[j],
      a = u * 2 * pi
    const b = r + relief * Math.cos(fold * a + h * 1.75)
    return [x + dx + b * Math.sin(a), h, z + dz + b * Math.cos(a), u, h]
  })
}
const vertexShader = `
 varying vec3 p,N;
 void main(){
   p=(modelMatrix*vec4(position,1.)).xyz-vec3(${origin[0]},0.,${origin[1]});
   N=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
function stoneMaterial(grain, paving) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader,
    uniforms: { grain: { value: grain } },
    fragmentShader: `
 varying vec3 p,N;
 uniform sampler2D grain;
 float rand(vec2 a){return fract(sin(dot(a,vec2(12.82,76.49)))*3751.13);}
 float sq(float a){return a*a;}
 float shadow(vec2 q,vec2 radii){
  vec2 e=max(abs(q)-radii,vec2(0.));
  float d=dot(e,e);
  return .43*exp(-55.*d)+.28*exp(-1.84*d);
 }
 void main(){
  float x=abs(p.x),z=p.z;
  float rib=abs(mod(z-.87+2.75,5.5)-2.75);
  float sun=exp(-sq(rib-2.75)*.81);
  float east=.63+.37*smoothstep(-1.,4.,p.x);
  float end=min(z,29.25-z);
  vec3 col;
  ${
    paving
      ? `
  vec2 a=(p.xz+vec2(p.z,-p.x))/.523;
  vec2 id=floor(a);
  vec2 uv=p.xz*.48+rand(id)*3.;
  vec3 g=texture2D(grain,uv*.6).rgb;
  float shift=texture2D(grain,uv*2.35).r;
  float vein=smoothstep(.958,1.,sin(dot(uv,vec2(10.,21.))+g.r*18.+shift*5.));
  vec2 edge=abs(fract(a)-.5);
  vec2 aa=max(fwidth(a),vec2(.003));
  vec2 seam=smoothstep(.49-aa*.45,.497+aa*.47,edge);
  float alt=mod(id.x+id.y,2.);
  float line=max(seam.x,seam.y);
  float fade=smoothstep(.23,.985,max(aa.x,aa.y));
  vec3 rouge=vec3(.344,.169,.113);
  vec3 ivory=vec3(.787,.718,.644);
  col=mix(rouge,ivory,mix(alt,.5,fade))*(.73+.27*rand(id))*(.61+.56*g+.06*shift);
  col=mix(col,vec3(.77,.66,.53),vein*.23);
  col*=1.-line*.33*(1.-fade);
  float edgeX=mix(6.4,10.15,step(30.29,z)*step(p.x,0.));
  float wall=mix(1.,.53,smoothstep(edgeX-2.2,edgeX,x));
  vec2 q=p.xz;
  float occlusion=shadow(q-vec2(0.,14.6),vec2(.83,.7))+shadow(q-vec2(-3.99,17.17),vec2(.54));
  occlusion+=shadow(vec2(length(q-vec2(-2.55,5.91)),0.),vec2(.42))+shadow(vec2(length(q-vec2(2.21,7.63)),0.),vec2(.49));
  occlusion+=shadow(q-vec2(4.36,8.68),vec2(.37,.42))+shadow(q-vec2(4.21,10.73),vec2(.37,.42));
  occlusion+=shadow(vec2(min(abs(x-3.2),abs(x-1.26)),z-2.35),vec2(.34));
  occlusion+=shadow(vec2(6.-x,rib),vec2(.5,.72));
  vec3 eye=cameraPosition-vec3(${origin[0]},0.,${origin[1]});
  vec3 ray=normalize(p-eye);
  float graz=pow(1.-abs(ray.y),3.);
  // Reflected ribbons of the east-side bays break at changes in polish.
  float wallZ=z+ray.z*(6.3-p.x)/max(.22,ray.x);
  float light=pow(.5+.5*cos(1.1424*(wallZ-3.62)),4.)*smoothstep(.02,.64,ray.x);
  col*=.59+.39*sun*east+.22*east+.09*cos(z*.45);
  col+=vec3(.93,.9,.83)*(.052+.254*graz+.23*light)*(.64+.48*shift);
  // The south threshold is marked by a straight marble border
  // interrupted by lozenges on the line between the pier groups.
  float cross=abs(z-29.77);
  if(cross<.77){
   float lozenge=abs(fract(p.x/1.57)-.5)*1.7+cross;
   float panel=max(step(.58,cross),1.-smoothstep(.43,.46,lozenge));
   col=mix(vec3(.327,.18,.135),vec3(.76,.673,.552),panel)*(.52+.52*g);
   col*=1.-.32*step(.49,abs(fract(p.x/1.57)-.5));
  }
  ${Object.values(plinthSites)
    .map(([x, z, , , , w, d]) => `occlusion+=shadow(q-vec2(${x},${z}),vec2(${w / 2},${d / 2}));`)
    .join('\n')}
  float hearth=shadow(vec2(x,z-38.19),vec2(1.982,.69));
  float chimney=exp(-sq((x-2.42)*.72)-sq((z-36.55)*.73));
  occlusion+=hearth+shadow(vec2(min(abs(x-2.596),abs(x-5.908)),z-37.835),vec2(.346,.385));
  col=mix(col,col*vec3(.72,.65,.541)+vec3(.13,.081,.039)*chimney,smoothstep(29.,32.,z));
  col*=1.-.31*smoothstep(36.61,38.23,z);
  occlusion+=shadow(vec2(x-4.137,z-29.77),vec2(.715,.836));
  col*=wall*max(.19,1.-occlusion)*(.59+.41*smoothstep(0.,3.4,z));
  `
      : `
  vec3 n=normalize(N);
  vec2 a=vec2(p.z+p.x,p.y);
  if(abs(n.y)>.65)a=p.xz;
  vec3 g=texture2D(grain,a*.35).rgb;
  vec2 joint=a*vec2(.88,1.89);
  joint.x+=mod(floor(joint.y),2.)*.5;
  float edge=abs(fract(joint.y)-.5);
  float seam=smoothstep(.49,.5,edge)*(1.-smoothstep(.035,.09,fwidth(joint.y)));
  float vertical=smoothstep(.49,.5,abs(fract(joint.x)-.5))*(1.-smoothstep(.018,.08,fwidth(joint.x)));
  seam=max(seam,.57*vertical);
  float patina=.869+.12*rand(floor(joint))+.04*texture2D(grain,a*2.87).r;
  float wash=exp(-sq((p.y-5.65)*1.25)-sq((x-5.1)*.88)-sq(rib*.84));
  float bounce=(.66+.14*n.y+.16*n.x+.125*n.z+.23*abs(n.z))*(.84+.29*sun*east);
  float flank=smoothstep(4.84,6.28,x);
  float dark=1.-flank*(.21+.25*(1.-sun))-.27*exp(-2.5*p.y);
  float gallery=1.-.42*(1.-smoothstep(.0,4.3,z))*(1.-smoothstep(4.5,6.2,p.y));
  col=vec3(.852,.698,.49)*(.59+.61*g)*patina*(1.-.16*seam)*bounce*dark*gallery;
  col+=vec3(1.,.73,.29)*wash*.69;
  col+=vec3(.19,.182,.157)*east*sun*flank;
  // The east windows illuminate the west wall obliquely. Diffuse penumbrae
  // remain behind the freestanding figures and between paired shafts.
  float sideWall=smoothstep(6.11,6.27,-p.x);
  float shadowZ=z-.29;
  float dim=.27*exp(-sq((shadowZ-19.54)*1.08)-sq((p.y-1.11)*.91));
  dim+=.29*exp(-sq((shadowZ-17.17)*.986)-sq((p.y-.929)*.94));
  dim+=.31*exp(-sq((shadowZ-10.22)*1.25)-sq((p.y-1.19)*1.08));
  dim+=.22*exp(-sq((shadowZ-4.93)*1.39)-sq((p.y-.79)*1.37));
  dim+=.235*exp(-sq((shadowZ-1.43)*1.33)-sq((p.y-1.31)*.89));
  col*=1.-sideWall*dim;
  col*=1.-smoothstep(5.25,6.27,x)*.31*exp(-sq(rib*.916))*(1.-smoothstep(4.8,5.2,p.y));
  if(x>5.21&&x<6.19&&p.y<4.97)col*=.97+.18*n.z+.043*n.y;
  bool plinth=p.y<.85 && ((z>13.6&&z<15.6&&x<1.)||
    (p.x>3.55&&p.x<4.88&&z>8.1&&z<11.32)||(p.x< -3.34&&p.x> -4.66&&abs(z-17.17)<.56));
  ${Object.entries(plinthSites)
    .filter(([id]) => id !== '1651')
    .map(
      ([, [x, z, t, , , w, d]]) =>
        `plinth=plinth||(abs(p.x-(${x}))<${w / 2 + 0.021}&&abs(z-(${z}))<${d / 2 + 0.021}&&p.y<${t + 0.021});`,
    )
    .join('\n')}
  float alcove=smoothstep(28.7,32.4,z);
  float lamp=exp(-sq((x-2.82)*1.11)-sq((p.y-6.1)*.82)-sq((z-37.32)*.77));
  float glow=exp(-sq((x-3.36)*.83)-sq((p.y-5.81)*.91)-sq((z-29.82)*.95));
  col*=mix(vec3(1.),vec3(.754,.674,.586),alcove);
  col+=vec3(1.,.612,.223)*(.8*lamp+.62*glow);
  if(z>37.29&&x<2.05&&p.y<2.54)col*=.55;
  if(plinth){
    float grainScale=texture2D(grain,a*2.3).r;
    col*=vec3(.69,.645,.593)*(.67+.47*g.r+.19*grainScale);
    float vein=sin(21.*a.x+33.*a.y+31.*g.r+grainScale*5.);
    col*=.886+.065*vein+.066*grainScale;
    // Occlusion of the top slab immediately under the marble feet.
    if(n.y>.87)col*=.82;
  }
  `
  }
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`,
  })
}
// The mouldings and soffit relief are sampled in the 2200 x 1466
// installation plate. Front and rear curves converge towards the imposts.
function picture(u, v) {
  return [u / 2200, 1 - v / 1466]
}
function vault(h, stone, relief, x0, z0, width, depth, base, rise, bays) {
  surface(h, stone, 60, 4, (u, v) => {
    const a = pi * (u - 0.5)
    return [x0 + width * Math.sin(a), base + rise * Math.cos(a), z0 + depth * v, u, v]
  })
  for (const z of bays) {
    for (const sign of [-1, 1]) {
      surface(h, stone, 54, 1, (u, v) => {
        const a = pi * (u - 0.5)
        return [
          x0 + (width - 0.86 * v) * Math.sin(a),
          base + (rise - 0.27 * v) * Math.cos(a),
          z + sign * 0.609,
          u,
          v,
        ]
      })
    }
    surface(h, relief, 80, 8, (u, v) => {
      const a = pi * (u - 0.5),
        s = Math.sin(a),
        c = Math.cos(a)
      const uPhoto = 1100 + s * (622 - 85 * v)
      const vPhoto = 481 + 30 * v - c * (297 - 84 * v)
      const lip = 0.022 * Math.sin(v * pi * 4) + 0.032 * Math.pow(Math.cos(v * pi), 4)
      return [
        x0 + (width - 0.86 - lip) * s,
        base + (rise - 0.27 - lip) * c,
        z + (v - 0.5) * 1.22,
        ...picture(uPhoto, vPhoto),
      ]
    })
  }
}
function pilaster(h, stone, relief, x, z) {
  box(h, x, 0.293, z, 0.95, 0.56, 1.52, 0xb9a689)
  box(h, x, 0.588, z, 0.985, 0.056, 1.56, plaster)
  for (const s of [-1, 1]) {
    const cx = x - Math.sign(x) * 0.13,
      cz = z + s * 0.353
    // Base torus, 24 flutes and the spreading Corinthian bell.
    turned(
      h,
      stone,
      cx,
      cz,
      [
        [0.355, 0.611],
        [0.355, 0.68],
        [0.297, 0.704],
        [0.313, 0.764],
        [0.272, 0.818],
        [0.256, 0.886],
        [0.234, 4.524],
        [0.273, 4.56],
        [0.27, 4.625],
        [0.232, 4.64],
      ],
      36,
    )
    surface(h, stone, 96, 1, (u, v) => {
      const a = u * 2 * pi,
        r = 0.27 - 0.022 * v + 0.012 * Math.cos(a * 24)
      return [cx + r * Math.sin(a), 0.817 + 3.731 * v, cz + r * Math.cos(a), u, v]
    })
    surface(h, relief, 32, 9, (u, v) => {
      const a = u * 2 * pi,
        r = 0.237 + 0.105 * v * v + 0.014 * Math.cos(10 * a)
      return [
        cx + r * Math.sin(a),
        4.59 + 0.414 * v,
        cz + r * Math.cos(a),
        ...picture(1719 + 51 * Math.abs(((u * 4) % 2) - 1), 699 - 42 * v),
      ]
    })
    box(h, cx, 5.025, cz, 0.728, 0.09, 0.74, cream)
  }
  for (const [y, w, d, b, c] of [
    [5.114, 1.08, 1.59, 0.092, plaster],
    [5.19, 1.16, 1.69, 0.064, cream],
    [5.36, 1.08, 1.55, 0.28, plaster],
    [5.537, 1.17, 1.7, 0.092, cream],
    [5.634, 1.32, 1.82, 0.095, plaster],
    [5.71, 1.43, 1.89, 0.066, cream],
  ]) {
    box(h, x, y, z, w, b, d, c)
  }
  for (const y of [5.2, 5.53]) {
    for (let i = -9; i <= 9; i++)
      box(h, x - Math.sign(x) * 0.58, y, z + i * 0.085, 0.063, 0.063, 0.051, cream)
  }
  for (const side of [-1, 1]) {
    const px = x - Math.sign(x) * 0.58
    box(h, px, 5.78, z + side * 0.521, 0.245, 0.087, 0.114, bronze)
    box(h, px - Math.sign(x) * 0.036, 5.823, z + side * 0.521, 0.213, 0.035, 0.106, 0xfff2ba)
  }
}
// Nathanael Burton, 2014. CC BY-SA 2.0. Projected tribune texture
// under the same licence, with sources and UV mapping notes in SOURCES.md.
const tribuneUV = (x, y) => [x / 1100, 1 - y / ((1100 * 2340) / 4160)]
function musicians(h, stone, tribune) {
  // Shaped supports under the gallery. Shifts in the section centre
  // follow the weight-bearing hip, the bent knee and the bowed head.
  for (const x of choir) {
    const sign = Math.sign(x)
    turned(
      h,
      stone,
      x,
      2.35,
      [
        [0.39, 0.015],
        [0.39, 0.145],
        [0.333, 0.18],
        [0.33, 0.32],
        [0.375, 0.365],
        [0.365, 0.42],
        [0.31, 0.47],
      ],
      32,
    )
    const outline = [
      [0.31, 0.45, 0],
      [0.282, 0.64, 0.024],
      [0.246, 0.905, 0.02],
      [0.266, 1.42, 0.04, 0.012, 0.057],
      [0.31, 1.78, 0.033, 0.063],
      [0.348, 2.24, 0.029, 0.077],
      [0.28, 2.47, 0.024, 0.044],
      [0.29, 2.69, 0.018],
      [0.306, 2.82, 0.017],
      [0.328, 2.96, 0.016],
      [0.273, 3.04, 0.015],
      [0.15, 3.09, 0.003],
      [0.134, 3.21, 0, 0, 0.037],
      [0.175, 3.26, 0, 0, 0.057],
      [0.198, 3.44, 0.01, 0, 0.06],
      [0.188, 3.562, 0.012],
      [0.154, 3.609, 0.005],
    ]
    surface(h, tribune, 48, outline.length - 1, (u, v, j) => {
      const [r, y, f, dx = 0, dz = 0] = outline[j],
        a = u * 2 * pi,
        b = r + f * Math.sin(15 * a + y * 1.88) + 0.008 * Math.cos(8 * a + y * 0.31)
      const X = b * Math.sin(a),
        Z = b * Math.cos(a)
      // The crowd hides the lower hem in the closer plate. Keep the
      // section narrow at the ankles and sample unobstructed drapery only.
      const py = y > 3.04 ? 396 - 98 * (y - 3.04) : y > 2.35 ? 396 - 133 * (y - 3.04) : 488 + 46 * (2.35 - y)
      const head = y > 3.04
      const center = (sign < 0 ? 411 : 652) + sign * (head ? 0 : Math.min(9, Math.max(0, 3.04 - y) * 10))
      const hem = py > 525
      const tx = center + Math.sin(a) * (head ? 14 : hem ? 16 : 27)
      const ty = hem ? 525 - (py - 525) * 0.79 : py
      return [x + X + sign * dx, y, 2.35 + dz + 0.89 * Z, ...tribuneUV(tx, ty)]
    })
    for (const side of [-1, 1])
      surface(h, tribune, 18, 7, (u, v) => {
        const a = u * 2 * pi,
          r = 0.073 + 0.027 * Math.sin(pi * v)
        return [
          x + side * (0.323 - 0.102 * v * v) + r * Math.sin(a),
          2.51 + v * 0.475,
          2.438 + r * Math.cos(a),
          ...tribuneUV(410 + side * (29 - 7 * v) + 5 * Math.sin(a), 437 - 38 * v),
        ]
      })
    turned(
      h,
      stone,
      x,
      2.35,
      [
        [0.178, 3.585],
        [0.219, 3.64],
        [0.205, 3.692],
        [0.279, 3.83, 0.018],
        [0.298, 3.864],
        [0.3, 3.91],
      ],
      36,
      12,
    )
    box(h, x, 3.947, 2.35, 0.7, 0.075, 0.686, cream)
  }
  box(h, 0, 4.34, 1.383, 7.27, 0.72, 2.746, plaster)
  for (const [y, w, d, col] of [
    [4.04, 7.51, 2.88, cream],
    [4.155, 7.413, 2.806, plaster],
    [4.595, 7.56, 2.911, plaster],
    [4.701, 7.79, 3.05, cream],
    [4.826, 7.96, 3.19, plaster],
    [4.98, 7.45, 2.95, cream],
    [5.72, 7.57, 3.02, cream],
  ]) {
    box(h, 0, y, d / 2, w, 0.106, d, col)
  }
  surface(h, tribune, 2, 1, (u, v) => [
    7.38 * (u - 0.5),
    4.171 + v * 0.39,
    2.811,
    ...tribuneUV(213 + 637 * u, 318 - v * 46),
  ])
  for (let j = 0; j <= 3; j++) {
    const left = -3.515 + (j * 7.03) / 3
    box(h, left, 5.338, 2.69, 0.282, 0.67, 0.46, plaster)
    if (j === 3) break
    for (let k = 0; k < 9; k++) {
      const x = left + 0.247 + k * 0.23
      turned(
        h,
        stone,
        x,
        2.7,
        [
          [0.092, 5.031],
          [0.088, 5.113],
          [0.052, 5.22],
          [0.084, 5.33],
          [0.089, 5.384],
          [0.057, 5.49],
          [0.097, 5.662],
        ],
        12,
      )
    }
  }
  // Recessed semicircular relief between the two spandrels.
  surface(h, tribune, 60, 10, (u, v) => {
    const a = pi * (u - 0.5),
      x = 3.35 * Math.sin(a) * v,
      y = 2.66 * Math.cos(a) * v
    return [x, 5.78 + y, 2.42 - 0.16 * (1 - v * v), ...tribuneUV(527 + 76 * x, 183 - 54 * y)]
  })
  for (let i = 0; i < 3; i++)
    surface(h, stone, 52, 5, (u, v) => {
      const a = pi * (u - 0.5),
        r = 1.92 + 0.042 * (i + v)
      return [r * Math.sin(a), 5.78 + r * 1.076 * Math.cos(a), 2.462 + 0.032 * Math.sin(v * pi), u, v]
    })
  // The opening behind the loft follows the surveyed plan, including
  // its offset from the centreline of the five bays.
  for (const x of [-2.812, 0.242]) {
    box(h, x, 1.786, 0.115, 0.202, 3.57, 0.182, bronze)
    box(h, x, 1.787, 0.23, 0.256, 3.58, 0.107, plaster)
  }
  box(h, -1.287, 3.646, 0.16, 3.432, 0.195, 0.32, cream)
  for (const [x, c] of [
    [-3.75, 345],
    [1.86, 718],
  ]) {
    surface(h, tribune, 6, 6, (u, v) => [
      x + 1.42 * (u - 0.5),
      2.09 + v * 1.448,
      0.148 + 0.092 * Math.sin(u * pi) * Math.sin(v * pi),
      ...tribuneUV(c + 109 * (u - 0.5), 475 - 116 * v),
    ])
  }
  // The lights behind the stone balusters are recessed above eye level.
  box(h, 0, 5.32, 1.03, 5.685, 0.746, 0.08, 0xffdf86)
}
// Reverse views from the musicians’ gallery and the south tribunal
// show four shafts at each shoulder and an arch between the cornices.
function tribunal(h, stone, relief) {
  const axis = 29.77
  for (const side of [-1, 1]) {
    const x = 4.137 * side
    box(h, x, 0.332, axis, 1.44, 0.624, 1.668, 0xad957a)
    box(h, x, 0.689, axis, 1.468, 0.098, 1.706, cream)
    for (const dx of [-0.323, 0.323])
      for (const dz of [-0.362, 0.362]) {
        const sx = x + dx,
          sz = axis + dz
        turned(h, stone, sx, sz, [
          [0.325, 0.736],
          [0.33, 0.807],
          [0.275, 0.851],
          [0.295, 0.919],
          [0.242, 0.961],
          [0.225, 4.56],
          [0.269, 4.61],
          [0.241, 4.674],
        ])
        surface(h, stone, 88, 1, (u, v) => {
          const a = 2 * pi * u,
            b = 0.259 - 0.019 * v + 0.011 * Math.cos(22 * a)
          return [sx + b * Math.sin(a), 0.957 + v * 3.644, sz + b * Math.cos(a), u, v]
        })
        surface(h, relief, 36, 6, (u, v) => {
          const a = u * 2 * pi,
            b = 0.242 + 0.079 * v * v + 0.018 * Math.cos(a * 9)
          return [
            sx + b * Math.sin(a),
            4.64 + v * 0.438,
            sz + b * Math.cos(a),
            ...picture(1719 + 51 * Math.abs(((u * 4) % 2) - 1), 699 - 42 * v),
          ]
        })
        box(h, sx, 5.113, sz, 0.677, 0.084, 0.661, cream)
      }
    box(h, x, 5.418, axis, 1.387, 0.542, 1.495, plaster)
    for (const [y, w, d] of [
      [5.192, 1.47, 1.59],
      [5.32, 1.415, 1.55],
      [5.587, 1.56, 1.645],
      [5.702, 1.655, 1.8],
    ]) {
      box(h, x, y, axis, w, 0.068, d, cream)
    }
    box(h, x + 1.36 * side, 5.41, axis, 1.95, 0.606, 1.44, plaster)
  }
  vault(h, stone, relief, 0, 28.99, 3.38, 1.56, 5.746, 2.792, [])
  for (const side of [-1, 1]) {
    surface(h, stone, 52, 2, (u, v) => {
      const a = (u - 0.5) * pi
      return [
        3.39 * Math.sin(a),
        5.746 + (1 - v) * 2.786 * Math.cos(a) + v * 3.819,
        axis + side * 0.779,
        u,
        v,
      ]
    })
    surface(h, stone, 48, 6, (u, v) => {
      const a = (u - 0.5) * pi
      return [
        (3.329 + 0.101 * v) * Math.sin(a),
        5.746 + (2.785 + 0.105 * v) * Math.cos(a),
        axis + side * (0.806 + 0.012 * Math.cos(4 * pi * v)),
        u,
        v,
      ]
    })
  }
}
// 2015 frontal plate by Tangopaso. Coordinates refer to a half-resolution
// measuring grid. Use the whole 2112 × 2816 original for the texture.
function chimneypiece(h, stone, tex) {
  const face = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { plate: { value: tex('/rooms/caryChimney348.jpg', 2816) } },
    vertexShader: `
      varying vec2 st;varying vec3 pos,n;
      void main(){
        st=uv;
        pos=position;
        n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D plate;
      varying vec2 st;varying vec3 pos,n;
      void main(){
        vec3 c=texture2D(plate,st).rgb;
        vec3 N=normalize(n);
        float s=abs(pos.x);
        float ambient=.80+.11*smoothstep(.2,3.,pos.y)-.16*smoothstep(1.55,1.97,s);
        float grazing=dot(N,normalize(vec3(.66,.45,-.64)));
        float uplight=exp(-pow(abs(2.13-s)*1.25,2.)-pow(abs(pos.y-5.86)*.79,2.));
        c*=vec3(1.04,.961,.844)*ambient*(.87+.19*grazing);
        c+=vec3(.47,.262,.091)*uplight;
        c*=.56+.44*smoothstep(0.,.46,pos.y);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  const frame = (width, height, depth, x, y, z) =>
    add(h, new T.BoxGeometry(width, height, depth), stone, x, y, z)
  // Define the two reveals, the lintel and the recessed iron back separately.
  // The photograph looks south, so its horizontal axis runs westwards.
  function panel(l, b, r, t, z, s1, t1, s2, t2, mod = () => 0, n = 1, m = 1) {
    surface(h, face, n, m, (u, v) => [
      l + (r - l) * u,
      b + (t - b) * v,
      z - mod(u, v),
      (s1 + (s2 - s1) * u) / 1056,
      1 - (t1 + (t2 - t1) * v) / 1408,
    ])
  }
  panel(
    0.98,
    0.022,
    -0.98,
    1.651,
    38.14,
    389,
    1267,
    657,
    1042,
    (u, v) => 0.026 * Math.sin(pi * u) * Math.sin(pi * v),
    22,
    22,
  )
  for (const side of [-1, 1]) {
    const a = side > 0 ? 313 : 724,
      b = side > 0 ? 389 : 657
    surface(h, face, 4, 3, (u, v) => [
      side * (1.086 - 0.108 * u),
      0.02 + v * 1.63,
      37.54 + u * 0.61,
      (a + (b - a) * u) / 1056,
      1 - ((1 - u) * (1342 - 328 * v) + u * (1267 - 225 * v)) / 1408,
    ])
    frame(0.87, 2.413, 0.482, side * 1.507, 1.219, 37.826)
    frame(0.54, 0.169, 0.719, side * 1.654, 0.104, 37.698)
    const rib = (u, v) => 0.016 + 0.067 * Math.sin(u * pi) ** 0.36 + 0.014 * Math.sin(u * 15 * pi)
    panel(
      side * 1.069,
      0.018,
      side * 1.899,
      2.065,
      37.56,
      side > 0 ? 311 : 727,
      1362,
      side > 0 ? 156 : 884,
      953,
      rib,
      50,
      3,
    )
    panel(
      side * 1.363,
      0.027,
      side * 1.948,
      0.351,
      37.328,
      side > 0 ? 253 : 780,
      1362,
      side > 0 ? 142 : 899,
      1293,
    )
  }
  frame(2.23, 0.818, 0.54, 0, 2.044, 37.839)
  panel(1.147, 1.647, -1.147, 2.066, 37.526, 301, 1013, 742, 950)
  panel(1.888, 2.062, -1.888, 2.418, 37.453, 174, 954, 872, 896)
  for (const [y, w, d, t] of [
    [2.071, 3.84, 0.76, 0.046],
    [2.394, 3.89, 0.786, 0.048],
    [2.466, 3.974, 0.902, 0.082],
    [2.522, 4.036, 0.96, 0.046],
  ]) {
    frame(w, t, d, 0, y, 38.254 - d / 2)
  }
  panel(1.986, 2.395, -1.986, 2.548, 37.272, 150, 900, 892, 858)
  // The outer wreath and the two figures protrude, while the field above
  // the eagle rolls back into a half dome. Account for keystone distortion.
  const bump = (a, b) => Math.exp(-a * a - b * b)
  surface(h, face, 146, 168, (u, v) => {
    const x = 1.975 * (1 - 2 * u),
      k = Math.abs(x),
      top = Math.sqrt(Math.max(0, 1 - (x / 1.975) ** 2))
    const y = 2.54 + v * (3.65 + 1.986 * top),
      scale = 192.6 - 4.42 * (y - 2.54)
    const t = 858 - (y - 2.54) * scale
    const s = 519 - x * scale
    const statue =
      0.31 * bump((k - 1.36) / 0.334, (y - 4.08) / 1.58) + 0.19 * bump((k - 1.39) / 0.178, (y - 5.47) / 0.245)
    const shield = 0.216 * bump(x / 0.86, (y - 3.58) / 1.102) + 0.074 * bump(x / 0.23, (y - 5.96) / 0.591)
    const frame = 0.101 * bump((k - 1.828) / 0.125, 0)
    const recess = 0.162 * bump(x / 1.027, (y - 6.5) / 0.768)
    return [x, y, 37.905 - statue - shield - frame + recess, s / 1056, 1 - Math.max(2, t) / 1408]
  })
  // The original close-up cuts across the crown of the shell. Span the
  // upper arc using corresponding radii from the 2019 side view.
  const crown = new T.ShaderMaterial({
    uniforms: { cap: { value: tex('/rooms/caryHearth348.jpg', 2048) } },
    side: T.DoubleSide,
    vertexShader: `varying vec2 st; varying vec3 p;
    void main(){
      p=position; st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `uniform sampler2D cap; varying vec2 st; varying vec3 p;
    void main(){
      vec3 c=texture2D(cap,st).rgb;
      float light=exp(-pow(abs(p.y-6.14)*.938,2.))*smoothstep(1.1,2.,abs(p.x));
      vec3 value=vec3(1.,.901,.77)*(.086+.89*dot(c,vec3(.21,.72,.07)))+light*vec3(.25,.134,.044);
      gl_FragColor=vec4(value,1.);
      #include <colorspace_fragment>
    }`,
  })
  surface(h, crown, 104, 37, (u, v) => {
    const a = (u - 0.5) * pi,
      r = 1.02 + 0.976 * v
    return [
      -r * Math.sin(a),
      6.126 + r * Math.cos(a),
      37.746 + 0.095 * (1 - v),
      0.439 + 0.106 * r * Math.sin(a),
      1 - (0.375 - 0.056 * r * Math.cos(a) + 0.007 * r * Math.sin(a)),
    ]
  })
  for (let j = 0; j < 3; j++) {
    surface(h, stone, 84, 6, (u, v) => {
      const a = pi * (u - 0.5),
        r = 1.985 + 0.072 * (v + j)
      return [r * Math.sin(a), 6.18 + r * Math.cos(a), 37.736 - 0.042 * Math.sin(pi * v) - j * 0.039, u, v]
    })
  }
  // Upper lining and side walls follow the outline of 0_10. The west
  // opening continues into 346 and must remain open below its lintel.
  for (const [left, right] of [
    [-10.1, -5.34],
    [-2.854, 6.32],
  ])
    add(h, plane(right - left, 9.69), stone, (left + right) / 2, 4.845, 38.222, pi)
  add(h, plane(2.514, 5.562), stone, -4.1, 6.914, 38.222, pi)
  for (const [side, x] of [
    [1, 6.29],
    [-1, -10.064],
  ]) {
    add(h, plane(8.02, 9.72), stone, x, 4.86, 34.32, (-side * pi) / 2)
    const near = side < 0 ? -3.738 : 3.738
    add(h, plane(Math.abs(x - near), 9.62), stone, (x + near) / 2, 4.81, 30.422)
  }
  for (const jamb of [-5.409, -2.783]) frame(0.135, 4.133, 0.151, jamb, 2.067, 38.128)
  frame(2.88, 0.174, 0.223, -4.096, 4.205, 38.119)
  frame(2.963, 0.066, 0.316, -4.096, 4.324, 38.084)
  // Fluted engaged columns flank each side of the chimneypiece.
  for (const x of backColumns) {
    const z = 37.835
    frame(0.68, 0.602, 0.822, x, 0.317, z)
    turned(
      h,
      stone,
      x,
      z,
      [
        [0.354, 0.607],
        [0.36, 0.679],
        [0.301, 0.73],
        [0.307, 0.798],
        [0.27, 0.838],
        [0.248, 4.665],
        [0.278, 4.721],
        [0.244, 4.778],
        [0.329, 5.11, 0.023],
      ],
      48,
      12,
    )
    surface(h, stone, 96, 2, (u, v) => {
      const a = u * 2 * pi,
        r = 0.284 - 0.024 * v + 0.012 * Math.cos(24 * a)
      return [x + r * Math.sin(a), 0.822 + 3.872 * v, z + r * Math.cos(a), u, v]
    })
    for (const [w, y, t] of [
      [0.73, 5.162, 0.134],
      [0.695, 5.443, 0.44],
      [0.839, 5.744, 0.16],
    ])
      frame(w, t, 0.838, x, y, z)
  }
  for (const side of [-1, 1]) {
    for (const [y, w, t] of [
      [5.216, 3.93, 0.071],
      [5.43, 3.848, 0.381],
      [5.676, 4.054, 0.134],
      [5.798, 4.184, 0.073],
    ])
      frame(w, t, 0.805, 4.229 * side, y, 37.829)
    for (const y of [5.285, 5.534, 5.613, 5.693]) {
      box(h, 4.229 * side, y, 37.402, 3.962, 0.031, 0.061, cream)
    }
    for (let k = 0; k < 35; k++) {
      box(h, side * (2.327 + k * 0.111), 5.624, 37.36, 0.059, 0.074, 0.087, plaster)
    }
    for (const z of [30.63, 37.314]) {
      box(h, side * 2.78, 5.771, z, 0.478, 0.062, 0.567, plaster)
      for (const x of [2.68, 2.864]) {
        box(h, side * x, 5.846, z, 0.158, 0.135, 0.23, 0x5d5143)
        box(h, side * x, 5.9, z - 0.107, 0.096, 0.075, 0.038, 0xffedba)
      }
    }
  }
  return [face, crown]
}

function plinths(h, stone) {
  for (const [x, z, a, b] of southRails) {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) post(h, x + a * side, 0.267, z + b * end, 0.012, 0.528, bronze)
      box(h, x + a * side, 0.533, z, 0.02, 0.019, 2 * b, bronze)
      box(h, x, 0.533, z + b * side, 2 * a, 0.019, 0.02, bronze)
    }
  }
  // The marble pedestal of MR 122 in the 2019 view has an oval return
  // and two steps. Preserve the black socle in the sculpture plate.
  const [cx, cz, top] = plinthSites[1651]
  const base = turned(
    h,
    stone,
    0,
    0,
    [
      [0.444, 0.02],
      [0.444, 0.087],
      [0.41, 0.101],
      [0.408, 0.13],
      [0.376, 0.159],
      [0.361, 0.723],
      [0.406, 0.759],
      [0.412, 0.79],
      [0.444, 0.854],
      [0.444, top],
      [0.002, top],
    ],
    72,
  )
  base.scale.x = 1.5
  base.position.set(cx, 0, cz)
  const socle = turned(
    h,
    mat({ color: 0x302822 }),
    0,
    0,
    [
      [0.329, top - 0.057],
      [0.354, top - 0.023],
      [0.358, top + 0.009],
      [0.345, top + 0.024],
      [0.002, top + 0.024],
    ],
    72,
  )
  socle.scale.x = 1.54
  socle.position.set(cx, 0, cz)
  for (const [id, [x, z, t, , , w, d]] of Object.entries(plinthSites)) {
    if (id === '1651') continue
    add(h, new T.BoxGeometry(w, t - 0.027, d), stone, x, (t + 0.026) * 0.5, z)
    box(h, x, 0.033, z, w - 0.032, 0.031, d - 0.028, bronze)
    if (id === '1634') box(h, x, t - 0.113, z + d / 2 + 0.008, 0.27, 0.095, 0.025, cream)
    else box(h, x + w / 2 + 0.013, t - 0.113, z, 0.025, 0.102, 0.29, cream)
  }

  for (const [x, z, w, d, t] of [
    [4.36, 8.68, 0.74, 0.84, 0.812],
    [4.21, 10.73, 0.74, 0.84, 0.791],
    [0, 14.6, 1.648, 1.393, 0.68],
    [-3.99, 17.17, 1.05, 1.023, 0.56],
  ]) {
    add(h, new T.BoxGeometry(w, t - 0.064, d), stone, x, t * 0.5 + 0.015, z)
    add(h, new T.BoxGeometry(w + 0.018, 0.036, d + 0.016), stone, x, t - 0.018, z)
    box(h, x, 0.041, z, w - 0.043, 0.04, d - 0.043, bronze)
    box(h, x, t - 0.119, z + d * 0.5 + 0.011, 0.34, 0.086, 0.023, cream)
  }
  turned(h, stone, -2.55, 5.91, [
    [0.467, 0.019],
    [0.468, 0.096],
    [0.312, 0.14],
    [0.312, 0.812],
    [0.468, 0.845],
    [0.475, 0.91],
    [0.002, 0.91],
  ])
  for (const side of [-1, 1]) {
    const z = 14.6 + side * 1.14,
      x = side * 1.4
    for (const a of [-1.4, 0, 1.4]) post(h, a, 0.264, z, 0.011, 0.528, bronze)
    box(h, 0, 0.531, z, 2.82, 0.019, 0.021, 0x332b26)
    box(h, x, 0.531, 14.6, 0.021, 0.019, 2.28, 0x332b26)
  }
}
export function caryatidsRoom(scene, cuts, tex) {
  const h = group(scene, origin[0], 0, origin[1])
  const grain = tex('/textures/plaster.jpg')
  const floor = stoneMaterial(grain, true),
    stone = stoneMaterial(grain, false)
  const tribune = mat({
    map: tex('/rooms/tribune348.jpg', 2440),
    side: T.DoubleSide,
  })
  const relief = mat({ map: tex('/rooms/cary348.jpg'), side: T.DoubleSide })
  const paving = (x, z, w, d) => {
    add(h, plane(w, d), floor, x, 0.018, z).rotation.x = -pi / 2
  }
  paving(0, length / 2, 12.725, length)
  paving(0, 29.77, 7.49, 1.04)
  paving(-1.885, 34.32, 16.49, 8.06)
  for (const side of [-1, 1]) {
    add(h, plane(length, 9.63), stone, side * 6.281, 4.815, length / 2, (-side * pi) / 2)
    box(h, side * 6.226, 0.235, length / 2, 0.135, 0.423, length, plaster)
    for (const z of crossArches) pilaster(h, stone, relief, 5.86 * side, z)
  }
  vault(h, stone, relief, 0, 0, half, length, 5.746, 3.881, crossArches)
  // The south tribunal widens towards the west. Keep its opening towards
  // room 346 clear of the colonnettes and the extrados of the main vault.
  vault(h, stone, relief, 0, 30.29, 3.46, 8.06, 5.746, 2.994, [])
  for (const z of [30.92, 37.24])
    for (let j = 0; j < 3; j++)
      surface(h, stone, 60, 4, (u, v) => {
        const a = (u - 0.5) * pi,
          dr = 0.104 + 0.022 * Math.cos(v * pi)
        return [(3.46 - dr) * Math.sin(a), 5.746 + (2.994 - dr) * Math.cos(a), z + (j + v) * 0.082, u, v]
      })
  for (const side of [-1, 1]) {
    const w = side === 1 ? 2.97 : 6.738
    const x = side * (3.425 + w / 2)
    add(h, plane(w, 8.01), stone, x, 5.75, 34.335).rotation.x = pi / 2
    add(h, plane(8.04, 3.18), stone, side * 3.454, 7.32, 34.32, pi / 2)
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 3; i++) {
        const xx = x + (side * (i - 1) * w) / 3,
          zz = 30.942 + j * 1.139
        for (const [a, b, t] of [
          [0.031, 0.018, 0.065],
          [0.075, 0.051, 0.031],
        ]) {
          add(h, new T.BoxGeometry(w / 3 - a, t, 1.1 - a), stone, xx, 5.705 - b, zz)
        }
      }
  }
  for (const [a, b] of [
    [-6.31, -2.745],
    [0.174, 6.32],
  ])
    add(h, plane(b - a, 9.69), stone, (a + b) / 2, 4.845, 0.114)
  add(h, plane(11.29, 4.13), stone, 0, 7.557, 1.06)
  musicians(h, stone, tribune)
  tribunal(h, stone, relief)
  const fireplace = chimneypiece(h, stone, tex)
  plinths(h, stone)
  for (const [x, z, w, d] of obstacles) cuts.push([x + origin[0], z + origin[1], w, d])
  batch(scene, [stone, relief, tribune, ...fireplace])
}
// Profiles of the Pentelic krater and the two porphyry drums. The last
// component in each row is the ordinate in the catalogue photograph.
const krater = [
  [0.001, 0, 0.96],
  [0.35, 0, 0.96],
  [0.392, 0.036, 0.924],
  [0.39, 0.082, 0.907],
  [0.254, 0.126, 0.88],
  [0.182, 0.2, 0.835],
  [0.15, 0.286, 0.797],
  [0.151, 0.36, 0.777],
  [0.25, 0.399, 0.747],
  [0.285, 0.425, 0.732],
  [0.244, 0.481, 0.715],
  [0.161, 0.516, 0.687],
  [0.155, 0.548, 0.674],
  [0.224, 0.566, 0.653],
  [0.348, 0.635, 0.602],
  [0.463, 0.783, 0.542],
  [0.49, 0.846, 0.514],
  [0.45, 0.89, 0.499],
  [0.426, 1.042, 0.415],
  [0.425, 1.24, 0.332],
  [0.47, 1.474, 0.2],
  [0.51, 1.554, 0.158],
  [0.62, 1.59, 0.12],
  [0.681, 1.613, 0.098],
  [0.695, 1.64, 0.093],
  [0.7, 1.678, 0.083],
  [0.689, 1.73, 0.06],
  [0.652, 1.75, 0.042],
  [0.619, 1.742, 0.05],
  [0.59, 1.69, 0.067],
  [0.416, 1.54, 0.136],
  [0.353, 1.1, 0.148],
  [0.001, 1.02, 0.153],
]
function porphyry(w) {
  const r = w.width / 2
  return [
    [0.003, 0, 0.933],
    [0.88, 0, 0.925],
    [0.99, 0.036, 0.91],
    [1, 0.069, 0.883],
    [0.967, 0.093, 0.866],
    [0.922, 0.123, 0.841],
    [0.866, 0.132, 0.837],
    [0.853, 0.146, 0.824],
    [0.849, 0.82, 0.224],
    [0.882, 0.838, 0.212],
    [0.911, 0.86, 0.191],
    [0.926, 0.895, 0.165],
    [0.987, 0.92, 0.153],
    [1, 0.953, 0.121],
    [0.969, 0.993, 0.103],
    [0.924, 1, 0.086],
    [0.001, 1, 0.086],
  ].map(([a, b, c]) => [r * a, w.height * b, c])
}
export function caryatidObject(scene, w, tex) {
  if (!w.diameter) return sculptureMesh(scene, w, tex)
  const bowl = w.id === 1627
  const profile = bowl ? krater : porphyry(w)
  const image = tex('/art/' + w.id + 's.jpg', 1024)
  const shader = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      face: { value: image },
      reverse: {
        value: bowl ? tex('/views/' + w.ark + '-3.jpg', 1024) : image,
      },
    },
    vertexShader: `
   varying vec2 coord;varying vec3 n,ray;
   void main(){
    coord=uv;n=normal;
    ray=(vec4(cameraPosition-(modelMatrix*vec4(position,1.)).xyz,0.)*modelMatrix).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   uniform sampler2D face,reverse;
   varying vec2 coord;varying vec3 n,ray;
   void main(){
    vec3 normalDir=normalize(n);
    vec3 c=texture2D(face,coord).rgb;
    ${
      bowl
        ? `
    vec3 b=texture2D(reverse,vec2(.5-.988*(coord.x-.5),.027+.861*coord.y)).rgb;
    c=mix(c,b,smoothstep(.03,.30,-normalDir.z));
    if(normalDir.y<-.7)c*=.69;
    c=max(vec3(.205,.164,.113),c);
    `
        : `
    float fleck=fract(sin(dot(floor(coord*1350.),vec2(11.04,13.8)))*5188.);
    c+=.071*smoothstep(.953,1.,fleck);
    `
    }
    float rim=pow(1.-abs(dot(normalDir,normalize(ray))),3.);
    gl_FragColor=vec4(c*(.82+.26*normalDir.y+.13*normalDir.x)+vec3(.065,.054,.048)*rim,1.);
    #include <colorspace_fragment>
   }`,
  })
  const mesh = surface(scene, shader, bowl ? 144 : 72, profile.length - 1, (u, v, j) => {
    const [r, h, t] = profile[j],
      a = 2 * pi * u
    const lip = j >= 23 && j <= 27
    const flutes = bowl
      ? j >= 13 && j <= 16
        ? 0.011 * Math.cos(a * 36)
        : lip
          ? 0.005 * Math.cos(a * 72)
          : 0
      : 0
    const b = r + flutes
    return [
      b * Math.sin(a),
      h,
      b * Math.cos(a),
      0.5 + (b / w.width) * Math.sin(a) * (bowl ? 0.777 : 0.809),
      1 - t,
    ]
  })
  mesh.position.set(w.x, w.y - w.height / 2, w.z)
  mesh.rotation.y = w.angle
  mesh.userData.art = w.id
  return mesh
}
