import * as T from 'three'
import { boudoirOrigin } from './boudoir.js'
const vertex = `varying vec3 P,N,V; varying vec2 U;
 uniform vec3 origin;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  P=w.xyz-origin; V=cameraPosition-w.xyz;N=mat3(modelMatrix)*normal;U=uv;
  gl_Position=projectionMatrix*viewMatrix*w;
 }`
const fragment = `varying vec3 P,N,V;varying vec2 U;
 uniform sampler2D wood,stucco,image;
 uniform vec3 tint;
 float oval(vec2 p,vec2 radius){vec2 d=p/radius;return exp(-dot(d,d));}
 float line(float p,float w,float a){return 1.-smoothstep(w,w+a,abs(p));}
 float rng(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711,.00584))));}
 void main(){
  vec3 n=normalize(N),v=normalize(V);
  if(dot(v,n)<0.)n=-n;
  vec3 r=reflect(-v,n);
  vec2 surface=abs(n.y)>.62?P.xz:vec2(abs(n.x)>.6?P.z:P.x,P.y);
  float grain=texture2D(stucco,surface*1.57).r;
  float light=.65+.24*n.y+.135*n.x+.125*n.z;
  float bounce=max(0.,-n.y)*.15;
  float fres=pow(1.-max(0.,dot(n,v)),4.);
  vec3 c=tint;float alpha=1.;
  // Soft image of the lit apertures in facing glass and polished mounts.
  float z=r.z<0.?.65:4.42;
  vec3 hit=P+r*(abs(z-P.z)/max(.09,abs(r.z)));
  vec2 aperture=vec2(hit.x-1.064*clamp(floor(hit.x/1.064+.5),-1.,1.),hit.y-1.77);
  float cases=line(aperture.x,.312,.12)*line(aperture.y,.864,.153);
  float led=pow(max(0.,dot(r,normalize(vec3(.27,.92,.32)))),48.)+
            pow(max(0.,dot(r,normalize(vec3(-.89,.42,.21)))),36.);
  float longLight=pow(clamp(1.-abs(r.y-.48),0.,1.),26.);
  float floorAO=(1.-.42*exp(-max(0.,P.y)*6.))*(1.-.27*exp(-max(0.,4.19-P.y)*7.));
  #if MAT==1
   // Herringbone parquet. Wrap each stave in its own local fibre frame.
   vec2 a=mat2(.7071,.7071,-.7071,.7071)*P.xz/.118;
   float row=floor(a.y);
   float along=mod(a.x+row,10.);
   bool hor=along<5.;
   vec2 board=hor?vec2(along,fract(a.y)):vec2(mod(a.y+floor(a.x)-5.,10.),fract(a.x));
   vec2 key=hor?vec2(floor((a.x+row)/10.),row):vec2(floor(a.x),floor((a.y+floor(a.x)-5.)/10.));
   float seed=rng(key);
   vec2 uv=board*vec2(.161,.36)+vec2(seed,seed*13.);
   float pores=texture2D(wood,uv).g;
   vec2 edge=min(board,vec2(5.,1.)-board);
   float gap=min(edge.x,edge.y);
   float bevel=smoothstep(.0,.018,gap);
   float depth=1.-.4*exp(-abs(P.z-.78)*4.)-.36*exp(-abs(P.z-4.4)*4.);
   depth*=1.-.29*exp(-abs(abs(P.x)-2.1)*5.);
   depth*=1.-.55*oval(P.xz-vec2(.82,3.46),vec2(.88,.54))-.42*oval(P.xz-vec2(-1.58,3.6),vec2(.64,.8));
   c*=depth*(.76+.39*seed)*(.53+1.53*pores)*(.42+.58*bevel);
   c+=vec3(.167,.113,.059)*depth*(.13+.53*cases+.29*longLight+.7*fres)*(.54+pores);
  #elif MAT==2
   // The backing picks up a wide pool of light and the penumbra of each shelf.
   vec2 h=(U-.5)*vec2(.738,1.96);
   float side=smoothstep(0.,.135,.37-abs(h.x));
   float band=oval(h-vec2(.035,.13),vec2(.38,.817));
   float shade=.0;
   if(P.x<-.53) {
    shade=oval(h-vec2(-.23,-.548),vec2(.13,.078))+oval(h-vec2(.224,-.535),vec2(.136,.082))+oval(h-vec2(.005,-.32),vec2(.125,.088));
   }else if(P.x>.53){
    shade=oval(h-vec2(-.17,-.51),vec2(.13,.08))+oval(h-vec2(.15,-.365),vec2(.176,.083));
   }else{
    shade=oval(h-vec2(.0,-.44),vec2(.23,.08))+oval(h-vec2(.0,-.24),vec2(.086,.062));
   }
   c*=(.32+.19*side+.63*band+.17*grain)*(1.-.57*shade);
   c+=vec3(.19,.141,.091)*oval(h-vec2(-.065,-.303),vec2(.24,.27));
  #elif MAT==3
   c*=(.17+.85*max(0.,n.y)+.35*abs(n.x)+.12*grain+.15*abs(n.z));
   c+=tint*(.44*cases+.53*fres);
   c+=vec3(1.,.835,.54)*(1.6*led+.94*longLight+.69*pow(abs(n.y),20.));
  #elif MAT==4
   c*=texture2D(image,U).rgb*(.987+.104*n.y+.057*n.x);
   c+=vec3(.075,.065,.04)*led;
  #elif MAT==5
   c=mix(vec3(.24,.21,.17),vec3(.93,.91,.84),.16+.56*cases);
   c+=vec3(.53,.44,.3)*longLight;
   alpha=.021+.051*cases+.08*longLight+.26*fres;
  #elif MAT==6 || MAT==9
   vec2 st=surface*vec2(.514,1.875);
   float fibre=texture2D(wood,st).g;
   float burr=texture2D(wood,st*.39+vec2(.1,grain*.018)).r;
   c*=(.58+1.24*fibre+.49*burr)*(light+.1)*floorAO;
   c+=vec3(.099,.067,.036)*(.27*fres+.31*cases+.48*led+.26*longLight);
   #if MAT==9
    float lattice=abs(fract((U.x+U.y)*14.)-.5);
    float crossbar=abs(fract((U.x-U.y)*14.)-.5);
    c=mix(c,vec3(.45,.237,.077),.76*line(min(lattice,crossbar),.004,.026));
   #endif
  #elif MAT==7
   c*=(.59+.31*n.y+.11*n.x+.16*n.z+.13*grain);
   c+=vec3(.82,.87,.84)*(.12*cases+.38*fres+.71*led+.41*longLight);
  #elif MAT==8
   // Facets remain pickable, with alternating dark returns and highlights.
   float caustic=.5+.5*cos(81.*n.y+16.*n.x+4.*r.z);
   c*=.36+.35*abs(n.x)+.18*caustic+.17*light;
   c+=vec3(.88,.84,.811)*(.24*cases+.76*fres+.84*led+.91*longLight+.3*pow(caustic,7.));
  #elif MAT==10
   float vein=texture2D(stucco,surface*.91).r;
   c*=light*(.46+grain*.29+vein*.71);
   c+=vec3(.2,.156,.109)*(.26*cases+.55*longLight+led);
  #else
   float glow=oval(vec2(P.x,P.y-2.),vec2(1.65,1.69));
   c*=(.834+.238*grain)*floorAO*(light+.12+bounce+.23*glow);
   c+=vec3(.084,.066,.049)*glow;
  #endif
  gl_FragColor=vec4(c,alpha);
  #include <colorspace_fragment>
 }`
