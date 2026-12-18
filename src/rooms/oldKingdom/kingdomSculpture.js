import * as T from 'three'
import { add, group } from '../../core/scene.js'

// Silhouettes digitised from the credited plates in 635-covers.csv.
// Each station gives front y, left, right, side y, front and back edges
// in reference-image coordinates. Two heads need separate upper contours.
// Where no orthogonal side survives the profile is only an envelope.
const sections = {
  2687: {
    front: [4, 146],
    side: [3, 128],
    rows: [
      [21, 47, 55, 11, 57, 64],
      [24, 44, 59, 15, 53, 73],
      [29, 44, 61, 19, 51, 75],
      [31, 44, 98, 21, 50, 118],
      [43, 44, 103, 34, 52, 120],
      [48, 39, 103, 41, 55, 120],
      [61, 37, 108, 53, 52, 120],
      [85, 39, 109, 78, 53, 121],
      [111, 39, 109, 103, 51, 122],
      [132, 39, 109, 122, 49, 122],
      [150, 34, 109, 145, 46, 122],
      [181, 32, 110, 175, 41, 122],
      [191, 29, 112, 183, 25, 123],
      [196, 26, 116, 187, 12, 123],
      [202, 24, 118, 192, 7, 122],
      [217, 24, 118, 208, 6, 121],
    ],
  },
  2688: {
    front: [3, 147],
    side: [5, 147],
    rows: [
      [16, 87, 99, 13, 48, 42],
      [20, 80, 105, 16, 57, 31],
      [32, 77, 110, 27, 69, 26],
      [44, 73, 114, 42, 57, 31],
      [48, 74, 112, 46, 53, 33],
      [52, 70, 116, 49, 56, 27],
      [56, 60, 124, 52, 57, 20],
      [62, 9, 125, 59, 60, 20],
      [79, 9, 126, 70, 60, 24],
      [94, 9, 126, 88, 61, 25],
      [106, 12, 121, 100, 75, 25],
      [120, 20, 117, 112, 97, 24],
      [126, 11, 125, 120, 100, 20],
      [131, 9, 130, 125, 101, 17],
      [166, 9, 130, 151, 104, 17],
      [188, 10, 130, 175, 104, 17],
      [198, 10, 130, 188, 117, 17],
      [216, 12, 130, 205, 122, 18],
    ],
    second: [
      [16, 34, 43],
      [20, 27, 49],
      [29, 24, 51],
      [40, 28, 48],
      [47, 31, 45],
      [51, 24, 57],
      [55, 14, 62],
      [62, 10, 65],
    ],
  },
  2689: {
    front: [1, 129],
    side: [8, 164],
    rows: [
      [11, 62, 76, 26, 99, 109],
      [15, 56, 82, 29, 94, 115],
      [23, 53, 86, 36, 87, 118],
      [32, 50, 88, 44, 82, 119],
      [42, 49, 90, 55, 88, 118],
      [46, 60, 79, 60, 96, 114],
      [50, 45, 96, 63, 97, 117],
      [55, 37, 100, 66, 96, 120],
      [73, 37, 101, 80, 91, 121],
      [94, 36, 101, 98, 93, 121],
      [109, 42, 96, 110, 65, 121],
      [117, 46, 92, 116, 61, 121],
      [124, 42, 95, 121, 56, 121],
      [139, 35, 100, 133, 54, 125],
      [170, 36, 100, 160, 53, 126],
      [191, 37, 100, 181, 50, 127],
      [197, 35, 100, 192, 36, 128],
      [205, 34, 100, 198, 26, 129],
      [217, 34, 100, 213, 25, 129],
    ],
  },
  2690: {
    front: [1, 141],
    side: [3, 133],
    other: [2, 138, 221],
    rows: [
      [13, 66, 74, 14, 96, 104],
      [16, 59, 81, 16, 90, 111],
      [24, 55, 85, 23, 85, 116],
      [33, 54, 85, 31, 79, 116],
      [41, 56, 83, 39, 85, 116],
      [47, 58, 81, 45, 92, 115],
      [51, 55, 85, 50, 94, 113],
      [55, 42, 96, 54, 94, 114],
      [62, 37, 101, 60, 91, 117],
      [82, 37, 102, 80, 84, 118],
      [98, 38, 102, 96, 84, 118],
      [104, 41, 99, 103, 53, 118],
      [110, 46, 94, 109, 49, 118],
      [119, 48, 91, 118, 45, 117],
      [126, 46, 97, 125, 41, 117],
      [135, 39, 103, 134, 41, 119],
      [163, 41, 105, 162, 40, 118],
      [184, 42, 106, 181, 38, 116],
      [195, 42, 106, 189, 30, 115],
      [202, 41, 106, 195, 16, 115],
      [207, 41, 106, 201, 15, 115],
      [221, 43, 106, 216, 19, 113],
    ],
  },
  117: {
    front: [2, 151],
    side: [5, 170],
    other: [6, 175, 210],
    back: [7, 177, 36, 205, 25, 143],
    rows: [
      [50, 71, 82, 56, 111, 120],
      [53, 66, 87, 58, 105, 126],
      [60, 62, 91, 65, 102, 131],
      [67, 61, 92, 73, 95, 131],
      [73, 63, 90, 78, 99, 129],
      [81, 67, 86, 85, 103, 124],
      [86, 68, 86, 90, 111, 125],
      [89, 62, 91, 92, 110, 126],
      [93, 47, 107, 95, 108, 128],
      [101, 42, 113, 102, 107, 132],
      [113, 40, 115, 114, 102, 135],
      [128, 39, 117, 130, 98, 136],
      [139, 37, 119, 141, 66, 136],
      [145, 39, 117, 146, 62, 136],
      [152, 45, 112, 153, 56, 136],
      [156, 48, 104, 156, 55, 136],
      [159, 21, 131, 158, 51, 136],
      [164, 11, 141, 162, 45, 136],
      [172, 8, 144, 167, 43, 136],
      [178, 10, 142, 174, 49, 136],
      [186, 24, 128, 182, 54, 134],
      [192, 39, 117, 188, 59, 133],
      [198, 62, 118, 191, 60, 128],
      [200, 63, 114, 192, 62, 127],
    ],
  },
  2691: {
    front: [1, 147],
    side: [7, 147],
    back: [5, 147, 17, 216, 46, 111],
    rows: [
      [17, 52, 62, 21, 101, 110],
      [21, 48, 66, 23, 97, 115],
      [26, 44, 71, 28, 93, 119],
      [37, 43, 74, 39, 88, 122],
      [44, 45, 75, 45, 94, 122],
      [49, 40, 76, 51, 99, 118],
      [55, 35, 80, 57, 96, 118],
      [60, 35, 106, 64, 94, 118],
      [79, 35, 106, 82, 93, 117],
      [96, 35, 101, 98, 89, 124],
      [119, 34, 100, 123, 83, 123],
      [135, 42, 99, 139, 79, 123],
      [167, 45, 98, 171, 75, 123],
      [185, 42, 100, 182, 69, 123],
      [197, 41, 101, 189, 52, 123],
      [204, 40, 102, 196, 45, 123],
      [220, 39, 102, 212, 45, 123],
    ],
    second: [
      [22, 86, 91],
      [25, 80, 96],
      [36, 77, 99],
      [45, 77, 99],
      [49, 79, 97],
      [53, 79, 104],
      [60, 76, 106],
    ],
  },
}
const vert = `varying vec2 front,side;
varying vec3 n,v;
attribute vec2 profile;
void main(){
 front=uv;side=profile;n=normal;v=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const frag = `uniform sampler2D face,flank,other,reverse,plaster;
