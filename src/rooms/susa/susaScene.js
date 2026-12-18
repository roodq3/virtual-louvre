// Profile tracings in the catalogue images. The coordinate system of each
// object is right-handed, with +Z towards its visitor and Y up from the slab.
import * as T from 'three'
import { group, add, box, mat, plane } from '../../core/scene.js'
import { blocks, centre } from './susa.js'

const tau = 2 * Math.PI
// Each ring runs across the front photograph (l,r) and along the profile
// (b,f). References to left-facing profiles have already been reversed.
export function loft(g, w, material, scale, rows, exponent = 1, longitudinal = false) {
  const [x0, x1, y0, y1, z0, z1] = scale
  const pos = [],
    ix = [],
    count = 48,
    power = (v) => Math.sign(v) * Math.pow(Math.abs(v), exponent)
  for (let j = 0; j < rows.length; j++) {
    const [a, l, r, b, f] = rows[j]
    for (let i = 0; i < count; i++) {
      const t = (i * tau) / count
      const x = (l + r + power(Math.sin(t)) * (r - l)) * 0.5
      const other = (b + f + power(Math.cos(t)) * (longitudinal ? -1 : 1) * (f - b)) * 0.5
      const y = longitudinal ? other : a,
        z = longitudinal ? a : other
      pos.push(
        ((x - x0) / (x1 - x0) - 0.5) * w.width,
        ((y1 - y) / (y1 - y0)) * w.height,
        ((z - z0) / (z1 - z0) - 0.5) * w.depth,
      )
      if (j) {
        const k = j * count + i,
          n = j * count + ((i + 1) % count)
        ix.push(k, n, k - count, n, n - count, k - count)
      }
    }
  }
  const last = pos.length / 3 - count
  for (let k = 2; k < count; k++) ix.push(0, k - 1, k, last, last + k, last + k - 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  const mesh = add(g, geo, material)
  mesh.userData.art = w.id
  return mesh
}

// Calibrated image rectangles in the contact prints, taking perspective,
// supporting blocks and the two different lion profiles into account.
export function stone(w, tex, images, body, base = 1) {
  const params = { size: { value: new T.Vector3(w.width, w.height, w.depth) }, gain: { value: base } }
  const samplers = images
    .map(([suffix, x0, y0, x1, y1, bw, bh], j) => {
      params['photo' + j] = {
        value: suffix?.isTexture ? suffix : tex('/art/' + w.id + (suffix ? '-' + suffix : '') + 's.jpg'),
      }
      return (
        'uniform sampler2D photo' +
        j +
        '; vec3 view' +
        j +
        '(vec2 a){return texture2D(photo' +
        j +
        ',vec2(' +
        x0 / bw +
        ',' +
        (1 - y1 / bh) +
        ')+clamp(a,0.,1.)*vec2(' +
        (x1 - x0) / bw +
        ',' +
        (y1 - y0) / bh +
        ')).rgb;}'
      )
    })
    .join('\n')
  return new T.ShaderMaterial({
    uniforms: params,
    vertexShader: `uniform vec3 size;varying vec3 p,n;
  void main(){p=position/size+vec3(.5,0.,.5);n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 p,n;uniform float gain;
  ${samplers}
  void main(){
   vec3 N=normalize(n);
   vec3 c;float x=p.x,y=p.y,z=p.z;
   ${body}
   vec3 lightDir=normalize(vec3(-.45,1.,-.5));
   float light=.88+.31*max(0.,dot(N,lightDir))+.055*N.x;
   light*=.77+.23*smoothstep(0.,.15,y);
   gl_FragColor=vec4(max(vec3(.018),c*light*gain),1.);
   #include <colorspace_fragment>
  }`,
  })
}

function king(g, w, tex) {
  const m = stone(
    w,
    tex,
    [
      [0, 58, 21, 184, 264, 240, 300],
      [3, 66, 16, 170, 282, 240, 300],
    ],
    `vec3 a=view0(vec2(x,y)),b=view1(vec2(z,y));
  c=mix(b,a,smoothstep(.08,.78,N.z));`,
    1.2,
  )
  const s = [55, 187, 19, 267, 65, 174]
  return [
    loft(
      g,
      w,
      m,
      s,
      [
        [19, 108, 139, 117, 144],
        [21, 99, 146, 105, 151],
        [26, 94, 150, 95, 154],
        [39, 93, 153, 91, 155],
        [61, 87, 157, 88, 156],
        [109, 82, 163, 85, 158],
        [165, 76, 168, 83, 161],
        [190, 70, 174, 79, 163],
        [198, 69, 176, 80, 163],
        [207, 66, 179, 78, 129],
        [223, 59, 185, 72, 122],
        [232, 58, 186, 71, 122],
      ],
      0.88,
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [221, 65, 178, 68, 172],
        [229, 56, 186, 65, 174],
        [245, 55, 187, 65, 174],
        [255, 58, 184, 68, 171],
        [265, 65, 177, 72, 166],
        [267, 76, 164, 79, 157],
      ],
      0.73,
    ),
    ...[91, 126].map((l) =>
      loft(
        g,
        w,
        m,
        s,
        [
          [191, l + 6, l + 23, 105, 144],
          [218, l, l + 26, 114, 161],
          [225, l - 2, l + 27, 117, 170],
          [230, l, l + 25, 114, 170],
        ],
        0.81,
      ),
    ),
  ]
}
function narundi(g, w, tex) {
  const m = stone(
    w,
    tex,
    [
      [0, 58, 36, 158, 281, 216, 300],
      [2, 157, 42, 64, 280, 217, 300],
      [1, 155, 43, 60, 281, 221, 300],
    ],
    `vec3 f=view0(vec2(x,y)),b=view2(vec2(x,y)),s=view1(vec2(z,y));
 c=mix(s,N.z>0.?f:b,smoothstep(.17,.78,abs(N.z)));
 if(y>.715)c=mix(c,N.z>0.?f:b,smoothstep(.2,.7,abs((z-.33)*2.))); `,
    0.96,
  )
  const s = [55, 160, 35, 284, 0, 98]
  return [
    loft(g, w, m, s, [
      [35, 105, 111, 13, 27],
      [37, 98, 116, 10, 32],
      [41, 93, 120, 9, 36],
      [49, 89, 123, 5, 37],
      [56, 88, 123, 1, 39],
      [62, 87, 124, 2, 42],
      [69, 87, 123, 5, 45],
      [76, 90, 121, 6, 42],
      [83, 96, 117, 9, 40],
      [88, 97, 115, 10, 33],
      [92, 93, 120, 12, 33],
      [97, 90, 123, 13, 32],
    ]),
    loft(
      g,
      w,
      m,
      s,
      [
        [88, 98, 117, 10, 33],
        [93, 84, 130, 6, 37],
        [101, 72, 141, 5, 43],
        [112, 69, 146, 6, 46],
        [125, 65, 148, 7, 54],
        [138, 64, 150, 8, 60],
        [155, 65, 150, 5, 63],
        [171, 66, 149, 9, 59],
      ],
      0.91,
    ),
    ...[60, 131].map((l) =>
      loft(
        g,
        w,
        m,
        s,
        [
          [101, l + 7, l + 18, 11, 30],
          [113, l + 3, l + 20, 12, 36],
          [131, l - 2, l + 22, 20, 53],
          [140, l - 3, l + 24, 28, 64],
          [150, l + 1, l + 21, 30, 62],
          [162, l + 3, l + 18, 23, 52],
        ],
        0.86,
      ),
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [155, 84, 134, 17, 68],
        [163, 64, 146, 14, 81],
        [170, 63, 145, 18, 89],
        [184, 65, 143, 24, 92],
        [206, 62, 143, 46, 95],
        [229, 61, 144, 52, 97],
        [234, 61, 143, 58, 96],
        [236, 68, 140, 70, 95],
      ],
      0.55,
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [162, 60, 156, 6, 61],
        [168, 56, 160, 3, 63],
        [176, 58, 158, 3, 61],
        [204, 57, 157, 3, 62],
        [244, 55, 159, 1, 64],
        [260, 56, 157, 3, 69],
      ],
      0.4,
    ),
    ...[81, 114].map((l) =>
      loft(
        g,
        w,
        m,
        s,
        [
          [225, l + 4, l + 17, 53, 75],
          [244, l + 3, l + 17, 54, 75],
          [256, l - 2, l + 20, 58, 92],
          [263, l - 3, l + 21, 61, 91],
        ],
        0.81,
      ),
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [247, 59, 155, 2, 66],
        [253, 56, 158, 0, 91],
        [261, 58, 155, 1, 98],
        [275, 61, 154, 3, 94],
        [283, 78, 139, 13, 80],
        [284, 88, 126, 29, 73],
      ],
      0.75,
    ),
  ]
}
function seated(g, w, tex) {
  const m = stone(
    w,
    tex,
    [
      [19, 54, 70, 188, 257, 240, 300],
      [3, 33, 31, 207, 268, 240, 300],
    ],
    `vec3 side=view1(vec2(z,y));c=mix(side,view0(vec2(x,y)),smoothstep(.28,.85,N.z));`,
    1.13,
  )
  const s = [52, 197, 69, 259, 31, 210]
  return [
    loft(
      g,
      w,
      m,
      s,
      [
        [69, 94, 158, 60, 111],
        [72, 87, 164, 53, 122],
        [79, 84, 170, 48, 130],
        [87, 81, 174, 46, 175],
        [99, 76, 178, 43, 188],
        [121, 74, 182, 39, 195],
        [163, 67, 188, 44, 207],
        [177, 64, 191, 56, 210],
        [182, 71, 185, 80, 201],
        [186, 90, 167, 105, 174],
      ],
      0.52,
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [119, 68, 187, 39, 135],
        [125, 59, 191, 31, 139],
        [158, 55, 197, 32, 142],
        [191, 54, 170, 33, 146],
        [221, 53, 159, 48, 168],
        [255, 56, 151, 70, 182],
        [259, 67, 142, 82, 166],
      ],
      0.41,
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [211, 55, 166, 48, 199],
        [224, 53, 168, 51, 206],
        [248, 52, 162, 63, 200],
        [257, 57, 145, 75, 184],
      ],
      0.61,
    ),
    ...[82, 128].map((l) =>
      loft(g, w, m, s, [
        [169, l + 3, l + 28, 124, 169],
        [202, l, l + 32, 125, 186],
        [219, l - 6, l + 38, 122, 202],
        [224, l - 3, l + 38, 122, 203],
      ]),
    ),
  ]
}