export function interiors(tex) {
  const origin = { value: new T.Vector3(boudoirOrigin[0], 0, boudoirOrigin[1]) },
    wood = { value: tex('/textures/oak.jpg') },
    stucco = { value: tex('/textures/plaster.jpg') }
  function finish(col, kind = 0, img = null) {
    return new T.ShaderMaterial({
      defines: { MAT: kind },
      uniforms: { origin, wood, stucco, image: { value: img }, tint: { value: new T.Color(col) } },
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
      transparent: kind === 5,
      depthWrite: kind !== 5,
    })
  }
  return {
    floor: finish(0xb7794a, 1),
    lining: finish(0xe8d4bd, 2),
    wood: finish(0x68412b, 6),
    lattice: finish(0x845537, 9),
    mahogany: finish(0x522914, 6),
    umber: finish(0x422c22, 6),
    edge: finish(0x5a4231, 6),
    black: finish(0x190f0a, 6),
    trim: finish(0xfbf2e3),
    wall: finish(0xe8ddd2),
    recess: finish(0xaa9180),
    taupe: finish(0xb59d87),
    gold: finish(0xe6b04c, 3),
    pale: finish(0xf4cb78, 3),
    bronze: finish(0x926033, 3),
    silver: finish(0x988d7f, 3),
    glass: finish(0xfffdf2, 5),
    crystal: finish(0xeeeada, 8),
    blue: finish(0x026796, 7),
    azure: finish(0x0490bb, 7),
    navy: finish(0x13243d, 7),
    milk: finish(0xfff9e7, 7),
    onyx: finish(0x161f26, 7),
    ruby: finish(0x994436, 10),
    stone: finish(0xffead5, 10),
    jade: finish(0x284737, 10),
    ivory: finish(0xfff9df, 7),
    lamp: new T.MeshBasicMaterial({ color: 0xfff3ce }),
    picture: (path) => finish(0xffffff, 4, tex(path, 1152)),
  }
}
