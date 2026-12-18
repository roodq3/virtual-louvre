import * as T from 'three'
import { henriOrigin } from './henri.js'

// Light from the end of the gallery and the linear cabinet lights.
// Coordinates are metres in the same plan frame used by navigation.
export function henriFinish(texture, kind) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: kind === 'PANE',
    depthWrite: kind !== 'PANE',
    uniforms: {
      origin: { value: new T.Vector3(henriOrigin[0], 0, henriOrigin[1]) },
      stone: { value: texture('/textures/plaster.jpg') },
      oak: { value: texture('/textures/oak.jpg') },
      gold: { value: texture('/textures/gold.jpg') },
      soffit: { value: texture('/rooms/vault662.jpg', 2200) },
    },
    defines: { [kind]: 1 },
    vertexShader: `uniform vec3 origin; varying vec3 pos,n,v;varying vec2 st;
  void main(){vec4 q=modelMatrix*vec4(position,1.);pos=q.xyz-origin;n=mat3(modelMatrix)*normal;v=cameraPosition-q.xyz;st=uv; gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `uniform sampler2D stone,oak,gold,soffit;
  varying vec3 pos,n,v;varying vec2 st;
  float bell(vec2 p){return exp(-dot(p,p));}
  float spot(vec2 p,vec2 s,float w){return bell(max(abs(p)-s,0.)/w);}
  float rand(vec2 p){return fract(sin(dot(p,vec2(73.71,21.44)))*348.197);}
  float joint(float d,float w){float f=fwidth(d)+.00001;return (1.-smoothstep(w,w+f,abs(fract(d+.5)-.5)))*min(1.,2.*w/f);}
  void main(){
   vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N),outCol;
   float x=pos.x,y=pos.y,z=pos.z;
   vec2 coord=abs(N.y)>.7?pos.xz:vec2(abs(N.x)>.7?z:x,y);
   vec2 dist=vec2(8.255,3.575)-abs(pos.xz-vec2(8.255,3.575));
   float wash=texture2D(stone,coord*.42).r;
   float west=spot(pos.xz-vec2(.53,4.08),vec2(.48,2.705),.95);
   float ao=.39+.61*smoothstep(-.03,.73,y);
   float light=bell(vec2((x-15.85)*.186,(z-3.57)*.274));
   float glow=.5+.5*sin(2.23*coord.x+.6);
   float room=.78+.22*smoothstep(.0,.56,max(dist.x,dist.y));
   float grazing=pow(1.-abs(dot(N,V)),4.);
   float alpha=1.;
   vec2 wi=pos.zy+R.zy*(16.18-x)/max(.001,R.x);
   float glint=spot(vec2(abs(wi.x-3.55)-1.41,wi.y-2.26),vec2(.756,1.48),.127)*step(0.,R.x);
   #ifdef PAVING
   vec2 unit=coord/vec2(1.16,.737);
   unit.x+=mod(floor(unit.y),2.)*.5;
   float seam=max(joint(unit.x,.002),joint(unit.y,.0029));
   float salt=texture2D(stone,coord.yx*1.79).g;
   outCol=vec3(.412,.316,.211)*(.5+.28*wash+.168*salt+.113*rand(floor(unit)));
   outCol*=1.-.29*seam;
   vec2 q=pos.xz+R.xz*(6.53/max(.001,R.y));
   vec3 tint=texture2D(soffit,vec2(q.x/16.51, q.y/7.15),5.).rgb;
   outCol+=tint*spot(q-vec2(8.255,3.575),vec2(7.91,3.3),.34)*(.041+.092*grazing);
   outCol+=vec3(.253,.281,.309)*glint*(.37+.54*wash);
   outCol+=vec3(.348,.337,.322)*light+vec3(.15,.064,.019)*west;
   outCol*=(.55+.45*smoothstep(.02,.69,min(dist.x,dist.y)))*(1.-.7*spot(pos.xz-vec2(.53,4.08),vec2(.49,2.71),.237));
   #elif defined(ASHLAR)
   float row=coord.y/.442;
   vec2 uv=vec2(coord.x/.937+mod(floor(row),2.)*.5,row);
   float mortar=max(joint(uv.x,.0021),joint(uv.y,.004));
   float lip=max(joint(uv.x+.003,.0017),joint(uv.y+.006,.003));
   float block=rand(floor(uv));
   outCol=vec3(.61,.491,.332)*(.58+.067*block+.31*wash+.127*lip-.222*mortar);
   outCol*=ao*room*(.87-.44*smoothstep(5.46,6.36,y))*(.83+.178*glow*exp(-.56*abs(y-3.04)));
   outCol+=vec3(.218,.231,.264)*light+vec3(.142,.081,.03)*west;
   #elif defined(LEAF)
   float f=texture2D(gold,coord*.71).r;
   outCol=vec3(.78,.435,.139)*(.45+f*.7)*(.727+.212*N.y+.148*sin(R.y*12.));
   outCol+=vec3(.6,.442,.283)*pow(max(0.,dot(R,normalize(vec3(.84,.35,.67)))),8.);
   #elif defined(COFFERS)
   vec2 stepUV=vec2(.00065,.00092);
   vec3 a=texture2D(soffit,st).rgb;
   vec2 grad=vec2(texture2D(soffit,st+vec2(stepUV.x,0.)).g-texture2D(soffit,st-vec2(stepUV.x,0.)).g,texture2D(soffit,st+vec2(0.,stepUV.y)).g-texture2D(soffit,st-vec2(0.,stepUV.y)).g);
   vec3 M=normalize(N+vec3(-grad.x,0.,grad.y)*.45);
   float highlight=pow(max(0.,dot(reflect(-V,M),normalize(vec3(.65,-1.,.15)))),9.);
   outCol=a*(.863+.188*light+.104*wash)+a*vec3(.32,.27,.15)*highlight;
   #elif defined(OAK)
   float fibre=texture2D(oak,coord*vec2(.53,1.73)).r;
   float groove=joint(y/.21,.006);
   float shine=spot(vec2(z-4.,y-1.55),vec2(2.62,.65),.62);
   outCol=vec3(.411,.159,.05)*(.39+.814*fibre)*(.63+.58*shine)*(.638+.364*N.y)*(1.-.35*groove);
   outCol*=1.-.57*spot(vec2(z-4.366,y-1.48),vec2(1.18,.058),.179);
   outCol+=vec3(.133,.058,.016)*pow(glow,3.)*shine;
   // Cabinet lights, shadow of each mount and the contact patch on its plinth.
   float down=bell(vec2((z-4.39)*1.06,(y-2.31)*1.68))+.84*bell(vec2((z-6.29)*2.71,(y-2.05)*1.73));
   down+=.74*bell(vec2((z-2.28)*1.62,(y-2.28)*1.11));
   outCol+=vec3(.43,.271,.11)*down*(.64+.36*fibre);
   float shade=bell((pos.zy-vec2(2.31,.84))/vec2(.48,.573))+.66*bell((pos.zy-vec2(4.99,1.21))/vec2(.127,.16));
   outCol*=1.-.48*shade*step(x,.22);
   if(N.y>.7){
     float r=length(pos.xz-vec2(.539,2.281));
     float s=length(pos.xz-vec2(.657,4.693));
     float seat=(1.-smoothstep(.36,.434,r))+.25*(1.-smoothstep(.36,.63,r));
     float foot=(1.-smoothstep(.062,.083,s))+.28*(1.-smoothstep(.079,.22,s));
     outCol*=1.-.73*max(seat,foot)*step(y,.61);
   }
   outCol*=.62+.38*smoothstep(.18,.35,x)+.20*step(x,.22);
   #elif defined(PANE)
   alpha=.029+.126*glint+.163*grazing;
   outCol=vec3(.53,.618,.67)+glint*.385;
   #elif defined(DAY)
   outCol=vec3(.842,.88,.925)*(.64+.46*smoothstep(.6,3.2,y));
   #else
   float fibre=texture2D(oak,coord.yx*.57).r;
   outCol=vec3(.079,.061,.042)*(.415+.54*fibre)*ao;
   outCol+=grazing*vec3(.096,.104,.112);
   #endif
   gl_FragColor=vec4(outCol,alpha);
   #include <colorspace_fragment>
  }`,
  })
}
