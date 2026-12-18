import * as T from 'three'
import { mat } from '../../core/scene.js'
import { cabinetFinish } from '../queen610/queen610Finish.js'
import { floor612, green612Origin } from './green612.js'

// Local surface coordinates keep the textile, the parquet joints, and the
// reflected windows stable while the visitor turns. Only mirrors and polished
// marble sample the photographs of the fireplace and the facing side wall.
export function greenFinish(texture, object = false) {
  const origin = [green612Origin[0], floor612, green612Origin[1]]
  const base = cabinetFinish(texture, true, origin)
  const uniforms = {
    origin: { value: new T.Vector3(...origin) },
    oak: { value: texture('/textures/oak.jpg') },
    shot: { value: texture('/rooms/291800.jpg', 950) },
    ...(!object && {
      opposite: { value: texture('/rooms/ball612.jpg', 960) },
      bal: { value: texture('/art/2298.jpg', 758) },
    }),
  }
  const create = (mode, tint) =>
    new T.ShaderMaterial({
      defines: { FINISH: mode },
      uniforms: { ...uniforms, tint: { value: new T.Color(tint) } },
      vertexShader: `varying vec3 P,N; uniform vec3 origin;
 void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  P=wp.xyz-origin;N=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
      fragmentShader: `varying vec3 P,N; uniform vec3 tint,origin;
 uniform sampler2D oak,shot,opposite,bal;
 float bell(float t){return exp(-t*t);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-origin-P),r=reflect(-v,n);
  float x=abs(P.x),y=P.y,z=P.z;
  float grain=hash(floor(vec2(P.x+.47*z,P.y+z)*880.))-.5;
  vec3 c=tint;
  float edge=clamp(min(2.64-x,z)*3.,0.,1.);
  float light=.56+.2*max(n.y,0.)+.22*max(dot(n,normalize(vec3(-.5*P.x,2.1-y,4.-z))),0.);
  light+=.24*bell((z-2.83)*1.4)*bell((y-2.)*.84);
 #if FINISH==0
  // Ivory panels and the sloping cove
  c*=(light+.045*grain)*(.86+.17*edge)*(.73+.27*smoothstep(.08,.52,y));
  c+=vec3(.15,.105,.045)*bell((z-2.)*3.2)*bell((y-1.9)*1.8);
 #elif FINISH==1
  // Damask from the lit strip between the knight and the chimney mirror.
  vec2 q=vec2((P.x+z)*2.7,y*1.93);
  vec2 uv=1.-abs(mod(q,2.)-1.);
  vec3 silk=texture2D(shot,vec2(.367,.68)+uv*vec2(.046,.31)).rgb;
  c=mix(c,silk,.38)*(.7+.18*light+.17*grain);
  c*=.55+.43*smoothstep(0.,.31,y-.91);
 #elif FINISH==2
  // Alternate the grain orientation of adjacent 1:5 blocks.
  vec2 a=vec2(P.x+z,z-P.x)*4.74;
  float row=floor((a.x-a.y)/5.);
  vec2 p=mod(row,2.)<1.?a:a.yx;
  float k=floor(p.y);
  vec2 b=vec2((p.x-k)/5.,p.y);
  float rnd=hash(floor(b)+3.7*row);
  vec2 seam=min(fract(b),1.-fract(b));
  vec3 wood=texture2D(oak,fract(vec2(p.x*.119,p.y*.16)+rnd)).rgb;
  c*=mix(vec3(.73),wood*2.83,.54)*(.8+.38*rnd);
  c*=.8+.2*smoothstep(.0,.013,min(seam.x*5.,seam.y));
  c*=.69+.31*edge;
  c+=vec3(.113,.074,.034)*bell((r.y-.39)*6.)*(.35+.65*bell(x*.7));
 #elif FINISH==3
  // Mirror the tapestry where the reflected sightline meets the north wall.
  vec3 hit=P+r*max(0.,-P.z/min(r.z,-.05));
  vec2 uv=vec2(.5+hit.x/5.05,(hit.y-.948)/3.6);
  vec2 f=vec2((z-2.84)*.44+r.z*.26,(y-1.1)*.28+r.y*.12);
  c=P.x<0.?texture2D(shot,clamp(vec2(.6,.37)+f,.002,.998)).rgb:
       texture2D(opposite,clamp(vec2(.121-.22*f.x,.28+.66*f.y),.003,.996)).rgb;
  if(abs(hit.x)<2.53&&uv.y>0.&&uv.y<1.&&r.z<-.05)c=texture2D(bal,uv).rgb;
  c=c*.52+vec3(.055,.05,.042)+.032*grain;
  c*=.7+.3*smoothstep(0.,.085,.625-abs(z-2.857));
  c+=.14*bell((r.y-.26)*7.);
 #elif FINISH==4
  // Red breccia in the actual jamb, with a narrow reflected highlight.
  vec2 p=vec2(P.x+z,y+.4*z);
  vec2 uv=abs(mod(p*vec2(4.,1.64),2.)-1.);
  vec3 marble=texture2D(shot,vec2(.48,.292)+uv*vec2(.019,.179)).rgb;
  vec3 vein=texture2D(shot,vec2(.551,.558)+uv.yx*vec2(.112,.047)).rgb;
  c=mix(marble,vein,.52)*(.61+.36*light+.22*grain);
  c+=vec3(.32,.23,.14)*bell((r.y-.51)*9.);
 #else
  float k=abs(dot(n,v));
  c=vec3(.38,.35,.32)+vec3(.32,.34,.42)*pow(1.-k,1.2);
  c+=vec3(.96,.87,.65)*(bell((r.y-.48)*12.)+.86*bell((r.x-.33)*24.));
  c+=vec3(.13,.12,.13)*hash(floor(n.xy*16.));
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    })
  const common = {
    gilt: base.gold,
    bronze: base.bronze,
    porcelain: base.china,
    wood: base.wood,
    black: base.black,
    flame: mat({ color: 0xfff3d0 }),
    cream: create(0, 0xffe9c2),
    silk: create(1, 0x445532),
    crystal: create(5, 0xe5e0d9),
  }
  if (object)
    return {
      ...common,
      marble: create(4, 0x794636),
      aqua: mat({ color: 0x549298 }),
      navy: mat({ color: 0x293130 }),
    }
  return { ...common, floor: create(2, 0xc18b52), mirror: create(3, 0xffffff) }
}
