import * as T from 'three'
import { seancesOrigin } from './seances.js'

// The finish is evaluated in the plan coordinate system. Reflected bays
// follow the eye, while pools of daylight and contact shadows stay fixed.
export function seancesFinish(texture, kind) {
  const [x, z] = seancesOrigin
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: kind === 'GLAZING',
    depthWrite: kind !== 'GLAZING',
    uniforms: {
      origin: { value: new T.Vector3(x, 0, z) },
      stoneMap: { value: texture('/textures/plaster.jpg') },
      woodMap: { value: texture('/textures/oak.jpg') },
      giltMap: { value: texture('/textures/gold.jpg') },
    },
    defines: { [kind]: 1 },
    vertexShader: `varying vec3 p,V,N; uniform vec3 origin;
  void main(){vec4 wp=modelMatrix*vec4(position,1.);p=wp.xyz-origin; V=cameraPosition-wp.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `varying vec3 p,V,N; uniform sampler2D stoneMap,woodMap,giltMap;
  float sq(float a){return a*a;}
  float blur(vec2 p, vec2 wh, float r){vec2 t=max(abs(p)-wh,vec2(0.))/r;return exp(-dot(t,t));}
  float noise2(vec2 seed){return fract(sin(dot(seed,vec2(31.325,76.089)))*23179.232);}
  float seam(float x,float w){float dx=fwidth(x)+.0001;return (1.-smoothstep(w,w+dx,abs(fract(x+.5)-.5)))*min(1.,2.*w/dx);}
  float bay(vec2 zy,float r){
   vec2 w=vec2(mod(zy.x-1.89,4.04)-2.02,zy.y-4.115);
   return blur(w,vec2(.904,2.844),r)*smoothstep(1.6,3.1,zy.x)*smoothstep(1.7,3.15,32.-zy.x);
  }
  void main(){
   vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n),c;
   float a=1.,x=p.x,y=p.y,z=p.z;
   vec2 st=abs(n.y)>.72?p.xz:vec2(abs(n.x)>.7?z:x,y);
   float textureV=texture2D(stoneMap,st*.36).r;
   vec2 d=vec2(6.37,15.99)-abs(p.xz-vec2(6.37,15.99));
   float incidence=clamp(abs(dot(v,n)),0.,1.),rim=pow(1.-incidence,3.);
   float shade=clamp(.84+.17*n.y+.13*n.x,.26,1.22);
   float zone=1.-smoothstep(.05,4.8,d.y);
   float beam=bay(vec2(z+.21*(12.5-x),3.84),1.18)*exp(-.19*abs(12.1-x));
   float edge=.5+.5*smoothstep(.07,.88,min(d.x,d.y));
   float ceiling=1.-.43*smoothstep(7.03,8.7,y);
   float ambient=(.57+.38*smoothstep(-.03,.91,y))*ceiling;
   float t=(12.38-x)/max(.0001,r.x);
   vec2 hit=p.zy+t*r.zy;
   float window=bay(hit,.124)*step(0.,r.x);
   float axis=z<16.?6.11:6.63;
   float corner=exp(-sq((x-6.61)/4.18)-sq(d.y/2.42));
   #ifdef PARQUET
     float strip=(x-6.37)/.94,signX=mod(floor(strip),2.)*2.-1.;
     float along=z+signX*(fract(strip)-.5)*.94;
     float plank=along/.217;
     float seed=noise2(floor(vec2(strip,plank)));
     vec2 coord=vec2((x-signX*z)*.291+seed,(x*signX+z)*1.29+seed*1.73);
     float wood=texture2D(woodMap,coord).r;
     float g=texture2D(woodMap,coord*vec2(1.9,3.9)).r;
     float gap=max(seam(strip,.0018),seam(plank,.0065));
     float light=bay(hit,.68)*step(0.,r.x);
     c=vec3(.389,.231,.118)*(.48+.65*wood+.22*g)*(.74+.31*seed)*(1.-.38*gap);
     c*=.59+.83*beam+.17*zone;
     float bars=mod(z+.24*(12.5-x)-1.89,4.04)-2.02;
     float sunbeam=blur(vec2(bars,(x-8.8)*.28),vec2(.902,.814),.38);
     c+=vec3(.222,.187,.145)*sunbeam*(.62+.38*wood)*(1.-.51*exp(-sq(bars/.128)));
     c+=vec3(.38,.438,.524)*light*(.111+.56*rim)*(.43+.73*wood);
     c+=vec3(.145,.132,.126)*beam;
     c+=vec3(.085,.062,.042)*corner;
     vec2 l=p.xz+r.xz*2.16/max(.001,r.y);
     c+=vec3(.125,.113,.104)*rim*(blur(vec2(abs(l.x-6.38)-2.65,l.y-11.),vec2(.64,1.07),.37)+blur(l-vec2(6.35,17.4),vec2(1.44,1.06),.56));
     c*=edge*(1.-.83*blur(vec2(abs(x-6.38)-2.65,z-11.015),vec2(.61,1.05),.251))*(1.-.81*blur(p.xz-vec2(6.35,17.385),vec2(1.445,1.065),.281));
     c*=1.-.65*blur(vec2(abs(abs(x-axis)-3.175)-.865,d.y-1.13),vec2(.44),.26);
   #elif defined(GLAZING)
     vec2 grid=vec2(mod(hit.x-1.89,4.04)-2.02,hit.y-4.115);
     float bars=.92-.56*exp(-sq(grid.x*12.))-.62*exp(-sq(grid.y*14.));
     float gleam=max(0.,bars)*window;
     c=vec3(.606,.722,.783)+.39*gleam;
     a=.014+.154*rim+.126*gleam;
   #elif defined(WINDOWLIGHT)
     c=vec3(.864,.903,.972)*(.85+.29*smoothstep(1.25,4.48,y));
     c*=.89+.12*textureV;
   #elif defined(LEAFLIGHT)
     float gold=texture2D(giltMap,st*.83).r;
     c=vec3(.779,.426,.112)*(.32+.78*gold)*(.63+.184*sin(23.*r.y)+.138*sin(11.*r.z))*shade;
     c+=vec3(.69,.535,.272)*(pow(max(0.,dot(r,normalize(vec3(.8,.4,.24)))),8.)+.47*window+.21*rim);
   #elif defined(MARBLE)
     float grain=texture2D(stoneMap,st*2.+textureV*.074).g;
     float wave=(st.x+.56*st.y)*2.9+textureV*4.+.86*grain;
     float veins=pow(1.-abs(sin(wave)),13.);
     c=vec3(.918,.85,.786)*(.66+.235*textureV+.136*grain-.22*veins)*shade;
     c*=.69+.38*beam-.23*smoothstep(6.1,6.84,y);
     c*=1.-.42*zone*(1.-abs(n.x))*(1.-smoothstep(0.,1.35,d.y));
     c*=1.-.34*smoothstep(7.58,8.84,y);
     c+=vec3(.168,.142,.107)*zone*exp(-sq((y-1.52)*1.36));
     c+=.182*window;
   #elif defined(PLINTH)
     float lo=1.-.37*exp(-sq((y-.178)/.17));
     c=vec3(.868,.795,.689)*(.815+.22*textureV)*shade*lo;
     c*=.72+.31*beam+.154*exp(-sq((y-1.274)*1.2));
     
     c+=vec3(.34,.208,.084)*exp(-sq((y-1.947)/.288))*step(8.,z)*step(z,12.2);
     if(abs(n.x)>.8 && abs(x-3.56)<.1){
      float heads=exp(-sq((z-10.32)/.122)-sq((y-1.361)/.24));
      for(int i=0;i<3;i++)heads+=exp(-sq((z-10.8-.433*float(i))/.118)-sq((y-1.209)/.132));
      c*=1.-.46*heads;
     }
     c+=vec3(.146,.116,.069)*max(n.y,0.);
     if(n.y>.6){
       c*=1.-.67*blur(vec2(x-3.855,z-10.234),vec2(.031,.029),.051);
       for(int i=0;i<3;i++)c*=1.-.65*blur(vec2(x-3.853,z-10.744-.437*float(i)),vec2(.044,.048),.043);
       c*=1.-.69*blur(vec2(abs(x-9.065)-.231,z-10.793),vec2(.065,.056),.045);
       c*=1.-.74*blur(vec2(x-9.295,z-10.475),vec2(.134,.315),.046);
       c*=1.-.72*blur(vec2(x-6.35,z-17.67),vec2(.837,.277),.148);
       c*=1.-.54*blur(vec2(x-6.445,z-16.665),vec2(.263,.106),.06);
       c*=1.-.52*blur(vec2(x-5.532,z-16.67),vec2(.081,.157),.037);
       c*=1.-.47*blur(vec2(x-4.156,z-11.022),vec2(.056,.863),.049);
     }
   #elif defined(SATIN)
     c=vec3(.647,.588,.524)*shade*(.61+.46*abs(r.y))+.202*window+.14*rim;
   #elif defined(DARKWOOD)
     c=vec3(.088,.049,.031)*(.59+.74*texture2D(woodMap,st.yx*.49).r)*shade;
     c+=vec3(.032,.034,.039)*rim;
   #else
     float sconce=exp(-sq((abs(abs(x-axis)-3.175))/.79)-sq(d.y/.92));
     c=vec3(.713,.607,.47)*(.587+.37*textureV)*shade*ambient*(.57+.255*edge);
     c*=1.-.29*smoothstep(6.27,8.34,y);
     float pillars=exp(-sq((abs(abs(x-axis)-3.175)-.865)/.529))*zone;
     c*=1.-.62*pillars;
     c*=1.-.29*smoothstep(.07,.19,d.x)*(1.-smoothstep(.19,.46,d.x));
     c+=vec3(.52,.349,.119)*sconce*(.41+.73*exp(-sq((y-6.58)/.74)));
     c+=vec3(.24,.25,.286)*beam*shade;
     c+=vec3(.066,.049,.032)*corner;
   #endif
   gl_FragColor=vec4(c,a);
   #include <colorspace_fragment>
  }`,
  })
}
