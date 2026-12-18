import * as T from 'three'

// Paired up/down lights and indirect light along the top moulding.
// Position-dependent reflections follow the viewer between the two thresholds.
export function vestibuleFinish(texture, [x, z], kind) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [kind]: 1 },
    uniforms: {
      origin: { value: new T.Vector3(x, 0, z) },
      gold: { value: texture('/textures/gold.jpg') },
      wood: { value: texture('/textures/oak.jpg') },
      paint: { value: texture('/textures/plaster.jpg') },
    },
    vertexShader: `uniform vec3 origin;
 varying vec3 p,n,v;
 void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz-origin;n=mat3(modelMatrix)*normal;v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D wood,gold,paint;
 varying vec3 p,n,v;
 float bell(vec2 d){return exp(-dot(d,d));}
 float seam(float d){float b=max(.0001,fwidth(d));return (1.-smoothstep(.001,.001+b*.72,abs(d)))*min(1.,.003/b);}
 float highlight(vec3 pos,vec3 ray){
  vec3 d=pos-p;
  float t=max(0.,dot(d,ray));
  return bell((d.xz-ray.xz*t)/vec2(.46,.36))*exp(-abs(d.y-t*ray.y)*.63);
 }
 void main(){
 vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N),c;
 vec2 rim=vec2(2.925,2.6975)-abs(p.xz-vec2(2.925,2.6975));
 float edge=min(rim.x,rim.y),separation=max(0.,edge);
 vec2 a=abs(N.y)>.7?p.xz:vec2(abs(N.x)>.7?p.z:p.x,p.y);
 float fringe=bell(vec2(separation*.94,(p.y-5.67)*3.8));
 float h=p.y-3.43;
 float glow=bell(vec2((p.x-1.12)/(.24+.22*abs(h)),h/.78))*exp(-3.6*max(0.,rim.y))*(.23+.77*smoothstep(.04,.18,abs(h)));
 float light=.94+.16*max(0.,N.y)+.18*smoothstep(.45,2.9,p.y)-.18*max(0.,-N.y);
 light*=.8+.2*smoothstep(0.,.77,p.y);
 light*=.78+.22*smoothstep(0.,.58,max(rim.x,rim.y));
 float sheen=highlight(vec3(1.11,3.45,.25),R)+highlight(vec3(1.11,3.45,5.14),R);
 #ifdef PARQUET
 float s=(p.z-2.6975)/.83;
 float span=floor(s);
 float t=mod(span,2.)<.5?fract(s):1.-fract(s);
 float run=p.x-t*.83;
 float stripe=floor(run/.164);
 float r=fract(sin(dot(vec2(stripe,span),vec2(17.71,12.49)))*23194.);
 float grain=texture2D(wood,vec2(t*.94+r,stripe*.037+r*.23+fract(run/.164)*.115)).r;
 c=vec3(.45,.241,.108)*(.47+1.39*grain)*(.73+.37*r);
 c*=1.-.32*seam(fract(s+.5)-.5)-.33*seam(fract(run/.164+.5)-.5);
 float door=1.-smoothstep(.82,1.24,abs(p.z-2.6975));
 float shade=.62+.38*smoothstep(0.,.36,min(rim.x+door,rim.y));
 shade*=1.-.67*bell(max(vec2(0.),abs(p.xz-vec2(2.65,5.06))-vec2(1.22,.19))/vec2(.19,.24));
 shade*=1.-.31*bell(vec2((p.x-1.14)/.59,p.z/.24));
 c+=vec3(.43,.31,.17)*(.38*sheen+.23*pow(1.-abs(V.y),2.)+.17*bell(vec2((p.x-1.1)*.91,rim.y*.91)));
 c*=shade;
 #elif defined(GILT)
 float goldLeaf=texture2D(gold,a*.8).r;
 float b=.5+.5*cos(9.*R.y+4.*R.x+R.z);
 c=vec3(.76,.429,.12)*(.61+goldLeaf*.7)*(.38+.33*b+.29*max(0.,N.y)+.14*abs(N.z));
 c+=vec3(.53,.412,.24)*(.75*pow(b,10.)+.91*sheen);
 c*=light+.73*glow+fringe*.42;
 #else
 float surface=texture2D(paint,a*.51).r;
 float stepLine=min(abs(p.y-1.24),abs(p.y-4.17));
 float relief=1.-.1*exp(-24.*stepLine);
 c=vec3(.689,.5,.323)*(.948+.16*surface)*light*relief;
 c+=vec3(.59,.37,.158)*fringe;
 c+=vec3(1.,.904,.73)*(1.83*glow+.074*sheen);
 if(p.y>6.26)c=vec3(.832,.695,.55)*(.81+.19*smoothstep(0.,.63,edge));
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  })
}
