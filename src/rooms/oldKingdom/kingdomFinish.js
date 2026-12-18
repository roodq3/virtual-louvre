import { galleryShader } from '../egypt/egyptFinish.js'
import { kingdomOrigin } from './oldKingdom.js'

const frag = `
uniform sampler2D plate,plaster,oak;
uniform vec3 tint;
varying vec3 V,P,N;
varying vec2 U;
float sq(float x){return x*x;}
float spot(float a,float w){return exp(-sq(a/w));}
float rect(vec2 p,vec2 r){
 vec2 b=abs(p)-r;
 return min(max(b.x,b.y),0.)+length(max(b,vec2(0.)));
}
float bay(float z){
 return min(min(abs(z+11.),abs(z+6.71)),min(abs(z+1.83),abs(z-4.48)));
}
float strip(float x,float w,float f){return 1.-smoothstep(w,w+f,abs(x));}
void main(){
 vec3 n=normalize(N),v=normalize(V);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float fres=pow(clamp(1.-dot(n,v),0.,1.),3.);
 float windowLight=spot(bay(P.z),1.87)*spot(P.x-5.1,4.13);
 vec2 bounce=P.zy+r.zy*((5.2-P.x)/max(.0001,r.x));
 float shine=step(.001,r.x)*strip(bay(bounce.x),.97,.54)*strip(bounce.y-3.35,2.33,.75);
 shine*=1.-.32*spot(bounce.y-4.88,.12)-.16*spot(bay(bounce.x),.11);
 vec3 blue=vec3(.59,.774,1.),gold=vec3(1.,.776,.441);
 float wallDist=min(5.18-abs(P.x),13.-abs(P.z));
 float dark=1.-.44*exp(-6.*max(P.y,0.));
 vec2 q=abs(n.y)>.6?P.xz:vec2(abs(n.x)>.67?P.z:P.x,P.y);
 float grain=texture2D(plaster,q*.58).g;
 float days=.48+.24*max(0.,n.y)-.077*n.x+.24*windowLight;
 float case8=spot(P.x-4.,.92)*spot(P.z-7.89,1.36);
 float case5=spot(P.x-1.16,.83)*spot(P.z-9.86,.78);
 float scribe=spot(length(P.xz-vec2(1.2,-.54)),.86);
 float back=spot(P.z+12.85,.78)*spot(P.x-3.65,1.24);
 float glowing=case8+.85*case5+scribe+back;
 vec3 c=tint;float alpha=1.;
 #if MODE==1
 // Short samples from the unobstructed boards in the lower centre of CD100846.
 float row=P.z/.117,seed=fract(floor(row)*.618034);
 vec2 board=vec2(P.x/1.52+.98*seed,row);
 float tone=fract(floor(board.x)*.317+seed*5.04);
 vec2 f=fract(board);
 vec2 st=vec2(.38+.205*f.x,.027+.197*tone+.019*f.y);
 vec3 wood=textureGrad(plate,st,dFdx(P.xz)*.15,dFdy(P.xz)*.15).rgb;
 vec2 edge=abs(f-.5);
 float joint=max(smoothstep(.497,.5+fwidth(board.x),edge.x),smoothstep(.485,.52+fwidth(board.y),edge.y));
 float a=rect(P.xz-vec2(.535,2.255),vec2(.225,7.395));
 a=min(a,rect(P.xz-vec2(1.135,9.92),vec2(.835,.39)));
 a=min(a,rect(P.xz-vec2(4.07,7.895),vec2(.51,1.16)));
 a=min(a,rect(P.xz-vec2(1.21,-.54),vec2(.39)));
 a=min(a,rect(P.xz-vec2(1.99,-10.92),vec2(.313)));
 a=min(a,rect(P.xz-vec2(3.97,-5.94),vec2(.49,.80)));
 a=min(a,rect(P.xz-vec2(4.,-8.78),vec2(.41,.79)));
 float d=max(0.,min(a,wallDist));
 float shade=1.-.58*exp(-4.46*d)-.27*exp(-17.*d);
 float fleck=texture2D(oak,P.xz*vec2(.46,.98)).g;
 float brightness=.89+.1*seed+.21*windowLight+.06*glowing;
 c=mix(wood,vec3(.181,.103,.052),.27)*brightness*(.89+.12*tone+.26*fleck-.24*joint);
 vec2 lid=P.xy+r.xy*((9.98-P.z)/max(.001,r.z));
 float warm=strip(lid.x-1.135,.75,.49)*strip(lid.y-1.45,.9,.42)*step(.001,r.z);
 c+=(.05+.83*fleck)*(.065+fres*.45)*(blue*(.22+2.62*shine+.36*windowLight)+gold*(warm+.87*glowing));
 c*=shade;
 #elif MODE==2
 float corner=1.-.32*exp(-2.*max(0.,wallDist+.04))-.25*exp(-3.*abs(7.45-P.y));
 float indirect=.53+.38*spot(P.y-2.67,3.24)+windowLight*.33;
 c*=corner*dark*(.75+.4*grain)*indirect;
 c+=blue*(.064*windowLight)+gold*.08*glowing;
 #elif MODE==3
 c*=days+.086;
 c+=blue*(.048*shine+.088*fres)+gold*(.012+.05*glowing)*max(0.,n.y);
 #elif MODE==4
 vec2 hit=P.zy+r.zy*((.7-P.x)/min(-.001,r.x));
 float light=strip(hit.x-9.95,.36,.073)*strip(hit.y-1.52,.85,.08)*step(r.x,-.01);
 float glint=spot(r.y-.35,.012)*(.42+.45*spot(r.z,.8));
 c=mix(vec3(.087,.119,.162),blue,.63*max(0.,r.y))+shine*.58*blue+gold*(glint+light);
 alpha=.051+.13*fres+.071*shine+.041*(light+glint);
 #elif MODE==5
 float fall=max(.08,1.89-P.y);
 float halo=spot(min(abs(P.x-.75),abs(P.x-1.56)),.045+fall*.39);
 float shade=(1.-abs(n.y))*strip(P.x-1.57,.261,.048)*strip(P.y-1.23,.185,.05);
 c*=dark*(.61+.1*grain+.14*spot(P.y-1.24,1.14)-shade*.51);
 c+=gold*(.15+.38*halo)*spot(P.y-1.7,.68);
 #elif MODE==6
 c*=1.24;
 #elif MODE==7
 float line=fract(P.y*87.);
 float roll=spot(P.y-4.81,.021);
 c*=.91+.35*spot(P.y-3.,2.4)-.25*roll+.06*line;
 c*=.91-.25*exp(-9.*abs(6.47-P.y))-.12*exp(-5.*abs(.85-P.y));
 #elif MODE==8
 float contact=strip(P.x-4.07,.217,.069)*
     max(max(strip(P.z-8.65,.213,.06),strip(P.z-8.12,.222,.052)),
         max(strip(P.z-7.58,.081,.034),strip(P.z-7.15,.117,.044)));
 contact+=spot(P.x-1.21,.27)*spot(P.z+.54,.23)+spot(P.x-1.99,.11)*spot(P.z+10.92,.13);
 c*=(.899+.28*grain)*(.76+.12*n.y+.18*glowing-.44*contact*max(0.,n.y));
 #elif MODE==9
 c=texture2D(plate,U).rgb;
 #else
 c*=dark*(.84+.44*grain)*(days+.086);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`
export function kingdomFinish(tex) {
  const make = galleryShader(tex, kingdomOrigin, frag)
  return {
    wall: make(0xb6b1a4, 2),
    ceiling: make(0xf1e6d7),
    floor: make(0xffffff, 1, tex('/rooms/oldKingdomCD100846.jpg', 2200)),
    metal: make(0x373639, 3),
    edge: make(0x676664, 3),
    chrome: make(0x9c9384, 3),
    oak: make(0x835134),
    glass: make(0xffffff, 4),
    caseBack: make(0xc9b999, 5),
    lamp: make(0xffedc3, 6),
    screen: make(0xcbdbee, 7),
    stone: make(0xeddabc, 8),
    card: make(0xffedcb, 8),
    shadow: make(0x30281e),
    band: make(0x817661, 2),
    actual: make(0xffffff, 9, tex('/rooms/oldKingdomCD100846.jpg', 2200)),
  }
}
