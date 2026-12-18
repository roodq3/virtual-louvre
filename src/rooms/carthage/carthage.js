// Louvre, Les stèles puniques de Carthage, fig. 7-1. See SOURCES.md for
// the photo coordinates, dated installation and sightlines. A mark is a
// point in the photograph. Placement in a case uses separate metric data.
import { unit, findRoom } from '../../core/palace.js'
export const punicSource = 'https://livres.louvre.fr/steles-puniques-carthage/essai/7/#fig-t07-fig01'
export const punicCredit = '© Musée du Louvre / Raphaël Chipault · 2024 · fig. 7-1'
const detail2023 = {
  photo: '/rooms/carthage-2023.jpg',
  imageHeight: 825,
  imageWidth: 2816,
  credit: 'Tangopaso · 2023 · Public domain',
  source: 'https://commons.wikimedia.org/wiki/File:Salle_233_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg',
}
const zone = findRoom(233, 0)
export const unplaced = {
  id: '233-5',
  ref: 1388,
  zone,
  number: 5,
  count: 19,
  title: ['5 号柜 · 祭仪中的器物与图像', 'Case 5 · Ritual objects and images'],
  unplaced: true,
}
const center = 634.55,
  axis = 160.6,
  thickness = 1.78
const groups = [
  [1, 1433, 10, ['奉献者与神灵', 'Worshippers and gods'], 630.61, 156.08, 0],
  [2, 1398, 17, ['塔尼特的符号', 'Signs of Tanit'], 628.13, 158.96, 1],
  [
    3,
    1303,
    25,
    ['圣所的陶器 · 南面', 'Pottery in the sanctuary · South'],
    center,
    axis + thickness / 2 / unit,
    0,
  ],
  [
    3,
    1303,
    25,
    ['圣所的石碑 · 北面', 'Stelae in the sanctuary · North'],
    center,
    axis - thickness / 2 / unit,
    2,
  ],
  [4, 1391, 12, ['布匿奉献碑', 'Punic dedications'], 628.13, 162.42, 1],
]
function aim(x, y, z, sx, sz) {
  const dx = sx - x,
    dz = sz - z
  return [sx, sz, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))]
}
export function carthageCases(readings) {
  return groups.map(([number, ref, count, name, X, Z, turn]) => {
    const back = turn === 2,
      nx = turn === 1 ? 1 : 0,
      nz = back ? -1 : 1 - nx,
      angle = (turn * Math.PI) / 2
    const island = number === 3,
      width = island ? 3.12 : 1.74,
      depth = island ? thickness : 0.61
    const x = X * unit,
      z = Z * unit,
      y = island ? 1.31 : 1.42
    const dist = back ? 1.48 : island ? 1.85 : 1.51
    const c = {
      id: '233-' + number + (back ? '-north' : ''),
      sculpted: true,
      back,
      ref,
      count,
      zone,
      number,
      nx,
      nz,
      angle,
      x,
      y,
      z,
      title: [number + ' 号柜 · ' + name[0], 'Case ' + number + ' · ' + name[1]],
      width,
      height: island ? 1.94 : 1.73,
      depth,
      sill: island ? 0.28 : 0.72,
      imageWidth: [640, 1024, 1536, 1024][number - 1],
      source: punicSource,
      credit: punicCredit,
      photo: '/rooms/punic-' + number + '.jpg',
      imageHeight: 1100 * [1024 / 640, 896 / 1024, 768 / 1536, 768 / 1024][number - 1],
      view: aim(x, y, z - (number === 2 ? 0.182 : 0), x + nx * dist, z + nz * dist),
    }
    c.items = readings
      .filter((w) => w.ref === ref && w.back === back)
      .map((w) => {
        const [u, base, inset] = w.shape.at,
          [h, , d] = w.shape.size
        const offset = inset - d / 200
        const xx = x + u * nz - offset * nx,
          zz = z - u * nx - offset * nz,
          yy = base + h / 200
        return {
          ...w,
          detail: w.alternate ? detail2023 : null,
          zone,
          cabinet: c,
          id: w.ark,
          nx,
          nz,
          height: 0,
          x: xx,
          y: yy,
          z: zz,
          view: aim(xx, yy, zz, x + nz * u + nx * 0.64, z - nx * u + nz * 0.64),
        }
      })
    return c
  })
}
