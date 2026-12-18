import * as T from 'three'
import { abondantOrigin, floor615 } from './abondant.js'
// The fireplace and the doors reflect the light coming through the
// curtains. Sample the window image in reflected room coordinates.
export function abondantFinish(texture) {
  const uniform = {
    origin: { value: new T.Vector3(abondantOrigin[0], floor615, abondantOrigin[1]) },
    plaster: { value: texture('/textures/plaster.jpg') },
    grain: { value: texture('/textures/oak.jpg') },
    leaf: { value: texture('/textures/gold.jpg') },
    windows: { value: texture('/rooms/window615.jpg', 1500) },
    opposite: { value: texture('/rooms/mirror615.jpg', 1500) },
    mantle: { value: texture('/rooms/fire615.jpg', 1500) },
  }
  function finish(pass, tint) {
    return new T.ShaderMaterial({
      uniforms: { ...uniform, tint: { value: new T.Color(tint) } },
      defines: { PASS: pass },
      vertexShader: `varying vec3 P,N;varying vec2 U;
 uniform vec3 origin;
 void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  P=wp.xyz-origin;
  N=mat3(modelMatrix)*normal;
  U=uv;
  gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
      fragmentShader: `varying vec3 P,N;varying vec2 U;
 uniform vec3 origin,tint;
 uniform sampler2D plaster,grain,leaf,windows,mantle,opposite;
 float spot(float x,float scale){return exp(-x*x*scale);}
 float lens(vec2 pos,vec2 radius){vec2 h=pos/radius;return exp(-dot(h,h));}
 float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
 float sun(float x){return spot(x,1.4)+spot(abs(x)-2.91,1.4);}
 vec3 oak(vec2 pos){
  // Framed square panels with diagonal slats, mitred perimeter
  // and darker small squares at the crossings.
  vec2 c=pos/1.13;
  vec2 f=fract(c)-.5,af=abs(f);
  vec2 diag=vec2(f.x+f.y,f.x-f.y)*7.;
  vec2 grid=floor(diag);
  vec2 tile=fract(diag);
  float dir=mod(grid.x+grid.y,2.);
  float edge=max(af.x,af.y);
  if(edge>.452){dir=step(af.x,af.y);grid=floor(c)+14.;tile=vec2((edge-.452)*20.,.5);}
  float rand=hash(floor(c)*21.+grid);
  vec2 uv=dir>.5?vec2(f.y+f.x,f.y-f.x):vec2(f.y-f.x,f.y+f.x);
  if(edge>.452)uv=dir>.5?f:f.yx;
  float joint=min(.5-abs(tile.x-.5),.5-abs(tile.y-.5));
  vec3 board=texture2D(grain,fract(uv*vec2(.83,2.9)+rand*4.)).rgb;
  board=mix(board,vec3(.36,.184,.08),.37)*(.74+rand*.47);
  return board*(.61+.39*smoothstep(.001,.027,joint))*(.84+.16*smoothstep(.0,.014,abs(.452-edge)));
 }
 void main(){
 vec3 p=P,n=normalize(N),V=normalize(cameraPosition-origin-P),R=reflect(-V,n);
 float z=p.z,x=p.x,h=p.y;
 float day=.22+.78*exp(-.206*z);
 float win=sun(x);
 float patina=texture2D(plaster,fract(vec2(x+z,h+z*.2)*.83)).r;
 vec3 key=normalize(vec3(-x*.53,3.29-h,-z-.35));
 float light=.69+.33*day+.22*max(0.,dot(n,key))+.14*max(0.,n.y);
 light+=.19*spot(h-2.83,.8)*spot(abs(x)-3.45,.87);
 light*=.70+.30*smoothstep(-.066,.42,h);
 vec3 color=tint*light;
 #if PASS==0
  float mould=.87+.22*patina;
  // Cove shadows along the cornice, skirting and the three reveals.
  if(h<4.59) mould*=(1.-.22*spot(h-4.22,65.)-.16*spot(h-.84,261.)-.08*spot(h-.12,115.));
  if(z<.12) mould*=1.-.32*spot(abs(abs(x)-1.48)-.465,67.);
  float falloff=1.-.16*spot(4.03-abs(x),9.)*spot(z,1.6);
  color*=mould*falloff*(.93+.145*max(dot(n,vec3(.42,.82,.34)),0.));
  color+=vec3(.082,.058,.019)*win*day;
 #elif PASS==1
  float k=texture2D(leaf,fract(vec2((p.x+z)*1.7,h*1.3))).g;
  float high=spot(R.y-.49,54.)+spot(R.x-.55,28.)*.5;
  float front=max(0.,dot(n,normalize(vec3(.51,1.,.63))));
  color*=.42+.49*front+.49*k;
  color+=vec3(.76,.46,.14)*(.37*high+.54*pow(max(0.,dot(n,normalize(key+V))),19.));
 #elif PASS==2
  vec2 q=vec2(x,z);
  float shade=.5*lens(q-vec2(0.,4.105),vec2(.46,.74))
   +.47*lens(vec2(abs(x)-1.04,z-4.145),vec2(.4,.43))
   +.48*lens(q-vec2(0.,2.996),vec2(.4,.37))
   +.61*lens(vec2(abs(x)-1.49,z-.42),vec2(.74,.54))
   +.5*lens(vec2(abs(x)-2.73,z-.62),vec2(.42,.52))
   +.53*lens(q-vec2(0.,.655),vec2(.43,.54))
   +.54*lens(vec2(x+3.54,abs(z-4.11)-2.66),vec2(.63,1.06))
   +.45*lens(vec2(x+3.5,abs(z-4.11)-1.3),vec2(.45,.43))
   +.60*lens(q-vec2(3.89,3.72),vec2(.67,1.41));
  float edge=max(max(abs(x)-3.51,.54-z),z-7.36);
  color=oak(q+vec2(.565,.1))*(.41+day*.38)*vec3(1.,.97,.936);
  float rx=x+z*R.x/max(.08,-R.z);
  float streak=sun(rx*.97)*smoothstep(.04,.35,-R.z);
  color+=vec3(.24,.226,.191)*streak*day*(.47+patina*.47);
  color+=vec3(.049,.042,.019)*lens(q-vec2(.0,4.16),vec2(1.7,1.6));
  color*=(1.-.47*smoothstep(.06,.59,edge))*(1.-min(.81,shade));
 #elif PASS==3
  vec3 hit=p+R*z/max(.03,-R.z);
  vec2 coords=vec2(.5+hit.x*.097,.174+hit.y*.144);
  vec2 off=vec2(.5+.096*(z+R.z*abs((x+4.03)/max(.09,abs(R.x)))-3.69),.16+.144*(h+R.y*4.));
  vec3 across=p+R*(8.02/max(.1,abs(R.x)));
  vec2 west=vec2(.50-(across.z-4.25)*.112,.106+across.y*.146);
  vec3 warm=x>0.?texture2D(opposite,clamp(west,.027,.971)).rgb:texture2D(mantle,clamp(off,.027,.972)).rgb;
  float floorView=smoothstep(.13,1.,-across.y);
  vec2 board=p.xz-p.y*R.xz/min(R.y,-.05);
  warm=mix(warm,oak(board)*.78,floorView);
  warm=mix(warm,vec3(.88,.822,.713),smoothstep(4.39,5.29,across.y));
  vec3 sky=texture2D(windows,clamp(coords,.027,.97)).rgb;
  color=mix(warm,sky,1.-smoothstep(-.1,.39,across.z));
  color=color*vec3(.62,.68,.63)+vec3(.062,.076,.069);
  color+=vec3(.10,.09,.055)*spot(R.y-.39,160.);
 #elif PASS==4
  // Back-lit pleats, each cut from a 2020 flowered drop.
  vec2 uv=vec2(.241+.059*U.x,.19+.582*U.y);
  color=texture2D(windows,uv).rgb;
  color*=.84+.22*n.x+.42*max(n.z,0.)+.22*spot(h-2.04,.54);
  color+=vec3(.09,.055,.021)*smoothstep(.02,.65,U.x);
 #elif PASS==5
  float stripe=spot(U.x-.47,68.)+.64*spot(U.x-.86,160.);
  color=vec3(.615,.756,.729)+vec3(.48,.4,.25)*stripe+.077*sin(U.x*28.);
 #elif PASS==6
  vec3 bark=texture2D(grain,fract(vec2((x+z)*.94,h*1.46))).rgb;
  color=vec3(.365,.145,.052)*(.44+bark*.93)*(.56+max(0.,n.y)*.74);
  color+=vec3(.128,.073,.037)*spot(R.y-.14,61.);
 #elif PASS==7
  color=vec3(.28,.31,.30)+vec3(.56,.57,.54)*abs(dot(n,vec3(.47,.67,.53)));
  color+=pow(abs(dot(n,V)),19.)+spot(R.x-.35,65.);
 #endif
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
    })
  }
  return {
    wall: finish(0, 0xcccbb1),
    cream: finish(0, 0xf2e6cf),
    green: finish(0, 0x9faca0),
    shadow: finish(0, 0x67644d),
    gilt: finish(1, 0xd5a348),
    gold: finish(1, 0xf0c768),
    floor: finish(2, 0),
    mirror: finish(3, 0),
    curtain: finish(4, 0),
    window: finish(5, 0),
    wood: finish(6, 0),
    crystal: finish(7, 0),
    porcelain: finish(0, 0xfff4d4),
    flame: finish(0, 0xffefe0),
  }
}