function lion(g, w, tex) {
  const first = w.id === 654
  const m = stone(
    w,
    tex,
    first
      ? [
          [0, 32, 56, 224, 157, 251, 206],
          [4, 227, 47, 35, 135, 251, 169],
          ['front', 46, 35, 178, 313, 243, 367],
        ]
      : [
          [0, 230, 54, 20, 155, 251, 206],
          [3, 226, 62, 18, 157, 251, 188],
          ['front', 51, 36, 207, 310, 243, 367],
        ],
    `vec2 q=vec2(z,y);
   vec3 flank=view0(q);
   vec3 tail=view1(q);
   c=mix(flank,tail,smoothstep(-.1,.45,N.x));
   float mu=.5+(x-.5)*(.82-.12*y);
   vec3 muzzle=view2(vec2(mu,y)) * ${first ? 'vec3(1.42,1.29,1.12)' : 'vec3(1.22,1.30,1.48)'};
   c=mix(c,muzzle,smoothstep(.68,.81,z)*smoothstep(.05,.64,N.z));
   if(z>.23 && z<.65 && N.y>.12)c*=.87;
   vec2 bore=vec2((x-.50)*.39,(z-.50));
   if(length(bore)<.051 && y>.43)discard;`,
    1.2,
  )
  const s = [0, 100, 0, 100, 0, 100]
  // Long axis sections. The lobes of the head, muzzle and paws overlap the chest.
  const parts = [
    loft(
      g,
      w,
      m,
      s,
      [
        [0, 40, 60, 49, 67],
        [2, 25, 75, 40, 80],
        [6, 17, 83, 30, 90],
        [12, 9, 91, 24, 97],
        [20, 4, 96, 19, 100],
        [27, 3, 97, 18, 100],
        [32, 4, 96, 20, 100],
        [38, 7, 93, 24, 100],
        [46, 9, 91, 26, 100],
        [53, 8, 92, 24, 100],
        [58, 4, 96, 19, 100],
        [65, 1, 99, 15, 100],
        [72, 0, 100, 18, 100],
        [78, 2, 98, 26, 100],
        [82, 6, 94, 37, 100],
        [86, 14, 86, 64, 100],
      ],
      0.85,
      true,
    ),
    loft(
      g,
      w,
      m,
      s,
      [
        [53, 25, 75, 26, 49],
        [59, 14, 86, 14, 57],
        [65, 8, 92, 5, 65],
        [71, 5, 95, 1, 67],
        [77, 3, 97, 0, 66],
        [82, 4, 96, 2, 65],
        [87, 5, 95, 7, 65],
        [91, 11, 89, 12, 63],
        [94, 17, 83, 19, 59],
        [96, 24, 76, 23, 52],
        [99, 29, 71, 23, 42],
        [100, 39, 61, 25, 37],
      ],
      0.89,
      true,
    ),
  ]
  for (const k of [-1, 1]) {
    const x = 50 + 19 * k
    parts.push(
      loft(
        g,
        w,
        m,
        s,
        [
          [64, x - 16, x + 16, 72, 100],
          [76, x - 22, x + 22, 66, 100],
          [86, x - 21, x + 21, 67, 100],
          [92, x - 20, x + 20, 71, 100],
          [96, x - 18, x + 18, 80, 100],
          [97, x - 15, x + 15, 87, 99],
        ],
        0.74,
        true,
      ),
    )
    const ear = 50 + 34 * k
    parts.push(
      loft(
        g,
        w,
        m,
        s,
        [
          [71, ear - 6, ear + 6, 6, 23],
          [76, ear - 11, ear + 11, 2, 29],
          [80, ear - 8, ear + 8, 5, 27],
          [83, ear - 5, ear + 5, 12, 22],
        ],
        1,
        true,
      ),
    )
  }
  const bore = add(
    g,
    new T.CylinderGeometry(0.051, 0.044, 0.117, 32, 1, true),
    mat({ side: T.BackSide, color: 0x514030 }),
    0,
    0.275,
    0,
  )
  bore.userData.art = w.id
  return parts.concat(bore)
}
function block(g, w, tex) {
  const m = stone(
    w,
    tex,
    [
      [0, 31, 14, 216, 175, 251, 206],
      [7, 19, 15, 234, 194, 251, 208],
    ],
    `vec2 uv=vec2(.52+(x-z)*.54,.55-(x+z-1.)*.54);
 vec3 top=view1(uv)*vec3(1.1,.91,.71);
 c=view0(vec2(.67+(x-.5)*.48,.12+.29*y));
   if(x<.5)c=view0(vec2(.06+x*.16,.3+.32*y));
   c=mix(c,top,smoothstep(.3,.85,N.y));
   if(z>.85)c=view0(vec2(.117+(x-.5)*1.18,.025+y*.33));`,
    1.16,
  )
  const s = [0, 100, 0, 100, 0, 100]
  return [
    loft(
      g,
      w,
      m,
      s,
      [
        [0, 9, 88, 8, 80],
        [5, 4, 96, 3, 86],
        [13, 1, 99, 1, 88],
        [40, 0, 100, 0, 89],
        [75, 1, 100, 1, 90],
        [91, 5, 97, 4, 86],
        [98, 11, 95, 8, 83],
        [100, 14, 91, 12, 79],
      ],
      1.59,
    ),
    loft(g, w, m, s, [
      [27, 41, 59, 75, 91],
      [39, 38, 62, 76, 98],
      [59, 37, 63, 79, 100],
      [86, 41, 59, 78, 99],
      [99, 46, 54, 74, 93],
    ]),
  ]
}
function pebble(g, w, tex) {
  if (w.id === 656) {
    const m = stone(
      w,
      tex,
      [
        [4, 40, 23, 195, 228, 233, 300],
        [0, 60, 45, 185, 239, 240, 300],
      ],
      `c=mix(view1(vec2(z,y)),view0(vec2(x,y)),smoothstep(.1,.7,N.z));`,
      1.07,
    )
    return loft(
      g,
      w,
      m,
      [0, 100, 0, 100, 0, 100],
      [
        [0, 13, 20, 28, 38],
        [2, 8, 37, 22, 49],
        [6, 5, 58, 16, 54],
        [13, 5, 74, 9, 62],
        [24, 4, 89, 4, 76],
        [37, 3, 94, 2, 95],
        [68, 1, 98, 1, 99],
        [76, 1, 100, 0, 100],
        [82, 0, 98, 4, 96],
        [87, 5, 91, 7, 87],
        [97, 10, 88, 8, 84],
        [100, 21, 74, 14, 79],
      ],
      0.82,
    )
  }
  const m = stone(
    w,
    tex,
    [
      [5, 37, 35, 214, 175, 251, 197],
      [0, 45, 32, 212, 175, 251, 201],
    ],
    `c=mix(view0(vec2(.11+.77*x,.14+.58*y)),view1(vec2(.25+x*.57,.16+(1.-z)*.64)),smoothstep(.21,.8,N.y));`,
    1.15,
  )
  return [
    loft(
      g,
      w,
      m,
      [0, 100, 0, 100, 0, 100],
      [
        [9, 54, 80, 30, 55],
        [14, 36, 84, 19, 60],
        [19, 21, 91, 12, 72],
        [26, 13, 94, 8, 82],
        [35, 6, 96, 5, 90],
        [49, 2, 97, 3, 96],
        [66, 0, 99, 2, 100],
        [79, 2, 100, 0, 98],
        [91, 9, 100, 9, 92],
        [98, 27, 97, 23, 86],
        [100, 66, 93, 30, 65],
      ],
      0.81,
    ),
    loft(
      g,
      w,
      m,
      [0, 100, 0, 100, 0, 100],
      [
        [0, 74, 80, 33, 42],
        [4, 60, 91, 26, 61],
        [10, 48, 94, 25, 72],
        [18, 51, 93, 29, 78],
        [26, 57, 92, 46, 84],
        [36, 69, 90, 55, 80],
      ],
      0.88,
    ),
  ]
}
export function susaObject(s, w, tex) {
  const g = group(s, w.x, w.y - w.height / 2, w.z, w.angle)
  return [king, block, narundi, seated, lion, lion, pebble, pebble][w.id - 650](g, w, tex)
}

