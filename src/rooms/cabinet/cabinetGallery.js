// Denon 1, rooms 291865–7. Local X runs east, Z runs south.
// The narrow openings in the red linings sit inside the structural jambs.
export const salons = {
  713: {
    x: 422.1 * 0.65,
    z: 398.1 * 0.65,
    w: 10.53,
    d: 9.23,
    h: 6.06,
    north: [
      [1.36, 2.63],
      [8.81, 10.24],
    ],
    south: [[9.06, 10.39]],
    table: [5.33, 4.68],
  },
  714: {
    x: 422.1 * 0.65,
    z: 382.7 * 0.65,
    w: 10.53,
    d: 8.97,
    h: 5.92,
    north: [[8.81, 10.24]],
    south: [
      [1.36, 2.63],
      [8.81, 10.24],
    ],
    table: [5.37, 4.34],
  },
  715: {
    x: 426.7 * 0.65,
    z: 366.1 * 0.65,
    w: 7.54,
    d: 9.88,
    h: 6.08,
    north: [[5.8, 7.26]],
    south: [[5.82, 7.25]],
  },
}
// Offset from the west or north corner, hanging height and viewing distance.
// The sight line to the Grande Galerie gives the direction of the 713 pair.
export const portraitBays = {
  907: ['S', 1.05, 2.76, 3.41],
  911: ['S', 2.825, 3.47, 2.89],
  905: ['S', 2.825, 2.01, 2.21],
  908: ['S', 4.54, 2.5, 3.19],
  909: ['S', 6.21, 3.28, 2.71],
  914: ['S', 8.03, 2.86, 3.38],
  919: ['W', 8.28, 2.99, 2.44],
  903: ['W', 8.28, 1.86, 2.08],
  904: ['W', 4.63, 2.98, 3.44],
  915: ['N', 0.776, 2.85, 2.27],
  910: ['N', 3.81, 3.03, 2.55],
  901: ['N', 3.28, 1.875, 1.97],
  916: ['N', 4.265, 1.79, 1.86],
  918: ['N', 5.957, 2.19, 3.02],
  902: ['N', 7.84, 3.085, 2.63],
  923: ['N', 8.14, 1.9, 1.98],
  944: ['N', 3.1, 2.88, 2.11],
  928: ['N', 3.1, 1.78, 1.72],
  941: ['N', 4.55, 2.05, 2.39],
  942: ['N', 5.94, 1.91, 2.06],
  938: ['N', 7.57, 2.3, 2.75],
  931: ['E', 4.48, 2.24, 2.56],
  930: ['S', 7.66, 2.49, 2.83],
  926: ['S', 6.166, 2.74, 2.36],
  927: ['S', 6.166, 1.708, 1.65],
  937: ['S', 4.68, 2.3, 2.69],
  924: ['S', 3.346, 3.17, 2.46],
  925: ['S', 3.346, 1.93, 2.04],
  943: ['W', 7.33, 2.115, 2.31],
  945: ['E', 7.92, 1.515, 1.54],
  946: ['E', 2.04, 1.535, 1.48],
}
export function portraitWork(w) {
  const bay = portraitBays[w.id]
  if (!bay) return w
  const room = salons[w.n]
  const [side, a, y, d] = bay
  const bust = w.id === 945 || w.id === 946
  const angle = { N: 0, S: Math.PI, E: -Math.PI / 2, W: Math.PI / 2 }[side]
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const x =
    room.x + (side === 'E' ? room.w - (bust ? 0.62 : 0.17) : side === 'W' ? (w.id === 943 ? 0.762 : 0.17) : a)
  const z = room.z + (side === 'N' ? 0.175 : side === 'S' ? room.d - 0.15 : a)
  const [fw, fh] = bust ? [w.width, w.id === 946 ? w.frame[1] : w.height] : w.frame
  return {
    ...w,
    wall: 'bay' + w.id,
    portraitBay: side,
    bust,
    x,
    y,
    z,
    nx,
    nz,
    angle,
    fw,
    fh,
    ...(bust ? { radius: 0.34, depth: w.id === 945 ? 0.28 : 0.305 } : {}),
    view:
      w.id === 915
        ? [x + 0.33, z + d, Math.atan2(0.33, d - 0.151), Math.atan2(y - 1.65, Math.hypot(d - 0.151, 0.33))]
        : [x + d * nx, z + d * nz, angle, Math.atan2(y - 1.65, d - 0.151)],
  }
}

// The museum polygons show the structural doorway. Apply the photographed
// linings only inside its two edges and never cut through a load-bearing wall.
export function lineCabinetOpenings(raster) {
  const cell = 0.65 / 5
  function fill(x0, z0, x1, z1) {
    for (let z = Math.floor(z0 / cell); z < Math.ceil(z1 / cell); z++)
      raster.fill(0, z * 4750 + Math.floor(x0 / cell), z * 4750 + Math.ceil(x1 / cell))
  }
  for (const room of Object.values(salons)) {
    for (const south of [false, true]) {
      const openings = south ? room.south : room.north
      const z = room.z + (south ? room.d : 0)
      let x0 = room.x
      for (const [a, b] of [...openings, [room.w, room.w]]) {
        fill(x0, z - (south ? 0.05 : 0.18), room.x + a, z + (south ? 0.18 : 0.05))
        x0 = room.x + b
      }
    }
  }
  const r = salons[714]
  fill(r.x, r.z + 6.24, r.x + 0.625, r.z + 8.42)
}
