import * as T from 'three'
import { courtOrigin } from './northCourt.js'

export function courtFinish(texture, kind) {
  const [x, z] = courtOrigin
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [kind]: 1 },
    uniforms: {
      origin: { value: new T.Vector3(x, 0, z) },
      plaster: { value: texture('/textures/plaster.jpg') },
      court: { value: texture('/rooms/court327.jpg') },
    },
    vertexShader: `uniform vec3 origin; varying vec3 p,n,v;
   void main(){
     vec4 point=modelMatrix*vec4(position,1.);
     p=point.xyz-origin;n=mat3(modelMatrix)*normal;v=cameraPosition-point.xyz;
     gl_Position=projectionMatrix*viewMatrix*point;
   }`,
    fragmentShader: `uniform sampler2D plaster,court;varying vec3 p,n,v;
   // CD201348, original 2200 x 1479. Sample inside the stone edges
   // so the photograph's perspective doesn't displace the geometry.
   vec3 plate(vec2 px){
     return texture2D(court,vec2(px.x/2200.,1.-px.y/1479.)).rgb;
   }
   vec3 mosaic(vec2 st,float seed){
     vec2 a,b,c,d;
     if(seed<.25){
       a=vec2(240.,264.);b=vec2(378.,196.);c=vec2(342.,321.);d=vec2(478.,248.);
     }else if(seed<.5){
       a=vec2(602.,238.);b=vec2(693.,180.);c=vec2(737.,297.);d=vec2(825.,225.);
     }else if(seed<.75){
       a=vec2(436.,165.);b=vec2(530.,119.);c=vec2(538.,214.);d=vec2(637.,157.);
     }else{
       a=vec2(114.,186.);b=vec2(245.,136.);c=vec2(192.,231.);d=vec2(331.,173.);
     }
     vec2 loc=fract(seed*4.)<.5?st:vec2(st.y,-st.x);
     loc=clamp(loc/.80+.5,0.,1.);
     return plate(vec2(460.,1079.)+mix(mix(a,b,loc.x),mix(c,d,loc.x),loc.y));
   }
   float stone(vec2 q){
     vec3 u=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
     u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);
   }
   float light(vec2 q){return exp(-dot(q,q));}
   float base(vec2 a,vec2 size,float r){return light(max(vec2(0.),abs(a)-size)/r);}
   float line(float d,float s){
     float w=.56*fwidth(d)+.00065;
     return (1.-smoothstep(s,s+w,abs(d)))*min(1.,(s+.001)/w);
   }
   void main(){
    float x=p.x,y=p.y,z=p.z;
    vec3 N=normalize(n),V=normalize(v);
    vec2 q=abs(N.y)>.6?p.xz:vec2(abs(N.x)>.7?z:x,y);
    float limestone=texture2D(plaster,q*.484).r;
    float grit=texture2D(plaster,q*1.958+.333).r;
    float window=light((p.xz-vec2(5.265,9.34))*vec2(.323,.27));
    vec3 c;
    #ifdef MARBLE
     // Three pale cells across the centre opening, slate bands and
     // polychrome lozenges measured on the reverse view of N 420.
     vec2 t=(q-vec2(5.265,4.447))/.824;
     vec2 id=floor(t+.5),u=fract(t+.5)-.5;
     float rand=stone(id);
     float a=max(abs(u.x),abs(u.y)),b=abs(u.x)+abs(u.y);
     float ring=texture2D(plaster,q*vec2(.58,1.43)+rand).r;
     float streak=sin(q.x*9.+q.y*4.+limestone*16.+grit*1.2+rand*71.);
     float veins=smoothstep(.62,1.,streak)*(.28+.6*ring);
     vec3 cream=vec3(.69,.612,.518)*(.76+.25*limestone+.12*grit+.1*rand);
     float grain=sin(172.*a+3.7*sin(23.*a+rand*50.)+4.5*limestone+1.4*streak);
     vec3 grey=vec3(.123,.116,.108)*(.56+limestone*.48+grit*.24+rand*.18+veins*.87+.31*grain);
     vec3 inlay=mix(vec3(.398,.232,.153),vec3(.276,.242,.219),rand)*(.6+.28*grit+.61*ring+.31*veins);
     vec3 detail=mosaic(u,rand);
     float w=.62*fwidth(b)+.0001;
     c=mix(inlay,cream,smoothstep(.377-w,.377+w,b));
     c=mix(c,detail*vec3(1.62,1.68,1.74),.82*step(.002,detail.r));
     if(abs(id.y)<.5&&abs(id.x)<.5&&b<.377){
       float grate=line(abs(fract((u.x+u.y)*19.)-.5),.117)+line(abs(fract((u.x-u.y)*19.)-.5),.117);
       c=mix(vec3(.047,.043,.038),vec3(.43,.265,.09),clamp(grate,0.,1.));
       if(b>.324)c=vec3(.54,.294,.077);
     }
     c=mix(c,grey,smoothstep(.397-w,.397+w,a));
     c*=1.-.27*line(a-.398,.003)-.24*line(b-.378,.002)-.18*line(a-.498,.003);
     c*=1.-.69*smoothstep(.393,.409,min(abs(u.x),abs(u.y)));
     float shade=base(q-vec2(14.578,1.028),vec2(.34,.36),.326);
     for(int i=0;i<2;i++){
       float j=float(i)*2.-1.;
       shade+=base(q-vec2(5.265+1.454*j,9.074),vec2(.29,.374),.257);
     }
     shade+=base(q-vec2(9.55,8.67),vec2(1.707,.408),.36);
     vec3 R=reflect(-V,vec3(0.,1.,0.));
     c*=(.43+.19*light((q-vec2(10.,3.4))*.24)+window*.28)
        *(1.-.61*min(1.,shade))*(.48+.52*smoothstep(0.,.67,min(min(x,15.6-x),abs(z))));
     c+=vec3(.147,.133,.12)*light(vec2((R.x+.022)*4.,(R.z-.698)*6.))*(.48+grit*.61);
     c+=vec3(.056,.058,.062)*pow(1.-max(0.,V.y),4.);
    #elif defined(FLIGHT)
     float top=step(.54,N.y);
     c=vec3(.358,.288,.217)*(.62+.26*grit+.3*limestone)*(.65+.58*top);
     c*=.32+.74*smoothstep(0.,1.28,1.77-abs(x-5.265));
     c*=.69+.21*top+.22*light(vec2((x-4.88)*.95,(z-9.8)*.45));
     c*=1.-.72*base(p.xz-vec2(5.265,15.08),vec2(.64,.27),.22);
     c*=.7+.32*smoothstep(10.,14.3,z);
    #else
     vec2 t=q/vec2(1.09,.316);
     t.x+=.5*mod(floor(t.y),2.);
     vec2 d=fract(t+.5)-.5;
     float k=stone(floor(t));
     float seam=.43*line(d.y,.008)+.084*line(d.x,.003);
     c=vec3(.64,.529,.397)*(.724+limestone*.257+grit*.103+k*.14);
     vec2 uv=fract(t);
     uv.x=mix(uv.x,1.-uv.x,step(.5,k));
     float band=floor(fract(k*2.)*3.);
     vec2 edge=mix(vec2(1171.,324.+52.*band),vec2(1256.,298.+55.*band),uv.x);
     vec3 face=plate(edge-vec2(0.,uv.y*46.));
     c=mix(c,face*vec3(1.19,1.36,1.55),.69*step(.002,face.r));
     c*=1.-seam+.139*line(d.y-.015,.006);
     c*=.675+.24*abs(N.z)+.15*max(0.,N.y);
     float foot=z>9.5&&abs(x-5.265)<1.86?clamp((z-9.44)*.7077,0.,3.192):0.;
     float wash=light((p.xy-vec2(12.58,2.6))*vec2(.528,.38))
                +light((p.xy-vec2(6.99,2.6))*vec2(.766,.46));
     c*=(.55+.37*wash+.118*window)*(.58+.42*smoothstep(0.,1.2,y-foot));
     c*=1.-.28*light(vec2((abs(x-9.55)-1.36)*3.5,0.))*smoothstep(3.9,4.48,abs(z-4.55));
     c*=1.-.24*light(vec2((abs(x-5.265)-1.64)*3.6,0.))*smoothstep(9.,10.,z);
     c*=1.-.15*smoothstep(4.2,7.9,y);
     c+=vec3(.217,.195,.149)*light(vec2((x-5.265)*.64,(y-6.44)*.54))*smoothstep(11.,15.1,z);
     c*=1.-.29*base(p.xy-vec2(14.578,.88),vec2(.32,.81),.35)*step(z,.25);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
  })
}