function contact(g, w, d, h) {
  const a = add(
    g,
    plane(w * 1.75, d * 1.75),
    new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      vertexShader:
        'varying vec2 a;void main(){a=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 a;void main(){vec2 q=abs(a);float f=mix(length(q),max(q.x,q.y),.82);gl_FragColor=vec4(.075,.045,.025,.69*(1.-smoothstep(.45,.95,f)));}',
    }),
    0,
    h,
    0,
  )
  a.rotation.x = -tau / 4
}
function windows(g, tex) {
  const outer = tex('/rooms/291729-full.jpg'),
    south = tex('/rooms/susa-front.jpg')
  // Rectangles come from the 2023 room photograph and front view of the
  // south axis. Only window panes are sampled from the room images.
  for (const [x, z, a, w] of [
    [-4.19, -4.31, 0.785, 1.91],
    [0, -5.92, 0, 2.03],
    [4.23, -4.26, -0.785, 1.91],
  ]) {
    const b = group(g, x, 0, z, a)
    const frame = 0xddd2c0
    box(b, 0, 2.58, -0.045, w + 0.1, 4.71, 0.08, frame)
    const pane = (col, j, lo, hi, source, [u, v, r, t]) => {
      const h = hi - lo
      const geom = plane(w * 0.5 - 0.11, h - 0.08)
      const uv = geom.attributes.uv
      for (let i = 0; i < uv.count; i++) {
        const f = 0.5 * (uv.getX(i) + col)
        uv.setXY(
          i,
          (u + (r - u) * f) / (source === south ? 960 : 1300),
          1 - (t + (v - t) * uv.getY(i)) / (source === south ? 720 : 851.5),
        )
      }
      add(b, geom, mat({ map: source }), w * 0.25 * (2 * col - 1), (lo + hi) / 2, 0.003)
      if (!col) box(b, 0, lo, 0.047, w, 0.062, 0.095, frame)
    }
    for (let k = 0; k < 2; k++) {
      if (x > 0) pane(k, 0, 0.33, 2.04, outer, [755, 366, 908, 515])
      else if (x === 0) pane(k, 0, 0.33, 2.04, south, [385, 169, 554, 267])
      else pane(k, 0, 0.33, 2.04, outer, [292, 329, 364, 579])
      pane(
        k,
        1,
        2.04,
        3.35,
        x === 0 ? south : outer,
        x === 0 ? [386, 55, 551, 147] : x < 0 ? [288, 142, 359, 263] : [760, 240, 892, 329],
      )
      pane(k, 2, 3.35, 4.91, outer, [755, 104, 893, 195])
    }
    box(b, 0, 2.6, 0.055, 0.062, 4.62, 0.105, frame)
    box(b, 0, 0.273, 0.124, w + 0.42, 0.14, 0.35, 0xe5d3b9)
    for (const k of [-1, 1]) {
      box(b, k * (w / 2 + 0.11), 2.53, 0.135, 0.225, 4.9, 0.39, 0xe1cdb0)
      box(b, k * (w / 2 - 0.02), 2.55, 0.045, 0.065, 4.64, 0.147, frame)
      box(b, k * 0.049, 2.59, 0.085, 0.024, 4.52, 0.059, 0xc9bda8)
    }
    // Segmental head and deep reveals of the three bays.
    const cap = new T.Shape()
    cap.moveTo(-w / 2 - 0.22, 5.21)
    cap.lineTo(-w / 2 - 0.22, 4.55)
    cap.lineTo(-w / 2, 4.55)
    cap.quadraticCurveTo(0, 5.22, w / 2, 4.55)
    cap.lineTo(w / 2 + 0.22, 4.55)
    cap.lineTo(w / 2 + 0.22, 5.21)
    cap.closePath()
    add(
      b,
      new T.ExtrudeGeometry(cap, { depth: 0.32, bevelEnabled: false }),
      mat({ color: 0xe2cbb0 }),
      0,
      0,
      0.02,
    )
    for (let i = -9; i <= 9; i++) {
      const q = i / 9.5
      box(b, (w / 2) * q, 4.865 - 0.335 * q * q, 0.06, w / 18, 0.08, 0.128, frame).rotation.z = -Math.atan(
        (1.34 * q) / w,
      )
    }
  }
}
export function susaRoom(s, cuts, tex) {
  const g = group(s, centre[0], 0, centre[1], Math.PI)
  // The centre and side pedestals, rows and angle are shared with the walking mask.
  if (tex) windows(g, tex)
  const plinth = new T.ShaderMaterial({
    uniforms: { surface: { value: tex?.('/textures/plaster.jpg') } },
    vertexShader: `varying vec3 p,n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 p,n;uniform sampler2D surface;
  void main(){vec2 q=vec2(p.x+p.z,p.y+n.y*p.z);
  vec3 c=texture2D(surface,q*.76).rgb;
  c*=vec3(.8,.64,.5)*(.73+.52*n.y-.11*n.z-.09*n.x)*(.61+.39*smoothstep(0.,.19,p.y));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`,
  })
  for (const [i, [x, z, w, d, h, a, step]] of blocks.entries()) {
    const b = group(g, x, 0, z, a)
    add(b, new T.BoxGeometry(w - 0.003, h - 0.012, d - 0.003), plinth, 0, h / 2 + 0.006, 0)
    box(b, 0, 0.009, 0, w - 0.033, 0.018, d - 0.033, 0x685541)
    contact(b, w, d, 0.009)
    cuts.push([
      centre[0] - x,
      centre[1] - z,
      (w * Math.abs(Math.cos(a)) + d * Math.abs(Math.sin(a))) * 0.5,
      (d * Math.abs(Math.cos(a)) + w * Math.abs(Math.sin(a))) * 0.5,
    ])
    const sw = i === 6 ? 0.53 : 0.45,
      sd = i === 6 ? 0.706 : 1.087
    if (step) {
      contact(b, sw, sd, h + 0.001)
      add(b, new T.BoxGeometry(sw, step - 0.015, sd), plinth, 0, h + step * 0.5 + 0.0075, 0)
      box(b, 0, h + 0.009, 0, sw - 0.04, 0.018, sd - 0.065, 0x443629)
    }
    const [width, depth] = [
      [0.66, 0.46],
      [0.56, 0.56],
      [0.422, 0.404],
      [0.43, 0.45],
      [0.335, 0.86],
      [0.34, 0.88],
      [0.39, 0.55],
      [0.51, 0.566],
    ][i]
    contact(b, width, depth, h + step + 0.002)
    const card = group(b, (i === 4 ? 1 : -1) * (w / 2 - 0.154), h + 0.023, d / 2 - 0.093)
    card.rotation.x = 0.22
    box(card, 0, 0, 0, 0.162, 0.026, 0.124, 0x473932)
    box(card, 0, 0.015, 0, 0.161, 0.004, 0.123, 0xf0eadf)
    for (let j = 0; j < 5; j++)
      box(card, -0.013, 0.018, -0.032 + j * 0.011, j === 1 ? 0.049 : 0.102, 0.001, 0.003, 0x9e907c)
  }
  // Chair below the centre bay visible to the left of the central figure.
  const chair = group(g, -0.53, 0, -5.31)
  for (const i of [-1, 1]) box(chair, 0.294 * i, 0.318, 0, 0.04, 0.636, 0.53, 0xab7551)
  box(chair, 0, 0.439, 0, 0.558, 0.078, 0.53, 0x6b422c)
  box(chair, 0, 0.678, -0.236, 0.604, 0.485, 0.05, 0x935d3c)
  contact(chair, 0.58, 0.5, 0.01)
  cuts.push([centre[0] + 0.53, centre[1] + 5.31, 0.305, 0.281])
}
