import { reliefBlock, stonePigment } from '../../shared/reliefBlock.js'
import * as T from 'three'
import angles from './aigaiViews.json' with { type: 'json' }
import { add } from '../../core/scene.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Rows of the silhouettes in a 300 by 320 contain-fit of each cited
// Louvre plate. Top to bottom, left edge, right edge. Depth is constrained
// by the measured block or an estimate for the two thin terracottas.
const rows = {
  1695: [
    [104, 24, 278],
    [111, 14, 282],
    [136, 16, 281],
    [144, 28, 269],
    [154, 43, 251],
    [172, 54, 234],
    [197, 64, 220],
  ],
  1696: [
    [84, 26, 281],
    [91, 20, 288],
    [101, 27, 285],
    [113, 15, 288],
    [133, 15, 287],
    [148, 24, 282],
    [153, 43, 277],
    [161, 50, 255],
    [208, 52, 251],
    [214, 63, 243],
  ],
  1697: [
    [85, 43, 251],
    [92, 38, 253],
    [192, 38, 253],
    [202, 34, 260],
    [214, 29, 264],
    [229, 28, 266],
    [239, 75, 222],
    [244, 132, 181],
  ],
  1698: [
    [56, 141, 155],
    [68, 132, 177],
    [82, 117, 191],
    [99, 107, 203],
    [126, 100, 213],
    [145, 102, 211],
    [158, 108, 205],
    [169, 85, 224],
    [190, 85, 223],
    [220, 73, 239],
    [248, 72, 241],
    [255, 85, 228],
  ],
  1699: [
    [25, 153, 157],
    [38, 135, 177],
    [58, 112, 195],
    [91, 95, 215],
    [123, 86, 224],
    [144, 88, 222],
    [161, 101, 205],
    [172, 68, 237],
    [187, 69, 229],
    [209, 61, 235],
    [244, 47, 251],
    [271, 55, 254],
    [275, 74, 252],
  ],
  1700: [
    [38, 84, 243],
    [46, 72, 252],
    [92, 57, 258],
    [138, 50, 248],
    [150, 50, 235],
    [157, 73, 231],
    [166, 43, 223],
    [194, 40, 212],
    [211, 49, 205],
    [225, 67, 203],
    [237, 96, 200],
    [272, 126, 172],
    [288, 151, 160],
  ],
  1701: [
    [57, 133, 251],
    [61, 97, 267],
    [70, 86, 275],
    [83, 74, 275],
    [94, 42, 271],
    [117, 21, 266],
    [155, 21, 256],
    [189, 27, 254],
    [212, 38, 238],
    [224, 45, 174],
    [240, 55, 148],
    [261, 79, 121],
    [267, 87, 103],
  ],
  1702: [
    [41, 34, 190],
    [49, 33, 229],
    [54, 34, 262],
    [69, 37, 249],
    [77, 38, 216],
    [103, 43, 231],
    [123, 46, 229],
    [142, 50, 218],
    [153, 56, 206],
    [276, 60, 206],
    [285, 67, 201],
    [295, 92, 153],
  ],
  1703: [
    [109, 12, 290],
    [134, 11, 291],
    [230, 10, 292],
    [232, 10, 292],
  ],
  1704: [
    [13, 107, 176],
    [18, 106, 189],
    [286, 107, 189],
    [312, 109, 179],
  ],
  1705: [
    [6, 108, 179],
    [14, 108, 187],
    [291, 105, 189],
    [307, 105, 182],
  ],
  1706: [
    [9, 107, 172],
    [17, 106, 188],
    [302, 107, 189],
    [314, 107, 181],
  ],
  1707: [
    [26, 52, 204],
    [38, 47, 218],
    [94, 50, 219],
    [99, 50, 254],
    [238, 46, 252],
    [271, 53, 243],
  ],
  1708: [
    [58, 128, 154],
    [67, 105, 189],
    [76, 99, 206],
    [81, 61, 204],
    [91, 60, 228],
    [102, 70, 227],
    [112, 80, 225],
    [146, 75, 232],
    [177, 85, 222],
    [193, 92, 215],
    [215, 108, 215],
    [226, 114, 188],
    [253, 119, 172],
    [266, 129, 154],
  ],
  1710: [
    [17, 147, 150],
    [25, 109, 188],
    [37, 57, 224],
    [49, 54, 231],
    [55, 54, 232],
    [62, 62, 226],
    [254, 60, 229],
    [284, 67, 231],
    [302, 93, 219],
  ],
  1711: [
    [14, 149, 152],
    [32, 100, 197],
    [40, 99, 199],
    [61, 99, 199],
    [70, 104, 195],
    [271, 100, 200],
    [301, 103, 197],
  ],
  1712: [
    [45, 127, 169],
    [50, 94, 218],
    [61, 56, 259],
    [68, 44, 260],
    [185, 35, 265],
    [271, 32, 268],
    [281, 34, 266],
    [286, 157, 256],
  ],
}
const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
function shapeAt(id, u, v, px, py) {
  const x = 2 * u - 1,
    y = 2 * v - 1
  const r = Math.max(0, 1 - x * x)
  switch (id) {
    case 1695:
      return v < 0.359
        ? 0.98
        : 0.66 +
            0.32 * (1 - smooth((v - 0.36) / 0.37)) +
            0.055 * Math.cos(v * 48) * Math.exp(-((v - 0.71) ** 2) * 166)
    case 1696:
      return v < 0.135
        ? 0.98
        : Math.abs(x) < 0.399
          ? 0.97
          : 0.86 + 0.072 * Math.cos(16 * x) + 0.05 * Math.cos(36 * x) * smooth((v - 0.47) * 10)
    case 1697:
      return (
        0.67 +
        0.31 * Math.sqrt(r) +
        0.046 * Math.cos(x * 31) * smooth((Math.abs(x) - 0.45) * 11) * (1 - smooth((v - 0.68) * 14)) +
        0.061 * Math.sin(v * 47) * smooth((v - 0.68) * 18)
      )
    case 1702:
      return (
        0.48 +
        0.48 * Math.sqrt(r) +
        0.04 * Math.cos((x + 0.3) * 15) * smooth((v - 0.4) * 12) +
        0.13 * Math.exp(-((v - 0.328) ** 2) * 412)
      )
    case 1701:
    case 1700:
      return 0.52 + 0.41 * Math.sqrt(r * (1 - y * y)) + 0.063 * Math.cos(v * 21)
    case 1698:
    case 1699:
      return 0.62 + 0.25 * r + 0.078 * Math.cos(15 * Math.atan2(x, v - 0.43)) * smooth((0.52 - v) * 12)
    case 1707:
      return 0.78 + 0.14 * (1 - smooth((u - 0.22) * 65)) + 0.062 * Math.cos(v * 21)
    case 1708:
      return (
        0.51 + 0.39 * Math.sqrt(r * (1 - y * y)) + 0.108 * Math.exp(-(x * x * 31 + (v - 0.613) ** 2 * 80))
      )
    case 1704:
    case 1705:
    case 1706: {
      // Three ironwork bands copied in marble with two rows of studs.
      // Sample the two courses at their actual positions in the plate.
      // The doors are chipped and the last row does not line up with
      // the first. A regular array stretches the photograph at a grazing angle.
      const bolts =
        id === 1704
          ? [
              [114, 26, 4.65],
              [114, 132, 5.2],
              [114, 304, 4.3],
            ]
          : id === 1705
            ? [
                [122, 28, 6],
                [121, 141, 5.9],
                [121, 300, 5.6],
              ]
            : [
                [117, 29, 6.4],
                [116, 147, 6.2],
                [116, 305, 5.6],
              ]
      let d = 0.895
      for (const [first, cy, gap] of bolts) {
        const dy = Math.abs(py - cy)
        if (dy > 17) continue
        d +=
          0.033 *
          (1 - smooth((dy - gap - 3) * 0.29)) *
          (1 - smooth((Math.abs(px - first - 30.5) - 34) * 0.32))
        for (let i = 0; i < 5; i++) {
          const d2 = ((px - first - i * 15.25) / 4.6) ** 2 + ((dy - gap) / 4.3) ** 2
          d += 0.071 * Math.exp(-d2 * 1.44)
        }
      }
      const boss = id === 1705 ? [169, 87] : id === 1706 ? [126, 177] : [122, 162]
      const rr = Math.hypot(px - boss[0], py - boss[1])
      d += (id === 1704 ? 0.025 : 0.092) * (1 - smooth(rr / 12))
      return d
    }
    case 1703:
      return 0.83 + 0.14 * (1 - smooth((Math.min(u, 1 - u) - 0.11) * 154)) + 0.071 * Math.cos(v * 28)
    default:
      return 0.929 + 0.04 * Math.cos(v * 21) * Math.exp(-((v - 0.1) ** 2) * 259)
  }
}
const variant = (w) => ([1702, 1707, 1710, 1711].includes(w.id) ? angles[w.ark][0] : null)
function lebes() {
  // Elé 281, height includes the caster-like feet. Trace the outside
  // and the inside separately so a visitor can look down into the bowl.
  const path = [
    [0.001, 0.027],
    [0.062, 0.029],
    [0.094, 0.041],
    [0.134, 0.071],
    [0.158, 0.1],
    [0.174, 0.143],
    [0.1785, 0.174],
    [0.175, 0.197],
    [0.163, 0.212],
    [0.125, 0.218],
    [0.112, 0.22],
    [0.111, 0.232],
    [0.117, 0.24],
    [0.115, 0.244],
    [0.107, 0.244],
    [0.103, 0.227],
    [0.11, 0.214],
    [0.13, 0.212],
    [0.161, 0.204],
    [0.17, 0.195],
    [0.173, 0.161],
    [0.162, 0.121],
    [0.134, 0.08],
    [0.089, 0.044],
    [0.061, 0.034],
    [0.001, 0.032],
  ]
  const bowl = new T.LatheGeometry(
    path.map(([r, y]) => new T.Vector2(r, y)),
    88,
  )
  const parts = [bowl]
  for (let i = 0; i < 3; i++) {
    const a = (2 * Math.PI * i) / 3 - 0.94,
      x = 0.066 * Math.sin(a),
      z = 0.066 * Math.cos(a)
    parts.push(
      new T.CylinderGeometry(0.011, 0.011, 0.028, 24)
        .rotateX(Math.PI / 2)
        .rotateY(a)
        .translate(x, 0.011, z),
    )
    parts.push(new T.SphereGeometry(0.015, 16, 12).scale(0.93, 0.52, 1.13).translate(x, 0.024, z))
  }
  for (const s of [1, -1]) {
    parts.push(
      new T.TorusGeometry(0.013, 0.003, 8, 38)
        .scale(0.65, 1, 1)
        .rotateY(0.56 * s)
        .translate(0.116 * s, 0.232, 0),
    )
    for (const j of [-1, 1])
      parts.push(
        new T.SphereGeometry(0.014, 16, 9)
          .scale(0.61, 0.245, 1)
          .rotateY(0.53 * s * j)
          .translate(0.124 * s, 0.219, 0.008 * j),
      )
  }
  return mergeGeometries(parts).translate(0, -0.124, 0)
}
export function aigaiObject(scene, w, tex) {
  const alt = variant(w)
  const bowl = w.id === 1709
  const mesh = add(
    scene,
    bowl ? lebes() : reliefBlock(w, rows[w.id], alt, shapeAt),
    bowl ? stonePigment(w, tex, alt) : [stonePigment(w, tex, alt), stonePigment(w, tex, alt, true)],
    w.x,
    w.y,
    w.z,
    w.angle,
  )
  mesh.userData.art = w.id
  return mesh
}
