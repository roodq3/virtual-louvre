import * as T from 'three'
import { augusteOrigin, serviceSites } from './auguste.js'

const [x, z] = augusteOrigin
// Project the reflected geometry onto the end mirrors. Depth is compressed
// into the recess behind the glass so the view cannot spill into 623 or 625.
const vert = `
uniform vec3 origin;
uniform float mirror;
varying vec3 P, N, V;
varying vec2 U;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz-origin;
 V=cameraPosition-w.xyz;
 N=normalize(mat3(modelMatrix)*normal);
 U=uv;
 if(mirror!=0.){
   w.x=2.*(origin.x+mirror)-w.x;
   V.x=w.x-cameraPosition.x;
 }
 gl_Position=projectionMatrix*viewMatrix*w;
 if(mirror!=0.){
   float d=max(.04,abs(origin.x+mirror-cameraPosition.x));
   float ratio=abs(V.x)/d;
   float behind=abs(mirror-P.x);
   gl_Position.z=-projectionMatrix[2][2]*gl_Position.w+
     projectionMatrix[3][2]*ratio*(1.-.011*behind);
 }
}`
const frag = `
uniform vec3 origin, base;
uniform float mirror;
uniform sampler2D textile, fabric, oak, grain;
uniform vec4 feet[19];
varying vec3 P,N,V;
varying vec2 U;
float sq(float v){return v*v;}
float spot(vec2 v){return exp(-dot(v,v));}
float line(float v,float w,float soft){return 1.-smoothstep(w,w+soft,abs(v));}
void main(){
 if(mirror!=0.){
   vec3 eye=cameraPosition-origin;
   if((mirror-eye.x)*sign(mirror)<.012||abs(V.x)<.01)discard;
   vec2 glass=eye.yz+(P.yz-eye.yz)*((mirror-eye.x)/V.x);
   if(abs(glass.x-1.985)>1.52||abs(glass.y-5.757)>1.176)discard;
 }
 vec3 v=normalize(V), n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 vec3 c=base;
 vec2 uv=abs(n.y)>.6?P.xz:(abs(n.x)>.6?P.zy:P.xy);
 float g=texture2D(grain,uv*.64).r;
 #if KIND==1 || KIND==2
    // Bright damask below, dark opposite wall and reflected rails overhead.
    float horizon=smoothstep(-.18,.01,r.y);
    float bounce=.14+.55*max(0.,-r.y);
    vec3 light=mix(vec3(1.,.956,.89)*bounce,vec3(.032,.03,.037),horizon);
    // The metal picks up the brown and green wool of the wall hanging.
    // Outside the textile the facing wall is dark grey.
    vec2 hit=P.xy+r.xy*(7.09-P.z)/max(.01,r.z);
    vec2 st=(hit-vec2(-.078,2.385))/vec2(-4.79,2.85);
    float cloth=step(.01,r.z)*line(st.x,.45,.05)*line(st.y,.44,.06);
    light=mix(light,texture2D(textile,st+.5,2.5).rgb*.5+vec3(.077,.084,.092),cloth*.61);
    light*=.44+.56*smoothstep(.0,.18,P.y-.824+abs(r.y)*.14);
    light+=vec3(.41,.44,.56)*line(r.y-.295,.024,.098)*max(-r.z,0.);
    light+=vec3(.91,.84,.68)*line(abs(r.x)-.71,.018,.034)*max(-r.z,0.);
    light+=vec3(.24,.22,.21)*line(abs(r.z)-.46,.027,.041);
    // Dark reflections from the neighbours, with narrow bright vertical seams.
    float u=atan(r.z,r.x)+P.x*.52;
    float obstruction=line(r.y+.27,.17,.22)*smoothstep(.04,.66,cos(u*9.));
    light*=1.-.79*obstruction;
    light+=vec3(1.15,1.1,1.)*pow(abs(cos(u*5.)),62.)*line(r.y,.36,.2);
    vec2 h=P.xz+r.xz*(4.06-P.y)/max(.001,r.y);
    vec2 lamp=vec2(mod(h.x+.55,1.1)-.55,h.y-5.65);
    light+=vec3(2.8,2.52,2.45)*spot(lamp*vec2(5.2,2.7));
    light+=vec3(.89,.91,.93)*pow(max(0.,dot(r,normalize(vec3(.28,.93,-.23)))),28.);
    light+=vec3(.72,.66,.61)*pow(1.-min(1.,abs(dot(n,v))),5.);
    c*=light*(.89+.21*g);
    c=c/(.93+.34*c);
    #if KIND==2
     c=mix(vec3(.38,.35,.275),c,.42+.55*pow(1.-abs(dot(v,n)),2.));
    #endif
 #elif KIND==3
    // A single continuous woven surface. Preserve the contours of the fold
    // at the long edge and the shadow immediately under each piece of silver.
    vec2 tw=uv*vec2(1.66,1.35);
    float a=texture2D(fabric,abs(fract(tw*.5)*2.-1.)).g;
    float fill=.84+.085*cos(P.x*5.71)+.146*exp(-sq((P.z-5.52)*1.9));
    float shade=1.;
    if(n.y>.65){
      for(int i=0;i<19;i++){
        vec4 foot=feet[i];
        vec2 d=(P.xz-foot.xy)*foot.zw;
        shade*=1.-.68*spot(d*1.15)-.225*spot(d*.515);
      }
    }else fill=.63+.21*n.x-.155*n.z-.22*exp(-5.*(P.y-.34));
    c*=shade*fill*(.65+.64*a+.12*g)*(.81+.19*max(n.y,0.));
 #elif KIND==4
    vec2 t=U*vec2(.965,.94)+vec2(.018,.033);
    float hem=1.-.28*pow(max(abs(U.x-.5),abs(U.y-.5))*2.,23.);
    float beam=.415+.3*spot((P.xy-vec2(-.18,2.34))*.64);
    beam+=.245*exp(-sq((P.y-2.95)*.76))*(.69+.26*cos(P.x*3.75));
    c=texture2D(textile,t).rgb*hem*beam*(.86+.24*g-.34*n.x);
 #elif KIND==5
    float dir=step(.5,fract(P.z/.315));
    vec2 a=vec2(P.x+P.z*(dir*2.-1.),P.z)*vec2(1.14,6.35);
    vec2 s=min(fract(a),1.-fract(a));
    float join=min(smoothstep(.0,.004+fwidth(a.x),s.x),smoothstep(.0,.014+fwidth(a.y),s.y));
    float tile=fract(sin(dot(floor(a),vec2(8.342,62.379)))*852.7);
    c*=(.81+.48*tile)*(.49+1.15*texture2D(oak,a*vec2(.71,.17)+tile).r)*(.71+.29*join);
    c*=1.-.72*smoothstep(4.41,5.09,P.z);
    c+=vec3(.25,.22,.19)*spot(vec2((P.z-4.68)*1.61,P.x*.41));
 #elif KIND==6
    c*=1.22+.9*g;
 #else
    float light=.81+.41*max(n.y,0.)-.17*n.z-.13*abs(n.x);
    light*=1.-.46*exp(-P.y*3.)-.29*exp(-abs(P.y-4.16)*5.);
    light+=.43*spot((P.yz-vec2(1.87,4.23))*.6);
    float lintel=spot(vec2((P.y-3.31)*.9,(P.z-7.)*.9));
    light+=lintel*(.4+.28*cos(P.x*3.7));
    if(P.z>7.101)light*=1.-.69*line(P.x+.078,2.35,.235)*line(P.y-2.307,1.37,.19);
    c*=light*(.84+.27*g);
 #endif
 if(mirror!=0.)c=c*vec3(.63,.71,.69)+vec3(.011,.018,.022);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`

