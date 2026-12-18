// Coordinates are relative to the photographed side. x and setback are
// centimetres. Rows and radii refer to the individual catalogue photographs
// fitted (without cropping) to a 200 px square. The two faces are dated
// separately. The brass stands, distances in depth and inclinations are fits.
export const susaShelves = [0.592, 0.939, 1.282]
const body = (cm, at, axis, profile, options = {}) => ({
  cm,
  at,
  axis,
  profile: Array.from({ length: profile.length / 2 }, (_, i) => profile.slice(i * 2, i * 2 + 2)),
  ...options,
})
// Interior photographs face along the vessel axis. Keep the painted surface
// inside the rim. Each object has an independent footprint and opening.
function dish(h, d, at, face, angle, foot, belly) {
  return body(
    [h, d],
    at,
    100,
    [0, foot, 0.048, foot + 1, 0.084, foot, 0.14, foot + 6, 0.32, belly, 0.59, 86, 0.84, 96, 1, 100],
    { face, angle },
  )
}
const objects = {
  // Darafsh, south face. Heights, largest diameters and widths in cm.
  122774: body([30, 20.6], [-70, 2, 49], 97, [182, 5, 178, 16, 166, 23, 141, 31, 94, 37, 47, 43]),
  122735: dish(8.7, 22.2, [-56, 2, 28], [98, 100, 66, 61], 66, 32, 70),
  122743: {
    ...dish(10.6, 22.3, [-2, 2, 28], [93, 112, 64, 75], 68, 42, 69),
    // SB 3157 has a visibly uneven mouth. Clockwise trace in image space.
    rim: [
      [42, 83],
      [47, 60],
      [64, 42],
      [78, 34],
      [94, 31],
      [108, 39],
      [128, 57],
      [147, 81],
      [160, 103],
      [165, 125],
      [160, 146],
      [147, 163],
      [128, 175],
      [103, 177],
      [77, 175],
      [54, 165],
      [45, 144],
      [42, 111],
    ],
  },
  122794: dish(10, 20.6, [28, 2, 28], [100, 103, 54, 50], 66, 35, 67),
  122820: dish(9.7, 22.6, [60, 2, 28], [100, 102, 67, 68], 67, 32, 68),
  122817: body([9.4, 10.6], [-72, 1, 24], 101, [161, 19, 155, 31, 141, 43, 117, 53, 84, 59, 65, 59]),
  122773: dish(8, 19, [-52, 1, 43], [96, 104, 53, 53], 36, 32, 69),
  190012: { cm: [12.5, 14.5, 1], at: [-18, 1, 48], shard: true, lift: 0.041 },
  122775: body([24.7, 18.9], [2, 1, 45], 98, [176, 19, 170, 23, 162, 25, 136, 31, 97, 36, 63, 40]),
  122803: body([6, 7.5], [10, 1, 23], 98, [161, 18, 157, 33, 141, 44, 117, 45, 105, 40, 98, 33, 91, 35], {
    red: true,
    lugs: true,
  }),
  122851: body([10.3, 9], [21, 1, 41], 100, [173, 18, 164, 23, 141, 30, 109, 38, 79, 44]),
  122780: body(
    [8.5, 12.8],
    [41, 1, 38],
    100,
    [158, 25, 153, 42, 143, 56, 132, 64, 111, 61, 94, 51, 83, 37, 76, 35, 70, 41],
    { lugs: true },
  ),
  122741: dish(9.6, 19.9, [66, 1, 45], [98, 104, 54, 49], 35, 37, 68),
  122785: body([7.4, 8.3], [76, 1, 24], 97, [163, 37, 153, 36, 134, 36, 90, 39, 80, 45]),
  122779: body([7.1, 8], [-114, 0, 20], 96, [168, 21, 159, 33, 138, 49, 122, 44, 103, 33, 96, 29, 91, 31]),
  122793: body([20, 19], [-94, 0, 26], 99, [180, 17, 172, 23, 152, 30, 124, 39, 84, 48]),
  122810: body(
    [18.1, 19.6],
    [-68, 0, 43],
    95,
    [177, 15, 170, 30, 150, 48, 134, 58, 118, 59, 105, 51, 97, 29, 87, 31, 73, 38],
  ),
  122807: body([14.1, 11], [-23, 0, 23], 99, [178, 16, 166, 20, 155, 23, 91, 36, 86, 36]),
  122802: body(
    [16.5, 19.4],
    [-5, 0, 44],
    99,
    [161, 17, 151, 33, 133, 49, 109, 55, 94, 50, 82, 36, 73, 22, 64, 29],
    { red: true },
  ),
  122844: dish(11, 22.2, [21, 0, 43], [98, 106, 56, 50], 26, 38, 71),
  122813: body([14.9, 9.4], [43, 0, 43], 100, [173, 14, 161, 20, 141, 25, 61, 35]),
  122848: body([8.1, 10.3], [82, 0, 21], 101, [164, 15, 158, 26, 145, 38, 123, 47, 94, 50]),
  122843: body([34.5, 20.4], [108, 0, 59], 97, [182, 16, 161, 23, 126, 29, 45, 40]),
  // Rama, north face.
  122732: dish(10.6, 18.7, [-48, 2, 28], [98, 109, 48, 49], 68, 30, 64),
  122736: dish(7.5, 17, [41, 2, 28], [97, 104, 70, 63], 67, 32, 68),
  177175: dish(8.5, 19, [68, 2, 28], [98, 109, 66, 62], 66, 34, 71),
  122839: body([5, 8.6], [-42, 1, 24], 97, [149, 18, 143, 32, 132, 47, 123, 51, 110, 44, 97, 27, 92, 27]),
  122812: body(
    [19.5, 16.4],
    [-40, 1, 47],
    102,
    [161, 3, 149, 19, 130, 40, 106, 54, 96, 54, 87, 38, 79, 21, 61, 22, 37, 32],
    { lift: 0.012 },
  ),
  122747: body([19.2, 11.2], [-24, 1, 43], 98, [183, 16, 157, 22, 92, 32, 69, 35]),
  122742: body([28.9, 16.4], [19, 1, 46], 98, [182, 14, 172, 21, 150, 26, 92, 33, 49, 37]),
  122776: body([9, 9], [23, 1, 23], 97, [172, 42, 166, 43, 152, 42, 80, 42, 69, 47]),
  122821: body([11.3, 4.3], [36, 1, 23], 99, [149, 2, 145, 7, 141, 3, 130, 7, 104, 12, 49, 21], {
    dark: true,
    lift: 0.022,
  }),
  122823: body([6.5, 2.7], [42, 1, 25], 100, [171, 3, 163, 12, 156, 9, 93, 20, 50, 23, 46, 27], {
    stone: true,
    lift: 0.028,
  }),
  122791: body([11.2, 13.8], [77, 1, 27], 99, [160, 18, 151, 36, 132, 59, 116, 64, 87, 56, 63, 39, 55, 42], {
    lugs: true,
  }),
  190011: body([6.5, 7], [-113, 0, 23], 100, [157, 13, 151, 27, 135, 43, 118, 45, 100, 36], { basket: true }),
  122777: body([28.6, 15.9], [-102, 0, 40], 103, [171, 18, 157, 24, 110, 28, 54, 33]),
  122801: body([11, 29.5], [-17, 0, 43], 96, [146, 37, 142, 44, 111, 55, 95, 62], { red: true }),
  177160: { cm: [0.1, 13.2], at: [59, 0, 19], mirror: true },
  122835: { cm: [11, 6.2, 0.65], at: [74, 0, 28], axe: true, lift: 0.051 },
  122841: body([9.3, 10.6], [95, 0, 33], 101, [161, 18, 152, 32, 137, 47, 114, 54, 94, 48, 81, 33, 72, 34]),
  122849: body([18.8, 18.3], [113, 0, 32], 99, [188, 27, 181, 31, 164, 39, 136, 57, 102, 68, 30, 78], {
    grey: true,
  }),
  122845: { cm: [5.9, 6.5, 3.6], at: [122, 0, 16], ram: true },
}
export function susaMount(o, c, groups) {
  const form = objects[o.ark.slice(-6)]
  const {
    at: [u, tier, d],
    cm: [h, w, depth = w],
    angle = 0,
    profile,
    lift = 0,
  } = form
  const radians = (angle * Math.PI) / 180
  const vertical = angle
    ? profile.map(([a, r]) => [a * h * Math.cos(radians), ((r * w) / 200) * Math.sin(radians)])
    : [[h / 2, h / 2]]
  const low = Math.min(...vertical.map(([a, b]) => a - b)),
    high = Math.max(...vertical.map(([a, b]) => a + b))
  const y = susaShelves[tier] + lift + (high - low) / 200
  const shape = { at: [u / 100, susaShelves[tier] + lift, d / 100], size: [h, w, depth], form, radians, tier }
  const split = tier === 1 ? u < (c.back ? 30 : 6) : u < 0
  const key = tier === 2 ? '2' : tier + '-' + Number(!split)
  if (!groups.has(key))
    groups.set(key, {
      source: c.source,
      credit: c.credit,
      photo: c.photo,
      imageHeight: c.imageHeight,
      section: key,
    })
  return {
    ...o,
    id: o.ark,
    zone: c.zone,
    nx: c.nx,
    nz: c.nz,
    x: c.x + (c.nz * u) / 100,
    y,
    z: c.z - (c.nz * d) / 100,
    cabinet: c,
    shape,
    detail: groups.get(key),
  }
}
