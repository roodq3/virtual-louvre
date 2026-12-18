import * as T from 'three'
import { craftOrigin, displays } from './crafts.js'

// CD201334 shows warm recessed lights against a dark back panel and
// daylight on the limestone return. The extra light is local to this bay.
export function craftFinish(tex, style) {
  const glass = style === 'GLASS'
  return new T.ShaderMaterial({
    defines: { [style]: 1 },
    side: T.DoubleSide,
    transparent: glass,
    depthWrite: !glass,
    uniforms: {
      grain: { value: tex('/textures/plaster.jpg') },
      origin: { value: new T.Vector3(craftOrigin[0], 0, craftOrigin[1]) },
      cases: {
        value: Object.entries(displays).map(
          ([i, [x, z, w, d]]) =>
            new T.Vector4(
              x + (i === '9' ? 0 : i === '7' ? -d / 2 : d / 2),
              z - (i === '9' ? d / 2 : 0),
              (i === '9' ? w : d) / 2,
              (i === '9' ? d : w) / 2,
            ),
        ),
      },
    },
    vertexShader: `uniform vec3 origin;
    varying vec3 p,n,v;varying vec2 st;
    void main(){
     vec4 point=modelMatrix*vec4(position,1.);
     v=cameraPosition-point.xyz;n=mat3(modelMatrix)*normal;
     p=point.xyz-origin;st=uv;gl_Position=projectionMatrix*viewMatrix*point;
    }`,
    fragmentShader: `uniform sampler2D grain;uniform vec4 cases[4];
    varying vec3 p,n,v;varying vec2 st;
    float hash(vec2 a){vec3 b=fract(a.xyx*vec3(.113,.123,.107));b+=dot(b,b.zxy+33.33);return fract((b.x+b.y)*b.z);}
    float lightAt(vec2 p, vec2 scale){vec2 d=p/scale;return exp(-dot(d,d));}
    float seam(vec2 a){
     vec2 t=min(fract(a),1.-fract(a));
     vec2 aa=max(fwidth(a)*.58,vec2(.0001));
     vec2 f=(1.-smoothstep(vec2(.0009),.002+aa,t))*min(vec2(1.),.004/aa);
     return max(f.x,f.y);
    }
    void main(){
     vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
     vec2 q=p.xz;
     vec2 stone=abs(N.y)>.5?q:vec2(abs(N.x)>.5?p.z:p.x,p.y);
     float grit=texture2D(grain,stone*.436).g;
     float high=texture2D(grain,stone*2.37).g;
     float density=.745+.481*grit+.144*high;
     float warm=lightAt(q-vec2(7.5,5.1),vec2(2.,1.6));
     float day=lightAt(q-vec2(4.1,8.1),vec2(2.,2.7));
     vec3 c=vec3(.578,.46,.316)*density;
     float alpha=1.;
     #ifdef WALL
      vec2 tile=stone/vec2(1.153,.594);
      tile.x+=.5*mod(floor(tile.y),2.);
      c*=.868+.104*hash(floor(tile))-.143*seam(tile);
      c*=.58+.38*smoothstep(.02,.49,p.y);
      c*=.76+.274*smoothstep(.018,3.2,p.y);
      c+=vec3(.257,.295,.336)*day+vec3(.23,.197,.123)*warm;
      c+=vec3(.225,.158,.074)*lightAt(vec2(p.z-8.02,p.y-2.68),vec2(1.26,.515))*day;
      c*=.78+.22*smoothstep(.05,.9,min(min(abs(p.x),abs(p.z)),min(abs(11.16-p.x),abs(11.02-p.z))));
     #endif
     #ifdef BACK
      float edge=min(st.x,1.-st.x);
      float lights=pow(.5+.5*cos(st.x*31.416),2.);
      c=vec3(.050,.045,.041)*density*(.76+.3*st.y);
      c+=vec3(.195,.146,.08)*smoothstep(.58,1.,st.y)*(.69+.31*lights);
      c*=.44+.56*smoothstep(.0,.052,edge);
      c*=.92+.08*cos(st.y*45.);
     #endif
     #ifdef FLOOR
      float dist=100.;
      float cover=0.;
      vec3 reflection=vec3(0.);
      for(int j=0;j<4;j++){
       vec4 b=cases[j];
       vec2 gap=max(vec2(0.),abs(q-b.xy)-b.zw);
       dist=min(dist,length(gap));
       vec3 r=normalize(reflect(-V,normalize(vec3((high-.5)*.139,1.,(grit-.38)*.114))));
       vec2 forward=j==0?vec2(1.,0.):j==2?vec2(0.,1.):vec2(-1.,0.);
       vec2 axis=abs(forward.yx);
       float d=dot(q-b.xy,forward)-dot(b.zw,abs(forward));
       vec2 t=q+r.xz*(d/max(.001,-dot(r.xz,forward)));
       float span=max(0.,abs(dot(t-b.xy,axis))-dot(b.zw,axis));
       float h=d*r.y/max(.001,-dot(r.xz,forward));
       float occlusion=smoothstep(.02,.31,-dot(r.xz,forward))*step(.0,d)*exp(-9.*span*span);
       cover+=occlusion*(1.-smoothstep(1.8,3.25,h));
       reflection+=vec3(.68,.487,.304)*occlusion*exp(-6.*(h-2.455)*(h-2.455));
      }
      float rim=1.-smoothstep(.242,.262,dist);
      float specks=hash(floor(q*182.));
      float noise=hash(floor(q*385.));
      float detail=clamp(.008/length(fwidth(q)),.05,1.);
      vec3 red=vec3(.258,.097,.066)*density+detail*((noise-.5)*.116+pow(specks,8.)*.448);
      float band=1.-smoothstep(.26,.28,min(min(q.x,q.y),min(11.18-q.x,11.05-q.y)));
      c=mix(red,vec3(.536,.44,.326)*density,max(rim,band));
      float fres=.10+.42*pow(1.-abs(V.y),2.5);
      c*=.679+.246*warm+.25*day-.104*seam(q/1.24);
      c*=1.-fres*.74*clamp(cover,0.,1.);
      c+=reflection*fres*.47+vec3(.08,.074,.068)*day;
      c*=.46+.54*smoothstep(.0,.32,dist);
     #endif
     #ifdef GLASS
      if(abs(N.y)>.5){
        c=vec3(.25,.33,.282);alpha=.052+.12*(1.-abs(N.y*V.y));
      }else{
      float fres=pow(1.-abs(dot(N,V)),3.);
      float trim=1.-smoothstep(.0006,.0024,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
      float reflection=lightAt(vec2(abs(R.z)-.447,R.y-.27),vec2(.268,.037));
      float light=lightAt(vec2(abs(R.z)-.78,R.y+.09),vec2(.057,.57));
      float strip=1.-smoothstep(.010,.023,abs(R.z-.58));
      c=mix(vec3(.735,.769,.741),vec3(.136,.246,.189),trim);
      alpha=.023+.28*trim+.19*reflection+.123*light+.34*fres+.04*strip;
      // The facing cabinets reflect one another. Intersect the reflected
      // view with the opposite pane and its illuminated canopy.
      if(abs(N.x)>.95 && (abs(p.x-2.94)<.01 || abs(p.x-5.27)<.01)){
       vec4 other=p.x<4.?cases[1]:cases[0];
       vec2 hit=p.zy+R.zy*(2.33/max(.001,abs(R.x)));
       float u=hit.x-other.y;
       float pane=(1.-smoothstep(other.w-.02,other.w+.025,abs(u)))*smoothstep(.28,.38,hit.y)*(1.-smoothstep(2.48,2.58,hit.y));
       float top=exp(-pow(abs((hit.y-2.407)/.082),2.));
       float lamp=top*(.68+.32*cos(12.*u));
       float rails=pow(max(0.,cos(28.*(hit.y-.81))),48.);
       c=mix(c,vec3(.19,.163,.14)+lamp*vec3(1.,.81,.51)+rails*.067,pane*.84);
       alpha+=pane*(.041+.13*lamp);
      }
      }
     #endif
     gl_FragColor=vec4(c,alpha);
     #include <colorspace_fragment>
    }`,
  })
}
