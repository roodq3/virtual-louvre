import records from './greekArt.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

const right = Math.PI / 2
// Coordinates of the mounting surfaces in the level 0 drawing, then metres
// from each centre line, read left-to-right when facing the object.
export const mounts = {
  west: [656.7 * unit, 353.3 * unit, right],
  east: [669.3 * unit, 353.3 * unit, -right],
  cup: [658.56 * unit, 345.2 * unit, right],
  lapith: [695.06 * unit, 348.1 * unit, right],
  weavers: [715.35 * unit, 349.8 * unit, -right],
  pier: [701.74 * unit, 352.1 * unit, Math.PI],
  head: [704.9 * unit, 346.75 * unit, Math.PI],
  westLunette: [695.091 * unit, 345.2 * unit, right],
  eastLunette: [715.309 * unit, 345.2 * unit, -right],
  vault: [705.2 * unit, 345.2 * unit, -right],
}
export const panelSpacing = 2.36
// [mount, offset, height, projection, approach distance, visible width / height]
// An upright cup presents its diameter, not its height. Partial dimensions
// of fragmented metopes apply to the stone rather than the entire backing.
const poses = {
  1378: ['west', -1.74, 1.36, 0.26, 1.65],
  1379: ['west', -0.09, 2.436, 0.14, 1.27],
  1380: ['west', 0.46, 1.562, 0.13, 0.87],
  1381: ['west', -0.07, 1.273, 0.11, 0.84],
  1382: ['west', -0.208, 1.741, 0.1, 0.89, null, 0.205],
  1383: ['west', 2.22, 2.289, 0.2, 1.26],
  1384: ['west', 1.681, 2.42, 0.12, 1.18],
  1385: ['west', 1.312, 2.235, 0.14, 1.18, null, 0.123],
  1386: ['cup', 0.034, 1.288, 0.232, 0.824, null, 0.235],
  1387: ['cup', 0.295, 1.265, 0.236, 0.739],
  1388: ['cup', 0.494, 1.253, 0.24, 0.744],
  1389: ['east', -panelSpacing - 0.397, 2.338, 0.2, 2.08],
  1390: ['east', -panelSpacing + 0.527, 3.038, 0.17, 1.915],
  1391: ['east', -panelSpacing + 0.173, 2.653, 0.11, 1.8, null, 0.236],
  1392: ['east', 0, 2.58, 0.284, 2.265],
  1393: ['east', panelSpacing + 0.35, 2.232, 0.32, 1.824],
  1394: ['east', panelSpacing - 0.252, 2.118, 0.129, 1.412, 0.18, 0.207],
  1395: ['east', panelSpacing - 0.413, 2.413, 0.096, 1.455],
  1396: ['lapith', 0, 1.782, 0.3, 2.53],
  1397: ['weavers', 0, 1.702, 0.172, 2.625],
  1398: ['vault', 0, 8.547, 0, 1.445],
  1399: ['pier', 0.211, 1.98, 0.2, 1.234],
  1400: ['pier', -0.207, 1.543, 0.2, 1.043],
  1402: ['westLunette', 0, 6.619, 0.045, 5.29, 8.597, 3.18],
  1403: ['eastLunette', 0, 6.619, 0.045, 5.29, 8.597, 3.18],
  1401: ['head', 0, 1.659, 0.103, 1.151],
}
export const greek = records.map((record) => {
  const [name, s, y, projection, d, width, height] = poses[record.id]
  const [cx, cz, angle] = mounts[name]
  const nx = Math.sin(angle),
    nz = Math.cos(angle)
  const x = cx + nx * projection + nz * s,
    z = cz + nz * projection - nx * s
  return {
    ...record,
    greek: true,
    lunette: name.endsWith('Lunette'),
    zone: findRoom(record.n, 0),
    ceiling: name === 'vault',
    wall: 'greek-' + name,
    mount: name,
    x,
    y,
    z,
    nx,
    nz,
    s,
    angle,
    projection,
    fw: width || record.width,
    fh: height || record.height,
    view: [x + nx * d, z + nz * d, angle, Math.atan2(y - 1.65, d)],
  }
})
export const plinth = [662.27 * unit, 353.29 * unit]
export const barriers = [
  [mounts.west[0] + 0.02, mounts.west[1], 0.465, 2.61],
  [mounts.east[0], mounts.east[1], 0.81, 3.65],
  [mounts.cup[0] + 0.1, mounts.cup[1], 0.47, 1.085],
  [656.19 * unit, 346.56 * unit, 1.56, 0.38],
  [...plinth, 0.72, 1.79],
  [mounts.lapith[0] + 0.38, mounts.lapith[1], 0.48, 1.66],
  [mounts.weavers[0] - 0.37, mounts.weavers[1], 0.47, 1.645],
  [mounts.pier[0], mounts.pier[1] - 0.055, 1.08, 0.25],
  [mounts.head[0], mounts.head[1], 0.584, 0.698],
]
// Keep the solid central cabinet from selecting a relief from the reverse.
export function blockedByDisplay(p, w) {
  if (w.n !== '407' || !w.greek || w.mount === 'west') return false
  const [x, z, rx, rz] = barriers[0]
  if (p.x >= x + rx) return false
  const f = (x + rx - p.x) / (w.x - p.x)
  return f >= 0 && f <= 1 && Math.abs(p.z + f * (w.z - p.z) - z) < rz
}
