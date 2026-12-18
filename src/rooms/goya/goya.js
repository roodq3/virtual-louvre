// The long wall follows the inclination of Denon on floor 1.
// The inner face is just clear of the plan raster at the NW corner.
export const goyaOrigin = [158.36 * 0.65, 420.02 * 0.65]
export const goyaAngle = Math.atan(0.6 / 30.2)
export const goyaPoint = (u, v) => [
  goyaOrigin[0] + u * Math.cos(goyaAngle) + v * Math.sin(goyaAngle),
  goyaOrigin[1] + v * Math.cos(goyaAngle) - u * Math.sin(goyaAngle),
]
export const goyaArrival = [...goyaPoint(11.745, 3.206), Math.PI / 2 + goyaAngle - 0.455, 0.018]
// Wall, station, height, viewing distance. Northings are local to this room.
// Framed photograph index and normalized limits, then the edge of the canvas
// on its unframed photograph. Full files remain intact in the viewer.
const stations = {
  1578: ['W', 2.499, 1.84, 2.97, 1, [0.003, 0.005, 0.995, 0.995], [0.033, 0.025, 0.963, 0.973]],
  1579: ['N', 3.575, 1.76, 2.05, 4, [0.024, 0.026, 0.974, 0.974], [0.032, 0.026, 0.965, 0.965]],
  1580: ['N', 8.006, 1.75, 1.77, 1, [0.006, 0.008, 0.992, 0.994], [0.027, 0.015, 0.977, 0.985]],
  1581: ['N', 9.557, 1.772, 1.92, 2, [0.006, 0.005, 0.993, 0.994], [0.017, 0.018, 0.98, 0.98]],
}
export function goyaWork(w) {
  const row = stations[w.id]
  if (!row) return w
  const [goya, station, y, d, frameImage, edge, crop] = row
  const west = goya === 'W',
    angle = goyaAngle + (west ? Math.PI / 2 : 0)
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const [x, z] = west ? goyaPoint(0.016, station) : goyaPoint(station, 0.016)
  const [fw, fh] = w.frame
  return {
    ...w,
    wall: 'goya' + goya,
    goya,
    station,
    x,
    z,
    y,
    fw,
    fh,
    angle,
    nx,
    nz,
    frameImage,
    edge,
    crop,
    view: [x + d * nx, z + d * nz, angle, Math.atan2(y - 1.65, d - 0.07)],
  }
}
export const goyaRails = [
  [0.65, 0.56, 0.65, 4.28],
  [0.65, 0.56, 5.5, 0.56],
  [6.88, 0.56, 10.5, 0.56],
]
export const goyaChair = [0.92, 0.966]
export const goyaReturn = [7.11, 4.195, 0.79, 1.635]
