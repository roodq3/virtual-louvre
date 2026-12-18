import { galleryShader } from '../egypt/egyptFinish.js'
import { middleOrigin } from './middleKingdom.js'
// Directional illumination from the arched window, amber wall washers,
// broad floor reflections and local occlusion around the case footprints.
const fragment = `
uniform sampler2D plate,plaster,oak;
uniform vec3 tint;
varying vec3 V,P,N;
varying vec2 U;
float spot(float t,float w){float q=t/w;return exp(-q*q);}
float band(float t,float d,float f){return 1.-smoothstep(d,d+f,abs(t));}
float rect(vec2 p,vec2 b){
 vec2 r=abs(p)-b;
 return min(max(r.x,r.y),0.)+length(max(r,vec2(0.)));
}
float arch(vec2 zy,float sm){
 vec2 q=zy-vec2(-.37,4.35);
 return band(length(vec2(q.x,max(0.,q.y))),1.45,sm)*smoothstep(.0,.35+sm,zy.y-.56);
}
float nearCase(vec2 p){
 float d=rect(p-vec2(-1.3,1.53),vec2(.38));
 d=min(d,rect(p-vec2(4.82,1.97),vec2(.81,.58)));
 d=min(d,rect(p-vec2(5.02,.12),vec2(.89,.61)));
 d=min(d,rect(p-vec2(3.16,-6.66),vec2(.29)));
 d=min(d,rect(p-vec2(4.27,-4.49),vec2(.36)));
 d=min(d,rect(p-vec2(2.53,-5.15),vec2(.34)));
 d=min(d,rect(p-vec2(3.12,-2.58),vec2(.49,.45)));
 d=min(d,rect(p-vec2(-3.41,1.86),vec2(.355,2.77)));
 return min(d,rect(p-vec2(-1.75,-.57),vec2(1.93,.39)));
}
void main(){
 vec3 v=normalize(V),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float fres=pow(max(0.,1.-dot(v,n)),3.);
 float wall=min(6.27-abs(P.x),7.32-abs(P.z));
 float light=spot(P.x-5.5,4.18)*spot(P.z+.42,3.);
 float strip=spot(P.z+.25,1.15)*band(P.x+1.6,1.5,.61)+spot(P.x+3.2,1.02)*band(P.z-2.7,.66,.68);
 float objects=spot(length(P.xz-vec2(-1.3,1.53)),.84)+spot(P.x-4.97,1.18)*spot(P.z-1.2,1.64);
 vec3 warm=vec3(1.,.726,.382),sky=vec3(.583,.786,1.);
 vec2 projected=P.zy+r.zy*((6.34-P.x)/max(.001,r.x));
 float glow=arch(projected,.42)*step(.001,r.x)*(1.-.41*spot(projected.y-4.31,.18));
 float grain=texture2D(plaster,(abs(n.y)>.72?P.xz:vec2(n.x*n.x*P.z+n.z*n.z*P.x,P.y))*.6).g;
 vec3 c=tint;
 float alpha=1.;
 float ao=1.-.56*exp(-6.*max(P.y,0.));
 #if MODE==1
 vec2 p=P.xz;
 float row=p.y/.127,seed=fract(floor(row)*.618);
 vec2 panel=vec2(p.x/1.65+.96*seed,row);
 vec2 coord=fract(panel);
 float ran=fract(floor(panel.x)*.321+seed*4.97);
 // Original oak boards below the foot of the first case in CD201308.
 vec2 uv=vec2(.236+.27*ran+.273*coord.x,.018+.163*seed+.021*coord.y);
 vec3 timber=textureGrad(plate,uv,dFdx(p)*.17,dFdy(p)*.17).rgb;
 float lines=smoothstep(.485,.516+fwidth(panel.y),abs(coord.y-.5))+
    smoothstep(.497,.502+fwidth(panel.x),abs(coord.x-.5));
 float pores=texture2D(oak,p*vec2(.38,1.12)).g;
 float d=max(0.,min(wall,nearCase(p)));
 float shade=1.-.54*exp(-5.*d)-.24*exp(-21.*d);
 vec2 back=P.xy+r.xy*((-.31-P.z)/min(-.001,r.z));
 float shelf=band(back.x+1.4,1.27,.45)*band(back.y-1.85,.78,.41)*step(r.z,-.001);
 vec2 post=P.zy+r.zy*((4.12-P.x)/max(.001,r.x));
 float block=band(post.y,.18,.14)*(band(post.x-.1,.65,.12)+band(post.x-2.,.59,.18))*step(.01,r.x);
 c=mix(timber,vec3(.221,.144,.087),.235)*(.775+.086*seed+.27*light+.12*strip+.27*pores-.148*lines);
 c+=(.032+fres*.158)*(.37+pores)*(sky*(.25+glow*2.3+light*.4)+warm*(shelf+.54*objects));
 c*=shade*(1.-.49*block);
 #elif MODE==2
 float indirect=.74+.19*spot(P.y-2.7,2.51)+.12*light;
 c*=ao*(.765+.41*grain)*indirect*(1.-.27*exp(-3.*abs(P.y-6.32)));
 c+=warm*.072*strip+sky*.087*light;
 #elif MODE==3
 c*=.48+.27*n.y+.13*grain+.23*light;
 c+=sky*(.061*glow+.049*fres)+warm*(.012+.027*strip);
 #elif MODE==4
 vec2 pos=P.xy+r.xy*((-.44-P.z)/min(-.001,r.z));
 float glint=spot(r.y-.33,.016)*spot(r.z,.55);
 float halo=band(pos.x+1.52,1.5,.13)*band(pos.y-1.8,.84,.05)*step(r.z,-.001);
 c=sky*(.27+.56*max(0.,r.y)+.68*glow)+warm*(glint+.56*halo);
 alpha=.046+.115*fres+.062*glow+.041*(halo+glint);
 #elif MODE==5
 float reach=max(.09,2.84-P.y);
 float x=abs(n.x)>.5?P.z:P.x;
 float halo=spot(fract((x+.65)/1.22)-.5,.072+.23*reach);
 c*=ao*(.68+.24*grain+.19*spot(P.y-1.87,1.15));
 c+=warm*(.16+.58*halo)*spot(P.y-2.57,.87);
 #elif MODE==6
 c*=1.35;
 #elif MODE==7
 float veil=spot(P.y-4.3,.03);
 c*=.98+.31*spot(P.y-4.54,1.3)+.046*fract(P.y*124.)-.29*veil;
 c*=.77+.23*arch(P.zy,.21);
 #elif MODE==8
 float shoe=spot(P.x-4.8,.51)*spot(P.z-1.97,.225)+spot(P.x-5.,.61)*spot(P.z-.12,.203);
 c*=(.77+.32*grain)*(.79+.19*n.y+.13*objects+.10*light-.55*shoe*max(n.y,0.));
 #elif MODE==9
 c=texture2D(plate,U).rgb;
 #else
 c*=ao*(.74+.34*grain)*(.72+.18*light+.09*n.y);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`
export function middleFinish(tex) {
  const make = galleryShader(tex, middleOrigin, fragment)
  const room = tex('/rooms/middleKingdomCD201308.jpg', 2200)
  return {
    wall: make(0xcebfaa, 2),
    ceiling: make(0xf8f5fa),
    floor: make(0xffffff, 1, room),
    metal: make(0x332f2d, 3),
    edge: make(0x676668, 3),
    chrome: make(0xada79b, 3),
    oak: make(0x7b5030),
    glass: make(0xffffff, 4),
    caseBack: make(0xc8ae8a, 5),
    lamp: make(0xffeed5, 6),
    screen: make(0xc6d9ed, 7),
    stone: make(0xd6cdc1, 8),
    card: make(0xe8e0d6, 8),
    band: make(0x987c59, 2),
    actual: make(0xffffff, 9, room),
  }
}
