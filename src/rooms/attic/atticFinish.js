import * as T from 'three'
import { origin, cabinets, reliefLeft } from './attic.js'

// A local, analytic reflection avoids an extra scene render on each frame
// of the walk. Project rays to the opposing stone wall and the skylit bays.
export function finish(tex, layer) {
  const glass = layer === 'glass'
  return new T.ShaderMaterial({
    uniforms: {
      plate: { value: tex('/rooms/attic346.jpg', 2200) },
      grain: { value: tex('/textures/plaster.jpg') },
      corner: { value: new T.Vector3(origin[0], 0, origin[1]) },
      cases: { value: new T.Vector3(reliefLeft + 1.19, ...cabinets) },
    },
    transparent: glass,
    depthWrite: !glass,
    side: T.DoubleSide,
    vertexShader: `
   varying vec3 p,N,V;varying vec2 st;uniform vec3 corner;
   void main(){
    vec3 world=(modelMatrix*vec4(position,1.)).xyz;
    p=world-corner;V=cameraPosition-world;st=uv;
    N=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   varying vec3 p,N,V;varying vec2 st;
   #if defined(PERGAMON) || defined(LAGIDE)
    uniform sampler2D breccia;
    vec3 slab340(vec2 xy){return texture2D(breccia,vec2(xy.x/2200.,1.-xy.y/1642.)).rgb;}
   #endif
   uniform sampler2D plate,grain;
   uniform vec3 cases;uniform float axis;
   vec3 sampleAt(vec2 xy){return texture2D(plate,vec2(xy.x/2200.,1.-xy.y/1642.)).rgb;}
   float sq(float t){return t*t;}
   float hash(vec2 a){return fract(sin(dot(a,vec2(12.91,147.63)))*4673.13);}
   vec2 tile(vec2 a){return abs(fract(.5*a)*2.-1.);}
   float foot(vec2 a,vec2 size){
    vec2 d=max(abs(a)-size,vec2(0.));
    return .53*exp(-80.*dot(d,d))+.31*exp(-3.6*dot(d,d));
   }
   float band(float t,float halfWidth,float blur){return 1.-smoothstep(halfWidth-blur,halfWidth+blur,abs(t));}
   float bays(float x,float r){
    return band(x-2.79,1.27,r)+band(x-8.19,1.65,r)+band(x-13.59,1.23,r)+band(x-20.15,1.38,r);
   }
   float shine(float x){
    return exp(-sq((x-2.8)*.93))+exp(-sq((x-8.1)*.8))+exp(-sq((x-13.59)*.91))+exp(-sq((x-20.12)*.94));
   }
   vec3 reflection(vec3 ray,float blur){
    float dir=step(0.,ray.z);
    float dist=abs((5.03*dir+.15-p.z)/max(.006,abs(ray.z)));
    vec2 s=p.xy+ray.xy*dist;
    float farEnd=smoothstep(18.,23.,s.x)+1.-smoothstep(-2.,2.,s.x);
    float opening=mix(band(s.x-7.57,1.14,blur),bays(s.x,blur),dir);
    float slab=band(s.x-cases.x,1.2,blur)*band(s.y-1.1,1.1,blur);
    float vit=(band(s.x-cases.y,.8,blur)+band(s.x-cases.z,.8,blur))*band(s.y-1.14,1.14,blur);
    float low=(.37+.63*smoothstep(.26,1.45,s.y));
    vec3 col=mix(vec3(.18,.10,.07)*low,vec3(.58,.51,.44),opening*.94);
    col=mix(col,vec3(.026,.022,.018),clamp(slab+vit,0.,1.)*(1.-dir));
    col+=vec3(.68,.66,.58)*vit*(1.-dir)*band(s.y-2.07,.052,blur);
    col=mix(col,vec3(.063,.041,.028),smoothstep(3.87,4.26,s.y));
    col+=smoothstep(4.47,5.33,s.y)*vec3(.85,.61,.32);
    col=mix(col,vec3(.57,.49,.375),farEnd);
    return col;
   }
   void main(){
    vec3 n=normalize(N),v=normalize(V);
    float fres=pow(1.-abs(dot(n,v)),3.);
    float wash=shine(p.x);
    float south=step(2.665,p.z);
    bool east=p.x>22.105;
    float edge=east?min(p.z+2.86,8.19-p.z):min(p.z,5.33-p.z);
    if(east)wash=exp(-.21*sq(p.z+1.73))+.26*exp(-.15*sq(p.z-6.2));
    vec2 q=vec2(p.x+p.z*abs(n.x),p.y);
    vec3 color;
    float opacity=1.;
    #ifdef PAVING
     vec2 a=vec2(p.x+p.z,p.z-p.x)/.437;
     vec2 id=floor(a), delta=abs(fract(a)-.5), aa=max(fwidth(a),vec2(.002));
     float fade=smoothstep(.22,.94,max(aa.x,aa.y));
     float light=mix(mod(id.x+id.y,2.),.5,fade);
     vec2 grout=smoothstep(.49-aa*.38,.501+aa*.48,delta);
     float line=max(grout.x,grout.y)*(1.-fade);
     float border=1.-smoothstep(.4,.408,edge);
     line=mix(line,band(edge-.385,.004,.005),border);
     float slide=mix(hash(id),.5,border);
     vec2 uv=p.xz*1.24+slide*4.37;
     vec3 streaks=sampleAt(vec2(836.,325.)+vec2(167.,560.)*tile(mat2(1.,.36,-.82,.56)*uv));
     float grain1=texture2D(grain,p.xz*.89).r;
     vec3 red=vec3(.116,.058,.04)+streaks*vec3(.46,.52,.62);
     vec3 ivory=vec3(.64,.536,.427)*(.8+.4*grain1)+streaks*.14;
     color=mix(red,ivory,light*(1.-border))*(.84+.19*slide)*(1.-.52*line);
     if(east){
      vec2 bay=vec2(p.x-axis,p.z-2.665);
      vec3 rouge=red*vec3(.99,.83,.79);
      vec3 cream=ivory*vec3(1.13,1.09,1.);
      float inlay=0.;
      #ifdef BAY342
        // Small stepped cubes in the South Italy gallery.
        // Stepped motifs in three colours. Keep the thin stone joints
        // sharp near the viewer, then filter before the edges alias.
        vec2 grid=bay/vec2(.15,.096);
        vec2 pix=max(vec2(.006),fwidth(grid));
        float fade342=smoothstep(.42,1.08,max(pix.x,pix.y));
        float t=abs(fract(grid.x*.5)*2.-1.);
        float v1=mod(grid.y+t,3.);
        float dx=abs(fract(grid.x)-.5),dy=abs(fract(v1)-.5);
        float edge342=1.-smoothstep(.452,.504,max(dx,dy));
        vec3 wine=rouge*vec3(.94,.762,.74);
        vec3 grey=vec3(.175,.153,.13)*(.82+.24*grain1)+.34*streaks;
        vec3 motif=mix(mix(wine,grey,step(1.,v1)),cream,step(2.,v1));
        color=1.36*mix(motif*(.72+.28*edge342),(wine+grey+cream)*.322,fade342);
        inlay=step(2.39,abs(bay.x));
      #endif
      #ifdef BAY341
        // Repeating meander and plain squares, AD photograph MO161378.
        vec2 cell=bay/1.08+.5;
        vec2 v1=fract(cell)-.5;
        vec2 v2=abs(v1);
        float r=max(v2.x,v2.y);
        float square=step(mod(floor(cell.x)+floor(cell.y),2.),.5);
        float line1=band(r-.449,.033,.006);
        if(square>.5)line1+=band(r,.34,.005);
        else{
         vec2 rot=v2.x>v2.y?v1*sign(v1.x):vec2(v1.y,-v1.x)*sign(v1.y);
         line1+=band(rot.x-.293,.038,.006)*step(rot.y,.116)
           +band(rot.y-.087,.035,.006)*step(rot.x,.29)+band(rot.y+.105,.038,.008)*step(rot.x,.15);
        }
        float grain341=texture2D(grain,bay*1.53).g;
        float blur341=clamp(length(fwidth(cell))*.71,.002,.34);
        float border341=band(r-.477,.008,blur341);
        vec3 ivory341=mix(cream,vec3(.81,.69,.54),.24);
        vec3 red341=rouge*(.83+.16*grain341);
        float detail341=mix(clamp(line1,0.,1.),.51,smoothstep(.026,.129,blur341));
        color=mix(red341,ivory341,detail341)*(.94+.098*grain341);
        color*=1.-.32*border341;
        // A pale stone square inside a double frame.
        if(square>.5){
          color=mix(color,cream*.72,band(r,.29,blur341));
          color=mix(color,ivory341,band(r-.361,.044,blur341));
        }
        inlay=step(2.69,abs(bay.x));
      #endif
      #ifdef BAY340
        // AD100459. Fan of red rays, two rows of lozenges,
        // yellow breccia, concentric stone rims and square returns.
        bay.y-=.52;
        float r=length(bay);
        float turn=atan(bay.y,bay.x)*2.54647909;
        float phase=fract(turn+.5)-.5;
        float theta=abs(phase);
        float blur=clamp(length(fwidth(bay))*.47,.001,.026);
        vec3 marble=sampleAt(vec2(863.,331.)+vec2(155.,435.)*tile(mat2(2.7,.83,-.37,2.18)*bay));
        vec3 darkWine=rouge*vec3(.74,.53,.47)+marble*.132;
        vec3 pale=cream*.91+marble*.15;
        vec3 ash=(vec3(.292,.301,.276)+marble.bgr*.63)*(.71+.39*grain1);
        vec3 amber=vec3(.422,.21,.085)*(.615+marble.r+grain1*.519);
        float stepStone=floor((r-.697)*5.14);
        float facet=fract((r-.697)*5.14)-.5;
        float flag=step(.5,fract(turn+stepStone*.5));
        vec3 fragment=mix(ash,pale,flag*.54);
        float diamond=abs(facet)+abs(theta-.295)*2.45;
        color=mix(fragment,mix(pale*.98,ash*.756,step(.5,fract(2.*turn))),1.-smoothstep(.44-blur,.46+blur,diamond));
        color=mix(color,amber,band(r-1.382,.111,blur));
        color=mix(color,darkWine,band(r-2.126,.132,blur));
        color=mix(color,amber,band(r-2.126,.132,blur)*band(theta,.089,blur));
        float rayWidth=band(theta,.144,blur);
        float knot=band(r-1.381,.104,blur)*(1.-smoothstep(.94,1.05,abs(r-1.381)/.115+1.-theta/.15));
        color=mix(color,mix(darkWine,pale,knot),rayWidth*band(r-1.341,.654,blur));
        color=mix(color,pale,band(r,.709,blur));
        color=mix(color,vec3(.036,.029,.027)+.084*marble,band(r,.608,blur));
        float square=max(abs(bay.x),abs(bay.y));
        vec3 corner=mix(darkWine,pale,band(square-2.54,.104,blur));
        color=mix(color,corner,smoothstep(2.452-blur,2.452+blur,r));
        color=mix(color,pale,band(r-2.354,.094,blur));
        color=mix(color,pale*.87,band(square-2.685,.039,blur));
        if(square>2.725){
         vec2 strip=abs(bay.x)>abs(bay.y)?bay:bay.yx;
         float tileMax=max(abs(fract(strip.y/.796+.5)-.5),abs(fract((abs(strip.x)-3.116)/.796+.5)-.5));
         color=mix(darkWine,amber,band(tileMax-.368,.05,blur));
         color=mix(color,pale,band(tileMax-.242,.035,blur));
         color=mix(color,ash,band(tileMax,.2,blur));
        }
        color*=.918+.112*grain1;
      #endif
      #ifdef BAY339
        // AD100457. Each square has four clipped corners. At each
        // intersection four small triangles form a two-tone stone knot.
        bay.y-=.52;
        vec2 cell=bay/.349;
        vec2 key=floor(cell), local=abs(fract(cell)-.5);
        float pattern=mod(key.x+key.y,2.);
        float blur=clamp(length(fwidth(cell))*.387,.003,.125);
        float dist=max(abs(bay.x),abs(bay.y)),r=length(bay);
        float count=hash(key);
        vec3 rock=sampleAt(vec2(862.,327.)+vec2(144.,481.)*tile(mat2(1.63,-.63,.43,2.34)*bay+count));
        vec3 fleck=texture2D(grain,3.47*bay+count).rgb;
        vec3 verde=vec3(.009,.018,.015)+rock.bgr*.218;
        vec3 garnet=rouge*vec3(.599,.341,.284)+rock*.061;
        vec3 honey=vec3(.198,.122,.065)*(.505+grain1*.671)+rock*.322;
        vec3 alabaster=cream*.799+.154*rock;
        vec3 flag=mix(honey,mix(verde,garnet,step(.5,mod(key.x,2.))),pattern);
        float corner=local.x+local.y;
        vec2 cornerXY=fract(cell+.5)-.5;
        float diagonal=step(0.,cornerXY.x*cornerXY.y);
        float inner=1.-smoothstep(.706-blur,.706+blur,corner);
        vec3 dark=mix(verde,garnet,step(local.y,local.x));
        vec3 tessera=mix(alabaster,dark,abs(diagonal-inner));
        color=mix(flag,tessera,smoothstep(.539-blur,.539+blur,corner));
        color*=.712+.447*count-.294*smoothstep(.491-blur,.50+blur,max(local.x,local.y));
        color=mix(color,vec3(.156,.097,.069),smoothstep(.076,.241,blur));
        float width=blur*.349;
        color=mix(color,verde*1.44,band(dist,1.048,width));
        color=mix(color,alabaster,band(dist,.932,width));
        color=mix(color,garnet*1.74,band(r,.664,width));
        color*=.624+.698*fleck.g+.204*rock.r;
        color+=vec3(.123,.091,.055)*smoothstep(.597,.77,rock.r+fleck.r*.535);
        color=mix(color,honey,smoothstep(2.927-width,2.927+width,dist));
        color=mix(color,garnet,band(dist-3.047,.097,width));
        color=mix(color,alabaster,band(dist-3.166,.021,width));
        if(dist>3.188){
         float fine=abs(fract(bay.x/.329)+fract(bay.y/.329)-1.);
         color=mix(alabaster,honey,smoothstep(.4-blur,.4+blur,fine));
        }
      #endif
      #ifdef BAY343
        inlay=step(3.01,abs(bay.x));
      #endif
      if(inlay>.5){
       vec2 st1=fract(bay.yx/.77+.5);
       float frame=max(abs(st1.x-.5),abs(st1.y-.5));
       color=mix(rouge,cream,band(frame-.325,.065,.009));
      }
     }
     float shadow=foot(p.xz-vec2(cases.x,.31),vec2(1.18,.318))+foot(p.xz-vec2(cases.y,.45),vec2(.81,.36))+foot(p.xz-vec2(cases.z,.45),vec2(.81,.36));
     float windowLight=east?exp(-sq((p.z+2.)*.28)):shine(p.x+.34*(5.-p.z));
     if(east)shadow=0.;
     #ifdef BAY341
       vec2 hall=p.xz-vec2(axis,3.185);
       shadow=foot(hall,vec2(.847,1.359))
        +foot(hall-vec2(-.31,-4.777),vec2(1.38,.62))
        +foot(hall-vec2(0.,4.44),vec2(2.914,.46))
        +foot(hall-vec2(2.57,3.08),vec2(.321,.697));
       vec2 sun=hall+vec2(.37*hall.y,3.12);
       float glow=band(sun.x,1.28,.27)*band(sun.y,1.32,.27);
       float grid=max(band(abs(sun.x)-.56,.057,.078),band(abs(sun.y)-.48,.077,.083));
       color*=1.+.815*glow*(1.-.59*grid);
       color+=vec3(.074,.054,.03)*glow;
     #endif
     #ifdef BAY342
       vec2 q4=p.xz-vec2(axis,3.185+4.417);
       shadow=foot(q4,vec2(2.13,.442))+.14*foot(q4+vec2(.08,.19),vec2(2.22,.56));
       shadow+=foot(q4+vec2(2.48,1.317),vec2(.059,.421));
     #endif
     #ifdef BAY343
       vec2 local=p.xz-vec2(axis-3.51,3.185);
       shadow=foot(local-vec2(3.49,.0),vec2(2.23,1.06))
         +foot(local-vec2(3.51,4.44),vec2(3.26,.39))
         +foot(local-vec2(6.62,-3.36),vec2(.35,1.29));
       shadow+=.145*foot(local-vec2(3.35,.65),vec2(2.27,1.14));
     #endif
     #ifdef BAY340
       vec2 room340=p.xz-vec2(axis,3.185);
       float radius340=length(room340);
       shadow=.816*foot(room340,vec2(.423))+.121*exp(-sq(length(room340-vec2(-.22,.29))*.91));
       shadow+=foot(room340-vec2(-.74,4.41),vec2(3.01,.464));
       float post=fract((atan(room340.y,room340.x)-.017)*.95493+.5)-.5;
       shadow+=.338*exp(-sq((radius340-1.36)*32.)-sq(post*42.));
       shadow+=.122*exp(-sq((length(room340-vec2(-.076,.108))-1.36)*18.));
       vec2 sky=room340+vec2(room340.y*.291,3.681);
       float southSun=band(sky.x,1.416,.26)*band(sky.y,1.645,.344);
       float sash=band(abs(sky.x)-.65,.066,.105)+band(sky.x,.054,.079)+band(abs(sky.y)-.78,.085,.13);
       color*=.935+southSun*.785*(1.-min(.69,.54*sash));
       color+=vec3(.048,.051,.063)*southSun;
     #endif
     #ifdef BAY339
       vec2 hall339=p.xz-vec2(axis,3.185);
       float altar339=length(hall339);
       shadow=.69*exp(-sq(max(0.,altar339-.307)*19.));
       shadow+=.28*exp(-sq(length((hall339-vec2(-.167,.24))*vec2(2.35,1.67))));
       shadow+=foot(hall339-vec2(-.13,4.55),vec2(1.09,.35))+foot(hall339-vec2(-2.93,3.665),vec2(.35,1.28));
       vec2 sun339=hall339+vec2(.24*hall339.y,2.79);
       float light339=band(sun339.x,1.394,.367)*band(sun339.y,1.768,.27);
       float bar339=band(abs(sun339.x)-.51,.051,.132)+band(abs(sun339.y)-.774,.079,.184);
       color*=.977+.811*light339*(1.-.51*bar339);
       color+=vec3(.027,.032,.041)*light339;
     #endif
     color*=.55+.18*wash+.14*windowLight+.11*bays(p.x,.68)*south;
     vec3 ray=reflect(-v,n);
     ray.xz+=.044*(texture2D(grain,uv*.63).rg-.55);
     vec3 image=reflection(ray,.24);
     if(east){
      float highlight=exp(-sq((p.x-axis)*.57))*max(0.,-ray.z);
      image=mix(vec3(.268,.176,.128),vec3(.95,.843,.76),.54*highlight+.31*abs(ray.x));
     }
     #ifdef BAY341
       vec2 slope1=ray.xz/max(ray.y,.085);
       vec2 top1=hall+.265*slope1;
       float plinth1=band(top1.x,.85,.078)*band(top1.y,1.369,.086);
       image=mix(image,vec3(.041,.038,.034),plinth1);
       vec2 side1=hall+.462*slope1;
       image=mix(image,vec3(.081,.072,.068),band(side1.y-4.43,.49,.14));
       for(int j=0;j<5;j++){
        vec2 h=hall+slope1*(.555+.376*float(j));
        float frame=band(abs(h.x)-.787,.056,.092)*band(h.y,1.36,.166);
        float doors=band(h.y-4.51,.153,.194)*band(h.x+.279,1.22,.196);
        image=mix(image,vec3(.031,.026,.023),frame*.69);
        image=mix(image,vec3(.71,.582,.39),doors*.79);
       }
       vec2 noon=hall+slope1*2.221;
       image+=vec3(.864,.697,.427)*band(noon.y,1.295,.23)*band(abs(noon.x)-.68,.106,.231);
     #endif
     #ifdef BAY342
       vec2 slope4=ray.xz/max(.08,ray.y);
       vec2 echo4=q4+slope4*.45;
       float base4=band(echo4.x,2.14,.081)*band(echo4.y,.425,.13);
       image=mix(image,vec3(.034,.037,.043),base4);
       for(int i=0;i<4;i++){
        vec2 r4=q4+slope4*(.69+float(i)*.47);
        float t=band(abs(r4.x)-.757,.047,.112)+band(abs(r4.x)-1.877,.042,.106);
        image=mix(image,vec3(.046,.032,.028),t*band(r4.y,.431,.16));
       }
       vec2 lit=q4+slope4*2.223;
       image+=vec3(.686,.543,.31)*band(lit.x,1.9,.29)*band(lit.y,.15,.166);
     #endif
     #ifdef BAY343
       // Intersect mirror rays with the podium top and two levels of
       // the larger marbles. Roughness broadens the reflection with height.
       vec2 slope=ray.xz/max(.09,ray.y);
       vec2 echo=local+slope*.46;
       float stage=band(echo.x-3.49,2.32,.12)*band(echo.y,1.135,.12);
       image=mix(image,vec3(.059,.047,.039),stage);
       for(int i=0;i<4;i++){
         float y=.64+float(i)*.291;
         vec2 e=local+slope*y;
         float blur=.14+.16*y;
         float marble=band(e.x-1.901,.21,blur)*band(e.y,.31,blur)
          +band(e.x-2.73,.285,blur)*(band(e.y-.52,.215,blur)+band(e.y+.615,.31,blur))
          +band(e.x-5.19,.325,blur)*band(e.y,.76,blur)
          +band(e.y-4.33,.145,blur)*band(e.x-3.51,3.06,blur);
         image=mix(image,vec3(.77,.58,.41),min(.76,marble*.68));
       }
     #endif
     #ifdef BAY340
       // Intersect the reflected view with the upper bowl, steel
       // pedestal, circular handrail and south bench. Keep edges soft.
       vec2 slope340=ray.xz/max(ray.y,.066);
       vec2 bench340=room340+slope340*.469;
       image=mix(image,vec3(.041,.039,.036),band(bench340.x+.74,3.02,.12)*band(bench340.y-4.41,.49,.12));
       vec2 bowl340=room340+1.72*slope340;
       float d340=length(bowl340*vec2(.912,.94));
       float shade340=.46+.17*smoothstep(.05,.58,d340);
       image=mix(image,vec3(1.,.926,.773)*shade340,band(d340,.813,.295));
       for(int i=0;i<5;i++){
         vec2 q340=room340+slope340*(.14+.24*float(i));
         image=mix(image,vec3(.032,.027,.024),band(length(q340),i==0?.51:.248,.097));
       }
       image=mix(image,vec3(.11,.093,.079),band(length(room340+.5*slope340)-1.36,.017,.058));
       image+=vec3(.66,.69,.754)*band((room340+2.62*slope340).x,1.26,.42)*smoothstep(.56,.89,-ray.z);
     #endif
     #ifdef BAY339
       vec2 slope=ray.xz/max(.05,ray.y);
       // Virtual images of the central plinth, altar, cases and window.
       for(int i=0;i<5;i++){
         float h=.106+.19*float(i);
         vec2 pos=hall339+h*slope;
         float u=band(length(pos),i==0?.34:.266,.072+.082*h);
         image=mix(image,i==0?vec3(.035,.032,.025):vec3(.437,.395,.306),u);
         vec2 southCase=pos-vec2(-.13,4.55);
         vec2 westCase=pos-vec2(-2.93,3.665);
         image=mix(image,vec3(.026,.024,.024),max(band(southCase.x,1.09,.195)*band(southCase.y,.36,.13),band(westCase.x,.39,.144)*band(westCase.y,1.29,.18)));
       }
       float sky339=band((hall339+3.3*slope).x,1.33,.33)*smoothstep(.49,.924,-ray.z);
       image*=.54;
       image+=vec3(.675,.742,.923)*sky339;
       vec2 lid=hall339+2.374*slope;
       image+=vec3(1.23,.83,.396)*max(band(lid.x+.13,1.013,.148)*band(lid.y-4.55,.207,.212),band(lid.x+2.93,.211,.183)*band(lid.y-3.665,1.172,.132));
     #endif
     float spark=exp(-sq(ray.z/max(.01,ray.y)-.35)*74.)*pow(.5+.5*cos(3.6*(p.x+4.4*ray.x/max(.01,ray.y))),12.);
     #ifdef BAY339
       // Only the light bars over this transverse bay reflect in the paving.
       spark*=.245;
       color=mix(color,image,(.062+.306*fres)*(.76+grain1*.335));
     #else
       color=mix(color,image,(.113+.42*fres)*(.87+grain1*.19));
     #endif
     color+=spark*vec3(.71,.61,.44);
     color*=1.-min(.88,shadow);
     color*=mix(.49,1.,smoothstep(0.,1.04,edge)+.41*south*bays(p.x,.36));
    #endif
    #ifdef STONE
     vec2 a=q+vec2(p.z*.158,0.);
     vec3 normalPatch=sampleAt(vec2(136.,12.)+tile(mat2(.39,.12,-.063,.45)*a)*vec2(546.,434.));
     normalPatch=min(normalPatch,vec3(.242,.133,.109));
     vec2 cloud=texture2D(grain,a*.342).rg;
     vec3 quartz=sampleAt(vec2(831.,297.)+tile(mat2(.83,.32,-.49,.62)*a+.24*cloud)*vec2(176.,616.));
     float noise=texture2D(grain,q*.57).r;
     float vein=smoothstep(.23,.44,quartz.b);
     color=(normalPatch*.72+quartz*.29)*vec3(1.16,.99,.97);
     color+=vec3(.155,.137,.13)*vein;
     if(!east&&p.y<1.008)color=vec3(.105,.131,.133)+quartz.bgr*.44+vein*.115;
     if(p.y<.228)color=vec3(.024,.021,.021)+quartz*.062;
     if(!east&&edge>.147&&edge<.41)color*=vec3(.7,.71,.77);
     float light=.78+.32*wash+.41*sin(p.y*.72);
     color*=light*(.69+.31*abs(n.z))*(.92+.15*noise);
     color*=.57+.43*smoothstep(.0,1.84,p.y);
     color*=1.-.45*smoothstep(3.66,4.15,p.y);
     if(east){
       vec2 ashlar=abs(fract(q*vec2(.75,1.95))-.5);
       color*=vec3(.89,.83,.79)*(1.-.27*smoothstep(.494,.5,max(ashlar.x,ashlar.y)));
       color+=vec3(.021,.047,.067)*wash*smoothstep(.22,.68,p.y);
       float pool=exp(-sq((p.y-2.36)*.72))*exp(-sq((p.z-1.84)*.81));
       color*=.81+.34*pool;
       color*=1.-.16*smoothstep(6.4,8.14,p.z);
     }
     color=mix(color,reflection(reflect(-v,n),.17+noise*.121),.038+.163*fres);
     #ifdef PERGAMON
       // Sample only unoccupied stone on the south wall. Counter-rotate
       // the two patches so the quartz bands do not repeat in lockstep.
       vec2 s340=vec2(p.x-axis,p.y);
       vec2 warp340=texture2D(grain,s340*.317).rg-.5;
       vec3 rock340=slab340(vec2(97.,464.)+vec2(435.,142.)*
        tile(vec2(.452,.91)*s340+warp340*.091+vec2(.18,.07)));
       vec3 quartz340=slab340(vec2(621.,226.)+vec2(304.,214.)*
        tile(mat2(-.77,.17,.25,.734)*s340+warp340*.182));
       vec3 field340=rock340*.674+quartz340*.542;
       if(p.y<.993)field340=mix(field340,field340.bgr,.45)*vec3(.539,.566,.532);
       if(p.y<.224)field340=field340*.173;
       float rise340=exp(-sq((s340.y-1.96)*.53));
       float flank340=exp(-sq((abs(s340.x)-2.413)*.837));
       float rim340=smoothstep(4.412,4.49,p.y)*exp(-sq((p.y-4.52)*3.76))*(1.-band(abs(s340.x)-2.413,1.043,.232));
       float glow340=exp(-sq(s340.x*.285)-sq((s340.y-5.1)*.811));
       color=field340*(.693+.46*rise340-.19*flank340);
       color+=vec3(.74,.478,.228)*rim340+vec3(.22,.139,.084)*glow340;
       color*=1.-.36*band(p.y-3.896,.055,.148)*(1.-flank340);
       vec3 echo340=reflect(-v,n);
       vec2 wnd340=s340+echo340.xy*7.81;
       float grid340=band(wnd340.x,.036,.08)+band(abs(wnd340.x)-.611,.05,.071)+band(wnd340.y-3.44,.054,.08);
       float sky340=band(wnd340.x,1.216,.36)*band(wnd340.y-3.42,1.43,.374);
       color+=vec3(.191,.257,.366)*sky340*(1.-.53*min(1.,grid340));
       float occlusion=foot(s340-vec2(-.146,1.494),vec2(.24,.634));
       occlusion+=.61*foot(s340-vec2(1.478,1.47),vec2(.065,.111))+.55*foot(s340-vec2(.818,1.47),vec2(.061,.101));
       occlusion+=.73*foot(s340-vec2(-1.313,.846),vec2(.16,.316));
       occlusion+=foot(s340-vec2(-2.82,1.216),vec2(.827,.684));
       color*=1.-.689*min(1.,occlusion);
       color*=.74+.26*smoothstep(.32,1.071,p.y);
     #endif
     #ifdef LAGIDE
       // Two bare stretches of red-veined marble between the cornice
       // and case heads, sampled in the original 2200 x 1642 plate.
       vec2 face=vec2(abs(n.z)>.65?p.x-axis:p.z-3.185,p.y);
       vec2 cloud339=texture2D(grain,face*.263).rg-.5;
       vec3 stoneA=slab340(vec2(299.,311.)+vec2(235.,281.)*tile(mat2(.531,.21,-.097,.624)*face+cloud339*.145));
       vec3 stoneB=slab340(vec2(1065.,413.)+vec2(278.,253.)*tile(mat2(-.463,.149,.227,.67)*face+cloud339*.179));
       color=stoneA*.767+stoneB*.679;
       if(p.y<1.009)color=color.bgr*vec3(.625,.711,.617);
       if(p.y<.239)color*=.184;
       float warm=abs(n.z)>.65?band(face.x+.13,1.063,.14):band(face.x-3.665,1.281,.15);
       warm*=band(p.y-1.47,.914,.124);
       float pool339=warm*exp(-sq((p.y-2.261)*1.404));
       color*=.623+.499*smoothstep(.31,2.4,p.y)+.972*pool339;
       color+=vec3(.147,.075,.024)*pool339;
       color*=1.-.28*exp(-sq((p.y-3.88)*5.67));
       vec3 reflected=reflect(-v,n);
       vec2 sky=face+reflected.xy*8.6;
       float frame=band(abs(sky.x)-.63,.06,.11)+band(sky.x,.046,.085)+band(sky.y-3.,.066,.092);
       color+=vec3(.194,.278,.405)*band(sky.x,1.29,.27)*band(sky.y-3.,1.29,.23)*(1.-.657*min(1.,frame));
       if(p.y>4.32)color=vec3(.668,.451,.284)*(.591+.398*noise)+vec3(.542,.291,.127)*exp(-sq((p.y-4.597)*2.13));
     #endif
     color*=1.-.23*band(p.y-1.008,.003,.002);
    #endif
    #ifdef VAULT
     float u=atan(p.z-2.665,max(.01,p.y-4.47))*2.41;
     vec2 a=east?vec2(p.z/1.09,(p.y+.33*p.x)/.593):vec2(p.x/1.09,u/.593);
     a.x+=.5*mod(floor(a.y),2.);
     vec2 seam=abs(fract(a)-.5);
     float joint=smoothstep(.492,.5,max(seam.x,seam.y));
     vec3 plaster=texture2D(grain,vec2(p.x,u)*.39).rgb;
     float rib=abs(mod(p.x-1.178+2.70,5.40)-2.70);
     color=vec3(.827,.62,.387)*(.88+.23*plaster+.08*hash(floor(a))-.125*joint);
     color*=.835+.133*wash+.24*smoothstep(5.,6.89,p.y)+.27*exp(-sq((edge-.52)*1.33));
     color*=.77+.23*smoothstep(.08,.56,rib);
     color+=vec3(.49,.354,.216)*exp(-sq((edge-.397)*3.63));
     color*=.77+.23*abs(n.y);
     if(east)color*=.61+.39*smoothstep(3.9,6.4,p.y);
    #endif
    #ifdef FRIEZE
     float x=tile(vec2((p.x+p.z)*1.138,0.)).x;
     float h=1.-st.y;
     vec2 pixel=vec2(826.+x*196.,4.+x*186.+h*(46.-x*7.));
     color=sampleAt(pixel)*vec3(1.38,1.16,.93)*(.68+.27*wash+.27*st.y);
    #endif
    #ifdef GLASS
     color=reflection(reflect(-v,n),.105);
     opacity=.045+.164*fres;
     float lamp=exp(-2790.*sq(v.y-.242))*pow(abs(cos(v.x*8.3)),628.);
     color+=lamp*vec3(2.,1.92,1.57);
     opacity+=lamp*.19;
     #ifdef LAGIDE
       vec3 mirror=reflect(-v,n);
       vec2 sky=p.xy-vec2(axis,3.24)+mirror.xy*(p.z+2.82)/max(.13,-mirror.z);
       float pane=band(sky.x,1.381,.157)*band(sky.y,1.492,.179)*smoothstep(.1,.53,-mirror.z);
       float mullion=band(abs(sky.x)-.692,.048,.072)+band(sky.x,.043,.051)+band(sky.y,.054,.082);
       float daylight=pane*(1.-.83*min(1.,mullion));
       color=mix(color,vec3(.521,.709,.93),daylight);
       opacity+=.165*daylight+.059*exp(-sq((p.y-2.369)*14.));
     #endif
    #endif
    #ifdef LINING
     float grey=texture2D(grain,st*1.62).r;
     float rim=smoothstep(0.,.134,min(st.x,1.-st.x));
     float footLight=smoothstep(0.,.41,st.y);
     color=mix(vec3(.124,.046,.029),vec3(.103,.082,.058),step(13.,p.x));
     color*=(.65+.85*grey)*(.71+.34*rim)*(.76+.47*footLight);
     if(p.x>13.){
       color+=vec3(.716,.601,.435)*(.15+.85*rim)*exp(-4.6*(1.-st.y));
       color*=.69+.19*grey+.12*sin(st.x*12.);
       vec2 c=vec2(p.x-(p.x<17.?cases.y:cases.z),p.y);
       float shadow=p.x<17.?foot(c-vec2(-.55,.946),vec2(.139,.254))+foot(c-vec2(-.22,1.642),vec2(.089,.121))+foot(c-vec2(.466,1.58),vec2(.036,.134)):foot(c-vec2(.39,.98),vec2(.071,.34))+foot(c-vec2(-.5,1.034),vec2(.082,.223));
       color*=1.-.74*shadow;
     }
    #endif
    gl_FragColor=vec4(color,opacity);
    #include <colorspace_fragment>
   }`,
    defines: { [layer.toUpperCase()]: 1 },
  })
}
