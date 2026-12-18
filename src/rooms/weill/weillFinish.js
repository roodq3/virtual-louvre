import * as T from 'three'
import { weillOrigin } from './weill.js'

// Work in the east wall frame after batching, so a floor shadow stays
// anchored to the object as the visitor walks past it.
const vertex = `
uniform vec3 base;
varying vec3 P,N;
varying vec2 U;
vec3 localDir(vec3 w){return vec3(w.z,w.y,-w.x);}
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  P=localDir(world.xyz-base);
  N=localDir(mat3(modelMatrix)*normal);
  U=uv;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const fragment = `
uniform vec3 base,tint;
uniform sampler2D image,grain;
varying vec3 P,N;
varying vec2 U;
float gaussian(vec2 p){return exp(-dot(p,p));}
float edge(float x,float s){return 1.-exp(-abs(x)*s);}
float softBox(vec2 p,vec2 r,float size){return gaussian(max(abs(p)-r,vec2(0.))/size);}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 wood(vec2 p){
  vec2 cell=floor(p), st=fract(p)-.5;
  vec2 q=abs(st);
  float border=max(q.x,q.y);
  float axis=step(q.y,q.x);
  vec2 diag=vec2(st.x+st.y,st.x-st.y)*3.6;
  vec2 id=floor(diag+.5);
  vec2 d=abs(fract(diag+.5)-.5);
  float lattice=max(d.x,d.y);
  float seam=smoothstep(.475,.498,lattice);
  if(lattice>.39){
    axis=step(d.y,d.x);
    st=diag*.17;
    seam+=1.-smoothstep(.39,.406,lattice);
  }else axis=mod(id.x+id.y,2.);
  if(border>.414){
    seam=smoothstep(.495,.50,border)+1.-smoothstep(.414,.42,border);
    axis=step(q.y,q.x);
    id=vec2(axis,1.);
  }
  vec2 tex=mix(st,st.yx,axis);
  vec3 oak=texture2D(image,tex*vec2(.94,2.25)+hash(cell+id)).rgb;
  return oak*(.82+.29*hash(id*1.722+cell))*(1.-.48*seam);
}
void main(){
  vec3 cam=cameraPosition-base;
  vec3 v=normalize(vec3(cam.z,cam.y,-cam.x)-P);
  vec3 n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  vec3 lounge=normalize(vec3(-1.2,3.43,2.6)-P);
  vec3 door=normalize(vec3(-2.17,2.35,-.25)-P);
  vec3 r=reflect(-v,n);
  vec2 uv=abs(n.y)>.72?P.xz:(abs(n.z)>.69?P.xy:P.zy);
  float g=texture2D(grain,uv*.78).r;
  float sheen=pow(1.-max(dot(n,v),0.),4.);
  float l=.57+.31*max(dot(lounge,n),0.)+.13*max(dot(n,door),0.)+.12*max(n.y,0.)+.08*max(n.z,0.);
  l+=.13*gaussian((P.xy-vec2(0.,2.14))*vec2(.748,.63));
  float side=3.585-abs(P.x);
  float floorY=P.y-.03;
  float contact=(.73+.27*edge(floorY,4.8))*(.80+.2*edge(side,4.3));
  vec3 c=tint;
  #if KIND==1
    float h=.18+.55*smoothstep(-.4,.31,r.y)+1.7*pow(max(0.,dot(r,lounge)),25.);
    h+=1.36*pow(max(0.,dot(r,door)),15.)+.88*pow(max(0.,1.-abs(.19+r.y)),12.);
    h+=.65*pow(max(0.,1.-abs(r.x-.4)),8.);
    c=c*(.72+.52*g)*h+vec3(.41,.33,.16)*sheen;
  #elif KIND==2
    c*=texture2D(image,U).rgb;
    l=.71+.31*l;
  #elif KIND==3
    vec2 p=P.xz;
    vec2 a=vec2(abs(p.x),p.y);
    c*=wood((p+vec2(.66,.18))*.857);
    float occ=.68*softBox(p-vec2(0.,.32),vec2(.705,.195),.25);
    occ+=.69*softBox(a-vec2(1.047,.315),vec2(.21,.19),.136);
    occ+=.64*softBox(a-vec2(3.26,.32),vec2(.246),.17);
    vec2 desk=p-vec2(1.86,1.45);
    occ+=.54*softBox(desk,vec2(.254,.55),.30);
    occ+=.41*gaussian((p-vec2(2.664,.669))/.239);
    occ+=.55*gaussian((abs(desk)-vec2(.27,.57))/.066);
    float pool=gaussian((p-vec2(-1.4,1.32))*vec2(.78,.63));
    c*=(1.-clamp(occ,0.,.88))*(.66+.34*edge(side,6.))*(.59+.41*edge(P.z,6.))*(.87+.48*pool);
    c+=vec3(.24,.218,.178)*gaussian(vec2((r.x+.39)*2.7,(r.z+.858)*5.))*(.54+.45*g);
    c+=vec3(.032,.039,.037)*pow(1.-max(v.y,0.),1.4);
    contact=1.;
  #elif KIND==4
    c*=.82+.31*g+.036*sin(442.*uv.x)+.026*sin(495.*uv.y);
    l*=.76+.29*edge(P.z,5.);
    l*=.73+.27*edge(P.y-4.36,4.);
    l+=.15*gaussian((P.xy-vec2(-2.46,2.25))*vec2(.96,.61));
    c+=vec3(.015,.016,.009)*hash(floor(uv*215.));
    if(P.z<.10){
      l*=1.-.43*softBox(P.xy-vec2(.025,2.396),vec2(.661,.81),.047);
      l*=1.-.34*gaussian((vec2(abs(P.x),P.y)-vec2(1.096,1.831))*vec2(6.,1.4));
      l*=1.-.39*softBox(P.xy-vec2(.035,.58),vec2(.756,.41),.235);
      l+=.20*gaussian(vec2((abs(P.x)-1.04)*3.2,(P.y-2.61)*3.1));
    }
    if(side<.13)l*=1.-.6*softBox(P.zy-vec2(1.91,2.09),vec2(.19,.2),.17);
  #elif KIND==5
    float vein=sin(7.5*uv.x+11.*uv.y+g*6.4);
    c*=.83+.28*g-.094*pow(abs(vein),7.);
    if(abs(P.y-1.)<.002 && P.z<.65 && abs(P.x)<.765) {
      l*=1.-.72*softBox(P.xz-vec2(.009,.367),vec2(.167,.129),.078);
      l*=1.-.61*gaussian(vec2(abs(P.x)-.458,P.z-.371)/.124);
    }
    c+=vec3(.08,.073,.061)*pow(max(dot(r,lounge),0.),9.);
  #elif KIND==6
    c*=.75+.42*g;
    c+=vec3(.172,.155,.11)*(.75*pow(max(dot(r,lounge),0.),9.)+sheen);
    c+=vec3(.12,.13,.122)*pow(max(dot(r,door),0.),11.);
  #elif KIND==7
    c=texture2D(image,U).rgb*tint;
    l=.70+.38*l;
  #elif KIND==8
    c=tint+vec3(.22);
    contact=1.;l=1.;
  #else
    c*=.87+.23*g;
  #endif
  c*=l*contact;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`
const base = new T.Vector3(weillOrigin[0], 0, weillOrigin[1])
export function weillFinish(texture) {
  const plaster = texture('/textures/plaster.jpg')
  function finish(color, kind = 0, map = plaster) {
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      defines: { KIND: kind },
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        image: { value: map },
        grain: { value: plaster },
        tint: { value: new T.Color(color) },
        base: { value: base },
      },
    })
  }
  return {
    gold: finish(0xf8c266, 1),
    bronze: finish(0xac7439, 1),
    silver: finish(0xd8d7c5, 1),
    sea: finish(0x548881, 4),
    wall: finish(0x5f6e63),
    blue: finish(0xaac1cd),
    recessed: finish(0x809da9),
    pearl: finish(0xf3e9d5),
    stone: finish(0xe1d8c6, 5),
    marble: finish(0xf3eddf, 5),
    dark: finish(0x211921, 6),
    red: finish(0x573637, 5),
    green: finish(0x373e32, 6),
    celadon: finish(0xa0c9cb, 6),
    navy: finish(0x273e66, 6),
    light: finish(0xffeabe, 8),
    plaster: finish(0xeadccb),
    parquet: finish(0xdeaa84, 3, texture('/textures/oak.jpg')),
    plate: (path, tint = 0xffffff, kind = 2) => finish(tint, kind, texture(path, 1800)),
  }
}