uniform vec4 backRect;
uniform vec3 size;
uniform vec2 correction;
varying vec2 front,side;
varying vec3 n,v;
void main(){
 vec3 N=normalize(n),p=v/size+.5;
 float grain=texture2D(plaster,(p.xy+p.zy)*.76).r;
 vec3 stone=vec3(.468,.364,.222)*(.86+.65*grain);
 vec3 color=texture2D(face,front).rgb;
 // Keep the black studio surround out of small gaps at the heads.
 color=mix(stone*(p.y>.86?.73:.34),color,smoothstep(.002,.035,color.r+color.g));
 vec3 edge=stone;
 #ifdef SIDE
 edge=texture2D(flank,side).rgb;
 #ifdef OTHER
 if(N.x>.14)edge=texture2D(other,vec2(1.-side.x,side.y*correction.x+correction.y)).rgb;
 #endif
 #ifdef GRAY
 edge*=vec3(.62,.448,.26);
 #endif
 edge=mix(stone,edge,smoothstep(.018,.12,edge.r)*.93);
 #endif
 vec3 back=stone;
 #ifdef REVERSE
 vec3 b=texture2D(reverse,mix(backRect.xy,backRect.zw,vec2(1.-p.x,p.y))).rgb;
 back=mix(stone,b,smoothstep(.08,.21,b.r));
 #endif
 color=mix(edge,N.z>0.?color:back,smoothstep(.11,.565,abs(N.z)+max(0.,N.y)*.29));
 vec3 light=vec3(1.23,1.113,.956)*(.71+.27*max(0.,dot(N,normalize(vec3(-.32,.76,.56))))+.1*p.y);
 color=color*light*mix(.47,1.,smoothstep(0.,.08,p.y))+.009*grain;
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`

function sculpture(g, w, tex) {
  const { front, side, other, back, rows, second } = sections[w.id]
  const xmin = Math.min(...rows.map((r) => r[1])),
    xmax = Math.max(...rows.map((r) => r[2]))
  const zmin = Math.min(...rows.flatMap((r) => r.slice(4))),
    zmax = Math.max(...rows.flatMap((r) => r.slice(4)))
  const top = rows[0][0],
    low = rows.at(-1)[0],
    depth = w.measuredCm[0].depth * 0.01
  const plate = (i) =>
    tex(
      i === 1 && w.id !== 117
        ? '/art/' + w.id + 's.jpg'
        : '/views/' + w.ark + '-' + (i - (w.id === 117 ? 0 : 1)) + '.jpg',
      1024,
    )
  const material = new T.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    side: T.DoubleSide,
    defines: {
      ...(side && { SIDE: 1 }),
      ...(back && { REVERSE: 1 }),
      ...(other && { OTHER: 1 }),
      ...(w.id === 2689 && { GRAY: 1 }),
    },
    uniforms: {
      face: { value: plate(front[0]) },
      flank: { value: side && plate(side[0]) },
      other: { value: other && plate(other[0]) },
      reverse: { value: back && plate(back[0]) },
      plaster: { value: tex('/textures/plaster.jpg') },
      backRect: {
        value:
          back && new T.Vector4(back[4] / back[1], 1 - back[3] / 225, back[5] / back[1], 1 - back[2] / 225),
      },
      correction: { value: other && new T.Vector2(1, (rows.at(-1)[3] - other[2]) / 225) },
      size: { value: new T.Vector3(w.width, w.height, depth) },
    },
  })
  const pos = [],
    uv = [],
    profile = [],
    indices = []
  const n = 40,
    round = (x, f) => Math.sign(x) * Math.pow(Math.abs(x), f)
  function build(parts, head = false) {
    const first = pos.length / 3
    for (const [i, [y, l, r, sy, a, b]] of parts.entries()) {
      const h = (y - top) / (low - top),
        boxed = !head && h > (w.id === 2687 ? 0.82 : w.id === 117 ? 0.985 : 0.56)
      const exponent = boxed ? 0.125 : h < 0.23 ? 0.84 : 0.54
      for (let j = 0; j < n; j++) {
        const t = (j * 2 * Math.PI) / n
        const u = round(Math.sin(t), exponent) * 0.5 + 0.5
        const v = round(Math.cos(t), exponent) * 0.5 + 0.5
        const x = l + (r - l) * u,
          z = b + (a - b) * v
        const d =
          side && side[0] === 5 && w.id === 2688 ? (z - zmin) / (zmax - zmin) : (zmax - z) / (zmax - zmin)
        pos.push(w.width * ((x - xmin) / (xmax - xmin) - 0.5), w.height * (0.5 - h), depth * (d - 0.5))
        uv.push(x / front[1], 1 - y / 225)
        profile.push(side ? z / side[1] : 0, 1 - sy / 225)
        const k = first + i * n + j,
          next = first + i * n + ((j + 1) % n)
        if (i > 0) indices.push(k - n, k, next, next, next - n, k - n)
        if ((i === 0 || i === parts.length - 1) && j > 0 && j < n - 1)
          indices.push(first + i * n, ...(i === 0 ? [k, next] : [next, k]))
      }
    }
  }
  const body = rows.map((r) => [...r])
  if (second) {
    // The first rows of the main figure and the second separate head
    // join the shoulder line. Avoid spanning the air between two heads.
    const join = second.at(-1)[0]
    const split = body.findIndex((r) => r[0] >= join)
    const bridge = body[split]
    const half = [join, ...(w.id === 2688 ? [65, bridge[2]] : [bridge[1], 82]), ...bridge.slice(3)]
    const headRows = second.map(([y, l, r]) => [y, l, r, ...body.find((r) => r[0] >= y).slice(3)])
    build(headRows, true)
    build([...body.slice(0, split), half], true)
    build(body.slice(split))
  } else build(body)
  const geo = new T.BufferGeometry()
  for (const [name, values, nc] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['profile', profile, 2],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(values, nc))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return add(g, geo, material)
}
export function kingdomObject(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  const objects = []
  if (w.id === 2686) {
    const d = 0.083
    const body = new T.BoxGeometry(w.width, w.height, d)
    const uv = body.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (4 + 187 * uv.getX(i)) / 198, (6 + 134 * uv.getY(i)) / 147)
    const stone = new T.MeshBasicMaterial({ color: 0xb39b78 })
    const relief = new T.MeshBasicMaterial({ map: tex('/art/2686s.jpg', 1500), color: 0xfbeed6 })
    objects.push(add(g, body, [stone, stone, stone, stone, relief, stone]))
  } else objects.push(sculpture(g, w, tex))
  for (const o of objects) o.userData.art = w.id
  return objects
}
