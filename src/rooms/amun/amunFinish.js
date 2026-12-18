import { galleryShader } from '../egypt/egyptFinish.js'
import { amunOrigin, amunBounds, amun } from './amun.js'
// Bake the same footprints used by the movement solver into static GLSL.
// Room details and door ornaments are taken from CD201327.
const f = (n) => n.toFixed(4)
const footprints = amunBounds
  .map(
    ([a, b, c, d]) => `
 shadow=min(shadow,rect(p-vec2(${f((a + b) * 0.5)},${f((c + d) * 0.5)}),vec2(${f((b - a) * 0.5)},${f((d - c) * 0.5)})));`,
  )
  .join('')
const contacts = amun
  .map(
    (w) => `
 ambient-=.46*spot(length((P.xz-vec2(${f(w.u)},${f(w.d)}))/vec2(${f(0.039 + w.width * 0.64)},${f(0.038 + (0.01 * w.measuredCm[0].depth || w.width) * 0.57)})),1.)*spot(P.y-${f(w.base)},.16);`,
  )
  .join('')
const projectedShadows = amun
  .filter((w) => w.number === 8 || w.number === 7)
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
 float wall=min(5.33-abs(p.x),5.08-abs(p.y));
 vec2 wuv=abs(n.y)>.72?p:vec2(P.x*n.z*n.z+P.z*n.x*n.x,P.y);
 float grain=texture2D(plaster,wuv*.57).g;
 float timber=texture2D(oak,wuv*vec2(1.07,.26)).g;
 float base=1.-.54*exp(-6.8*max(P.y,0.));
 float shaft=pool(p,vec2(2.43,1.03),vec2(3.73,1.53));
 float wash=pool(p,vec2(-3.27,3.06),vec2(.88,.89))+pool(p,vec2(-2.61,.72),vec2(.82,1.13))+pool(p,vec2(2.06,3.05),vec2(1.08,2.14))+pool(p,vec2(1.7,-2.17),vec2(1.14,1.59));
 float passage=pool(p,vec2(.18,5.29),vec2(1.67,2.64));
 float crown=spot(P.y-4.92,.91)*(.7+.4*spot(p.x,2.1));
 vec2 win=P.zy+r.zy*((5.23-P.x)/(r.x+.00001));
 float sky=band(win.x-1.696,1.046,.28)*band(win.y-2.636,1.984,.24)*step(.001,r.x);
 float frame=spot(win.x-1.696,.067)+spot(win.y-3.74,.073);
 vec3 c=tint;
 float alpha=1.;
 #if MODE==1
 // Framed parquet squares with diagonal infill. Sample gradients across
 // joints in the original plank basis to preserve the grain at a distance.
 vec2 tile=p/1.46;
 vec2 cell=floor(tile);
 vec2 local=fract(tile)-.5;
 vec2 rim=abs(local);
 bool side=rim.x>rim.y;
 float border=max(rim.x,rim.y);
 float parity=mod(cell.x+cell.y,2.)*2.-1.;
 vec2 board=(local.x+vec2(parity,-parity)*local.y)*vec2(.707107,6.);
 vec2 grad=(tile.x+vec2(parity,-parity)*tile.y)*vec2(.707107,6.);
 if(border>.402){
 board=side?local.yx:local;
 grad=side?tile.yx:tile;
 board.y*=10.;grad.y*=10.;
 }
 float seed=fract(dot(cell,vec2(.579,.339))+.613*floor(board.y));
 vec2 uv=vec2(board.x,fract(board.y)*.145)+seed*vec2(.823,.457);
 vec3 tone=textureGrad(oak,uv,dFdx(grad)*vec2(1.,.145),dFdy(grad)*vec2(1.,.145)).rgb;
 float seam=1.-smoothstep(.001,.003+fwidth(border),min(.5-border,abs(border-.402)));
 if(border<.402)seam=max(seam,1.-smoothstep(.003,.011+fwidth(grad.y),.5-abs(fract(board.y)-.5)));
 float shadow=max(.0,wall);
 ${footprints}
 float dark=1.-.58*exp(-3.91*max(.0,shadow))-.21*exp(-18.*max(.0,shadow));
 vec2 lamp=p+r.xz*(2.13/max(.001,r.y));
 float strip=pool(lamp,vec2(2.03,3.14),vec2(.56,1.95))+pool(lamp,vec2(-2.66,.724),vec2(.48,.91))+pool(lamp,vec2(1.7,-2.21),vec2(.62,1.63));
 float amber=pool(p,vec2(1.18,2.72),vec2(1.11,2.62))+.39*passage;
 c=mix(tone*vec3(.79,.58,.342),vec3(.177,.091,.039),.37)*(.513+.314*seed-.201*seam)*(.611+.43*wash+.45*shaft+.618*amber);
 c+=(.02+.143*fres)*(.52+timber)*(warm*(.27+.24*wash+.74*strip+.51*amber)+cool*(.065+.33*shaft+sky*.84*(1.-.51*frame)));
 c*=dark*.87;
 #elif MODE==2
 c*=base*(.48+timber+.27*grain+.186*wash+.25*shaft+.21*passage+.4*crown);
 c+=warm*(.003+.023*fres+.008*passage);
 #elif MODE==3
 c*=base*(.69+.36*n.y+.51*grain+.34*wash+.14*shaft);
 c+=cool*(.008+.018*wash+.017*shaft)*(.47+.66*max(r.y,0.))+.087*cool*fres;
 #elif MODE==4
 vec2 pos=P.xy+r.xy*((5.13-P.z)/(r.z+.00001));
 float glint=spot(abs(pos.x-.18)-1.45,.162)*band(pos.y-2.078,1.88,.043)*step(.01,r.z);
 vec2 hit=p+r.xz*((2.26-P.y)/max(.001,r.y));
 float stripe=spot(hit.x-1.673,.028)*band(hit.y-3.09,1.524,.104);
 c=vec3(.314,.299,.297)*(.42+.47*r.y)+warm*(.375*stripe+.596*glint)+cool*.695*sky;
 alpha=.029+.105*fres+.078*sky*(1.-.36*frame)+.147*stripe+.071*glint;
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
 c=gold*(1.07+.22*grain+.15*wash+.19*shaft+.25*crown)+warm*leaf*(.06+.089*glint+.028*fres);
 #elif MODE==9
 c*=base*(.51+1.01*timber+.232*n.y+.211*wash+.181*shaft+.33*crown);
 c+=warm*(.007+.039*fres)+cool*(.003+.023*shaft*spot(P.y-1.1,.64));
 #elif MODE==10
 float shade=.24+.71*smoothstep(.0,.25,1.-abs(U.x*2.-1.));
 c=vec3(.835,.924,1.)*(.73+.62*shade+.081*grain);
 #elif MODE==12
 // Grazing light falls off along the margins of each carved stone.
 float shadow=10.;
 ${projectedShadows}
 float u=P.z;
 float light=spot(u+2.17,.374)+spot(u-2.18,.461)+spot(u-3.37,.381)+spot(u-4.276,.383);
 c*=base*(.41+.52*grain+.47*light*spot(P.y-1.61,.79));
 c+=vec3(.028,.046,.072)*spot(P.y-2.2,.345);
 c*=1.-.61*exp(-19.*max(.0,shadow))*spot(P.x-2.18,.098);
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`

export function amunFinish(tex) {
  const make = galleryShader(tex, amunOrigin, fragment),
    photo = tex('/rooms/amunCD201327.jpg', 2200)
  return {
    plate: make(0xffffff, 8, photo),
    floor: make(0xffffff, 1),
    window: make(0xffffff, 10),
    wall: make(0x623b27, 2, photo),
    gold: make(0xb78242, 5),
    dark: make(0x311911, 9),
    oak: make(0x764933, 9),
    wood: make(0x462a21, 9),
    trim: make(0x96724a, 9),
    lamp: make(0xffefd5, 6),
    metal: make(0x121319, 3),
    chrome: make(0x635c57, 3),
    edge: make(0x29282b, 3),
    glass: make(0xffffff, 4),
    stone: make(0xe2cfae, 7),
    screen: make(0x242329, 12),
  }
}
