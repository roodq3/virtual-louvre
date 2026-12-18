import { galleryShader } from '../egypt/egyptFinish.js'
import { saltOrigin, saltBounds, salt } from './salt.js'
// Bake the same footprints used by the movement solver into static GLSL.
// Room details and canopy ornaments are taken from _MG_9949.
const f = (n) => n.toFixed(4)
const footprints = saltBounds
  .map(
    ([a, b, c, d]) => `
 shadow=min(shadow,rect(p-vec2(${f((a + b) * 0.5)},${f((c + d) * 0.5)}),vec2(${f((b - a) * 0.5)},${f((d - c) * 0.5)})));`,
  )
  .join('')
const contacts = salt
  .map(
    (w) => `
 ambient-=.46*spot(length((P.xz-vec2(${f(w.u)},${f(w.d)}))/vec2(${f(0.039 + w.width * 0.64)},${f(0.038 + (0.01 * w.measuredCm[0].depth || w.width) * 0.57)})),1.)*spot(P.y-${f(w.base)},.16);`,
  )
  .join('')
const projectedShadows = salt
  .filter((w) => w.number === 3)
  .map(
    (w) =>
      `shadow=min(shadow,rect(P.zy-vec2(${f(w.d + 0.021)},${f(w.y - 0.042)}),vec2(${f(w.width * 0.475)},${f(w.height * 0.483)})));`,
  )
  .join('\n')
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
 float wall=min(5.287-abs(p.x),4.384-abs(p.y));
 vec2 wuv=abs(n.y)>.72?p:vec2(P.x*n.z*n.z+P.z*n.x*n.x,P.y);
 float grain=texture2D(plaster,wuv*.57).g;
 float timber=texture2D(oak,wuv*vec2(1.07,.26)).g;
 float base=1.-.64*exp(-7.2*max(P.y,0.));
 float shaft=pool(p,vec2(-3.65,-.77),vec2(2.81,1.38));
 float wash=pool(p,vec2(-2.22,-1.913),vec2(.95,.94))+pool(p,vec2(2.024,-1.12),vec2(1.41,2.38))+pool(p,vec2(-2.21,.62),vec2(.83,.88));
 float alcove=pool(p,vec2(0.,-3.74),vec2(2.08,1.06));
 float crown=pool(p,vec2(0.,-2.82),vec2(2.23,1.46))*spot(P.y-4.32,.883);
 vec2 win=P.zy+r.zy*((-5.27-P.x)/(r.x+.00001));
 float sky=band(win.x+.82,1.16,.15)*band(win.y-2.173,1.84,.12)*step(r.x,-.001);
 float frame=spot(win.x+.82,.046)+spot(win.y-2.93,.04);
 vec3 c=tint;
 float alpha=1.;
 #if MODE==1
 float col=floor((p.x+.214)/.812);
 float signRow=mod(col,2.)*2.-1.;
 vec2 wood=vec2((p.x+.214)/.812,(p.y+signRow*p.x)/.154);
 vec2 panel=fract(wood);
 float seed=fract(col*.673+floor(wood.y)*.823);
 vec2 grad=wood*vec2(.55,.114);
 vec3 tone=textureGrad(oak,panel*vec2(.55,.114)+vec2(seed*.403,seed*.83),dFdx(grad),dFdy(grad)).rgb;
 float seams=smoothstep(.475,.51+fwidth(wood.y),abs(panel.y-.5))+.88*smoothstep(.489,.509+fwidth(wood.x),abs(panel.x-.5));
 float shadow=max(.0,wall);
 ${footprints}
 float dark=1.-.49*exp(-3.71*max(.0,shadow))-.17*exp(-14.*max(.0,shadow));
 vec2 lamp=p+r.xz*(2.26/max(.001,r.y));
 float strip=pool(lamp,vec2(1.93,-1.),vec2(.48,1.882))+pool(lamp,vec2(-2.215,-1.92),vec2(.61,.816));
 c=mix(tone*vec3(.68,.42,.27),vec3(.184,.078,.035),.44)*(.61+.38*seed-.22*seams)*(.75+.33*wash+.34*shaft);
 c+=(.029+.19*fres)*(.53+timber)*(warm*(.22+.21*wash+.48*strip)+cool*(.07+.46*shaft+sky*.99*(1.-.5*frame)));
 c*=dark;
 #elif MODE==2
 vec3 color=texture2D(plate,vec2(.484,.352)+.046*sin(wuv*1.74)).rgb;
 float corner=1.-.47*exp(-2.55*max(0.,min(5.12-P.y,abs(n.x)>.7?4.4-abs(p.y):5.28-abs(p.x))));
 float shade=1.-alcove*.44*(1.-spot(P.y-2.02,1.29));
 c=mix(tint,color,.18)*(.781+.39*grain)*corner*shade*(.63+.26*wash+.31*shaft+.19*spot(P.y-2.17,1.296));
 #elif MODE==3
 c*=base*(.69+.36*n.y+.51*grain+.34*wash+.14*shaft);
 c+=cool*(.008+.018*wash+.017*shaft)*(.47+.66*max(r.y,0.))+.087*cool*fres;
 #elif MODE==4
 vec2 pos=P.xy+r.xy*((-2.79-P.z)/(r.z+.00001));
 float glint=spot(abs(pos.x)-2.017,.133)*band(pos.y-2.146,1.88,.043)*step(r.z,-.01);
 vec2 hit=p+r.xz*((2.26-P.y)/max(.001,r.y));
 float stripe=spot(hit.x-1.812,.028)*band(hit.y+1.,1.524,.104);
 c=vec3(.37,.396,.48)*(.42+.47*r.y)+warm*(.375*stripe+.596*glint)+cool*.695*sky;
 alpha=.029+.105*fres+.078*sky*(1.-.36*frame)+.147*stripe+.083*glint;
 #elif MODE==5
 float shine=spot(r.y-.33,.138)*(.58+.52*abs(r.z))+.77*spot(r.x+.75,.087);
 c*=base*(.49+.88*timber+.212*n.y+.212*wash+.188*shaft+.54*crown);
 c+=warm*tint.r*(.39*shine+.13*fres+.44*crown);
 #elif MODE==6
 c*=1.39;
 #elif MODE==7
 float ambient=1.;
 ${contacts}
 c*=base*(.84+.338*grain)*(.76+.31*n.y+.17*wash)*max(.29,ambient);
 #elif MODE==8
 vec3 gold=texture2D(plate,U).rgb;
 float leaf=smoothstep(.041,.27,gold.r)*(1.-.68*gold.b);
 float glint=spot(r.x+.38,.14)+.37*spot(r.y-.354,.141);
 c=gold*(1.26+.22*grain+.15*wash+.19*shaft+.25*crown)+warm*leaf*(.06+.089*glint+.028*fres);
 #elif MODE==9
 c*=base*(.51+1.01*timber+.232*n.y+.211*wash+.181*shaft+.33*crown);
 c+=warm*(.007+.039*fres)+cool*(.003+.023*shaft*spot(P.y-1.1,.64));
 #elif MODE==10
 float shade=.24+.71*smoothstep(.0,.25,1.-abs(U.x*2.-1.));
 c=vec3(.835,.924,1.)*(.73+.62*shade+.081*grain);
 #elif MODE==11
 c=texture2D(plate,U).rgb;
 #elif MODE==13
 c=texture2D(plate,U).rgb;
 if(P.x<0.&&c.r<.103)discard;
 if(P.x>0.)c=mix(tint,c,smoothstep(.017,.082,c.r));
 #elif MODE==12
 // Grazing light falls off along the margins of each carved stone.
 float shadow=10.;
 ${projectedShadows}
 float u=P.z;
 float light=spot(u+2.105,.31)+spot(u+1.153,.389)+spot(u+.547,.309)+spot(u-.081,.424);
 c*=base*(.41+.52*grain+.47*light*spot(P.y-1.61,.79));
 c+=vec3(.028,.046,.072)*spot(P.y-2.2,.345);
 c*=1.-.61*exp(-19.*max(.0,shadow))*spot(P.x-2.223,.075);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`

export function saltFinish(tex) {
  const make = galleryShader(tex, saltOrigin, fragment),
    photo = tex('/rooms/salt_MG_9949.jpg', 2200)
  return {
    ensemble: make(0x272839, 13, photo),
    plate: make(0xffffff, 8, photo),
    actual: make(0xffffff, 11, photo),
    floor: make(0xffffff, 1),
    window: make(0xffffff, 10),
    wall: make(0xa65632, 2, photo),
    red: make(0x8e4230, 2, photo),
    gold: make(0xb78242, 5),
    bright: make(0xd3a755, 5),
    dark: make(0x311911, 9),
    oak: make(0x693925, 9),
    wood: make(0x462a21, 9),
    trim: make(0x96724a, 9),
    lamp: make(0xffefd5, 6),
    metal: make(0x131829, 3),
    chrome: make(0x657281, 3),
    edge: make(0x2a3041, 3),
    glass: make(0xffffff, 4),
    stone: make(0xe2cfae, 7),
    screen: make(0x343949, 12),
  }
}
