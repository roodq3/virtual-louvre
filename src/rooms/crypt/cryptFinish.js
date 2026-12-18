import * as T from 'three'
// Light in metres around the observed uplights and the stair landing.
// Reflections are evaluated on the floor only, without a second scene pass.
export function egyptFinish(tex, origin, y, style) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [style]: 1 },
    uniforms: {
      origin: { value: new T.Vector3(origin[0], y, origin[1]) },
      grain: { value: tex('/textures/plaster.jpg') },
    },
    vertexShader: `uniform vec3 origin;
 varying vec3 p,n,v;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   p=world.xyz-origin;v=cameraPosition-world.xyz;
   n=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`,
    fragmentShader: `uniform sampler2D grain;
 varying vec3 p,n,v;
 float sq(float x){return x*x;}
 float edge(float u,float w,float k){return 1.-smoothstep(w-k,w+k,abs(u));}
 float oval(vec2 q,vec2 r){q/=r;return exp(-dot(q,q));}
 float contact(vec2 q,vec2 r,float blur){
   vec2 delta=max(vec2(0.),abs(q)-r);
   return exp(-dot(delta,delta)/sq(blur));
 }
 float joint(vec2 s){
   vec2 aa=clamp(fwidth(s)*.46,vec2(.001),vec2(.098));
   vec2 h=1.-smoothstep(vec2(.004)-aa,vec2(.004)+aa,abs(fract(s+.5)-.5));
   return max(h.x,h.y)*min(1.,.021/(aa.x+aa.y));
 }
 void main(){
   vec3 N=normalize(n),V=normalize(v);
   vec2 q=p.xz;
   float h=p.y;
   vec2 s=abs(N.y)>.8?q:vec2(abs(N.x)>.7?p.z:p.x,p.y);
   #ifdef BARREL
    s=vec2(atan(p.x,h-.96)*3.06,p.z);
   #endif
   #ifdef APSE
    s=vec2(atan(p.x,p.z-2.14)*2.99,p.y);
   #endif
   vec3 g=texture2D(grain,s*.48).rgb;
   float mottled=.741+.354*g.r+.177*texture2D(grain,s*3.21).g;
   vec2 b=s/vec2(.828,.416);
   b.x+=mod(floor(b.y),2.)*.5;
   float stone=mottled+.041*sin(dot(floor(b),vec2(12.47,21.369)))-joint(b)*.221;
   vec3 tone=vec3(.612,.415,.267)*stone;
   float ax=abs(p.x);
   float stair=smoothstep(-8.,-5.71,p.z);
   float pools=oval(vec2(ax-1.51,p.z-4.86),vec2(1.49,1.2));
   float lamp=oval(vec2(ax-2.38,p.z+5.19),vec2(.77,1.471));
   vec3 col=tone*(.178+.221*stair+.32*pools+.31*lamp);
   #if defined(BARREL) || defined(WALL) || defined(APSE)
    float cone=oval(vec2(ax-1.591,p.z-4.145),vec2(.186+.395*max(0.,h),1.23));
    float soft=oval(vec2(ax-2.89,p.z+5.23),vec2(.93,1.013));
    float beam=oval(vec2(ax-1.59,p.z+4.),vec2(.441,2.98));
    float ceiling=oval(vec2(p.x,p.z+1.73),vec2(1.72,3.66));
    float occlusion=.568+.432*smoothstep(-.06,.398,h);
    col*=occlusion*(1.-.293*exp(-sq((p.z-2.106)*3.)));
    col+=tone*(cone*.863+soft*1.437+beam*.343+ceiling*.325)*occlusion;
    col+=stone*vec3(.135,.085,.044)*smoothstep(2.12,4.94,p.z);
    col*=.71+.289*smoothstep(-8.,-6.4,p.z);
    col+=vec3(.524,.298,.112)*oval(vec2(p.z+4.858,h-2.48),vec2(.42,.65));
   #endif
   #ifdef BASALT
    col=vec3(.485,.348,.245)*mottled*(.91+.32*N.y+.15*N.x);
    col*=.445+.554*smoothstep(.004,.162,h);
    if(N.y>.53&&p.z> -3.)col*=1.-.84*contact(q,vec2(.62,2.215),.244);
    if(N.y>.53&&p.z< -7.)col*=.258;
   #endif
   #ifdef PAVING
    vec2 slab=q/vec2(1.06,.878);
    float seam=joint(slab);
    float fleck=.049*sin(dot(floor(slab),vec2(6.476,92.99)));
    col=vec3(.541,.362,.225)*(mottled+fleck-.213*seam);
    col*=.523+.412*oval(q,vec2(2.99,4.32))+.83*pools+.711*lamp;
    vec3 R=reflect(-V,normalize(vec3((g.r-.5)*.051,1.,(g.b-.5)*.059)));
    float fres=pow(1.-V.y,3.);
    col+=vec3(.261,.191,.117)*(.38+fres)*oval(vec2(ax-1.55,p.z-1.4),vec2(.266,4.79));
    col+=vec3(.371,.215,.134)*oval(vec2(ax-2.21,p.z+6.34),vec2(.392,1.042));
    float d=max(.01,R.y);
    col*=1.-.53*contact(q+R.xz*.61/d,vec2(.72,2.23),.369)*smoothstep(.01,.26,d);
    float foot=contact(q,vec2(.956,2.59),.178);
    foot+=.77*contact(vec2(ax-2.804,p.z+5.21),vec2(.307,.965),.24);
    foot+=.34*contact(q-vec2(.527,.48),vec2(.855,2.366),.463);
    foot+=.196*exp(-sq((p.z+3.565)*16.));
    col*=1.-min(.884,foot);
    col*=.52+.48*smoothstep(.0,.42,min(3.076-ax,3.084-length(vec2(p.x,max(0.,p.z-2.184)))));
   #endif
   #ifdef DAY
    float soft=oval(vec2(p.x+2.373,p.z+5.46),vec2(3.28,5.44));
    col=vec3(.674,.535,.388)*stone*(.712+.19*N.y-.123*N.x+.396*soft);
    col*=.614+.386*smoothstep(.08,.754,h);
    col+=vec3(.33,.226,.122)*oval(vec2(p.z-3.752,p.y-4.746),vec2(1.465,1.994));
    col+=vec3(.414,.472,.56)*soft;
   #endif
   #ifdef SCREEN
    col=vec3(.375,.288,.188)*mottled*(.72+.24*h/5.+.46*(1.-smoothstep(-1.9,2.,p.z)));
    col+=vec3(.151,.125,.097)*oval(vec2(p.z+1.234,h-1.503),vec2(.92,2.79));
    float dz=p.z-.292;
    float silhouette=length(vec2(dz,max(0.,h-2.015)));
    float behind=(1.-smoothstep(.383,.62,silhouette))*smoothstep(.42,.83,h);
    col*=1.-.526*behind-.36*exp(-sq((h-.76)*7.));
   #endif
   #ifdef NILE
    float side=1.-.146*abs(N.x)-.08*abs(N.y);
    float dome=oval(vec2(p.z+2.6,h-5.5),vec2(4.1,3.5));
    float hot=oval(vec2(p.x+1.6,h-5.71),vec2(3.55,2.75));
    col=vec3(.603,.489,.386)*stone*side*(.71+.26*smoothstep(0.,3.2,h));
    col+=vec3(.274,.306,.425)*dome*stone+vec3(.321,.207,.117)*hot;
    float back=smoothstep(4.7,5.3,p.z);
    vec2 panel=vec2(mod(p.x+1.096,2.34)-1.17,h-1.53);
    col*=1.-.42*back*contact(panel,vec2(1.,.74),.113)*edge(p.x,3.4,.2);
    col*=1.-.29*contact(vec2(p.x-6.,p.z),vec2(.39,2.96),.21)*edge(h-1.04,1.1,.38);
    col*=.71+.29*smoothstep(.08,.65,h);
   #endif
   #ifdef NILEFLOOR
    vec3 R=reflect(-V,normalize(vec3(.071*(g.r-.5),1.,.059*(g.b-.5))));
    float d=max(.001,R.y);
    float fres=pow(1.-max(.001,V.y),3.);
    vec2 c=q-vec2(.22,1.48);
    float flakes=texture2D(grain,s*1.67).r;
    float sparks=pow(clamp(flakes+.28*g.r-.135,0.,1.),5.);
    col=vec3(.046,.052,.044)*(.47+.73*mottled)+vec3(.198,.173,.114)*sparks;
    float grit=fract(sin(dot(floor(s*304.),vec2(41.248,65.127)))*9741.72);
    col+=vec3(.156,.154,.136)*(grit*grit*grit-.241)*clamp(.018/(length(fwidth(s))+.005),.14,1.);
    col*=.67+.35*edge(q.y,4.7,.86);
    col+=.073*joint(s/1.285)*vec3(.96,.68,.28);
    float t=(-5.48-p.z)/min(-.001,R.z);
    float windowX=abs(p.x+t*R.x);
    float light=edge(windowX-2.58,1.11,.36)*edge(t*R.y-3.41,2.07,.86)*smoothstep(.12,.56,-R.z);
    col+=vec3(.47,.526,.63)*(.073+.64*fres)*light;
    vec2 reflected=c+R.xz*1.932/d;
    float pool=contact(reflected,vec2(3.17,.39),.477);
    col+=vec3(.205,.152,.079)*(.218+fres)*pool;
    col+=vec3(.108,.078,.047)*contact(q+R.xz*1.68/d-vec2(5.76,0.),vec2(.25,2.99),.46);
    col+=vec3(.119,.099,.083)*fres;
    col*=1.-.347*contact(c+R.xz*.17/d,vec2(3.204,.45),.18);
    col*=1.-.86*max(contact(c,vec2(3.219,.476),.153),max(contact(q-vec2(1.48,-1.96),vec2(.473,.582),.139),contact(q-vec2(5.755,.0),vec2(.445,3.114),.165)));
    col*=1.-.272*contact(c+vec2(-.32,-.35),vec2(3.07,.46),.675);
   #endif

   #ifdef DAYFLOOR
    vec3 R=reflect(-V,normalize(vec3(.045*(g.r-.5),1.,.05*(g.b-.5))));
    float fres=pow(1.-V.y,2.25);
    vec3 base=p.x> -2.394?vec3(.095,.081,.079):vec3(.42,.297,.21);
    col=base*(mottled-.101*joint(s/1.273))*(.771+.251*N.y);
    float t=(-5.336-p.z)/min(-.001,R.z);
    float x=p.x+R.x*t;
    float pane=edge(x+2.32,1.062,.427)*edge(t*R.y-3.204,2.005,.71)*smoothstep(.1,.53,-R.z);
    col+=vec3(.577,.669,.833)*(.077+.723*fres)*pane;
    col+=vec3(.104,.097,.087)*fres;
    col*=1.-.859*contact(q,vec2(.575,1.58),.235)-.133*contact(q-vec2(0.,.51),vec2(.772,1.508),.414);
   #endif
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`,
  })
}
