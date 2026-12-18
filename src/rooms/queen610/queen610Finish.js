import * as T from 'three'
import { queen610Origin, axis, rear, floor610 } from './queen610.js'

// One set of lights in cabinet coordinates, shared by the woven back,
// the pattern of the veneer and low-iron glass. Keep the reflected
// image at the wall intersection so it moves when the visitor moves.
export function finish610(texture, objects = false) {
  return cabinetFinish(texture, objects, [queen610Origin[0] + axis, floor610, queen610Origin[1] + rear])
}
export function cabinetFinish(texture, objects, origin, red = false) {
  const uniforms = {
    origin: {
      value: new T.Vector3(...origin),
    },
    grain: { value: texture('/textures/oak.jpg') },
    leaf: { value: texture('/textures/gold.jpg') },
    plaster: { value: texture('/textures/plaster.jpg') },
  }
  if (!objects) uniforms.room = { value: texture(red ? '/rooms/desk611.jpg' : '/rooms/291798.jpg', 960) }
  const cache = {}
  return new Proxy(cache, {
    get(target, key) {
      if (key in target) return target[key]
      const [pass, color] = {
        plum: [0, red ? 0x953c44 : 0x533f56],
        stand: [0, 0x473447],
        ceiling: [0, 0x473443],
        stone: [1, 0xe5dfd4],
        oak: [2, red ? 0xa3784f : 0x956344],
        gold: [3, 0xe9ab52],
        bronze: [3, 0x9e6742],
        steel: [3, 0x888680],
        black: [4, 0x2f1816],
        wood: [4, 0x945131],
        china: [5, 0xfff5e9],
        glass: [6, 0xffffff],
        ivory: [1, 0xede2d1],
      }[key]
      const glass = pass === 6
      return (target[key] = new T.ShaderMaterial({
        defines: { PASS: pass, OEBEN: red ? 1 : 0 },
        uniforms: { ...uniforms, tint: { value: new T.Color(color) } },
        transparent: glass,
        depthWrite: !glass,
        side: glass ? T.DoubleSide : T.FrontSide,
        vertexShader: `varying vec3 N,P; varying vec2 U;uniform vec3 origin;
 void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 P=(world.xyz-origin)*vec3(-1.,1.,-1.);
 N=normalize(mat3(modelMatrix)*normal)*vec3(-1.,1.,-1.);U=uv;
 gl_Position=projectionMatrix*viewMatrix*world;
 }`,
        fragmentShader: `varying vec3 N,P;varying vec2 U;
 uniform vec3 origin,tint;uniform sampler2D grain,leaf,plaster,room;
 float ramp(float x,float w){x/=w;return exp(-x*x);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float penumbra(vec2 p,vec2 w){p=p/w;return exp(-dot(p,p));}
 void main(){
 vec3 n=normalize(N),v=normalize((cameraPosition-origin)*vec3(-1.,1.,-1.)-P);
 vec3 r=reflect(-v,n);
 float f=1.-abs(dot(n,v));
 float x=abs(P.x),y=P.y,z=P.z;
 float key=smoothstep(.06,.85,dot(n,normalize(vec3(-P.x*.16,1.,.75))));
 float fleck=hash(floor(P.xy*1550.)+floor(P.z*770.))-.5;
 vec3 c=tint;float alpha=1.;
 #if PASS==0
  #if OEBEN==1
  float side=step(.94,abs(n.x));
  float u=mix(P.x,z-.85,side);
  float spill=.78*ramp(u,.61)+.9*ramp(abs(u)-1.32,.61);
  float spot=ramp(y-2.11,1.3)*spill;
  float weave=sin(2380.*y)*cos(1960.*(P.x+P.z));
  c*=.38+.68*spot+.16*key+.2*smoothstep(.14,.77,y);
  c+=vec3(.14,.075,.04)*spot*spot;
  float seam=side>.5?min(z,2.94-z):2.03-x;
  c*=.56+.44*smoothstep(0.,.23,seam);
  c*=.7+.3*smoothstep(.15,.54,y);
  c*=1.+.04*weave+.132*fleck+.23*(texture2D(plaster,fract(vec2(P.x+P.z,P.y)*.83)).g-.45);
  if(z<.065)c*=1.-.58*penumbra(vec2(x,y-.59),vec2(.85,.62))-.49*penumbra(vec2(x-1.69,y-.73),vec2(.49,.8));
  if(side>.5)c*=1.-.47*penumbra(vec2(z-.51,y-.70),vec2(.62,.71));
  #else
  float side=step(.93,abs(n.x))*step(2.35,x);
  float u=mix(P.x,z-2.275,side);
  float spill=.59*ramp(u,.75)+.68*ramp(abs(u)-mix(1.35,.63,side),.53);
  float spot=ramp(y-2.1,1.1)*spill;
  float weave=sin(2910.*P.y)*cos(2504.*(P.x+P.z));
  float down=smoothstep(.52,.97,-n.y);
  c*=.39+.24*smoothstep(.14,1.,y)+spot+.18*key;
  c*=.82+.18*smoothstep(0.,.39,min(y,3.14-y));
  c*=.76+.22*smoothstep(0.,.41,2.55-x)+.23*side;
  c*=1.+.052*weave+.20*fleck+.31*(texture2D(plaster,fract((P.xy+P.zy)*.85)).g-.5);
  c+=vec3(.105,.068,.026)*spot*spot;
  c*=1.-.37*down;
  if(z<.055)c*=1.-.49*penumbra(vec2(x,y-.60),vec2(.91,.54))-.4*penumbra(vec2(x-1.34,y-.72),vec2(.31,.54));
  if(side>.5)c*=1.-.54*penumbra(vec2(z-2.27,y-.60),vec2(.82,.62));
  #endif
 #elif PASS==1
  vec2 p=(P.xz+P.y*vec2(.1,1.))*1.67;
  vec2 t=fract(p);
  float seam=min(min(t.x,1.-t.x),min(t.y,1.-t.y));
  c*=.73+.32*key+.17*(texture2D(plaster,fract(p*.33)).g-.55)+.018*fleck;
  if(n.y>.95){
   c*=.88+.12*smoothstep(.0,.0036,seam);
   float dist=max(z-(OEBEN==1?2.077:1.48),0.);
   c*=.70+.28*smoothstep(0.,.33,min(dist,abs(1.58-x))+.31*step(3.22,z));
   c+=vec3(.18,.145,.105)*ramp(x,.9)*ramp(z-2.3,1.7);
   c+=vec3(.23,.19,.13)*ramp(r.y-.40,.18)*ramp(x-1.27,.16);
  }
 #elif PASS==2
  #if OEBEN==1
  // Alternate the direction of the oak grain at each parquet joint.
  vec2 q=vec2(P.x+P.z,P.z-P.x)*4.55;
  vec2 cell=floor(q);
  float course=mod(cell.x+cell.y,8.);
  vec2 p=course<4.?q:q.yx;
  vec2 band=vec2(floor((p.x+floor(p.y))/4.),floor(p.y));
  float rnd=hash(band);
  vec2 b=fract(vec2((p.x+floor(p.y))*.25,p.y));
  vec2 seams=min(b,1.-b);
  vec3 wood=texture2D(grain,fract(vec2(.12*p.x+rnd,.13*p.y+rnd))).rgb;
  c*=mix(vec3(.64),wood*2.2,.65)*(.76+.36*rnd);
  c*=.77+.23*smoothstep(0.,.011,min(seams.x*4.,seams.y));
  float a=penumbra(vec2(x,z-.33),vec2(.79,.58))+.88*penumbra(vec2(x-1.57,z-.4),vec2(.52,.59));
  a+=.74*penumbra(vec2(x-1.1,z-1.34),vec2(.53,.39))+.6*penumbra(vec2(x,z-1.5),vec2(.66,.29));
  c*=1.02-.74*min(1.,a);
  c+=vec3(.085,.054,.022)*ramp(r.y-.52,.18)*ramp(x-1.1,.72);
  #else
  vec2 q=vec2(P.x+P.z,P.z-P.x)*2.55;
  float joint=min(abs(fract(q.y)-.5),abs(fract(q.x/4.)-.5)*4.);
  float rnd=hash(floor(vec2(q.x/4.,q.y)+.5));
  vec3 tile=texture2D(grain,fract(vec2(q.x*.094+rnd,q.y*.081))).rgb;
  c=mix(c,c*tile*2.,.6)*(.94+.12*rnd);
  c*=.83+.17*smoothstep(0.,.009,joint);
  float a=penumbra(vec2(x,z-.39),vec2(.67,.42))+.8*penumbra(vec2(x-1.31,z-.32),vec2(.38,.42));
  a+=penumbra(vec2(x-2.21,z-2.32),vec2(.54,.71))+.77*penumbra(vec2(x-2.21,z-.61),vec2(.44,.47));
  c*=.9-.72*min(1.,a);
  c+=vec3(.124,.086,.045)*ramp(x-1.14,.63)*ramp(z-.89,1.3);
  #endif
 #elif PASS==3
  float t=texture2D(leaf,fract((P.xy+P.zy)*.93)).r;
  c*=.34+.4*t+.46*key+.46*abs(r.y)+1.68*ramp(r.y-.57,.136);
  c+=vec3(.93,.83,.54)*(ramp(r.y-.39,.047)+.38*ramp(r.y+.08,.06))+.082*pow(f,2.);
 #elif PASS==4
  vec2 uv=(P.xy+P.zy*vec2(.2,1.))*vec2(.31,2.37);
  c*=.58+texture2D(grain,fract(uv)).g+.4*key;
  c+=vec3(.13,.10,.09)*(.25*ramp(r.y-.4,.15)+pow(f,4.));
 #elif PASS==5
  c*=.42+.4*key+.12*abs(n.x)+.2*ramp(r.y-.75,.09);
 #elif PASS==6
  float t=clamp(-z/(r.z+.00001),0.,7.);
  vec3 hit=P+t*r;
  vec2 uv=vec2(.5+.126*hit.x,.17+.245*hit.y);
  vec3 image=texture2D(room,clamp(uv,.001,.999)).rgb;
  float lamp=ramp(r.y-.44,.048)*ramp(abs(r.x)-.39,.041);
  c=image*.84+vec3(.125,.132,.147)+.7*lamp;
  alpha=.044+.24*pow(f,1.48)+.25*lamp;
  #if OEBEN==1
   float sky=ramp(r.y+.083,.13)*ramp(r.x-.55,.23);
   c=mix(c,vec3(.75,.76,.87),.15+.45*sky);
   alpha=.033+.15*pow(f,1.7)+.24*lamp+.094*sky;
  #endif
 #endif
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
 }`,
      }))
    },
  })
}
