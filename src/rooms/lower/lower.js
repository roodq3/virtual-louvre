import { mosaicsId, courtMask, courtX, courtZ, centre, top, along, across, floorPieces } from '../visconti/visconti.js'
import intake from './lowerArt.json' with { type: 'json' }
import { findRoom, unit as u, levels } from '../../core/palace.js'
const east = Math.PI / 2,
  west = -east,
  north = Math.PI
// Plan coordinates for centres. Heights and distances in metres.
// The predella is kept in the orientation of the southward installation photograph.
const court = (id, x, z, h, a, d) => [id, courtX + x / u, courtZ + z / u, h, a, d]
const mounts = [
  [1576, 556 + 4.963 / u, 397.5 - 4.37 / u, 1.334, 0, 1.027],
  [1577, 556 + 8.917 / u, 397.5 - 4.37 / u, 0.859, 0, 1.159],
  // West-to-east view of Salle 170 in 2021. Vitrines 13 and 20 each
  // share a shelf. See research/170-projection.csv for image coordinates.
  [1563, 558.51, 349.7, 1.25, west, 0.99],
  [1564, 570.98, 348.54, 1.07, 0, 1.13],
  [1565, 571.47, 352.26, 1.62, west, 0.95],
  [1566, 571.47, 352.58, 1.62, west, 0.95],
  [1567, 571.82, 353.29, 1.62, west, 1.14],
  [1568, 571.82, 353.62, 1.62, west, 1.14],
  [1569, 575.96, 348.39, 1, west, 1.38],
  [1570, 575.45, 348.81, 1, west, 1.04],
  [1571, 575.83, 349.14, 1, west, 1.22],
  [1572, 583.89, 353.88, 1.21, west, 1.22],
  [1573, 585.63, 349.97, 1.01, west, 1.42],
  [1574, 594.41, 353.24, 0.63, west, 2.11],
  [1575, 603.37, 351.74, 0.26, west, 3.03],
  [1528, 560.74, 339.67, 0.184, east, 2.4],
  [1529, 562.62, 340.31, 1.214, north, 2.02],
  [1530, 568.63, 340.26, 1.229, north, 1.49],
  [1531, 572.05, 339.77, 0.184, north, 2.35],
  [1532, 579.84, 339.89, 0.184, north, 1.94],
  court(1533, 1.38, 1.044, 0.625, 0, 1.62),
  court(1534, 3.28, 1.044, 0.965, 0, 1.61),
  court(1535, 8.81, 1.044, 0.61, 0, 1.73),
  court(1536, 12.53, 1.044, 0.879, 0, 1.55),
  court(1537, 13.68, 1.044, 0.823, 0, 1.55),
  court(1538, 14.88, 1.044, 0.802, 0, 1.55),
  court(1539, 17.75, 1.044, 0.838, 0, 1.86),
  court(1540, 22.97, centre - 0.4, 1.956, west, 1.07),
  court(1541, 22.97, centre, 0.35, west, 1.12),
  court(1542, 19.34, centre, top - 0.02, west, 3.56),
  ...floorPieces.map(([id, i, j, x, z]) =>
    court(
      id,
      along(j),
      across(i),
      top - 0.02,
      Math.atan2(x - along(j), z - across(i)),
      Math.hypot(x - along(j), z - across(i)),
    ),
  ),

  [1452, 443.24, 357.57, 1.235, east, 2.31],
  [1453, 443.03, 355.64, 1.73, east, 1.68],
  [1454, 446.1, 360.89, 0.672, north, 4.52],
  [1455, 446.1 + 0.97 / u, 360.776, 0.674, north, 1.42],
  [1456, 446.1 + 0.3625 / u, 360.776, 0.674, north, 1.42],
  [1457, 446.1 - 0.9525 / u, 360.776, 0.674, north, 1.42],
  [1458, 433, 342.68, 0.58, 0, 6.29],
  // Alabasters, left to right within each row.
  [1459, 435.96, 369.72, 1.574, west, 1.05],
  [1462, 435.96, 370.4, 1.574, west, 1.05],
  [1467, 435.96, 369.55, 0.97, west, 1.03],
  [1460, 435.96, 370.05, 0.97, west, 1.08],
  [1461, 435.96, 370.55, 0.97, west, 1.05],
  [1464, 435.96, 372.6, 1.654, west, 1.1],
  [1463, 435.96, 373.29, 1.654, west, 1.06],
  [1466, 435.96, 372.6, 0.965, west, 1.12],
  [1465, 435.96, 373.29, 0.965, west, 1.06],
  [1468, 425.01, 389.78, 0.877, north, 1.72],
  [1469, 423.7, 382.95, 1.011, 0, 1.26],
  [1470, 420.52, 389.27, 0.778, east, 1.93],
  [1471, 420.52, 389.27, 0.328, east, 1.96],
  [1472, 426.14, 386.17, 0.962, east, 1.92],
  [1473, 427.68, 382.95, 1.07, 0, 0.937],
  [1474, 422.48, 382.95, 1.011, 0, 1.42],
  [1475, 426.46, 382.95, 1.718, 0, 0.906],
  [1476, 427.35, 382.95, 1.718, 0, 0.905],
  [1477, 426.9, 382.95, 1.043, 0, 1.04],
  [1478, 426.36, 382.95, 1.043, 0, 1.04],
  [1479, 431.12, 389.8, 0.962, north, 1.52],
  [1480, 431.67, 397.49, 0.675, east, 2.01],
  [1481, 431.67, 395.96, 0.441, east, 2.12],
  [1482, 431.67, 394.38, 0.579, east, 1.77],
  [1483, 435.89, 398.04, 0.882, west, 1.77],
  [1484, 629.12, 360.41, 0.952, west, 2.93],
  [1485, 625.29, 351.7, 0.92, west, 2.93],
  [1486, 629.1, 357.19, 0.925, west, 1.588],
  // Two registers either side of the grille into Salle 161.
  [1487, 487.57, 342.31, 1.045, 0, 1.41],
  [1488, 488.57, 342.31, 1.045, 0, 1.41],
  [1489, 489.57, 342.31, 1.045, 0, 1.41],
  [1490, 489.43, 342.31, 1.717, 0, 1.49],
  [1491, 496.18, 342.32, 1.045, 0, 1.51],
  [1492, 497.21, 342.32, 1.045, 0, 1.41],
  [1493, 498.15, 342.32, 1.045, 0, 1.41],
  [1494, 496.18, 342.32, 1.717, 0, 1.51],
  [1495, 497.05, 342.32, 1.717, 0, 1.41],
  [1496, 508.1, 351.7, 0.504, east, 3.24],
  [1497, 507.37, 360.97, 1.375, north, 2.04],
  [1498, 505.92, 360.97, 1.375, north, 2.04],
  [1499, 500.71, 361.03, 1.461, north, 1.58],
  [1500, 499.63, 361.03, 1.461, north, 1.58],
  [1501, 504.02, 355.36, 0.162, north, 2.55],
  [1502, 475, 351.68, 0.251, east, 2.57],
  // South cases of the second study gallery. Rear mounts sit behind low plinths.
  [1503, 485.99, 339.45, 0.72, north, 1.48],
  [1504, 485.21, 340.02, 0.605, north, 2.34],
  [1505, 483.43, 340.05, 1.254, north, 1.67],
  [1506, 483.43, 340.05, 0.444, north, 1.72],
  [1507, 481.02, 339.64, 0.728, north, 2.04],
  [1508, 478.92, 340.02, 1.232, north, 1.83],
  [1509, 478.92, 339.37, 0.737, north, 1.34],
  [1510, 476.62, 339.68, 0.75, north, 1.92],
  [1511, 475.79, 339.65, 0.75, north, 1.6],
  [1512, 472.95, 339.4, 1.032, north, 1.46],
  [1513, 472.18, 339.53, 1.032, north, 1.49],
  [1514, 471.03, 339.82, 1.204, north, 1.65],
  [1515, 458.9, 339.49, 1.042, north, 1.73],
  [1516, 457.18, 339.65, 1.296, north, 1.73],
  // Altar on the end wall, then the long wood sculpture case from its entrance.
  [1517, 414.9, 382.975, 0.228, 0, 3.05],
  [1518, 417.46, 388.82, 1.01, west, 1.28],
  [1519, 417.43, 389.74, 1.01, west, 1.27],
  [1520, 417.31, 390.71, 0.645, west, 2.23],
  [1521, 417.27, 391.52, 0.77, west, 1.73],
  [1522, 417.61, 392.75, 0.865, west, 2.07],
  [1523, 417.58, 393.61, 1.04, west, 1.41],
  [1524, 417.28, 396.4, 0.521, west, 2.38],
  [1525, 417.7, 397.57, 0.774, west, 1.78],
  [1526, 417.14, 397.97, 0.796, west, 1.112],
  // Dated 169 installation, including the three levels in showcase 14.
  [1550, 423.16, 405.43, 0.633, north + 0.733, 2.235],
  [1551, 425.02, 409.29, 1.033, west, 1.31],
  [1552, 425.14, 410.13, 1.305, west, 1.06],
  [1553, 425.105, 411.12, 1.352, west, 1.046],
  [1554, 425.1, 414.05, 0.966, west, 1.353],
  [1555, 425.04, 417.11, 1.204, north, 1.02],
  [1556, 422.315, 411.78, 0.439, west, 1.78],
  [1557, 423.36, 416.81, 0.662, north, 1.56],
  [1558, 421.68, 416.82, 0.536, north, 1.52],
  // Travée 02 in 160, behind the marble screen seen from the east.
  // Looking west, left in the 2016 view is positive plan Z.
  [1559, 499.85, 353.38, 0.869, east, 1.768],
  [1560, 499.85, 352.59, 0.869, east, 1.768],
  [1561, 499.85, 351.8, 0.869, east, 1.768],
  [1562, 499.85, 351.01, 0.869, east, 1.768],
  [1527, 417.32, 398.96, 0.774, west, 2.09],
]
// Full mounts with frames, or the projected footprint of a horizontal slab.
// Catalogue dimensions remain untouched for the object labels.
const mounted = {
  1577: [0.545, 0.315],
  // Third dimension or breadth estimated from the relevant museum plate.
  1569: [0.468, 0.525],
  1570: [0.15, 0.13],
  1574: [0.558, 0.93],
  1540: [2.1, 0.75],
  1541: [4.01, 1.606],
  1542: [5.73, 0.04],
  1543: [4.26, 0.04],
  1544: [2.37, 0.04],
  1545: [4.26, 0.04],
  1546: [13.88, 0.04],
  1547: [12.18, 0.04],
  1548: [0.65, 0.04],
  1549: [0.65, 0.04],
  1552: [0.45, 0.6],
  1502: [2.375, 0.085],
  1508: [0.598, 0.752],
  1517: [0.56 + 1.085 + 0.535, 1.69 + 0.405],
  1522: [0.38, 1.25],
}
export const lower = intake.map((w) => {
  const [, a, b, h, angle, d] = mounts.find(([id]) => id === w.id)
  const x = a * u,
    z = b * u,
    [fw, fh] = mounted[w.id] || [w.width, w.height || w.width],
    nx = Math.sin(angle),
    nz = Math.cos(angle),
    elevation = w.n === '162' ? 0.45 : 0,
    y = h + fh / 2 + elevation
  const bearing = w.id === 1556 ? west - 0.824 : w.id === 1550 ? north + 0.562 : angle
  const target = w.id === 1458 ? 4.07 : y
  return {
    ...w,
    ...(w.n === '170' && { depth: w.depth ?? w.diameter ?? (w.id === 1569 ? 0.419 : 0.558) }),
    x,
    y,
    z,
    fw,
    fh,
    nx,
    nz,
    angle,
    s: a,
    zone: findRoom(w.n === '186' ? mosaicsId : w.n, -1),
    pavement: w.id >= 1542 && w.id <= 1549,
    lower: true,
    wall: 'lower-' + w.id,
    view: [
      x + d * Math.sin(bearing),
      z + d * Math.cos(bearing),
      bearing,
      Math.atan2(target - 1.65 - elevation, d),
    ],
  }
})
// The Louvre plan separates the landing from the flight in Salle 172.
// Splice the two facing edges only, preserving the surrounding walls.
export const lowerWalls = levels[-1].walls.flatMap((r) => {
  if (r.length === 8 && r[0] === 630.7 && r[1] === 347.5) return []
  const i = r.findIndex(
    (a, j) => a === 629.7 && r[j + 1] === 365.5 && r[j + 2] === 629.7 && r[j + 3] === 345.1,
  )
  if (i < 0) return [r]
  return [[...r.slice(0, i + 2), 629.7, 355.9, 646.7, 355.9, 646.7, 347.5, 629.7, 347.5, ...r.slice(i + 2)]]
})
export function bridge172(raster) {
  courtMask(raster, findRoom(mosaicsId, -1).index)
  for (let j = 1738; j < 1779; j++) raster.fill(findRoom(172, -1).index, 4750 * j + 3147, 4750 * j + 3155)
}
export function lowerRise(floor, x, z) {
  if (floor !== -1) return 0
  const a = x / u,
    b = z / u
  if (a > 451 && a < 491.74 && b > 333.6 && b < 342.14)
    return 0.45 * Math.min(1, Math.max(0, (491.74 - a) / 1.51), Math.max(0, (342.1 - b) / 1.6))
  if (a > 425.85 && a < 440.15 && b > 342 && b < 348.15) return 0.58 * Math.min(1, (348.15 - b) / 1.84)
  if (a > 629.7 && a < 646.8 && Math.abs(b - 351.7) < 4.3) return 2.36 * Math.min(1, (a - 629.7) / 6.4)
  return 0
}
