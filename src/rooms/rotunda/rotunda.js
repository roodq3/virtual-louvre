import { unit } from '../../core/palace.js'

const pi = Math.PI
export const centres = {
  704: [680.03 * unit, 341.1 * unit, Math.atan2(1.67, 12.1)],
  706: [664.5 * unit, 379.55 * unit, 0.021],
}
function globalPoint(n, x, z) {
  const [cx, cz, a] = centres[n]
  return [cx + x * Math.cos(a) + z * Math.sin(a), cz + z * Math.cos(a) - x * Math.sin(a)]
}
// Local x, z, centre height, inward normal, viewing distance and pedestal radius.
// For overhead canvases the footprint follows the photographed opening in the
// vault. It is separate from the catalogue measurements of individual objects.
const positions = {
  330: [0, -3.96, 8.21, 0, 3.15, 0, 3.55, 2.34],
  331: [0, 0, 8.64, pi, 1.76, 0, 4.44, 4.44],
  332: [3.96, 0, 8.21, -pi / 2, 3.15, 0, 2.34, 3.55],
  333: [0, 3.96, 8.21, pi, 3.15, 0, 3.55, 2.34],
  334: [-3.96, 0, 8.21, pi / 2, 3.15, 0, 2.34, 3.55],
  335: [2.77, 2.77, 8.21, (-3 * pi) / 4, 3.12, 0, 1.38, 1.21],
  336: [-3.71, 3.71, 2.0365, (3 * pi) / 4, 3.31, 0.52],
  337: [3.71, 3.71, 2.05, (-3 * pi) / 4, 3.31, 0.5],
  338: [-1.89, 5.21, 2.54, pi, 3.97, 0.42],
  339: [1.89, 5.21, 2.54, pi, 3.97, 0.42],
  340: [-1.86, -5.2, 2.54, 0, 3.97, 0.42],
  341: [1.86, -5.2, 2.54, 0, 3.97, 0.42],
  342: [0, -2.48, 7.35, pi, 2.24, 0, 3.62, 3.05],
  345: [0, 0.17, 7.11, pi, 2.67, 0, 3.56, 0.73],
  307: [3.46, -2.47, 1.88, -pi / 2, 3.78],
  343: [3.46, 3.93, 1.93, -pi / 2, 3.28],
  346: [2.49, -5.56, 1.73, 0, 2.45, 0.27],
  350: [2.5, 5.52, 1.375, pi, 1.68, 0.27],
  351: [-2.5, 5.52, 1.405, pi, 1.68, 0.27],
}
export function station(w) {
  const loc = positions[w.id]
  if (!loc) return w
  const [a, b, y, normal, len, radius, fw = w.width, fh = w.height] = loc
  const [x, z] = globalPoint(w.n, a, b)
  const angle = centres[w.n][2] + normal,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  return {
    ...w,
    rotunda: true,
    wall: 'bay' + w.id,
    ceiling: y > 6,
    radius,
    fw,
    fh,
    x,
    y,
    z,
    nx,
    nz,
    angle,
    view: [x + nx * len, z + nz * len, angle, Math.atan2(y - 1.65, len)],
  }
}
export function rotundaFootprints(cuts) {
  for (const [id, [a, b, , , , r]] of Object.entries(positions))
    if (r) cuts.push([...globalPoint(+id < 342 ? 704 : 706, a, b), r, r])
  for (const side of [-1, 1]) {
    cuts.push([...globalPoint(706, 2.29 * side, 1.51), 1.04, 1.04])
    cuts.push([...globalPoint(706, 1.39 * side, -5.61), 0.39, 0.39])
    cuts.push([...globalPoint(706, 1.48 * side, 5.57), 0.33, 0.33])
  }
  for (const [z, d] of [
    [-2.47, 1.85],
    [3.93, 1.44],
  ])
    cuts.push([...globalPoint(706, 3.15, z), 0.36, d])
}
