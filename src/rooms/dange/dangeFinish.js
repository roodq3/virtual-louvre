import * as T from 'three'
import { dangeOrigin } from './dange.js'

const materials = [
  'paint',
  'gilt',
  'parquet',
  'silk',
  'ceiling',
  'stone',
  'lacquer',
  'walnut',
  'glass',
  'crystal',
  'blue',
  'porcelain',
  'velvet',
  'fabric',
  'brass',
  'window',
  'silver',
  'panel',
  'amber',
]
// Coordinates in metres. The same lighting field runs over the room and
// the freestanding furniture. The mirror ray is clipped to the six planes
// of the room, with a separate intersection with the pendant.
export function dangeFinish(texture, name) {
  const key = materials.indexOf(name)
  if (key < 0) throw Error(name)
  const source = { silk: 2085, fabric: 2088, panel: 2084, glass: 2085 }
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      origin: { value: new T.Vector3(dangeOrigin[0], 0, dangeOrigin[1]) },
      kind: { value: key },
      wood: { value: texture('/textures/oak.jpg') },
      grain: { value: texture('/textures/plaster.jpg') },
      photo: {
        value: source[name]
          ? texture('/art/' + source[name] + '.jpg', name === 'fabric' ? 880 : 1500)
          : texture('/textures/gold.jpg'),
      },
    },
    vertexShader: `uniform vec3 origin;
 varying vec3 P,N,V; varying vec2 U;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 V=cameraPosition-p.xyz;P=p.xyz-origin;
 N=mat3(modelMatrix)*normal;U=uv;
 gl_Position=projectionMatrix*viewMatrix*p;
 }`,
    fragmentShader: `
 uniform int kind;
 uniform sampler2D photo,wood,grain;
 varying vec3 P,N,V; varying vec2 U;
 float sq(float f){return f*f;}
 float glow(float x,float s){return exp(-sq(x/s));}
 float box(vec2 p,vec2 size,float pen){
 vec2 a=max(abs(p)-size,vec2(0.))/pen;return exp(-dot(a,a));}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float bar(float u,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(u));}
 vec3 reflected(vec3 n,vec3 r){
 vec3 limit=mix(vec3(.18,.025,.15),vec3(4.54,5.035,5.56),step(vec3(0.),r));
 vec3 depth=(limit-P)/(r+vec3(.00003));
 float d=min(depth.x,min(depth.y,depth.z));
 vec3 h=P+r*d;
 float a=min(h.y,5.-h.y);
 float ax=(d==depth.x?h.z:h.x);
 vec2 u=vec2(ax,h.y);
 float rib=abs(fract(ax*.94+.01)-.5);
 vec3 c=vec3(.115,.298,.562)*(.57+.41*glow(h.y-2.7,1.6));
 c=mix(c,vec3(.927,.841,.607),smoothstep(.412,.485,rib)+.76*glow(h.y-.92,.046));
 c+=vec3(.73,.39,.08)*glow(rib-.401,.025);
 if(h.x<.19){
 float w=abs(abs(h.z-2.86)-1.23);
 c=mix(c,vec3(.398,.48,.513)*(.74+.072*cos(h.z*32.)),smoothstep(.44,.68,w));
 if(w<.59)c=vec3(1.23,1.39,1.57)*(.86+.085*sin(h.z*76.)-.26*glow(w,.026));
 }
 if(h.z>5.55)c=mix(c,vec3(.907,.835,.666),box(u-vec2(1.82,1.48),vec2(.58,1.50),.04));
 if(h.z<.18)c=mix(c,vec3(.502,.458,.366),box(u-vec2(1.82,1.48),vec2(.75,1.50),.04));
 if(d==depth.y)c=r.y<0.?vec3(.217,.106,.051):vec3(.83,.746,.626);
 else c*=.69+.28*smoothstep(.0,.56,a)-.2*glow(a-.31,.086);
 vec3 mid=vec3(2.34,3.12,2.86)-P;
 float k=dot(mid,r);
 vec3 o=k*r-mid;
 float radius=length(o.xz);
 if(k>0.&&k<d){
 c=mix(c,vec3(.057,.104,.21),glow(radius,.036)*smoothstep(.49,.53,o.y));
 c+=glow(radius,.32)*glow(o.y,.445)*(.434+1.3*pow(abs(sin(39.*o.x)*cos(46.*o.y)),5.))*vec3(1.,.88,.629);
 }
 return c;
 }
 void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float x=P.x,z=P.z,y=P.y;
 vec2 st=abs(n.y)>.68?P.xz:vec2(abs(n.x)>.745?z:x,y);
 float f=texture2D(grain,st*.694).r;
 float l=texture2D(grain,st*.28+.062*f).g;
 vec3 lamp=vec3(2.34,3.18,2.86)-P;
 float hot=pow(max(dot(normalize(lamp),r),.0),31.);
 float rim=pow(1.-min(1.,abs(dot(v,n))),3.);
 float flash=.55*glow(r.x+.829,.15)+glow(abs(r.z)-.704,.087)+.52*glow(r.y-.33,.11);
 float flank=abs(z-2.86);
 float day=glow(x-.19,3.98)*(.55+.45*glow(flank-1.28,.918));
 float bright=exp(-dot(lamp,lamp)*.226);
 vec2 dist=abs(vec2(x-3.92,flank-2.08))-vec2(.49);
 float candle=exp(-4.2*dot(dist,dist)-sq((y-2.56)/.616));
 float edge=min(min(x,4.68-x),2.86-flank);
 float direct=clamp(.778+.19*n.y-.186*n.x+.124*dot(n,normalize(lamp)),.334,1.23);
 vec3 light=vec3(1.,.926,.826)*(.798+.314*bright)+vec3(.372,.431,.522)*day+candle*vec3(.97,.597,.217);
 vec3 lit=light*direct*(.8+.321*f+.075*l);
 float shade=1.-.426*glow(y,.287)-.24*glow(y-.947,.063)-.264*glow(y-4.365,.124);
 vec3 c=vec3(.731,.658,.491)*lit*shade;
 if(kind==1||kind==14){
 float speck=texture2D(photo,st*vec2(2.71,4.63)).r;
 c=vec3(.694,.399,.097)*lit*(.56+speck)+vec3(.816,.534,.236)*(.374*flash+.94*hot+.72*rim);
 c*=.737+.211*sin(7.1*r.y)+.12*f;
 if(kind==14)c*=.62;
 }else if(kind==2){
 // Diagonal strips inside the square frames of the parquet.
 vec2 q=(P.xz-vec2(2.34,2.87))/.946;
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
 c=mix(vec3(.095,.028,.009),vec3(.509,.222,.086),.14+.41*fibres+.327*seed+.115*l);
 c*=light*(.877-.243*joint+.113*f);
 vec2 spill=P.zy+r.zy*x/max(.001,-r.x);
 float window=glow(abs(spill.x-2.86)-1.3,.78)*glow(spill.y-2.2,2.);
 c+=vec3(.283,.28,.26)*window*(.613+fibres*.58)+rim*.125+hot*.113;
 vec2 rel=P.xz-vec2(2.38,2.54);
 vec2 u=mat2(.787,-.617,.617,.787)*rel;
 float seat=box(u,vec2(.272,.754),.208)+.42*box(abs(u)-vec2(.242,.676),vec2(.024),.046);
 float foot=box(u-vec2(0.,.158),vec2(.25,.033),.1);
 float cornerDist=4.68-x+2.86-flank;
 float hearth=box(vec2(4.68-x+z-1.61,x+z-4.69),vec2(.381,1.15),.21);
 float chest=box(vec2(4.68-x+5.72-z-1.66,x-z+.99),vec2(.539,.95),.26);
 float desk=box(vec2(4.3-x,z-2.86),vec2(.228,.397),.178);
 float shadow=.47*seat+.29*foot+.58*hearth+.69*chest+.47*desk;
 c*=max(.12,1.-.57*glow(edge,.292)-.27*glow(cornerDist-1.35,.19)-shadow);
 }else if(kind==3){
 vec2 uv=vec2(.948,.42)+.05*vec2(sin(U.x*41.),sin(U.y*67.));
 c=texture2D(photo,uv).rgb*vec3(.824,.94,1.08)*(.58+.84*abs(n.x)+.357*rim)*light;
 c*=1.-.53*glow(y,.45)-.29*glow(y-4.43,.23);
 }else if(kind==4)c=vec3(.891,.816,.688)*(.796+.31*bright+.124*day-.28*glow(edge,.397));
 else if(kind==5){
 float vein=glow(sin(st.x*7.+st.y*13.+l*12.+f*4.),.13);
 c=vec3(.821,.806,.753)*lit*(.875+.41*l-.198*vein)+.122*flash;
 }else if(kind==6)c=vec3(.018,.012,.01)*lit+.055*flash+.101*hot;
 else if(kind==7)c=vec3(.298,.098,.042)*(.54+1.18*texture2D(wood,st*vec2(3.24,.734)).r)*lit+.061*flash;
 else if(kind==8){
 // Photograph of the carved crest, with the glass replaced by the view ray.
 vec2 w=vec2(.366+.305*U.x,.246+.544*U.y);
 c=texture2D(photo,w).rgb*lit;
 float a=abs(U.x-.499);
 float top=.781+.078*sqrt(max(.0,1.-sq(a/.43)))+.014*cos(a*23.);
 if(a<.416&&U.y>.014&&U.y<top){
 vec2 axis=vec2(r.x*n.z-r.z*n.x,r.y);
 vec2 env=vec2(.514,.52)+vec2(.110,.197)*clamp(.88*axis+.50*(U-.5),-.99,.99);
 vec3 bounce=texture2D(photo,env).rgb;
 c=mix(bounce,reflected(n,r),.247)+.039+.041*rim;
 c*=1.-.57*bar(U.y-.646,.0016,.001);
 }
 }else if(kind==9)c=vec3(.568,.533,.495)*lit+.54*flash+.86*hot+.51*rim;
 else if(kind==10)c=vec3(.064,.207,.438)*lit*shade;
 else if(kind==11)c=vec3(.909,.886,.853)*lit+.28*hot+.14*flash;
 else if(kind==12)c=vec3(.04,.095,.27)*lit+.19*rim;
 else if(kind==13){
 vec2 woven=abs(fract((st+vec2(.27,.44)) *vec2(1.951,1.331))-.5)*2.;
 vec2 a=vec2(.12,.321)+woven*vec2(.109,.219);
 c=texture2D(photo,a).rgb*vec3(1.232,1.147,1.252)*lit+.042*rim;
 }else if(kind==15)c=vec3(.992,1.129,1.274)*(.835+.092*sin(z*91.)+.075*f+.06*sin(z*137.))*(.61+.41*smoothstep(.6,2.,y));
 else if(kind==16)c=reflected(n,r)*.765+.043;
 else if(kind==17){
 vec3 tint=texture2D(photo,U).rgb;
 float mask=smoothstep(.005,.076,tint.b-tint.r);
 float shimmer=pow(max(.0,dot(r,normalize(vec3(-1.,.2,.45)))),6.);
 c=mix(tint*vec3(1.08,1.,.88),tint*vec3(.49,.897,1.286),mask)*light*shade;
 c+=vec3(.225,.167,.071)*shimmer*(1.-mask)*max(.0,tint.r-tint.b)*2.;
 }else if(kind==18)c=vec3(1.,.76,.36)*1.4;
 gl_FragColor=vec4(max(c,vec3(.001)),1.);
 #include <colorspace_fragment>
 }`,
  })
}
