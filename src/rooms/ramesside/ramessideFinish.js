import * as T from 'three'
import { ramOrigin } from './ramesside.js'
// Local lighting based on the tall north windows. The windows and illuminated
// wall cases reflect in the floor using the ray to the eye, including parallax.
export function ramFinish(texture, layer, origin = ramOrigin, joseph = false) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: {
      [layer]: 1,
      ...(joseph === 'clarac'
        ? { PICOT: 1, CLARAC: 1 }
        : joseph === 'heim'
          ? { PICOT: 1, HEIM: 1 }
          : joseph === 'meynier'
            ? { PICOT: 1, MEYNIER: 1 }
            : joseph === 'myrina'
              ? { PICOT: 1, MYRINA: 1 }
              : joseph === 'picot'
                ? { PICOT: 1 }
                : joseph
                  ? { JOSEPH: 1 }
                  : origin === ramOrigin
                    ? {}
                    : { VERNET: 1 }),
    },
    uniforms: {
      origin: { value: new T.Vector3(origin[0], 0, origin[1]) },
      oak: { value: texture('/textures/oak.jpg') },
      marble: {
        value:
          joseph === 'clarac'
            ? texture('/rooms/clarac649.jpg', 1500)
            : joseph === 'heim'
              ? texture('/rooms/heim648.jpg', 2048)
              : joseph === 'meynier'
                ? texture('/rooms/meynier647.jpg', 2048)
                : texture('/rooms/ramses641.jpg'),
      },
      metal: { value: texture('/textures/gold.jpg') },
      ceiling: { value: texture('/rooms/gros641.jpg', 1800) },
      lime: { value: texture('/textures/plaster.jpg') },
    },
    vertexShader: `uniform vec3 origin;varying vec3 p,n,v;varying vec2 st;
 void main(){vec4 r=modelMatrix*vec4(position,1.);p=r.xyz-origin;n=mat3(modelMatrix)*normal;v=cameraPosition-r.xyz;st=uv;gl_Position=projectionMatrix*viewMatrix*r;}`,
    fragmentShader: `uniform sampler2D oak,marble,metal,ceiling,lime;varying vec3 p,n,v;varying vec2 st;
 float sq(float a){return a*a;}
 float bell(vec2 c){return exp(-dot(c,c));}
 float oval(vec2 c,vec2 w,float b){return bell(max(abs(c)-w,vec2(0.))/b);}
 float dice(vec2 xy){return fract(sin(dot(xy,vec2(79.64,13.76)))*4894.59);}
 float seam(float v,float d){return (1.-smoothstep(d,d+.74*fwidth(v),abs(v)))*min(1.,(2.*d+.0001)/(.00001+fwidth(v)));}
 float pane(vec2 xy,float b){
  #ifdef CLARAC
  return oval(vec2(abs(xy.x-3.51)-2.555,xy.y-2.7),vec2(.509,1.912),b);
 #elif defined(HEIM)
  float dx=abs(xy.x-6.565);
  return oval(vec2(min(dx,abs(dx-4.95)),xy.y-2.7),vec2(.509,1.912),b);
 #elif defined(MEYNIER)
  return oval(vec2(abs(xy.x-3.965)-2.429,xy.y-2.7),vec2(.509,1.912),b);
 #elif defined(PICOT)
  return oval(vec2(abs(xy.x-4.03)-3.14,xy.y-2.7),vec2(.509,1.912),b);
  #elif defined(JOSEPH)
  return oval(xy-vec2(1.41,2.7),vec2(.51,1.91),b)+oval(xy-vec2(5.78,2.7),vec2(.51,1.91),b)+oval(xy-vec2(10.167,2.7),vec2(.51,1.91),b);
  #elif defined(VERNET)
  return oval(xy-vec2(1.53,2.7),vec2(.52,1.87),b)+oval(xy-vec2(5.01,2.7),vec2(.52,1.87),b)+oval(xy-vec2(8.47,2.7),vec2(.52,1.87),b);
  #else
  return (oval(xy-vec2(1.005,2.69),vec2(.539,1.816),b)+oval(xy-vec2(6.722,2.69),vec2(.495,1.816),b));
  #endif
 }
float tableShadow(vec2 p,vec2 wh){
   float body=oval(p,wh,.34);
   float feet=oval(vec2(p.x,abs(p.y)-wh.y+.044),vec2(wh.x,.064),.047);
   return body*.32+feet*.53;
 }
 void main(){
 vec3 N=normalize(n),V=normalize(v);
 float s=abs(N.x)>.65?p.z:p.x;
 vec2 pos=abs(N.y)>.68?p.xz:vec2(s,p.y);
 float day=exp(-max(p.z,0.)*.24)*(.92+.52*abs(N.z));
 float amb=(.54+.215*day+.059*p.y+.13*max(N.y,0.))*(1.-.28*exp(-abs(p.y)*4.));
 float edge=clamp(min(min(9.-p.z,p.z),min(8.28-p.x,p.x)),0.,.8);
 vec3 c;
 #ifdef RAM_OAK
 #ifdef PICOT
 // The chevrons meet on longitudinal seams. Each strip has independent grain.
 float run=(p.z-4.94)/1.17;
 vec2 R=vec2(p.x+abs(fract(run*.5)*2.-1.)*1.17,p.z);
 vec2 cell=vec2(floor(R.x/.136),floor(run));
 float variation=dice(cell);
 float plank=texture2D(oak,vec2(p.z*1.27+variation,R.x*1.1+variation)).r;
 vec3 raw=vec3(.463,.254,.115)*(.51+plank*1.45)*(.775+variation*.414);
 raw*=1.-.28*seam(fract(R.x/.136+.5)-.5,.009)-.24*seam(fract(run+.5)-.5,.002);
 #else
 vec2 R=mat2(.7071,.7071,-.7071,.7071)*p.xz;
 vec2 cell=floor(R/1.21);
 vec2 uv=fract(R/1.21);
 float joint=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
 vec2 board=uv;
 if(mod(cell.x+cell.y,2.)>.5) board=uv.yx;
 if(joint<.055)board=min(uv.x,1.-uv.x)<min(uv.y,1.-uv.y)?uv.yx:uv;
 float row=floor(board.y*9.);
 float variation=dice(cell+vec2(0.,row));
 vec2 timber=vec2(board.x*.76+variation,board.y*1.49+variation*.66);
 float plank=texture2D(oak,timber).r;
 vec3 raw=vec3(.42,.218,.113)*(.48+plank*1.5)*(.78+variation*.4);
 raw*=1.-.32*seam(joint,.0025)-.257*seam(joint-.055,.0015)-.27*seam(fract(board.y*9.+.5)-.5,.009);
 #endif
 c=raw*(.725+.29*day);
 vec3 ray=reflect(-V,vec3(0.,1.,0.));
 vec2 mirrored=p.xy+ray.xy*p.z/max(.001,-ray.z);
 float glint=pane(mirrored,.26)+.56*pane(mirrored,1.);
 #ifdef PICOT
 edge=clamp(min(min(8.97-p.z,p.z),min(8.06-p.x,p.x)),0.,.8);
 #ifdef CLARAC
 edge=clamp(min(min(8.97-p.z,p.z),min(7.02-p.x,p.x)),0.,.84);
 vec2 seat=vec2(p.x-.544,abs(p.z-4.192)-2.446);
 float shadow=.48*oval(seat,vec2(.204,.763),.27)
     +.69*oval(abs(seat)-vec2(.195,.724),vec2(.029),.071)
     +.51*oval(vec2(p.x-.19,abs(p.z-4.355)-1.70),vec2(.245,.499),.22)
     +.55*oval(vec2(p.x-6.827,abs(p.z-4.94)-1.70),vec2(.245,.499),.22);
 vec2 western=vec2(p.z,p.y)+ray.zy*p.x/max(.001,-ray.x);
 float warm=oval(western-vec2(4.355,1.935),vec2(1.04,1.755),.495);
 vec2 reflected=p.xz+ray.xz*5.515/max(.01,ray.y);
 float lights=.64*oval(abs(reflected-vec2(3.51,4.485))-vec2(3.19,2.22),vec2(.089),.23);
 #elif defined(HEIM)
 edge=clamp(min(min(8.97-p.z,p.z),min(13.13-p.x,p.x)),0.,.8);
 vec2 padPos=abs(p.xz-vec2(6.89,4.865));
 float pad=oval(padPos,vec2(1.99,1.584),.009);
 vec3 stone=vec3(.578,.486,.363)*(.693+.52*texture2D(lime,p.xz*.82).r);
 c=mix(c,stone*(.78+.38*day),pad);
 float shadow=.55*oval(padPos-vec2(0.,1.348),vec2(1.903,.191),.21)
   +.58*oval(p.xz-vec2(5.726,5.02),vec2(.818,.14),.21)
   +.58*oval(p.xz-vec2(8.696,4.81),vec2(.222,.383),.22)
   +.49*oval(p.xz-vec2(4.985,4.13),vec2(.09,.669),.18)
   +.43*oval(vec2(abs(p.x-6.565)-6.10,abs(p.z-4.635)-2.905),vec2(.38,.65),.238)
   +.47*oval(vec2(p.x-6.565,p.z-8.474),vec2(5.59,.421),.25)
   +.46*oval(vec2(abs(p.x-6.565)-2.475,p.z-.459),vec2(1.613,.409),.22);
 vec2 bounce=p.xy+ray.xy*(8.11-p.z)/max(.01,ray.z);
 float warm=oval(vec2(abs(bounce.x-6.565)-3.379,bounce.y-1.72),vec2(2.14,1.49),.34);
 vec2 reflected=p.xz+ray.xz*.745/max(.025,ray.y);
 float lights=oval(abs(reflected-vec2(6.89,4.865))-vec2(0.,1.348),vec2(1.89,.19),.21)
             +oval(reflected-vec2(8.696,4.81),vec2(.22,.383),.19);
 glint*=1.-.73*pad;
 #elif defined(MEYNIER)
 edge=clamp(min(min(8.97-p.z,p.z),min(7.93-p.x,p.x)),0.,.8);
 vec2 centre=abs(p.xz-vec2(3.733,4.85));
 float pad=oval(centre,vec2(1.42,1.669),.01);
 vec3 stone=vec3(.675,.54,.399)*(.713+.43*texture2D(lime,p.xz*.87).r);
 c=mix(c,stone*(.76+.31*day),pad);
 float shadow=.59*oval(vec2(centre.x,centre.y-1.48),vec2(1.42,.18),.17)
   +.53*oval(p.xz-vec2(2.825,4.85),vec2(.518,.29),.22)
   +.55*oval(p.xz-vec2(4.459,5.057),vec2(.69,.14),.23)
   +.41*oval(p.xz-vec2(5.074,4.006),vec2(.097,.723),.18)
   +.47*oval(vec2(abs(p.x-3.965)-3.49,abs(p.z-4.635)-2.905),vec2(.38,.65),.22)
   +.42*oval(vec2(p.x-3.965,abs(p.z-4.485)-4.02),vec2(3.25,.448),.26);
 vec2 bounce=p.xy+ray.xy*(8.11-p.z)/max(.01,ray.z);
 float warm=oval(vec2(abs(bounce.x-3.965)-2.151,bounce.y-1.72),vec2(.94,1.49),.34);
 vec2 r647=abs(p.xz+ray.xz*.73/max(.025,ray.y)-vec2(3.12,4.85));
 float lights=oval(r647-vec2(0.,1.48),vec2(.797,.18),.17)+oval(r647,vec2(.53,.28),.24);
 glint*=1.-.68*pad;
 #elif defined(MYRINA)
 vec2 pos646=abs(p.xz-vec2(4.03,4.56));
 float shadow=.58*oval(pos646-vec2(1.48,0.),vec2(.25,.731),.19)
             +.54*oval(pos646-vec2(0.,1.576),vec2(.892,.202),.16)
             +.32*oval(pos646-vec2(0.,3.96),vec2(3.01,.381),.23);
 vec2 bounce=p.xy+ray.xy*(8.11-p.z)/max(.01,ray.z);
 float warm=oval(vec2(abs(bounce.x-4.03)-2.09,bounce.y-1.72),vec2(.94,1.49),.34);
 vec2 r646=abs(p.xz+ray.xz*.872/max(.025,ray.y)-vec2(4.03,4.56));
 float lights=oval(r646-vec2(1.48,0.),vec2(.21,.65),.17)+oval(r646-vec2(0.,1.576),vec2(.82,.18),.24);
 #else
 float shadow=tableShadow(vec2(abs(p.x-4.833)-1.582,p.z-6.232),vec2(.468,1.222));
 shadow+=.67*oval(p.xz-vec2(6.827,2.88),vec2(.298,.288),.14);
 shadow+=.52*oval(p.xz-vec2(4.03,8.52),vec2(3.13,.451),.184);
 shadow+=.45*oval(p.xz-vec2(4.03,.43),vec2(2.34,.426),.15);
 shadow+=.45*oval(vec2(abs(p.x-4.03)-3.578,abs(p.z-4.635)-2.905),vec2(.413,.676),.16);
 vec2 south=p.xy+ray.xy*(8.11-p.z)/max(.01,ray.z);
 vec2 north=p.xy+ray.xy*(p.z-.86)/max(.01,-ray.z);
 float warm=oval(south-vec2(4.03,1.72),vec2(3.04,1.49),.32);
 warm+=oval(vec2(abs(north.x-4.03)-1.683,north.y-1.72),vec2(.637,1.46),.24);
 vec2 reflected=p.xz+ray.xz*1.018/max(.025,ray.y);
 float lights=oval(vec2(abs(reflected.x-4.833)-1.582,reflected.y-6.232),vec2(.467,1.22),.184);
 #endif
 c+=(vec3(.49,.566,.61)*glint+vec3(.463,.247,.094)*warm+vec3(.465,.411,.357)*lights)*(.72+plank)*pow(1.-.79*V.y,3.);
 #ifdef CLARAC
 c*=1.+.52*bell(vec2((abs(p.x-3.51)-2.555)*.84,p.z*.412))+.43*bell(vec2(p.x*.53,(p.z-4.355)*.697));
 #elif defined(HEIM)
 c*=1.+.56*bell(vec2((abs(p.x-6.565)-4.95)*.57,p.z*.339))+.35*bell(vec2((p.x-6.565)*.57,p.z*.405));
 #else
 c*=1.+.41*bell(vec2((p.x-4.03)*.4,p.z*.405));
 #endif
 #elif defined(JOSEPH)
 edge=clamp(min(min(8.97-p.z,p.z),min(11.57-p.x,p.x)),0.,.8);
 float shadow=tableShadow(p.xz-vec2(8.76,6.095),vec2(.455,1.20));
 shadow+=tableShadow(p.xz-vec2(3.613,6.235),vec2(.47,1.2));
 shadow+=.58*oval(vec2(abs(p.x-3.935)-2.095,p.z-3.032),vec2(.308,.261),.14);
 shadow+=.58*oval(p.xz-vec2(5.468,6.35),vec2(.308,.261),.14);
 shadow+=.44*oval(vec2(abs(p.x-5.685)-2.95,p.z-8.443),vec2(2.09,.474),.18);
 shadow+=.43*oval(vec2(abs(p.x-5.789)-2.15,p.z-.461),vec2(1.49,.434),.17);
 vec2 sw=p.xy+ray.xy*(8.11-p.z)/max(.001,ray.z);
 vec2 nw=p.xy+ray.xy*(p.z-.86)/max(.001,-ray.z);
 float warm=oval(vec2(abs(sw.x-5.685)-2.95,sw.y-1.72),vec2(2.04,1.5),.36);
 warm+=oval(vec2(abs(nw.x-5.789)-2.15,nw.y-1.72),vec2(1.411,1.5),.29);
 vec2 white=p.xz+ray.xz*.979/max(.025,ray.y);
 float lamp=oval(vec2(abs(white.x-6.186)-2.574,white.y-6.235),vec2(.46,1.2),.29);
 c+=(vec3(.48,.584,.695)*glint+vec3(.529,.326,.113)*warm+vec3(.481,.404,.341)*lamp)*(.72+plank)*pow(1.-.78*V.y,3.);
 c*=1.+.33*bell(vec2((p.x-5.78)*.35,p.z*.39));
 #elif defined(VERNET)
 edge=clamp(min(min(9.-p.z,p.z),min(10.-p.x,p.x)),0.,.8);
 float shadow=tableShadow(p.xz-vec2(6.68,5.47),vec2(.445,1.265));
 shadow+=tableShadow(p.xz-vec2(3.97,5.47),vec2(.455,1.265));
 shadow+=tableShadow(p.xz-vec2(3.93,1.94),vec2(.44,.42));
 shadow+=tableShadow(p.xz-vec2(7.96,2.74),vec2(.39,.57));
 shadow+=.46*oval(vec2(abs(p.x-5.)-3.14,p.z-8.47),vec2(1.38,.46),.22);
 vec2 south=p.xy+ray.xy*(8.13-p.z)/max(.001,ray.z);
 float warm=oval(vec2(abs(south.x-5.)-3.14,south.y-1.72),vec2(1.31,1.43),.33);
 vec2 reflected=p.xz+ray.xz*.97/max(.025,ray.y);
 float lights=oval(vec2(abs(reflected.x-5.325)-1.355,reflected.y-5.47),vec2(.446,1.27),.32);
 float spec=pow(1.-.73*V.y,3.);
 c+=(vec3(.54,.601,.721)*glint+vec3(.41,.21,.069)*warm+vec3(.391,.337,.27)*lights)*(.78+plank)*spec;
 c*=1.+.38*bell(vec2((p.x-5.)*.4,p.z*.44));
 #else
 vec2 west=p.zy+ray.zy*max(0.,p.x-.69)/max(.001,-ray.x);
 glint+=.08*oval(mirrored-vec2(4.,1.63),vec2(2.1,1.3),.25);
 glint+=.136*(oval(west-vec2(7.2,1.7),vec2(.58,1.35),.36)+oval(west-vec2(1.14,1.7),vec2(.55,1.38),.36));
 c+=vec3(.39,.412,.507)*(.86+plank)*glint*pow(1.-.78*V.y,3.);
 c+=vec3(.085,.069,.058)*(bell(vec2((p.x-1.1)*.91,p.z*.36))+bell(vec2((p.x-6.74)*.73,p.z*.39)));
 float shadow=.63*oval(p.xz-vec2(6.684,2.413),vec2(.425),.14)+.23*oval(p.xz-vec2(6.47,2.7),vec2(.53),.65);
 shadow+=.48*oval(p.xz-vec2(4.,.42),vec2(2.13,.46),.16);
 shadow+=.5*oval(p.xz-vec2(.4,7.23),vec2(.4,.71),.18)+.45*oval(p.xz-vec2(.38,1.1),vec2(.39,.68),.21);
 #endif
 c*=clamp((1.-shadow)*(.63+.37*smoothstep(0.,.63,edge)),.15,1.);
 #elif defined(RAM_GOLD)
 vec3 gold=texture2D(metal,pos*.53).rgb;
 vec3 L=normalize(vec3(1.1,4.4,.04)-p),H=normalize(V+L);
 float shine=pow(abs(dot(N,H)),17.);
 vec3 r=reflect(-V,N);
 float bands=.5+.5*cos(11.*r.y+3.6*r.z);
 c=vec3(.88,.492,.123)*(.524+gold.r*.67)*(.29+.26*bands+.53*abs(dot(N,L))+.7*shine+.41*max(0.,N.y));
 c+=vec3(.62,.467,.239)*pow(bands,13.)*(.21+.6*shine);
 #elif defined(RAM_RED)
 // Flecked breccia between the west arch and the order of pilasters.
 vec2 tile=1.-abs(mod(pos*vec2(1.8,1.52),2.)-1.);
 #ifdef CLARAC
 vec2 rock=vec2(.416+.036*tile.x,1.-(.153+.043*tile.y));
 c=texture2D(marble,rock).rgb*amb*vec3(1.57,1.38,1.31);
 c*=.81+.37*texture2D(lime,pos*1.548).r;
 #elif defined(HEIM)
 vec2 rock=vec2(.363+.016*tile.x,1.-(.363+.059*tile.y));
 c=texture2D(marble,rock).rgb*amb*vec3(1.51,1.37,1.48);
 c*=.82+.38*texture2D(lime,pos*1.73).r;
 #elif defined(MEYNIER)
 vec2 rock=vec2(.390+.045*tile.x,1.-(.391+.028*tile.y));
 c=texture2D(marble,rock).rgb*amb*vec3(1.38,1.33,1.43);
 c*=.8+.37*texture2D(lime,pos*1.78).r;
 #else
 c=texture2D(marble,vec2(.269+.078*tile.x,1.-(.079+.042*tile.y))).rgb;
 c=mix(c,vec3(.52,.268,.177),.156)*amb*1.19;
 #endif
 #elif defined(RAM_WINDOW)
 c=vec3(.715,.82,.981)*(.83+.21*p.y);
 c+=.051*texture2D(lime,pos*.41).rgb;
 #elif defined(RAM_COVE)
 vec2 co=vec2(.282+st.x*.287,1.-mix(.356,.322,st.y));
 c=texture2D(ceiling,co).rgb*1.38;
 #elif defined(RAM_PLUSH)
 float glow=pow(st.y,.54)*(.86+.22*cos(6.28*st.x));
 float ocl=smoothstep(.0,.15,min(st.x,1.-st.x))*.33+.67;
 #ifdef HEIM
 float pool=smoothstep(.085,.34,st.y)*(1.-smoothstep(.49,.72,st.y));
 vec3 velvet=mix(vec3(.102,.056,.037),vec3(.975,.498,.187),.69*pool+.2*glow);
 c=velvet*(.83+.43*texture2D(lime,st*2.).r)*ocl;
 #elif defined(PICOT)
 float shadowFalloff=1.-.48*exp(-abs(st.y-.065)*7.);
 float stripe=exp(-pow((1.-st.y)*4.,2.));
 vec3 satin=mix(vec3(.24,.189,.131),vec3(.96,.663,.294),.31*glow+.51*stripe);
 c=satin*(.78+.33*texture2D(lime,st).r)*ocl*shadowFalloff;
 #else
 c=vec3(.99,.322,.075)*(.39+.72*glow+.24*texture2D(lime,st).r)*ocl;
 #endif
 c*=.63+.37*smoothstep(0.,.093,min(st.y,1.-st.y));
 #elif defined(RAM_DARK)
 c=vec3(.089,.031,.014)*(.66+.78*texture2D(oak,pos).r)*(.57+max(N.y,0.)+.33*day);
 c+=vec3(.102,.079,.056)*pow(1.-abs(dot(V,N)),5.);
 #else
 c=vec3(.769,.664,.552)*(.757+.411*texture2D(lime,pos*.39).r)*amb;
 c*=1.-.183*exp(-abs(p.y-5.18)*7.);
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
