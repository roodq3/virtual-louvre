import { teaCabinet } from '../tea/teaScene.js'
import * as T from 'three'
import { group, mat, batch } from '../../core/scene.js'
import { panel, frame, block } from '../ramesside/ramessideScene.js'
import { unit } from '../../core/palace.js'
import { porcelain, cases, axis, glass, back, threshold } from './porcelain.js'

const Q = Math.PI / 2,
  side = 1.414,
  height = 3.72
// Light from the row of recessed fittings falls across the backing.
// The window seen in the glass is the reflection of the south opening,
// projected from the current eye. Divide it into two leaves and six panes.
function finishes(texture, x) {
  const shared = {
    origin: { value: new T.Vector3(x, 0, axis) },
    grain: { value: texture('/textures/plaster.jpg') },
  }
  const finish = (pass, color, transparent = false) =>
    new T.ShaderMaterial({
      defines: { PASS: pass },
      uniforms: { ...shared, tint: { value: new T.Color(color) } },
      transparent,
      depthWrite: !transparent,
      side: T.DoubleSide,
      vertexShader: `
  uniform vec3 origin;varying vec3 P,N;varying vec2 tex;
  void main(){tex=uv;vec4 w=modelMatrix*vec4(position,1.); P=w.xyz-origin;
    N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `
  uniform vec3 tint,origin;uniform sampler2D grain;varying vec3 P,N;varying vec2 tex;
  float soft(float x){return exp(-x*x);}
  void main(){
   vec3 v=normalize(cameraPosition-origin-P),n=normalize(N);
   float x=P.x,y=P.y,z=P.z;
   vec2 uv=abs(n.y)>.7?P.xz:vec2(x+z,y);
   float f=texture2D(grain,fract(uv*.887)).r;
   float g=texture2D(grain,fract(uv*.333+f*.036)).r;
   float b=max(.0,3.27-y),e=1.26-abs(x);
   float ray=fract(x*8.+.5)-.5;
   vec3 c=tint;
   float opacity=1.;
   #if PASS==0
    float light=.39+.31*soft((x-.25)*.9)+.55*soft((x-.9)*3.5)+.47*soft((x+.86)*3.);
    light+=.47*soft((b-.36)*1.9)+.20*soft((b-.145)*6.1)*soft(ray/(.21+b*.21));
    light+=.09*soft((x+.59)*4.)*soft((b-.65)*1.28);
    float edge=1.-.26*exp(-15.*abs(e))-.31*soft((y-.5)*8.)-.29*soft((y-3.28)*10.);
    c*=vec3(1.09,1.025,.858)*light*edge*(.86+.23*f+.12*g);
   #elif PASS==1
    float k=.48+.35*soft((z-1.22)*.5)+.1*max(0.,n.z);
    c*=k*(.82+.24*f+.1*g)*(1.-.35*exp(-9.*abs(y))-.22*exp(-8.*abs(y-3.67)));
    c+=vec3(.14,.10,.044)*soft((z+3.6)*1.1);
   #elif PASS==2
    vec2 p=mat2(.707,-.707,.707,.707)*P.xz/.625;
    vec2 d=abs(fract(p)-.5);
    float cell=fract(sin(dot(floor(p),vec2(17.13,113.97)))*313.23);
    float joint=smoothstep(.492,.499,max(d.x,d.y));
    c*=.71+.17*f+.22*g-.24*joint+.09*cell;
    c*=.83-.22*soft((z+3.52)*4.)-.20*soft((abs(x)-1.41)*6.);
    c+=vec3(.17,.18,.21)*soft(x*1.12)*soft((z-.64)*.62);
    c+=vec3(.11,.071,.036)*soft((z+2.65)*1.4);
   #elif PASS==3
    float vein=sin(13.*uv.y+26.*uv.x+16.*g+4.*f);
    c*=(.8+.13*f+.21*g-.19*soft((vein-.25)*9.))*(.64+.38*abs(n.z));
   #elif PASS==4
    vec3 r=reflect(-v,n);
    vec2 h=P.xy+r.xy*(3.-z)/max(.01,r.z)-vec2(0.,1.83);
    vec2 dist=abs(h);
    float light=(1.-smoothstep(.9,1.11,dist.x))*(1.-smoothstep(1.42,1.65,dist.y));
    float mullion=1.-.93*soft(h.x*12.)-.78*soft((dist.y-.52)*15.);
    float fres=pow(1.-abs(dot(v,n)),3.);
    opacity=.014+.084*light*clamp(mullion,.05,1.)+.15*fres;
   #elif PASS==5
    
    float a=length((tex-vec2(.5)) * 2.);
    opacity=.38*max(.0,1.-a*a)*max(.0,1.-a*a);
   #endif
   gl_FragColor=vec4(c,opacity);
   #include <colorspace_fragment>
  }`,
    })
  const shadow = finish(5, 0x392517, true)
  return {
    wall: finish(1, 0xd9cfbd),
    marble: finish(3, 0xe9e6e4),
    floor: finish(2, 0xf0dfcc),
    lining: finish(0, 0xdcc79f),
    glass: finish(4, 0xd7eaff, true),
    shadow,
    strip: mat({ color: 0x594c3e }),
    shelf: mat({ color: 0xc6af81 }),
    edge: mat({ color: 0xe0ca95 }),
    light: mat({ color: 0xffefbc }),
    pane: mat({ color: 0xfbf9ed }),
    reveal: mat({ color: 0x92846a }),
  }
}
function showcase(g, m, room, bay) {
  const W = bay.width,
    B = bay.base,
    H = 3.24 - B,
    D = glass - back,
    C = back + D / 2
  panel(g, m.lining, 0, B + H / 2, back, W, H)
  block(g, m.wall, 0, B / 2, glass - 0.055, 2 * side, B, 0.1)
  block(g, m.wall, 0, (height + 3.24) / 2, glass - 0.055, 2 * side, height - 3.24, 0.1)
  block(g, m.marble, 0, 0.097, glass, 2 * side, 0.14, 0.042)
  for (const sign of [-1, 1]) {
    block(g, m.wall, (sign * (side + W / 2)) / 2, height / 2, glass - 0.054, side - W / 2, height, 0.105)
    block(g, m.reveal, sign * (W / 2 + 0.02), B + H / 2, C, 0.04, H, D)
  }
  for (const y of [B - 0.025, 3.265]) block(g, m.shelf, 0, y, C, W, 0.05, D)
  frame(g, m.strip, 0, B + H / 2, glass - 0.004, W, H, 0.006, 0.007)
  for (let i = -9; i <= 9; i++) {
    block(g, m.strip, i * 0.125, 3.235, glass - 0.132, 0.026, 0.015, 0.03)
    block(g, m.light, i * 0.125, 3.226, glass - 0.132, 0.016, 0.005, 0.02)
  }
  for (const work of porcelain.filter((w) => w.n === room)) {
    for (const a of work.sites) {
      const u = a.s,
        y = a.foot,
        wd = work.fw,
        ht = work.height
      if (y > B + 0.02 && ![2492, 2493].includes(work.id)) {
        const width = wd + Math.min(0.035, 0.14 * wd)
        block(g, m.shelf, u, y - 0.01, back + 0.193, width, 0.019, 0.392)
        block(g, m.edge, u, y - 0.009, back + 0.391, width, 0.008, 0.004)
        block(g, m.strip, u, y - 0.027, back + 0.05, Math.min(0.067, 0.35 * width), 0.019, 0.1)
        panel(g, m.shadow, u, y - 0.049, back + 0.002, width * 1.67, 0.2)
      }
      panel(g, m.shadow, u + 0.021, y + ht * 0.39, back + 0.003, wd * 1.46, ht * 1.28)
      if (work.id < 2492 || work.id > 2493)
        panel(g, m.shadow, u, y + 0.002, a.z - axis, wd * 1.17, 0.247).rotation.x = -Q
    }
  }
  panel(g, m.glass, 0, B + H / 2, glass, W, H).renderOrder = 4
}
function interior(g, m, room, bay) {
  const inner = room === '619' ? 1 : -1
  const left = inner > 0 ? 3.17 : 2.25,
    right = inner > 0 ? 1.95 : 3.3
  const depth = 3.05 - glass
  panel(g, m.floor, 0, 0.028, (3.05 + glass) / 2, 3.47, depth).rotation.x = -Q
  panel(g, m.wall, 0, height, (3.05 + glass) / 2, 3.5, depth).rotation.x = Q
  const mid = (threshold + glass) / 2,
    length = threshold - glass
  for (const sign of [-1, 1]) {
    const extension = sign > 0 ? right : left
    // Side reveals return towards the transverse gallery. Keep the
    // passage clear through both lateral doors of room 618.
    if (room === '620' && sign === -1) teaCabinet(g, m)
    else {
      block(g, m.wall, sign * (side + 0.036), height / 2, mid, 0.072, height, length)
      block(g, m.marble, sign * side, 0.104, mid, 0.047, 0.154, length)
      const leaf = group(g, sign * side, 0, mid, -sign * Q)
      frame(leaf, m.strip, 0, 1.87, 0.004, length - 0.19, 2.97, 0.007, 0.009)
      frame(leaf, m.marble, 0, 1.87, 0.004, length - 0.26, 2.9, 0.03, 0.021)
    }
    for (const t of [-1, 1]) {
      const width = extension - side
      block(g, m.wall, (sign * (extension + side)) / 2, height / 2, t * 1.26, width, height, 0.118)
      block(g, m.marble, (sign * (extension + side)) / 2, 0.115, t * 1.202, width, 0.18, 0.044)
    }
    block(g, m.marble, sign * side, 1.765, threshold, 0.097, 3.53, 0.12)
    block(g, m.wall, sign * 1.7, height / 2, 2.17, 0.08, height, 1.9)
    block(g, m.marble, sign * 1.655, 0.11, 2.17, 0.044, 0.171, 1.9)
  }
  block(g, m.wall, 0, 3.565, threshold, 2 * side, 0.31, 0.09)
  block(g, m.marble, 0, 3.418, threshold + 0.04, 2 * side + 0.09, 0.101, 0.12)
  block(g, m.wall, 0, height / 2, 3.098, 3.48, height, 0.094)
  const window = group(g, 0, 0, 3.048, Math.PI)
  panel(window, m.pane, 0, 1.84, 0.015, 1.95, 2.84)
  frame(window, m.marble, 0, 1.84, 0.04, 1.95, 2.84, 0.113, 0.14)
  block(window, m.marble, 0, 1.84, 0.055, 0.09, 2.84, 0.088)
  for (const s of [-1, 1]) block(window, m.marble, 0, 1.84 + s * 0.48, 0.045, 1.95, 0.05, 0.08)
  showcase(g, m, room, bay)
}
export function porcelainRoom(scene, cuts, texture) {
  for (const [room, bay] of Object.entries(cases)) {
    const x = bay.centre * unit
    cuts.push([x, axis + glass - 0.14, side, 0.15], [x, axis + 3.14, 1.7, 0.092])
    for (const sign of [-1, 1]) {
      cuts.push(
        [x + sign * side, axis + (threshold + glass) / 2, 0.048, (threshold - glass) / 2],
        [x + sign * 1.69, axis + 2.17, 0.05, 0.9],
      )
      const ext = room === '619' ? (sign === 1 ? 1.95 : 3.17) : sign === 1 ? 3.3 : 2.25
      for (const t of [-1, 1])
        cuts.push([x + (sign * (ext + side)) / 2, axis + t * 1.26, (ext - side) / 2, 0.06])
    }
    if (!texture) continue
    const g = new T.Group(),
      m = finishes(texture, x)
    interior(g, m, room, bay)
    batch(g, Object.values(m))
    g.position.set(x, 0, axis)
    scene.add(g)
  }
}
