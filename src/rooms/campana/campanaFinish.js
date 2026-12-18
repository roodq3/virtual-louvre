import * as T from 'three'

// Physical units for the grain and seams. Reserve UVs for the light falling
// across individual panels so the illumination survives geometry batching.
const vertexShader = `
  attribute float finish;
  attribute vec3 tint;
  varying vec3 pos, facing, base;
  varying vec2 panel;
  varying float kind;
  void main(){
    pos=(modelMatrix*vec4(position,1.)).xyz;
    panel=uv;
    kind=finish;
    base=tint;
    facing=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`

export function campanaFinish(texture) {
  const load = (name) => (texture ? texture('/textures/' + name + '.jpg') : null)
  return new T.ShaderMaterial({
    uniforms: {
      oak: { value: load('oak') },
      plaster: { value: load('plaster') },
      gold: { value: load('gold') },
    },
    vertexShader,
    fragmentShader: `
    varying vec3 pos, facing, base;
    varying vec2 panel;
    varying float kind;
    uniform sampler2D oak,plaster,gold;
    float sq(float a){return a*a;}
    float highlight(float a, float b){return exp(-sq(a*b));}
    float rand2(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    vec3 parquet(vec3 N,vec3 V){
      // Point de Hongrie with alternating sawn strips, edge bevels and
      // reflected light from the clerestories and the showcase strips.
      vec2 p=pos.xz-vec2(539.76,237.9);
      float strip=floor(p.x/.71);
      float side=mod(strip,2.)*2.-1.;
      vec2 boards=vec2(p.x/.71,(p.y+side*p.x)/.198);
      vec2 local=fract(boards);
      vec2 seam=min(local,1.-local)*vec2(.71,.14);
      float gap=min(seam.x,seam.y);
      float seed=rand2(floor(boards));
      vec2 grain=vec2(p.x,p.y+side*p.x);
      vec2 uv=grain*vec2(.49,.69)+seed;
      vec3 c=textureGrad(oak,uv,dFdx(p)*.58,dFdy(p)*.58).rgb;
      float groove=smoothstep(.0003,.0036+fwidth(p.y)*.09,gap);
      float relief=texture2D(plaster,p*.55).r;
      float streak=highlight(p.y-1.37,1.7);
      float shafts=sq(.5+.5*cos(p.x*1.52));
      float warm=smoothstep(-8.,1.4,p.y);
      vec3 shine=reflect(-V,N);
      float sheen=pow(1.-max(V.y,0.),3.);
      float wash=.5+.5*cos(4.37*(p.x+shine.x*1.8)+relief*.6);
      float window=highlight(shine.z-.86,6.)*(.4+.6*shafts);
      float rim=highlight(shine.y-.36,5.)*(.45+.55*wash);
      float ao=smoothstep(.0,.088,min(panel.y,1.-panel.y));
      float soft=.72+.28*ao;
      vec3 light=(.72+.49*warm+.13*shafts)*vec3(1.,.92,.83);
      vec3 polished=c*light*(.73+.33*seed+.09*side+.12*relief);
      polished+=vec3(.32,.4,.49)*(window+streak*.22)*(.10+sheen);
      polished+=vec3(1.,.89,.65)*rim*(.055+.26*sheen);
      return polished*soft*(.74+.26*groove);
    }
    void main(){
      vec3 n=normalize(facing),v=normalize(cameraPosition-pos);
      vec3 r=reflect(-v,n);
      float along=abs(n.x)>.7?pos.z:pos.x;
      vec2 p=abs(n.y)>.8?pos.xz:vec2(along,pos.y);
      float s=pos.y;
      float strip=pow(.5+.5*cos(3.18*along),4.);
      float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
      float direct=.75+.27*n.y+.08*n.x+.10*n.z;
      vec3 c=base;
      if(kind<.5){
        c=parquet(n,v);
      }else if(kind<1.5){
        vec3 raw=texture2D(plaster,p*.52).rgb;
        float glow=highlight(s-3.53,1.6);
        float corner=smoothstep(0.,.072,min(panel.x,1.-panel.x));
        c*=.76+.3*raw;
        c*=(.64+.36*corner)*(.65+glow*(.7+1.35*strip)+.19*highlight(s-4.61,3.));
        c+=vec3(.025,.033,.024)*glow*strip;
      }else if(kind<2.5){
        vec2 coords=p*vec2(.47,2.3);
        vec3 grain=texture2D(oak,coords).rgb;
        float pore=texture2D(plaster,p*vec2(.9,8.)).x;
        float glint=highlight(r.y-.34,4.)+highlight(r.y+.64,5.);
        c*=(.43+.67*grain+.52*pore)*direct;
        c+=(.023+rim*.145)*glint*vec3(1.,.85,.72)*(.67+.33*pore);
      }else if(kind<3.5){
        vec3 leaf=texture2D(gold,p*vec2(1.2,1.84)).rgb;
        float glint=.44+highlight(r.y+.46,4.)+.39*cos(6.*r.x+3.*r.z);
        c=c*(.52+.75*leaf)*direct+vec3(.39,.278,.098)*glint*(.35+.65*leaf.r);
      }else if(kind<4.5){
        // Neutral-grey linen backs under warm concealed strip lights.
        float edge=min(panel.x,1.-panel.x);
        float wall=smoothstep(0.,.12,edge)*smoothstep(0.,.17,panel.y);
        float lamp=highlight(panel.y-.91,3.4);
        c*=.52+.39*texture2D(plaster,p*1.6).r;
        c*=(.36+.6*wall+lamp*.97);
        c+=vec3(.15,.124,.07)*lamp;
      }else if(kind<5.5){
        vec2 edge=min(panel,1.-panel);
        c*=.67+.36*smoothstep(.0,.18,min(edge.x,edge.y))+.17*texture2D(plaster,p*.46).r;
      }else if(kind<6.5){
        c*=direct;
        c+=vec3(.06,.075,.082)*rim;
      }else if(kind<7.5){
        c*=.8+.33*panel.y+.1*texture2D(plaster,p).g;
      }else{
        // Scalloped gilt border below the cornice (2019 views 42 and 40).
        float arc=length(vec2((fract(along*4.3)-.5)*1.4,panel.y-1.));
        c=mix(c,vec3(.85,.56,.16),1.-smoothstep(.04,.075,abs(arc-.83)));
        c*=.86+.25*texture2D(plaster,p*2.).g;
      }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
}
export function campanaGlass() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
    varying vec3 point,axis;
    varying vec2 frame;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      axis=mat3(modelMatrix)*normal;
      frame=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`,
    fragmentShader: `
    varying vec3 point,axis;
    varying vec2 frame;
    void main(){
      vec3 v=normalize(cameraPosition-point);
      vec3 r=reflect(-v,normalize(axis));
      float fresnel=pow(1.-clamp(dot(v,axis),0.,1.),4.);
      float angle=abs(axis.x)>.6?r.z:r.x;
      vec2 window=vec2((abs(axis.x)>.6?point.z:point.x)+angle*4.5,point.y+r.y*4.);
      float x=abs(fract(window.x/4.3)-.5);
      float pane=smoothstep(.015,.047,x)*(1.-smoothstep(.119,.172,x))*
         smoothstep(.91,1.12,window.y)*(1.-smoothstep(4.4,4.6,window.y))*
         smoothstep(.018,.072,abs(fract(window.y*1.56)-.5));
      float edge=1.-smoothstep(.0,.009,min(frame.x,1.-frame.x));
      float strip=exp(-pow(abs(window.y-2.55)*10.,2.));
      float glow=clamp(pane+.22*strip+.44*edge,0.,1.);
      gl_FragColor=vec4(mix(vec3(.129,.235,.265),vec3(.71,.87,1.),glow),.031+.083*glow+.21*fresnel);
      #include <colorspace_fragment>
    }`,
  })
}
