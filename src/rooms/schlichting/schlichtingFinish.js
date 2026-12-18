import * as T from 'three'
import { schlichtingOrigin } from './schlichting.js'

// Coordinate the illumination across the case returns, limestone and glazing.
// Reflection rays intersect the two ends and the opposite run of showcases.
export function schlichtingFinish(texture) {
  const origin = { value: new T.Vector3(schlichtingOrigin[0], 0, schlichtingOrigin[1]) }
  const plaster = { value: texture('/textures/plaster.jpg') },
    grain = { value: texture('/textures/oak.jpg') },
    leaf = { value: texture('/textures/gold.jpg') }
  function finish(color, kind = 0, photo = null) {
    return new T.ShaderMaterial({
      defines: { KIND: kind },
      transparent: kind === 5,
      depthWrite: kind !== 5,
      uniforms: {
        origin,
        plaster,
        grain,
        leaf,
        plate: { value: photo },
        tint: { value: new T.Color(color) },
      },
      vertexShader: `varying vec3 P,N,V;varying vec2 U;uniform vec3 origin;
    void main(){
     vec4 w=modelMatrix*vec4(position,1.);
     P=w.xyz-origin;N=normalize(mat3(modelMatrix)*normal);V=cameraPosition-w.xyz;
     U=uv;gl_Position=projectionMatrix*viewMatrix*w;
    }`,
      fragmentShader: `varying vec3 P,N,V;varying vec2 U;
    uniform vec3 tint;uniform sampler2D plaster,grain,leaf,plate;
    float sq(float x){return x*x;}
    float oval(vec2 x,vec2 r){vec2 d=x/r;return exp(-dot(d,d));}
    float span(float a,float w,float f){return 1.-smoothstep(w-f,w+f,abs(a));}
    void main(){
     vec3 v=normalize(V),n=normalize(N),r=reflect(-v,n);
     vec3 an=abs(n);
     vec2 t=an.y>.59?P.xz:vec2(an.z>.6?P.x:P.z,P.y);
     float g=texture2D(plaster,t*.63).r;
     float edges=smoothstep(1.12,1.36,abs(P.x));
     float az=abs(P.z-6.95);
     float luma=.65+.4*max(n.y,0.)+.24*n.z+.18*abs(n.x);
     float halo=exp(-.16*sq(az-6.4));
     vec3 c=tint;float a=1.;
    #if KIND==1
     // Honey-coloured recessed pools from the downlights on a moss silk lining.
     float corner=abs(U.x-.5)*2.;
     float h=U.y;
     float d=(P.z-.14)*2.63;
     float lighting=.56+.35*h+.64*pow(.5+.5*cos(d),2.)*exp(-sq((h-.72)*2.6));
     float hem=1.-.28*pow(corner,5.)-.26*pow(2.*h-1.,6.);
     if(P.x>2.&&P.z>7.1){
       hem*=1.-.52*oval(P.zy-vec2(9.446,.733),vec2(1.042,.64))
              -.22*oval(P.zy-vec2(9.08,1.425),vec2(.224,.31));
     }
     if(P.x< -2.&&P.z>4.5&&P.z<6.53){
       vec2 pair=abs(P.zy-vec2(5.483,2.125))-vec2(.264,.219);
       hem*=1.-.49*oval(pair,vec2(.121));
     }
     float weave=texture2D(grain,vec2(t.x*2.,t.y*.35)).g;
     c*=lighting*hem*(.91+.16*weave+.09*g);
     c+=vec3(.27,.189,.05)*pow(max(.0,cos(d)),8.)*exp(-sq((h-.935)*11.));
     if(P.x<0.&&P.z>4.5&&P.z<6.55){
       float light=oval(P.zy-vec2(5.74,1.88),vec2(.46,.84));
       c+=vec3(.26,.207,.052)*light;
       c*=1.-.42*oval(P.zy-vec2(5.77,1.185),vec2(.137,.139))
             -.35*oval(P.zy-vec2(5.5,1.53),vec2(.185,.177))
             -.4*oval(P.zy-vec2(5.61,1.445),vec2(.5,.028));
     }
    #elif KIND==2
     // Honed limestone, staggered joints and broad window reflections.
     vec2 uv=P.xz*vec2(1.09,.732);
     uv.x+=.5*mod(floor(uv.y),2.);
     vec2 seam=min(fract(uv),1.-fract(uv));
     vec2 aa=max(fwidth(uv),vec2(.00035));
     float grout=1.-min(smoothstep(.0,.0018+aa.x,seam.x),smoothstep(.0,.0011+aa.y,seam.y));
     float tile=fract(sin(dot(floor(uv),vec2(9.92,31.85)))*833.65);
     vec2 st=P.xz+vec2(tile,.4*tile);
     float cloud=texture2D(plaster,st*.43).g;
     float vein=sin(st.x*4.+st.y*3.+cloud*3.+g*.18);
     c*=.73+.08*tile+.1*cloud+.075*g-.046*pow(max(.0,vein),23.);
     c*=1.-.15*grout-.32*edges+.14*halo;
     vec3 ip=P+r*((r.z>0.?13.63:.22)-P.z)/(abs(r.z)<.001?.001:r.z);
     c+=vec3(.5,.568,.69)*oval(ip.xy-vec2(0.,1.89),vec2(1.6,2.8))*(.65+.36*cloud);
     c+=vec3(.065,.056,.038)*exp(-.7*sq(P.z-3.55));
     vec3 hit=P+r*(sign(r.x)*1.31-P.x)/(abs(r.x)<.001?.001:r.x);
     c=mix(c,vec3(.22,.24,.126),.36*span(hit.z-7.82,3.35,.6)*span(hit.y-1.71,1.32,.62));
    #elif KIND==3
     float gold=texture2D(leaf,t*1.34).r;
     c*=.69+.36*n.y+.42*gold+.14*n.z;
     c+=vec3(.93,.73,.32)*pow(max(.0,dot(r,normalize(vec3(.21,.94,.27)))),10.);
     c+=vec3(.58,.51,.39)*pow(max(.0,1.-abs(r.z)),22.);
    #elif KIND==4
     c*=texture2D(plate,U).rgb*(1.12+.135*n.y+.11*abs(n.x));
    #elif KIND==5
     vec3 h=P+r*((sign(r.x)*1.325-P.x)/max(.04,abs(r.x))*sign(r.x));
     float panel=span(h.z-7.8,3.42,.08)*span(h.y-1.894,1.39,.072);
     c=mix(vec3(.48,.46,.416),vec3(.106,.158,.066),panel);
     c+=vec3(.49,.48,.42)*span(h.y-3.29,.027,.03);
     float col=span(h.z-7.19,.072,.065)+span(h.z-6.54,.042,.04);
     c+=vec3(.3,.32,.33)*col;
     vec3 pane=P+r*((r.z>0.?13.63:.22)-P.z)/max(.001,abs(r.z))*sign(r.z);
     float win=span(pane.x,1.05,.033)*span(pane.y-1.89,1.365,.03);
     float mull=span(pane.x,.028,.019)+span(abs(pane.y-2.)-.64,.022,.017);
     c=mix(c,vec3(.8,.89,1.)*(1.-.52*min(1.,mull)),win);
     a=.045+.13*win+.19*pow(1.-abs(dot(v,n)),3.);
    #elif KIND==6
     float fibres=texture2D(grain,t*.81).r;
     c*=luma*(.43+.91*fibres);
     c+=vec3(.13,.096,.055)*pow(1.-abs(dot(v,n)),4.);
    #elif KIND==7
     c*=.98+.15*n.y+.085*abs(n.x);
     c+=vec3(.15,.16,.17)*pow(max(0.,dot(r,normalize(vec3(.52,.77,.38)))),15.);
    #else
     float band=exp(-sq((P.y-3.353)/.455));
     float spot=pow(.5+.5*cos(P.z*2.63),6.);
     c*=luma*(.893+.157*g)*(.79+.26*halo+.22*band*spot);
     c*=1.-.27*exp(-P.y*4.)-.19*exp(-abs(P.y-4.23)*5.);
    #endif
     gl_FragColor=vec4(c,a);
     #include <colorspace_fragment>
    }`,
    })
  }
  return {
    plaster: finish(0xe5dfd4),
    ivory: finish(0xfffbee),
    shade: finish(0xa79d90),
    moss: finish(0x7b874b, 1),
    silk: finish(0x899661, 1),
    floor: finish(0xe6dbce, 2),
    gold: finish(0xc18b36, 3),
    bronze: finish(0x765023, 3),
    glass: finish(0xffffff, 5),
    wood: finish(0x764427, 6),
    dark: finish(0x271c19, 6),
    china: finish(0xf9f1da, 7),
    blue: finish(0x2398ab, 7),
    photo: (url, color = 0xffffff) => finish(color, 4, texture(url)),
  }
}
