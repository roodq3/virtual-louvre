import melos from '../rooms/melos/melosProfiles.json' with { type: 'json' }
import apulia from '../rooms/apulia/apuliaProfiles.json' with { type: 'json' }
import monuments from '../rooms/monuments/monumentProfiles.json' with { type: 'json' }
import cary from '../rooms/caryatids/caryProfiles.json' with { type: 'json' }
import lower from '../rooms/lower/lowerProfiles.json' with { type: 'json' }
import michel from '../rooms/michel/michelProfiles.json' with { type: 'json' }
import roman from '../rooms/manege/manegeProfiles.json' with { type: 'json' }
import athena from '../rooms/athena/athenaProfiles.json' with { type: 'json' }
import * as T from 'three'
import { add } from '../core/scene.js'
import scans from './bronzeProfiles.json' with { type: 'json' }

// Horizontal silhouettes sampled from the original catalogue photographs.
// Two depth limits, optional reverse limits, then pairs of left/right edges
// in the frontal plate. Multiple intervals preserve openings under arms.
function volume(w, { profiles, plates }) {
  const [front, side, back] = plates,
    width = w.id === 1552 ? w.width : w.fw,
    height = w.id === 1418 || w.id === 1552 ? w.height : w.id === 1680 ? w.fh - 0.105 : w.fh,
    depth = w.depth
  const rows = profiles.length,
    cols = Math.round(
      Math.min(
        w.athena || w.melos ? 122 : w.monument ? 124 : 94,
        Math.max(33, (0.78 * rows * width) / height),
      ),
    )
  const low = back ? 4 : 2,
    flat = [
      1407, 1409, 1416, 1417, 1420, 1459, 1460, 1462, 1463, 1464, 1465, 1483, 1497, 1498, 1499, 1500, 1507,
      1517, 1552, 1564,
    ].includes(w.id)
  const indices = [],
    xyz = [],
    uv = [],
    sides = [],
    backs = [],
    edge = new Map()
  const uvAt = ([, x, y, s, t], u, v) => [x + s * u, 1 - y - t * v]
  function connect(a, b, c) {
    if (a < 0 || b < 0 || c < 0) return
    indices.push(a, b, c, c + 1, b + 1, a + 1)
    for (const [i, j] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      if (!edge.delete(j * 65536 + i)) edge.set(i * 65536 + j, [i, j])
    }
  }
  let prev
  for (let j = 0; j < rows; j++) {
    const limits = profiles[j],
      v = (j + 0.5) / rows,
      xMin = limits[low] / 255,
      xMax = limits.at(-1) / 255
    const col = new Int32Array(cols).fill(-1)
    const flip = [
      1405, 1410, 1411, 1412, 1413, 1419, 1485, 1551, 1554, 1652, 1634, 1646, 1678, 1692, 1728, 1732, 114,
    ].includes(w.id)
    let near = limits[0] / 255,
      far = limits[1] / 255
    if (flip) [near, far] = [1 - far, 1 - near]
    // The draped Venus has frontal plates only. Progressively narrow the
    // section at her neck, ankles and waist, keeping the plinth separate.
    const mid = (near + far) / 2 + (w.id === 1424 ? 0.083 * Math.exp(-85 * (v - 0.135) ** 2) : 0)
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols
      let k = low
      while (k < limits.length && limits[k + 1] < 255 * u) k += 2
      if (k >= limits.length || u * 255 < limits[k]) continue
      const local = (255 * u - limits[k]) / (limits[k + 1] - limits[k])
      const center = (u - xMin) / (xMax - xMin)
      const radial = (t) => Math.sqrt(Math.max(0, 4 * t * (1 - t)))
      const radius = flat
        ? 0.475 + 0.024 * radial(local)
        : 0.5 * radial(local) * (0.09 + 0.91 * radial(center) ** 0.28)
      let spread =
        side || w.athena || w.melos
          ? far - near
          : w.manege
            ? Math.min(1, (((xMax - xMin) * width) / depth) * 0.795) * (0.81 + 0.182 * Math.sin(Math.PI * v))
            : flat
              ? 1
              : Math.min(1, 0.94 * Math.sqrt(xMax - xMin) + 0.16) *
                (0.32 + 0.68 * Math.sin(Math.PI * v) ** 0.27)
      if (
        (w.manege || w.michel || w.lower || w.athena || w.melos || w.apulia || w.monument || w.caryatid) &&
        !w.pair
      ) {
        // Avoid extruding a thin wrist to the depth of the torso beside it.
        const fraction = (limits[k + 1] - limits[k]) / 255
        const localDepth = (fraction * width) / depth
        if (limits.length > low + 2) spread *= Math.min(1, 0.36 + 0.88 * localDepth)
      }
      col[i] = xyz.length / 3
      for (const sign of [1, -1]) {
        // MR 152 has no orthogonal plate. Separate the forward leg and
        // the deer behind it and taper the raised arm independently.
        const stride = w.id === 1625 && v < 0.95
        const offset = stride
          ? v > 0.53
            ? u < 0.29
              ? -0.135
              : u < 0.54
                ? 0.136
                : -0.13
            : u < 0.27
              ? 0.11
              : 0
          : 0
        const thickness = stride
          ? Math.min(spread, 0.25 + 0.27 * radial(center))
          : w.id === 1646
            ? Math.min(spread, 0.243 + 0.5 * radial(local) * Math.exp(-10 * (u - 0.553) ** 2))
            : w.id === 1651 && v > 0.55 && v < 0.903
              ? Math.min(spread, 0.452)
              : spread
        // The shallow fragment on its support projects forward below the knees.
        // LL 415 has a tail and separate legs on either side of the flank.
        const tail = w.id === 1680 && v > 0.39 && v < 0.721 && u > 0.87
        const seated = w.id === 1678 && v > 0.66
        const walkingLion = w.id === 1680
        const leg = walkingLion && u > 0.56 ? T.MathUtils.smoothstep(v, 0.558, 0.717) : 0
        // Soften the depth break between the applied face and the neck.
        const jug = w.id === 1692
        const centreZ = walkingLion ? (mid - 0.5) * 0.46 + 0.5 : jug ? 0.5 + 0.46 * (mid - 0.5) : mid
        let d =
          centreZ +
          offset +
          (tail ? -0.084 : leg * (u > 0.82 ? 0.087 : -0.122)) +
          sign *
            radius *
            (jug ? thickness * (0.91 - 0.19 * Math.exp(-240 * (v - 0.672) ** 2)) : thickness) *
            (tail ? 0.24 : seated ? 0.775 : 1 - 0.48 * leg)
        if (w.id === 1731) {
          // The lateral outline follows the raised elbow and hand, not
          // the chest. Model those contours independently of the trunk.
          const ramp = T.MathUtils.smoothstep
          const head = 1 - ramp(v, 0.145, 0.208)
          const neck = Math.exp(-((v - 0.168) ** 2) / 0.0011)
          const depthLine = 0.296 - 0.062 * ramp(v, 0.17, 0.38) + 0.046 * ramp(v, 0.59, 0.93)
          const forward = ramp(0.405 - u, 0, 0.36) * ramp(v, 0.24, 0.352) * (1 - ramp(v, 0.408, 0.467))
          const raised = ramp(u, 0.707, 0.897) * (1 - ramp(v, 0.238, 0.283))
          const shoulder = ramp(0.241 - v, 0, 0.069)
          const thick =
            (0.409 - 0.123 * head - 0.102 * neck + 0.097 * ramp(v, 0.712, 1)) *
            (1 - 0.835 * forward) *
            (1 - 0.755 * raised)
          const mantle = Math.max(0, 1 - ((u - 0.526) / (0.222 - 0.103 * head)) ** 2)
          const radiusAt = 0.5 * Math.sqrt(mantle)
          const reach = Math.max(forward, raised)
          const blend = reach + 0.13 * (1 - reach) * (1 - shoulder)
          d =
            depthLine +
            0.067 * head +
            0.589 * forward +
            0.035 * raised +
            sign * thick * (radiusAt * (1 - blend) + radius * blend)
        }
        xyz.push((u - 0.5) * width, (0.5 - v) * height, (d - 0.5) * depth)
        const faceX = w.apulia
          ? u * 0.9 + (0.1 * (limits[k] + limits[k + 1])) / 510
          : w.monument || w.athena || w.melos
            ? u * 0.96 + (0.04 * (limits[k] + limits[k + 1])) / 510
            : u
        uv.push(...uvAt(front, faceX, v))
        // Keep bilinear footprints away from the dark background of the
        // profile plate at the shoulders and in the concave folds.
        const projected =
          w.id === 1731
            ? Math.max(near + 0.01, Math.min(far - 0.01, d))
            : w.athena || w.melos || w.monument || w.apulia
              ? 0.9 * d + 0.1 * mid
              : d
        const sideX = flip ? 1 - projected : projected
        sides.push(...(side ? uvAt(side, Math.min(0.996, Math.max(0.004, sideX)), v) : uvAt(front, u, v)))
        backs.push(
          ...(back
            ? uvAt(
                back,
                (limits[2] + (limits[3] - limits[2]) * (1 - center)) / 255,
                w.id === 1678 ? Math.min(0.994, v / 0.665) : v,
              )
            : uvAt(front, u, v)),
        )
      }
    }
    if (j)
      for (let i = 1; i < cols; i++) {
        const a = prev[i - 1],
          b = prev[i],
          c = col[i],
          d = col[i - 1]
        if (a < 0 || c < 0) {
          connect(a, d, b)
          connect(b, d, c)
        } else {
          connect(a, d, c)
          connect(a, c, b)
        }
      }
    prev = col
  }
  for (const [a, b] of edge.values()) indices.push(a, b + 1, b, a, a + 1, b + 1)
  const g = new T.BufferGeometry()
  for (const [name, v] of [
    ['position', xyz],
    ['uv', uv],
    ['sideCoord', sides],
    ['reverseCoord', backs],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(v, name === 'position' ? 3 : 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function sculptureMesh(scene, w, texture) {
  const data = w.melos
      ? melos[w.id]
      : w.athena
        ? athena[w.id]
        : w.apulia
          ? apulia[w.id]
          : w.monument
            ? monuments[w.id]
            : w.caryatid
              ? cary[w.id]
              : w.lower
                ? lower[w.id]
                : w.michel
                  ? michel[w.id]
                  : w.manege
                    ? roman[w.id]
                    : scans[w.id],
    [front, side, back] = data.plates
  const photo = (p) =>
    texture(
      p[0] || (w.michel && w.id < 303) ? '/views/' + w.ark + '-' + p[0] + '.jpg' : '/art/' + w.id + 's.jpg',
      w.height > 0.6 ? 960 : 640,
    )
  const face = photo(front)
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      face: { value: face },
      profile: { value: side ? photo(side) : face },
      reverse: { value: back ? photo(back) : face },
      contrast: {
        value:
          w.id === 1652
            ? 1.34
            : w.id === 302
              ? 1.43
              : w.id === 1437
                ? 1.64
                : w.id === 1423
                  ? 1.86
                  : w.id === 1429
                    ? 1.39
                    : w.id === 1419
                      ? 1.45
                      : w.id === 1411
                        ? 1.19
                        : 1,
      },
      melos: { value: w.melos ? w.id : 0 },
      athena: { value: w.athena ? w.id : 0 },
      approach: { value: w.id === 1556 ? photo([0]) : face },
      ceramic: { value: w.apulia ? 1 : 0 },
      attic: { value: w.monument ? w.id : 0 },
      gallery: { value: w.id === 1638 ? 2 : w.caryatid || w.monument ? 1 : 0 },
      rider: { value: w.id === 1556 ? 1 : 0 },
      sided: { value: side ? 1 : 0 },
      backed: { value: back ? 1 : 0 },
      ivory: { value: w.id === 1424 ? 1 : 0 },
      marble: {
        value: w.monument
          ? 1
          : [1628, 1634, 1638, 1650, 1651, 1658].includes(w.id)
            ? 1
            : w.id === 1481
              ? 2
              : [1423, 1427, 1485].includes(w.id)
                ? 1
                : 0,
      },
    },
    vertexShader: `
  attribute vec2 sideCoord,reverseCoord;
  varying vec2 a,b,c;
  varying vec3 n,r,local;
  void main(){
   local=position; a=uv; b=sideCoord; c=reverseCoord;
   n=normal;
   r=(vec4(cameraPosition-(modelMatrix*vec4(position,1.)).xyz,0.)*modelMatrix).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
    fragmentShader: `
  varying vec2 a,b,c; varying vec3 n,r,local;
  uniform sampler2D face,profile,reverse,approach; uniform float melos,athena,ceramic,attic,gallery,rider,sided,backed,contrast,marble,ivory;
  void main(){
   vec3 ray=normalize(r), N=normalize(n+vec3(.00001));
   float back=smoothstep(-.04,.28,-ray.z);
   float oblique=smoothstep(.51,.96,abs(ray.x)*.78+.22*abs(N.x));
   // Plate 2 of RF 2008.01 is a rear view down the axis of the
   // donkey. Restrict it to that end of the mount.
   if(rider>.5&&ray.x<0.) oblique=0.;
   vec3 surface=mix(texture2D(face,a).rgb,texture2D(reverse,c).rgb,back);
   if(marble>1.5){surface=mix(surface,texture2D(profile,b).rgb*vec3(3.6,2.39,1.83),oblique);}else if(marble>.5){
    vec3 stone=vec3(1.04,.964,.83);
    float daylight=dot(texture2D(profile,b).rgb,vec3(.22,.72,.06));
    vec3 sideTint=stone*(.159+.886*daylight);
    surface=mix(surface,sideTint,smoothstep(.32,.758,abs(ray.x)));
    surface=mix(surface,surface.r*stone,.47);
   }else surface=mix(surface,texture2D(profile,b).rgb,sided*oblique);
   if(rider>.5&&ray.x<-.32){
     // The front three-quarter plate resolves the rider's face and
     // blessing hand, absent in the straight side profile.
     vec3 p=local/vec3(1.2,1.35,.41);
     float x=p.x+.5,v=.5-p.y;
     vec2 q=vec2(.623+.755*(x-.584)+.298*p.z,.082+.878*v);
     float muzzle=1.-smoothstep(.138,.345,x);
     q.x=mix(q.x,.213+.555*(x-.055)+.19*p.z,muzzle);
     q.y=mix(q.y,.314+.9*(v-.3),muzzle);
     vec3 pigment=texture2D(approach,vec2(q.x,1.-q.y)).rgb;
     float paint=1.-smoothstep(.26,.52,min(pigment.b,pigment.g));
     float weight=smoothstep(.32,.714,-ray.x)*(1.-smoothstep(.61,.78,v));
     surface=mix(surface,pigment,weight*paint);
   }
   if(ivory>.5)surface=mix(surface,vec3(.757,.61,.409)*(.79+.31*N.y),smoothstep(.37,.96,abs(ray.x)));
   if(attic>0.){
    // Bias colour toward the plate most nearly normal to the eye.
    // At very oblique angles use the measured side profile. The plate
    // of the lion is from the tail, so its head stays on the frontal plate.
    vec3 warm=vec3(1.,.848,.675);
    float turn=smoothstep(.51,.908,abs(ray.x));
    if(attic>1679.5)turn*=smoothstep(-.17,.18,local.x);
    vec3 front=texture2D(face,a).rgb;
    vec3 reverseTone=texture2D(reverse,c).rgb;
    float rear=back*backed;
    if(abs(attic-1678.)<.1)rear*=smoothstep(-.35,-.18,local.y);
    vec3 base=mix(front,reverseTone,rear);
    float d=dot(texture2D(profile,b).rgb,vec3(.24,.62,.14));
    d=.076+.88*d;
    vec3 side=mix(d*warm,base,.12);
    surface=mix(base,side,turn);
    surface+=warm*.128*(1.-smoothstep(.0,.16,surface.g));
    if(abs(attic-1677.)<.1)surface=surface*vec3(1.05,.935,.814)+.048*warm;
    if(abs(attic-1678.)<.1)surface*=vec3(.864,.773,.656);
   }
   float f=.806+.19*N.y+.16*abs(N.z)+.085*N.x;
   if(gallery>.5){
      surface=gallery>1.5 ? .089+.713*sqrt(surface) : max(surface,vec3(.068,.052,.042));
      float tone=dot(surface,vec3(.23,.68,.09));
      surface=mix(surface,tone*vec3(1.087,.992,.84),.43);
      f=.887+.091*N.y+.092*abs(N.z)+.038*N.x;
   }
   if(attic>0.){
     f=.86+.108*N.y+.094*abs(N.z)+.074*N.x;
     surface*=vec3(1.052,.98,.898);
   }
   if(ceramic>.5){
     // Archival plates are monochrome. The case photograph and the
     // catalogue identify the warm ochre and orange clay bodies.
     float pigment=dot(surface,vec3(.21,.72,.07));
     float grain=.062*sin(2716.*local.y+cos(1130.*local.x));
     float lum=clamp(.051+sqrt(max(.0,pigment))*.76+grain,.095,.733);
     vec3 earth=vec3(.142,.061,.027)+lum*vec3(.744,.553,.378);
     surface=earth*(.889+.179*N.y+.101*N.x)+.018*surface;
     f=.94+.14*N.y+.07*abs(N.z);
   }
   if(melos>.5){
     // Three orthogonal plates cover the central figure and two heads.
     // The mantle fragments have no rear photograph. Keep their unseen
     // sides matte, without wrapping the frontal folds onto the back.
     vec3 tint=vec3(1.047,1.,.925);
     vec3 mainView=texture2D(face,a).rgb;
     vec3 reverseView=texture2D(reverse,c).rgb;
     vec3 flank=texture2D(profile,b).rgb;
     float turn=smoothstep(.52,.97,abs(ray.x));
     if(backed<.5){
       float ridge=.035*cos(82.*local.x+sin(11.*local.y));
       reverseView=tint*(.368+.078*N.y+ridge);
       flank=mix(reverseView,mainView,.31);
     }
     surface=mix(mix(mainView,reverseView,smoothstep(-.54,.51,-ray.z)),flank,turn);
     float marbleLight=dot(surface,vec3(.216,.712,.072));
     surface=mix(surface,tint*marbleLight,.68)*.877+.076*tint;
     vec3 inc=normalize(vec3(-.71,.53,.51));
     f=.855+.206*max(0.,dot(N,inc))+.068*N.y+.096*abs(N.z);
     if(melos<115.) {
       float plinth=smoothstep(-1.022,-.948,local.y);
       surface*=mix(.64,1.06,plinth);
       f+=.065*max(0.,dot(N,vec3(-.82,.42,.36)));
     }
     surface+=.058*tint*pow(max(0.,dot(N,normalize(inc+ray))),18.);
   }
   if(athena>.5){
     // Keep the view-dependent lateral plate off the projecting arm.
     vec3 ivoryTone=vec3(1.07,1.,.87);
     float reach=abs(athena-1731.)<.5 ? smoothstep(.05,.39,-local.x)*smoothstep(.11,.53,local.y) : 0.;
     float turn=smoothstep(.48,.952,abs(ray.x))*(1.-reach);
     vec3 front=texture2D(face,a).rgb;
     vec3 rear=texture2D(reverse,c).rgb;
     vec3 flank=texture2D(profile,b).rgb;
     float rearMix=smoothstep(-.63,.43,-ray.z);
     if(athena<1727.5){
       float ribs=.051*cos(101.*local.x+1.73*sin(4.*local.y))+.033*sin(52.*local.x+3.*local.y);
       // MR 285 has no recorded rear plate. Never mirror a second face.
       float cloth=smoothstep(-.42,.03,-local.y);
       vec3 folds=texture2D(face,vec2(.503+.503*local.x,.30+local.y*.181)).rgb;
       rear=mix( ( .46+.082*N.y+ribs )*ivoryTone, .122*ivoryTone+folds*.65,cloth);
       flank=mix(front,rear,.68);
     }
     if(abs(athena-1731.)<.1){
       // Keep the projecting hand off the adjoining marble and limit
       // optical seams where the profile crosses the silhouette.
       float arm=max(reach,smoothstep(.24,.49,local.x));
       turn*=.75-.69*arm;
       flank=mix(flank,ivoryTone*.375,.24);
       rearMix=smoothstep(-.39,.42,-ray.z);
     }
     surface=mix(mix(front,rear,rearMix),flank,turn);
     float light=dot(surface,vec3(.22,.702,.078));
     surface=mix(surface,ivoryTone*light,.56);
     surface=surface*.865+.054*ivoryTone;
     surface*=vec3(1.068,1.026,.938);
     if(abs(athena-1731.)<.1)surface=mix(surface,.52*ivoryTone,.21);
     vec3 inc=normalize(vec3(.55,.73,.34));
     f=.84+.225*max(0.,dot(N,inc))+.13*abs(N.z)+.084*N.y;
     surface+=ivoryTone*.047*pow(max(0.,dot(N,normalize(ray+inc))),22.);
   }
   float edge=pow(max(0.,1.-abs(dot(N,ray))),2.);
   surface*=mix(contrast,1.,back+oblique-back*oblique)*f*(1.-.29*back*(1.-backed));
   gl_FragColor=vec4(surface+vec3(.047,.041,.033)*edge,1.);
   #include <colorspace_fragment>
  }`,
  })
  const work = add(
    scene,
    volume(w, data),
    material,
    w.x,
    w.y + (w.id === 1418 ? 0.054 : w.id === 1680 ? 0.0525 : 0),
    w.z,
    w.angle,
  )
  work.userData.art = w.id
  return work
}
