import * as T from 'three'
import { fieldOrigin } from './fields.js'

// The vault, cabinet lights and the floor use the same local metre grid.
// Gloss is evaluated from the viewing direction and the reflected silhouettes.
export function fieldFinish(tex, style) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { [style]: 1 },
    transparent: style === 'GLAZING',
    depthWrite: style !== 'GLAZING',
    uniforms: {
      origin: { value: new T.Vector3(fieldOrigin[0], 0, fieldOrigin[1]) },
      grain: { value: tex('/textures/plaster.jpg') },
    },
    vertexShader: `varying vec3 p,n,v;varying vec2 st;uniform vec3 origin;
   void main(){
    vec4 pt=modelMatrix*vec4(position,1.);
    p=pt.xyz-origin;n=mat3(modelMatrix)*normal;v=cameraPosition-pt.xyz;
    st=uv;
    gl_Position=projectionMatrix*viewMatrix*pt;
   }`,
    fragmentShader: `varying vec3 p,n,v;varying vec2 st;uniform sampler2D grain;
   float sq(float a){return a*a;}
   float pool(vec2 q,vec2 scale){q/=scale;return exp(-dot(q,q));}
   float footprint(vec2 q,vec2 dims,float blur){
    return pool(max(vec2(0.),abs(q)-dims),vec2(blur));
   }
   float joint(vec2 st){
    vec2 f=clamp(fwidth(st)*.47,vec2(.0003),vec2(.14));
    vec2 edge=1.-smoothstep(vec2(.0028)-f,vec2(.0028)+f,abs(fract(st+.5)-.5));
    return max(edge.x,edge.y)*min(1.,.016/(f.x+f.y));
   }
   float randomAt(vec2 q){
    vec3 s=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
    s+=dot(s,s.yzx+33.33);
    return fract((s.x+s.y)*s.z);
   }
   void main(){
    vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
    vec2 q=p.xz;
    float ax=abs(p.x),h=p.y,z=p.z;
    vec2 uv=abs(N.y)>.74?q:vec2(abs(N.x)>.7?z:p.x,h);
    #ifdef VAULT
    uv=vec2(atan(p.x,h-4.76)*4.34,z);
    #endif
    vec3 g=texture2D(grain,.54*uv).rgb;
    float fleck=texture2D(grain,uv*3.31).r;
    float stone=.737+.38*g.r+.153*fleck;
    float east=pool(vec2(p.x-4.296,z-2.12),vec2(3.03,2.1));
    float west=pool(vec2(p.x+7.855,z-4.78),vec2(3.,2.81));
    vec3 c=vec3(.61,.454,.313)*stone;
    float alpha=1.;
    #if defined(ASHLAR)||defined(VAULT)
     vec2 grid=uv/vec2(1.081,.535);
     grid.x+=.5*mod(floor(grid.y),2.);
     c*=.963+.074*randomAt(floor(grid))-.143*joint(grid);
     float wash=pool(vec2(ax-1.72,z-2.27),vec2(2.2,3.));
     float ceiling=pool(vec2(ax-1.92,h-6.5),vec2(2.19,2.7));
     c*=.74+.139*N.y+.144*smoothstep(.12,3.,h)+.25*wash+.235*ceiling;
     c+=vec3(.26,.28,.32)*(east+west)+vec3(.204,.133,.078)*pool(vec2(p.x+.2,z+5.),vec2(2.7,1.2))*smoothstep(.2,3.,h);
     c*=.69+.31*smoothstep(.04,.68,h);
     c*=1.-.41*footprint(vec2(z-2.395,h-1.521),vec2(2.101,.703),.145)*smoothstep(3.89,4.31,-p.x);
     c*=1.-.29*pool(vec2(p.x+10.,z+.5),vec2(3.,3.));
    #endif
    #ifdef CASE
     c=vec3(.604,.456,.34)*stone*(.89+.061*N.z+.054*N.y+.168*east);
     c*=.76+.24*smoothstep(.03,.27,h);
     c*=1.-.24*exp(-sq((h-2.984)*261.));
     c+=vec3(.196,.154,.116)*pool(vec2(ax-1.24,h-2.221),vec2(.32,.91));
    #endif
    #ifdef PAVING
     float grit=randomAt(floor(q*284.));
     float chip=.76*randomAt(floor(q*159.))+.24*fleck;
     float aa=clamp(.008/length(fwidth(q)),.13,1.);
     float mineral=(grit-.56)*.115+pow(chip,6.)*.39;
     vec3 tile=vec3(.428,.188,.123)*(stone-.092)+mineral*aa;
     float panel=footprint(q+vec2(0.,.27),vec2(2.404,2.215),.005);
     float gap=joint(q/vec2(1.043,.823));
     c=mix(tile*(1.-.22*gap),vec3(.638,.477,.346)*stone*(1.-.123*joint(q/vec2(.525,1.042))),panel);
     if(p.x< -4.4)c=vec3(.291,.192,.15)*stone*(1.-.203*joint(q/vec2(.898,.743)));
     if(p.x< -7.61&&abs(z+.44)<2.415)c=vec3(.36,.253,.185)*stone*(1.-.43*joint((q+.44)/vec2(.745,.803)));
     float show=footprint(vec2(ax-1.635,z+.27),vec2(.43,2.12),.259);
     float base=footprint(q+vec2(0.,2.115),vec2(.467,.39),.164);
     float shade=footprint(vec2(ax-1.635,z+.27),vec2(.43,2.12),1.1);
     c*=.756+.47*east+.293*west-.302*shade;
     c+=vec3(.211,.148,.101)*pool(vec2(p.x,z-4.04),vec2(3.3,1.26));
     vec3 ray=reflect(-V,normalize(vec3((fleck-.5)*.055,1.,(g.b-.54)*.073)));
     vec2 at=q+ray.xz/max(.001,ray.y)*.81;
     float fres=pow(1.-abs(V.y),3.);
     c*=1.-.37*footprint(at+vec2(0.,2.115),vec2(.463,.385),.118);
     c+=vec3(.174,.134,.081)*footprint(vec2(abs(at.x)-1.634,at.y+.27),vec2(.43,2.12),.124)*(.35+fres);
     c+=vec3(.345,.356,.389)*pool(q-vec2(3.38,2.014),vec2(3.4,.959))*(.31+fres);
     c+=vec3(.563,.419,.251)*pool(q-vec2(-7.59,-.44),vec2(1.152,.344));
     c*=1.-.7*max(base,show);
     c*=.653+.347*smoothstep(.01,.32,5.07-abs(z));
    #endif
    #ifdef CHAPEL
     c=vec3(.489,.364,.234)*stone*(.72+.22*N.x+.17*N.y);
     float light=pool(vec2(z+.44,h-1.44),vec2(.866,1.982));
     c*=.78+.236*light-.132*joint(uv/vec2(.959,.575));
     c*=.713+.287*smoothstep(.0,.219,abs(p.x+7.63)+min(.271,abs(abs(z+.44)-.506)));
     c*=.84+.16*smoothstep(0.,.381,h);
     c+=vec3(.331,.251,.17)*pool(vec2(z+.44,h-1.394),vec2(.66,2.367));
    #endif
    #ifdef GLAZING
     float along=abs(N.x)>.78?R.x:R.z;
     vec3 hit=p+R*(3.811/max(abs(along),.001));
     vec2 a=vec2(abs(N.x)>.78?hit.z:hit.x,hit.y);
     float window=footprint(a-vec2(2.41,3.064),vec2(1.51,2.97),.137);
     float strip=pool(vec2(a.x,a.y-2.214),vec2(2.87,.047));
     float fres=1.-abs(dot(V,N));
     alpha=.028+.26*fres*fres*fres+.094*window+.146*strip;
     c=vec3(.487,.654,.703)+.19*window+.25*strip;
    #endif
    gl_FragColor=vec4(c,alpha);
    #include <colorspace_fragment>
   }`,
  })
}
