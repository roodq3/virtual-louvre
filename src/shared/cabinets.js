import { importSection } from '../rooms/susa/susaImports.js'
import { burialViews, burialMount } from '../rooms/susa/susaBurial.js'
import { hoardMount, hoardViews } from '../rooms/susa/susaHoard.js'
import { templeMount } from '../rooms/susa/susaTemple.js'
import { dailyMount } from '../rooms/susa/susaDaily.js'
import { accountMount } from '../rooms/susa/susaAccounts.js'
import { plainMount } from '../rooms/susa-region/susianaPlain.js'
import { sialkMount } from '../rooms/susa-region/sialk.js'
import { susaMount } from '../rooms/susa/susaIsland.js'
import { landauCases } from '../rooms/landau/landau.js'
import { northCase } from '../rooms/northCourt/northCourt.js'
import { chapelCases } from '../rooms/chapels/chapels.js'
import { craftCase, craftReadingCases } from '../rooms/crafts/crafts.js'
import { writingCase } from '../rooms/scribes/scribes.js'
import { fieldCase } from '../rooms/fields/fields.js'
import { nileCase } from '../rooms/nile/nile.js'
import { babylonCases, babylonPhoto, babylonCatalogues } from '../rooms/babylon/babylon.js'
import { akkadCases, akkadPhoto, akkadCatalogues } from '../rooms/akkad/akkad.js'
import { assyriaCases, assyriaPhoto } from '../rooms/assyria/assyria.js'
import { girsuCases, roomPhoto, byre } from '../rooms/girsu/girsu.js'
import { carthageCases, unplaced } from '../rooms/carthage/carthage.js'
import { unit, findRoom } from '../core/palace.js'
import readings from '../catalog/caseReadings.json' with { type: 'json' }

