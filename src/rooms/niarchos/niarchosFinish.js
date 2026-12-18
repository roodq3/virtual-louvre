import * as T from 'three'
import { niarchosOrigin, floor605 } from './niarchos.js'
// Keep light and wood grain continuous across the separate bays.
// The three reflections on the floor are projected from the north wall.
export function finish(texture, name) {
  const names = [
    'stone',
    'navy',
    'gilt',
    'oak',
    'cove',
    'slate',
    'silk',
    'red',
    'day',
    'black',
    'ceramic',
    'lamp',
    'shade',
    'glass',
  ]
  const kind = names.indexOf(name)
  if (kind < 0) throw Error(name)
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: name === 'glass',
    depthWrite: name !== 'glass',
    uniforms: {
      start: { value: new T.Vector3(niarchosOrigin[0], floor605, niarchosOrigin[1]) },
      kind: { value: kind },
      oak: { value: texture('/textures/oak.jpg') },
      grain: { value: texture('/textures/plaster.jpg') },
      leaf: { value: texture('/textures/gold.jpg') },
    },
    vertexShader: `uniform vec3 start;varying vec3 P,N,V;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 P=p.xyz-start;V=cameraPosition-p.xyz;N=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform int kind; uniform sampler2D oak,grain,leaf;
 varying vec3 P,N,V;
 float sq(float v){return v*v;}
 float gauss(float v,float s){return exp(-sq(v/s));}
 float shadow(vec2 p,vec2 dims,float spread){
 vec2 q=max(abs(p)-dims,vec2(0.))/spread;return exp(-dot(q,q));}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float bay(float x){return mod(x-7.67+2.55,5.10)-2.55;}
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float x=P.x,y=P.y,z=P.z;
 vec2 st=abs(n.y)>.65?P.xz:vec2(abs(n.z)>abs(n.x)?x:z,y);
 float f=texture2D(grain,st*.53).r, g=texture2D(grain,st*2.2+.08*f).g;
 float u=x-7.67,b=z-6.955;
 float edge=min(7.67-abs(u),6.955-abs(b));
 float light=gauss(bay(x),1.72)*gauss(z,6.);
 float room=.56+.24*n.y-.115*n.z+.13*n.x+.38*light;
 float groove=gauss(y-.23,.044)+gauss(y-3.37,.081)+gauss(y-3.46,.013);
 float a=abs(b)-2.435;
 float lamps=gauss(mod(st.x-.36,1.65)-.825,.29+.24*abs(5.76-y))*gauss(5.42-y,1.78);
 float spot=gauss(a,.53)*gauss(y-1.86,1.6)*gauss(abs(u)-2.72,.62);
 float highlight=gauss(abs(r.x)-.675,.19)+gauss(r.y-.47,.075)+gauss(abs(r.z)-.91,.056);
 float ao=1.-.41*gauss(y,.26)-.145*groove;
 vec3 warm=vec3(1.,.862,.715),cool=vec3(.82,.92,1.);
 vec3 c=vec3(.876,.737,.589)*(.85+.32*f+.09*g)*ao*(room*warm+.27*spot+.115*lamps+cool*light*.15);
 float alpha=1.;
 if(kind==1){
 float peak=.48+.65*lamps+1.55*gauss(y-5.89,.075)*gauss(mod(st.x-.36,1.65)-.825,.12);
 c=vec3(.028,.054,.084)*(.74+.58*f+.22*g)*peak*(1.-.39*gauss(y,.61));
 c+=vec3(.04,.045,.043)*gauss(y-3.,2.)*lamps;
 }else if(kind==2){
 float flake=texture2D(leaf,st*vec2(1.3,3.5)).r;
 c=vec3(.88,.495,.138)*(.43+flake)*(.52+.19*n.y+.34*f)+vec3(.86,.57,.25)*(.33*highlight+.31*pow(1.-min(1.,abs(dot(n,v))),3.));
 }else if(kind==3){
 vec2 q=vec2(b,u)/1.09;
 float column=floor(q.x);
 float side=mod(column,2.)*2.-1.;
 vec2 boards=vec2(q.x,q.y+side*abs(fract(q.x)-.5));
 boards.y=(q.y+side*(fract(q.x)-.5))*6.7;
 float seed=hash(floor(boards));
 vec2 seam=.5-abs(fract(boards)-.5);
 vec2 aa=clamp(fwidth(boards),.001,.39);
 vec2 gap=1.-smoothstep(vec2(.0),aa+vec2(.002,.019),seam);
 float grainValue=texture2D(oak,vec2(boards.x*.76,boards.y*.15)+seed).r;
 c=mix(vec3(.118,.045,.019),vec3(.565,.289,.119),.153+.445*grainValue+.29*seed+.169*f);
 c*=.9-.32*max(gap.x,gap.y)+.25*light+.15*gauss(u,4.);
 float d=shadow(vec2(abs(u)-2.41,a),vec2(.61,1.23),.24)+shadow(vec2(u,a),vec2(1.8,.49),.23)+shadow(vec2(u+.53,b),vec2(.41,.94),.21);
 float reflected=0.;
 if(r.z<-.01){
 vec2 h=P.xy-r.xy*z/r.z;
 reflected=gauss(bay(h.x),1.08)*gauss(h.y-2.7,2.33);
 }
 float sheen=.021+.38*pow(1.-v.y,4.);
 c+=cool*sheen*(.15+reflected*.97)*(.63+grainValue)*(.82+.13*g);
 c*=max(.23,1.-.49*d-.28*gauss(edge,.215));
 }else if(kind==4){
 float row=floor(y*3.2);
 vec2 s=fract(vec2(st.x*2.02+.5*row,y*3.2))-.5;
 float petal=gauss(length(s*vec2(1.3,.9))-.182-.064*cos(5.*atan(s.y,s.x)),.054);
 c=vec3(.249,.137,.09)*(.765+f*.54-.217*petal)*(.53+.33*gauss(y-6.12,.34));
 }else if(kind==5){
 c=vec3(.227,.185,.157)*(.254+f*.4+g*.38+.227*sin(st.x*11.+f*11.+st.y*28.))*ao;
 }else if(kind==6||kind==7){
 float pool=gauss(y-2.6,1.84)*(.24+.96*gauss(abs(b)-.52,.235)+.21*gauss(b,.38));
 if(kind==7)c=vec3(.47,.032,.036)*(.198+.69*pool+.1*n.y)*(.84+.39*f);
 else c=vec3(.74,.56,.39)*(.325+.7*lamps+.09*g+.29*gauss(y-2.51,.48));
 }else if(kind==8)c=cool*(1.04+1.1*gauss(y-3.63,2.)+.37*gauss(bay(x),.59));
 else if(kind==9)c=vec3(.017,.018,.024);
 else if(kind==10)c=vec3(.91,.88,.784)*(.57+room*.46)+vec3(.25*highlight);
 else if(kind==11)c=vec3(2.,1.44,1.14);
 else if(kind==12)c*=.52+.36*gauss(a,.59)*gauss(y-2.13,1.56);
 else if(kind==13){
 float plane=gauss(abs(r.z)-.73,.119)+gauss(r.x-.843,.076);
 alpha=.024+.069*plane+.12*pow(1.-min(1.,abs(dot(v,n))),3.);
 c=mix(vec3(.163,.1,.075),cool,.58*plane);
 }
 gl_FragColor=vec4(max(c,vec3(.001)),alpha);
 #include <colorspace_fragment>
 }`,
  })
}
