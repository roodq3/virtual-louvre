import { unit } from '../../core/palace.js'

// Local X runs east and Z runs south. The north edge turns by 0.6 plan
// units over 30.8. The slight difference at the south edge is in the lining.
const yaw = Math.atan2(0.7, 30.8)
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const salon = [655.8 * unit, 422.65 * unit, yaw]
export function carrePoint(a, b) {
  return [salon[0] + c * a + s * b, salon[1] - s * a + c * b]
}
export function toSalon(x, z) {
  const a = x - salon[0],
    b = z - salon[1]
  return [a * c - b * s, a * s + b * c]
}
const east = Math.PI / 2,
  west = -east
// Louvre MO151003 (2015). The three rows hung above smaller panels are
// intentional. Longitudinal positions refer to the lining, not the frame face.
export const hangings = {
  479: [-9.57, 4.57, 2.28, east, 3.51],
  489: [-9.57, 0.12, 1.66, east, 2.27],
  471: [-9.57, -1.65, 2.31, east, 2.27],
  474: [-9.57, -1.65, 1.367, east, 2.18],
  486: [-9.57, -3.08, 1.404, east, 1.73],
  470: [-9.57, -3.84, 1.487, east, 1.79],
  483: [-9.57, -3.86, 3.057, east, 3.59],
  482: [-9.57, -5.94, 1.344, east, 2.16],
  478: [-7.01, -7.096, 2.587, 0, 3.06],
  490: [-7.01, -7.096, 1.275, 0, 2.19],
  473: [-5.33, -7.096, 1.805, 0, 2.13],
  491: [-2.746, -7.096, 2.196, 0, 4.36],
  475: [-0.34, -1.812, 2.15, west, 3.282],
  494: [0.34, -1.812, 2.535, east, 4.17],
  477: [2.03, -7.096, 2.583, 0, 2.64],
  488: [2.03, -7.096, 1.412, 0, 1.81],
  484: [3.953, -7.096, 1.66, 0, 2.084],
  485: [9.57, -3.519, 2.54, west, 3.821],
  495: [9.57, 0.11, 3.06, west, 5.016],
}
export const couches = [
  [-2.93, 4.56],
  [-5.53, -1.712],
]
export function carreWork(w) {
  const h = hangings[w.id]
  if (!h) return w
  const [a, b, y, normal, distance] = h
  const [x, z] = carrePoint(a, b)
  const angle = normal + yaw,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const trim = w.width > 1 ? 0.223 : 0.164
  const [fw, fh] =
    w.frame ||
    (w.id === 473
      ? [0.89, 1.389]
      : [477, 484, 485, 494, 495].includes(w.id)
        ? [w.width, w.height]
        : [w.width + trim, w.height + trim])
  return {
    ...w,
    carre: true,
    wall: 'bay' + w.id,
    x,
    y,
    z,
    nx,
    nz,
    angle,
    fw,
    fh,
    view: [x + nx * distance, z + nz * distance, angle, Math.atan2(y - 1.65, distance - 0.16)],
  }
}
export function carreCuts(cuts) {
  function bar(x, z, w, h) {
    cuts.push([...carrePoint(x, z), w * c + h * s, h * c + w * s])
  }
  bar(0, -3.24, 0.37, 3.94)
  for (const [x, z] of couches) bar(x, z, 1.366, 0.707)
  for (const [x, z, w, h] of [
    [-9.314, -3.164, 0.303, 3.851],
    [-9.314, 5.13, 0.303, 1.81],
    [9.314, 0, 0.303, 6.91],
    [-4.99, -6.84, 4.53, 0.305],
    [2.71, -6.84, 2.24, 0.305],
  ])
    bar(x, z, w, h)
}
// Test the full depth of the two-sided partition. A ray can pass the end of
// the screen diagonally, but it must never select the opposite painted face.
export function hiddenByScreen(p, w) {
  const [a, b] = toSalon(p.x, p.z),
    [x, z] = toSalon(w.x, w.z)
  if (Math.min(a, x) > 0.329 || Math.max(a, x) < -0.329 || Math.min(b, z) > 0.676 || Math.max(b, z) < -7.095)
    return false
  let from = 0,
    to = 1
  for (const [start, delta, min, max] of [
    [a, x - a, -0.329, 0.329],
    [b, z - b, -7.095, 0.676],
  ]) {
    if (Math.abs(delta) < 1e-8) {
      if (start < min || start > max) return false
      continue
    }
    const f = (min - start) / delta,
      l = (max - start) / delta
    from = Math.max(from, Math.min(f, l))
    to = Math.min(to, Math.max(f, l))
  }
  return from <= to
}
