// MO171719 and the 2023 view from the east show the axial passage open.
// The plan splits its centre into a 2.4 by 3.6 unit island with a gap on
// each side. Join only these gaps and keep both jambs and the two rooms.
export function openSusiana(level) {
  const vestibule = level.walls.find((p) => p.length === 8 && p[0] === 650.1 && p[1] === 156.9)
  const ring = level.walls.find((p) => p.some((x, i) => x === 653.5 && p[i + 1] === 156.9))
  const west = ring?.findIndex((x, i) => x === 649.1 && ring[i + 1] === 154.9 && ring[i - 1] === 166.3)
  const east = ring?.findIndex((x, i) => x === 653.5 && ring[i + 1] === 156.9 && ring[i + 3] === 160.5)
  if (!vestibule || !ring || west < 2 || east <= west) throw Error('Recheck the passage from room 232 to 233')
  const north = [649.1, 156.9, ...ring.slice(west, east + 2)]
  const south = [...ring.slice(0, west), 649.1, 160.5, ...ring.slice(east + 2)]
  return { ...level, walls: [...level.walls.filter((p) => p !== ring && p !== vestibule), north, south] }
}

export function passageMask(raster, west, east) {
  for (let row = 785; row < 802; row++) {
    const start = row * 4750
    raster.fill(west, start + 3245, start + 3257)
    raster.fill(east, start + 3257, start + 3268)
  }
}
