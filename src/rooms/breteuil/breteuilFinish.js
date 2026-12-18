import * as T from 'three'
import { breteuilOrigin, floor618 } from './breteuil.js'
import { radius618, offset618, lamp618 } from './breteuilPlan.js'

// Diffuse illumination from the south window, reflected light off the
// marble, and the four groups of lights on the side walls.
export function breteuilFinish(texture) {
  const shared = {
    origin: {
      value: new T.Vector3(breteuilOrigin[0], floor618, breteuilOrigin[1]),
    },
    plaster: { value: texture('/textures/plaster.jpg') },
    leaf: { value: texture('/textures/gold.jpg') },
    lamp: { value: new T.Vector2(lamp618, offset618) },
    radius: { value: radius618 },
  }
  function shader(k, tint) {
    return new T.ShaderMaterial({
      defines: { PASS: k },
      uniforms: { ...shared, tint: { value: new T.Color(tint) } },
      vertexShader: `varying vec3 P,N;
    uniform vec3 origin;
    void main(){
     vec4 wp=modelMatrix*vec4(position,1.);
     P=wp.xyz-origin;N=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
      fragmentShader: `varying vec3 P,N;
   uniform vec3 origin,tint;
   uniform vec2 lamp;
   uniform sampler2D plaster,leaf;
   uniform float radius;
   float lobe(float a,float b){return exp(-b*a*a);}
   float soft(vec2 a,vec2 d){return exp(-dot(a/d,a/d));}
   float stone(vec2 uv){
    float n=texture2D(plaster,fract(uv*.33)).r;
    float f=texture2D(plaster,fract(uv.yx*1.15)).r;
    float v=sin(dot(uv,vec2(8.4,11.))+5.2*n+1.7*f+sin(uv.y*4.8));
    return .81+.39*n+.09*f-.19*lobe(v,85.)-.11*lobe(v+.13,67.);
   }
   void main(){
    vec3 n=normalize(N),v=normalize(cameraPosition-origin-P),r=reflect(-v,n);
    float x=P.x,y=P.y,z=P.z,ax=abs(x),az=abs(z);
    vec3 sky=normalize(vec3(0.,2.46,3.1)-P);
    float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
    float daylight=max(dot(sky,n),0.);
    float reach=soft(vec2(ax,z-2.7),vec2(2.,3.5));
    vec2 d=abs(P.xz)-lamp;
    float warm=soft(vec2(length(d),y-2.72),vec2(.57,.582));
    float contact=1.-.5*exp(-5.*max(0.,y));
    float edge=min(radius-max(ax,az),(radius+1.619-ax-az)*.707);
    vec2 uv=abs(n.y)>.65?P.xz:vec2(x+z,y);
    float b=texture2D(plaster,fract(uv*.685)).r;
    float patina=texture2D(leaf,fract(uv*1.7)).r;
    vec3 c=tint;
    #if PASS == 0
      float corner=.15*exp(-11.*abs(edge))+.16*lobe(y-3.643,32.);
      float shadow=.21*soft(vec2(d.y,y-1.43),vec2(.184,1.07))*step(2.6,ax);
      c*=contact*(.68+.22*b+.26*daylight+.48*reach-corner-shadow);
      c+=vec3(1.,.603,.218)*warm*.41;
      c+=vec3(.08,.071,.05)*lobe(y-1.32,1.06);
    #elif PASS == 1
      // Tangential diamonds centred on the intersections of concentric
      // rings and 32 radial lines. Smooth pixel coverage at oblique angles.
      float h=length(P.xz);
      float rho=log(max(h,.127)/2.381)/.218;
      float angle=atan(P.z,P.x)*5.092958-.04;
      vec2 q=abs(fract(vec2(angle,rho)+.5)-.5);
      float dist=q.x+q.y;
      float aa=min(.18,max(.004,fwidth(dist)*.62));
      float dark=(1.-smoothstep(.291-aa,.291+aa,dist))*step(.91,h)*step(h,2.58);
      float grid=min(q.x,q.y);
      float seams=(1.-smoothstep(.002,.006+aa,grid))*step(.893,h)*step(h,2.58)*.006/(aa+.006);
      float roundel=lobe(h-.886,32000.)*.34;
      float tile=stone(P.xz+.024*floor(vec2(angle,rho)));
      c=mix(tint,vec3(.024,.02,.024),dark)*tile*(1.-.4*seams-roundel);
      c*=.87-.29*exp(-5.*max(.0,edge))+.215*reach;
      vec2 u=P.xy+r.xy*(3.06-z)/max(.04,r.z);
      float light=soft(vec2(u.x,u.y-2.),vec2(1.01,2.16))*step(.01,r.z);
      c+=vec3(.87,.824,.753)*(.19+.3*fres)*light;
      c+=vec3(.19,.19,.18)*fres;
      vec3 ray=P+max(0.,(2.72-y)/max(.12,r.y))*r;
      c+=vec3(.38,.267,.133)*soft(abs(ray.xz)-lamp,vec2(.42,.58));
      c*=1.-.61*soft(d,vec2(.345,.34))-.52*soft(vec2(ax-1.093,z-2.39),vec2(.322,.31));
    #elif PASS == 2
      float shine=pow(max(dot(r,sky),0.),27.);
      float seam=sin(17.*uv.x+11.*uv.y+5.*b+1.52*patina);
      if(tint.r<.17)c+=vec3(.183,.162,.138)*lobe(seam,270.);
      else if(tint.b<.3)c*=1.-.4*lobe(seam,72.)-.25*lobe(seam+.14,160.);
      c*=stone(uv)*(.58+.48*daylight+.25*b+.37*reach);
      c+=vec3(.212,.20,.17)*(fres+shine);
    #elif PASS == 3 || PASS == 4
      float refl=pow(max(dot(r,sky),0.),18.);
      float lampGlow=pow(max(dot(r,normalize(vec3(-.39*sign(x),.76,-.22*sign(z)))),0.),19.);
      float shine=pow(max(dot(r,normalize(vec3(.14,.18,-1.))),0.),31.);
      c*=(.53+.62*patina+.37*daylight+.34*warm+.26*n.y);
      #if PASS==3
        c+=vec3(1.,.802,.391)*(.53*refl+.79*lampGlow+.38*shine+.24*fres);
      #else
        c+=vec3(.28,.24,.18)*(.32*refl+.55*lampGlow+.31*shine+.29*fres);
      #endif
    #elif PASS == 5
      float u=x+.027*sin(y*.87+ax*4.9)+.002*sin(3.1*y+ax*6.);
      float pleat=sin(38.*u)+.41*sin(72.*u+1.5)+.175*cos(118.*u-.75);
      c*=.995+.145*pleat+.06*b-.26*pow(ax,3.)-.26*lobe(ax-.03,3000.);
      c+=vec3(.224,.232,.243)*lobe(x,12.);
      c*=1.-.24*lobe(y,3.);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
    })
  }
  return {
    wall: shader(0, 0xd4cbb9),
    floor: shader(1, 0xeeeae5),
    white: shader(2, 0xf0ece2),
    rock: shader(2, 0x534644),
    amber: shader(2, 0xd8aa66),
    gold: shader(3, 0xbd8b41),
    bronze: shader(4, 0x302928),
    curtain: shader(5, 0xfff5db),
  }
}
