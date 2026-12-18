import * as T from 'three'
import { origins } from './chapels.js'

// Materials share a metric coordinate system so joints and pools of light
// continue through the returns of the niche, across separate meshes.
export function chapelFinish(n, tex, surface) {
  const [x, z] = origins[n],
    glass = surface === 'GLASS'
  return new T.ShaderMaterial({
    transparent: glass,
    depthWrite: !glass,
    side: glass ? T.DoubleSide : T.FrontSide,
    uniforms: {
      base: { value: new T.Vector3(x, 0, z) },
      stone: { value: tex('/textures/plaster.jpg') },
    },
    defines: { [surface]: 1, ...(n === 328 ? { COURT: 1 } : {}) },
    vertexShader: `uniform vec3 base; varying vec3 p,N,V;
    void main(){
      vec4 world=modelMatrix*vec4(position,1.);
      p=world.xyz-base; V=cameraPosition-world.xyz; N=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader: `varying vec3 p,N,V; uniform sampler2D stone;
    float hash(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float patchLight(vec2 v){return exp(-dot(v,v));}
    float seam(vec2 t){
      vec2 d=abs(fract(t+.5)-.5);
      vec2 aa=.58*fwidth(t)+.0005;
      vec2 f=(1.-smoothstep(vec2(.0009),aa+.0014,d))*min(vec2(1.),.0038/aa);
      return max(f.x,f.y);
    }
    void main(){
      vec3 n=normalize(N), eye=normalize(V);
      vec3 r=reflect(-eye,n);
      float x=p.x, z=p.z, y=p.y, alpha=1.;
      #ifdef COURT
        vec2 span=vec2(3.51,6.24);
      #else
        vec2 span=vec2(4.55,7.02);
      #endif
      vec2 edge=min(p.xz,span-p.xz);
      float fade=max(0.,min(edge.x,edge.y));
      vec2 q=abs(n.y)>.8?p.xz:vec2(abs(n.z)>.8?x:z,y);
      float grain=texture2D(stone,q*.41).r+texture2D(stone,q*1.58).r*.33;
      vec3 c;
      #if defined(GLASS)
        float fres=pow(1.-abs(dot(n,eye)),3.);
        float flash=patchLight((r.xy-vec2(-.72,.29))*vec2(4.,1.6));
        c=vec3(.61,.76,.81)+flash*.33;
        alpha=.023+.17*fres+.089*flash+.021*pow(abs(sin(8.*r.x+.5*r.y)),14.);
      #elif defined(NICHE)
        float u=x-2.56;
        vec2 d=vec2(u,y-1.67);
        float light=patchLight(d*vec2(2.25,1.05));
        float shade=patchLight(max(vec2(0.),abs(d+vec2(-.03,.068))-vec2(.176,.212))/.062);
        c=vec3(.52,.402,.249)*(.48+light*1.15+.15*grain)*(.85+.15*abs(n.z));
        c+=vec3(.63,.46,.24)*patchLight(vec2(u*3.,(y-2.24)*3.9));
        c*=1.-.68*shade;
      #elif defined(PAVING)
        vec2 t=q/vec2(.773,.66);
        c=vec3(.43,.328,.22)*(.77+.21*grain+.061*hash(floor(t)));
        #ifdef COURT
          float inside=step(.405,x)*step(x,2.89);
          c=mix(c*1.29,vec3(.043,.045,.046)*(.69+.33*grain)+vec3(.061)*pow(hash(floor(q*340.)),6.),inside);
          vec2 d=max(vec2(0.),abs(q-vec2(2.7,1.94))-vec2(.486,.787));
          c*=1.-.72*patchLight(d/.22);
          c+=vec3(.035,.041,.045)*patchLight((r.xz-vec2(.25,-.77))*vec2(3.,4.));
        #else
          float side=min(x-.58,3.05-x);
          float frame=max(side,z-2.77);
          c*=.56+.39*smoothstep(0.,1.1,frame);
          c*=.59+.41*smoothstep(.36,1.1,edge.y);
          c+=vec3(.24,.21,.17)*patchLight((q-vec2(4.4,3.7))*vec2(.43,.87));
          c+=vec3(.12,.088,.046)*patchLight((q-vec2(2.6,6.4))*vec2(1.3,2.7));
        #endif
        c*=(1.-seam(t)*.26)*(.61+.39*smoothstep(0.,.54,fade));
      #else
        vec2 t=q/vec2(1.14,.553);
        t.x+=.5*mod(floor(t.y),2.);
        c=vec3(.536,.462,.381)*(.72+.23*grain+.071*hash(floor(t)));
        c*=.8+.17*abs(n.z)+.11*max(0.,n.x);
        c*=1.-.17*seam(t)+.13*seam(t+vec2(.002,.004));
        c*=.51+.49*smoothstep(0.,.88,y);
        #ifdef COURT
          c*=.67+.34*patchLight(vec2((z-1.75)*.58,(y-3.)*.44));
          c+=vec3(.27,.288,.34)*patchLight(vec2((z-2.2)*1.14,(y-2.3)*.71))*step(3.,x);
        #else
          c*=.6+.21*patchLight(vec2((z-4.5)*.51,(y-1.78)*.6));
          c+=vec3(.318,.29,.24)*patchLight(vec2((z-3.6)*.89,(y-2.)*.49));
          c+=vec3(.416,.274,.126)*patchLight(vec2((y-2.99)*3.52,(x-1.85)*.74))*smoothstep(5.15,6.59,z);
          c+=vec3(.17,.124,.083)*patchLight(vec2((y-2.99)*4.,(z-5.28)*.85))*step(x,1.);
        #endif
      #endif
      gl_FragColor=vec4(c,alpha);
      #include <colorspace_fragment>
    }`,
  })
}
