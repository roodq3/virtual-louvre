import record from './marsArt.json' with { type: 'json' }
import { findRoom, unit } from '../../core/palace.js'

export const center = [680.5 * unit, 340.95 * unit]
export const radius = 5.39
export const halfBay = radius * Math.tan(Math.PI / 8)
export const spring = 4.23
export const vaultHeight = 8.84
// Offsets along each wall, viewed from inside. The west passage is narrower.
export const ports = [[0.195, 1.67], null, [0.55, 1.24], null, null, null, [0, 1.83], null]
const [x, z] = center
export const mars = {
  ...record,
  zone: findRoom(408, 0),
  mars: true,
  ceiling: true,
  wall: '408-vault',
  x,
  z,
  y: vaultHeight,
  angle: Math.PI,
  nx: 0,
  nz: -1,
  fw: record.width,
  fh: record.height,
  view: [x, z - 1.75, Math.PI, Math.atan2(vaultHeight - 1.65, 1.75)],
}

const sector = ports.map((door, i) => [Math.sin((-Math.PI * i) / 4), Math.cos((-Math.PI * i) / 4), door, i])
export function hitsMars(x, z) {
  const u = x - center[0],
    v = z - center[1]
  if (Math.abs(u) > 6.48 || Math.abs(v) > 6.48 || Math.hypot(u, v) < 4.34) return false
  for (const [s, c, door, i] of sector) {
    const depth = u * s + v * c,
      offset = u * c - v * s
    if (Math.abs(offset) > halfBay + 0.22) continue
    if (door && Math.abs(offset - door[0]) < door[1] - 0.225) continue
    const bench = (i === 1 || i === 7) && Math.abs(offset) < 1.53
    if (depth > radius - (bench ? 0.68 : 0.255) && depth < 6.44) return true
  }
  return false
}
