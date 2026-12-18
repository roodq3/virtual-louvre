import * as T from 'three'
import { midiOrigin } from './midi.js'

// One local coordinate system for light, paving and stone, even after the
// static meshes have been combined into a single draw call per material.
export function midiFinish(texture, kind) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [kind]: 1 },
    uniforms: {
      origin: { value: new T.Vector3(midiOrigin[0], 0, midiOrigin[1]) },
      stone: { value: texture('/textures/plaster.jpg') },
      shell: { value: texture('/rooms/midiVault.jpg') },
    },
    vertexShader: `uniform vec3 origin; varying vec3 p,n,v; varying vec2 st;
   void main(){
    vec4 r=modelMatrix*vec4(position,1.);
    p=r.xyz-origin;v=cameraPosition-r.xyz;n=mat3(modelMatrix)*normal;st=uv;
    gl_Position=projectionMatrix*viewMatrix*r;
   }`,
    fragmentShader: `uniform sampler2D stone,shell;varying vec3 p,n,v;varying vec2 st;
   float zone(vec2 q){return exp(-dot(q,q));}
   float sq(float a){return a*a;}
   float oval(vec2 a,vec2 s,float spread){return zone(max(abs(a)-s,vec2(0.))/spread);}
   float band(float d,float width){
    float w=.58*fwidth(d)+.0003;
    return (1.-smoothstep(width,width+w,abs(d)))*min(1.,(width+.0001)/w);
   }
   void main(){
    vec3 N=normalize(n),V=normalize(v);float x=p.x,y=p.y,z=p.z,a=abs(x);
    vec2 q=abs(N.y)>.69?p.xz:vec2(abs(N.x)>.69?z:x,y);
    float g=texture2D(stone,q*.47).r;
    float f=texture2D(stone,q*2.51).r;
    vec3 c;
    float shaft=zone((p.xz-vec2(4.9,4.2))*vec2(.21,.31));
    float south=zone((vec2(a,z)-vec2(3.45,14.4))*vec2(.32,.26));
    #ifdef MIDI_FLOOR
      // Diagonal black and white marble bounded by two dark fillets.
      vec2 tile=vec2(x+z,z-x)/.347+vec2(.42);
      vec2 id=floor(tile);
      vec2 d=fract(tile)-.5;
      float edge=.5-max(abs(d.x),abs(d.y));
      float parity=mod(id.x+id.y,2.);
      float seed=fract(sin(dot(id,vec2(19.12,48.73)))*981.13);
      float border=z>5.62?a-1.166:max(0.,a-5.55);
      if(z>5.62&&a>1.172&&a<1.338)parity=0.;
      if(z<5.62&&a>5.44)parity=0.;
      if(a>1.17&&z>5.48)parity=0.;
      vec3 cream=vec3(.78,.749,.675)*(.84+.118*seed+g*.188+.09*f);
      vec3 ink=vec3(.035,.031,.029)*(.512+.46*g+.46*seed+.3*f);
      float r=x*.48-z*.82+g*.18+f*.039+seed*4.;
      c=mix(ink,cream,parity)*(1.-.14*band(edge,.0015));
      c+=.024*band(sin(17.*r),.052)*g;
      float shade=oval(p.xz-vec2(0.,10.3),vec2(.60,1.73),.37);
      shade+=.83*oval(p.xz-vec2(-5.475,1.19),vec2(.22),.25);
      for(int i=0;i<3;i++)shade+=oval(vec2(a-1.615,z-6.23-4.026*float(i)),vec2(.433),.33);
      shade+=.9*oval(p.xz-vec2(0.,.45),vec2(1.27,.4),.39);
      float edgeFade=min(min(6.04-a,14.66-z),z);
      c*=(.46+.31*shaft+.48*south+.115*g)*(.6+.4*smoothstep(.0,1.03,edgeFade));
      c*=1.-.72*clamp(shade,0.,1.);
      // Soft reflections of the paired south lights and the eastern bay.
      vec3 R=reflect(-V,vec3(0.,1.,0.));
      float glint=zone(vec2((abs(R.x)-.29)*6.7,(R.z-.91)*4.))+zone(vec2((R.x-.85)*5.,(R.z-.15)*3.));
      c+=vec3(.18,.21,.24)*glint*(.66+.39*f)*smoothstep(.03,.79,1.-V.y);
      c+=vec3(.065,.075,.1)*pow(1.-max(.0,V.y),3.);
    #elif defined(MIDI_SKY)
      c=mix(vec3(.68,.741,.79),vec3(1.,.975,.895),smoothstep(.0,.91,st.y));
      c*=.82+.18*smoothstep(.0,.097,min(st.x,1.-st.x))+.043*g;
      c+=.05*zone((st-vec2(.38,.64))*2.8);
    #else
      vec2 xy=vec2(fract(q.x*.55+.31),fract(q.y/.536));
      float foot=.72+.28*smoothstep(0.,1.33,y);
      // Shaft detail from the original 2020 view, cropped in normalised
      // coordinates on the right of the foreground column.
      vec3 grain=texture2D(shell,vec2(.123+.039*xy.x,.587+.048*xy.y)).rgb;
      c=vec3(.759,.638,.481)*(.762+.27*g+.123*f);
      c*=.89+.23*clamp(grain.r*2.5,.0,1.);
      #ifdef MIDI_WALL
        float row=mod(floor(q.y/.495),2.);
        float joint=band(fract(q.y/.495+.5)-.5,.0045);
        c*=1.-.245*joint-.088*band(fract(q.x*.67+row*.5+.5)-.5,.0028);
        c*=1.-.24*zone(vec2((a-1.53)*5.,(z-14.6)*1.33));
      #endif
      #ifdef MIDI_ROUGE
        float veins=sin(x*108.+z*89.+y*68.+f*17.+14.*g);
        c=mix(vec3(.121,.045,.036),vec3(.83,.735,.612),smoothstep(.84,1.,veins)*g);
      #endif
      float ambient=.37+.19*shaft+.17*south+.14*g+.108*N.y;
      float key=max(0.,dot(N,normalize(vec3(.86,.64,.35))));
      float back=max(0.,dot(N,normalize(vec3(-.47,.74,.73))));
      c*=foot*(ambient+.258*key+.124*back);
      c*=.91+.12*N.y;
      c*=.75+.25*smoothstep(-2.3,.65,y);
      c*=1.-.1*smoothstep(6.2,9.9,y);
      c+=vec3(.16,.152,.119)*zone(vec2(x*.57,(y-7.47)*.91))*smoothstep(10.4,14.4,z);
      c+=vec3(.087,.107,.128)*max(0.,N.x)*south;
      c+=vec3(.07,.065,.06)*pow(1.-abs(dot(N,V)),3.);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
  })
}
