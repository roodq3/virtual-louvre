import * as T from 'three'
import { antoinetteOrigin, caseCentre, caseB, caseA } from './antoinette.js'

// All spaces are in metres in the room frame. Glass and slabs sample the
// window returns using a reflected ray, without a second render of the palace.
const vertex = `varying vec3 P,N,V; varying vec2 U; uniform vec3 origin;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz-origin;V=cameraPosition-w.xyz;N=mat3(modelMatrix)*normal;U=uv;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const fragment = `
varying vec3 P,N,V; varying vec2 U;
uniform sampler2D stone,oak,image;
uniform vec3 tint,bays;
float sq(float v){return v*v;}
float band(float x,float r,float f){return 1.-smoothstep(r,r+f,abs(x));}
float oval(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
void main(){
 vec3 v=normalize(V),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float end=min(P.z,13.91-P.z);
 vec2 uv=abs(n.y)>.68?P.xz:vec2(abs(n.x)>.57?P.z:P.x,P.y);
 float grain=texture2D(stone,uv*.71).r;
 float cloud=texture2D(stone,uv*.23+grain*.019).b;
 float fibre=texture2D(oak,uv*vec2(.44,1.63)).g;
 vec3 c=tint;float a=1.;
 float diffuse=.72+.26*n.y+.15*n.x+.18*n.z*cos(P.z*.23);
 float day=exp(-max(0.,end)*.42);
 float ao=(1.-.36*exp(-P.y*6.))*(1.-.25*exp(-abs(P.y-4.25)*7.));
 float glare=pow(max(0.,dot(r,normalize(vec3(.36,.87,-.44)))),26.);
 float f=pow(max(0.,1.-abs(dot(v,n))),4.);
 vec3 win=P+r*((r.z>0.?13.73:.18)-P.z)/(abs(r.z)<.001?.001:r.z);
 float broad=oval(win.xy-vec2(0.,2.22),vec2(1.67,2.27));
 float light=band(win.x,.882,.092)*band(win.y-2.29,1.32,.104);
 float rail=band(win.x,.018,.045)+band(abs(win.y-2.25)-.5,.012,.042);
 float windowLight=light*(1.-.48*min(1.,rail));
 #if KIND==1
  // White limestone paving with small lozenges at the joints.
  vec2 q=P.xz/vec2(.363,.363);
  vec2 ed=abs(fract(q+.5)-.5);
  vec2 aa=max(fwidth(q),vec2(.001));
  float joint=1.-min(smoothstep(.001,.003+aa.x,ed.x),smoothstep(.001,.003+aa.y,ed.y));
  float cut=1.-smoothstep(.19,.19+aa.x+aa.y,ed.x+ed.y);
  float hem=band(abs(P.x)-1.152,.025,.009)+band(end-2.339,.026,.007)+band(end-2.431,.006,.006);
  float vein=sin(12.*uv.x+5.*uv.y+cloud*9.+grain*2.+fibre*.22);
  vec3 base=tint*(.82+.16*grain+.11*cloud+.061*hash(floor(q))-.083*pow(max(vein,0.),10.));
  c=mix(base,vec3(.136,.119,.108)*(.75+.37*grain),max(cut,min(1.,hem)*.74));
  float side=abs(P.x)-(P.x>0.?1.955:1.275);
  c*=(1.-.1*joint)*(.78+.61*day)*(1.-.42*exp(-abs(side)*5.)*band(end-6.95,4.53,.23));
  c*=1.-.56*oval(vec2(P.x,end-.516),vec2(.987,.316));
  c+=vec3(.28,.31,.355)*(broad+.47*windowLight)*(.69+.42*grain);
  vec3 h=P+r*(-1.314-P.x)/(abs(r.x)<.01?.01:r.x);
  if(r.x<0.)c+=vec3(.176,.092,.036)*band(h.z-7.3,3.44,.32)*band(h.y-1.894,1.21,.45)*(.44+.37*grain);
 #elif KIND==2
  float top=U.y;
  float corner=pow(abs(U.x-.5)*2.,5.);
  float pool=pow(.5+.5*cos(6.9*(P.z-bays.x)),3.);
  float falloff=.69+.34*top+.58*pool*exp(-sq((top-.693)*3.1));
  c*=falloff*(1.-.38*corner-.32*pow(abs(2.*top-1.),6.))*(.88+.155*grain+.14*fibre);
  c+=vec3(.26,.137,.048)*pool*exp(-sq((top-.928)*9.));
  vec2 s=vec2(bays.x-P.z,P.y);
  if(abs(s.x)<1.28){
    float shadow=oval(s-vec2(-.092,1.77),vec2(.568,.064))+.97*oval(s-vec2(.47,1.088),vec2(.56,.092));
    shadow+=oval(s-vec2(-.494,.959),vec2(.53,.37))+.87*oval(s-vec2(.435,1.245),vec2(.226,.169));
    c*=1.-.42*shadow;
  }
  c*=1.-.52*oval(vec2(P.z-bays.z,P.y-1.25),vec2(.852,.52));
 #elif KIND==3
  c*=.56+.49*max(0.,n.y)+.24*abs(n.x)+.32*grain;
  c+=tint*(.39*broad+.64*glare+.2*f+.62*windowLight);
  c+=vec3(.8,.68,.412)*pow(max(0.,1.-abs(r.y-.57)),18.);
 #elif KIND==4
  c*=texture2D(image,U).rgb*(1.085+.123*n.y+.041*n.x);
  c+=vec3(.21,.17,.117)*glare;
 #elif KIND==5
  vec3 h=P+r*(1.952-P.x)/max(.02,r.x);
  float door=band(h.z-1.49,.72,.1)+band(h.z-12.56,.72,.1);
  c=mix(vec3(.295,.263,.233),vec3(.82,.875,.97),clamp(windowLight+.38*broad,0.,1.));
  c*=1.-.55*door*band(h.y,3.04,.04);
  c+=vec3(.315,.26,.266)*band(h.y-3.948,.02,.065);
  a=.037+.18*windowLight+.17*f+.064*broad;
 #elif KIND==6
  c*=diffuse*(.71+.56*fibre+.14*cloud)*ao;
  c+=vec3(.095,.079,.061)*(.23*f+glare+.2*day);
 #elif KIND==7
  c*=.92+.204*n.y+.093*n.x;
  c+=vec3(.26,.225,.181)*glare+vec3(.13,.142,.177)*windowLight;
 #elif KIND==8
  float pleat=.73+.19*sin(U.x*128.+sin(U.y*7.))+.091*cos(U.x*272.-sin(U.y*3.));
  c*=pleat+.08*grain+.065*U.y;
 #else
  float b=.5+.5*cos((P.z-bays.x)*3.821);
  float pools=.23*b*b*exp(-sq((P.y-2.936)*.89));
  c*=(.82+.162*grain+.095*cloud)*diffuse*ao*(.92+.86*day+pools);
  c+=vec3(.081,.087,.123)*day;
 #endif
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`
export function galleryFinish(texture) {
  const origin = { value: new T.Vector3(antoinetteOrigin[0], 0, antoinetteOrigin[1]) },
    bays = { value: new T.Vector3(caseCentre, caseB, caseA) },
    stone = { value: texture('/textures/plaster.jpg') },
    oak = { value: texture('/textures/oak.jpg') }
  function finish(col, kind = 0, map = null) {
    return new T.ShaderMaterial({
      defines: { KIND: kind },
      uniforms: { origin, bays, stone, oak, tint: { value: new T.Color(col) }, image: { value: map } },
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
      transparent: kind === 5,
      depthWrite: kind !== 5,
    })
  }
  return {
    floor: finish(0xdfd7c9, 1),
    lining: finish(0xc79c69, 2),
    metal: finish(0xaf7935, 3),
    silver: finish(0xad9e89, 3),
    gold: finish(0xe4ae54, 3),
    china: finish(0xfff6df, 7),
    silk: finish(0xfff4d9, 8),
    glass: finish(0xffffff, 5),
    walnut: finish(0x74432c, 6),
    leather: finish(0x451f1b, 6),
    bezel: finish(0x796052, 6),
    umber: finish(0x68514a, 6),
    trim: finish(0xf7ebd8),
    wall: finish(0xe9dfcf),
    ash: finish(0xaaa099),
    red: finish(0x902335, 6),
    dark: finish(0x302323, 6),
    day: new T.MeshBasicMaterial({ color: 0xfffcf6 }),
    lit: new T.MeshBasicMaterial({ color: 0xffeda9 }),
    picture: (path) => finish(0xffffff, 4, texture(path, 896)),
  }
}
