// 291859, unit=0.65 m. Local x east, z south. See SOURCES.md and
// reports/Louvre-709-review.csv for photographic axes, dates and uncertainties.
export const centre = [626.9 * 0.65, 392.9 * 0.65],
  edge = 3.015
// Screen ID -> [side of gallery, station in m, side of recessed showcase].
export const screens = {
  portrait: [-1, -6.16],
  cabinet: [-1, -2.03, -1],
  temple: [1, 4.18, 1],
  cross: [1, 8.1],
}
export const inner = 0.26,
  half = 0.162,
  far = -14.57
// Surfaces measured along the backing, ordered as seen from the aisle.
// Entries give anchor, x (or z for long wall), centre height and stand-off.
const placements = {
  1201: ['end', -0.37, 2.41, 2.02],
  1257: ['end', -0.37, 1.35, 1.66],
  1261: ['portrait', -1.54, 1.43, 1.43],
  1275: ['cabinet', -0.785, 1.46, 1.32],
  1202: ['cabinet', -1.218, 1.622, 1.13],
  1296: ['cabinet', -1.218, 1.295, 1.13],
  1251: ['cabinet', -1.775, 1.46, 1.36],
  1277: ['cabinet', -2.473, 1.46, 1.35],
  1294: ['east', -4.17, 1.927, 2.54],
  1276: ['east', -3.219, 1.955, 2.68],
  1284: ['temple', 1.516, 1.82, 2.69],
  1226: ['reverse', 0.936, 1.435, 1.19],
  1221: ['cross', 1.55, 1.937, 2.03],
  1288: ['east', 9.84, 1.493, 1.64],
  1239: ['east', 11.52, 1.624, 1.79],
}
export function septWork(w) {
  const row = placements[w.id]
  if (!row) return w
  const [sept, a, y, d] = row,
    side = sept === 'reverse' ? 1 : -1
  const screen = screens[sept === 'reverse' ? 'temple' : sept]
  const glazed = screen?.[2] === side
  const angle = sept === 'east' ? -Math.PI / 2 : sept === 'end' || side > 0 ? 0 : Math.PI
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const x = centre[0] + (sept === 'east' ? edge - 0.017 : a)
  const z = centre[1] + (sept === 'end' ? far + 0.017 : screen ? screen[1] + side * (half + 0.017) : a)
  const [fw, fh] = [1221, 1239, 1276, 1294, 1284].includes(w.id)
    ? [w.width, w.height]
    : w.id === 1275
      ? [0.36, 0.753]
      : w.id === 1251
        ? [0.61, 0.425]
        : w.frame
  return {
    ...w,
    wall: 'sept' + w.id,
    sept,
    glazed,
    x,
    z,
    nx,
    nz,
    angle,
    y,
    fw,
    fh,
    view: [x + d * nx, z + d * nz, angle, Math.atan2(y - 1.65, d - 0.078)],
  }
}
// Test a point in world coordinates against the actual backing, including
// the solid section of the north wall to the west of the narrow doorway.
export function septSupport(w, x, z) {
  x -= centre[0]
  z -= centre[1]
  if (w.sept === 'east') return Math.abs(x - edge) < 0.022 && Math.abs(z) < 14.5
  if (w.sept === 'end') return Math.abs(z - far) < 0.022 && x < 0.32 && x > -edge
  const [s, b] = screens[w.sept === 'reverse' ? 'temple' : w.sept]
  return s * x >= inner + 0.15 && s * x <= edge && Math.abs(z - b - w.nz * half) < 0.022
}
export function hiddenBySept(p, w) {
  if (!w.sept && p.zone?.n !== '709') return false
  // Liang-Barsky slab test, including grazing lines along a screen edge.
  for (const [s, b] of Object.values(screens)) {
    let lo = 0,
      hi = 1
    for (const [a, d, min, max] of [
      [s * (p.x - centre[0]), s * (w.x - p.x), inner - 0.118, edge],
      [p.z - centre[1], w.z - p.z, b - half, b + half],
    ]) {
      if (Math.abs(d) < 1e-9) {
        if (a < min || a > max) hi = -1
        continue
      }
      const u = (min - a) / d,
        v = (max - a) / d
      lo = Math.max(lo, Math.min(u, v))
      hi = Math.min(hi, Math.max(u, v))
    }
    if (hi >= lo) return true
  }
  return false
}
