import art from './woodArt.json' with { type: 'json' }
import { craftOrigin, displays, woodPhotos } from './crafts.js'
import { findRoom } from '../../core/palace.js'

const [ox, oz] = craftOrigin,
  [cx, cz, width] = displays[9]
const step = width / 3
// All measured image points use the same 750 × 1000 reference raster.
export const panel = {
  width: step - 0.006,
  height: 2.577 - 0.419,
  y: 1.39,
  z: -0.257,
  offset: (i) => (i - 1) * step,
}
export const woodFile = (key) => 'wood' + key + '-full'
export const woodSource = (i) =>
  'https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_' +
  [771, 770, 769][i] +
  '.jpg'
export const woodCrops = [
  [[51, 40, 34, 26, 0.75]],
  [
    [23, 10, 77, 20, 0.75],
    [16, 29, 39, 12, 0.75],
  ],
  [
    [4, 8, 94, 21, 0.75],
    [3, 37, 67, 21, 0.75],
  ],
]
const sx = panel.width / 750,
  sy = panel.height / 1000
export const woodWorks = art.map((w) => {
  const [u, v, l, t, r, b] = w.mark
  const bay = woodPhotos.indexOf(w.plate)
  const x = ox + cx + panel.offset(bay) + (u - 375) * sx,
    y = panel.y + (500 - v) * sy,
    z = oz + cz + panel.z
  const [ex, ez] = w.eye
  return {
    ...w,
    wood: true,
    craft: true,
    zone: findRoom(334, 0),
    number: 9,
    bay,
    x,
    y,
    z,
    s: x - ox,
    t: z - oz,
    fw: (r - l) * sx,
    fh: (b - t) * sy,
    nx: 0,
    nz: 1,
    angle: 0,
    wall: 'wood-' + w.id,
    view: [ex, ez, Math.atan2(ex - x, ez - z), Math.atan2(y - 1.65, Math.hypot(ex - x, ez - z))],
    pin: [w.id, u / 7.5, v / 10],
  }
})
// The figure of Bes stands in front of the offering scene. Trace the shared edge
// and the recumbent lid in the right-hand view to avoid ambiguous picks.
const outline = {
  1831: [
    [22, 647],
    [134, 656],
    [122, 688],
    [130, 776],
    [140, 849],
    [137, 896],
    [0, 882],
    [0, 740],
    [16, 727],
  ],
  1832: [
    [135, 649],
    [178, 647],
    [198, 684],
    [196, 713],
    [218, 724],
    [216, 789],
    [206, 795],
    [209, 931],
    [185, 948],
    [136, 938],
    [141, 853],
    [130, 776],
    [122, 688],
  ],
  1833: [
    [227, 945],
    [262, 867],
    [368, 864],
    [406, 844],
    [455, 847],
    [459, 869],
    [476, 853],
    [582, 871],
    [639, 853],
    [714, 865],
    [749, 896],
    [749, 971],
    [698, 982],
    [554, 978],
    [488, 992],
    [320, 985],
    [300, 963],
  ],
}
export function woodOutline(w) {
  const [u, v, l, t, r, b] = w.mark
  const x = Math.max(0, (32 - (r - l)) / 2),
    y = Math.max(0, (30 - (b - t)) / 2)
  const vertices = outline[w.id] ?? [
    [l - x, t - y],
    [r + x, t - y],
    [r + x, b + y],
    [l - x, b + y],
  ]
  return vertices.map(([a, b]) => [(a - u) * sx, (v - b) * sy])
}
