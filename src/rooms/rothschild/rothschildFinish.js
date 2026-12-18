import * as T from 'three'
import { rothschildOrigin, floor617 } from './rothschild.js'

// The front glass spans most of the wall. Keep reflections dependent on the
// viewing angle, and light objects from the high spot rails, not the eye.
export function rothschildFinish(texture) {
  const uniforms = {
    origin: { value: new T.Vector3(rothschildOrigin[0], floor617, rothschildOrigin[1]) },
    plaster: { value: texture('/textures/plaster.jpg') },
    grain: { value: texture('/textures/oak.jpg') },
    leaf: { value: texture('/textures/gold.jpg') },
  }
  function surface(pass, tint) {
    const glass = pass === 5
    return new T.ShaderMaterial({
      defines: { PASS: pass },
      uniforms: { ...uniforms, tint: { value: new T.Color(tint) } },
      transparent: glass,
      depthWrite: !glass,
      vertexShader: `varying vec3 P,N;
  varying vec2 U;
  uniform vec3 origin;
  void main(){
   vec4 wp=modelMatrix*vec4(position,1.);
   P=wp.xyz-origin;
   N=mat3(modelMatrix)*normal;U=uv;
   gl_Position=projectionMatrix*viewMatrix*wp;
  }`,
      fragmentShader: `varying vec3 P,N;
  varying vec2 U;
  uniform vec3 origin,tint;
  uniform sampler2D grain,plaster,leaf;
  float noiseAt(vec2 c){return fract(52.982*fract(dot(c,vec2(.06711056,.00583715))));}
  float lobe(float x,float k){return exp(-x*x*k);}
  float soft(vec2 x,vec2 radius){x/=radius;return exp(-dot(x,x));}
  float vein(vec2 u){
   float t=texture2D(plaster,fract(.61*u)).r;
   float t2=texture2D(plaster,fract(u.yx*1.63)).r;
   float w=sin(dot(u,vec2(10.,8.))+1.3*t2+6.*t+sin(u.y*1.9));
   return .84+.27*t+.20*t2-.115*lobe(w,70.)-.071*lobe(w+.22,28.);
  }
  void main(){
   float x=P.x,y=P.y,z=P.z,ax=abs(x);
   vec3 V=normalize(cameraPosition-origin-P),n=normalize(N),R=reflect(-V,n);
   float rim=pow(1.-clamp(dot(n,V),0.,1.),3.);
   vec2 f=abs(n.y)>.58?P.xz:vec2(x+z,y);
   float b=texture2D(plaster,fract(f*.73)).r;
   float dx=abs(ax-2.2);
   float down=lobe(dx,2.2)*lobe(z-1.52,.94);
   float wall=soft(vec2(dx,y-1.89),vec2(.81,1.26));
   float lit=soft(vec2(z,y-1.53),vec2(1.6,1.98));
   float h=clamp((ax-4.)*.7,0.,1.);
   vec3 key=mix(vec3(sign(x)*2.22,3.13,1.19),vec3(sign(x)*5.62,3.86,-.35),h);
   float keyN=max(0.,dot(n,normalize(key-P+vec3(.02))));
   float ao=(1.-.4*exp(-3.*max(0.,y)));
   float alpha=1.;
   vec3 c=tint;
   #if PASS==0
     float ceiling=step(3.68,y);
     c*=ao*(.82+.33*b)*(.61+.41*keyN+.15*lobe(x,1.8)+.18*lobe(ax-3.32,1.7)+.42*down+.16*ceiling);
     c+=vec3(.84,.76,.54)*wall*.26*step(.86,z);
     c*=1.-.19*lobe(ax-3.51,46.);
   #elif PASS==1
     c*=ao*(.59+.52*keyN+.43*wall+.055*b);
     c+=vec3(.028,.053,.091)*lit*(.6+.7*keyN);
     c*=1.-.5*lobe(abs(z)-1.929,9.);
   #elif PASS==2
     vec2 tiles=P.xz/.494;
     vec2 uv=abs(fract(tiles)-.5);
     float k=noiseAt(floor(tiles));
     float joint=.5-max(uv.x,uv.y);
     float fine=clamp(fwidth(tiles.x)+fwidth(tiles.y),.004,.22);
     float wedge=.772-uv.x-uv.y;
     float line=min(joint,abs(wedge));
     float fade=smoothstep(.001,.005+fine*.5,line);
     vec3 slab=vec3(.687,.649,.595)*(.93+.128*k)*vein(P.xz+4.*k);
     vec3 obsidian=vec3(.02,.018,.017)*(.63+b);
     c=mix(obsidian,slab,smoothstep(-fine*.47,fine*.47,wedge));
     c*=mix(.62,1.,max(fade,step(wedge,-.002)));
     float bevel=lobe(line-.008,9000.);
     c+=vec3(.027)*bevel;
     float wallZ=min(abs(z+1.48),abs(1.145-z));
     float v=mix(.17,.47,step(.97,ax))*exp(-5.*wallZ);
     float daylight=.39*lobe(x,1.51)*lobe(z-1.56,.25);
     vec3 proj=P+R*(1.77-z)/max(.04,R.z);
     float high=(.07+.26*rim)*step(.0,R.z)*lobe(proj.x,2.61)*lobe(proj.y-1.55,.51);
     float reflection=lobe(abs(proj.x)-2.24,2.)*lobe(proj.y-1.5,.93);
     c*=.54+.11*k+.17*down+daylight;
     c+=(high*vec3(.95,.98,1.)+vec3(.66,.52,.27)*reflection*(.084+.32*rim))*step(.0,R.z);
     c*=1.-v;
   #elif PASS==3
     c*=vein(f)*(.63+.34*keyN+.11*rim+.125*wall);
     c+=.095*vec3(1.,.9,.82)*lobe(R.y-.64,22.);
   #elif PASS==4
     vec2 wood=vec2(x+z,z-x)*3.1;
     vec2 pl=fract(wood);
     float angle=mod(floor(wood.x)+floor(wood.y),2.);
     vec2 paper=mix(pl,pl.yx,angle);
     float k=noiseAt(floor(wood));
     vec3 oak=texture2D(grain,fract(paper*vec2(.23,.56)+k)).rgb;
     float gap=min(.5-abs(pl.x-.5),.5-abs(pl.y-.5));
     float edge=max(.38,smoothstep(.001,.014,gap));
     c=(.39*oak+vec3(.136,.053,.017))*(.56+.53*k)*edge;
     float shadow=lobe(ax-7.,3.8)+lobe(abs(z)-1.636,9.)*lobe(ax-5.98,2.);
     c*=(.94+.173*lit)*(1.-min(.74,shadow*.68));
     c+=.09*rim*vec3(.95,.91,.78);
   #elif PASS==5
     vec3 v=R;
     float mirror=lobe(v.y-.105,17.)*(lobe(v.x+.31,53.)+lobe(v.x-.37,53.));
     float streak=lobe(abs(v.x)-.41,955.)+lobe(abs(v.x)-.29,264.);
     c=vec3(.49,.609,.67)*(.71+.55*streak+.57*mirror+.16*wall);
     alpha=.031+.096*rim+.05*streak+.053*mirror;
   #elif PASS==6
     float polish=texture2D(leaf,fract(f*2.16)).r;
     float strip=lobe(R.y-.61,31.)+.45*lobe(R.y+.43,65.)+.54*lobe(R.x-.41,54.);
     c*= (.23+.77*keyN+.44*polish+.33*n.y)*(.57+1.34*strip);
     c+=vec3(1.,.79,.37)*(rim*.39+.24*strip);
   #else
     vec3 oak=texture2D(grain,fract(vec2(f.y,f.x)*vec2(.61,1.45))).rgb;
     c*=.59+.38*keyN+.18*rim+.16*lit;
     #if PASS==7
      c*=.528+oak*1.14;
     #else
      c+=vec3(.98,.98,1.)*(.13*rim+.28*lobe(R.x-.32,206.)*lobe(R.y-.56,8.));
     #endif
   #endif
   gl_FragColor=vec4(max(c,vec3(0.)),alpha);
   #include <colorspace_fragment>
  }`,
    })
  }
  return {
    lime: surface(0, 0xd7ceba),
    slate: surface(1, 0x273c56),
    stone: surface(3, 0xf3ebde),
    floor: surface(2, 0xffffff),
    parquet: surface(4, 0xffffff),
    glass: surface(5, 0xffffff),
    gold: surface(6, 0xe7b252),
    dark: surface(7, 0x4d2c21),
    wood: surface(7, 0x995a36),
    black: surface(7, 0x281f1c),
    blue: surface(8, 0x21396d),
    ivory: surface(8, 0xf2e5d1),
    aqua: surface(8, 0x5fbbcf),
    purple: surface(8, 0x483656),
    silk: surface(0, 0xedd5b6),
  }
}
