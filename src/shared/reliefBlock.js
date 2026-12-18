import * as T from 'three'
const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function reliefBlock(w, q, alt, shapeAt) {
  // Undo the margins around the contain-fit of the plate. Each face
  // uses the native aspect ratio of the particular view traced above.
  const [pw, ph] = (alt || w).pixels
  const scale = Math.min(300 / pw, 320 / ph)
  const spanX = pw * scale,
    spanY = ph * scale
  const { id, width, height, depth } = w
  const x0 = Math.min(...q.map((r) => r[1])),
    x1 = Math.max(...q.map((r) => r[2]))
  const top = q[0][0],
    bottom = q.at(-1)[0]
  const door = id >= 1704 && id <= 1706
  const nx = door ? 74 : id === 1703 ? 136 : 48,
    ny = door ? 216 : 64
  const pos = [],
    uv = [],
    cells = []
  // Keep the back of each block closed and duplicate edge vertices to
  // preserve the hard break between dressed surfaces and cut sides.
  function slice(v) {
    const y = top + (bottom - top) * v
    let i = 1
    while (i + 1 < q.length && q[i][0] < y) i++
    const a = q[i - 1],
      b = q[i],
      f = (y - a[0]) / (b[0] - a[0])
    return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, y]
  }
  function grid(cols, n, vertex) {
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= cols; i++) {
        const k = pos.length / 3
        vertex(i / cols, j / n)
        if (i && j) cells.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1)
      }
  }
  function point(u, v, d) {
    const [l, r, y] = slice(v),
      x = l + u * (r - l)
    let z = clamp(shapeAt(id, u, v, x, y))
    const head = id === 1708 || id === 1714 || id === 1715 || id === 1724 || id === 1726
    const draped = id === 1716 || id === 1725
    const curved = id === 1697 || id === 1702 || head || draped
    const back = curved ? (1 - z) * (head ? 0.96 : draped ? 0.68 : 0.37) : 0
    // Open the space between the ends of the bed, rather than
    // projecting the photographed wall onto the marble head rail.
    const recess = id === 1703 ? 0.231 * smooth((Math.min(u, 1 - u) - 0.109) * 65) : 0
    const level = v + (1 - v) * recess
    // Narrow the strip of projected background at the edge of the plate.
    pos.push(
      ((x - x0) / (x1 - x0) - 0.5) * width,
      (0.5 - level) * height,
      depth * (back + d * (z - back) - 1),
    )
    const vImage = y + (level - v) * (bottom - top)
    uv.push(0.5 + (0.993 * (x - 150)) / spanX, 0.5 - (0.995 * (vImage - 160)) / spanY)
  }
  grid(nx, ny, (u, v) => point(u, v, 1))
  const front = cells.length
  grid((id >= 1714 && id <= 1716) || (id >= 1724 && id <= 1726) ? 32 : 4, ny, (u, v) => point(1 - u, v, 0))
  grid(1, ny, (d, v) => point(0, v, d))
  grid(1, ny, (d, v) => point(1, v, 1 - d))
  grid(nx, 1, (u, d) => point(u, 0, d))
  grid(nx, 1, (u, d) => point(u, 1, 1 - d))
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(cells)
  geo.computeVertexNormals()
  geo.addGroup(0, front, 0)
  geo.addGroup(front, cells.length - front, 1)
  return geo
}
export function stonePigment(w, tex, alt, side = false) {
  const id = w.id,
    bronze = id === 1708 || id === 1709,
    limestone = id < 1703,
    jug = id === 1709
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      plate: {
        value: tex(
          alt ? '/views/' + w.ark + '-1.jpg' : '/art/' + w.id + 's.jpg',
          w.atelier ? Math.min(1344, Math.round(480 + 1480 * w.fh)) : 1500,
        ),
      },
      stone: { value: tex('/textures/plaster.jpg') },
      base: {
        value: new T.Color(
          bronze ? 0x423f2d : id === 1698 || id === 1699 ? 0xbe875f : limestone ? 0xb39f81 : 0xc3b295,
        ),
      },
      H: { value: w.height },
    },
    defines: {
      ...(side ? { SIDE: 1 } : {}),
      ...(bronze ? { BRONZE: 1 } : {}),
      ...(jug ? { BOWL: 1 } : {}),
      ...(id === 1703 ? { BED: 1 } : {}),
    },
    vertexShader: `varying vec3 p,N,V;varying vec2 st;
   void main(){
    p=position;st=uv;N=mat3(modelMatrix)*normal;
    V=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `varying vec3 p,N,V;varying vec2 st;
  uniform vec3 base;uniform sampler2D plate,stone;uniform float H;
  void main(){
    vec3 n=normalize(N),v=normalize(V);
    if(!gl_FrontFacing)n=-n;
    float y=p.y/H+.5;
    vec3 l=normalize(vec3(-.34,.89,-.32));
    vec2 coord=st;
    #ifdef BOWL
      coord=vec2(.495+p.x*2.142,.091+y*.713);
    #endif
    vec3 hue=texture2D(plate,coord).rgb;
    float grain=texture2D(stone,(p.xy+p.z*.87)*4.).g;
    #ifdef SIDE
      hue=base*(.69+.48*grain);
      hue*=.64+.37*max(0.,dot(l,n));
    #else
      // Use the high-frequency relief in the plate only at close range.
      vec2 d=vec2(.00164,0.);
      vec2 b=vec2(texture2D(plate,coord+d).g-texture2D(plate,coord-d).g,
       texture2D(plate,coord+d.yx).g-texture2D(plate,coord-d.yx).g);
      float high=1.-smoothstep(.002,.009,length(fwidth(coord)));
      hue*=1.+.23*high*clamp(dot(b,vec2(.6,1.)),-1.,1.);
      hue*=.94+.094*grain;
    #endif
    float edge=pow(1.-abs(dot(n,v)),3.);
    vec3 Hf=normalize(l+v);
    float spec=pow(max(0.,dot(Hf,n)),24.);
    #ifdef BRONZE
     #ifdef BOWL
      hue=mix(hue,base,smoothstep(.24,.69,hue.g));
      if(dot(n.xz,p.xz)<0.||y<.127)hue=base*.49;
     #endif
     hue+=vec3(.024,.032,.019)*grain;
     hue*=.83+.35*n.y;
     hue+=vec3(.49,.39,.22)*(.39*spec+.26*edge);
    #else
     hue*=vec3(1.075,1.012,.914)*(.91+.17*n.y+.094*max(0.,dot(l,n)));
     hue+=vec3(.032,.023,.018)*(spec+edge);
    #endif
    hue*=.72+.29*smoothstep(0.,.11,y);
    gl_FragColor=vec4(hue,1.);
    #include <colorspace_fragment>
   }`,
  })
}
