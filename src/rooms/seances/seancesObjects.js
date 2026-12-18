import * as T from 'three'
import { add, group, mat, plane } from '../../core/scene.js'

const q = Math.PI / 2
// Stations are (scanline, left, right, half depth, centre depth). XY
// follows the catalogue image in pixels, depth is estimated in metres.
// Keep the photographic projection on the front, blend into the material
// on the flanks. In particular a face should never reappear on the back.
function relief(g, texture, id, tint, [px, py, l, r, u, b], w, h) {
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: { SPECIMEN: id },
    uniforms: {
      // Additional exposures are restricted to the surfaces visible in them.
      back: {
        value:
          id === 2050
            ? texture('/art/2051.jpg', 1450)
            : id === 2041
              ? texture('/views/cl010298046-7.jpg', 1060)
              : id === 2036
                ? texture('/rooms/axis663.jpg', 2048)
                : null,
      },
      plate: { value: texture('/art/' + id + '.jpg', 1450) },
      grain: { value: texture('/textures/plaster.jpg') },
      tint: { value: new T.Color(tint) },
    },
    vertexShader: `varying vec2 st; varying vec3 surface,worldN,eye,P;
 void main(){st=uv;surface=normal;worldN=mat3(modelMatrix)*normal;P=position;
 vec4 wp=modelMatrix*vec4(position,1.);eye=cameraPosition-wp.xyz;
 gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `varying vec2 st; varying vec3 surface,worldN,eye,P;
 uniform sampler2D plate,grain,back; uniform vec3 tint;
 void main(){ vec3 n=normalize(worldN),v=normalize(eye),s=normalize(surface);
 vec3 l=normalize(vec3(.26,.88,.41));
 float light=dot(n,l),sun=max(0.,light);
 vec2 q=P.xy+P.z*vec2(.6,-.81);
 vec3 sand=texture2D(grain,q*1.9).rgb;
 vec2 loop=abs(fract(q*vec2(2.9,4.8))-.5)*2.;
 float face=smoothstep(-.05,.49,s.z);
 vec3 clay=tint*(.50+.6*sun+.2*light)*(.57+1.1*sand);
 vec3 front=texture2D(plate,st).rgb;
 #if SPECIMEN==2036
   // The relief on the flank continues around the wing. The end view
   // of the muzzle and raised paws is visible in AE240147.
   vec2 lion=vec2(161.-210.*P.z,487.-210.*P.y);
   vec3 endView=texture2D(back,vec2(clamp(lion.x,131.,190.)/1482.,1.-clamp(lion.y,376.,593.)/750.)).rgb;
   float north=smoothstep(.07,.165,P.x)*smoothstep(.18,.77,s.x);
   vec3 tuff=texture2D(plate,vec2(.27,.346)+loop*vec2(.102,.118)).rgb;
   clay=mix(tuff*(.75+.51*light),front*(.72+.58*light),smoothstep(.17,.71,-s.z));
   clay=mix(clay,endView*(1.24+.45*light),north);
 #elif SPECIMEN==2037 || SPECIMEN==2038 || SPECIMEN==2039
   vec2 rockUv=vec2(.47,.422)+loop*vec2(.157,.113);
   #if SPECIMEN==2038
   rockUv=vec2(.235,.423)+loop*vec2(.133,.082);
   #endif
   vec3 stone=texture2D(plate,rockUv).rgb;
   clay=mix(clay,stone*(.76+.52*light),.73);
 #elif SPECIMEN==2041
   // Cp 5194.1 photo 8, braid and arm details. Coordinates are local
   // to the shared 1.14 m high bed and lid.
   // The large plinth has no repeating pattern. Use a single band
   // from the unadorned face below the mattress.
   vec2 reverse=vec2(.48-.39*P.x,.095+.21*P.y+.024*P.z);
   if(P.y>.036 && P.x>.026){
    float u=clamp((P.x-.054)/.807,0.,1.);
    float t=clamp((P.y-.032)/.506,0.,1.);
    reverse=vec2(.936-.739*u,.16+.715*t);
    if(P.x>.536 && P.y>.304)reverse=vec2(.328-.11*clamp((P.x-.536)/.221,0.,1.),.595+.29*clamp((P.y-.304)/.25,0.,1.));
    if(P.x<.501 && P.y>.284)reverse=vec2(.809-.215*clamp((P.x-.172)/.325,0.,1.),.58+.26*clamp((P.y-.284)/.195,0.,1.));
   }
   vec3 patina=texture2D(back,reverse).rgb;
   vec2 belt=vec2(.497-.314*P.x,clamp(.344+.422*P.y+.014*P.z,.128,.247));
   vec3 bed=texture2D(plate,belt).rgb;
   patina=mix(bed*1.18,patina,smoothstep(-.197,-.158,P.y));
   clay=mix(clay,patina*(.57+.28*light+.12*sand),.91);
 #elif SPECIMEN==2042 || SPECIMEN==2043
   clay=mix(clay,texture2D(plate,vec2(.395,.291)+loop*vec2(.24,.094)).rgb*(.78+.43*light),.81);
 #elif SPECIMEN==2050
   clay=mix(clay,texture2D(plate,vec2(.366,.439)+loop*vec2(.26,.125)).rgb*(.78+.43*light),.8);
 #endif
 vec3 base=mix(clay,front*(.91+.2*light),face);
 #if SPECIMEN==2050
   // Project the second plate down onto the actual curved lid.
   vec2 top=vec2(.503+P.z*2.04,.399+P.x*1.852);
   float weight=smoothstep(.102,.123,P.y)*smoothstep(.09,.71,s.y);
   base=mix(base,texture2D(back,clamp(top,vec2(.292,.063),vec2(.704,.931))).rgb,weight);
 #endif
 base*=.81+.25*smoothstep(-.66,.85,n.y);
 
 float gloss=pow(max(0.,dot(n,normalize(v+l))),18.);
 gl_FragColor=vec4(base+vec3(1.,.85,.64)*(.055*gloss+.024*pow(1.-abs(dot(v,n)),4.)),1.);
 #include <colorspace_fragment>
 }`,
  })
  const signed = (x, e) => Math.sign(x) * Math.pow(Math.abs(x) < 1e-7 ? 0 : Math.abs(x), e)
  return (rows, e = 0.87) => {
    const a = [],
      uv = [],
      indices = [],
      steps = 48
    function centre([y, x1, x2, , z = 0]) {
      return [y, (x1 + x2) / 2, (x1 + x2) / 2, 0, z]
    }
    const rings = [centre(rows[0]), ...rows, centre(rows.at(-1))]
    rings.forEach(([y, x1, x2, d, z = 0], j) => {
      for (let i = 0; i < steps; i++) {
        const t = (i * Math.PI * 2) / steps,
          x = (x1 + x2 + (x2 - x1) * signed(Math.sin(t), e)) * 0.5
        a.push(
          ((x - (l + r) / 2) * w) / (r - l),
          (((b + u) / 2 - y) * h) / (b - u),
          z + signed(Math.cos(t), e) * d,
        )
        uv.push(x / px, 1 - y / py)
        const m = j * steps + i,
          n = j * steps + ((i + 1) % steps)
        if (j) indices.push(m - steps, m, n, n, n - steps, m - steps)
      }
    })
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(a, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    add(g, geo, material)
  }
}
function animals(g, w, tex) {
  const { id, fw, fh } = w
  const project = (color, dimensions) => relief(g, tex, id, color, dimensions, fw, fh)
  if (id === 2036) {
    const p = project(0xb79f81, [260, 352, 47, 203, 91, 313])
    p(
      [
        [263, 63, 194, 0.11],
        [267, 55, 199, 0.116],
        [273, 51, 202, 0.137],
        [306, 52, 202, 0.139],
        [313, 56, 193, 0.132],
      ],
      0.24,
    )
    p([
      [171, 77, 95, 0.065],
      [189, 59, 107, 0.093],
      [210, 53, 105, 0.105],
      [239, 54, 101, 0.084],
      [245, 56, 126, 0.093],
      [251, 57, 131, 0.102],
      [268, 54, 135, 0.101],
    ])
    p([
      [167, 151, 178, 0.05],
      [191, 151, 183, 0.087],
      [221, 158, 182, 0.063],
      [234, 164, 181, 0.052],
      [241, 165, 196, 0.062],
      [269, 168, 201, 0.078],
    ])
    p([
      [149, 122, 181, 0.071],
      [156, 64, 184, 0.088],
      [166, 81, 187, 0.109],
      [185, 83, 180, 0.132],
      [203, 88, 158, 0.113],
      [207, 114, 135, 0.066],
    ])
    p([
      [94, 78, 100, 0.038],
      [101, 60, 111, 0.054],
      [111, 52, 118, 0.066],
      [118, 49, 110, 0.067],
      [123, 49, 94, 0.068],
      [136, 48, 94, 0.07],
      [143, 50, 102, 0.076],
      [151, 51, 124, 0.081],
      [162, 55, 148, 0.094],
      [179, 93, 149, 0.083],
      [186, 109, 141, 0.071],
    ])
    p([
      [105, 95, 111, 0.024],
      [115, 97, 118, 0.027],
      [126, 115, 119, 0.008],
    ])
    p([
      [92, 135, 181, 0.076],
      [100, 126, 183, 0.084],
      [112, 122, 184, 0.107],
      [122, 120, 166, 0.117],
      [137, 124, 160, 0.109],
      [154, 123, 181, 0.122],
      [166, 121, 186, 0.128],
    ])
    p([
      [117, 161, 162, 0.019],
      [128, 162, 171, 0.024],
      [136, 169, 183, 0.046],
      [143, 175, 189, 0.036],
      [157, 171, 185, 0.028],
    ])
  } else if (id === 2037) {
    const p = project(0x8e8986, [260, 372, 6, 246, 68, 295])
    p([
      [68, 93, 104, 0.038],
      [74, 79, 123, 0.074],
      [85, 49, 148, 0.104],
      [102, 33, 166, 0.113],
      [118, 7, 179, 0.127],
      [132, 12, 187, 0.134],
      [142, 22, 194, 0.139],
      [147, 56, 198, 0.141],
      [165, 68, 213, 0.143],
      [181, 70, 231, 0.15],
      [202, 75, 244, 0.146],
      [222, 80, 245, 0.141],
      [240, 72, 235, 0.13],
      [255, 72, 213, 0.118],
      [272, 76, 159, 0.101],
      [288, 83, 135, 0.087],
      [295, 104, 122, 0.043],
    ])
    p([
      [155, 58, 74, 0.036, 0.055],
      [169, 31, 78, 0.06, 0.057],
      [184, 29, 86, 0.074, 0.06],
      [211, 39, 88, 0.078, 0.055],
      [223, 46, 56, 0.051, 0.05],
    ])
  } else if (id === 2038) {
    const p = project(0xc9b899, [260, 213, 38, 211, 25, 177])
    p([
      [26, 49, 60, 0.04],
      [33, 43, 73, 0.071],
      [53, 39, 77, 0.074],
      [62, 47, 79, 0.065],
      [91, 47, 85, 0.07],
      [105, 42, 152, 0.078],
      [122, 46, 190, 0.091],
      [144, 65, 181, 0.09],
      [147, 91, 156, 0.06],
    ])
    p([
      [104, 159, 169, 0.051],
      [116, 135, 192, 0.072],
      [134, 134, 206, 0.105],
      [154, 151, 210, 0.102],
      [171, 173, 205, 0.083],
      [176, 183, 194, 0.054],
    ])
    p([
      [35, 182, 185, 0.009, 0.05],
      [42, 178, 193, 0.017, 0.05],
      [59, 161, 194, 0.025, 0.05],
      [75, 136, 187, 0.031, 0.05],
      [87, 108, 176, 0.035, 0.052],
      [96, 46, 166, 0.044, 0.058],
      [107, 41, 151, 0.052, 0.053],
      [121, 46, 110, 0.042, 0.058],
      [140, 62, 72, 0.023, 0.06],
    ])
  } else {
    const p = project(0xb5986b, [260, 260, 52, 205, 53, 219])
    p([
      [54, 106, 163, 0.061],
      [62, 88, 184, 0.074],
      [74, 72, 198, 0.081],
      [87, 70, 198, 0.092],
      [96, 70, 201, 0.097],
      [133, 69, 203, 0.1],
      [147, 66, 200, 0.098],
      [159, 63, 186, 0.094],
      [186, 56, 173, 0.077],
      [201, 54, 163, 0.071],
      [212, 78, 149, 0.047],
      [214, 122, 138, 0.032],
    ])
    p([
      [96, 71, 78, 0.024, 0.04],
      [135, 62, 79, 0.035, 0.04],
      [174, 55, 85, 0.042, 0.039],
      [198, 53, 90, 0.041, 0.035],
      [205, 68, 89, 0.032, 0.038],
      [218, 73, 81, 0.025, 0.035],
    ])
  }
}
// Cp 5194.1 and .2. The same rectified front and the same overall
// envelope are shared by two independent selection targets.
function spouses(g, w, tex) {
  g.position.y = 0.745 + 1.14 / 2
  const p = relief(g, tex, 2041, 0xb66a46, [525, 394, 50, 484, 100, 363], 1.94, 1.14)
  if (w.id === 2040) {
    p(
      [
        [266, 70, 469, 0.326],
        [273, 59, 476, 0.355],
        [280, 54, 480, 0.366],
        [294, 51, 483, 0.37],
        [326, 52, 480, 0.366],
        [344, 66, 464, 0.358],
        [348, 75, 452, 0.339],
      ],
      0.155,
    )
    for (const x of [88, 448])
      for (const z of [-0.297, 0.297])
        p(
          [
            [295, x - 12, x + 12, 0.05, z],
            [332, x - 10, x + 10, 0.046, z],
            [345, x - 6, x + 6, 0.035, z],
            [361, x - 9, x + 8, 0.043, z],
            [363, x - 9, x + 9, 0.043, z],
          ],
          0.36,
        )
    return
  }
  // folded mattress, parallel legs, cushions, torsos, heads and arms
  p(
    [
      [223, 255, 416, 0.21],
      [234, 172, 453, 0.299],
      [246, 101, 470, 0.33],
      [255, 60, 473, 0.341],
      [264, 65, 469, 0.35],
      [272, 110, 361, 0.331],
    ],
    0.34,
  )
  p([
    [225, 259, 316, 0.051, 0.148],
    [232, 200, 347, 0.122, 0.144],
    [237, 122, 357, 0.154, 0.14],
    [246, 76, 386, 0.173, 0.143],
    [258, 73, 367, 0.201, 0.146],
    [268, 140, 332, 0.203, 0.142],
    [272, 211, 298, 0.177, 0.142],
  ])
  for (const [y, z] of [
    [0, 0.216],
    [-15, -0.167],
  ])
    p([
      [246 + y, 68, 75, 0.022, z],
      [251 + y, 60, 90, 0.052, z],
      [258 + y, 57, 134, 0.061, z],
      [263 + y, 71, 148, 0.049, z],
      [265 + y, 97, 135, 0.024, z],
    ])
  p(
    [
      [219, 407, 448, 0.111],
      [224, 370, 462, 0.236],
      [235, 372, 470, 0.298],
      [244, 398, 443, 0.23],
    ],
    0.54,
  )
  p([
    [148, 375, 429, 0.065, -0.145],
    [152, 344, 448, 0.128, -0.15],
    [162, 337, 450, 0.148, -0.15],
    [182, 348, 441, 0.157, -0.14],
    [202, 348, 430, 0.152, -0.135],
    [222, 328, 416, 0.16, -0.134],
    [245, 288, 376, 0.151, -0.134],
  ])
  p([
    [101, 408, 423, 0.041, -0.133],
    [106, 401, 430, 0.068, -0.134],
    [116, 397, 433, 0.085, -0.134],
    [136, 394, 433, 0.082, -0.136],
    [146, 391, 436, 0.078, -0.136],
    [154, 391, 437, 0.086, -0.14],
  ])
  p([
    [149, 311, 392, 0.044, -0.084],
    [156, 292, 388, 0.063, -0.081],
    [166, 274, 372, 0.066, -0.077],
    [171, 278, 318, 0.057, -0.047],
    [177, 281, 294, 0.039, -0.037],
  ])
  p([
    [156, 439, 451, 0.034, -0.113],
    [166, 434, 461, 0.066, -0.103],
    [188, 430, 456, 0.067, -0.071],
    [202, 419, 451, 0.061, -0.041],
    [212, 385, 447, 0.067, -0.014],
    [219, 397, 438, 0.063, -0.009],
    [222, 418, 428, 0.051, -0.005],
  ])
  p([
    [161, 317, 345, 0.088, 0.133],
    [170, 303, 369, 0.119, 0.137],
    [181, 284, 381, 0.142, 0.136],
    [198, 282, 371, 0.149, 0.131],
    [219, 294, 354, 0.145, 0.138],
    [232, 270, 353, 0.151, 0.142],
    [245, 250, 331, 0.161, 0.143],
  ])
  p([
    [112, 329, 341, 0.044, 0.141],
    [116, 324, 347, 0.067, 0.142],
    [124, 319, 352, 0.083, 0.142],
    [134, 317, 354, 0.087, 0.143],
    [151, 318, 350, 0.078, 0.146],
    [161, 319, 348, 0.076, 0.144],
    [172, 316, 350, 0.073, 0.135],
  ])
  p([
    [174, 299, 310, 0.043, 0.177],
    [181, 283, 308, 0.062, 0.199],
    [202, 283, 301, 0.058, 0.204],
    [224, 286, 301, 0.043, 0.229],
  ])
  p([
    [191, 344, 354, 0.024, 0.238],
    [199, 327, 361, 0.038, 0.242],
    [206, 298, 352, 0.049, 0.25],
    [214, 288, 324, 0.058, 0.262],
    [224, 291, 307, 0.037, 0.266],
    [227, 297, 302, 0.018, 0.269],
  ])
  p([
    [182, 364, 378, 0.024, 0.158],
    [194, 351, 383, 0.061, 0.173],
    [210, 343, 376, 0.066, 0.202],
    [216, 324, 373, 0.063, 0.238],
    [222, 314, 369, 0.059, 0.26],
    [230, 329, 359, 0.051, 0.25],
    [232, 346, 356, 0.036, 0.242],
  ])
}

function heads(g, w, texture) {
  const { id, fw, fh } = w
  if (id === 2042 || id === 2043) {
    const p = relief(g, texture, id, 0xb28b57, [260, 357, 33, 205, 37, 339], 0.315, 0.5)
    g.position.y = 1.348
    if (id === 2042) {
      p([
        [146, 132, 162, 0.074],
        [153, 102, 173, 0.099],
        [162, 96, 186, 0.113],
        [173, 89, 195, 0.126],
        [193, 82, 203, 0.139],
        [214, 82, 204, 0.14],
        [235, 85, 201, 0.133],
        [258, 91, 194, 0.117],
        [280, 100, 185, 0.104],
        [299, 110, 174, 0.08],
        [316, 125, 161, 0.048],
        [321, 134, 157, 0.042],
      ])
      p([
        [313, 130, 157, 0.029],
        [320, 115, 172, 0.049],
        [324, 111, 175, 0.057],
        [332, 114, 173, 0.05],
        [338, 132, 155, 0.034],
      ])
      p([
        [112, 40, 48, 0.009, -0.092],
        [119, 38, 56, 0.016, -0.092],
        [133, 35, 62, 0.019, -0.087],
        [142, 58, 84, 0.02, -0.077],
        [166, 89, 113, 0.025, -0.074],
      ])
      p([
        [117, 74, 77, 0.006, 0.119],
        [129, 79, 96, 0.009, 0.119],
        [138, 79, 112, 0.016, 0.116],
        [151, 84, 133, 0.022, 0.114],
        [166, 111, 152, 0.025, 0.112],
        [181, 134, 173, 0.029, 0.108],
        [198, 160, 190, 0.032, 0.096],
        [209, 164, 179, 0.017, 0.083],
      ])
    } else
      p([
        [38, 127, 149, 0.045],
        [44, 114, 164, 0.077],
        [57, 104, 175, 0.093],
        [66, 102, 178, 0.106],
        [77, 109, 176, 0.107],
        [89, 103, 173, 0.111],
        [99, 95, 170, 0.117],
        [106, 108, 169, 0.106],
        [121, 102, 168, 0.098],
        [129, 108, 168, 0.091],
        [133, 117, 169, 0.092],
        [147, 117, 172, 0.093],
        [153, 119, 174, 0.096],
      ])
  } else if (id === 2044) {
    relief(
      g,
      texture,
      id,
      0xa08977,
      [260, 314, 60, 196, 65, 267],
      fw,
      fh,
    )([
      [66, 115, 142, 0.033],
      [74, 95, 161, 0.055],
      [91, 67, 184, 0.077],
      [116, 62, 193, 0.083],
      [142, 60, 196, 0.084],
      [171, 64, 192, 0.082],
      [209, 64, 191, 0.077],
      [217, 78, 181, 0.064],
      [248, 79, 178, 0.067],
      [260, 88, 162, 0.061],
      [266, 109, 139, 0.048],
    ])
  } else if (id === 2045) {
    relief(
      g,
      texture,
      id,
      0xc28c6d,
      [260, 345, 23, 233, 17, 324],
      fw,
      fh,
    )([
      [17, 111, 155, 0.061],
      [25, 77, 181, 0.08],
      [48, 46, 212, 0.098],
      [75, 31, 225, 0.109],
      [109, 26, 228, 0.115],
      [162, 30, 226, 0.111],
      [194, 24, 232, 0.102],
      [208, 39, 219, 0.096],
      [220, 62, 192, 0.078],
      [261, 67, 190, 0.073],
      [306, 56, 199, 0.082],
      [317, 78, 181, 0.077],
      [323, 95, 159, 0.068],
    ])
  } else {
    const p = relief(g, texture, id, 0x997058, [260, 218, 42, 217, 56, 202], fw, fh)
    p([
      [57, 116, 146, 0.043],
      [64, 95, 166, 0.065],
      [83, 64, 193, 0.081],
      [101, 54, 204, 0.085],
      [133, 55, 205, 0.081],
      [155, 68, 195, 0.072],
      [188, 70, 194, 0.069],
      [198, 87, 176, 0.064],
      [202, 117, 147, 0.06],
    ])
    for (const x of [52, 207])
      p([
        [83, x - 1, x + 2, 0.009],
        [99, x - 8, x + 8, 0.014],
        [118, x - 6, x + 6, 0.012],
        [128, x - 2, x + 2, 0.009],
      ])
  }
}
// Orthogonal crop of a plate. Never change UVs of a shared texture.
function plate(g, texture, id, crop, w, h, x, y, z, rotation = 0) {
  const [l, t, r, b] = crop,
    geo = plane(w, h),
    uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, l + uv.getX(i) * (r - l), 1 - b + uv.getY(i) * (b - t))
  add(g, geo, mat({ map: texture('/art/' + id + '.jpg', 1450), side: T.DoubleSide }), x, y, z).rotation.x =
    rotation
}
function urns(g, w, tex) {
  const neutral = mat({ color: 0xbb9d77 }),
    dark = mat({ color: 0x725036 }),
    light = mat({ color: 0xe1c69a })
  function part(x, y, z, a, b, c, m = neutral) {
    return add(g, new T.BoxGeometry(a, b, c), m, x, y, z)
  }
  if (w.id === 2047) {
    part(0, 0, 0, w.fw, w.fh, w.fd)
    plate(g, tex, 2047, [0.031, 0.093, 0.986, 0.884], w.fw, w.fh, 0, 0, 0.0504)
  } else if (w.id === 2048) {
    part(0, 0.012, 0, 0.2, 0.166, 0.34)
    for (const k of [-1, 1]) {
      plate(g, tex, 2048, [0.186, 0.47, 0.485, 0.798], 0.199, 0.163, 0, 0.012, k * 0.1704)
      for (let j = -2; j <= 2; j++) part(j * 0.043, -0.082, k * 0.151, 0.017, 0.026, 0.029)
      for (let j = -3; j <= 3; j++) part(k * 0.089, -0.082, j * 0.04, 0.019, 0.026, 0.017)
      part(k * 0.098, 0.011, 0, 0.007, 0.031, 0.138, dark)
      part(k * 0.101, 0.011, 0, 0.006, 0.022, 0.12)
    }
  } else if (w.id === 2049) {
    const shape = new T.Shape()
    shape.moveTo(-0.122, -0.053)
    shape.lineTo(0, 0.041)
    shape.lineTo(0.122, -0.053)
    shape.closePath()
    add(g, new T.ExtrudeGeometry(shape, { depth: 0.346, bevelEnabled: false }), neutral, 0, 0, -0.173)
    for (const k of [-1, 1]) {
      part(k * 0.066, -0.007, 0, 0.163, 0.016, 0.385, light).rotation.z = -k * 0.647
      const tile = group(g, k * 0.071, 0.0002, 0)
      tile.rotation.z = -k * 0.647
      plate(tile, tex, 2049, [0.492, 0.251, 0.689, 0.333], 0.365, 0.152, 0, 0.0003, 0, -q)
      tile.children[0].rotation.z = q
      part(k * 0.13, -0.047, 0, 0.011, 0.021, 0.385)
      for (const j of [-1, 1]) part(k * 0.066, -0.001, j * 0.186, 0.164, 0.019, 0.012).rotation.z = -k * 0.647
    }
    part(0, 0.045, 0, 0.023, 0.027, 0.379)
  } else {
    const p = relief(g, tex, 2050, 0xac916f, [260, 195, 48, 225, 22, 185], 0.58, 0.56)
    g.position.y = 0.568 + 0.56 / 2
    if (w.id === 2050) {
      p(
        [
          [71, 87, 202, 0.104],
          [76, 69, 211, 0.111],
          [86, 55, 216, 0.117],
          [99, 51, 219, 0.12],
          [137, 51, 220, 0.12],
          [151, 56, 215, 0.118],
        ],
        0.207,
      )
      for (const x of [70, 202])
        p(
          [
            [111, x - 20, x + 20, 0.119],
            [152, x - 21, x + 21, 0.119],
            [184, x - 19, x + 20, 0.118],
          ],
          0.24,
        )
    } else {
      p(
        [
          [72, 80, 211, 0.094],
          [73, 73, 216, 0.102],
          [76, 70, 211, 0.102],
        ],
        0.215,
      )
      p(
        [
          [41, 145, 189, 0.064],
          [48, 122, 196, 0.08],
          [54, 76, 201, 0.087],
          [66, 73, 198, 0.088],
          [73, 73, 199, 0.092],
        ],
        0.4,
      )
      p(
        [
          [23, 197, 212, 0.072],
          [28, 197, 221, 0.105],
          [73, 196, 217, 0.101],
        ],
        0.31,
      )
      p([
        [24, 169, 181, 0.026, 0.008],
        [34, 162, 185, 0.042, 0.008],
        [49, 134, 189, 0.046, 0.008],
        [59, 131, 192, 0.057, 0.008],
      ])
    }
  }
}
export function seancesObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (w.ceiling) {
    g.rotation.y = q
    plate(g, texture, w.id, [0, 0, 1, 1], w.fh, w.fw, 0, 0, 0, q)
  } else if (w.id <= 2039) animals(g, w, texture)
  else if (w.id <= 2041) spouses(g, w, texture)
  else if (w.id <= 2046) heads(g, w, texture)
  else urns(g, w, texture)
  const hits = []
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
