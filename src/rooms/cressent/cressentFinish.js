import * as T from 'three'
import { cressentOrigin, floor604 } from './cressent.js'
// The lights are tied to the same local wall coordinates as the track heads.
// The specular term follows the visitor. Small shadow planes are local to the
// foot or piece of furniture, so they can also fall on the historic carpet.
export function finish(texture, name, study, royal = false) {
  const names = [
    'cloth',
    'paint',
    'gilt',
    'oak',
    'cove',
    'slate',
    'bronze',
    'silk',
    'silver',
    'black',
    'book',
    'lamp',
    'hide',
    'shadow',
    'deck',
    'cord',
    'fabric',
  ]
  const kind = names.indexOf(name)
  if (kind < 0) throw Error(name)
  const shadow = name === 'shadow'
  return new T.ShaderMaterial({
    defines:
      royal === 'histoire'
        ? { STUDY: 1, HISTOIRE: 1 }
        : royal
          ? { STUDY: 1, ROYAL: 1 }
          : study
            ? { STUDY: 1 }
            : {},
    side: T.DoubleSide,
    transparent: shadow,
    depthWrite: !shadow,
    uniforms: {
      start: { value: study || new T.Vector3(cressentOrigin[0], floor604, cressentOrigin[1]) },
      kind: { value: kind },
      oak: { value: texture('/textures/oak.jpg') },
      grain: { value: texture('/textures/plaster.jpg') },
      leaf: { value: texture('/textures/gold.jpg') },
      brocade: {
        value:
          name === 'fabric' ? texture(study ? '/rooms/bavaria603.jpg' : '/rooms/red604.jpg', 1280) : null,
      },
    },
    vertexShader: `uniform vec3 start;varying vec3 P,N,V; varying vec2 U;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 P=p.xyz-start;V=cameraPosition-p.xyz;N=mat3(modelMatrix)*normal; U=uv;
 gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform int kind;uniform sampler2D oak,grain,leaf,brocade;
 varying vec3 P,N,V; varying vec2 U;
 float sq(float v){return v*v;}
 float glow(float v,float s){return exp(-sq(v/s));}
 float shadow(vec2 p,vec2 dims,float spread){
 vec2 q=max(abs(p)-dims,vec2(0.))/spread;return exp(-dot(q,q));}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float x=P.x,y=P.y,z=P.z;
 #ifdef HISTOIRE
 float u=x-7.54,b=z-3.945;
 float edge=min(7.495-abs(u),3.34-abs(b));
 #elif defined(ROYAL)
 float u=x-7.54,b=z-7.235;
 float edge=min(7.495-abs(u),6.545-abs(b));
 #elif defined(STUDY)
 float u=x-7.54,b=z-4.94;
 float edge=min(7.52-abs(u),4.23-abs(b));
 #else
 float u=x-9.72,b=z-3.25;
 float edge=min(8.645-abs(x-8.645),3.25-abs(b));
 
 #endif
 vec2 st=abs(n.y)>.65?P.xz:vec2(abs(n.z)>abs(n.x)?x:z,y);
 float f=texture2D(grain,st*.64).r, g=texture2D(grain,st*2.22+.08*f).g;
 #ifdef HISTOIRE
 float a=abs(n.z)>.65?mod(x-1.365+1.57,3.14)-1.57:mod(z-1.69+1.13,2.26)-1.13;
 float spots=glow(a,.215+.32*abs(5.46-y))*glow(y-4.32,2.22);
 float day=glow(x,5.6)*glow(z-3.756,2.62)+.31*glow(abs(u)-6.2,1.3)*glow(abs(b)-3.35,1.26);
 #elif defined(ROYAL)
 float a=abs(n.z)>.65?mod(x-1.365+1.57,3.14)-1.57:mod(z-1.35+1.91,3.82)-1.91;
 float spots=glow(a,.212+.312*abs(5.46-y))*glow(y-4.13,2.05);
 float day=glow(7.5-abs(u),4.26)*(glow(z-2.81,2.1)+glow(z-(x<7.54?9.539:11.4),2.3));
 #elif defined(STUDY)
 float a=abs(n.z)>.65 ? mod(x-1.365+1.57,3.14)-1.57 : mod(z-1.81+1.57,3.14)-1.57;
 float spots=glow(a,.25+.365*abs(5.46-y))*glow(y-4.06,2.21);
 float day=glow(x,4.75)*glow(b,3.46)+.34*glow(abs(u)-6.21,1.46)*glow(abs(b)-4.21,1.56);
 #else
 float a=abs(n.z)>.65?mod(x-.64+1.09,2.18)-1.09:mod(z-1.03+1.09,2.18)-1.09;
 float spots=glow(a,.23+.29*abs(5.46-y))*glow(y-4.34,1.98);
 float day=glow(x-16.78,3.14)*glow(b,3.83)+.54*glow(abs(x-8.98)-3.51,1.6)*glow(z,2.3);
 
 #endif
 float room=.64+.22*n.y-.092*n.z+.146*n.x+.42*day;
 float metal=.21*glow(abs(r.x)-.675,.18)+.62*glow(r.y-.47,.071)+.46*glow(abs(r.z)-.91,.076)+.26*pow(1.-min(1.,abs(dot(n,v))),3.);
 float ao=1.-.47*glow(y,.26)-.18*glow(y-5.79,.19);
 vec3 cool=vec3(.86,.924,1.),warm=vec3(1.,.857,.699);
 vec3 c=vec3(.79,.729,.614)*(.79+.32*f+.09*g)*ao*(room*warm+.21*spots+cool*day*.15);
 float alpha=1.;
 if(kind==0){
 float seam=glow(mod(st.x,.97)-.485,.004);
 float light=(.39+.32*day+.45*spots+.35*glow(y-2.06,1.92)+.49*glow(a,.164)*glow(y-5.42,.16))*ao;
 #ifdef HISTOIRE
 float textile=0.;
 if(z<.855)textile=shadow(vec2(x-7.666,y-2.903),vec2(3.58,2.622),.06);
 if(z>7.094)textile=shadow(vec2(x-7.26,y-2.966),vec2(2.2,1.805),.057)
  +shadow(vec2(x-10.627,y-2.99),vec2(.775,1.935),.052)
  +shadow(vec2(x-3.895,y-2.954),vec2(.765,1.86),.052);
 light*=1.-.62*textile-.21*glow(y,.79)*glow(u,5.1);
 light*=1.-.28*glow(7.49-abs(u),.61)-.22*glow(3.34-abs(b),.46);
 float fibre=sin(393.*st.x)*sin(245.*y)*(1.-smoothstep(.002,.008,fwidth(y)));
 c=vec3(.382,.044,.065)*(.746+.32*f+.19*g-.091*seam+.051*fibre)*light;
 #elif defined(ROYAL)
 float textile=0.;
 if(z<.88){
  textile=shadow(vec2(x-4.44,y-3.),vec2(1.34,1.737),.052)+shadow(vec2(x-10.76,y-3.),vec2(1.371,1.758),.052)+shadow(vec2(u,y-3.02),vec2(1.232,1.71),.098);
 }else if(z>13.61)textile=shadow(vec2(u,y-2.68),vec2(3.89,2.428),.065);
 light*=1.-.57*textile-.29*glow(y,.89)*glow(u,5.5);
 light*=1.-.37*glow(7.5-abs(u),.6)-.21*glow(6.54-abs(b),.65);
 float fibre=sin(377.*st.x)*sin(285.*y)*(1.-smoothstep(.002,.006,fwidth(y)));
 c=vec3(.332,.029,.045)*(.693+.35*f+.179*g-.072*seam+.054*fibre)*light;
 #elif defined(STUDY)
 if(z<.88){
  float textile=shadow(vec2(x-4.509,y-2.858),vec2(1.343,1.64),.064)+shadow(vec2(x-7.74,y-2.833),vec2(1.675,1.61),.066)+shadow(vec2(x-10.85,y-2.842),vec2(1.235,1.685),.067);
  light*=1.-.56*textile-.42*glow(y,.96)*glow(u,4.98);
 }
 light*=1.-.34*glow(7.54-abs(u),.42);
 c=vec3(.353,.049,.065)*(.71+.36*f+.146*g-.07*seam)*light;
 #else
 if(z>6.2)light*=1.-.52*shadow(vec2(u,y-3.16),vec2(3.562,2.16),.118)-.33*glow(y,.94);
 light*=1.-.38*glow(min(min(abs(x-2.065),17.29-x),x),.39);
 c=(x>2.065?vec3(.409,.034,.047):vec3(.029,.063,.111))*(.735+.39*f+.13*g-.092*seam)*light;
 
 #endif
 c+=cool*.036*spots*glow(y-5.43,.41);
 }else if(kind==2||kind==6||kind==8){
 float patina=texture2D(leaf,st*vec2(1.71,3.35)).r;
 c=vec3(.855,.528,.183)*(.39+patina)*(.16+.308*n.y+.62*f+.19*n.z)+vec3(.89,.636,.252)*metal;
 if(kind==6)c=vec3(.066,.062,.049)*(.38+patina+.61*n.y+.23*n.x)+.223*metal*cool;
 if(kind==8)c=vec3(.229,.235,.23)*room+metal*cool;
 }else if(kind==3||kind==14){
 vec2 q=vec2(b,u)/.84;
 float side=mod(floor(q.x),2.)*2.-1.;
 vec2 boards=vec2(q.x,(q.y+side*(fract(q.x)-.5))*6.);
 if(kind==14)boards=st*vec2(.53,9.);
 float seed=hash(floor(boards));
 vec2 seam=.5-abs(fract(boards)-.5);
 vec2 aa=clamp(fwidth(boards),.001,.42);
 vec2 gap=1.-smoothstep(vec2(.0),aa+vec2(.002,.019),seam);
 float grainValue=texture2D(oak,vec2(boards.x*.63,boards.y*.24)+seed).r;
 c=mix(vec3(.117,.042,.021),vec3(.596,.319,.164),.115+.553*grainValue+.293*seed+.18*f);
 c*=.82-.339*max(gap.x,gap.y)+.43*day+.19*glow(b,2.45);
 #ifdef HISTOIRE
 float d=.71*shadow(vec2(x-7.055,z-4.48),vec2(.36,.297),.16)
  +.54*shadow(vec2(u,z-6.73),vec2(4.66,.39),.27)
  +.36*shadow(vec2(u,z-1.38),vec2(4.65,.59),.29)
  +.41*shadow(vec2(x-7.38,z-1.695),vec2(.47,.5),.23);
 float reflected=0.;
 if(r.x<-.01){
   vec2 h=P.zy-r.zy*x/r.x;
   reflected=glow(h.x-3.756,1.36)*glow(h.y-1.69,1.89);
   reflected*=.84-.22*glow(h.x-3.756,.076)-.15*glow(mod(h.y,.772),.047);
 }
 c+=cool*(.055*day+.092*reflected);
 #elif defined(ROYAL)
 float d=shadow(vec2(u,z-8.215),vec2(2.434,3.142),.142)
   +.66*shadow(vec2(u,z-2.06),vec2(4.58,1.34),.091)
   +.43*shadow(vec2(u,z-13.345),vec2(4.142,.43),.115)
   +.32*shadow(vec2(x-.686,z-6.24),vec2(.367,.66),.162);
 float reflected=0.;
 if(abs(r.x)>.01){
  vec2 h=P.zy+r.zy*((r.x<0.?0.:15.08)-x)/r.x;
  reflected=(glow(h.x-2.81,1.51)+glow(h.x-(r.x<0.?9.539:11.4),1.63))*glow(h.y-2.,2.17);
 }
 c+=day*cool*.033+reflected*cool*(.079+.049*g);
 #elif defined(STUDY)
 float d=shadow(vec2(x-7.56,z-5.61),vec2(4.58,2.58),.142);
 if(z<2.1)d+=.67*shadow(vec2(u,z-1.14),vec2(3.95,.18),.39);
 float reflected=0.;
 if(r.x<-.01){
  vec2 h=P.zy-r.zy*x/r.x;
  reflected=glow(h.x-4.93,1.56)*glow(h.y-2.59,2.65);
 }
 #else
 float d=shadow(vec2(x-9.822,z-4.172),vec2(4.83,2.122),.119);
 float reflected=0.;
 if(r.z<-.01){
 vec2 h=P.xy-r.xy*z/r.z;
 reflected=glow(abs(h.x-8.98)-3.51,1.41)*glow(h.y-2.7,2.33);
 }
 
 #endif
 c+=cool*(.028+.33*pow(1.-v.y,4.))*(.14+reflected+.36*day)*(.63+grainValue)*(.81+.16*g);
 c*=kind==14?.83+.43*n.y:max(.23,1.-.54*d-.44*glow(edge,.215));
 }else if(kind==4){
 vec2 grid=abs(fract(st*vec2(4.3,7.)+vec2(floor(st.y*7.)*.5,0.))-.5);
 float weave=glow(grid.x+grid.y-.5,.042)+glow(length(grid),.155);
 c=vec3(.183,.091,.049)*(.32+.52*g+.42*weave+.18*n.z);
 }else if(kind==5){
 #ifdef HISTOIRE
 vec2 p=st+.79*f+.32*g;
 float vein=glow(sin(13.1*p.x-21.6*p.y+12.*f),.135);
 c=vec3(.04,.035,.034)*(.5+.5*g+.27*f)+.19*metal*cool+vec3(.09)*vein;
 #elif defined(ROYAL)
 // Distinct veining of the white pier table, blue Turquin and red Campan.
 vec2 s=P.xz+.45*P.y;
 float m=texture2D(grain,s*2.18).r;
 float vein=glow(sin(15.*s.x-17.*s.y+12.*f+4.*m),.119);
 vec3 stone=y<.22?vec3(.043,.032,.027):z>12.?vec3(.12,.135,.166):x<2.?vec3(.73,.7,.667):vec3(.235,.049,.031);
 c=stone*(.48+.56*n.y+.34*m+.23*g)+vec3(.32,.28,.253)*vein*(.12+.71*m)+.103*metal*cool;
 #elif defined(STUDY)
 // Portoro has a dark ground and discontinuous, branching gold veins.
 // Use the room coordinates so the veins continue from top to edge.
 vec2 s=P.xz+P.y*vec2(.27,.58);
 float drift=texture2D(grain,s*.62).r;
 float chip=texture2D(grain,s*7.13).b;
 float stone=texture2D(grain,s*1.49+.42*drift).g;
 // Domain warp the veins at the scale of the slab. Their width must
 // decrease with distance, even when the pixel spans multiple veins.
 vec2 v0=s-vec2(7.74,1.33);
 vec2 bend=v0+.12*sin(v0.yx*vec2(9.,5.7))+.044*cos(17.*v0+5.*v0.yx);
 float path=5.62*bend.x+8.46*bend.y+.63*sin(14.5*bend.x)+3.6*drift+2.3*stone+.46*chip;
 float seam=abs(sin(path));
 float hair=abs(sin(path*.57+7.4*bend.x-3.4*bend.y+4.1*stone));
 float aa=max(.026,fwidth(seam));
 float vein=(1.-smoothstep(.0,.042+aa,seam))*(.047/(.047+aa));
 float mask=.5+.5*sin(8.1*bend.x-9.2*bend.y+5.*stone);
 float fleck=vein*(.07+mask)*(.37+2.4*chip);
 fleck+=.12*(1.-smoothstep(.007,.062,hair))*mask;
 float consoleBand=1.-smoothstep(1.,1.28,abs(x-7.74));
 vec3 rock=mix(vec3(.075,.033,.024),vec3(.014,.012,.012),consoleBand);
 vec3 line=mix(vec3(.312,.265,.223),vec3(.513,.306,.108),consoleBand);
 c=rock*(.18+.55*n.y+.52*stone+1.1*drift)+line*fleck*(.42+.45*stone);
 c+=cool*(.046*metal+.116*pow(1.-min(1.,abs(dot(n,v))),3.)+.023*day);
 if(y<.99)c*=1.-.58*glow(length(P.xz-vec2(7.74,1.33)),.197);
 #else
 float vein=sin(22.*(st.x+st.y*.89)+8.*f+1.9*g);
 c=vec3(.183,.159,.137)*(.5+.37*vein+.55*g+.43*n.y)+.095*metal;
 #endif
 }else if(kind==7){
 #ifdef STUDY
 float wrinkle=texture2D(grain,st*11.).r;
 c=vec3(.099,.036,.022)*(.47+.48*n.y+.23*n.x+.663*wrinkle+.279*g)+.057*metal*warm;
 
 #else
 vec2 silk=sin(st*52.);
 float bud=sin((silk.y+cos(2.*silk.x))*3.);
 c=vec3(.356,.011,.026)*(.82+.24*n.y+.22*n.x+.16*bud+.27*f)+vec3(.078,.041,.047)*metal;
 
 #endif
 }else if(kind==9)c=vec3(.012,.012,.014);
 else if(kind==10){
 float grainValue=texture2D(oak,st*vec2(1.21,2.63)).r;
 #ifdef STUDY
 c=vec3(.039,.019,.011)*(.24+grainValue+.46*g+.32*n.y)+.071*metal*warm;
 
 #else
 c=vec3(.28,.076,.018)*(.26+grainValue+.34*g+.266*n.y)+.141*metal*warm;
 
 #endif
 }else if(kind==11)c=vec3(2.,1.77,1.47);
 else if(kind==12)c=vec3(.032,.03,.028)*(.526+f+.23*g)+.034*metal*cool;
 else if(kind==13){c=vec3(.011,.006,.003);
 vec2 d=2.*abs(U-.5);alpha=.55*pow(max(0.,1.-dot(d,d)),2.);
 }else if(kind==15)c=vec3(.167,.014,.025);
 else if(kind==16)c=texture2D(brocade,U).rgb*vec3(.78,.582,.552)*(.74+.32*n.y+.214*n.x)+vec3(.073,.028,.022)*metal;
 gl_FragColor=vec4(max(c,vec3(.001)),alpha);
 #include <colorspace_fragment>
 }`,
  })
}
