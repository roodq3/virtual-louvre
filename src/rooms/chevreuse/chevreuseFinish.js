import * as T from 'three'
import { chevreuseOrigin } from './chevreuse.js'

// Continuous illumination in room coordinates, including the highlights on
// the flutes. Neither furniture nor the metal mounts use baked screen light.
export function chamberFinish(texture) {
  const [X, Z] = chevreuseOrigin
  const origin = { value: new T.Vector3(X, 0, Z) }
  const grain = { value: texture('/textures/oak.jpg') }
  const plaster = { value: texture('/textures/plaster.jpg') }
  const leaf = { value: texture('/textures/gold.jpg') }
  function finish(color, kind = 0, photo = null) {
    return new T.ShaderMaterial({
      defines: { KIND: kind },
      uniforms: {
        tint: { value: new T.Color(color) },
        origin,
        grain,
        plaster,
        leaf,
        plate: { value: photo },
      },
      vertexShader: `varying vec2 U;varying vec3 P,V,N;uniform vec3 origin;
   void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    P=w.xyz-origin; V=cameraPosition-w.xyz;
    N=mat3(modelMatrix)*normal;U=uv;
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
      fragmentShader: `varying vec2 U;varying vec3 P,V,N;
   uniform vec3 tint;
   uniform sampler2D grain,plaster,leaf,plate;
   float spot(vec2 d){return exp(-dot(d,d));}
   float under(vec2 at,vec2 size){vec2 d=max(abs(P.xz-at)-size,0.);return exp(-8.*length(d));}
   void main(){
    vec3 n=normalize(N),v=normalize(V);
    float x=P.x,y=P.y,z=P.z;
    vec3 l=normalize(vec3(0.,3.59,3.7)-P);
    vec3 a=normalize(vec3(-1.2,4.8,5.6)-P);
    vec2 t=vec2(x+.71*z,y+.22*z);
    float face=max(0.,dot(n,l)),top=max(0.,dot(n,a));
    float lamp=spot((P.xz-vec2(0.,3.7))*.45);
    float cornice=1.-.34*exp(-6.*abs(y-4.68))-.38*exp(-7.*max(0.,y-.04));
    float light=(.49+.31*face+.26*top+.08*lamp+.24*spot(vec2(x*.4,(y-2.)*.72))*exp(-.46*z))*cornice;
    light+=.14*spot(vec2((z-6.38)*.77,(y-1.64)*.7));
    vec3 col=tint;
    #if KIND==1
     vec3 r=reflect(-v,n);
     float glow=pow(max(0.,dot(n,normalize(l+v))),19.)+.68*pow(max(0.,dot(n,normalize(a+v))),30.);
     float leafGrain=texture2D(leaf,t*.73).g;
     float ref=.54+.33*smoothstep(-.43,.32,r.y)+.35*sin(10.*r.y+3.*r.x)+.41*leafGrain;
     col=col*(ref+.27*face)+vec3(1.,.83,.41)*(glow+.36*pow(1.-abs(dot(v,n)),3.));
    #elif KIND==2
     vec2 wood=vec2(t.x,.42*t.y);
     col*=.67+.75*texture2D(grain,wood*1.8).r;
     col+=vec3(.22,.13,.064)*pow(max(0.,dot(n,normalize(l+v))),14.);
    #elif KIND==3
     vec2 q=mat2(.707,-.707,.707,.707)*P.xz/.515;
     vec2 k=fract(q)-.5;
     vec2 s=mod(floor(q),2.);
     vec2 b=s.x==s.y?k.xy:k.yx;
     float gr=texture2D(grain,(floor(q)+b)*.45).r;
     vec2 edge=smoothstep(vec2(.486),vec2(.499),abs(k));
     col*=.77+gr-.26*max(edge.x,edge.y)-.11*s.x;
     col+=vec3(.15,.104,.051)*spot(vec2(x-1.,z-4.)*.48);
    #elif KIND==4
     vec2 q=vec2(x,(z-4.81)*1.055);
     float border=max(abs(q.x),abs(q.y));
     vec2 p=fract(q*1.39+.5)-.5;
     float wave=length(p)-.088*sin(6.*atan(p.y,p.x)+.3);
     float rose=1.-smoothstep(.12,.16,abs(wave-.18));
     float band=sin(29.*border+.48*sin(q.x*15.+q.y*15.));
     float curls=cos(length(q)*8.+sin(8.*atan(q.x,q.y))*1.6);
     col=mix(vec3(.078,.139,.142),vec3(.34,.085,.047),.52+.38*curls);
     col=mix(col,vec3(.69,.405,.158),.61*rose);
     if(border>2.19)col=mix(vec3(.20,.046,.03),vec3(.54,.29,.104),.45+.31*band+.25*rose);
     vec2 scroll=fract(abs(q)*1.39+.5)-.5;
     float filigree=cos(35.*length(scroll)+2.4*sin(6.*atan(scroll.y,scroll.x)));
     float tendril=cos(17.*length(q)+1.7*sin(10.*atan(q.y,q.x)));
     col=mix(col,vec3(.058,.135,.129),smoothstep(.15,.88,tendril)*.52);
     col+=vec3(.21,.149,.058)*smoothstep(.62,.98,filigree);
     col*=.72+.82*texture2D(plaster,q*2.65).r+.075*cos(x*654.)*cos(z*871.);

    #elif KIND==5
     float g=texture2D(plaster,t*1.6).g;
     col*=.78+g*.52+.81*pow(abs(sin(y*21.+x*11.-z*15.+g*28.)),18.);
     col+=vec3(.15,.133,.092)*pow(max(0.,dot(n,normalize(l+v))),9.);
    #elif KIND==6
     col*=texture2D(plate,U).rgb;
     col*=.93+.18*texture2D(plaster,t*2.).g;
     light*=.92+.15*face;
    #elif KIND==7
     float f=sin(x*56.+z*29.+.7*sin(39.*y))*sin(y*55.+sin(x*39.-z*28.));
     col*=.84+.13*f+.27*texture2D(plaster,t*3.23).g;
     col+=vec3(.117,.032,.014)*pow(1.-abs(dot(n,v)),2.);
    #elif KIND==8
     vec3 ray=reflect(-v,n);
     vec2 uv=vec2(.5-.135*ray.x-.34*ray.z,.52+.32*ray.y);
     col=mix(tint,texture2D(plate,uv).rgb,.61)+vec3(.08,.076,.06);
    #else
     col*=.88+.2*texture2D(plaster,t*.5).r;
    #endif
    #if KIND==3 || KIND==4
     float ao=under(vec2(0.,1.31),vec2(.92,1.26));
     ao+=under(vec2(1.96,3.59),vec2(.67,.51))+under(vec2(-2.72,6.34),vec2(.39,.82));
     ao+=under(vec2(2.89,6.67),vec2(.37,.96))+under(vec2(-2.58,4.72),vec2(.34,.36));
     ao+=under(vec2(2.14,5.70),vec2(.34,.29))+under(vec2(sign(x)*1.67,1.15),vec2(.33,.33));
     light=(.88+.18*lamp)*(1.-min(.73,.67*ao))*(1.-.5*exp(-5.*(3.2-abs(x))));
    #endif
    gl_FragColor=vec4(max(vec3(0.),col*light*vec3(1.04,1.,.94)),1.);
    #include <colorspace_fragment>
   }`,
    })
  }
  return {
    ivory: finish(0xfff6e1),
    shade: finish(0xb9a580),
    gilt: finish(0xdb9f4c, 1),
    edge: finish(0xffd589, 1),
    bronze: finish(0x805127, 1),
    marquetry: finish(0x985836, 2),
    parquet: finish(0xb38056, 3),
    rug: finish(0xffffff, 4),
    marble: finish(0x323636, 5),
    velvet: finish(0x8c1232, 7),
    rosy: finish(0xb56268, 7),
    damask: finish(0x67132a, 7),
    purple: finish(0x502953, 5),
    onyx: finish(0xc09045, 5),
    print: (path, limit = 1500) => finish(0xffffff, 6, texture(path, limit)),
    mirror: () => finish(0xb3ae9e, 8, texture('/rooms/291809.jpg', 950)),
  }
}
