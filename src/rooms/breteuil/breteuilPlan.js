// Floor datum in plan coordinates. See research/618-pitch.csv, row 32.
export const middle618 = [830.3, 164.9],
  radius618 = 2.7,
  half618 = 1.619,
  sideDoor618 = 1.469,
  northDoor618 = 1.61
export const lamp618 = 2.394,
  offset618 = 2.367 / 2,
  base618 = 1.294
const R = radius618,
  B = half618,
  H = sideDoor618 / 2,
  N = northDoor618 / 2
const ends = [-3.38, 3.38],
  endNorth = -4.168
export function fitBreteuil(level) {
  const outline = [
    [-N, endNorth],
    [-N, -R],
    [-B, -R],
    [-R, -B],
    [-R, -H],
    [ends[0], -H],
    [ends[0], H],
    [-R, H],
    [-R, B],
    [-B, R],
    [B, R],
    [R, B],
    [R, H],
    [ends[1], H],
    [ends[1], -H],
    [R, -H],
    [R, -B],
    [B, -R],
    [N, -R],
    [N, endNorth],
  ]
  const poly = outline.flatMap((p) => p.map((m, i) => middle618[i] + m / 0.65))
  return {
    ...level,
    zones: level.zones.map((z) =>
      z.id !== '291805' ? z : { ...z, poly: [poly], bounds: [825, 158.42, 10.6, 10.7] },
    ),
  }
}
export function breteuilMask(mask, index) {
  for (let j = 792; j < 849; j++)
    for (let i = 4126; i < 4178; i++) {
      const x = Math.abs(((i + 0.5) / 5 - middle618[0]) * 0.65),
        z = ((j + 0.5) / 5 - middle618[1]) * 0.65
      const at = 4750 * j + i
      if ((Math.max(x, Math.abs(z)) < R && x + Math.abs(z) < R + B) || (z < 0 && x < N) || Math.abs(z) < H)
        mask[at] = index
      else if (mask[at] === index) mask[at] = 0
    }
}
