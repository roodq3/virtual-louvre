// Room 291846. Points in metres relative to the middle of the public plan.
// The window walls are offset from the plan by 12 cm. Allow for the returns
// of the two short walls where the openings of rooms 704 and 660 differ.
export const glassOrigin = [705.2 * 0.65, 345.2 * 0.65]
export const gw = 5.84,
  gd = 4.62,
  pier = 1.86,
  over = 2.68,
  lip = 5.61,
  rise = 1.76,
  top = lip + rise
const pi = Math.PI
export const planes = {
  N: [0, -gd, 0],
  S: [0, gd, pi],
  W: [-gw, 0, pi / 2],
  E: [gw, 0, -pi / 2],
}
// In an upward view the top of Time is towards Autumn and its right is Summer.
export const bays = { 1323: 'W', 1324: 'N', 1325: 'E', 1330: 'S' }
const panels = {
  1320: ['N', pier, 4.318],
  1321: ['N', -pier, 4.318],
  1322: ['S', pier, 4.318],
  1328: ['S', -pier, 4.318],
  1326: ['W', over, 4.578],
  1331: ['W', -over, 4.578],
  1327: ['E', -over, 4.578],
  1329: ['E', over, 4.578],
}
// Cabinet, horizontal distance from the cabinet centre facing the windows,
// centre height and stand-off from the window wall.
export const shelf = 0.478
const cabinet = {
  1365: [3, -0.152, 2.428, 0.152],
  1354: [3, -0.323, shelf + 0.2, 0.337],
  1346: [3, -0.004, shelf + 0.1615, 0.337],
  1356: [3, 0.276, shelf + 0.1665, 0.337],
  1364: [2, -0.262, 1.677, 0.131],
  1363: [2, -0.4, shelf + 0.1825, 0.337],
  1355: [2, -0.134, shelf + 0.167, 0.337],
  1357: [2, 0.318, shelf + 0.1795, 0.337],
}
// The public map includes the returns. A ray from a passage must actually
// cross the opening below its lintel before a work in this room can be hit.
export function hiddenByGlassPortal(p, w) {
  if (!w.glass) return false
  const x = p.x - glassOrigin[0]
  if (Math.abs(x) < gw) return false
  const t = (x - Math.sign(x) * gw) / (p.x - w.x)
  const z = p.z - glassOrigin[1] + (w.z - p.z) * t
  return Math.abs(z + over) > 1.24 || 1.65 + t * (w.y - 1.65) > 3.916
}
export const glassPanel = panels
export const showcases = cabinet
export function glassWork(w) {
  const bay = bays[w.id],
    fitting = cabinet[w.id],
    hanging = panels[w.id],
    time = w.id === 1332
  if (!fitting && !hanging && !bay && !time) return w
  const [glass, offset, y] = time
    ? ['C', 0, top - 0.011]
    : bay
      ? [bay, 0, lip + rise * Math.SQRT1_2]
      : hanging || ['S', (fitting[0] === 3 ? -pier : pier) + fitting[1], fitting[2]]
  const [a, b, angle] = time ? [0, 0, -pi / 2] : planes[glass]
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const recede = time
    ? 0
    : bay
      ? ((glass === 'S' || glass === 'N' ? gd : gw) - 2.77) * (1 - Math.SQRT1_2)
      : fitting
        ? fitting[3]
        : 0.102
  const x = glassOrigin[0] + a + nx * recede + nz * offset
  const z = glassOrigin[1] + b + nz * recede - nx * offset
  const fw = time
    ? w.height
    : bay
      ? 5.44
      : fitting
        ? w.id === 1364
          ? 0.158
          : w.id === 1365
            ? 0.407
            : w.width
        : w.width + 0.106
  const fh = time ? w.width : bay ? 1.82 : fitting ? (w.id === 1365 ? 0.72 : w.height) : w.height + 0.106
  const viewDistance = time
    ? 1.55
    : bay
      ? 3.33
      : fitting
        ? w.id === 1365
          ? 1.57
          : 1.08
        : hanging[1] === pier || hanging[1] === -pier
          ? 3.32
          : 3.84
  return {
    ...w,
    glass,
    x,
    z,
    nx,
    nz,
    angle,
    y,
    fw,
    fh,
    wall: 'glass' + w.id,
    ceiling: !!bay || time,
    glassCase: fitting?.[0],
    cove: !!bay,
    view: [x + nx * viewDistance, z + nz * viewDistance, angle, Math.atan2(y - 1.65, viewDistance)],
  }
}
export function backedByGlassWall(w, x, z) {
  x -= glassOrigin[0]
  z -= glassOrigin[1]
  if (w.glassCase)
    return Math.abs(x - (w.glassCase === 3 ? pier : -pier)) < 0.601 && gd - z > 0.08 && gd - z < 0.58
  if (w.glass === 'N' || w.glass === 'S')
    return Math.abs(Math.abs(z) - gd + 0.102) < 0.002 && Math.abs(Math.abs(x) - pier) < 0.664
  return (
    Math.abs(Math.abs(x) - gw + 0.102) < 0.002 && Math.abs(Math.abs(z) - over) < 1.31 && w.y - w.fh / 2 > 4.01
  )
}
