import * as T from 'three'
import { guerrandOrigin } from './guerrand.js'

// The alcove faces south. Work in the same coordinates used to measure the
// lambris. Reflected fragments are clipped at the inner lip of the frame.
const vertex = `
uniform vec3 base;
uniform float mirror;
varying vec3 P,N;
varying vec2 U;
void main(){
 vec4 a=modelMatrix*vec4(position,1.);
 P=(a.xyz-base)*vec3(-1.,1.,-1.);
 N=(mat3(modelMatrix)*normal)*vec3(-1.,1.,-1.);
 U=uv;
 if(mirror>0.)a.x=2.*(base.x-mirror)-a.x;
 gl_Position=projectionMatrix*viewMatrix*a;
 if(mirror>0.){
  float dx=abs(cameraPosition.x-base.x+mirror);
  float ratio=abs(a.x-cameraPosition.x)/max(.02,dx);
  gl_Position.z=-projectionMatrix[2][2]*gl_Position.w+projectionMatrix[3][2]*ratio*(1.-.008*(mirror-P.x));
 }
}`
const fragment = `
uniform vec3 base,hue;
uniform sampler2D image,grain;
uniform float mirror;
varying vec3 P,N;
varying vec2 U;
float envelope(vec2 d){return exp(-dot(d,d));}
float aostep(float d,float scale){return 1.-exp(-scale*abs(d));}
float shade(vec2 m,vec2 w){return envelope((P.xz-m)/w);}
void main(){
 vec3 eye=(cameraPosition-base)*vec3(-1.,1.,-1.);
 if(mirror>0.){
   if(eye.x>=mirror-.02||P.x>mirror-.008)discard;
   float t=(mirror-eye.x)/(2.*mirror-P.x-eye.x);
   vec2 hit=mix(eye.yz,P.yz,t);
   if(abs(hit.x-1.939)>.946||abs(hit.y-1.57)>.662)discard;
   eye.x=2.*mirror-eye.x;
 }
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(n,v)<0.)n=-n;
 vec3 d=normalize(vec3(-1.2,2.65,1.85)-P);
 vec3 c=hue;
 float l=.62+.30*max(0.,dot(n,d))+.16*max(0.,n.y)+.15*max(0.,n.z);
 l+=.19*envelope((P.xy-vec2(.25,1.8))*.65);
 l*=.78+.22*aostep(P.y-.035,4.);
 if(P.z<3.1){
    l*=.91+.09*aostep(1.30-abs(P.x),8.);
    l*=.89+.11*aostep(P.z,6.);
 }
 vec2 st=abs(n.y)>.75?P.xz:(abs(n.z)>.7?P.xy:P.zy);
 float g=texture2D(grain,.73*st).r;
 vec3 r=reflect(-v,n);
 #if KIND==1
    float h=.25+.18*smoothstep(-.24,.44,r.y)+1.25*pow(max(0.,dot(r,normalize(vec3(-.9,.28,.2)))),12.);
    h+=.56*pow(max(0.,1.-abs(r.y+.22)),10.)+1.6*pow(max(0.,dot(r,d)),25.);
    c=c*(.72+.56*g)*h+vec3(.31,.24,.139)*pow(1.-max(0.,dot(v,n)),4.);
 #elif KIND==2
    c*=texture2D(image,U).rgb;
 #elif KIND==3
    vec2 xy=P.xz*1.18;
    c=texture2D(image,xy*.42).rgb*hue;
    c*=.74+.52*envelope(vec2(P.x+.35,.55*(P.z-1.83)));
    c*=.48+.52*aostep(abs(P.x)-1.31,8.);
    c*=.57+.43*aostep(P.z,6.);
    c*=1.-.66*shade(vec2(.70,.48),vec2(.55,.55))-.55*shade(vec2(-.70,.35),vec2(.53,.45));
    c*=1.-.58*shade(vec2(1.14,1.39),vec2(.39,.61))-.39*shade(vec2(-.05,.49),vec2(.28,.26));
    c*=1.-.75*shade(vec2(.73,2.45),vec2(.49,.52))-.60*shade(vec2(-.9,2.53),vec2(.49,.37));
    c*=1.-.82*shade(vec2(-.5,1.73),vec2(.27,.38));
    c+=vec3(.16,.14,.104)*envelope(vec2(P.x+.35,.64*(P.z-3.6)))*pow(1.-v.y,2.);
 #elif KIND==4
    float x=st.x*23.;
    c*=.98+.08*sin(x*3.14159)+.22*g;
 #elif KIND==5
    c*=1.+.31*sin(26.*st.x+19.*st.y+10.*g)+.35*g;
    c+=vec3(.12)*pow(max(0.,dot(r,d)),9.);
 #elif KIND==6
    c*=texture2D(image,U).rgb;
    c*=.73+.46*g+.15*max(0.,n.y);
    c+=vec3(.10,.095,.075)*pow(1.-max(dot(n,v),0.),3.);
 #elif KIND==7
    c*=.80+.45*g;
    c+=vec3(.23,.20,.14)*pow(max(0.,dot(r,d)),6.);
 #elif KIND==8
    c*=.72+.49*smoothstep(.2,2.52,P.y);
    if(P.x< -1.1){
      c=mix(c,vec3(.83,.89,.86),.5*envelope(vec2((P.z-1.94)*1.17,P.y-2.14)));
      c*=.75+.2*sin(3.7*P.z+.9*P.y)+.25*g;
    }
    l=1.;
 #else
    c*=.90+.20*g;
 #endif
 if(mirror>0.)c=mix(c,vec3(.36,.37,.33),.16)*.81;
 gl_FragColor=vec4(c*l,1.);
 #include <colorspace_fragment>
}`

const base = new T.Vector3(guerrandOrigin[0], 0, guerrandOrigin[1])
export function guerrandFinish(texture) {
  const grain = texture('/textures/plaster.jpg')
  function make(color, kind = 0, image = grain) {
    return new T.ShaderMaterial({
      uniforms: {
        base: { value: base },
        mirror: { value: 0 },
        grain: { value: grain },
        hue: { value: new T.Color(color) },
        image: { value: image },
      },
      defines: { KIND: kind },
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
    })
  }
  const print = (path, tint = 0xffffff, kind = 2) => make(tint, kind, texture(path, 1500))
  return {
    blue: make(0x94a9ae),
    blueDeep: make(0x697f88),
    pearl: make(0xe5e0c8),
    gold: make(0xffcb70, 1),
    bronze: make(0xc99343, 1),
    ebony: make(0x292123, 7),
    veneer: make(0x9c5433, 7),
    enamel: make(0x384673, 7),
    damask: make(0xe5ce9d, 4),
    glass: make(0x96aaa7, 8),
    stone: make(0xb4967f, 5),
    parquet: make(0xddb498, 3, texture('/textures/oak.jpg')),
    plaster: make(0xcac1ad),
    wall: make(0x695e59),
    deep: make(0x474039),
    light: make(0xfff6d9, 8),
    shadow: make(0x453629),
    wire: make(0xc0ae87),
    red: make(0xaf493b),
    print,
  }
}
export function ghost(m) {
  const c = m.clone()
  c.uniforms = { ...m.uniforms, mirror: { value: 1.237 } }
  return c
}
