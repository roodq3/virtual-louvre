import * as T from 'three'
import { group, add } from '../../core/scene.js'
import { figure, relief } from '../egypt/egyptSection.js'

// Museum plates 7 (front), 9 (left) and 11 (rear), at height 225.
// The mount is a separate component of case 1, not part of the bust.
const profiles = {
  2731: {
    front: 174,
    face: 7,
    side: [9, 174, 31, 187],
    rear: [11],
    tone: 0x996f55,
    runs: [
      [
        [31, 80, 94, 84, 101],
        [34, 70, 103, 70, 114],
        [39, 61, 112, 60, 122],
        [45, 57, 116, 55, 126],
        [52, 54, 119, 53, 129],
        [61, 54, 121, 52, 131],
        [68, 54, 121, 51, 130],
        [74, 55, 120, 49, 129],
        [80, 56, 120, 51, 128],
        [86, 56, 119, 47, 126],
        [93, 58, 117, 41, 123, 1.25],
        [97, 58, 117, 42, 120, 1.2],
        [101, 59, 116, 48, 118],
        [106, 61, 113, 46, 116],
        [111, 63, 111, 48, 116],
        [116, 65, 108, 49, 116],
        [122, 69, 105, 47, 116],
        [126, 75, 101, 51, 117],
        [129, 72, 103, 77, 118],
        [134, 68, 108, 80, 122],
        [139, 51, 121, 81, 126],
        [144, 30, 147, 82, 131],
        [151, 31, 148, 82, 134],
        [160, 33, 146, 81, 136],
        [167, 37, 142, 79, 134],
        [174, 47, 136, 76, 131],
        [181, 51, 124, 73, 128],
        [185, 57, 122, 70, 125],
      ],
      ...[
        [50, 58],
        [116, 123],
      ].map(([a, b]) => [
        [69, a + 2, b - 1, 88, 96],
        [74, a, b, 84, 101],
        [84, a + 1, b, 83, 97],
        [91, a + 2, b - 1, 86, 93],
        [96, a + 3, b - 1, 89, 91],
      ]),
    ],
  },
}
const slabs = {
  2732: [
    144,
    225,
    [
      [25, 14],
      [33, 9],
      [69, 9],
      [78, 12],
      [103, 11],
      [115, 15],
      [117, 72],
      [115, 134],
      [114, 209],
      [111, 215],
      [97, 217],
      [80, 214],
      [58, 216],
      [24, 214],
      [22, 201],
      [23, 58],
    ],
  ],
  2733: [
    267,
    225,
    [
      [14, 13],
      [252, 11],
      [253, 83],
      [252, 205],
      [249, 211],
      [15, 211],
      [14, 185],
    ],
  ],
  2734: [
    200,
    225,
    [
      [3, 199],
      [18, 157],
      [32, 125],
      [46, 100],
      [47, 90],
      [63, 55],
      [83, 10],
      [95, 9],
      [100, 11],
      [133, 9],
      [151, 10],
      [193, 6],
      [198, 14],
      [197, 220],
      [83, 218],
      [31, 215],
      [7, 209],
    ],
  ],
  2735: [
    243,
    225,
    [
      [10, 11],
      [16, 8],
      [26, 11],
      [37, 7],
      [174, 8],
      [194, 7],
      [205, 11],
      [207, 8],
      [231, 8],
      [234, 23],
      [234, 217],
      [227, 219],
      [8, 220],
      [10, 66],
    ],
  ],
}

// Project the two additional inscribed faces of the Serapeum block
// in local coordinates, so the inscriptions continue around its corner.
function sides(geo, w, tex, materials) {
  const p = geo.attributes.position,
    n = geo.attributes.normal,
    uv = geo.attributes.uv
  const target = geo.groups[1],
    end = target.start + target.count
  geo.groups.pop()
  for (const view of [2, 4])
    materials.push(
      new T.MeshBasicMaterial({
        map: tex('/views/' + w.ark + '-' + (view - 1) + '.jpg', 1500),
        color: 0xf6ebdf,
      }),
    )
  for (let i = target.start; i < end; i += 3) {
    const right = n.getX(i) > 0.72,
      left = n.getX(i) < -0.72
    const slot = right ? 2 : left ? 3 : 1
    const last = geo.groups.at(-1)
    if (last.materialIndex === slot) last.count += 3
    else geo.addGroup(i, 3, slot)
    if (slot === 1) continue
    for (let j = i; j < i + 3; j++) {
      const u = 0.5 + p.getZ(j) / 0.22,
        v = 0.5 - p.getY(j) / w.height
      uv.setXY(
        j,
        right ? (49 + 52 * (1 - u)) / 149 : (41 + 47 * u) / 129,
        right ? 1 - (11 + 204 * v) / 225 : 1 - (17 + 183 * v) / 225,
      )
    }
  }
}
export function saltObject(scene, w, tex) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (profiles[w.id]) {
    const head = add(g, ...figure(w, tex, profiles))
    head.userData.art = w.id
    return [head]
  }
  // No thickness is recorded on 237. The two entries for width
  // describe different measurements and are both retained on the work.
  const item = w.id === 2734 ? { ...w, measuredCm: [{ thickness: 5.4 }] } : w
  const [geometry, materials] = relief(item, tex, slabs)
  if (w.id === 2732) sides(geometry, w, tex, materials)
  const mesh = add(g, geometry, materials)
  mesh.userData.art = w.id
  return [mesh]
}
