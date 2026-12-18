import * as T from 'three'
import { piranesiOrigin, floor616 } from './piranesi.js'

// Register all lighting in the same room coordinate system, including
// objects streamed after arrival. Wall, floor and mirrors share the bays.
export function piranesiFinish(texture) {
  const uniform = {
    offset616: { value: new T.Vector3(piranesiOrigin[0], floor616, piranesiOrigin[1]) },
    plaster: { value: texture('/textures/plaster.jpg') },
    leaf: { value: texture('/textures/gold.jpg') },
    room: { value: texture('/rooms/291804.jpg', 950) },
  }
  function finish(pass, tint) {
    return new T.ShaderMaterial({
      defines: { PASS: pass },
      uniforms: { ...uniform, tint: { value: new T.Color(tint) } },
      vertexShader: `varying vec3 P,N;varying vec2 U;
 uniform vec3 offset616;
 void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 P=wp.xyz-offset616;N=mat3(modelMatrix)*normal;U=uv;
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
      fragmentShader: `varying vec3 P,N;varying vec2 U;
 uniform vec3 offset616,tint;
 uniform sampler2D plaster,leaf,room;
 float bell(float v,float k){return exp(-v*v*k);}
 float shade(vec2 p,vec2 d){p/=d;return exp(-dot(p,p));}
 float rand(vec2 p){return fract(sin(dot(mod(p,97.),vec2(5.19,91.87)))*1362.77);}
 float windowX(float x){return min(abs(x),abs(abs(x)-5.9));}
 vec3 redStone(vec2 uv){
  // Repeating fold avoids seams on the small rectified porphyry sample
  // on the west face of the Mars plinth, Eric Sander's room view.
  vec2 f=abs(fract(uv*.5)*2.-1.);
  return texture2D(room,vec2(.432,.049)+vec2(.11,.243)*f).rgb;
 }
 void main(){
 float x=P.x,y=P.y,z=P.z;
 vec3 Nn=normalize(N),V=normalize(cameraPosition-offset616-P),R=reflect(-V,Nn);
 float w=windowX(x);
 vec2 st=vec2(x+z,y+.29*z);
 float p=texture2D(plaster,fract(st*.46)).r;
 vec3 L=normalize(vec3(clamp(-x,-1.,1.),3.8-y,-z-.41));
 float sky=exp(-.255*max(0.,z))*(.4+.8*bell(w,.68));
 float edge=min(min(7.31-abs(x),8.22-z),z);
 float ao=1.-.41*exp(-3.6*max(y,0.))-.21*bell(y-5.67,7.);
 float key=.62+.36*max(0.,dot(Nn,L))+.4*max(Nn.y,0.)+.38*sky;
 float spot=bell(y-2.4,.34)*(.3+.7*pow(.5+.5*cos((x+z)*2.15),2.));
 vec3 c=tint*key;
 #if PASS==0
  float corner=max(max(0.,7.31-abs(x)),min(z,8.22-z));
  c*=ao*(.92+.22*p)*(1.-.23*exp(-max(0.,corner)*3.4));
  c+=tint*(.34*spot+.18*max(Nn.y,0.));
  c+=vec3(.072,.058,.049)*bell(y-5.19,6.)*pow(.5+.5*cos((x+z)*3.25),7.);
 #elif PASS==1
  // Warm highlights from the cornice tracks, cold ones from the windows.
  float glint=bell(R.y-.44,24.)+bell(R.y+.27,86.)*.34;
  float rim=pow(1.-abs(dot(V,Nn)),3.);
  float patina=texture2D(leaf,fract(st*2.42)).r;
  c*= (.32+.46*key+.57*Nn.y+.57*patina)*(.63+.5*glint);
  c+=mix(vec3(.57,.72,.79),tint,.56)*(.48*rim+1.3*glint)*(.45+.55*abs(R.z));
 #elif PASS==2
  // Alternate bookmatched slabs on a diagonal grid. Use room-space
  // intersections to keep reflected window reveals fixed during movement.
  vec2 d=vec2(x+z,z-x)/.63;
  vec2 tile=floor(d),f=fract(d)-.5;
  float id=rand(tile),white=mod(tile.x+tile.y,2.);
  vec3 veins=redStone((id>.5?f.yx:f)*.71+id*5.36);
  c=mix(vec3(.099,.048,.041)+veins*.91,vec3(.61,.57,.518)+veins*.26,white)*(.82+.26*id);
  float joint=.5-max(abs(f.x),abs(f.y));
  c*=.59+.41*smoothstep(.0,.011+min(.05,fwidth(d.x)*.51),joint);
  float aoFloor=1.-.47*exp(-3.*max(edge,0.));
  aoFloor*=1.-.73*shade(P.xz-vec2(-3.97,4.34),vec2(1.055,1.01))-.69*shade(P.xz-vec2(0.,1.),vec2(.81,1.23));
  aoFloor*=1.-.45*shade(vec2(abs(x)-3.91,z-7.65),vec2(1.8,.76))-.47*shade(vec2(abs(x)-3.55,z-.53),vec2(1.54,.73));
  aoFloor*=1.-.49*shade(vec2(7.08-abs(x),z-2.83),vec2(.57,2.53));
  vec3 reflection=P-R*z/min(-.01,R.z);
  float rx=reflection.x,ry=reflection.y;
  float blur=.11+.064*z+.11*id;
  float bay=1.-smoothstep(1.-blur,1.+blur,windowX(rx));
  float pane=bay*(1.-smoothstep(2.46-blur,2.46+blur,abs(ry-2.81)))*step(.0,-R.z);
  pane*=1.-.8*bell(rx,.91)*bell(ry-1.79,.74);
  float fresnel=pow(1.-abs(V.y),3.);
  c=(c*(.64+.53*sky+.13*bell(x,1.))+
    vec3(.86,.91,1.)*(pane*(.15+.44*fresnel)+.071*sky)+.061*fresnel)*aoFloor;
 #elif PASS==3
  c=redStone(vec2((x+z)*.81,y-z*.19))*(.58+.91*key)+vec3(.018,.009,.006);
  c+=.071*bell(R.y-.54,23.)*abs(R.z);
 #elif PASS==4
  // Deep embrasure, leaded casements and sunlight behind the linen.
  vec2 f=abs(fract(U*vec2(4.,6.))-.5);
  float bar=smoothstep(.476,.5,max(f.x,f.y));
  c=mix(vec3(1.07,1.104,1.15),vec3(.71,.783,.872),bar);
  c*=.83+.23*smoothstep(.0,.11,min(U.x,1.-U.x));
  c*=1.-.26*smoothstep(.83,.998,U.y);
 #elif PASS==5
  float ridge=.5+.5*Nn.y;
  c=tint*(.59+.6*ridge+.21*sky)*(.93+.19*p);
  c+=.135*pow(max(.0,Nn.z),5.);
 #elif PASS==6
  vec3 wall=P+R*(8.22-z)/max(.015,R.z);
  vec2 uv=vec2(.618+.023*clamp(wall.x,-7.,7.),.77-.071*clamp(wall.y,.0,5.));
  c=texture2D(room,uv).rgb*vec3(.74,.79,.76)+vec3(.065,.077,.072);
  c+=.14*bell(R.y-.58,7.);
 #else
  c*=.74+.32*p+.24*Nn.y;
  c+=vec3(.754,.84,.96)*(.085+.54*sky)*bell(R.z+.89,10.)*bell(R.y-.3,11.);
  c+=.04*bell(R.y-.47,44.);
 #endif
 gl_FragColor=vec4(max(vec3(.0),c),1.);
 #include <colorspace_fragment>
 }`,
    })
  }
  return {
    wall: finish(0, 0xd1aaa2),
    cream: finish(0, 0xf3e7d4),
    shade: finish(0, 0xbeb19e),
    stone: finish(7, 0xe6decb),
    floor: finish(2, 0),
    red: finish(3, 0),
    gold: finish(1, 0xdba440),
    brass: finish(1, 0x97713b),
    bronze: finish(7, 0x312f2c),
    dark: finish(7, 0x352421),
    green: finish(7, 0x1f3932),
    jade: finish(7, 0x86a98b),
    glass: finish(4, 0),
    silk: finish(5, 0xffebc8),
    mirror: finish(6, 0),
  }
}
