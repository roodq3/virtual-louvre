import { unit, findRoom } from '../../core/palace.js'
import data from './josephArt.json' with { type: 'json' }
export const josephZone = findRoom(643, 1)
export const josephOrigin = [861.3 * unit, 337.9 * unit]
const [X, Z] = josephOrigin,
  q = Math.PI / 2
// The painted panels form one accession. Their plate numbers follow the
// museum's photographs, the sequence follows the text starting in the east.
export const grisaille = [
  [0, 11.413, 7.49, -q, 0.95],
  [4, 10.028, 8.806, 2 * q, 1.95],
  [5, 7.918, 8.806, 2 * q, 1.95],
  [3, 5.799, 8.806, 2 * q, 1.95],
  [6, 3.68, 8.806, 2 * q, 1.95],
  [7, 1.553, 8.806, 2 * q, 1.95],
  [8, 0.151, 7.49, q, 0.95],
  [9, 0.151, 1.709, q, 0.95],
  [10, 3.672, 0.157, 0, 1.65],
  [1, 7.898, 0.157, 0, 2.9],
  [2, 11.413, 1.709, -q, 0.95],
]
// Gallery positions are relative to the inside northwest corner.
// The two large glass tables and the narrow stands have different plinths.
export const islands = [
  [7, 8.76, 6.095, 0.91, 2.4, 0.989, 2.175],
  [17, 3.613, 6.235, 0.94, 2.4, 0.989, 2.175],
  [0, 6.03, 3.032, 0.618, 0.53, 1.109, 2.178],
  [0, 1.84, 3.032, 0.614, 0.53, 1.109, 2.178],
  [0, 5.468, 6.35, 0.62, 0.53, 1.109, 2.178],
]
export const josephCuts = [
  ...islands.map(([, x, z, w, d]) => [x, z, w / 2, d / 2]),
  ...[0.445, 11.125].flatMap((x) => [
    [x, 7.495, 0.44, 0.737],
    [x, 1.709, 0.44, 0.79],
  ]),
  ...[0.171, 11.399].flatMap((x) => [3.232, 6.648].map((z) => [x, z, 0.165, 0.375])),
  ...[3.638, 7.94].map((x) => [x, 0.461, 1.491, 0.434]),
  ...[1.41, 5.78, 10.167].map((x) => [x, 0.258, 0.706, 0.273]),
  ...[2.735, 8.635].map((x) => [x, 8.482, 2.09, 0.417]),
  [5.78, 8.795, 0.712, 0.148],
]
// x, z, bearing, direction of face, eye x,z, case, model width/depth
// if missing from the notice. No inferred dimension enters the catalogue.
const positions = [
  [5.785, 4.48, 6.574, 0, 5.785, 4.39],
  [5.799, 8.806, 4.179, 2 * q, 5.837, 4.513],
  [8.828, 6.01, 0.989, q, 10.07, 6.107, 7, 0.083, 0.069],
  [8.794, 5.72, 0.989, q, 10.025, 5.857, 7],
  [8.273, 0.584, 1.439, 0, 8.258, 1.813, 3],
  [8.738, 0.69, 1.365, 0, 8.75, 1.364, 3],
  [7.217, 0.354, 1.365, 0, 7.216, 1.82, 4, 0, 0.128],
  [6.866, 0.58, 0.43, 0, 6.866, 1.545, 6, 0.064, 0.061],
  [6.988, 0.446, 0.43, 0, 7.015, 1.48, 6, 0.077, 0.061],
  [7.045, 0.639, 0.43, 0, 7.105, 1.54, 6, 0, 0.067],
  [7.463, 0.618, 0.43, 0, 7.46, 1.53, 6, 0, 0.102],
  [7.612, 0.466, 0.43, 0, 7.672, 1.532, 6, 0, 0.087],
  [8.727, 5.235, 1.099, q, 10.198, 5.278, 7],
  [8.707, 6.786, 1.079, -q, 7.311, 6.937, 7],
  [3.647, 5.432, 1.064, -q, 2.19, 5.392, 17],
  [3.596, 6.268, 1.104, -q, 2.147, 6.251, 17],
  [3.62, 6.943, 1.142, -q, 2.313, 6.912, 17, 0.196, 0.165],
  [11.227, 7.191, 2.044, -q, 10.255, 7.163, 9],
  [11.227, 7.699, 2.104, -q, 10.2, 7.701, 9],
  [11.227, 7.206, 1.639, -q, 10.265, 7.21, 9],
  [11.227, 7.61, 1.637, -q, 10.19, 7.606, 9],
  [10.386, 8.516, 1.365, 2 * q, 10.353, 7.165, 10],
  [8.594, 8.488, 1.411, 2 * q, 8.61, 7.688, 11, 0.113, 0.092],
  [8.426, 8.406, 1.393, 2 * q, 8.433, 7.688, 11, 0, 0.036],
  [8.222, 8.474, 1.393, 2 * q, 8.222, 7.688, 11],
  [8.978, 8.465, 0.27, 2 * q, 8.986, 7.688, 11],
  [7.528, 8.491, 1.365, 2 * q, 7.528, 7.543, 12],
  [7.124, 8.441, 1.467, 2 * q, 7.104, 7.547, 12, 0, 0.21],
  [6.828, 8.47, 1.365, 2 * q, 6.833, 7.634, 12],
  [7.578, 8.449, 0.27, 2 * q, 7.55, 7.533, 12],
  [6.93, 8.454, 0.321, 2 * q, 6.925, 7.554, 12],
]
export const joseph = data.map((w, k) => {
  const [s, t, base, angle, a, b, cab, fw, fd] = positions[k]
  const y = base + (cab ? w.height / 2 : 0)
  return {
    ...w,
    ramesside: true,
    joseph: true,
    zone: josephZone,
    ramCase: cab,
    ceiling: k === 0,
    x: X + s,
    z: Z + t,
    s,
    t,
    y,
    angle,
    fw: w.width || w.diameter || fw,
    fh: w.height,
    fd: w.depth || w.thickness || fd,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    wall: 'joseph-' + w.id,
    view: [X + a, Z + b, Math.atan2(a - s, b - t), Math.atan2(y - 1.65, Math.hypot(a - s, b - t))],
  }
})
export function josephSight(p, w) {
  if (p.zone && p.zone !== josephZone) return false
  if (!w.ramCase) return true
  if (Math.hypot(p.x - w.x, p.z - w.z) > 2.72) return false
  if (w.ramCase === 7 || w.ramCase === 17) return true
  return (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > 0.18
}
const commons = (id) => 'https://commons.wikimedia.org/?curid=' + id
const rama = 'Rama · 2019 · CC BY-SA 3.0 FR · Wikimedia Commons'
const todd = 'Gary Todd · 2016 · CC0 · Wikimedia Commons'
export const josephPhotos = [
  [
    'joseph643',
    ['朝向西拱门 · 2010 年', 'Towards the west arch · 2010'],
    josephZone.credit,
    'https://collections.louvre.fr/media/room_image/AD100376.jpg',
    [
      [1942, 13.4, 57.3],
      [1931, 26.86, 62.36],
      [1932, 31.77, 62.23],
      [1941, 40.55, 59.69],
      [1930, 22.5, 22.1],
      [1929, 58, 14.3],
    ],
  ],
  [
    'gallery643',
    ['东拱门与青铜像 · 2019 年', 'East arch and bronzes · 2019'],
    'Tangopaso · 2019 · Public domain · Wikimedia Commons',
    commons(78663732),
    [
      [1941, 40.41, 64.72],
      [1942, 44.85, 63.83],
      [1943, 80.71, 68.37],
      [1944, 89.31, 65.39],
      [1945, 94.39, 67.09],
      [1930, 62, 34],
    ],
  ],
  [
    'lintel643',
    ['王室与孟菲斯的祭祀', 'Royalty and the cults of Memphis'],
    rama,
    commons(81202271),
    [
      [1933, 68.14, 63.7],
      [1934, 76.4, 74.17],
      [1935, 36.86, 60.21],
    ],
  ],
  [
    'chalices643',
    ['人物与花形杯', 'Figures and floral chalices'],
    rama,
    commons(81241843),
    [
      [1936, 10.93, 60.7],
      [1937, 18.37, 54.21],
      [1938, 21.86, 60.7],
      [1939, 66.51, 59.65],
      [1940, 75.34, 56.49],
    ],
  ],
  [
    'wood643',
    ['彩绘木碑', 'Painted wooden stelae'],
    rama,
    commons(81083805),
    [
      [1946, 32.24, 26.72],
      [1947, 62.57, 24.63],
      [1948, 33.06, 41.04],
      [1949, 56.28, 38.81],
    ],
  ],
  [
    'offering643',
    ['石碑与浮雕 · 2019 年', 'Stelae and reliefs · 2019'],
    rama,
    commons(80888199),
    [
      [1950, 33.78, 46.12],
      ['cl010014482', 32.21, 85.97],
      ['cl010011592', 71.36, 93.13],
    ],
  ],
  [
    'kush643',
    ['努比亚王朝 · 2019 年', 'Nubian kings · 2019'],
    rama,
    commons(81027419),
    [
      ['cl010004407', 15.75, 45.97],
      ['cl010004410', 35.08, 44.93],
      [1951, 52.03, 45.37],
      [1952, 63.48, 49.1],
      [1953, 79.24, 45.52],
      [1954, 29.35, 79.55],
    ],
  ],
  [
    'family643',
    ['夫妻与家庭群像', 'Couples and family groups'],
    rama,
    commons(81233527),
    [
      [1955, 34.34, 41.64],
      [1956, 59.61, 42.24],
      [1957, 81.64, 43.88],
      [1958, 32.4, 80],
      [1959, 76.89, 81.19],
    ],
  ],
  [
    'arch643',
    ['通向拉美西斯时代展厅', 'Arch towards the Ramesside galleries'],
    todd,
    commons(101240613),
    [[1930, 7, 37]],
  ],
  ['cove643', ['约瑟执掌埃及', 'Joseph governs Egypt'], todd, commons(101240670), [[1929, 50, 26]]],
  [
    'vine643',
    ['尼罗河的丰饶', 'Fruitfulness of the Nile'],
    todd,
    commons(101240660),
    [
      [1929, 46, 46],
      [1930, 28, 83],
    ],
  ],
]
