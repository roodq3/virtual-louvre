import { galleryShader } from '../egypt/egyptFinish.js'
import { thiniteOrigin } from './thinite.js'

// Daylight through the roller blind, the lit cabinets and their reflections.
// Local metre coordinates keep the light on the architecture while walking.
const fragment = `
uniform sampler2D oak,plaster,plate;
uniform vec3 tint;
varying vec3 P,N,V;
varying vec2 U;
float sq(float a){return a*a;}
float glow(float d,float width){return exp(-sq(d/width));}
float mask(float a,float r,float b){return 1.-smoothstep(r,r+b,abs(a));}
float box(vec2 pos,vec2 span){
 vec2 t=abs(pos)-span;
 return length(max(t,vec2(0.)))+min(0.,max(t.x,t.y));
}
void main(){
 vec3 v=normalize(V),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float fresnel=pow(max(0.,1.-abs(dot(v,n))),3.);
 float up=max(0.,n.y);
 vec2 uv=abs(n.y)>.7?P.xz:vec2(abs(n.x)>.7?P.z:P.x,P.y);
 float grain=texture2D(plaster,uv*.61).g;
 float ao=1.-.45*exp(-6.*max(0.,P.y));
 float windowLight=glow(P.z+3.32,2.5)*glow(P.x+5.,4.44);
 float display=glow(P.x+3.24,1.42)*glow(P.z+.34,.84);
 vec2 hit=P.zy+r.zy*((-5.13-P.x)/min(-.0001,r.x));
 vec2 pane=hit-vec2(-3.35,3.33);
 float shine=mask(pane.x,1.27,.38)*mask(pane.y,2.,.72)*step(r.x,-.001);
 shine*=1.-.42*glow(pane.y-.68,.12)-.23*glow(pane.x,.08);
 float lamp=glow(P.y-2.78,.86)*(.5+.5*glow(P.x+3.,1.4));
 vec3 amber=vec3(1.,.803,.495),sky=vec3(.59,.745,1.);
 vec3 c=tint;
 float alpha=1.;
 float light=.72-.15*n.x+.06*abs(n.z)+.245*up+.15*windowLight;
 #if MODE==1
  float lane=P.z/.115, seed=fract(floor(lane)*.618034);
  vec2 plank=vec2(P.x/1.34+seed,lane);
  float run=fract(.247*floor(plank.x)+seed*3.13);
  vec2 seam=abs(fract(plank)-.5);
  // Sample the bare oak below the plinth in CD201291. Vary the
  // board start and grain per row and keep mip derivatives continuous.
  vec2 wood=vec2(.342+.466*fract(plank.x),.024+.137*run+.028*fract(lane));
  vec2 footprint=vec2(.348,.243);
  vec3 plankColor=textureGrad(plate,wood,dFdx(P.xz)*footprint,dFdy(P.xz)*footprint).rgb;
  float fleck=plankColor.r;
  float joint=max(smoothstep(.497,.502+fwidth(plank.x),seam.x),smoothstep(.489,.502+fwidth(lane),seam.y));
  float d=min(box(P.xz-vec2(1.95,-4.39),vec2(.28,2.87)),box(P.xz-vec2(1.32,-4.127),vec2(.415,.5)));
  d=min(d,min(5.25-abs(P.x),max(1.32-abs(P.x),-.55-P.z)));
  float shade=1.-.57*exp(-6.*max(0.,d))-.24*exp(-24.*max(0.,d));
  float sweep=glow(P.x+1.,4.28)*glow(P.z+4.,3.55);
  c=mix(plankColor,vec3(.189,.112,.073),.36)*shade*(.59+.27*sweep+.19*windowLight)*(.92+.15*run-.17*joint);
  vec2 lid=P.xy+r.xy*((-.35-P.z)/max(.0001,r.z));
  float warm=mask(lid.x+3.25,1.55,.6)*mask(lid.y-1.96,.99,.5)*step(.001,r.z);
  c+=shade*(.285+fleck)*(.019+.21*fresnel)*(sky*(.17+shine*3.4)+amber*(.25+.52*warm+display));
 #elif MODE==2
  float edges=min(5.28-abs(P.x),min(-P.z,7.31+P.z));
  float corner=1.-.22*exp(-3.*max(0.,edges))-.15*exp(-2.5*abs(7.22-P.y));
  float shadow=.58*glow(P.x-1.68,.18)*glow(P.z+4.09,.51)*mask(P.y-1.09,1.06,.31);
  c*=ao*corner*(.87+.235*grain)*(.57+.29*glow(P.y-2.64,2.93)+.16*windowLight-.072*n.x-shadow);
  c+=.095*amber*display*lamp;
 #elif MODE==3
  c*=light*.86;
  c+=sky*(shine*.235+.066*fresnel)+amber*up*.038;
 #elif MODE==4
  float ribbon=mask(r.y-.29,.02,.066)*mask(r.x,.38,.17);
  c=mix(vec3(.11,.128,.169),vec3(.57,.594,.63),smoothstep(.04,.85,r.y));
  c+=sky*(shine+ribbon)+.26*amber*display;
  alpha=.032+.268*fresnel+.09*ribbon+.082*shine;
 #elif MODE==5
  c*=texture2D(plate,U).rgb;
  c*=.81+.13*max(0.,-n.x)+.235*up+.31*display+.086*lamp;
  c+=sky*(.012*shine+.011*fresnel);
 #elif MODE==6
  c*=1.73;
 #elif MODE==7
  // The fabric diffuses the window grid. Fine horizontal weave is
  // attenuated using derivatives so the blind stays quiet in motion.
  vec2 t=P.zy-vec2(-3.35,3.33);
  float window=1.-.25*glow(t.x,.101)-.35*glow(t.y-.68,.106)-.137*glow(t.y+.54,.044);
  float edges=.16*glow(abs(t.x)-1.4,.34)+.25*glow(abs(t.y)-2.165,.34);
  c*=window*(.59+.82*glow(t.y-.22,1.17)-edges+.11*grain+.016*sin(t.y*960.)*(1.-smoothstep(.001,.008,fwidth(t.y))));
 #elif MODE==8
  float drop=exp(-max(0.,2.975-P.y)*2.76);
  float halo=glow(P.x+2.49,.67)+glow(P.x+4.,.72);
  float shadow=.45*mask(P.x+2.55,.218,.085)*mask(P.y-1.5,.125,.105);
  c*=light*(.872+.152*grain+.19*lamp-shadow);
  if(P.x>1.88&&P.z< -4.88){
   float across=min(abs(P.z+5.63),abs(P.z+6.428));
   float vertical=min(abs(P.y-1.31),abs(P.y-1.943));
   c*=1.-.61*glow(across,.183)*glow(vertical,.218);
  }
  c+=amber*(.5+.98*halo)*drop;
 #else
  c*=ao*light*(.702+.5*grain);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`
export function finish634(texture) {
  const make = galleryShader(texture, thiniteOrigin, fragment)
  return {
    wall: make(0xd6c9aa, 2),
    ceiling: make(0xd9d4c7),
    floor: make(0xffffff, 1, texture('/rooms/thiniteCD201291.jpg', 2200)),
    back: make(0xe5d2ac, 8),
    edge: make(0x262629, 3),
    chrome: make(0xaaa8a5, 3),
    rim: make(0x3f5553, 3),
    oak: make(0x64432e),
    glass: make(0xffffff, 4),
    strip: make(0xffe9b4, 6),
    blind: make(0xc4d4e9, 7),
    ivory: make(0xf3e7d5),
    stone: make(0xc8b8a5),
    study: make(0x706457, 2),
    surface: (image) => make(0xffffff, 5, image),
  }
}
