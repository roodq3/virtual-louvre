import * as T from 'three'
import { pavillonOrigin } from './pavillon.js'

// One lighting space on both sides of the grille. Reflections of the tall
// east window move with the eye. Its footprint and the coves remain fixed.
export function pavillonFinish(texture, kind) {
  const [x, z] = pavillonOrigin
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [kind]: 1 },
    uniforms: {
      anchor: { value: new T.Vector3(x, 0, z) },
      chalk: { value: texture('/textures/plaster.jpg') },
      wood: { value: texture('/textures/oak.jpg') },
      gilt: { value: texture('/textures/gold.jpg') },
    },
    vertexShader: `varying vec3 P,N,V;
  uniform vec3 anchor;
  void main(){
   vec4 wp=modelMatrix*vec4(position,1.);
   P=wp.xyz-anchor;N=mat3(modelMatrix)*normal;V=cameraPosition-wp.xyz;
   gl_Position=projectionMatrix*viewMatrix*wp;
  }`,
    fragmentShader: `varying vec3 P,N,V;
  uniform sampler2D chalk,wood,gilt;
  float square(float d){return d*d;}
  float fall(float x,float r){return exp(-square(x/r));}
  float patchLight(vec2 d,vec2 wh,float k){
   vec2 t=max(abs(d)-wh,vec2(0.))/k;return exp(-dot(t,t));
  }
  float randomShade(vec2 d){return fract(sin(dot(d,vec2(76.54,12.16)))*26253.182);}
  float seam(float c,float w){
   float dx=fwidth(c)+.0001;
   return min(1.,w*2./dx)*(1.-smoothstep(w,w+dx,abs(fract(c+.5)-.5)));
  }
  float sash(vec2 v,float r){
   float glass=patchLight(v-vec2(0.,2.452),vec2(1.241,1.851),r);
   float fan=1.-smoothstep(1.168,1.168+r,length(v-vec2(0.,4.31)));
   float mullion=fall(v.x,r+.023)+.77*fall(abs(v.x)-.625,r+.016);
   float crossbar=fall(mod(v.y-.1,.915)-.458,r+.02);
   return max(glass,fan)*max(.01,1.-.57*mullion-.31*crossbar);
  }
  void main(){
   vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
   float x=P.x,y=P.y,z=P.z-6.175;
   vec2 st=abs(n.y)>.72?P.xz:vec2(abs(n.x)>.7?P.z:x,y);
   float fine=texture2D(chalk,.74*st).r;
   float grain=texture2D(chalk,st*.152+.19*fine).g;
   float shade=clamp(.74+.168*n.y+.17*n.x-.053*n.z,.32,1.);
   float rim=pow(max(0.,1.-abs(dot(n,v))),3.);
   vec2 hit=vec2(z,y)+(22.405-x)*r.zy/max(r.x,.00001);
   float glare=sash(hit,.161)*step(.001,r.x);
   float light=exp(-.058*square(22.3-x)-.123*z*z);
   float hallEdge=abs(z);
   float edge=min(min(22.578-x,x-16.64),6.08-hallEdge);
   float ceiling=1.-.51*smoothstep(6.4,8.15,y);
   float reveal=patchLight(vec2(z,y-1.65),vec2(.93,1.31),.51);
   vec3 c,sky=vec3(.73,.83,1.);
   #ifdef PAVING
    // A dark double square inlaid in pale stone. Continue the same
    // module towards the two axial thresholds. Veins run through each slab.
    vec2 panel=vec2(x-19.414,z);
    vec2 local=panel-vec2(0.,4.51*floor(z/4.51+.5));
    float radius=max(abs(local.x),abs(local.y));
    float aa=clamp(fwidth(radius),.001,.11);
    float band=min(abs(radius-2.023)-.094,abs(radius-1.292)-.096);
    float inlay=1.-smoothstep(-aa,aa,min(band,radius-.536));
    inlay*=smoothstep(16.55,16.65,x);
    vec2 tile=st/vec2(.941,.816);
    float jitter=randomShade(floor(tile));
    float vein=abs(sin(5.8*st.x+3.86*st.y+1.7*grain+4.3*fine));
    float white=pow(1.-vein,8.)+.3*pow(vein,19.);
    float grout=max(seam(tile.x,.00152),seam(tile.y,.0019));
    c=mix(vec3(.671,.545,.446)*(.842+.142*jitter+.146*grain-.12*white),
       vec3(.114,.071,.074)*(.42+.56*grain+fine*.69)+vec3(.21,.203,.187)*white,inlay);
    c*=(1.-.39*grout)*(.62+.449*light);
    float bounce=sash(hit,.443)*step(.01,r.x);
    c+=sky*(glare*(.211+.42*rim)+bounce*.149)*(.712+.43*grain);
    c+=vec3(.157,.124,.081)*patchLight(vec2(z+(22.-x)*.374,x-19.32),vec2(.8,2.33),.372);
    c*=.53+.47*smoothstep(.01,.69,max(edge,reveal*.4));
    c*=1.-.76*patchLight(vec2(abs(x-18.46)-1.412,P.z-.654),vec2(.197),.106);
    c*=1.-.51*patchLight(vec2(x-22.24,abs(z)-3.31),vec2(.289,.749),.16);
    c*=1.-.42*patchLight(vec2(x-19.86,P.z-1.09),vec2(.154,.257),.11);
   #elif defined(HERRINGBONE)
    vec2 tile=mat2(.7071,-.7071,.7071,.7071)*st/.147;
    // Five staves in each opposing run.
    vec2 cell=floor(tile);
    bool horizontal=mod(cell.x-cell.y,10.)<5.;
    vec2 aligned=horizontal?vec2((tile.x-cell.y)/5.,tile.y):vec2((tile.y-cell.x+1.)/5.,tile.x);
    float seed=randomShade(floor(aligned)+float(horizontal));
    float pine=texture2D(wood,(horizontal?st:st.yx)*vec2(.39,3.2)+seed*7.).r;
    float gap=max(seam(aligned.x,.0018),seam(aligned.y,.0085));
    float side=min(min(x,15.47-x),6.181-abs(z));
    if(side<.344){
     vec2 rimUV=vec2(side,min(x,15.47-x)<6.181-abs(z)?z:x);
     gap=max(seam(rimUV.x/.115,.009),seam(rimUV.y/1.36,.002));
     pine=texture2D(wood,rimUV.yx*vec2(.31,2.9)).r;
    }
    float spots=fall(mod(x-1.49,3.06)-1.532,.884)*fall(abs(z)-4.495,.97);
    c=vec3(.548,.289,.095)*(.427+pine*.91)*(.722+.425*seed)*(1.-gap*.49);
    c*=.548+.132*grain+.39*spots+.375*fall(x-8.416,4.)*fall(z,4.);
    c*=.56+.44*smoothstep(.04,.55,max(side,.47*reveal));
    float gateZ=z+(15.6-x)*r.z/max(r.x,.001);
    float aperture=patchLight(vec2(gateZ,(15.6-x)*r.y/max(.001,r.x)-1.5),vec2(.88,1.4),.16);
    c+=sky*(.069+.32*rim)*glare*aperture*step(.01,r.x);
    c+=sky*.177*fall(z,.82)*fall(15.47-x,2.);
    c*=1.-.77*patchLight(vec2(x-15.094,abs(z)-.961),vec2(.467,.057),.125);
   #elif defined(PIER)
    float level=st.y/.523;
    float joinery=seam(level,.002)+.67*seam((st.x+.628*floor(level))/1.411,.0017);
    float mortar=abs(n.y)>.7?0.:joinery;
    c=vec3(.823,.689,.57)*(.691+.21*fine+.203*grain-.32*mortar);
    c*=shade*ceiling*(.531+.328*smoothstep(.014,.72,y)+.414*light);
    c+=vec3(.194,.157,.092)*fall(abs(z)-5.982,.64)*fall(y-4.27,.513)*fall(x-18.444,.56);
    c*=1.-.322*fall(abs(abs(z)-2.262),.22)*step(x,16.79);
    c*=1.-.29*fall(abs(abs(x-18.46)-1.412),.251)*fall(P.z,.904);
   #elif defined(TRIM)
    c=vec3(.911,.796,.656)*(.663+.322*grain+.199*fine)*shade*(.812+.301*light);
    c*=1.-.33*smoothstep(6.53,8.14,y);
    c+=.061*glare;
    c*=1.-.23*fall(abs(abs(x-18.46)-1.412),.24)*fall(P.z,.773)*step(y,2.45);
    c*=1.-.16*fall(y,.146)-.12*fall(y-1.179,.16);
    c*=1.-.34*fall(abs(z)-1.236,.17)*fall(x-15.58,.64);
    c*=1.-.23*fall(y-3.249,.159)*fall(abs(z)-6.,.41);
   #elif defined(COFFER)
    c=vec3(.792,.657,.511)*(.68+.39*grain)*shade;
    c*=.79+.27*smoothstep(.003,.43,edge);
   #elif defined(SALON)
    float strip=fall(mod(st.x-.023,3.061)-1.529,1.12);
    float pool=strip*fall(y-2.36,1.856);
    c=vec3(.512,.402,.305)*(.714+fine*.338+grain*.15)*shade*(.462+.247*pool);
    c+=vec3(.21,.15,.076)*pool;
    c+=.218*sky*fall(15.-x,1.08)*fall(z,2.487)*fall(y-1.838,2.213);
    c*=1.-.34*fall(y,.34)-.38*fall(y-5.61,.376);
   #elif defined(BRASS)
    c=vec3(.431,.256,.107)*(.324+.657*texture2D(gilt,.74*st).r)*shade;
    c+=vec3(.42,.331,.153)*(.38*glare+.53*rim+.173*sin(r.z*12.6)+.17);
   #elif defined(SILL)
    c=vec3(.118,.087,.069)*shade*(.51+grain*.31+.32*fine)+.07*glare;
   #elif defined(BENCH)
    c=vec3(.483,.263,.144)*(.32+.864*texture2D(wood,st.yx*vec2(.414,2.659)).r)*shade+.046*glare;
   #elif defined(PANE)
    float haze=smoothstep(1.2,3.48,y);
    c=mix(vec3(.579,.656,.738),vec3(1.,1.,.996),haze);
    c*=.766+.204*fine+.217*sash(vec2(z,y),.026);
   #endif
   gl_FragColor=vec4(max(c,vec3(.004)),1.);
   #include <colorspace_fragment>
  }`,
  })
}
