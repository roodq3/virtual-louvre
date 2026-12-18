import * as T from 'three'
import { melosOrigin } from './melos.js'

// AD100424. Coordinates in the full 2200 by 1647 plate. Sample the exposed
// stone only. A second scaled lookup breaks the repeat at the slab joints.
export function melosFinish(tex, layer) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [layer]: 1 },
    uniforms: {
      origin: { value: new T.Vector2(...melosOrigin) },
      roomPhoto: { value: tex('/rooms/melos345.jpg', 2200) },
      grain: { value: tex('/textures/plaster.jpg') },
    },
    vertexShader: `
    uniform vec2 origin;
    varying vec3 p,N,V;
    void main(){
      vec3 w=(modelMatrix*vec4(position,1.)).xyz;
      p=vec3(w.x-origin.x,w.y,w.z-origin.y);
      V=cameraPosition-w;
      N=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 p,N,V;
    uniform sampler2D grain,roomPhoto;
    float sq(float x){return x*x;}
    float span(float x,float r,float feather){return 1.-smoothstep(r-feather,r+feather,abs(x));}
    vec2 mirrorTile(vec2 uv){return 1.-abs(fract(.5*uv)*2.-1.);}
    vec3 plate(vec2 xy){return texture2D(roomPhoto,vec2(xy.x/2200.,1.-xy.y/1647.)).rgb;}
    float falloff(vec2 a,vec2 b){vec2 d=max(abs(a)-b,vec2(0.));return .51*exp(-length(d)*12.)+.32*exp(-length(d)*2.81);}
    void main(){
      vec3 n=normalize(N),v=normalize(V);
      vec2 q=p.xz;
      vec2 uv=abs(n.y)>.61?q:vec2(abs(n.x)>.54?p.z:p.x,p.y);
      vec2 g=texture2D(grain,uv*.683).rg;
      vec2 s=uv+.051*(g-.48);
      s+=.069*sin(uv.yx*3.255+2.63*g);
      vec2 a=mat2(.9397,.342,-.342,.9397)*s;
      float balance=smoothstep(.24,.85,texture2D(grain,.178*uv).r);
      
      vec3 slab=plate(vec2(842.,614.)+vec2(175.,388.)*mirrorTile(s*vec2(.632,.312)+.178));
      vec3 other=plate(vec2(1170.,619.)+vec2(185.,397.)*mirrorTile(a*vec2(.67,.278)+1.343));
      vec3 fleck=plate(vec2(493.,1042.)+vec2(249.,49.)*mirrorTile(s*vec2(.45,2.19)));
      vec3 red=1.3*mix(slab,other,.178+.59*balance)+vec3(.022,.009,.004);
      float day=smoothstep(-5.,6.37,p.z);
      float spot=.5+.5*cos(1.151*(p.x+.29));
      vec3 col=vec3(0.);
      #ifdef WALL
       float wallLight=.655+.42*day+.237*spot+.175*max(n.z,0.);
       float occlusion=.54+.46*smoothstep(.03,1.59,p.y);
       float overhang=(1.-.52*span(max(0.,2.7-abs(p.z)),.028,.137)*exp(-sq(4.0*(3.923-p.y)))) ;
       if(p.y<.907 && (p.x> -5.91 || abs(p.z)>2.697))red=fleck*.923+vec3(.037,.033,.029);
       if(p.y<.175 && (p.x> -5.91 || abs(p.z)>2.697))red=red*.15;
       float nook=span(abs(p.z)-4.56,.591,.061)*span(p.y-2.175,1.17,.052)*smoothstep(5.58,6.02,-p.x);
       col=red*wallLight*occlusion*overhang*(1.-.64*nook)*(.871+.22*g.r);
       float gloss=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.19,.29,.94)))),6.);
       col+=vec3(.102,.093,.088)*gloss*(.57+g.g);
       col*=.78+.22*smoothstep(0.,.36,abs(abs(p.z)-2.681)+max(0.,p.x+5.74));
      #endif
      #ifdef STONE
       vec2 t=vec2(p.x,p.z+p.y*.6);
       if(abs(n.x)>.53)t=vec2(p.z,p.y);
       if(abs(n.z)>.74)t=vec2(p.x,p.y);
       t*=vec2(1.173,2.51);
       t.x+=.52*mod(floor(t.y),2.);
       vec2 cell=abs(fract(t)-.5);
       float joints=smoothstep(.488,.501,max(cell.x,cell.y));
       float archLight=exp(-sq((p.y-4.67)*1.156))*smoothstep(1.51,5.89,abs(p.z));
       float variation=.046*sin(dot(floor(t),vec2(27.36,51.512)));
       vec3 stone=vec3(.543,.409,.285)*(.852+.223*g.g+variation-.135*joints);
       col=stone*(.595+.207*day+.136*spot+.23*smoothstep(-6.,-.52,p.x));
       col+=vec3(.46,.285,.145)*archLight*(.459+.61*spot);
       col*=.72+.28*smoothstep(.028,.53,p.y-4.47);
      #endif
      #ifdef PLINTH
       vec3 obsidian=plate(vec2(1038.,1058.)+mirrorTile((s+vec2(.391,.074))*vec2(1.21,1.83))*vec2(132.,93.));
       float low=smoothstep(.056,.32,p.y);
       col=(.043+obsidian*1.38)*(.732+.347*n.z+.263*n.y)*(.422+.578*low);
       if(p.y<.224)col*=.316;
       if(abs(p.z)>1.)col=(.13+fleck*.5)*(.643+.23*n.y+.109*n.x);
       if(n.y>.5 && abs(p.z)>1.)col*=1.-max(falloff(q-vec2(-4.53,5.52),vec2(.243,.167)),falloff(q-vec2(-3.7,5.60),vec2(.137)));
      #endif
      #ifdef FLOOR
       float aa=clamp(.38*length(fwidth(q)),.002,.045);
       vec2 tile=abs(fract(q/1.49+.5)-.5);
       float edge=max(tile.x,tile.y);
       float joint=smoothstep(.493-aa,.5,edge);
       float diamond=span(tile.x+tile.y,.392,aa);
       vec3 milk=vec3(.603,.527,.455);
       vec3 sand=vec3(.436,.321,.243);
       vec3 paving=mix(milk,mix(sand,.92*milk,diamond),span(edge,.397,aa));
       float inset=max(abs(q.x)-2.257,abs(q.y)-2.177);
       col=mix(paving,red*.653+vec3(.03,.024,.036),span(max(inset,0.),.011,aa));
       if(abs(q.y)>5.288)col=mix(col,fleck,.482);
       col*=.67+.271*day+.096*spot;
       col*=.91+.143*g.g-.158*joint;
       vec3 reflected=reflect(-v,normalize(vec3(.032*(g.x-.45),1.,.032*(g.y-.45))));
       float sw=(6.31-p.z)/max(.015,reflected.z);
       float wallX=p.x+sw*reflected.x;
       float pane=span(fract((wallX+.29)/5.46+.5)-.5,.292,.105)*span(sw*reflected.y-2.78,2.19,.81)*smoothstep(.07,.35,reflected.z);
       float fres=pow(1.-abs(v.y),3.);
       float rear=(-6.14-p.x)/min(-.028,reflected.x);
       float mirrorBase=span(p.z+reflected.z*rear,5.889,.732)*span(reflected.y*rear-2.11,2.34,.63)*step(reflected.x,-.03);
       vec3 tint=mix(vec3(.36,.306,.268),red*.79,mirrorBase);
       col=mix(col,tint+vec3(.786,.849,.943)*pane,(.082+.462*fres)*(.78+.279*g.g));
       float ao=falloff(q,vec2(.447,.455))+falloff(q-vec2(-4.11,5.48),vec2(.976,.536));
       vec2 foot=q+vec2(.29,.907);
       float footShadow=exp(-sq(foot.x/.81)-sq(foot.y/1.33));
       col*=1.-min(.876,ao+.337*footShadow);
       col*=1.-.41*exp(-3.*max(0.,min(5.95+p.x,5.97-abs(p.z))));
      #endif
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  })
}
