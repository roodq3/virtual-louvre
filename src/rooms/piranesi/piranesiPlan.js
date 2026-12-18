// Registration of salle 291804. See research/616-east.csv and 616-west.csv.
// Keep the two outer thresholds and the entire 617 opening. The short
// return behind the western doorway connects its photographed axis to
// the offset side passage on the guide map. Coordinates in SVG units.
export function fitPiranesi(level) {
  const walls = level.walls.map((p) => {
    const j = p.findIndex((v, i) => !(i % 2) && v === 819.1 && p[i + 1] === 138.7)
    if (j < 0) return p
    if (p[j - 4] !== 841.9 || p[j + 10] !== 817.5) throw Error('Check 616 partition')
    return [
      ...p.slice(0, j - 4),
      843.1,
      149.7,
      841.7,
      148.38,
      841.7,
      138.7,
      819.1,
      138.7,
      819.1,
      144.5,
      817.5,
      144.5,
      ...p.slice(j + 12),
    ]
  })
  const zones = level.zones.map((z) =>
    z.id !== '291804'
      ? z
      : {
          ...z,
          poly: [
            [
              819.1, 138.7, 819.1, 144.5, 817.5, 144.5, 817.5, 149.9, 818.3, 149.9, 818.3, 152.3, 828.5,
              152.3, 828.7, 153.1, 832.5, 153.1, 832.7, 152.3, 842.3, 152.3, 842.3, 149.1, 841.7, 148.38,
              841.7, 138.7,
            ],
          ],
          bounds: [817.4, 138.6, 25, 14.6],
        },
  )
  return { ...level, walls, zones }
}
export function piranesiMask(mask, index) {
  for (let j = 722; j < 750; j++)
    for (let i = 4087; i < 4216; i++) {
      const x = (i + 0.5) / 5,
        z = (j + 0.5) / 5
      if (
        (x > 817.5 && x < 819.2 && z >= 144.5) ||
        (x >= 841.6 && z >= 148.38 + Math.max(0, x - 841.7) * 0.95)
      )
        mask[j * 4750 + i] = index
    }
}
