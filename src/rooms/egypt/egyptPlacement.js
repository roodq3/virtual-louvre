// Coordinates relative to the centre of each plan. The per-work offsets
// locate the visitor at eye height, not the centre of the case.
export function casePositions(tag, zone, [X, Z], records, sites) {
  function position([number, u, d, base, angle, dx, dz, block], height = 0) {
    const x = X + u,
      z = Z + d,
      y = base + height / 2,
      nx = Math.sin(angle),
      nz = Math.cos(angle)
    return {
      [tag]: true,
      zone,
      number,
      u,
      d,
      x,
      z,
      y,
      nx,
      nz,
      angle,
      base,
      block,
      wall: 'case' + number,
      view: [x + dx, z + dz, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
    }
  }
  return records.map((w, i) => ({
    ...w,
    ...position(sites[i], w.height),
    fw: w.width,
    mountHeight: w.measuredCm[0].heightMounted ? w.measuredCm[0].heightMounted / 100 - w.height : 0,
    fh: w.height,
  }))
}
function crosses(u, d, w, [west, east, north, south]) {
  let low = 0,
    high = 1
  for (const [start, end, a, b] of [
    [u, w.u, west, east],
    [d, w.d, north, south],
  ]) {
    if (Math.abs(end - start) < 1e-7) {
      if (start < a || start > b) return false
      continue
    }
    const r = (a - start) / (end - start),
      s = (b - start) / (end - start)
    low = Math.max(low, Math.min(r, s))
    high = Math.min(high, Math.max(r, s))
  }
  return high > low
}
export function caseSight(p, w, [X, Z], bounds) {
  if (p.zone && p.zone !== w.zone) return false
  const u = p.x - X,
    d = p.z - Z
  if ((u - w.u) * w.nx + (d - w.d) * w.nz < 0.08) return false
  return !bounds.some((r, i) => i !== w.block && crosses(u, d, w, r))
}
