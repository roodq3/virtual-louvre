import * as T from 'three'

// Read the resolved depth of the actual room. The view-space sample radius
// stays in metres when walking between the long galleries and the small cases.
const vertexShader = `
varying vec2 v;
void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}
`
const depth = `
varying vec2 v;
uniform sampler2D zMap;
uniform vec2 pixel;
uniform vec2 clipRange;
float metres(vec2 uv) {
  float z=texture2D(zMap,uv).x;
  return clipRange.x / (1.-z*(1.-clipRange.x/clipRange.y));
}
`
const contact =
  depth +
  `
uniform vec2 span;
vec3 viewPoint(vec2 uv){
  // Centre each lookup in the depth texel that supplied the distance.
  // Even render sizes otherwise straddle a row at half resolution.
  vec2 center=(floor(uv/pixel+.25)+.5)*pixel;
  return vec3((center-.5)*span,-1.)*metres(center);
}
vec3 tangentAt(vec2 axis, vec3 pos){
  vec3 a=pos-viewPoint(v-axis);
  vec3 b=viewPoint(v+axis)-pos;
  return abs(a.z)<abs(b.z)?a:b;
}
void main() {
  vec3 pos=viewPoint(v);
  float z=-pos.z;
  if(z>=37.){gl_FragColor=vec4(0.);return;}
  vec3 dx=tangentAt(vec2(pixel.x,0.),pos);
  vec3 dy=tangentAt(vec2(0.,pixel.y),pos);
  vec3 n=normalize(cross(dx,dy));
  float footprint=z*span.y*pixel.y;
  float bias=.0018+footprint*.26;
  float radius=min(.64,footprint*84.);
  // Interleaved spiral, with denser sampling at the base of frames and piers.
  float angle=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec2 dir=vec2(cos(angle),sin(angle));
  float occlusion=0.;
  for(int i=0; i<16; i++){
    float t=(float(i)+.75)/16.;
    vec2 off=dir*(1.7*pixel+(radius*t*t)/(span*z));
    vec2 uv=v+off;
    vec3 d=viewPoint(uv)-pos;
    float d2=dot(d,d);
    float facing=max(0.,(dot(d,n)-bias)*inversesqrt(d2+1.e-8)-.035);
    float cutoff=clamp(1.-d2/(radius*radius),0.,1.);
    vec2 border=min(uv,1.-uv);
    occlusion+=facing*cutoff*max(0.,sign(min(border.x,border.y)));
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  float ao=min(.57,occlusion*.145)*(1.-smoothstep(19.,37.,z));
  // Store linear depth alongside occlusion for the joint bilateral resolve.
  float code=z/38.;
  gl_FragColor=vec4(ao,floor(code*255.)/255.,fract(code*255.),1.);
}
`
const resolve =
  depth +
  `
uniform sampler2D albedo, shadows;
uniform vec2 stride;
void main(){
  vec3 c=texture2D(albedo,v).rgb;
  float z=metres(v);
  if(z<37.){
    vec2 grid=v/stride-.5;
    vec2 start=floor(grid);
    float sum=0., weight=.025;
    for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){
      vec2 cell=start+vec2(float(i),float(j));
      vec3 tap=texture2D(shadows,(cell+.5)*stride).rgb;
      float dz=(dot(tap.gb,vec2(38.,38./255.))-z)/(.011+.015*z);
      vec2 d=cell-grid;
      float w=exp(-.64*dot(d,d))/(1.+dz*dz);
      sum+=tap.r*w;
      weight+=w;
    }
    // Light returned from the ceiling is cooler than the display lamps.
    c*=1.-vec3(1.,.961,.886)*(sum/weight);
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
`

export function galleryLight(renderer) {
  const rt = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    colorSpace: T.SRGBColorSpace,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const ao = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  const uniforms = {
    albedo: { value: rt.texture },
    zMap: { value: rt.depthTexture },
    shadows: { value: ao.texture },
    span: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
    stride: { value: new T.Vector2() },
    clipRange: { value: new T.Vector2() },
  }
  const pass = (fragmentShader) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false })
  const estimate = pass(contact)
  const combine = pass(resolve)
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), estimate)
  quad.frustumCulled = false
  const ortho = new T.OrthographicCamera()
  return (scene, camera, width, height) => {
    rt.setSize(width, height)
    ao.setSize(Math.ceil(width / 2), Math.ceil(height / 2))
    uniforms.pixel.value.set(1 / width, 1 / height)
    uniforms.stride.value.set(1 / ao.width, 1 / ao.height)
    uniforms.span.value.set(2 / camera.projectionMatrix.elements[0], 2 / camera.projectionMatrix.elements[5])
    uniforms.clipRange.value.set(camera.near, camera.far)
    renderer.setRenderTarget(rt)
    renderer.render(scene, camera)
    renderer.setRenderTarget(ao)
    quad.material = estimate
    renderer.render(quad, ortho)
    renderer.setRenderTarget(null)
    quad.material = combine
    renderer.render(quad, ortho)
  }
}

// Procedural materials also supply linear RGB. A direct draw to the canvas
// needs the output transfer function, while an sRGB render target performs
// its own conversion. Three chooses the matching implementation per target.
const prepared = new WeakSet()
export function matchGalleryOutput(scene) {
  if (prepared.has(scene)) return
  scene.traverse(({ material }) => {
    for (const m of Array.isArray(material) ? material : [material]) {
      if (!m?.isShaderMaterial || m.isRawShaderMaterial) continue
      const code = m.fragmentShader
      if (!code.includes('gl_FragColor') || /colorspace_fragment|linearToOutputTexel/.test(code)) continue
      // Keep early returns and discarded openings in the original function.
      const source = code.replace(/void\s+main\s*\(\s*(?:void)?\s*\)/, 'void gallerySurface()')
      if (source === code) continue
      m.fragmentShader =
        source +
        `
void main(){
  gallerySurface();
  #include <colorspace_fragment>
}
`
      m.needsUpdate = true
    }
  })
  prepared.add(scene)
}
