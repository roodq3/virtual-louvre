import * as T from 'three'
import { camondoOrigin } from './camondo.js'

// A continuous lighting field across the furniture, the plaster and the
// inlaid floor. Coordinates relative to the axis through the chandelier.
const kinds = [
  'ivory',
  'moulding',
  'paving',
  'velvet',
  'gilt',
  'wood',
  'marble',
  'iron',
  'damask',
  'porcelain',
  'glass',
  'crystal',
  'ceiling',
  'patina',
]
export function camondoFinish(texture, kind) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      origin: { value: new T.Vector3(camondoOrigin[0], 0, camondoOrigin[1] + 7.6) },
      finish: { value: kinds.indexOf(kind) },
      grain: { value: texture('/textures/plaster.jpg') },
      oak: { value: texture('/textures/oak.jpg') },
      detail: {
        value:
          kind === 'glass'
            ? texture('/art/2062.jpg', 1152)
            : kind === 'damask'
              ? texture('/art/2076.jpg', 850)
              : texture('/textures/gold.jpg'),
      },
    },
    vertexShader: `varying vec3 P,N,V;varying vec2 U;
 uniform vec3 origin;
 void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 P=wp.xyz-origin;N=mat3(modelMatrix)*normal;V=cameraPosition-wp.xyz;U=uv;
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
    fragmentShader: `varying vec3 P,N,V;varying vec2 U;
 uniform sampler2D grain,oak,detail;
 uniform int finish;
 float sq(float a){return a*a;}
 float fall(float x,float s){return exp(-sq(x/s));}
 float boxLight(vec2 p,vec2 extent,float pen){
 vec2 u=max(abs(p)-extent,0.)/pen;
 return exp(-dot(u,u));}
 float line(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
 float hash(vec2 d){return fract(sin(dot(d,vec2(73.042,128.178)))*13467.9);}
 float arch(vec2 p,float s){return boxLight(p-vec2(0.,1.52),vec2(1.3,1.5),s);}
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float x=P.x,y=P.y,z=P.z;
 vec2 st=abs(n.y)>.75?P.xz:vec2(abs(n.x)>.72?z:x,y);
 float f=texture2D(grain,.68*st).r;
 float l=texture2D(grain,st*.21+.083*f).g;
 float rim=pow(1.-abs(clamp(dot(n,v),-1.,1.)),3.);
 vec3 lamp=vec3(2.54,3.7,0.)-P;
 float dl=length(lamp);
 float sconces=exp(-3.6*sq(abs(z)-1.01)-2.4*sq(y-2.53)-sq(x-5.1));
 float warm=exp(-dl*dl*.226);
 float day=fall(z-4.68,2.4)*fall(5.8-x,4.3)+.72*fall(z+5.9,2.4)*fall(6.-x,4.1);
 float lit=clamp(.742+.218*n.y-.122*n.z+.13*n.x+.149*dot(n,normalize(lamp)),.23,1.19);
 float edge=min(min(x,5.22-x),min(6.281-z,z+7.6));
 float shadow=1.-.36*fall(y,.261)-.23*fall(y-4.86,.134)-.166*fall(y-.884,.073);
 vec3 key=vec3(1.,.875,.672)*(.95+.35*warm)+day*vec3(.34,.35,.39)+sconces*vec3(.97,.639,.245);
 float hot=pow(max(0.,dot(normalize(lamp),r)),32.);
 float flash=fall(abs(r.z)-.684,.098)+.864*fall(r.x-.48,.181);
 vec3 c=vec3(.55);
 if(finish<=1){
 c=(finish==1?vec3(.98,.927,.806):vec3(.829,.789,.683))*(.8+.19*f+.143*l)*lit*shadow*key;
 c*=1.-.123*fall(abs(z)-2.36,.59)*fall(y-.66,.45)*fall(x-5.1,.3);
 c+=.074*rim+.023*flash;
 }else if(finish==2){
 // Diagonal joints around square slabs with the corners cut for cabochons.
 vec2 tile=(P.xz-vec2(2.54,0.))/.332;
 vec2 d=abs(fract(tile+.5)-.5);
 float edgeD=d.x+d.y-.212;
 float aa=clamp(fwidth(edgeD),.001,.34);
 float black=1.-smoothstep(-aa,aa,edgeD);
 float joint=max(line(.5-max(d.x,d.y),.003,aa*.41),line(edgeD,.005,aa*.44));
 float slab=hash(floor(tile));
 vec2 veins=st*vec2(.57,.88)+slab;
 float stone=texture2D(grain,veins).r;
 float vein=fall(sin(9.*veins.x+6.*veins.y+7.*stone+2.*l),.15);
 c=mix(vec3(.765,.687,.585)*(.765+.136*slab+.264*stone+.122*l-.053*vein),
 vec3(.042,.031,.026)*(.65+.503*slab+.17*f),black);
 c*=.936+.39*day+.16*warm-.204*joint;
 vec2 mirror=vec2(x,z)+r.xz*1.68/max(.01,r.y);
 float spill=boxLight(mirror-vec2(6.15,4.74),vec2(1.38,1.23),1.37);
 float curtain=boxLight(mirror-vec2(5.,6.15),vec2(.98,.24),1.1);
 c+=vec3(.385,.369,.36)*spill+curtain*vec3(.185,-.052,-.054);
 c+=vec3(.145,.125,.10)*rim*(.51+.32*sin(3.2*mirror.x)+.18*f)+hot*.12;
 float barrier=min(min(x,abs(5.2-x)+max(0.,abs(z)-3.75)),min(6.281-z,7.6+z));
 c*=1.-.418*fall(barrier,.292);
 vec2 u=abs(vec2(x-2.54,z));
 float shade=.41*boxLight(u,vec2(.402,.887),.39)+.495*boxLight(u-vec2(.413,.947),vec2(.063),.087);
 shade+=.28*boxLight(u,vec2(.057,.646),.13);
 shade+=.67*boxLight(vec2(x-5.1,z),vec2(.31,.81),.126);
 vec2 seats=abs(vec2(x-4.665,abs(abs(z)-2.35)-.45));
 shade+=.414*boxLight(seats,vec2(.28),.187)+.427*boxLight(seats-vec2(.274,.266),vec2(.035),.058);
 shade+=.451*boxLight(vec2(x-2.15,z-5.666),vec2(1.44,.268),.206);
 shade+=.32*fall(5.957-z,.23)*fall(5.-x,1.33);
 c*=max(.11,1.-shade);
 }else if(finish==3){
 float thread=sin(1280.*st.y)*sin(990.*st.x);
 c=vec3(.819,.007,.018)*lit*(.79+.29*f+.035*thread)*(.52+.59*n.z*n.z+.33*rim);
 c*=1.-.51*fall(y,.34)-.34*fall(y-4.68,.214);
 c+=vec3(.278,.021,.017)*flash*.264;
 }else if(finish==4||finish==11||finish==13){
 float sparkle=flash*.48+1.13*hot+.57*rim+.62*fall(r.y-.24,.088)+.59*fall(abs(r.z)-.87,.043);
 float patina=texture2D(detail,st*vec2(2.3,1.35)).r;
 c=vec3(.596,.287,.065)*(.48+.95*patina)*lit*key+vec3(.79,.471,.164)*sparkle;
 c*=.72+.24*sin(7.*r.y)+.11*f;
 if(finish==11)c=vec3(.52,.54,.525)*lit+.65*sparkle+.18*warm;
 if(finish==13)c=vec3(.088,.039,.013)*lit+vec3(.125,.081,.045)*sparkle;
 }else if(finish==5){
 float fib=texture2D(oak,st*vec2(2.4,.537)).r;
 c=vec3(.311,.142,.064)*(.624+1.079*fib)*lit*key;
 c+=vec3(.141,.074,.036)*(.81*hot+.33*rim+.22*flash);
 c*=.7+.3*smoothstep(.04,.42,y);
 }else if(finish==6){
 float a=texture2D(grain,st*3.16+.16*l).g;
 float fleck=texture2D(grain,st*7.4+.23*a).g;float veins=fall(sin(st.x*8.+st.y*13.+a*12.+f*11.+fleck*18.),.22);
 c=mix(vec3(.156,.053,.034),vec3(.677,.412,.226),smoothstep(.24,.76,a));
 c=mix(c,vec3(.907,.806,.692),.44*veins+.36*smoothstep(.6,.94,l));
 c*=lit*key*(.47+.57*f+.36*fleck);c+=.079*flash+.096*hot;
 }else if(finish==7)c=vec3(.037,.019,.013)*lit*(.55+f)+.012*flash;
 else if(finish==8){
 vec2 q=vec2(.318,.664)+vec2(.121,.104)*sin((st+vec2(.12,.14))*10.);
 c=texture2D(detail,q).rgb*vec3(1.61,.59,.531)*lit;
 c+=vec3(.111,.018,.014)*rim;
 }else if(finish==9)c=vec3(.906,.88,.833)*lit+.17*flash;
 else if(finish==10){
 // Use the carved surround from the accession plate. Trace the glass
 // to the facing panelling, neighbouring openings and suspended lights.
 vec2 u=U;
 c=texture2D(detail,vec2(.302+.396*u.x,.283+.597*u.y)).rgb*1.161;
 float dx=abs(u.x-.5);
 float crown=.752+.12*sqrt(max(0.,1.-sq(dx/.352)))-.023*fall(dx,.079);
 if(dx<.416&&u.y>.031&&u.y<crown){
 vec2 h=P.zy+r.zy*(x-.11)/max(.001,-r.x);
 vec2 fixture=P.zy+r.zy*(x-2.54)/max(.001,-r.x);
 vec2 az=abs(fract(h/vec2(1.14,3.68)+vec2(.5,-.26))-.5);
 float bead=line(max(az.x,az.y)-.443,.012,.009);
 c=vec3(.648,.591,.483)*(.93+.21*bead+.13*f);
 c*=1.-.32*fall(h.y-4.86,.153)-.25*fall(h.y-.87,.04);
 c=mix(c,vec3(.81,.835,.79),smoothstep(5.07,5.19,h.y));
 float port=arch(h-vec2(1.29,0.),.12)+arch(h+vec2(3.91,0.),.12);
 c=mix(c,vec3(.359,.303,.218),port);
 c=mix(c,vec3(.311,.024,.01),line(fixture.x,.018,.012)*smoothstep(3.9,4.,fixture.y));
 float aura=fall(fixture.x,.436)*fall(fixture.y-3.56,.378);
 c+=vec3(1.,.844,.559)*aura*(.237+pow(abs(sin(33.*fixture.x)*cos(47.*fixture.y)),3.));
 c=mix(c,vec3(.13,.092,.071),.9*line(u.y-.592,.0016,.001));
 c=.88*c+.073+.027*rim;
 }
 }else{
 c=vec3(.886,.841,.759)*(.81+.128*f+.29*warm+.118*day-.231*fall(edge,.475));
 }
 gl_FragColor=vec4(max(c,vec3(.002)),1.);
 #include <colorspace_fragment>
 }`,
  })
}
