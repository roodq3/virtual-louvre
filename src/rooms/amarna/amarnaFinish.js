import { galleryShader } from '../egypt/egyptFinish.js'
import { amarnaOrigin, amarnaBounds, amarna } from './amarna.js'
// Bake the same footprints used by the movement solver into static GLSL.
// Wood colour is sampled at the front of AD100321.
const f = (n) => n.toFixed(4)
const footprints = amarnaBounds
  .map(
    ([a, b, c, d]) => `
 shadow=min(shadow,rect(p-vec2(${f((a + b) * 0.5)},${f((c + d) * 0.5)}),vec2(${f((b - a) * 0.5)},${f((d - c) * 0.5)})));`,
  )
  .join('')
const contacts = amarna
  .map(
    (w) => `
 ambient-=.46*spot(length((P.xz-vec2(${f(w.u)},${f(w.d)}))/vec2(${f(0.039 + w.width * 0.64)},${f(0.038 + (0.01 * w.measuredCm[0].depth || w.width) * 0.57)})),1.)*spot(P.y-${f(w.base)},.16);`,
  )
  .join('')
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
float pool(vec2 p,vec2 a,vec2 b){vec2 t=(p-a)/b;return exp(-dot(t,t));}
void main(){
 vec3 v=normalize(V),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float fres=pow(max(0.,1.-dot(v,n)),3.);
 vec2 p=P.xz;
 vec3 warm=vec3(1.,.736,.42),cool=vec3(.53,.71,1.);
 float wall=min(5.295-abs(p.x),4.259-abs(p.y));
 float wash=pool(p,vec2(1.86,.06),vec2(1.43,1.29))+pool(p,vec2(-1.83,2.34),vec2(2.,1.24))+pool(p,vec2(-1.91,-2.16),vec2(1.95,1.21));
 float wallLight=spot(p.x+4.68,1.52)*(.32+.9*spot(p.y,1.12));
 vec2 wuv=abs(n.y)>.72?p:vec2(n.x*n.x*P.z+n.z*n.z*P.x,P.y);
 float grain=texture2D(plaster,wuv*.57).g;
 float timber=texture2D(oak,wuv*vec2(1.37,.27)).g;
 float ao=1.-.68*exp(-6.*max(P.y,0.));
 float gate=spot(abs(p.x)-3.705,1.28)*spot(abs(p.y)-4.32,1.31);
 vec3 c=tint;
 float alpha=1.;
 #if MODE==1
 // Mirror the grain from one half of the point de Hongrie to the other.
 float row=(p.y+.16)/.752;
 float sx=mod(floor(row),2.)*2.-1.;
 vec2 coord=vec2(fract(row),(p.x+sx*fract(row)*.752)/.164);
 float rand=fract(floor(row)*.291+floor(coord.y)*.437);
 vec2 board=fract(coord);
 vec2 uv=vec2(.405+.183*board.x+.022*rand,.046+.042*rand+.017*board.y);
 vec2 continuous=vec2(row*.183,(p.x+sx*p.y)*.104);
 vec3 pat=textureGrad(plate,uv,dFdx(continuous),dFdy(continuous)).rgb;
 float seams=smoothstep(.476,.507+fwidth(coord.y),abs(board.y-.5))+.93*smoothstep(.493,.502+fwidth(row),abs(board.x-.5));
 float fibres=textureGrad(oak,board*vec2(.97,.093)+rand,dFdx(continuous)*4.,dFdy(continuous)*4.).g;
 float shadow=max(.0,wall);
 ${footprints}
 float occlusion=1.-.52*exp(-4.7*max(.0,shadow))-.27*exp(-15.*max(.0,shadow));
 vec2 opening=P.xy+r.xy*((sign(r.z)*4.24-P.z)/(r.z+.00001));
 float daylight=spot(abs(opening.x)-3.705,.78)*spot(opening.y-1.72,1.67);
 vec2 lamp=p+r.xz*(2.34/max(.001,r.y));
 float strip=pool(lamp,vec2(1.86,.06),vec2(.78,.58))+pool(lamp,vec2(-1.84,2.36),vec2(1.79,.62))+pool(lamp,vec2(-1.91,-2.16),vec2(1.66,.62));
 float scuff=.63+.69*fibres;
 c=mix(pat,vec3(.29,.122,.038),.32)*(.55+.35*rand+.57*fibres-.28*seams)*(.76+.32*wash+.35*gate+.15*wallLight);
 c+=scuff*(.035+.286*fres)*(warm*(.29+.26*wash+strip*.87)+cool*(.12+daylight*.99));
 c*=occlusion;
 #elif MODE==2
 vec2 sampleAt=vec2(.544,.779)+.062*sin(wuv*1.68);
 vec3 stucco=texture2D(plate,sampleAt).rgb;
 float edge=min(5.42-P.y,abs(n.x)>.61?4.23-abs(p.y):5.29-abs(p.x));
 float glow=spot(P.y-2.79,1.89);
 float reliefShade=1.-spot(p.x+5.24,.33)*spot(p.y-.16,.66)*spot(P.y-1.29,1.89)*.51;
 c=mix(stucco,tint,.39)*(.68+.58*grain)*(.59+.24*glow+.14*wash+.355*wallLight+.15*gate)*reliefShade;
 c*=1.-.57*exp(-3.37*max(0.,edge));
 #elif MODE==3
 c*=ao*(.69+.29*n.y+.49*grain+.27*wash+.16*gate);
 c+=cool*(.009+.017*wash+.018*wallLight)*(.46+.66*max(r.y,0.))+.084*cool*fres;
 #elif MODE==4
 // Reflected light of the nearest pair of passageways and the canopy.
 vec2 pos=P.xy+r.xy*((sign(r.z)*4.29-P.z)/(r.z+.00001));
 float opening=band(abs(pos.x)-3.705,.776,.078)*band(pos.y-1.86,1.72,.055);
 float lintel=spot(pos.y-3.58,.034)*band(abs(pos.x)-3.705,.98,.052);
 vec2 hit=p+r.xz*((2.34-P.y)/max(.001,r.y));
 float rail=spot(abs(hit.y-2.36)-.364,.029)*band(hit.x+1.77,1.2,.013)+spot(abs(hit.y+2.16)-.347,.025)*band(hit.x+1.95,1.198,.013);
 c=vec3(.39,.42,.49)*(.45+.41*r.y)+warm*(.34*rail+.64*lintel)+cool*.52*opening;
 alpha=.031+.105*fres+.052*opening+.16*rail+.119*lintel;
 #elif MODE==5
 float gloss=spot(dot(r,normalize(vec3(.71,.81,-.55)))-1.,.079)+.63*spot(r.y-.39,.138);
 c*=ao*(.55+timber+.27*n.y+.13*wash+.13*gate);
 c+=warm*(gloss*.39+.12*fres)*tint.r;
 #elif MODE==6
 c*=1.61;
 #elif MODE==7
 float ambient=1.;
 ${contacts}
 c*=ao*(.77+.39*grain)*(.85+.27*n.y+.18*wash)*max(.28,ambient);
 #elif MODE==8
 c=texture2D(plate,U).rgb*(1.29+.35*grain+.16*wash+.18*gate);
 #elif MODE==9
 c*=ao*(.49+timber+.27*n.y+.25*wash+.16*gate);
 c+=warm*(.008+.046*fres);
 #else
 c*=.59+.44*grain+.09*wash+.18*wallLight+.14*gate;
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`
export function amarnaFinish(tex) {
  const make = galleryShader(tex, amarnaOrigin, fragment)
  const room = tex('/rooms/amarnaAD100321.jpg', 2200)
  return {
    wall: make(0xb56631, 2, room),
    floor: make(0xffffff, 1, room),
    plate: make(0xffffff, 8, room),
    oak: make(0x612c19, 9),
    dark: make(0x351611, 9),
    gold: make(0xb38240, 5),
    bright: make(0xe9bc68, 5),
    metal: make(0x151928, 3),
    edge: make(0x394354, 3),
    chrome: make(0x798585, 3),
    lamp: make(0xfff0c7, 6),
    stone: make(0xf4dec0, 7),
    glass: make(0xffffff, 4),
    back: make(0xb76d4d, 7),
    ceiling: make(0x673724),
    card: make(0xffedd0, 7),
  }
}
