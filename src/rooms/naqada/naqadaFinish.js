import { galleryShader } from '../egypt/egyptFinish.js'
import { naqadaOrigin } from './naqada.js'

// Local coordinates use the south doorway as datum. Soft illumination from
// the high room, case strips and the two wall recesses is evaluated in metres.
const fragment = `
uniform sampler2D oak,plaster,plate;
uniform vec3 tint;
varying vec3 P,N,V;
varying vec2 U;
float sq(float a){return a*a;}
float gauss(vec2 d,vec2 spread){vec2 v=d/spread;return exp(-dot(v,v));}
float edge(float a,float r,float b){return 1.-smoothstep(r,r+b,abs(a));}
float spot(vec3 a,vec3 b,float gloss){return pow(max(0.,dot(a,normalize(b))),gloss);}
float boxDist(vec2 pos,vec2 halfSpan){
 vec2 t=abs(pos)-halfSpan;
 return length(max(t,vec2(0.)))+min(0.,max(t.x,t.y));
}
void main(){
 vec3 v=normalize(V),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 vec2 a=vec2(abs(P.x),P.z);
 vec3 c=tint;
 vec2 uv=abs(n.y)>.7?P.xz:vec2(abs(n.x)>.7?P.z:P.x,P.y);
 float grain=texture2D(plaster,uv*.61).g;
 float fresnel=pow(1.-abs(dot(v,n)),3.);
 float up=max(0.,n.y);
 float side=gauss(a-vec2(3.15, P.x>0.?-3.49:-3.565), vec2(1.18,.59));
 float centre=gauss(P.xz-vec2(.01,-1.535),vec2(.67,.67));
 float niches=gauss(a-vec2(2.25,-.45),vec2(1.34,.96));
 float down=exp(-sq((P.y-1.95)/1.03));
 float ao=1.-.44*exp(-6.*max(0.,P.y));
 float light=.65+.14*n.x+.09*abs(n.z)+.24*up+.32*down*(side+centre+niches);
 vec3 amber=vec3(1.,.789,.482);
 float glint=spot(r,vec3(.42,.77,.18),37.)+.89*spot(r,vec3(-.18,.81,-.25),55.);
 float alpha=1.;
 #if MODE==1
  // Staggered oak staves. Keep the joints narrow at grazing angles.
  float lane=P.z/.118, seed=fract(floor(lane)*.618034);
  vec2 plank=vec2(P.x/1.03+seed,lane);
  float run=fract(.247*floor(plank.x)+seed*3.13);
  vec2 seam=abs(fract(plank)-.5);
  vec2 wood=vec2(P.x*.55+seed, P.z*1.27+run);
  float fleck=texture2D(oak,wood).r;
  float joint=max(smoothstep(.498,.501+fwidth(plank.x),seam.x),smoothstep(.487,.502+fwidth(lane),seam.y));
  float grainLight=.47+1.16*fleck+.322*run-.23*joint;
  float d=min(boxDist(P.xz-vec2(.012,-1.535),vec2(.539,.524)),boxDist(a-vec2(3.15,P.x>0.?-3.49:-3.565),vec2(1.018,.193)));
  d=min(d,min(5.29-abs(P.x),max(1.34-abs(P.x),-.48-P.z)));
  float shade=1.-.61*exp(-5.*max(0.,d))-.19*exp(-23.*max(0.,d));
  float sweep=gauss(P.xz-vec2(.1,-3.6),vec2(3.28,2.11));
  c*=grainLight*shade*(.463+.206*sweep+.095*P.x/5.3);
  float varnish=(.12+fleck)*(.009+.296*fresnel);
  c+=shade*varnish*(vec3(.48,.586,.735)*(.68+.5*sweep)+amber*(.29+1.6*niches));
  c+=vec3(.083,.052,.03)*spot(r,vec3(0.,.6,1.),19.)*shade;
 #elif MODE==2
  // Plaster. The illuminated backs of the two recessed cases are brighter
  // at the top, with soft grazing falloff towards the jambs.
  float wallLight=exp(-sq((P.y-2.75)/2.55));
  float corners=1.-.18*exp(-4.*max(0.,5.26-abs(P.x)))-.12*exp(-4.*max(0.,-P.z));
  c*=ao*corners*(.885+.205*grain)*(.51+.27*wallLight+.19*max(n.x,0.)+.06*max(-n.z,0.));
  float wash=gauss(a-vec2(2.83,-.44),vec2(1.33,.84))*exp(-sq((P.y-2.52)/.92));
  c+=amber*(.38*wash+.118*exp(-sq((P.y-3.52)/1.9))*gauss(a-vec2(5.25,-3.5),vec2(.72,1.58)));
 #elif MODE==3
  c*=light*.88;
  c+=vec3(.52,.57,.63)*(.172*glint+.061*fresnel)+amber*up*.026;
 #elif MODE==4
  // View-dependent reflections of the opposite cases and the lit openings.
  float t=(r.z>0.?-.29-P.z:-5.28-P.z)/(abs(r.z)<.0001?.0001:r.z);
  vec2 hit=P.xy+r.xy*t;
  float luminous=edge(abs(hit.x)-2.31,.59,.075)*edge(hit.y-1.655,.77,.09);
  float portal=edge(hit.x,1.3,.06)*edge(hit.y-2.1,2.04,.08);
  float ribbon=edge(r.y-.29,.015,.06)*edge(r.x,.38,.16);
  c=mix(vec3(.165,.19,.208),vec3(.66,.7,.718),smoothstep(.04,.88,r.y));
  c+=vec3(.603,.52,.335)*luminous+.322*portal+vec3(.82,.93,1.)*(glint+ribbon);
  alpha=.039+.241*fresnel+.067*ribbon+.041*luminous;
 #elif MODE==5
  c*=texture2D(plate,U).rgb;
  c*=.71+.27*max(0.,-n.z)+.264*up+.12*down*(side+centre+niches);
  c+=vec3(.033,.029,.025)*glint+.018*fresnel;
 #elif MODE==6
  c=texture2D(plate,U).rgb;
 #elif MODE==7
  c*=1.455;
 #else
  c*=ao*light*(.961+.079*grain);
  c+=amber*.077*down*(centre+side+niches);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`
export function finish633(texture) {
  const material = galleryShader(texture, naqadaOrigin, fragment)
  return {
    wall: material(0xd5c9ae, 2),
    back: material(0xe8dcc1, 2),
    floor: material(0x996e4b, 1),
    ceiling: material(0xf3eee1),
    case: material(0x20212a, 3),
    edge: material(0x515261, 3),
    rubber: material(0x181818),
    glass: material(0xffffff, 4),
    mount: material(0x383435, 3),
    rim: material(0x38514f, 3),
    bone: material(0xc8baa5),
    ivory: material(0xe8e2d0),
    strip: material(0xffedce, 7),
    panel: material(0xe6d8b5),
    bronze: material(0x624834, 3),
    surface: (image, lit = true, color = 0xffffff) => material(color, lit ? 5 : 6, image),
    body: (color) => material(color),
  }
}
