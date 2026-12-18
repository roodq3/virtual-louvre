import * as T from 'three'
import { louis614Origin, floor614 } from './louis614.js'

// Local room coordinates let the same portrait project onto the floor
// and the two short, mirrored returns. The full plate opens independently.
export function finish614(texture, object = false) {
  const [x, z] = louis614Origin
  const uniforms = {
    origin: { value: new T.Vector3(x, floor614, z) },
    grain: { value: texture('/textures/plaster.jpg') },
    ...(object
      ? { leaf: { value: texture('/textures/gold.jpg') } }
      : { paint: { value: texture('/art/2350s.jpg', 640) } }),
  }
  function surface(pass, color) {
    return new T.ShaderMaterial({
      defines: { PASS: pass },
      uniforms: { ...uniforms, tint: { value: new T.Color(color) } },
      transparent: pass === 4,
      depthWrite: pass !== 4,
      vertexShader: `varying vec3 P,N;
   varying vec2 U;
   void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    P=world.xyz;
    U=uv;
    N=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
      fragmentShader: `uniform vec3 origin,tint;
   uniform sampler2D grain,paint,leaf;
   varying vec3 P,N;
   varying vec2 U;
   float glow(float a,float k){return exp(-k*a*a);}
   float box(vec2 uv,vec2 h,float e){
    vec2 d=abs(uv)-h;
    return 1.-smoothstep(-e,e,max(d.x,d.y));
   }
   vec3 portrait(vec3 p,vec3 r,float blur){
     vec2 hit=p.xy+r.xy*(p.z-.084)/max(-r.z,.001)-vec2(0.,1.845);
     float gold=box(hit,vec2(.93,1.1675),blur);
     vec2 uv=hit/vec2(1.46,1.96)+.5;
     vec3 col=texture2D(paint,clamp(uv,.001,.999),blur*12.).rgb;
     return mix(vec3(.44,.197,.052)*gold,col,box(hit,vec2(.73,.98),blur))*step(.001,-r.z);
   }
   void main(){
   vec3 p=P-origin,n=normalize(N),v=normalize(cameraPosition-P);
   vec3 r=reflect(-v,n);
   float fres=pow(1.-abs(dot(n,v)),3.);
   float a=1.;
   vec2 uv=abs(n.y)>.65?p.xz:vec2(p.x+p.z,p.y);
   float noise=texture2D(grain,fract(uv*.48)).g;
   float dust=texture2D(grain,fract(uv*2.5)).r;
   vec3 c=tint*(.77+.47*noise+.13*dust);
   float wash=glow(abs(p.x)-1.45,2.7)*glow(p.z-3.8,.39);
   #if PASS==0
    // Narrow beam above the painting, cooler washes over the cases.
    float lamp=glow(p.x,1.46)*glow(p.y-2.51,.56)*glow(p.z,2.3);
    float ceiling=glow(p.y-3.66,.95);
    c*=.42+.96*wash+1.34*ceiling*wash+.46*glow(p.z-9.1,.12)+.52*glow(p.z-13.4,.36);
    c+=vec3(.035,.025,.013)*lamp+vec3(.007,.013,.022)*ceiling*wash;
    float rim=box(vec2(p.x,p.y-1.795),vec2(.943,1.176),.087);
    c*=1.-.81*rim*glow(p.z,52.);
    c*=.39+.61*smoothstep(0.,.49,p.y);
    c+=vec3(.003,.005,.008)*fres;
   #elif PASS==1
    // Shallow joints, contact shadows and a blurred floor reflection.
    vec2 d=abs(fract(p.xz/.82+.5)-.5)*.82;
    float join=1.-smoothstep(.001,.004,.41-max(d.x,d.y));
    float h=abs(p.x);
    float distanceToCase=max(h-.973,0.);
    float shade=1.-smoothstep(-.2,.51,max(.973-h,p.z-3.025-.834*distanceToCase));
    vec3 rr=normalize(r+vec3((noise-.58)*.105,0.,.027*(dust-.45)));
    vec3 reflectPaint=portrait(p,rr,.32);
    float pool=glow(h-1.54,2.)*glow(p.z-4.79,.41);
    float streak=glow(h-.69,15.)*glow(p.z-3.55,.58);
    c*=.66+.99*pool+.18*dust;
    c+=vec3(.022,.034,.054)*pool+vec3(.033,.044,.047)*streak;
    c+=reflectPaint*vec3(.26,.20,.14)*(.52+.62*noise);
    c*=1.-.64*shade;
    c*=1.-.49*join;
    c*=.63+.37*smoothstep(0.,.75,p.z);
   #elif PASS==2
    c=mix(c,portrait(p,r,.006),.62)+vec3(.006,.007,.009);
   #elif PASS==3
    float spot=glow(p.x,.98)*glow(p.y-2.09,.23);
    float grainGold=texture2D(leaf,fract(uv*1.17)).r;
    vec3 l=normalize(vec3(-.43*p.x,3.56-p.y,1.7-p.z));
    float spec=pow(max(0.,dot(n,normalize(l+v))),18.);
    float band=glow(r.y-.42,31.)+.74*glow(r.x-.64,48.);
    c*=(.24+.89*max(0.,dot(n,l)))*(.54+.63*grainGold)*(.66+.61*spot);
    c+=vec3(1.,.67,.31)*(.58*spec+.22*band+.09*fres);
   #elif PASS==4
    float edge=glow(abs(U.x-.5)-.5,4500.);
    c=portrait(p,r,.055)*.76+vec3(.038,.055,.075)+vec3(.23,.32,.39)*edge;
    a=.074+.23*fres+.094*edge;
   #endif
   gl_FragColor=vec4(c,a);
   #include <colorspace_fragment>
   }`,
    })
  }
  return object
    ? { gold: surface(3, 0xd09542), reed: surface(3, 0x885327), light: surface(3, 0xefbd69) }
    : {
        wall: surface(0, 0x20262d),
        case: surface(0, 0x172332),
        dark: surface(0, 0x0e1219),
        floor: surface(1, 0x25272b),
        mirror: surface(2, 0x12151d),
        glass: surface(4, 0x0d1318),
      }
}
