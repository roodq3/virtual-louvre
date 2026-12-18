import * as T from 'three'
import { cabinetFinish } from '../queen610/queen610Finish.js'
import { floor613, cabinet613Origin } from './cabinet613.js'

// The narrow strip at the left edge of the trumeau photograph shows
// the whole repeat of the dark landscape textile. A second, lit view
// supplies the green damask covering on the four open armchairs.
export function finish613(texture, object = false) {
  const origin = [cabinet613Origin[0], floor613, cabinet613Origin[1]],
    old = cabinetFinish(texture, true, origin)
  const inputs = {
    origin: { value: new T.Vector3(...origin) },
    mirror: { value: texture('/rooms/mirror613.jpg', 1500) },
    photo: { value: texture('/rooms/291801.jpg', 950) },
    oak: { value: texture('/textures/oak.jpg') },
    ...(object && {
      north: { value: texture('/art/2325.jpg', 1500) },
      west: { value: texture('/art/2326.jpg', 1500) },
      westView: { value: texture('/rooms/west613.jpg', 960) },
    }),
  }
  function create(pass, color) {
    return new T.ShaderMaterial({
      defines: { PASS: pass },
      uniforms: { ...inputs, tint: { value: new T.Color(color) } },
      vertexShader: `varying vec3 P,N;varying vec2 U;
 uniform vec3 origin;
 void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  P=wp.xyz-origin;N=mat3(modelMatrix)*normal; U=uv;
  gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
      fragmentShader: `varying vec3 P,N;varying vec2 U;
 uniform sampler2D mirror,oak,photo,west,westView,north;
 uniform vec3 tint,origin;
 float bell(float a){return exp(-a*a);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 vec2 tile(vec2 p){return 1.-abs(mod(p,2.)-1.);}
 float border(vec2 p){vec2 e=min(p,1.-p);return min(e.x,e.y);}
 void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-origin-P),r=reflect(-v,n);
 float x=P.x,y=P.y,z=P.z;
 float a=2.731-abs(x),edge=clamp(min(a,z)*2.5,0.,1.);
 float noise=hash(floor(vec2(x+z,y+.47*z)*730.))-.5;
 vec3 L=vec3(-1.3-x,4.25-y,3.7-z);
 float light=.62+.3*max(0.,dot(normalize(L),n))+.12*max(0.,n.y);
 light+=.29*bell((x-.43)*.7)*bell((z-2.4)*.53);
 light+=.30*bell((z-3.15)*1.36)*bell((y-2.)*.84);
 float lit=bell((r.y-.45)*7.)*(.35+.65*bell((r.x+.25)*3.));
 vec3 c=tint;
 #if PASS==0
 c*=light*(.83+.17*edge)*(.62+.38*smoothstep(.05,.4,y))*(1.+.054*noise);
 c+=vec3(.24,.173,.103)*bell((z-1.86)*1.64)*bell((y-1.84)*1.3);
 #elif PASS==1
 vec2 uv=tile(vec2((z+x+.07)*1.14,(y-.91)*.275));
 vec3 damask=texture2D(mirror,vec2(.142,.258)+uv*vec2(.102,.602)).rgb;
 c=mix(c,damask,.944)*(.8+.41*light+.105*noise);
 c*=.52+.48*smoothstep(.0,.3,min(y-.96,4.62-y));
 #elif PASS==2
 // Four short oak staves turn through a right angle in the next square.
 vec2 uv=vec2(x+z,z-x)*1.51;
 vec2 square=floor(uv),p=fract(uv);
 if(mod(square.x+square.y,2.)>.5)p=p.yx;
 vec2 grain=vec2(p.x,p.y*4.);
 float seed=hash(square+vec2(0.,floor(grain.y)*.22));
 float join=min(min(p.x,1.-p.x),min(fract(grain.y),1.-fract(grain.y))*.25);
 vec3 oakColor=texture2D(oak,fract(grain*vec2(.61,.13)+seed)).rgb;
 float sun=bell((x-.27*z+.32)*.79)*bell((z-3.1)*.43);
 c=mix(c,oakColor*vec3(1.52,.85,.55),.65)*(.72+.42*seed);
 c*=.72+.28*smoothstep(0.,.009,join);
 c*=(.47+.55*edge)*(.86+.47*sun+.08*noise);
 c+=vec3(.23,.146,.072)*lit*(.45+.63*sun);
 c*=.78+.22*smoothstep(.11,1.29,length(vec2(x+.35,z-3.43)));
 #elif PASS==3

 vec2 st=abs(n.y)>.56?P.xz:vec2(x+z,y);
 vec2 uv=tile(mat2(2.9,-.84,1.,3.3)*st);
 vec3 marble=texture2D(mirror,vec2(.277,.125)+uv*vec2(.021,.058)).rgb;
 float value=dot(marble,vec3(.27,.62,.11));
 float vein=bell(sin(st.x*24.+st.y*17.+sin(st.y*8.)*2.+noise*.214)*16.);
 c=vec3(.68,.571,.528)*(.108+.42*value+.16*vein+.052*noise);
 c*=.59+.56*light;
 c+=.089*lit;
 #elif PASS==4
 // Reflected line of sight on the opposite tapestry and its return.
 vec3 hit=P+r*max(0.,(-2.68-x)/min(-.025,r.x));
 vec2 uv=vec2(.5-(hit.z-2.547)/2.96,(hit.y-1.005)/3.6);
 vec2 scene=clamp(vec2(.524+.56*r.x-.131*(z-3.16),.49+.15*(y-2.1)+.396*r.y),.005,.995);
 c=texture2D(westView,scene).rgb;
 if(border(uv)>0.&&r.x<-.05)c=texture2D(west,vec2(.04,.023)+uv*vec2(.906,.917)).rgb;
 vec3 front=P+r*max(0.,(.05-z)/min(-.025,r.z));
 vec2 nUV=vec2(.5+(front.x+.035)/3.15,(front.y-1.016)/3.395);
 if(border(nUV)>0.&&r.z<-.05)c=texture2D(north,nUV).rgb;
 c=c*.55+vec3(.047,.043,.039)+.021*noise;
 c+=.08*lit;
 c*=.59+.41*smoothstep(.0,.04,border(U));
 #elif PASS==5
 // The crest, leaves and edge of the seat have their own geometry.
 vec2 uv=clamp(U,.008,.992);
 vec3 leaf=texture2D(photo,vec2(.101,.42)+uv*vec2(.054,.092)).rgb;
 c=mix(c,leaf*vec3(.48,.86,.633),.902)*(.63+.6*light)*(.65+.36*smoothstep(0.,.125,border(uv)));
 c+=.06*pow(1.-abs(dot(n,v)),3.);
 #elif PASS==6
 // Black writing leather and gilded fillet
 c*=.73+.46*light+.16*noise;
 c+=vec3(.105,.078,.058)*(.2+lit);
 #else
 c*=.67+.35*light+.07*noise;
 c+=vec3(.27,.21,.18)*bell((r.y-.62)*12.)*(.35+.65*bell(r.z*3.));
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    })
  }
  const common = {
    ivory: create(0, 0xffefd8),
    stone: create(3, 0xb7a189),
    gold: old.gold,
    bronze: old.bronze,
    wood: old.wood,
    black: old.black,
  }
  if (object)
    return {
      ...common,
      mirror: create(4, 0xe8d2c8),
      silk: create(5, 0x4a552e),
      leather: create(6, 0x20191a),
      red: create(7, 0xa12c19),
      china: old.china,
      glass: old.glass,
      olive: create(7, 0x7c9259),
    }
  return { ...common, wall: create(1, 0x754f32), floor: create(2, 0xc18750), blind: create(7, 0x4b592a) }
}
