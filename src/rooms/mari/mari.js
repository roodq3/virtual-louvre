// Profile measurements from Louvre AO 17551, 0000215625_OG.JPG. Each
// horizontal section gives y, left/right limits on the frontal photograph,
// and back/front limits on the profile. The rear view is 0000215621_OG.JPG.
import * as T from 'three'
import { add } from '../../core/scene.js'

const body = [
  [57, 175, 183, 141, 150],
  [61, 163, 196, 132, 162],
  [69, 153, 206, 121, 175],
  [78, 148, 212, 116, 181],
  [87, 146, 214, 114, 184],
  [93, 145, 214, 114, 189],
  [101, 144, 213, 115, 196],
  [106, 145, 211, 116, 197],
  [109, 145, 210, 119, 186],
  [117, 145, 206, 122, 185],
  [125, 147, 205, 122, 187],
  [132, 146, 207, 122, 188],
  [139, 137, 218, 121, 189],
  [145, 118, 235, 119, 189],
  [151, 101, 250, 118, 168],
  [157, 89, 258, 116, 172],
  [169, 82, 263, 114, 179],
  [177, 80, 264, 113, 206],
  [185, 79, 263, 113, 213],
  [196, 78, 262, 114, 209],
  [206, 75, 261, 114, 200],
  [220, 70, 260, 112, 197],
  [228, 68, 258, 97, 196],
  [233, 66, 258, 89, 243],
  [241, 64, 257, 84, 266],
  [256, 64, 256, 78, 283],
  [265, 67, 255, 75, 289],
  [276, 86, 246, 73, 295],
  [288, 80, 245, 85, 300],
  [301, 72, 246, 85, 305],
  [318, 65, 245, 171, 310],
  [342, 60, 244, 176, 319],
  [366, 54, 242, 175, 326],
  [376, 53, 239, 175, 306],
  [382, 53, 235, 175, 245],
]
const seat = [
  [301, 105, 263, 67, 156],
  [312, 92, 266, 63, 175],
  [330, 93, 266, 66, 171],
  [406, 93, 265, 61, 171],
  [444, 91, 263, 51, 173],
  [456, 96, 260, 59, 169],
  [460, 112, 250, 78, 149],
]
const frontY = [
  [57, 35],
  [90, 72],
  [106, 102],
  [144, 147],
  [163, 154],
  [186, 196],
  [221, 228],
  [255, 270],
  [306, 324],
  [382, 453],
  [460, 489],
]
function frontRow(y) {
  const i = frontY.findIndex((row) => row[0] >= y)
  if (i === 0) return frontY[0][1]
  const [a, b] = frontY[i - 1],
    [c, d] = frontY[i]
  return b + ((y - a) * (d - b)) / (c - a)
}
export function ebih(g, front, side, w, rear) {
  const material = new T.ShaderMaterial({
    uniforms: { frontal: { value: front }, profile: { value: side }, reverseView: { value: rear } },
    vertexShader: `attribute vec3 backPhoto; varying vec3 backUV; attribute vec2 portrait; attribute float sideWeight;
    varying vec2 face,flank;varying float weight,facing;
    void main(){backUV=backPhoto;face=portrait;flank=uv;weight=sideWeight;facing=normal.x;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D frontal,profile,reverseView; varying vec3 backUV;
      varying vec2 face,flank; varying float weight,facing;
      void main(){vec3 s=texture2D(profile,flank).rgb;
        vec3 f=texture2D(frontal,face).rgb;
        vec3 r=texture2D(reverseView,backUV.xy).rgb;
        gl_FragColor=vec4(mix(mix(f,s,weight),r,backUV.z)*(.955+.115*facing),1.);
        #include <colorspace_fragment>
      }`,
  })
  function section(rows, part, offset = 0) {
    const geom = new T.BufferGeometry(),
      p = [],
      uv = [],
      portrait = [],
      backPhoto = [],
      weight = [],
      index = []
    const N = 56
    for (let j = 0; j < rows.length; j++) {
      const [y, l, r, b, f] = rows[j]
      for (let i = 0; i < N; i++) {
        const turn = (i * 2 * Math.PI) / N,
          tx = Math.sin(turn),
          tz = Math.cos(turn)
        const a = (f + b) / 2,
          rad = (f - b) / 2
        p.push(
          offset + tx * (r - l) * 0.000496,
          ((460 - y) * w.height) / 403,
          ((a + tz * rad - 188) * w.depth) / 275,
        )
        uv.push((a + tz * (rad - 2)) / 375, 1 - Math.min(455, Math.max(62, y)) / 500)
        portrait.push(((r + l) / 2 + tx * (r - l) * 0.48) / 352, 1 - frontRow(y) / 500)
        // Rear view, traced at 375 x 500. The skirt hides the back
        // of the lower legs. Keep the seat visible below this transition.
        const rearY = 35 + ((y - 57) * 408) / 403
        const half = part
          ? 71
          : y < 132
            ? 24
            : y < 151
              ? 24 + (y - 132) * 1.92
              : y < 214
                ? 67
                : y < 230
                  ? 42
                  : 57
        const back = offset !== 0 || (!part && y > 300) ? 0 : T.MathUtils.smoothstep(-tz, 0.21, 0.77)
        backPhoto.push((187.2 - tx * half) / 375, 1 - rearY / 500, back)
        weight.push(part ? 1 : 1 - T.MathUtils.smoothstep(tz, 0.08, 0.68))
        if (j) {
          const k = j * N + i,
            next = j * N + ((i + 1) % N)
          index.push(k, next, k - N, next, next - N, k - N)
        }
      }
    }
    const last = (rows.length - 1) * N
    for (let i = 2; i < N; i++) index.push(0, i - 1, i, last, last + i, last + i - 1)
    for (const [name, array, size] of [
      ['position', p, 3],
      ['uv', uv, 2],
      ['portrait', portrait, 2],
      ['backPhoto', backPhoto, 3],
      ['sideWeight', weight, 1],
    ])
      geom.setAttribute(name, new T.Float32BufferAttribute(array, size))
    geom.setIndex(index)
    geom.computeVertexNormals()
    const mesh = add(g, geom, material)
    mesh.userData.art = w.id
    return mesh
  }
  const foot = [
    [370, 0, 39, 224, 249],
    [404, 0, 33, 224, 251],
    [419, 0, 33, 225, 254],
    [424, 0, 29, 227, 249],
  ]
  return [section(body, false), section(seat, true), section(foot, true, 0.034), section(foot, true, -0.034)]
}
