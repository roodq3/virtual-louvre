import * as T from 'three'
import { athenaOrigin } from './athena.js'

// Mirror interior patches of the dated room photograph at tile boundaries.
// The floor uses a reflected ray to the south windows and lighting tracks,
// keeping their highlights in perspective as the camera moves.
export function athenaFinish(tex, layer) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [layer]: 1 },
    uniforms: {
      station: { value: new T.Vector2(...athenaOrigin) },
      grain: { value: tex('/textures/plaster.jpg') },
      plate: { value: tex('/rooms/athena344.jpg', 2200) },
    },
    vertexShader: `
    varying vec3 p, N, V;
    uniform vec2 station;
    void main(){
      vec3 w=(modelMatrix*vec4(position,1.)).xyz;
      p=vec3(w.x-station.x,w.y,w.z-station.y);
      N=mat3(modelMatrix)*normal;
      V=cameraPosition-w;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 p,N,V;
    uniform sampler2D plate,grain;
    float sq(float a){return a*a;}
    vec2 tile(vec2 t){return 1.-abs(2.*fract(t*.5)-1.);}
    float band(float x,float w,float f){return 1.-smoothstep(w-f,w+f,abs(x));}
    float cycles(float x,float w){return (fract(x/w)-.5)*w;}
    vec3 stonePhoto(vec2 pixel){return texture2D(plate, vec2(pixel.x/1200.,1.-pixel.y/800.)).rgb;}
    float baseShadow(vec2 t,vec2 r) {
      vec2 d=abs(t)-r;
      return .57*exp(-11.*length(max(d,0.)))+.216*exp(-3.4*length(max(d,0.)));
    }
    void main(){
      vec3 n=normalize(N),v=normalize(V);
      vec2 a=abs(n.y)>.63?p.xz:vec2(abs(n.x)>.61?p.z:p.x,p.y);
      vec2 g=texture2D(grain,a*.684).rg;
      vec3 red=stonePhoto(vec2(72.,177.)+tile(a*vec2(1.49,.34)+.16*g)*vec2(71.,267.));
      vec3 fleck=stonePhoto(vec2(73.,467.)+tile(a*vec2(1.92,2.07)+g*.565)*vec2(70.,55.));
      float bay=cycles(p.x,3.525);
      float sun=.5+.5*cos(1.78245*bay);
      float light=.76+.20*sun+.16*smoothstep(-4.,4.,p.z);
      vec3 pearl=vec3(.66,.542,.402)*(.77+.308*g.r)+red*.057;
      vec3 col;
      #ifdef RED
        col=mix(red,vec3(.292,.148,.093),.245)*(.91+.17*g.g);
        col*=.54+.37*smoothstep(-3.,5.,p.z)+.24*max(0.,n.z);
        if(p.y<.811)col=fleck*.78+vec3(.023,.031,.043);
        if(p.y<.144)col=vec3(.028,.023,.021)+.08*red;
        col*=light*(.61+.39*smoothstep(.02,1.58,p.y))*(1.-.53*smoothstep(3.26,4.,p.y));
        col+=.068*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.23,.53,.85)))),6.);
      #endif
      #ifdef PALE
        col=pearl*(.67+.183*sun+.08*n.z)*(.64+.36*smoothstep(.04,1.56,p.y));
        if(p.y<.167)col=fleck*.23;
        col*=1.-.39*smoothstep(3.53,4.03,p.y);
      #endif
      #ifdef VAULT
        vec2 cut=abs(fract(vec2(p.x*.73,(p.z+p.y*.712)*1.22))-.5);
        float seam=.068*smoothstep(.489,.501,max(cut.x,cut.y));
        float rim=exp(-sq((p.y-5.04)*.87));
        float bounce=.66+.23*sun+.21*rim+.13*n.y+.17*smoothstep(2.3,4.5,p.z);
        col=(pearl*.87+vec3(.087,.059,.028))*bounce*(1.-seam);
        col+=vec3(.35,.218,.085)*rim*sun;
      #endif
      #ifdef DECK
        col=mix(pearl,vec3(.33,.193,.091)+fleck*.53,.45);
        col*=light*(.57+.53*max(n.y,0.)+.096*n.z+.19*n.x);
        col*=.61+.39*smoothstep(.021,.22,p.y);
        if(p.y<.174)col*=.72;
        if(n.y>.7){
          float ao=baseShadow(p.xz-vec2(-8.18,-.03),vec2(.29,.332))
           +baseShadow(p.xz-vec2(-7.76,1.54),vec2(.307,.227))
           +baseShadow(p.xz-vec2(-8.31,.89),vec2(.12,.133))
           +baseShadow(p.xz-vec2(-7.45,-1.34),vec2(.277,.218))
           +baseShadow(p.xz-vec2(-9.,-1.52),vec2(.387,.33))
           +baseShadow(p.xz-vec2(-16.15,-4.49),vec2(.6,.314));
          col*=1.-min(ao,.81);
        }
      #endif
      #ifdef PAVING
        vec2 q=p.xz;
        vec2 grid=fract((q+vec2(.495,.61))/1.22)-.5;
        float edge=max(abs(grid.x),abs(grid.y));
        float blur=clamp(length(fwidth(q))*.56,.001,.061);
        float panel=1.-smoothstep(.401-blur,.401+blur,edge);
        float lozenge=1.-smoothstep(.407-blur,.407+blur,abs(grid.x)+abs(grid.y));
        float veins=texture2D(grain,q*.26+.163*g).g;
        vec3 ivory=vec3(.568,.487,.391);
        vec3 sand=vec3(.397,.275,.177);
        col=mix(ivory,mix(sand,ivory*.91,lozenge),panel);
        col*=.827+.142*g.r+.19*veins;
        float accent=max(band(abs(q.y)-3.695,.116,blur),band(cycles(q.x+10.575,21.15),.102,blur));
        col=mix(col,.38*red+.072,accent);
        col*=1.-.107*smoothstep(.492-blur,.5,edge);
        float wash=.57+.164*sun+.296*smoothstep(-3.,5.,p.z);
        col*=wash*(1.-.38*smoothstep(3.87,5.11,abs(q.y)));
        vec3 ray=reflect(-v,vec3(.018*(g.r-.5),1.,.019*(g.y-.5)));
        vec2 slope=ray.xz/max(.042,ray.y);
        float t=(4.95-p.z)/max(.061,ray.z);
        float wallX=p.x+t*ray.x;
        float w=cycles(wallX,3.525);
        float windows=band(w,1.05,.33)*band(t*ray.y-3.,2.5,.95)*smoothstep(.15,.52,ray.z);
        float fres=pow(1.-abs(v.y),3.);
        vec2 high=q+7.15*slope;
        float rail=band(abs(high.y)-2.56,.064,.172);
        float cone=exp(-sq((abs(q.y)-2.4)*.72)-sq(cycles(q.x,3.525)*1.23));
        col+=vec3(.093,.061,.022)*cone+.027*sun*vec3(.91,.735,.52);
        col+=rail*vec3(.24,.172,.107)*(.56+.44*cos(4.5*high.x));
        col=mix(col,.114+.31*red+windows*vec3(.85,.87,.94),(.109+.37*fres)*(.82+.26*veins));
        float shadow=baseShadow(q-vec2(-8.59,0.),vec2(1.497,2.18))
          +baseShadow(q-vec2(-16.15,-4.47),vec2(.88,.53));
        float soft=exp(-sq((p.x+8.84)/1.874)-sq((p.z+1.47)/1.87));
        col*=1.-min(.92,shadow+.243*soft);
      #endif
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  })
}
