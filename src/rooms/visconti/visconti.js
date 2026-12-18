// The plan shows two storeys of the Cour Visconti in one projection.
// At the lower level the mosaics continue below the edge of the upper deck.
// Use the Qabr Hiram plate (Ma 2231, view 2) and the view from the balcony
// (Ma 2234, view 5) for the inner span. Keep the western return to 180.
// This is the lower raster. The upper gallery has a separate navigation surface.
export const mosaicsId = '292042'
export const isCourt = (z) => z?.id === mosaicsId || z?.id === '292043' || z?.id === '296499'
export const visitorLevel = (z) => (isCourt(z) ? -2 : z.level)
const onDeck = (p) => p.length === 8 && p[0] > 571 && p[0] < 608 && p[1] > 397 && p[1] < 411
function trim(p) {
  const i = p.findIndex((x, j) => x === 554.1 && p[j + 1] === 413.1 && p[j + 2] === 609.7)
  if (i >= 0) return [...p.slice(0, i + 2), 570.7, 412.62, 570.7, 395.6, 609.7, 395.6, ...p.slice(i + 4)]
  if (p.length === 54 && p[0] === 608.1 && p[1] === 412.9)
    return [608.1, 396.4, 571.6, 396.4, 571.6, 413.74, ...p.slice(2)]
  return p
}
export function fitCourt(f) {
  const walls = f.walls.filter((p) => !onDeck(p)).map(trim)
  const zones = f.zones.map((z) => {
    if (z.id === '291699') return { ...z, poly: z.poly.filter((p) => !onDeck(p)).map(trim) }
    if (z.id !== mosaicsId) return z
    return {
      ...z,
      bounds: [571.4, 396.4, 36.8, 25],
      poly: [[608.1, 396.4, 571.6, 396.4, ...z.poly[0].slice(2)]],
    }
  })
  return { ...f, walls, zones }
}
export function courtMask(raster, index) {
  for (let y = 1978; y < 2070; y++) {
    const row = y * 4750
    raster.fill(0, row + 2854, row + 3049)
    if (y >= 1982) raster.fill(index, row + 2858, row + 3041)
  }
}
// Local distances are metres from the north-west inside corner of the hall.
export const courtX = 571.6,
  courtZ = 396.4
export const sideScreens = [
  // centre, width
  [2.23, 4.16],
  [5.8, 1.89],
  [8.83, 2.83],
  [13.82, 4.24],
  [17.75, 2.68],
]
// Relative to the plate, the choir is closest to the visitor. The long
// northern strip runs along the left in the view from the balcony.
export const centre = 8.66,
  top = 0.192
export const along = (v) => 0.8 + ((v - 16) * 13.88) / 652
export const across = (u) => centre + ((278 - u) * 4.26) / 199
// Source rectangles in the 550 x 692 reference system. The motifs flanking
// the choir are separately recorded. Don't double the central picture.
export const pavement = {
  1543: [[179, 419, 378, 676]],
  1544: [[222, 240, 336, 359]],
  1545: [
    [178, 228, 378, 240],
    [178, 240, 222, 359],
    [336, 240, 378, 359],
    [178, 359, 378, 417],
  ],
  1546: [[430, 16, 533, 668]],
  1547: [[24, 95, 126, 668]],
  1548: [
    [388, 228, 422, 300],
    [388, 349, 422, 417],
    [388, 459, 422, 530],
    [388, 573, 422, 648],
  ],
  1549: [
    [136, 231, 168, 305],
    [135, 341, 168, 419],
    [136, 453, 168, 535],
    [137, 567, 169, 656],
  ],
}
export const floorPieces = [
  // id, focus in the reference plate, viewing point in metres
  [1543, 278, 548, 15.81, centre],
  [1544, 279, 299, 4.13, centre],
  [1545, 201, 350, 4.38, across(201)],
  [1546, 481.5, 342, along(342), 2.05],
  [1547, 75, 381.5, along(381.5), 15.18],
  [1548, 405, 383, along(383), 2.04],
  [1549, 151, 380, along(380), 15.24],
]
