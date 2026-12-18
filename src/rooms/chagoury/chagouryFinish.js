import * as T from 'three'
import { chagouryOrigin } from './chagoury.js'
const palette = [
  'ivory',
  'gilt',
  'parquet',
  'damask',
  'ceiling',
  'marble',
  'ebony',
  'leather',
  'mirror',
  'bronze',
  'blue',
  'porcelain',
  'velvet',
  'brocade',
  'brass',
  'curtain',
  'griotte',
  'flame',
  'chintz',
  'day',
  'lapis',
  'patina',
  'finial',
]
// Two rays are evaluated in room coordinates. The floor only samples
// light from the southern opening. Glass also sees the opposite walls.
export function finish(texture, name) {
  const key = palette.indexOf(name)
  if (key < 0) throw Error(name)
  const sample = {
    patina: '/art/2115.jpg',
    finial: '/art/2125.jpg',
    brocade: '/art/2119.jpg',
    chintz: '/art/2122.jpg',
    mirror: '/rooms/chagoury606.jpg',
    damask: '/rooms/fire606.jpg',
  }
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      origin: { value: new T.Vector3(chagouryOrigin[0], 0.025, chagouryOrigin[1]) },
      kind: { value: key },
      grain: { value: texture('/textures/plaster.jpg') },
      wood: { value: texture('/textures/oak.jpg') },
      photo: { value: texture(sample[name] || '/textures/gold.jpg', 1500) },
    },
    vertexShader: `uniform vec3 origin;varying vec3 P,N,V;varying vec2 U;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.);P=p.xyz-origin;V=cameraPosition-p.xyz;
 N=mat3(modelMatrix)*normal;U=uv;
 gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform int kind;
 uniform sampler2D photo,wood,grain;
 varying vec3 P,N,V; varying vec2 U;
 float sq(float f){return f*f;}
 float glow(float x,float s){return exp(-sq(x/s));}
 float box(vec2 p,vec2 size,float pen){
 vec2 a=max(abs(p)-size,vec2(0.))/pen;return exp(-dot(a,a));}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float bar(float u,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(u));}
 float footprint(vec2 q,vec2 s){
 return .41*box(q,s,.238)+.47*box(abs(q)-s*.86,vec2(.046),.072);}
 vec3 reflected(vec3 r){
 vec3 farCorner=mix(vec3(2.76,0.,.09),vec3(10.89,5.2,9.68),step(vec3(0.),r));
 vec3 depth=(farCorner-P)/(r+vec3(.00003));
 float d=min(depth.x,min(depth.y,depth.z));
 vec3 h=P+r*d;
 float ax=d==depth.x?h.z:h.x;
 float u=abs(fract((ax-.084)*.574)-.5);
 vec3 c=mix(vec3(.025,.066,.102),vec3(.74,.54,.35),smoothstep(.446,.483,u)+glow(h.y-.91,.039));
 if(h.y<.9||h.y>4.74)c=vec3(.73,.615,.45)*(.69+.21*sin(h.y*48.));
 if(d==depth.z&&r.z>0.){
 float w=abs(mod(h.x-2.32,3.)-1.5);
 if(w<1.12)c=mix(vec3(1.38,1.62,1.89),vec3(.075,.297,.427),smoothstep(.48,.87,w))*(.84+.152*cos(h.x*59.)-.35*glow(w,.025));
 }
 if(d==depth.y)c=r.y<0.?vec3(.192,.077,.036):vec3(.72,.604,.487);
 // A softened sample from the room panorama provides the reflected
 // joinery around the highlight. The sightline changes with the visitor.
 vec2 env=vec2(.73,.61)+vec2(.215,.33)*clamp(vec2(r.x+r.z*.45,r.y)*1.3+(U-.5)*.56,-1.,1.);
 c=mix(texture2D(photo,env,1.15).rgb,c,.476);
 vec3 mid=vec3(6.67,3.12,3.06)-P;
 float k=dot(mid,r);
 vec3 o=k*r-mid;
 if(k>0.&&k<d){
 float radius=length(o.xz);
 c=mix(c,vec3(.028,.065,.16),glow(radius,.036)*smoothstep(.34,.46,o.y));
 c+=glow(radius,.325)*glow(o.y,.396)*(.44+1.85*pow(abs(sin(39.*o.x)*cos(46.*o.y)),5.))*vec3(1.,.76,.34);
 }
 return c*.71+.036;
 }
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float x=P.x,z=P.z,y=P.y;
 vec2 st=abs(n.y)>.68?P.xz:vec2(abs(n.x)>.745?z:x,y);
 float f=texture2D(grain,st*.694).r;
 float l=texture2D(grain,st*.28+.062*f).g;
 vec3 lamp=vec3(6.67,3.12,3.06)-P;
 float hot=pow(max(dot(normalize(lamp),r),0.),31.);
 float rim=pow(1.-min(1.,abs(dot(v,n))),3.);
 float flash=.55*glow(r.x+.829,.15)+glow(abs(r.z)-.704,.087)+.52*glow(r.y-.33,.11);
 float day=.35+.61*glow(z-7.9,4.3)+.26*glow(x+z*.37-6.12,2.);
 float bright=exp(-dot(lamp,lamp)*.135);
 float flame=glow(y-2.29,.62)*(glow(abs(x-6.825)-.71,.45)*glow(z-.48,.49)+glow(abs(z-2.31)-.74,.38)*glow(x-2.92,.53));
 float edge=min(min(x,13.65-x),min(z,9.75-z));
 if(z<4.5)edge=min(edge,4.1-abs(x-6.825));
 float direct=clamp(.752+.211*n.y+.116*n.z-.077*n.x+.115*dot(n,normalize(lamp)),.341,1.25);
 vec3 light=vec3(1.,.897,.768)*(.801+.397*bright)+vec3(.37,.425,.49)*day+flame*vec3(1.,.603,.219);
 vec3 lit=light*direct*(.815+.315*f+.083*l);
 float shade=1.-.39*glow(y,.254)-.188*glow(y-.98,.056)-.25*glow(y-4.81,.119);
 vec3 c=vec3(.783,.666,.509)*lit*shade;
 if(kind==1||kind==14){
 float speck=texture2D(photo,st*vec2(2.71,4.63)).r;
 c=vec3(.694,.395,.09)*lit*(.483+speck)+vec3(.93,.64,.241)*(.455*flash+1.18*hot+.72*rim);
 c*=.7+.28*sin(8.4*r.y)+.15*f;
 if(kind==14)c*=.508;
 }else if(kind==2){
 vec2 q=(P.xz-vec2(6.825,2.87))/.981;
 vec2 a=fract(q)-.5;
 float aa=min(.14,length(fwidth(q)));
 float outer=max(abs(a.x),abs(a.y));
 vec2 t=vec2(a.x+a.y,a.y-a.x)*4.;
 float corner=abs(fract(t.x)-.5);
 float off=abs(fract(t.y)-.5);
 bool swap=mod(floor(t.x)+floor(t.y),2.)>.5;
 vec2 b=swap?t.yx:t;
 float joint=bar(outer-.496,.004,aa)+bar(outer-.415,.003,aa);
 joint+=.49*bar(outer-.378,.003,aa);
 float seam=bar(max(corner,off)-.5,.017,aa*2.);
 if(outer>.416)b=abs(a.x)>abs(a.y)?a.xy*5.:a.yx*5.;
 else joint+=.84*seam;
 float seed=hash(floor(q)*23.+floor(b));
 float fibres=texture2D(wood,vec2(2.8*b.x,.24*b.y)+seed).r;
 c=mix(vec3(.069,.024,.009),vec3(.486,.203,.068),.147+.401*fibres+.389*seed+.099*l);
 c*=light*(.818-.243*joint+.113*f);
 vec2 spill=P.xy+r.xy*(9.74-z)/max(.001,r.z);
 float window=glow(mod(spill.x-2.32,3.)-1.5,.64)*glow(spill.y-2.2,2.);
 c+=vec3(.25,.24,.22)*window*(.61+fibres*.58)+rim*.071+hot*.132;
 float shadow=footprint(P.xz-vec2(6.664,3.395),vec2(.752,.51));
 shadow+=footprint(P.xz-vec2(6.83,2.48),vec2(.304,.254));
 shadow+=footprint(P.xz-vec2(8.93,3.572),vec2(.398,.265));
 shadow+=footprint(P.xz-vec2(10.41,2.21),vec2(.39,.788));
 shadow+=footprint(vec2(abs(x-6.825)-1.645,z-.436),vec2(.4,.241));
 shadow+=footprint(vec2(x-3.234,abs(z-2.33)-1.464),vec2(.287,.337));
 shadow+=.62*box(P.xz-vec2(3.12,2.31),vec2(.419,.85),.16)+.61*box(P.xz-vec2(10.101,.385),vec2(.36,.21),.12);
 shadow+=.65*box(P.xz-vec2(6.825,.54),vec2(.454,.316),.234)+.57*box(P.xz-vec2(3.54,2.31),vec2(.099,.427),.084);
 c*=max(.094,1.-.55*glow(edge,.29)-shadow);
 }else if(kind==3){
 vec2 a=2.*abs(fract(st*vec2(3.31,2.01))-.5);
 vec3 motif=texture2D(photo,vec2(.072,.843)+a*vec2(.156,.025)).rgb;
 c=(vec3(.009,.022,.039)+motif*.591)*lit*shade*(.94+.059*sin(st.x*580.))+.016*rim;
 }else if(kind==4)c=vec3(.834,.76,.603)*(.77+.48*bright+.123*day-.291*glow(edge,.45));
 else if(kind==5||kind==16){
 float vein=glow(sin(st.x*7.+st.y*13.+l*12.+f*4.),.108);
 c=vec3(.78,.619,.487)*lit*(.89+.31*l-.25*vein)+.084*flash;
 if(kind==16)c*=vec3(.285,.078,.092)+vein*.266;
 }else if(kind==6)c=vec3(.014,.009,.008)*lit+.037*flash+.107*hot;
 else if(kind==7)c=vec3(.225,.022,.012)*lit*(.63+f)+.036*flash;
 else if(kind==8)c=reflected(r)*(.91+.164*rim);
 else if(kind==9)c=vec3(.041,.022,.014)*lit+.048*flash+.23*hot+.116*rim;
 else if(kind==10)c=vec3(.013,.055,.086)*lit*shade;
 else if(kind==11)c=vec3(.91,.865,.709)*lit+.28*hot+.14*flash;
 else if(kind==12)c=vec3(.137,.013,.019)*lit+.042*rim;
 else if(kind==13||kind==18){
 vec2 a=abs(fract((st+vec2(.27,.44))*vec2(3.61,2.86))-.5)*2.;
 vec2 uv=kind==13?vec2(.288,.664)+a*vec2(.181,.159):vec2(.283,.599)+a*vec2(.154,.236);
 c=texture2D(photo,uv).rgb*lit+.023*rim;
 }else if(kind==15)c=vec3(.109,.286,.367)*lit*(1.+n.z*.48+.056*sin(x*420.))+.096*rim;
 else if(kind==17)c=vec3(1.66,1.37,.824);
 else if(kind==19)c=vec3(1.13,1.22,1.29)*(.927+.07*sin(x*81.)+.06*f);
 else if(kind==20)c=vec3(.016,.051,.164)*lit+.088*flash;
 else if(kind==21){
 vec3 t=texture2D(photo,U).rgb;
 float mask=smoothstep(.132,.317,min(t.r,t.g));
 c=mix(t*vec3(1.37,1.12,.89),vec3(.037,.018,.011),mask)*lit+.02*flash+.103*hot;
 }else if(kind==22){
 vec3 t=texture2D(photo,U).rgb;
 float mask=smoothstep(.665,.732,U.y)*(1.-smoothstep(.017,.09,t.r-t.b));
 c=mix(t,vec3(.38,.184,.034)*lit+.18*flash,mask);
 }
 gl_FragColor=vec4(max(c,vec3(.001)),1.);
 #include <colorspace_fragment>
 }`,
  })
}
