// Louvre 343012, rotated to follow the two long sides of the plan.
// A single reference frame for the shell, viewpoints, floor and collision tests.
export const axis = { x: 485.3 * 0.65, z: 429.9 * 0.65, angle: Math.atan(2.2 / 97), half: 4.75 }
const c = Math.cos(axis.angle),
  s = Math.sin(axis.angle)
export const globalPoint = (a, b) => [axis.x + a * c + b * s, axis.z - a * s + b * c]
export const localPoint = ({ x, z }) => [
  (x - axis.x) * c - (z - axis.z) * s,
  (x - axis.x) * s + (z - axis.z) * c,
]
// Easting from the centre (metres), height to centre, viewing distance.
// 2007 Blot, INV 566: looking west (A), then east (B).
// Vardeman 2011: looking west from the Tribune. Individual heights estimated.
const stations = {
  950: ['S', -2.31, 2.72, 4.32],
  954: ['S', -4.855, 1.99, 2.68],
  970: ['S', -7.06, 2.73, 4.14],
  977: ['N', -2.22, 2.28, 3.64],
  965: ['N', -4.385, 1.61, 2.04],
  980: ['N', 2.48, 2.83, 2.74],
  963: ['N', 3.992, 1.83, 2.36],
  1004: ['N', 5.71, 2.26, 3.12],
  968: ['N', 7.57, 2.79, 3.21],
  983: ['S', 7.31, 2.42, 3.67],
  959: ['S', 5.39, 1.8, 2.37],
  955: ['S', 3.617, 1.84, 2.65],
  964: ['S', 1.74, 2.74, 2.87],
  986: ['C', 0, 2.01, 3.47],
  1001: ['S', 29.44, 1.91, 2.2],
  1000: ['S', 25.65, 2.32, 3.45],
  1002: ['N', 25.585, 2.17, 3.16],
  1003: ['N', 29.055, 2.45, 3.02],
}
export function grandeWork(w) {
  const m = stations[w.id]
  if (!m) return w
  const [side, a, y, d] = m,
    slate = side === 'C'
  const [x, z] = globalPoint(a, slate ? 0 : (side === 'S' ? 1 : -1) * (axis.half - 0.075))
  const angle = axis.angle + (slate ? Math.PI / 2 : side === 'S' ? Math.PI : 0),
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const [fw, fh] = w.frame
  return {
    ...w,
    wall: 'bay' + w.id,
    grande: side,
    slate,
    x,
    z,
    nx,
    nz,
    y,
    angle,
    fw,
    fh,
    view: [x + d * nx, z + d * nz, angle, Math.atan2(y - 1.65, d - (slate ? 0.09 : 0.151))],
  }
}
// A line to another painting may pass over the platform, but not through the slate.
export function behindSlate(p, w) {
  if (w.slate || !(p.zone?.n === '712' || w.grande)) return false
  const [a, b] = localPoint(p),
    [h, k] = localPoint(w)
  if (a * h >= 0) return false
  const t = a / (a - h),
    y = 1.65 + (w.y - 1.65) * t
  return Math.abs(b + t * (k - b)) < 1.03 && y > 1.18 && y < 2.84
}
