import * as T from 'three'
import { etruriaOrigin, cases, board, table } from './etruria.js'
// Skylight, grazing light on the lime wash and specular tracks from the
// three shuttered south bays. The low contact term follows the cabinet feet.
export function etruriaFinish(texture, pass) {
  const shadows = [
    ...cases.map(
      ([, x, z, a, w, d]) =>
        new T.Vector4(x, z, ...(Math.abs(a) === Math.PI / 2 ? [d / 2, w / 2] : [w / 2, d / 2])),
    ),
    new T.Vector4(board[0], board[1], board[2] / 2, 0.13),
    ...[-1, 1].map((t) => new T.Vector4(table[0] + t * 1.947, table[1], 0.085, 0.639)),
  ]
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: pass === 'GALLERY_GLASS',
    depthWrite: pass !== 'GALLERY_GLASS',
    defines: { [pass]: 1, FOOTPRINTS: shadows.length },
    uniforms: {
      origin: { value: new T.Vector3(etruriaOrigin[0], 0, etruriaOrigin[1]) },
      oak: { value: texture('/textures/oak.jpg') },
      lime: { value: texture('/textures/plaster.jpg') },
      gold: { value: texture('/textures/gold.jpg') },
      feet: { value: shadows },
    },
    vertexShader: `uniform vec3 origin;varying vec3 p,n,v;
 void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz-origin;n=mat3(modelMatrix)*normal;v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D oak,lime,gold;uniform vec4 feet[FOOTPRINTS];
 varying vec3 p,n,v;
 float sq(float x){return x*x;}
 float bell(vec2 d){return exp(-dot(d,d));}
 float boxLight(vec2 v,vec2 size,float k){return bell(max(abs(v)-size,vec2(0.))/k);}
 float edge(float v,float width){float b=fwidth(v)+.0001;return (1.-smoothstep(width,width+.55*b,abs(v)))*min(1.,1.85*width/b);}
 float bays(vec2 xy, float k){float x=abs(xy.x-6.63);return boxLight(vec2(min(x,abs(x-4.576)),xy.y-3.),vec2(1.03,2.66),k);}
 void main(){
 vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N),col;
 vec2 st=abs(N.y)>.7?p.xz:vec2(abs(N.x)>.7?p.z:p.x,p.y);
 vec2 c=p.xz-vec2(6.63,9.36),wall=vec2(6.63,9.36)-abs(c);
 float ambient=.74+.26*smoothstep(0.,1.,max(wall.x,wall.y));
 float wash=texture2D(lime,st*.41).r;
 float sky=bell(c/vec2(6.,7.8));
 float sun=bays(vec2(p.x,3.),1.6)*exp(-max(0.,18.72-p.z)*.195);
 float ao=.63+.37*smoothstep(0.,1.1,p.y);
 float band=.66+.34*max(N.y,.0);
 #ifdef GALLERY_FLOOR
 float line=(p.x-6.63)/1.28;
 float u=mod(floor(line),2.)>.5?fract(line):1.-fract(line);
 float plank=(p.z-1.28*u)/.153;
 float r=fract(sin(dot(vec2(floor(plank),floor(line)),vec2(23.047,59.408)))*13741.);
 float grain=texture2D(oak,vec2(u+.88*r,fract(plank)*.147+r)).r;
 col=vec3(.343,.178,.079)*(.61+grain*1.26)*(.815+.37*r);
 col*=1.-.23*edge(fract(line+.5)-.5,.0017)-.21*edge(fract(plank+.5)-.5,.009);
 vec2 q=p.xy+R.xy*(18.72-p.z)/max(R.z,.001);
 float w=bays(q,.51)+.32*bays(q,1.57);
 float glint=boxLight(c+R.xz*(12.9/max(.01,R.y)),vec2(3.33,5.36),1.22);
 col*=.6+.56*sky+.44*sun;
 col+=vec3(.28,.34,.47)*w*(.19+grain*.35)+vec3(.21,.19,.17)*(.36+.37*grain)*glint;
 float shade=1.;
 for(int i=0;i<FOOTPRINTS;i++){
 vec4 f=feet[i];
 vec2 d=p.xz-f.xy;
 shade*=1.-.54*boxLight(d,f.zw,.132)-.22*boxLight(d+vec2(0.,.14),f.zw,.5);
 }
 col*=shade*(.61+.39*smoothstep(.0,.67,min(wall.x,wall.y)));
 #elif defined(GALLERY_LIME)
 float warm=texture2D(lime,st*.128).g;
 col=vec3(.139,.069,.049)*(.685+.52*wash+.212*warm);
 col*=ao*ambient*(.56+.37*smoothstep(1.,8.85,p.y)+.18*max(0.,N.x));
 col+=vec3(.05,.068,.113)*sun;
 col+=vec3(.093,.077,.045)*exp(-sq((p.y-8.85)/1.04))*(.48+.48*cos(st.x*3.87));
 #elif defined(GALLERY_TRIM)
 float metal=texture2D(gold,st*.87).r;
 col=vec3(.91,.584,.219)*(.28+.86*metal)*(.69+.28*N.y+.16*cos(R.y*16.));
 col+=vec3(.34,.3,.21)*pow(max(0.,dot(normalize(vec3(.2,1.,.17)),R)),6.);
 #elif defined(GALLERY_GLASS)
 // Intersect the reflection ray with the south bays and the roof light.
 // A single-sided reflection avoids drawing both faces of thin panes.
 vec2 reflXY=p.xy+R.xy*(18.72-p.z)/max(.001,R.z);
 vec2 roof=c+R.xz*(13.3-p.y)/max(R.y,.001);
 float pane=bays(reflXY,.15)*step(.001,R.z);
 float sunroof=boxLight(roof,vec2(3.25,5.77),.23)*step(.001,R.y);
 float grazing=pow(1.-abs(dot(N,V)),4.);
 float pattern=.58+.42*smoothstep(.03,.085,abs(fract(roof.x/.84+.5)-.5));
 col=vec3(.42,.58,.72)+vec3(.56,.46,.36)*(pane+pattern*sunroof);
 #elif defined(GALLERY_SKY)
 vec2 t=c/vec2(.84,.88);vec2 b=abs(fract(t+.5)-.5);
 float grid=max(edge(b.x,.014),edge(b.y,.013));
 col=mix(vec3(1.,.974,.933)*(.93+.16*sky),vec3(.29,.211,.155),grid);
 #elif defined(GALLERY_PAPER)
 col=vec3(.945,.791,.598)*(.7+.33*wash)*band*ambient;
 #else
 float d=texture2D(oak,st.yx*.45).r;
 col=vec3(.028,.026,.029)*(.5+d*.58)*band*(.52+.55*ambient)*ao;
 col+=vec3(.114,.146,.201)*sun*(.15+.38*smoothstep(.3,.87,abs(R.x)));
 col+=vec3(.064,.056,.052)*pow(1.-abs(dot(N,V)),3.);
 #endif
 #ifdef GALLERY_GLASS
 gl_FragColor=vec4(col,.023+.23*grazing+.094*pane+.128*sunroof);
 #else
 gl_FragColor=vec4(col,1.);
 #endif
 #include <colorspace_fragment>
 }`,
  })
}
