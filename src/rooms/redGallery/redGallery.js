// Plan rooms 291849 and 291851, fixed to the jambs shared with the Salon Denon.
// X increases east. All coordinates in metres, with the museum's 1st floor origin.
export const redRooms = [
  { n: '700', lo: 443.7 * 0.65, hi: 517.7 * 0.65, paired: 1, seats: [-15.5, -7.75, 0, 7.75, 15.5] },
  { n: '702', lo: 548.5 * 0.65, hi: 618.5 * 0.65, paired: -1, seats: [-15, -7.5, 0, 7.5, 15] },
]
export const centre = 355 * 0.65
export const sideOffset = 6.01
// (wall, horizontal centre, height, viewing distance). W and E use Z relative
// to the midline. Long walls use absolute X, determined by perspective on the
// centre aisle views, then checked against the widths of the framed works.
export const redPositions = {
  // Mollien, facing north. The small canvases form two registers.
  823: ['N', 301.37, 4.77, 5.02],
  829: ['N', 301.37, 2.02, 3.54],
  824: ['N', 305.43, 4.53, 4.48],
  817: ['N', 305.43, 2.065, 3.86],
  126: ['N', 309.98, 3.06, 7.21],
  515: ['N', 315.05, 3.23, 7.4],
  800: ['N', 319.06, 2.88, 5.02],
  520: ['N', 324.98, 3.69, 8.91],
  810: ['N', 331.19, 2.86, 5.04],
  830: ['E', 0, 2.65, 4.85],
  // South, east to west, and the two flanks of the Mollien arch.
  521: ['S', 330.76, 3.63, 9.21],
  802: ['S', 324.41, 2.85, 5.04],
  101: ['S', 318.39, 3.56, 8.78],
  805: ['S', 313.01, 2.5, 4.67],
  804: ['S', 310.02, 4.68, 4.93],
  516: ['S', 310.02, 2.09, 4.01],
  100: ['S', 306.18, 2.48, 5.09],
  803: ['S', 301.98, 4.61, 4.99],
  814: ['S', 292.63, 4.96, 6.99],
  808: ['S', 294.01, 1.91, 3.76],
  821: ['S', 291.12, 2, 3.88],
  815: ['W', 4.114, 2.47, 4.09],
  809: ['W', -4.114, 2.55, 4.51],
  // Daru. The two small Sériziat portraits flank Madame Récamier.
  103: ['S', 392.25, 2.9, 5.03],
  513: ['S', 386.87, 2.77, 5.09],
  858: ['S', 383.03, 1.875, 2.89],
  514: ['S', 380.72, 2.035, 3.64],
  859: ['S', 378.41, 1.875, 2.87],
  851: ['S', 372.64, 2.22, 3.43],
  847: ['S', 369.26, 4.365, 5.04],
  832: ['S', 370.59, 1.82, 2.69],
  838: ['S', 369.15, 1.775, 2.49],
  835: ['S', 367.68, 1.83, 2.69],
  836: ['S', 365.84, 2.153, 3.63],
  865: ['S', 362.0, 5.02, 7.11],
  868: ['S', 358.03, 2.18, 3.46],
  850: ['W', 0, 4.325, 4.87],
  125: ['W', 0, 1.857, 3.38],
  870: ['N', 370.31, 2.46, 4.31],
  518: ['N', 375.25, 3.11, 7.12],
  102: ['N', 384.11, 4.127, 10.27],
  517: ['N', 393.16, 3.11, 7.29],
  837: ['E', 4.015, 4.73, 5.07],
}
const frames = {
  125: [2.067, 1.372],
  100: [3.65, 2.97],
  103: [4.7, 3.85],
  101: [7.5, 5.25],
  102: [10.13, 6.55],
  126: [5.3, 4.26],
  513: [4.56, 3.57],
  514: [2.706, 2.006],
  515: [3.92, 4.6],
  516: [2.755, 2.23],
  517: [5.8, 4.434],
  518: [5.65, 4.29],
  520: [7.57, 5.69],
  521: [8.18, 5.55],
}
export function redWork(w) {
  const pos = redPositions[w.id]
  if (!pos) return w
  const room = redRooms.find((r) => r.n === w.n)
  const [wall, along, y, d] = pos
  const angle = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }[wall]
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const x = wall === 'E' ? room.hi - 0.165 : wall === 'W' ? room.lo + 0.165 : along
  const z = centre + (wall === 'S' ? sideOffset : wall === 'N' ? -sideOffset : along)
  const [fw, fh] = frames[w.id] || w.frame
  return {
    ...w,
    redWall: wall,
    wall: 'bay' + w.id,
    x,
    y,
    z,
    nx,
    nz,
    angle,
    fw,
    fh,
    view: [x + d * nx, z + d * nz, angle, Math.atan2(y - 1.65, d - 0.16)],
  }
}