export function augusteFinish(texture, display = true) {
  const feet = serviceSites.slice(0, -1).map((p) => {
    const [a, b] = {
      lights624: [0.103, 0.088],
      pots624: [0.214, 0.196],
      cruets624: [0.154, 0.104],
      large624: [0.205, 0.204],
      covers624: [0.15, 0.148],
    }[p.ref] || [0.122, 0.116]
    return new T.Vector4(p.x - x, p.z - z, 1 / a, 1 / b)
  })
  const shared = {
    origin: { value: new T.Vector3(x, 0, z) },
    feet: { value: feet },
    grain: { value: texture('/textures/plaster.jpg') },
    oak: { value: texture('/textures/oak.jpg') },
    fabric: { value: display ? texture('/objects/cl010117879.jpg', 850) : null },
    textile: { value: display ? texture('/art/2565s.jpg', 1600) : null },
  }
  const finish = (color, kind = 0) =>
    new T.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      defines: { KIND: kind },
      uniforms: { ...shared, base: { value: new T.Color(color) }, mirror: { value: 0 } },
      side: T.DoubleSide,
    })
  return {
    charcoal: finish(0x49464c),
    edge: finish(0x302e30),
    rim: finish(0x625d60),
    ceiling: finish(0x8e8a85),
    metal: finish(0xfffdfd, 1),
    glass: finish(0xb6b9b1, 2),
    linen: finish(0xfffdf8, 3),
    wool: finish(0xffffff, 4),
    parquet: finish(0x996447, 5),
    lamp: finish(0xfff6ce, 6),
  }
}
export function reflection(source, mirror) {
  const m = source.clone()
  m.uniforms = { ...source.uniforms, mirror: { value: mirror } }
  return m
}
