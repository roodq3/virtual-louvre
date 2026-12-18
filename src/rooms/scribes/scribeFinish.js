import * as T from 'three'
import { writingOrigin, furniture, scribes } from './scribes.js'

export function writingFinish(tex, style) {
  const glass = style === 'GLASS'
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: glass,
    depthWrite: !glass,
    defines: { [style]: 1 },
    uniforms: {
      grain: { value: tex('/textures/plaster.jpg') },
      origin: { value: new T.Vector3(writingOrigin[0], 0, writingOrigin[1]) },
      bases: { value: Object.values(furniture).map(([x, z, w, d]) => new T.Vector4(x, z, w / 2, d / 2)) },
      shadows: {
        value: scribes.map(
          (w) =>
            new T.Vector4(
              w.s,
              w.t,
              (w.bay === 1 ? w.modelDepth : w.fw) * 0.57,
              (w.bay === 1 ? w.fw : w.modelDepth) * 0.57,
            ),
        ),
      },
    },
    vertexShader: `uniform vec3 origin;varying vec3 p,n,v; varying vec2 st;
   void main(){
     vec4 point=modelMatrix*vec4(position,1.);
     v=cameraPosition-point.xyz;n=mat3(modelMatrix)*normal;p=point.xyz-origin;
     st=uv;gl_Position=projectionMatrix*viewMatrix*point;
   }`,
    fragmentShader: `uniform sampler2D grain;uniform vec4 bases[5],shadows[14];
  varying vec3 p,n,v;varying vec2 st;
  float randomAt(vec2 q){
    vec3 s=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
    s+=dot(s,s.yzx+33.33);
    return fract((s.x+s.y)*s.z);
  }
  float wash(vec2 at,vec2 scale){vec2 q=at/scale;return exp(-dot(q,q));}
  float rect(vec2 q,vec4 base,float width){
   vec2 b=max(vec2(0.),abs(q-base.xy)-base.zw);
   return exp(-dot(b,b)/(width*width));
  }
  float joint(vec2 t){
   vec2 edge=min(fract(t),1.-fract(t));
   vec2 aa=.55*fwidth(t)+.001;
   vec2 f=(1.-smoothstep(vec2(.001),.002+aa,edge))*min(vec2(1.),.006/aa);
   return max(f.x,f.y);
  }
  void main(){
   vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
   vec2 q=p.xz;
   vec2 t=abs(N.y)>.5?q:vec2(abs(N.x)>.5?p.z:p.x,p.y);
   vec3 g=texture2D(grain,t*.412).rgb;
   float fleck=texture2D(grain,t*2.741).r;
   float mineral=.717+.368*g.r+.129*fleck;
   float day=wash(q-vec2(5.615,-6.87),vec2(2.55,6.1));
   float open=wash(q-vec2(7.413,-.28),vec2(2.42,1.85));
   float alpha=1.;
   vec3 c=vec3(.617,.491,.342)*mineral;
   #ifdef MASONRY
    vec2 stone=t/vec2(1.036,.541);
    stone.x+=.5*mod(floor(stone.y),2.);
    float wall=.694+.17*smoothstep(.19,3.36,p.y)+.078*N.y;
    wall*=.965+.073*randomAt(floor(stone))-.131*joint(stone);
    wall*=.618+.382*smoothstep(.025,.498,p.y);
    wall+=.14*wash(vec2(p.x-2.9,p.y-5.27),vec2(6.,3.9));
    c*=wall;
    c+=vec3(.314,.315,.288)*day*(.42+.58*smoothstep(.39,3.,p.y));
    c+=vec3(.22,.184,.093)*open;
    c*=.62+.38*smoothstep(.04,.81,abs(7.432-p.x)+abs(-7.36-p.z));
    c*=1.-.34*wash(vec2(p.x-2.883,p.y-.65),vec2(.527,1.44))*smoothstep(6.67,7.25,-p.z);
    c*=.971+.029*cos(3.61*t.x)*cos(t.y*2.26);
   #endif
   #ifdef SCREEN
    float pane=.835+.142*cos(p.x*12.6)*cos(p.y*2.66);
    pane*=.75+.25*smoothstep(0.,.115,min(st.y,1.-st.y));
    c=vec3(1.176,1.109,.926)*pane*mineral*(.87+.12*st.y);
   #endif
   #ifdef PAVE
    float grit=randomAt(floor(q*291.));
    float chip=.78*randomAt(floor(q*153.))+.22*fleck;
    float size=clamp(.0075/length(fwidth(q)),.05,1.);
    vec3 red=vec3(.305,.122,.079)*(mineral-.068)+((grit-.49)*.124+pow(chip,6.)*.377)*size;
    c=red*(.761+.247*day+.142*open-.264*joint(q/vec2(1.02,.785)));
    vec3 ray=reflect(-V,normalize(vec3((fleck-.54)*.084,1.,(g.b-.48)*.089)));
    float fres=.13+.87*pow(1.-abs(V.y),2.8);
    vec2 at=q+.84*ray.xz/max(.001,ray.y);
    vec3 win=p+ray*(max(0.,p.z+7.308)/max(.001,-ray.z));
    float shine=rect(win.xy,vec4(5.615,3.45,1.,2.83),.485);
    c+=vec3(.589,.551,.506)*shine*(fres+.196)*smoothstep(.0,.26,-ray.z);
    c+=vec3(.214,.168,.114)*open*(fres+.42);
    for(int j=0;j<5;j++){
     vec4 b=bases[j];
     float contact=rect(q,b,.405);
     c*=1.-.45*contact-.18*rect(q,b,.113);
     float reflected=0.;
     for(int i=1;i<=5;i++){
       vec2 foot=mix(q,at,float(i)*.201);
       reflected=max(reflected,rect(foot,b,.22));
     }
     c*=1.-(.063+.37*fres)*reflected;
    }
    c*=.602+.398*smoothstep(.03,.44,min(abs(p.z+7.395),abs(p.z-3.69)));
   #endif
   #ifdef SHELF
    float edge=1.-smoothstep(.021,.143,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
    c=vec3(.569,.214,.14)*mineral*(1.34-.303*edge)*(.861+.132*N.y);
    for(int i=0;i<14;i++){
      vec4 b=shadows[i];
      float r=wash(q-b.xy,b.zw+vec2(.024));
      c*=1.-.24*r-.385*wash(q-b.xy,b.zw*.927);
    }
   #endif
   #ifdef GLASS
    vec3 win=p+R*((7.31+p.z)/max(.001,-R.z));
    float window=rect(win.xy,vec4(5.615,3.183,.928,2.715),.188)*smoothstep(.12,.25,-R.z);
    float fres=pow(1.-abs(dot(N,V)),3.);
    float trim=1.-smoothstep(.001,.0045,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
    float strip=wash(vec2(abs(R.x)-.337,R.y-.355),vec2(.616,.021));
    alpha=.025+.163*window+.294*fres+.132*strip+.337*trim;
    c=mix(vec3(.497,.647,.681)+vec3(.48*window+.271*strip),vec3(.092,.262,.227),trim);
   #endif
   gl_FragColor=vec4(c,alpha);
   #include <colorspace_fragment>
  }`,
  })
}