// Front plane in SVG coordinates, dimensions in metres. Perspective corners and
// object ellipses are measured at half-size in the uncropped 2200px reproductions.
const room231 = [
  'Near_Eastern_Antiquities_in_the_Louvre%2C_room_231%2C_display_case_1_%28P5280658%29.jpg',
  'Display_2_room_231-P5280650.jpg',
  'Near_Eastern_Antiquities_in_the_Louvre%2C_room_231%2C_display_case_3_%28P5280659%29.jpg',
  'Near_Eastern_Antiquities_in_the_Louvre%2C_room_231%2C_display_case_4_%28P5280649%29.jpg',
]
const models = [
  ...girsuCases,
  ...babylonCases,
  ...akkadCases,
  ...assyriaCases,
  [
    229,
    1,
    1251,
    73,
    ['杜尔沙鲁金的宫殿与地基', 'Palace and foundations at Dur-Sharrukin'],
    [670.52, 126.87, -1],
    [2.77, 2.014, 0.45, 0.13],
    [254, 58, 1544, 181, 1496, 981, 251, 1091].map((v) => (v * 11) / 18),
    [667.14, 126.87],
  ],
  [
    234,
    3,
    1256,
    121,
    ['伊什塔尔神庙的奉献物', 'Offerings to Ishtar'],
    [617.43, 142.23, 1],
    [2.96, 1.91, 0.52, 0.21],
    [40, 193, 397, 242, 397, 488, 54, 552],
    [620.26, 141.84],
  ],
  [
    234,
    4,
    1282,
    64,
    ['神庙与女神', 'The temple and the goddess'],
    [618.6, 139.87, 0],
    [1.74, 0.75, 0.56, 0.12],
    [612, 395, 845, 400, 835, 525, 612, 504],
    [618.96, 142.09],
  ],
  [
    234,
    5,
    1278,
    85,
    ['伊什塔尔女神的首饰', 'Jewels of Ishtar'],
    [620.48, 139.23, 0],
    [0.54, 0.91, 0.19, 0.89],
    [940, 209, 1066, 205, 1057, 421, 936, 418],
    [620.1, 141.2],
  ],
  [
    235,
    8,
    1244,
    20,
    ['苏美尔的祈祷者与浮雕', 'Worshippers and reliefs of Sumer'],
    [617.48, 156.29, 1],
    [2.91, 1.48, 0.56, 0.57],
    [59, 153, 677, 223, 675, 493, 91, 641],
    [620.54, 156.4],
  ],
  [
    235,
    9,
    1291,
    42,
    ['苏美尔的印章与金饰', 'Seals and goldwork of Sumer'],
    [622.29, 156.54, -1],
    [1.247, 1.029, 0.424, 0.865],
    [0, 0, 1100, 0, 1100, (1100 * 2661) / 3226, 0, (1100 * 2661) / 3226],
    [620.46, 156.54],
  ],
  [
    231,
    1,
    1367,
    47,
    ['苏萨神庙的供物 · 北面', 'Temple offerings at Susa · North'],
    [683.15, 153.33, 2],
    [1.958, 1.955, 0.58, 0.16],
    [148, 6, 1050, 116, 1013, 984, 155, 1065],
    [682.4, 150.75],
  ],
  [
    231,
    1,
    1367,
    47,
    ['苏萨神庙的供物 · 南面', 'Temple offerings at Susa · South'],
    [683.15, 153.33 + 0.58 / unit, 0],
    [1.958, 1.955, 0.58, 0.16],
    // The rear detail only includes the centre of the case. The four
    // outside corners here describe its projected extent beyond the crop.
    [-44, -348, 1240, -455, 1193, 941, 25, 1019],
    [682.87, 156.78],
    true,
  ],
  [
    231,
    2,
    1298,
    70,
    ['苏萨藏宝罐 · 北面', 'The Susa hoard · North'],
    [677.05, 153.33, 2],
    [2.04, 1.98, 0.64, 0.16],
    [-28, -121, 1112, -131, 1118, 901, 20, 925],
    [677.55, 150.89],
  ],
  [
    231,
    2,
    1298,
    70,
    ['苏萨藏宝罐 · 南面', 'The Susa hoard · South'],
    [677.05, 153.33 + 0.64 / unit, 0],
    [2.04, 1.98, 0.64, 0.16],
    [-208, -231, 1170, -256, 1161, 989, -182, 1015],
    [676.88, 156.77],
    true,
  ],
  [
    231,
    3,
    1272,
    63,
    ['苏萨的随葬器物 · 北面', 'Burial goods from Susa · North'],
    [685.04, 157.45, 2],
    [2.04, 1.98, 0.728, 0.16],
    [232, 277, 1016, 439, 985, 1294, 248, 1555],
    [685, 155.04],
  ],
  [
    231,
    3,
    1272,
    63,
    ['苏萨的随葬器物 · 南面', 'Burial goods from Susa · South'],
    [685.04, 157.45 + 0.728 / unit, 0],
    [2.04, 1.98, 0.728, 0.16],
    [77, 448, 1035, 445, 1026, 1380, 92, 1384],
    [685.04, 161.1],
    true,
  ],
  [
    231,
    4,
    1271,
    78,
    ['苏萨的远方来物', 'Objects from afar at Susa'],
    [675.16, 157.45, 2],
    [1.935, 1.955, 0.58, 0.16],
    [266, 109, 698, 14, 678, 712, 270, 579],
    [675.16, 155.53],
  ],
  [
    232,
    1,
    1444,
    44,
    ['苏西亚纳平原', 'The plain of Susiana'],
    [658.66, 162.88, 2],
    [2.85, 1.97, 0.57, 0.17],
    [114, 5, 970, 85, 936, 630, 121, 723],
    [658.89, 159.89],
  ],
  [
    232,
    2,
    1297,
    93,
    ['苏萨卫城墓地 · 南面', 'Acropolis cemetery at Susa · South'],
    [662.2, 159.25, 0],
    [2.8, 1.97, 1.29, 0.17],
    [119, 96, 967, 80, 961, 665, 148, 686],
    [662.2, 162.09],
  ],
  [
    232,
    2,
    1297,
    93,
    ['苏萨卫城墓地 · 北面', 'Acropolis cemetery at Susa · North'],
    [662.2, 159.25 - 1.29 / unit, 2],
    [2.8, 1.97, 1.29, 0.17],
    [204, 101, 961, 10, 947, 663, 230, 584],
    [662.2, 155.32],
    true,
  ],
  [
    232,
    3,
    1296,
    161,
    ['乌鲁克与原始埃兰时期的生活', 'Daily life in the Uruk and Proto-Elamite periods'],
    [665.66, 154.67, 0],
    [2.78, 1.97, 1.04, 0.17],
    [132, 41, 915, 78, 894, 594, 151, 657],
    [666.07, 157.57],
  ],
  [
    232,
    4,
    1394,
    128,
    ['锡亚勒克遗址', 'Tepe Sialk'],
    [658.67, 154.67, 0],
    [2.78, 1.97, 1.04, 0.17],
    [67, 181, 1032, 41, 1021, 900, 105, 746],
    [658.34, 157.57],
  ],
  [
    232,
    5,
    1327,
    100,
    ['从筹码到文字', 'From tokens to writing'],
    [665.77, 162.88, 2],
    [2.85, 1.97, 0.57, 0.17],
    [86, 95, 911, 27, 899, 726, 109, 630],
    [665.52, 159.88],
  ],
]

