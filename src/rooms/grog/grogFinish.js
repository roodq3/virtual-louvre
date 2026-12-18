import * as T from 'three'
import { grogOrigin } from './grog.js'

// A neutral painted room under indirect daylight. The photographed fittings
// provide the warm secondary sources. Calculations are in metres, local to the room.
const vertex = `
uniform vec3 origin;
varying vec3 P,N,V;
varying vec2 U;
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz-origin;
  V=cameraPosition-world.xyz;
  N=mat3(modelMatrix)*normal;
  U=uv;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const fragment = `
uniform sampler2D grain,plaster,plate;
uniform vec3 albedo;
varying vec3 P,N,V;
varying vec2 U;
float fall(vec2 p, vec2 width){vec2 d=p/width;return exp(-dot(d,d));}
float lobe(vec3 r,vec3 d,float k){return pow(max(dot(r,normalize(d)),0.),k);}
float mask(float h,float w,float blur){return 1.-smoothstep(w,w+blur,abs(h));}
void main(){
  vec3 n=normalize(N),v=normalize(V);
  if(dot(v,n)<0.) n=-n;
  vec3 r=reflect(-v,n);
  vec2 xy=abs(n.y)>.6?P.xz:vec2(abs(n.x)>.6?P.z:P.x,P.y);
  float tooth=texture2D(plaster,xy*1.7).g;
  float up=max(n.y,0.);
  float day=.65+.23*up+.17*max(n.z,0.)+.112*n.x;
  float glint=lobe(r,vec3(.8,.37,1.),34.)+.8*lobe(r,vec3(-.5,1.,.58),31.);
  float edge=pow(1.-abs(dot(n,v)),4.);
  vec3 C=albedo;
  float alpha=1.;
  vec2 nearWall=vec2(2.73-abs(P.x),P.z);
  float contact=1.-.44*exp(-max(P.y,0.)*6.4);
  vec3 lamp=vec3(1.,.699,.373);
  vec3 axis=vec3(abs(P.x)-2.20,P.y-1.975,P.z-.53);
  #ifdef CABINET
    nearWall.x+=.065;
    axis=vec3(abs(P.x)-.528,P.y-1.84,P.z-.426);
  #endif
  #ifdef SALON
    nearWall.x-=.455;
    axis=vec3(abs(P.x)-.70,P.y-2.25,P.z-.538);
  #endif
  float light=.8*exp(-dot(axis,axis)*2.65);
  vec3 high=P-vec3(0.,2.93,2.40);
  #ifdef CABINET
    high.z+=.61;
    vec3 fire=P-vec3(-2.51,1.86,2.185);
    light+=.8*exp(-dot(fire,fire)*2.4);
  #endif
  #ifdef SALON
    high+=vec3(.075,-.18,.123);
    vec3 branch=P-vec3(1.842,1.922,2.035);
    branch.z=abs(branch.z)-.601;
    light+=.79*exp(-dot(branch,branch)*2.86);
    float floorShade=1.-.51*fall(P.xz-vec2(-.075,2.277),vec2(.89,.48))
      -.39*fall(vec2(abs(P.x)-1.885,P.z-1.973),vec2(.486,1.21))
      -.5*fall(vec2(abs(P.x)-1.008,P.z-1.143),vec2(.333,.29))
      -.36*fall(P.xz-vec2(0.,.624),vec2(.99,.477));
  #endif
  #ifdef FLORAL
    nearWall.x=1.95-abs(P.x);
    high=P-vec3(0.,2.865,2.872);
    // Seven lamps in each corner, three on each visible wall bracket.
    vec3 candel=vec3(abs(P.x)-1.666,P.y-1.702,P.z-.306);
    vec3 bracket=vec3(abs(P.x)-1.711,P.y-2.583,P.z-2.056);
    if(P.x<0.)bracket.z=abs(P.z-2.942)-.886;
    light=1.13*exp(-dot(candel,candel)*5.22)+.94*exp(-dot(bracket,bracket)*4.78);
    float floorShade=1.-.39*fall(P.xz-vec2(-.771,2.662),vec2(.773,.42))
      -.46*fall(P.xz-vec2(.288,3.717),vec2(.314,.381))
      -.46*fall(vec2(abs(P.x)-1.7,P.z-2.942),vec2(.393,.79))
      -.43*fall(P.xz-vec2(0.,.37),vec2(.92,.333))
      -.5*fall(vec2(abs(P.x)-1.618,P.z-.312),vec2(.424,.32));
  #endif
  float center=1./(1.+dot(high,high));
  #if KIND==1
    // Staves and crossed bands of the parquet with alternating grain.
    vec2 a=mat2(.707,-.707,.707,.707)*P.xz;
    vec2 k=fract(a/.947)-.5;
    vec2 rim=.5-abs(k);
    bool xrail=rim.x < .062, zrail=rim.y < .062;
    vec2 strip=mod(floor(a/.947),2.);
    bool cross=xrail||zrail;
    vec2 uv=cross?a:mat2(.707,.707,-.707,.707)*k;
    if(xrail||(!cross && mod(floor((uv.x+.5)*5.)+floor((uv.y+.5)*5.),2.)>.5))uv=uv.yx;
    float seed=fract(dot(strip,vec2(.451,.319))+.15*floor(uv.y*7.));
    float wood=texture2D(grain,vec2(.67,3.19)*uv+seed).g;
    float seams=min(abs(min(rim.x,rim.y)-.062),min(rim.x,rim.y));
    if(!cross)seams=min(seams,.20*abs(fract((uv.y+.5)*5.)-.5));
    float ao=1.-.45*exp(-max(0.,min(nearWall.x,nearWall.y))*5.)
      -.27*fall(P.xz-vec2(0.,2.39),vec2(1.12,.59))
      -.33*fall(P.xz-vec2(0.,.427),vec2(1.33,.63));
    #ifdef CABINET
      ao=1.-.46*exp(-max(0.,min(nearWall.x,nearWall.y))*5.)
        -.48*fall(P.xz-vec2(.09,1.438),vec2(.405,.62))
        -.35*fall(P.xz-vec2(0.,.427),vec2(.78,.52))
        -.43*fall(vec2(abs(P.x)-1.02,P.z-.45),vec2(.315,.452))
        -.51*fall(vec2(abs(P.x)-2.33,P.z-.53),vec2(.36,.56))
        -.44*fall(vec2(abs(P.x)-2.20,P.z-2.25),vec2(.491,1.04));
    #endif
    #if defined(SALON) || defined(FLORAL)
      ao=floorShade*(1.-.36*exp(-max(0.,min(nearWall.x,nearWall.y))*4.8));
    #endif
    C*=(.468+1.7*wood+.215*seed)*(.68+.32*smoothstep(.0,.005,seams))*ao;
    C+=vec3(.162,.116,.082)*(edge+.28*glint)*ao;
    C+=lamp*.083*fall(P.xz-vec2(0.,3.71),vec2(1.12,1.19));
  #elif KIND==2
    // Turned and chased metal. Narrow highlights are strongest on mouldings.
    float room=mask(r.y-.37,.049,.16)*(.47+.53*cos(8.*r.x));
    C*=.16+.88*up+.24*abs(n.x)+.22*abs(n.z)+.14*tooth+.78*room+.45*edge;
    C+=vec3(1.,.82,.53)*(1.17*glint+.63*lobe(r,-high,19.)+.56*pow(abs(n.y),29.));
  #elif KIND==3
    vec2 uv=xy*vec2(.66,2.32);
    float g=texture2D(grain,uv).r;
    C*=day*(.44+1.28*g+.25*tooth);
    C+=vec3(.116,.066,.043)*(.29*edge+.61*glint+.16*up);
  #elif KIND==4
    vec3 pic=texture2D(plate,U).rgb;
    C*=pic*(.922+.094*n.z+.088*up);
    C+=vec3(.029,.022,.013)*glint;
  #elif KIND==5
    // The weave lies in the plane of the tapestry, including on both returns.
    vec3 pic=texture2D(plate,U).rgb;
    float aa=1.-smoothstep(.0006,.004,max(fwidth(U.x),fwidth(U.y)));
    float weave=sin(U.x*3110.)*sin(U.y*3750.);
    vec2 cut=min(U,1.-U);
    float relief=.82+.18*smoothstep(0.,.035,min(cut.x,cut.y));
    C*=pow(max(pic,vec3(0.)),vec3(1.065))*(.89+.155*tooth+.099*aa*weave)*relief;
    #ifdef SALON
      if(P.y<.03)C=mix(C,vec3(.95,.802,.574),.31)*floorShade;
      else C*=.74+.23*smoothstep(.04,.57,min(nearWall.x,nearWall.y)+.335)+.127*light;
    #endif
    #ifdef FLORAL
      if(P.y<.03)C*=floorShade*1.104;
      else if(P.y>1.)C*=1.13+.09*center+.69*light;
    #endif
    C+=lamp*(.022+.062*light)*(.5+pic.r);
  #elif KIND==6
    float line=sin(17.*P.x+8.*P.z+tooth*2.);
    C*=(.59+.53*tooth+.19*line)*(.62+.47*up);
    C+=vec3(.4,.296,.22)*(.4*edge+.57*glint+.43*up);
    float dark=.46*fall(P.xz-vec2(0.,.413),vec2(.374,.18))+
        .63*fall(vec2(abs(P.x)-.64,P.z-.461),vec2(.276,.268))+
        .45*fall(nearWall-vec2(.53,.51),vec2(.245));
    #ifdef CABINET
      dark=.45*fall(P.xz-vec2(0.,.42),vec2(.273,.134))+
       .53*fall(vec2(abs(P.x)-.52,P.z-.431),vec2(.12))+
       .36*fall(vec2(abs(P.x)-.278,P.z-.48),vec2(.1));
    #endif
    #ifdef SALON
      dark=.29*fall(vec2(P.x,P.z-.558),vec2(.55,.13))+.45*fall(vec2(abs(P.x)-.70,P.z-.538),vec2(.153));
    #endif
    #ifdef FLORAL
      dark=.48*fall(vec2(abs(P.x)-1.673,P.z-.282),vec2(.17))

        +.58*fall(vec2(P.x+1.686,min(abs(P.z-2.942),abs(abs(P.z-2.942)-.466))),vec2(.127,.209))
        +.57*fall(vec2(min(abs(P.x),abs(abs(P.x)-.472)),P.z-.303),vec2(.136,.122));
    #endif
    C*=1.-dark;
  #elif KIND==7
    // Faint window and rail reflected in the enclosure glazing.
    vec2 hit=(P+r*(5.63-P.z)/max(.1,r.z)).xy;
    float window=mask(abs(hit.x)-1.56,.49,.28)*mask(hit.y-2.59,1.356,.38);
    C=vec3(.851,.919,1.);
    alpha=.008+.031*window+.238*edge;
  #elif KIND==11
    // Faceted cut glass: reflected highlights alternate with transmitted
    // warm room light. Small crystal drops stay opaque for stable depth.
    vec2 facet=vec2(atan(r.z,r.x),asin(clamp(r.y,-1.,1.)));
    float band=sin(facet.x*8.+facet.y*3.)*cos(facet.y*9.);
    float cut=.29+.41*band*band+.24*abs(r.y)+.16*tooth;
    C*=cut*vec3(1.,.916,.824);
    C+=vec3(.53,.487,.403)*(edge+.88*glint+.72*pow(max(0.,band),4.));
  #elif KIND==10
    float highlight=.45+.55*sin(18.*P.x+12.*P.z+2.*tooth);
    C*=(.62+.27*highlight+.26*tooth)*(.79+.17*n.z+.29*edge);
    C+=vec3(.19,.24,.30)*(.59*glint+.2*edge+.4*center);
  #elif KIND==8
    C*=.525+.42*up+.23*tooth;
    C+=vec3(.084,.067,.059)*(.36*edge+up*(.34+.43*glint));
    C*=1.-.58*fall(P.xz-vec2(.551,2.398),vec2(.224,.221));
  #elif KIND==9
    C*=.41+.68*up+.14*n.x+.12*tooth;
    C+=vec3(.251,.204,.167)*(.34*edge+.77*glint+.23*lobe(r,-high,14.));
  #else
    float ao=(.73+.27*smoothstep(0.,.39,min(nearWall.x,nearWall.y)+.169))*
        (1.-.185*exp(-abs(P.y-5.116)*6.))*(1.-.163*exp(-abs(P.y-1.08)*16.));
    C*=(.79+.307*tooth)*(.861+.158*up+.072*n.z+.096*n.x)*ao*contact;
    C+=lamp*(light*.532+center*.24)+vec3(.042,.054,.074);
    C+=vec3(.31,.235,.18)*fall(vec2(abs(P.x)-.59,P.y-1.506),vec2(.28,.224))*exp(-abs(P.z));
  #endif
  #ifdef SALON
    #if KIND!=7
      // Occlusion by the returns, the furniture and items on the three tops.
      float shadow=0.;
      if(up>.6){
        shadow+=.5*mask(P.y-.801,.014,.021)*fall(vec2(abs(P.x+.075)-.78,P.z-2.277),vec2(.17,.338));
        shadow+=.62*mask(P.y-1.004,.014,.02)*fall(vec2(P.x-1.848,min(abs(P.z-2.035),abs(abs(P.z-2.035)-.601))),vec2(.143,.174));
        shadow+=.68*mask(P.y-1.292,.009,.016)*fall(P.xz-vec2(-1.956,1.966),vec2(.172,.257));
      }
      if(P.y>.1){
        shadow+=.34*fall(P.xy-vec2(-1.956,1.497),vec2(.437,.42))*mask(P.x+2.205,.031,.065)*mask(P.z-1.966,.416,.32);
        shadow+=.4*mask(P.y-1.03,.006,.152)*mask(P.x-2.205,.022,.064)*mask(P.z-2.035,.62,.32);
        shadow+=.28*mask(abs(P.x)-1.66,.34,.085)*mask(P.z,.06,.25)*mask(P.y-3.04,.17,.26);
      }
      C*=max(.253,1.-shadow);
      C+=lamp*.066*(light+.19*center);
    #endif
  #endif
  #if defined(FLORAL) && KIND!=7
    // Light reflected by the white woodwork and gilding.
    // Diffuse contact behind mirrors and around the crest rails.
    float wall=1.-smoothstep(.024,.089,min(nearWall.x,nearWall.y));
    float shade=mask(P.y-1.,.011,.11)+mask(P.y-4.04,.03,.168);
    C*=1.-.28*wall*shade;
    if(P.y<.029){
      vec2 f=P.xz;
      float occlusion=.49*fall(vec2(abs(f.x)-1.13,f.y-.662),vec2(.46,.43))
        +.44*fall(f-vec2(-1.174,3.633),vec2(.451,.416))
        +.43*fall(f-vec2(.811,2.671),vec2(.401,.374))
        +.46*fall(f-vec2(1.615,3.939),vec2(.351,.344))
        +.47*fall(vec2(abs(f.x)-1.574,f.y-1.459),vec2(.389,.496));
      C*=1.-occlusion;
    }
    C*=.916+.085*max(n.z,0.);
    C+=lamp*(.074*light+.024*center);
    C*=1.-.177*exp(-abs(4.31-P.y)*5.);
  #endif
  gl_FragColor=vec4(C,alpha);
  #include <colorspace_fragment>
}`
export function grogFinish(texture, origin = grogOrigin, salon = false, floral = false) {
  const [x, z] = origin
  const base = {
    origin: { value: new T.Vector3(x, 0, z) },
    grain: { value: texture('/textures/oak.jpg') },
    plaster: { value: texture('/textures/plaster.jpg') },
  }
  function material(c, k = 0, image = null) {
    return new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      defines:
        origin === grogOrigin
          ? { KIND: k }
          : { KIND: k, [floral ? 'FLORAL' : salon ? 'SALON' : 'CABINET']: 1 },
      uniforms: { ...base, albedo: { value: new T.Color(c) }, plate: { value: image } },
      side: T.DoubleSide,
      transparent: k === 7,
      depthWrite: k !== 7,
    })
  }
  const cached = new Map()
  function picture(path, textile = false, tint = 0xffffff) {
    const key = path + ':' + textile + ':' + tint
    if (!cached.has(key))
      cached.set(key, material(tint, textile ? 5 : 4, texture(path, textile ? 1536 : 1024)))
    return cached.get(key)
  }
  return {
    material,
    picture,
    work: (id, tapestry = false, color) => picture('/art/' + id + 's.jpg', tapestry, color),
    wall: material(0xd5cdc2),
    pale: material(0xfff8ea),
    shadow: material(0x988e80),
    putty: material(0xbdb5ab),
    floor: material(0xad6842, 1),
    gilt: material(0xf1b755, 2),
    bronze: material(0xaf7027, 2),
    light: material(0xffde91, 2),
    wood: material(0x9f4d23, 3),
    dark: material(0x5b2b19, 3),
    rose: material(0xd38341, 3),
    marble: material(0x9c827e, 6),
    leather: material(0x503321, 8),
    black: material(0x292122, 9),
    satin: material(0xa11834, 9),
    glass: material(0xffffff, 7),
    porcelain: material(0xfff8e5),
    flame: new T.MeshBasicMaterial({ color: 0xfffef1 }),
  }
}
