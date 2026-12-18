// Louvre 343011. Positive x points towards the Salon Carré. Local distances
// are in metres. The photo dates and coordinates are in reports/Louvre-710-review.csv.
export const eastAxis = { x: 584.9 * 0.65, z: 427.65 * 0.65, angle: Math.atan(2.2 / 99.4), half: 4.75 }
const { x, z, angle } = eastAxis,
  c = Math.cos(angle),
  s = Math.sin(angle)
export const eastPoint = (a, b) => [x + a * c + b * s, z - a * s + b * c]
export const eastLocal = (w) => [(w.x - x) * c - (w.z - z) * s, (w.x - x) * s + (w.z - z) * c]
// Facing each wall, in picture order. Light fittings and frames are shared
// between both bays. Keep only one station for the relocated Salome.
const stations = {
  // Jean-Louis Zimmermann, 2009 and Anca Pandrea, 2011.
  1184: ['S', 17.07, 1.985, 2.69],
  1177: ['S', 15.018, 3.525, 3.04],
  1150: ['S', 14.262, 3.525, 3.04],
  1174: ['S', 14.64, 1.936, 2.35],
  1175: ['S', 13.244, 1.795, 1.96],
  1171: ['S', 12.167, 1.737, 1.75],
  1168: ['S', 11.271, 1.897, 2.12],
  1169: ['S', 10.33, 1.756, 1.79],
  1142: ['S', 11.271, 3.134, 2.93],
  1170: ['S', 9.301, 1.914, 2.26],
  1172: ['S', 7.806, 2.296, 3.19],
  // Mbzt, 2026. Roundel directly above the procession.
  1157: ['N', 19.72, 2.352, 3.21],
  1146: ['N', 22.038, 3.016, 2.97],
  1148: ['N', 22.038, 1.686, 2.22],
  1155: ['N', 24.59, 2.399, 3.38],
  // Coyau, 2014, up to the niche.
  105: ['S', -2.205, 2.132, 3.23, 1.54, 2.075],
  127: ['S', -4.224, 1.745, 2.21, 0.8, 0.945],
  104: ['S', -6.421, 2.224, 3.325, 1.975, 2.365],
  1103: ['S', -8.407, 1.739, 1.98],
  1110: ['S', -10.172, 2.085, 3.05],
  // Across the gallery, S. Soster, 2019.
  108: ['N', -9.19, 2.537, 3.975, 1.866, 2.946],
  1122: ['N', -7.41, 1.706, 1.729],
  1106: ['N', -6.702, 1.729, 1.9],
  1100: ['N', -5.968, 1.726, 1.751],
  1136: ['N', -6.702, 3.244, 3.411],
  1093: ['N', -4.324, 2.251, 3.273],
  // Looking in opposite directions, Zimmermann 2009 and Smerikal 2011.
  1131: ['S', -14.81, 2.056, 3.11],
  1118: ['S', -18.203, 2.083, 3.147],
  1105: ['N', -19.902, 3.297, 2.959],
  1104: ['N', -19.902, 1.795, 2.29],
  1109: ['N', -16.56, 1.773, 1.934],
}
export function eastWork(w) {
  const loc = stations[w.id]
  if (!loc) return w
  const [side, a, y, d, fw = w.frame?.[0], fh = w.frame?.[1]] = loc
  const sign = side === 'S' ? 1 : -1,
    theta = angle + (sign > 0 ? Math.PI : 0)
  const nx = Math.sin(theta),
    nz = Math.cos(theta)
  const niche = w.id === 1184
  const [x, z] = eastPoint(a, sign * (eastAxis.half - (niche ? 0.448 : 0.075)))
  return {
    ...w,
    x,
    z,
    y,
    nx,
    nz,
    fw: niche ? w.width : fw,
    fh: niche ? w.height : fh,
    wall: 'bay' + w.id,
    east: side,
    angle: theta,
    ...(niche ? { radius: 0.422, niche: true, depth: 0.39 } : {}),
    view: [x + d * nx, z + d * nz, theta, Math.atan2(y - 1.65, d - 0.151)],
  }
}
