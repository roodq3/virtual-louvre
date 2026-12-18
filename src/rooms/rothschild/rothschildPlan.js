// See 617-span.csv. Replace only the inner lines of the two islands.
// The map describes accessible floor, so the cabinets and enclosed salons
// have a separate outer wall and a mask that ends at the glazing.
export const middle617 = [830.3, 155.4]
export const portals617 = [
  {
    sign: 1,
    edge: 3.54,
    lip: 1.44,
    height: 3.305,
    depth: 0.802,
    back: 7.76,
    bay: 2.188,
    glass: 1.83,
    base: 0.132,
    head: 3.164,
  },
  {
    sign: -1,
    edge: 3.616,
    lip: 1.464,
    height: 3.347,
    depth: 0.657,
    back: 7.524,
    bay: 2.22,
    glass: 1.852,
    base: 0.137,
    head: 3.221,
  },
]
export const south617 = 1.145,
  north617 = -1.48
export function fitRothschild(level) {
  const walls = level.walls.map((r) => {
    const j = r.findIndex((x, i) => i % 2 === 0 && x === 823.9 && r[i + 1] === 155.1)
    const k = r.findIndex((x, i) => i % 2 === 0 && x === 836.7 && r[i + 1] === 156.1)
    if (j >= 0) {
      if (r[j - 8] !== 828.5 || r[j + 10] !== 828.7) throw Error('Check 617 western partition')
      return [...r.slice(0, j - 6), 818.59, 152.34, 818.59, 158.465, 828.7, 158.465, ...r.slice(j + 10)]
    }
    if (k >= 0) {
      if (r[k - 8] !== 831.9 || r[k + 10] !== 832.7) throw Error('Check 617 eastern partition')
      return [...r.slice(0, k - 6), 831.9, 158.465, 842.36, 158.465, 842.36, 152.34, ...r.slice(k + 10)]
    }
    return r
  })
  const poly = [
    828.5, 153.1, 824.74, 153.1, 824.74, 154.274, 823.725, 154.274, 823.725, 156.526, 824.74, 156.526, 824.74,
    157.16, 829.065, 157.16, 829.065, 157.82, 831.535, 157.82, 831.535, 157.16, 835.75, 157.16, 835.75,
    156.508, 836.98, 156.508, 836.98, 154.292, 835.75, 154.292, 835.75, 153.1, 832.7, 153.1,
  ]
  const zones = level.zones.map((z) =>
    z.id !== '343009' ? z : { ...z, poly: [poly], bounds: [823.72, 153.1, 13.27, 4.72] },
  )
  return { ...level, walls, zones }
}
export function rothschildMask(mask, index) {
  for (let j = 765; j < 789; j++)
    for (let i = 4118; i < 4186; i++) {
      const x = ((i + 0.5) / 5 - middle617[0]) * 0.65,
        z = ((j + 0.5) / 5 - middle617[1]) * 0.65
      const { edge, depth, lip } = portals617[x > 0 ? 0 : 1]
      const at = j * 4750 + i
      if (
        (Math.abs(x) < edge && z < south617) ||
        (Math.abs(x) < edge + depth && Math.abs(z) < lip / 2) ||
        (Math.abs(x) < 0.806 && z >= south617)
      )
        mask[at] = index
      else if (mask[at] === index) mask[at] = 0
    }
}
