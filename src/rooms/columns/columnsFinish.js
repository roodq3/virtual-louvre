import * as T from 'three'
import { columnsOrigin } from './columns.js'
// Polished stone, the porphyry checker bands and the floor medallion in
// AE240817. Reflect the windows and illuminated case on the walking plane.
export function columnsFinish(tex, layer, color) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [layer]: 1 },
    uniforms: {
      origin: { value: new T.Vector3(columnsOrigin[0], 0, columnsOrigin[1]) },
      tint: { value: new T.Color(color) },
      ...(layer === 'MIRROR' ? { door: { value: tex('/rooms/columns645.jpg', 1482) } } : {}),
      plaster: { value: tex('/textures/plaster.jpg') },
      gold: { value: tex('/textures/gold.jpg') },
    },
    vertexShader: `uniform vec3 origin; varying vec3 p,n,eye;varying vec2 st;
 void main(){vec4 world=modelMatrix*vec4(position,1.);p=world.xyz-origin;n=mat3(modelMatrix)*normal;st=uv;eye=cameraPosition-world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader: `uniform sampler2D plaster,gold,door;uniform vec3 tint;varying vec3 p,n,eye;varying vec2 st;
 float boxShadow(vec2 o,vec2 s,float blur){vec2 a=max(abs(o)-s,0.)/blur;return exp(-dot(a,a));}
 float noise(vec2 x){return fract(sin(dot(x,vec2(75.23,34.49)))*47958.31);}
 float line(float d,float w){return 1.-smoothstep(w,w+max(.001,fwidth(d)),abs(d));}
 void main(){
 vec3 N=normalize(n),V=normalize(eye),R=reflect(-V,N);
 vec2 q=abs(p.xz);
 vec2 uv=abs(N.y)>.72?p.xz:vec2(abs(N.z)>.7?p.x:p.z,p.y);
 vec3 grain=texture2D(plaster,uv*.48).rgb;
 #ifdef METAL
 float b=texture2D(gold,uv*.29).r;
 #else
 float b=texture2D(plaster,uv*.183+grain.r*.018).g;
 #endif
 float light=.68+.21*max(0.,N.y)+.32*max(0.,dot(normalize(vec3(.2,.6,-.96)),N))+.12*max(0.,N.x);
 light*=.94+.11*max(0.,1.-p.z*.26)-.41*exp(-abs(p.y)*4.);
 vec3 c=tint;
 #ifdef METAL
 float flash=pow(max(0.,dot(R,normalize(vec3(.2,.39,-.74)))),17.);
 float stripes=.5+.5*sin(9.*R.y+2.*R.x);
 c=(.53+.83*b)*tint*(.38+1.34*stripes*stripes+.5*light)+vec3(1.,.78,.48)*flash;
 #else
 float coarse=sin(1.23*uv.y-.95*uv.x+1.1*sin(uv.x*.87)+.41*b+grain.r*.17+sin(uv.y*2.33+uv.x)*.25);
 float vein=pow(max(0.,1.-abs(coarse)),13.);
 float mottling=.79+.22*b+.31*(grain.r-.5)-.24*vein;
 #ifdef FLOOR
 const vec3 cream=vec3(.79,.717,.63),red=vec3(.33,.129,.083),stone=vec3(.218,.198,.162);
 float a=max(q.x,q.y);
 float o=max(a,(q.x+q.y)*.7071068);
 float r=length(q);
 float theta=atan(p.z,p.x+.00001);
 vec2 t=vec2(p.x+p.z,p.x-p.z)*3.71;
 c=mix(cream,red,mod(floor(t.x)+floor(t.y),2.));
 float joints=min(abs(fract(t.x+.5)-.5),abs(fract(t.y+.5)-.5));
 c*=.83+.34*noise(floor(t))-.37*line(joints,.006);
 if(a<2.74||a>3.65){
 c=cream;
 if(a<2.56||a>3.82)c=stone;
 if(a<2.42||a>3.91)c=cream;
 if(a<2.23)c=vec3(.18,.134,.115);
 if(a>4.05)c=mix(cream,vec3(.47,.299,.213),.34+.25*sin(p.x*2.));
 if(a>4.27)c=mix(stone,cream,.14+.6*mod(floor(p.x/.64)+floor(p.z/.64),2.));
 if(o<2.08)c=cream;
 if(o<1.93)c=red;
 if(o<1.88){
 float sector=mod(theta+.392699, .785398)-.392699;
 float along=sin(sector)*r;
 vec2 tile=vec2(fract(along/.37)*2.-1.,(o-1.69)*5.45);
 float diamond=abs(tile.y)+abs(tile.x);
 c=mix(red,cream,.77*line(diamond-.88,.067)+.51*line(diamond-.45,.055));
 c+=.39*line(length(tile),.19)+.21*line(tile.x,.013);
 if(o<1.49)c=cream;
 if(o<1.412)c=red;
 if(r<1.375){
 vec2 m=vec2(theta*7.639437,r*9.);
 float sun=mod(floor(m.y+m.x)+floor(m.y-m.x),2.);
 c=mix(vec3(.235,.094,.046),vec3(.85,.59,.293),sun);
 c*=.67+.26*cos(r*15.)+.19*cos(theta*24.);
 }
 }
 c*=1.-.25*line(fract(uv.x*1.52+.5)-.5,.002)*step(4.,a);
 }
 float tiles=floor(p.x*.87)+floor(p.z*.87)*9.;
 c*=mottling*(.9+.22*noise(vec2(tiles,2.)));
 vec2 reflected=p.xy+R.xy*(p.z+6.)/max(.001,-R.z);
 float window=boxShadow(vec2(abs(reflected.x)-4.69,reflected.y-3.08),vec2(1.05,2.23),.36);
 window+=boxShadow(reflected-vec2(0.,3.08),vec2(1.25,2.23),.37);
 vec3 glow=vec3(.55,.57,.62)*window*(.34+.62*pow(1.-V.y,2.));
 float pillar=max(boxShadow(q-vec2(4.757,3.185),vec2(.478,.96),.28),boxShadow(q-vec2(4.271,3.68),vec2(.964,.477),.26));
 float obj=max(boxShadow(vec2(q.x,p.z)-vec2(2.89,2.68),vec2(.36),.21),boxShadow(p.xz-vec2(0.,4.09),vec2(.36),.2));
 float wall=min(7.22-q.x,6.11-q.y);
 float occlusion=(1.-.65*pillar)*(1.-.67*obj)*(1.-.48*exp(-max(0.,wall)*2.4))*(1.-.43*boxShadow(vec2(q.x,p.z)-vec2(4.77,-.594),vec2(.56,1.41),.32));
 vec2 reflectedDeck=p.xz+R.xz*.99/max(.001,R.y);
 glow+=vec3(.44,.31,.19)*exp(-5.*abs(length(reflectedDeck)-1.1));
 glow+=vec3(.23,.145,.066)*exp(-abs(q.x-4.8)*1.2-abs(q.y-2.2)*.7);
 c=(c*(.78-.032*p.z+1.03*exp(-4.*abs(r-1.24)))+glow)*occlusion;
 #else
 c*=mottling*light;
 c*=1.-.24*exp(-abs(p.y-6.18)*5.);
 #ifdef MIRROR
 vec2 mirrored=clamp(vec2(.5+p.x*.041+R.x*.043,.63+p.y*.067+R.y*.08),vec2(.417,.633),vec2(.58,.975));
 vec3 reflectedGlass=texture2D(door,mirrored).rgb;
 c=mix(c,reflectedGlass,.58)+vec3(.02,.022,.024);
 #endif
 #ifdef FLUTE
 c*=.84+.17*cos(st.x*150.79645)+.062*sin(st.x*150.79645);
 #endif
 #ifdef ONYX
 c*=vec3(.94,.79,.69)*(.72+.28*exp(-abs(p.y-2.4)));
 c+=vec3(.51,.26,.11)*exp(-.74*abs(p.y-2.4))*exp(-abs(q.x-5.63));
 #endif
 #endif
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
