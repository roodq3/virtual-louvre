// Room 291803. The broad hit rectangle in niveau1.svg includes the
// stair symbol immediately south of the gallery. Keep the museum's
// two external thresholds, and fit the partition to the photographed
// dimensions of the Abondant panelling. See research/615-scale.csv.
const xMap = new Map([
  [810.3, 814.9],
  [811.9, 815.5],
  [812.3, 815.7],
])
function dress(path) {
  return path.map((v, i) =>
    i % 2 === 0 && path[i + 1] >= 143.3 && path[i + 1] <= 149.9 ? (xMap.get(v) ?? v) : v,
  )
}
export function fitAbondant(level) {
  return {
    ...level,
    // The southwest corner in the schematic wall path protrudes 13 cm
    // into the salon, hiding the southern mirror. Align just the facing
    // with the other jamb. Keep both ends and the floor mask unchanged.
    walls: level.walls.map((p) =>
      dress(p).map((v, i) =>
        i % 2 === 0 && v === 802.7 && (p[i + 1] === 152.5 || p[i + 1] === 155.5) ? 802.5 : v,
      ),
    ),
    zones: level.zones.map((z) =>
      z.id !== '291803'
        ? z
        : {
            ...z,
            poly: z.poly.filter((p) => Math.min(...p.filter((_, i) => i % 2)) < 156).map(dress),
            bounds: [802, 143.2, 16.2, 12.4],
            at: [808.7, 151.1],
          },
    ),
  }
}
export function abondantMask(mask, index) {
  const set = (x, z, v) => {
    mask[z * 4750 + x] = v
  }
  for (let j = 716; j < 750; j++) {
    const z = (j + 0.5) / 5
    for (let i = 4051; i < 4079; i++) {
      const x = (i + 0.5) / 5
      if (x < 814.9) set(i, j, index)
      else if (x <= (z < 148.5 ? 815.5 : 815.7)) set(i, j, 0)
    }
  }
  for (let j = 785; j < 813; j++)
    for (let i = 4012; i < 4089; i++) {
      if (mask[j * 4750 + i] === index) set(i, j, 0)
    }
}