function projection([x0, y0, x1, y1, x2, y2, x3, y3]) {
  const dx = x0 - x1 + x2 - x3,
    dy = y0 - y1 + y2 - y3
  const det = (x1 - x2) * (y3 - y2) - (x3 - x2) * (y1 - y2)
  const g = (dx * (y3 - y2) - dy * (x3 - x2)) / det,
    h = (dy * (x1 - x2) - dx * (y1 - y2)) / det
  const a = x1 - x0 + g * x1,
    b = x3 - x0 + h * x3,
    d = y1 - y0 + g * y1,
    e = y3 - y0 + h * y3
  return {
    image(u, v) {
      const q = 1 + g * u + h * v
      return [(a * u + b * v + x0) / q, (d * u + e * v + y0) / q]
    },
    panel(x, y) {
      const A = a - g * x,
        B = b - h * x,
        D = d - g * y,
        E = e - h * y,
        t = A * E - B * D
      return [((x - x0) * E - (y - y0) * B) / t, ((y - y0) * A - (x - x0) * D) / t]
    },
  }
}
const aimFrom = (target, [sx, sz]) => {
  const x = sx * unit,
    z = sz * unit,
    dx = x - target.x,
    dz = z - target.z
  return [x, z, Math.atan2(dx, dz), Math.atan2(target.y - 1.65, Math.hypot(dx, dz))]
}
// One physical vitrine may have independently photographed faces.
export const panels = models.map(
  ([
    n,
    number,
    ref,
    count,
    name,
    [px, pz, turn],
    [width, height, depth, sill],
    corners,
    stand,
    back = false,
  ]) => {
    const zone = findRoom(n, 0),
      nx = turn === 2 ? 0 : turn,
      nz = 1 - Math.abs(turn)
    const cabinet = {
      id: n + '-' + number + (back ? (n === 231 ? '-south' : '-north') : ''),
      back,
      ref,
      number,
      count,
      zone,
      title: [number + ' 号柜 · ' + name[0], 'Case ' + number + ' · ' + name[1]],
      x: px * unit,
      z: pz * unit,
      y: sill + height / 2,
      nx,
      nz,
      angle: (turn * Math.PI) / 2,
      width,
      height,
      depth,
      sill,
      ...projection(corners),
      corners,
      stand,
      photo: '/rooms/' + zone.id + '-full.jpg',
      source: zone.img.replace('cache/resolve/room_image_style/', ''),
      credit: zone.credit,
      imageHeight: 733,
      ...(n === 227 ? babylonPhoto(number) : {}),
      ...(n === 228 ? akkadPhoto(number, back) : {}),
      ...(n === 229
        ? {
            photo: '/rooms/khorsabad-case.jpg',
            imageWidth: 4608,
            imageHeight: (1100 * 2) / 3,
            source: 'https://commons.wikimedia.org/wiki/File:Display_case_1_room_4-P5280843.JPG',
            credit: 'Rama · 2017 · CC BY-SA 3.0 FR',
          }
        : {}),
      ...(n === 230 ? assyriaPhoto(back ? 1 : number) : {}),
      ...(n === 236 && number !== 5 ? roomPhoto(number) : {}),
      ...(ref === 1291
        ? {
            photo: '/rooms/sumer-9.jpg',
            imageWidth: 3226,
            imageHeight: (1100 * 2661) / 3226,
            source: 'https://commons.wikimedia.org/wiki/File:Room_235_of_the_Louvre_display_9-P7180760.JPG',
            credit: 'Rama · 2020 · CC BY-SA 3.0 FR',
          }
        : {}),
      ...(n === 232
        ? {
            sculpted: [1297, 1394, 1444, 1327, 1296].includes(ref),
            photo: '/rooms/susiana-' + number + (back ? '-north' : '') + '.jpg',
            source:
              'https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_' +
              number +
              (number === 2 && !back
                ? '_%28782%29.jpg'
                : '-P7160' + [409, 406, 403, 410, 402][number - 1] + '.JPG'),
            credit: number === 2 && !back ? 'Darafsh · CC BY-SA 3.0' : 'Rama · CC BY-SA 3.0 FR',
            imageHeight: number === 2 && !back ? 728.5 : number === 4 ? 908.5 : 733.5,
          }
        : {}),
      ...(n === 231
        ? {
            sculpted: ref === 1367 || ref === 1298 || ref === 1272,
            photo: '/rooms/susa-' + number + '.jpg',
            source: 'https://commons.wikimedia.org/wiki/File:' + room231[number - 1],
            credit: 'Rama · CC BY-SA 3.0 FR',
            imageHeight: [1100, 1650, 1650, 733.5][number - 1],
            ...(ref === 1272
              ? burialViews[back ? 1168 : 2017]
              : ref === 1298
                ? hoardViews[back ? 2 : 0]
                : back
                  ? {
                      photo: '/rooms/susa-1-south.jpg',
                      imageWidth: 1430,
                      imageHeight: (1100 * 947) / 1430,
                      credit: 'Darafsh · 2016 · CC BY-SA 3.0',
                      source:
                        'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1271).jpg',
                    }
                  : {}),
          }
        : {}),
    }
    // A group view needs a wider angle than a detail. On both sides of
    // the island use the gap between the wall cases, centred on its aisle.
    const overview =
      ref === 1251
        ? [666.38, 126.87]
        : ref === 1292
          ? [px + 1.36, pz - 0.55]
          : n === 236 && [1, 6].includes(number)
            ? [px + nx * 4.09, pz]
            : ref === 1291
              ? [620.11, 156.54]
              : n === 232
                ? [stand[0], stand[1] + nz * (number === 2 ? (back ? 1.74 : 0.97) : 0.84)]
                : stand
    const aimHeight =
      ref === 1315
        ? cabinet.y + 0.159
        : ref === 1232 || ref === 1236
          ? cabinet.y + 0.258
          : ref === 1234 && back
            ? cabinet.y - 0.14
            : ref === 1307
              ? 1.262
              : ref === 1396
                ? 1.095
                : ref === 1292
                  ? 1.42
                  : ref === 1284
                    ? 1.33
                    : ref === 1297
                      ? 1.005
                      : n === 232
                        ? 1.04
                        : ref === 1272
                          ? 1.535
                          : ref === 1245
                            ? cabinet.y - 0.16
                            : cabinet.y
    cabinet.view = aimFrom(
      {
        ...cabinet,
        y: aimHeight,
        ...(ref === 1272
          ? {
              x: cabinet.x + nz * (back ? 0.089 : -0.006),
              y: back ? 1.225 : 1.01,
              z: cabinet.z - nz * 0.325,
            }
          : {}),
        ...(ref === 1298
          ? {
              x: cabinet.x + 0.044,
              z: cabinet.z - nz * 0.294,
              y: back ? 1.16 : 1.127,
            }
          : {}),
        ...(ref === 1367
          ? {
              x: cabinet.x - 0.102,
              z: cabinet.z - nz * 0.264,
              y: back ? 1.137 : 1.142,
            }
          : {}),
        ...(ref === 1296 ? { x: cabinet.x + 0.015, z: cabinet.z - 0.5, y: 1.188 } : {}),
        ...(ref === 1327 ? { x: cabinet.x - 0.016, z: cabinet.z + 0.52, y: 1.175 } : {}),
        ...(ref === 1444 ? { x: cabinet.x + 0.08, z: cabinet.z + 0.52, y: 1.2 } : {}),
        ...(ref === 1394 ? { x: cabinet.x, z: cabinet.z - 0.63, y: 1.275 } : {}),
        ...(ref === 1292 ? { x: cabinet.x - 0.47, z: cabinet.z - 0.35 } : {}),
      },
      overview,
    )
    const sections = new Map()
    cabinet.items = readings
      .filter((o) => o.ref === ref && Boolean(o.back) === back)
      .map((o) => {
        if (ref === 1272) {
          const item = burialMount(o, cabinet, sections)
          const gap = (back ? [1.075, 0.98, 0.79, 0.75, 0.7] : [1.05, 0.966, 0.79])[item.shape.tier]
          item.view = aimFrom(item, [item.x / unit, pz + (nz * gap) / unit])
          return item
        }
        if (ref === 1298) {
          const item = hoardMount(o, cabinet, sections)
          const gap = (back ? [1.09, 0.97, 0.79, 0.75] : [1.07, 1, 0.88, 0.81, 0.76, 0.73])[item.shape.tier]
          item.view = aimFrom(item, [item.x / unit, pz + (nz * gap) / unit])
          return item
        }
        if (ref === 1367) {
          const item = templeMount(o, cabinet, sections)
          const gap = back
            ? [1.12, 0.93, 0.82, 0.74, 0.67][item.shape.tier]
            : [1.22, 0.97, 1, 0.78, 0.86, 0.69, 0.84][item.shape.tier]
          item.view = aimFrom(item, [item.x / unit, pz + (nz * gap) / unit])
          return item
        }
        if (ref === 1296) {
          const item = dailyMount(o, cabinet, sections)
          item.view = aimFrom(item, [item.x / unit, pz + [1.27, 1.01, 0.79][item.shape.tier] / unit])
          return item
        }
        if (ref === 1327) {
          const item = accountMount(o, cabinet, sections)
          item.view = aimFrom(item, [item.x / unit, pz - [1.06, 0.89, 0.72, 0.59][item.shape.tier] / unit])
          return item
        }
        if (ref === 1444) {
          const item = plainMount(o, cabinet, sections)
          item.view = aimFrom(item, [item.x / unit, pz - [1.14, 0.91, 0.72, 0.71][item.shape.tier] / unit])
          return item
        }
        if (ref === 1394) {
          const item = sialkMount(o, cabinet, sections)
          const offset = item.x - cabinet.x
          item.view = aimFrom(item, [
            px + offset / unit,
            pz + [1.24, 1.09, 0.82, 0.87][item.shape.tier] / unit,
          ])
          return item
        }
        if (ref === 1297) {
          const item = susaMount(o, cabinet, sections)
          item.view = aimFrom(item, [px + ((item.x - cabinet.x) * 0.97) / unit, stand[1]])
          return item
        }
        if (ref === 1292) {
          const [u, y, inset, width, h, d] = byre[o.ark]
          const item = {
            ...o,
            id: o.ark,
            zone,
            nx,
            nz,
            x: cabinet.x - inset,
            z: cabinet.z - u,
            y,
            height: 0,
            cabinet,
            shape: {
              at: [u, y - h / 2, inset + d / 2],
              size: [100 * h, width * 100, d * 100],
            },
          }
          item.view = aimFrom(item, [px + 0.71, item.z / unit])
          return item
        }
        const [u, v] = cabinet.panel(...o.mark),
          offset = (u - 0.5) * width
        const item = {
          ...o,
          id: o.ark,
          zone,
          nx,
          nz,
          x: cabinet.x + nz * offset,
          z: cabinet.z - nx * offset,
          y: sill + (1 - v) * height,
          height: 0,
          cabinet,
        }
        if (ref === 1271) item.detail = importSection(cabinet, sections, item.ark)
        // Keep clear of Ebih-Il in 234 and of the window ledge in 235.
        const along =
          ref === 1256
            ? 0
            : (offset * (n === 232 ? (number === 2 ? 0.8 : 0.39) : n === 231 && number < 3 ? 0.23 : 0.78)) /
              unit
        item.view = aimFrom(
          item,
          ref === 1256 && item.z > 143 * unit
            ? [619.46, 145.07]
            : [
                stand[0] + nz * along,
                ref === 1244 ? Math.min(157.5, stand[1] - nx * along) : stand[1] - nx * along,
              ],
        )
        return item
      })
    return cabinet
  },
)
panels.push(...carthageCases(readings))
export const cabinets = panels.filter((c) => !c.back)
export const caseByRef = (ref) => cabinets.find((c) => c.ref === Number(ref))
// Room 227 bis shares the printed room number with Hammurabi.
// Its own plan ID and its own catalogue references must travel together.
const cappadocia = [
  [1, 1329, 10, '滚筒印章与契约', 'Cylinder seals and contracts'],
  [2, 1321, 6, '神像与金属工艺', 'Divine figures and metalwork'],
  [3, 1320, 7, '安纳托利亚陶器', 'Anatolian pottery'],
  [4, 1318, 18, '动物形陶器', 'Animal-shaped pottery'],
].map(([number, ref, count, cn, en]) => ({
  id: '227bis-' + number,
  number,
  ref,
  count,
  unplaced: true,
  zone: findRoom(296708),
  title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
}))
// The first case is Ebih-Il's individual glass mount. Cases 3–5
// have observed faces. No position is assigned to the remaining groups.
const mariCatalogues = [
  [2, 1281, 54, '战争与胜利的镶嵌画', 'Inlays of war and victory'],
  [6, 1426, 2, '怀抱小山羊的奉献者', 'Offerings of young goats'],
  [7, 1237, 89, '组合雕像、印章与陶俑', 'Composite figures, seals and terracottas'],
].map(([number, ref, count, cn, en]) => ({
  id: '234-' + number,
  number,
  ref,
  count,
  unplaced: true,
  zone: findRoom(291732),
  title: [number + ' 号柜 · ' + cn, 'Case ' + number + ' · ' + en],
}))
export const unplacedCases = [
  unplaced,
  ...mariCatalogues,
  ...akkadCatalogues,
  ...cappadocia,
  ...babylonCatalogues,
]
export const catalogueCase = (id) =>
  landauCases.find((c) => c.id === id) ||
  (northCase.id === id && northCase) ||
  chapelCases.find((c) => c.id === id) ||
  craftCase(id) ||
  craftReadingCases.find((c) => c.id === id) ||
  writingCase(id) ||
  fieldCase(id) ||
  nileCase(id) ||
  unplacedCases.find((c) => c.id === id)
export const registerCase = (ref) => unplacedCases.find((c) => c.ref === Number(ref)) || caseByRef(ref)
export const objects = new Map(panels.flatMap((c) => c.items.map((o) => [o.ark, o])))
export const showcase = (key) =>
  landauCases.find((c) => c.id === key) ||
  craftCase(key) ||
  (writingCase(key)?.view ? writingCase(key) : null) ||
  (fieldCase(key)?.view ? fieldCase(key) : null) ||
  (nileCase(key)?.view ? nileCase(key) : null) ||
  objects.get(key) ||
  panels.find((c) => c.id === key)
export function pick(c, uv, mesh) {
  if (mesh?.userData.overview) return c
  if (c.sculpted || mesh?.userData.item) return mesh?.userData.item || c
  let target = c,
    nearest = 1
  for (const item of c.items) {
    const [x, y, rx, ry] = item.mark
    const d = ((uv.x * 1100 - x) / rx) ** 2 + (((1 - uv.y) * c.imageHeight - y) / ry) ** 2
    if (d < nearest) {
      target = item
      nearest = d
    }
  }
  return target
}
