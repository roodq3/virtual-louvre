// Grande Galerie, Louvre 343014. Distances in metres from the axis of the
// eastern semicircular bays, positive eastward. See reports/Louvre-716-review.csv.
export const westAxis = { x: 377.22 * 0.65, z: 432.24 * 0.65, angle: Math.atan(3.55 / 160), half: 4.75 }
const { x, z, angle } = westAxis
const c = Math.cos(angle),
  s = Math.sin(angle)
export const westPoint = (a, b) => [x + a * c + b * s, z - a * s + b * c]
export const westLocal = (w) => [(w.x - x) * c - (w.z - z) * s, (w.x - x) * s + (w.z - z) * c]
// Side, axial position, height of centre, distance from the work.
// Mbzt P1080646, with the 2014 photo to resolve overlaps by the piers.
const stations = {
  1037: ['S', -5.53, 2.566, 3.85],
  1030: ['S', -8.835, 2.606, 3.9],
  1031: ['S', -12.1, 2.556, 3.97],
  1034: ['S', -15.325, 2.546, 3.9],
  1035: ['N', -14.04, 3.91, 3.775],
  1032: ['N', -14.04, 1.81, 2.48],
  1043: ['N', -11.05, 2.643, 3.99],
  1041: ['N', -8.245, 3.91, 3.76],
  1045: ['N', -5.265, 3.86, 3.59],
  1038: ['N', -8.81, 1.8, 2.21],
  1040: ['N', -6.805, 1.77, 2.22],
  1039: ['N', -4.81, 1.77, 2.23],
  // Thweatt, June 2012. Both groups lie east of the facing window reveals.
  1051: ['S', 32.11, 4.03, 3.25],
  1058: ['S', 32.11, 1.989, 2.51],
  1065: ['S', 29.76, 2.59, 4.38],
  1055: ['S', 27.84, 3.284, 2.53],
  1057: ['S', 27.84, 1.68, 2.15],
  1073: ['S', 25.79, 3.785, 3.54],
  1059: ['S', 25.79, 1.746, 2.54],
  1053: ['S', 23.43, 2.335, 3.26],
  1064: ['N', 25.75, 3.67, 3.8],
  1063: ['N', 28.025, 2.59, 4.19],
}
export function westWork(w) {
  const location = stations[w.id]
  if (!location) return w
  const [side, a, y, d] = location
  const theta = angle + (side === 'S' ? Math.PI : 0),
    nx = Math.sin(theta),
    nz = Math.cos(theta)
  const [x, z] = westPoint(a, (side === 'S' ? 1 : -1) * (westAxis.half - 0.075))
  const [fw, fh] = w.frame
  return {
    ...w,
    wall: 'bay' + w.id,
    west: side,
    x,
    z,
    y,
    nx,
    nz,
    fw,
    fh,
    angle: theta,
    view: [x + d * nx, z + d * nz, theta, Math.atan2(y - 1.65, d - 0.151)],
  }
}
