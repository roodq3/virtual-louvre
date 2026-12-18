import { galleryShader } from '../egypt/egyptFinish.js'
import { earlyNewOrigin, earlyNewBounds, earlyNew } from './earlyNewKingdom.js'
// Bake the same footprints used by the movement solver into static GLSL.
// Wood colour is sampled below the central opening in CD201316.
const f = (n) => n.toFixed(4)
const footprints = earlyNewBounds
  .map(
    ([a, b, c, d]) => `
 shadow=min(shadow,rect(p-vec2(${f((a + b) * 0.5)},${f((c + d) * 0.5)}),vec2(${f((b - a) * 0.5)},${f((d - c) * 0.5)})));`,
  )
  .join('')
const contacts = earlyNew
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
 vec3 warm=vec3(1.,.691,.363);
 float wall=min(5.32-abs(p.x),6.64-abs(p.y));
 float wash=pool(p,vec2(.47,-3.97),vec2(2.06,1.41))+pool(p,vec2(-3.84,-1.94),vec2(1.21,2.2))+pool(p,vec2(.624,.07),vec2(2.48,1.52))+pool(p,vec2(.73,5.25),vec2(2.34,2.01));
 float grain=texture2D(plaster,(abs(n.y)>.72?p:vec2(n.x*n.x*P.z+n.z*n.z*P.x,P.y))*.65).g;
 vec3 c=tint;
 float alpha=1.;
 float ao=1.-.62*exp(-7.*max(P.y,0.));
 #if MODE==1
 float row=p.y/.116,seed=fract(floor(row)*.618);
 vec2 panel=vec2(p.x/1.51+.97*seed,row),coord=fract(panel);
 float ran=fract(floor(panel.x)*.321+seed*4.97);
 vec2 uv=vec2(.331+.079*ran+.261*coord.x,.018+.142*seed+.018*coord.y);
 vec3 board=textureGrad(plate,uv,dFdx(p)*vec2(.17,.15),dFdy(p)*vec2(.17,.15)).rgb;
 float lines=smoothstep(.479,.514+fwidth(panel.y),abs(coord.y-.5))+
    smoothstep(.496,.503+fwidth(panel.x),abs(coord.x-.5));
 float pores=texture2D(oak,p*vec2(.36,1.18)).g;
 float shadow=max(.0,wall);
 ${footprints}
 float fade=1.-.48*exp(-4.1*max(.0,shadow))-.21*exp(-13.*max(.0,shadow));
 vec2 reflected=P.xy+r.xy*((.68-P.z)/max(.001,r.z));
 float opening=pool(reflected,vec2(.786,1.97),vec2(1.6,1.13))*step(.001,r.z);
 vec2 light=p+r.xz*(2.37/max(.001,r.y));
 float strip=pool(light,vec2(.37,-3.55),vec2(1.78,.61))+pool(light,vec2(-4.42,-1.86),vec2(.64,1.86));
 c=mix(board,vec3(.25,.114,.046),.27)*(.46+.092*ran+.26*wash+.32*pores-.13*lines);
 c+=warm*(.033+.197*fres)*(.34+pores)*(.38+opening*.82+.51*strip+.25*wash);
 c*=fade;
 #elif MODE==2
 float light=spot(P.y-2.27,1.878);
 float corner=1.-.32*exp(-2.8*max(.0,5.42-P.y));
 float uplight=spot(P.y-3.57,1.62)*pool(p,vec2(-.43,.63),vec2(1.687,.91));
 c*=ao*corner*(.765+.453*grain)*(.61+.28*light+.21*wash+.12*n.y+.55*uplight);
 c+=.034*warm*wash*light;
 #elif MODE==3
 c*=.48+.26*n.y+.33*grain+.28*wash;
 c+=warm*(.014+.041*wash)*(.56+fres)+.19*vec3(.62,.68,.79)*fres;
 #elif MODE==4
 vec2 pos=P.xy+r.xy*((1.05-P.z)/max(.001,r.z));
 float opening=band(pos.x-.786,1.45,.071)*band(pos.y-1.98,1.03,.048)*step(.01,r.z);
 float bar=spot(pos.y-2.94,.037)*band(pos.x-.786,1.39,.025)*step(.01,r.z);
 float glint=spot(r.y-.26,.013)*spot(r.x,.76);
 c=vec3(.31,.32,.35)*(.47+.39*r.y)+warm*(.275*glint+.43*opening+bar);
 alpha=.034+.12*fres+.033*opening+.104*bar+.049*glint;
 #elif MODE==5
 float x=abs(n.x)>.5?P.z:P.x;
 float halo=spot(fract((x+.51)/1.41)-.5,.068+.22*max(.1,2.81-P.y));
 c*=ao*(.65+.36*grain+.23*spot(P.y-1.87,1.15));
 c+=warm*(.17+.63*halo)*spot(P.y-2.57,.63);
 #elif MODE==6
 c*=1.54;
 #elif MODE==7
 float ambient=1.;
 ${contacts}
 c*=ao*(.78+.32*grain)*(.76+.18*n.y+.10*wash)*max(.28,ambient);
 #elif MODE==8
 c=texture2D(plate,U).rgb;
 #else
 c*=(.704+.39*grain)*(.59+.22*wash+.11*n.y);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`
export function earlyNewFinish(tex) {
  const make = galleryShader(tex, earlyNewOrigin, fragment)
  const room = tex('/rooms/earlyNewKingdomCD201316.jpg', 2200)
  return {
    wall: make(0x9b5945, 2),
    red: make(0xb26857, 2),
    ceiling: make(0xf0d9c8),
    floor: make(0xffffff, 1, room),
    metal: make(0x2d2524, 3),
    edge: make(0x5b5351, 3),
    chrome: make(0xaa9982, 3),
    oak: make(0x986447),
    glass: make(0xffffff, 4),
    caseBack: make(0xd2b998, 5),
    lamp: make(0xffeac1, 6),
    stone: make(0xe1d3c8, 7),
    card: make(0xefe4d4, 7),
    band: make(0xac8056, 2),
    actual: make(0xffffff, 8, room),
  }
}
