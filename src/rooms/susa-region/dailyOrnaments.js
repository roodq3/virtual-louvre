import * as T from 'three'

// Keep the seven separate inlays of SB 4884 and all bead strings within
// the picking mesh of their parent catalogue entry.
export function ornaments(f, include) {
  if (f.uruk === 'crosses') {
    for (let i = 0; i < 7; i++) {
      const j = i - 3
      const u = [58, 100, 143, 39, 79, 121, 163][i],
        v = i < 3 ? 79 : 118
      const shape = new T.Shape(
        [
          [-5, 13],
          [5, 13],
          [5, 6],
          [12, 6],
          [12, -5],
          [5, -5],
          [5, -12],
          [-5, -12],
          [-5, -5],
          [-12, -5],
          [-12, 6],
          [-5, 6],
        ].map((q) => new T.Vector2(...q)),
      )
      const cross = new T.ExtrudeGeometry(shape, {
        depth: 2,
        bevelSegments: 2,
        bevelSize: 0.45,
        bevelThickness: 0.4,
      })
      include(cross, (x, y, z) => [u + x * 0.86, v - y * 0.86, z > 0 ? 1 : 0])
      cross.rotateX(-Math.PI / 2).translate(j * 33, 0, -j * j * 1.7)
    }
    return
  }
  const large = f.uruk === 'chain10'
  const tracks = large ? 10 : 6
  const path = (
    large
      ? [
          [-18, -11],
          [-16, -3],
          [-12, 3],
          [-6, 6],
          [0, 7],
          [6, 6],
          [12, 3],
          [16, -3],
          [18, -11],
        ]
      : [
          [-10, -12],
          [-10, -4],
          [-9, 4],
          [-6, 8],
          [0, 10],
          [6, 8],
          [9, 4],
          [10, -4],
          [10, -12],
        ]
  ).map(([x, z]) => new T.Vector3(x, 0, z))
  const arc = new T.CatmullRomCurve3(path)
  const count = large ? 134 : 110
  const material = (x, y, z) => (large ? [90 + 3 * x, 123 + z * 3, 0.94] : [82.2 + x * 4, 138 + z * 3, 0.92])
  for (let j = 0; j < count; j++) {
    const t = (j + 0.5) / count,
      centre = arc.getPointAt(t),
      axis = arc.getTangentAt(t)
    for (let strand = 0; strand < tracks; strand++) {
      const off = (strand - (tracks - 1) * 0.5) * 0.34
      const g = new T.SphereGeometry(0.208 + 0.015 * Math.cos(j * 5 + strand), 6, 4)
      include(g, material)
      g.translate(centre.x - axis.z * off, 0, centre.z + axis.x * off)
    }
  }
  const n = large ? 13 : 11
  const dark = () => [100, 100, 0]
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      p = arc.getPointAt(t),
      v = arc.getTangentAt(t)
    const move = (shape, dist = 0) => {
      include(shape, dark)
      shape.rotateY(-Math.atan2(v.z, v.x)).translate(p.x - dist * v.z, 0, p.z + dist * v.x)
    }
    move(new T.BoxGeometry(0.6, 0.5, tracks * 0.38))
    if (i === 0 || i === n - 1) continue
    const neck = tracks * 0.19
    move(new T.CylinderGeometry(0.13, 0.13, 0.92, 8).rotateX(Math.PI * 0.5), neck + 0.31)
    const drop = new T.SphereGeometry(1, 12, 8).scale(1.16, 0.19, 0.89)
    const a = drop.attributes.position
    for (let j = 0; j < a.count; j++) a.setZ(j, a.getZ(j) + 0.54 * a.getX(j) ** 2)
    drop.computeVertexNormals()
    move(drop, neck + 1.54)
    if (large && [2, 6, 10].includes(i)) {
      for (let j = 0; j < 9; j++) {
        const bead = new T.SphereGeometry(0.34, 7, 5)
        include(bead, material)
        const l = neck + 2.3 + j * 0.5
        bead.translate(p.x - l * v.z, 0, p.z + l * v.x)
      }
      move(new T.SphereGeometry(0.88, 4, 2).scale(0.9, 0.29, 1.6), neck + 7.4)
    }
  }
}
