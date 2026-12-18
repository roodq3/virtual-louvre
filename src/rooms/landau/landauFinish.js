import * as T from 'three'
import { landauOrigin, floor609 } from './landau.js'

// Local light for the six small wall cases. Box projections take the
// reflected ray to the library opposite the glass, not a second WebGL pass.
export function materials609(texture, objects = false) {
  const uniforms = {
    base: { value: new T.Vector3(landauOrigin[0], floor609, landauOrigin[1]) },
    gilding: { value: texture('/textures/gold.jpg') },
    grain: { value: texture('/textures/oak.jpg') },
    plaster: { value: texture('/textures/plaster.jpg') },
  }
  if (!objects) {
    uniforms.west = { value: texture('/rooms/clock609.jpg', 960) }
    uniforms.sideWall = { value: texture('/views/cl010490418-1.jpg', 1200) }
    uniforms.library = { value: texture('/rooms/console609.jpg', 960) }
  }
  const cache = {}
  const styles = {
    ivory: [0xebe4d4, 0],
    base: [0xbeb4a5, 0],
    dark: [0x261911, 0],
    case: [0xb4a68e, 1],
    cloth: [0xe2d4bf, 1],
    marble: [0xd2bfa7, 2],
    gold: [0xe3ad54, 3],
    bronze: [0x9a6529, 3],
    brass: [0xf2c15b, 3],
    steel: [0xc2c6ca, 4],
    walnut: [0x713822, 5],
    oak: [0xc9915e, 6],
    ceiling: [0xfff6e5, 7],
    mirror: [0xdbdece, 8],
    glass: [0xeee7d0, 9],
    silk: [0xdabc7c, 10],
    blue: [0x172032, 4],
    red: [0x92301c, 1],
    jade: [0x427b68, 4],
    ink: [0x282426, 4],
  }
  return new Proxy(cache, {
    get(store, k) {
      if (store[k]) return store[k]
      const [color, type] = styles[k]
      return (store[k] = new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: type === 9,
        depthWrite: type !== 9,
        uniforms: { ...uniforms, tint: { value: new T.Color(color) } },
        defines: { FINISH: type },
        vertexShader: `uniform vec3 base; varying vec3 N,P; varying vec2 U;
    void main(){
     U=uv;
     vec4 pos=modelMatrix*vec4(position,1.);
     N=normalize(mat3(modelMatrix)*normal);
     P=pos.xyz-base;
     gl_Position=projectionMatrix*viewMatrix*pos;
    }`,
        fragmentShader: `
    varying vec3 N,P;varying vec2 U;
    uniform vec3 base,tint;
    uniform sampler2D gilding,grain,plaster,west,sideWall,library;
    float g(float x,float s){x/=s;return exp(-x*x);}
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    float sq(vec2 p){return dot(p,p);}
    vec3 room(vec3 r){
     vec3 bound=mix(vec3(.355,.0,.35),vec3(7.35,3.15,5.37),step(vec3(0.),r));
     vec3 t=(bound-P)/(r+.00001);
     float f=min(min(t.x,t.y),t.z);vec3 h=P+f*r;
     vec3 outp;
     if(f==t.y)outp=r.y>0.?vec3(.85,.77,.62):vec3(.34,.201,.115)*(.39+texture2D(grain,h.xz).r)*(.78+.28*hash(floor(h.xz*vec2(6.,1.75))));
     else if(f==t.x){
      vec2 p=vec2(h.z/5.72,h.y/3.15);
      if(r.x>0.)outp=texture2D(library,.10+.794*p).rgb;
      else outp=texture2D(west,vec2(.07+.69*(1.-p.x),.15+.53*p.y)).rgb;
     }else{
      outp=texture2D(sideWall,vec2(.31+.677*fract(h.x/5.57),.19+.604*h.y/3.15)).rgb;
     }
     return outp;
    }
    void main(){
     vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
     vec3 v=normalize(cameraPosition-base-P),r=reflect(-v,n);
     float edge=1.-clamp(dot(n,v),0.,1.);
     float dist=min(min(P.x,7.67-P.x),min(P.z,5.72-P.z));
     float low=smoothstep(-.08,.64,P.y);
     float lip=.22*g(P.y-.851,.056)+.28*g(P.y-3.01,.092);
     float along=abs(n.x)>.6?P.z:P.x;
     float lamp=g(fract((along-.42)/1.54)-.5,.246);
     float wall=.75+.31*lamp*g(P.y-2.51,.99)+.26*g(P.y-1.7,1.15);
     float lumin=(.69+.31*low)*(1.-lip)*wall*(.81+.26*n.y+.13*n.x+.065*n.z);
     vec3 c=tint;float alpha=1.;
     float speck=hash(floor(gl_FragCoord.xy))-.5;
     #if FINISH==0 || FINISH==1 || FINISH==2 || FINISH==7
       vec2 st=vec2(P.x+P.z,P.y+.9*P.z);
       float grainy=texture2D(plaster,st*.93).r;
       c*=.893+.19*grainy;
       #if FINISH==2
        c*=.931+.064*sin(st.x*29.+st.y*19.+grainy*6.);
       #endif
       #if FINISH==1
        c*=1.41-.48*smoothstep(.79,.98,P.y)*g(dist,.11);
        c*=.97+.06*hash(floor(st*750.));
        float shadow1=g(P.z-5.60,.36)*(g(P.y-1.302,.054)+g(P.y-.915,.043));
        float shadow4=g(P.x-.09,.42)*(g(P.y-1.561,.047)+g(P.y-2.092,.049)+g(P.y-.925,.032));
        float shelf=g(P.y-.915,.036)+g(P.y-1.55,.029);
        c*=1.-.48*max(shadow1,shadow4)-.12*shelf;
        if(abs(n.y)>.92){
          vec2 uv=P.xz;
          float f=g(uv.x-.25,.09)*(g(uv.y-1.16,.073)+g(uv.y-1.58,.049)+g(uv.y-1.89,.051));
          f+=g(uv.x-.24,.13)*(g(uv.y-1.06,.12)+g(uv.y-.904,.053))*g(P.y-1.55,.05);
          c*=1.-.52*min(1.,f);
        }
       #endif
       #if FINISH==7
        c*=.59+.114*smoothstep(.15,.88,dist)+.12*g(dist-.49,.18);
        lumin=1.;
       #endif
     #elif FINISH==3 || FINISH==4
       float ridge=texture2D(gilding,(P.xy+P.yz)*1.02).r;
       float f=pow(abs(r.y),3.)*.55+.31*g(r.y-.11,.09)+.126*g(r.y+.53,.11);
       float glint=pow(max(0.,dot(r,normalize(vec3(-.32,.88,.43)))),24.);
       vec3 sky=mix(vec3(.43,.23,.10),vec3(1.,.928,.81),smoothstep(-.44,.31,r.y));
       c*=.64+.41*ridge;
       c=c*(.47+.27*n.y+f*1.38+.48*edge)+sky*(.026+.41*glint+.1*g(r.y-.776,.042));
       lumin=1.12;
     #elif FINISH==5
       c*=.44+texture2D(grain,vec2(P.x+.7*P.z,P.y)*3.).r;
     #elif FINISH==6
       vec2 p=P.xz/1.082+vec2(.334,.021);
       vec2 l=fract(p)-.5;
       vec2 b=abs(l);
       bool rim=max(b.x,b.y)>.442;
       vec2 q=rim?p:mat2(.707,.707,-.707,.707)*p;
       if(rim&&b.x>b.y)q=q.yx;
       vec2 cell=q*vec2(2.2,12.);
       if(!rim){
         vec2 weave=q*3.9;vec2 join=fract(weave);
         bool turn=mod(floor(weave.x)+floor(weave.y),2.)==0.;
         if((join.x<.32&&turn)||(join.y>.32&&join.x<.32)||(join.x>.32&&join.y>.32&&turn))q=q.yx;
         cell=q*vec2(3.9,11.7);
       }
       float jitter=hash(floor(cell));
       vec2 uv=vec2(q.x*.68,q.y*2.1)+jitter;
       float wood=texture2D(grain,uv).r;
       vec2 gaps=.5-abs(fract(cell)-.5);
       float f=min(gaps.x*3.,gaps.y);
       c*=vec3(.84,.83,.85)*(.28+.94*wood)*(.785+.364*jitter);
       c*=.71+.29*smoothstep(.0,.021,f);
       c*=1.-.37*g(max(b.x,b.y)-.441,.003);
       c*=.58+.42*smoothstep(.22,1.24,dist);
       c*=1.-.63*exp(-sq(max(abs(P.xz-vec2(.68,2.86))-vec2(.443,.48),0.))/.12);
       c*=1.-.57*exp(-sq(max(abs(P.xz-vec2(7.22,2.86))-vec2(.33,.48),0.))/.095);
       c+=vec3(.121,.102,.083)*(.37+wood)*pow(edge,.68)*(1.1+.4*cos(6.*r.z));
       c+=vec3(.085,.077,.064)*g(P.x-5.53,.86)*(g(P.z,1.88)+g(P.z-5.72,1.88));
       lumin=.89;
     #elif FINISH==8 || FINISH==9
       c=room(r)*.72+vec3(.068,.077,.079);
       float reflection=g(r.y-.51,.084)*pow(abs(cos(r.x*14.+r.z*8.)),23.);
       c+=.32*reflection;
       #if FINISH==9
        alpha=.065+.39*pow(edge,2.4)+.32*reflection;
        c+=vec3(.12,.127,.138);
       #else
        c*=.83+.21*smoothstep(0.,.04,min(.5-abs(U.x-.5),.5-abs(U.y-.5)));
       #endif
       lumin=1.;
     #elif FINISH==10
       c*=.83+.165*cos(80.*P.z);
     #endif
     gl_FragColor=vec4(max(c*lumin+.003*speck,vec3(.0001)),alpha);
     #include <colorspace_fragment>
    }`,
      }))
    },
  })
}
