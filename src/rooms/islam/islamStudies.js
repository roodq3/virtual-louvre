// The photographic observations below deliberately have no ARK. A room
// photograph documents a shape and a position but does not identify a record.
import { findRoom, unit } from '../../core/palace.js'
export const ceramics = findRoom('292043'),
  vessels = findRoom('296499')
const origin = (x, z) => [x * unit, z * unit]
const east = Math.PI / 2
export const floors = [
  {
    zone: ceramics,
    origin: origin(556.1, 414.1),
    file: 'ceramics186',
    pixels: [2000, 1159],
    year: 2023,
    w: 9.98,
    d: 4.68,
    h: 3.57,
  },
  {
    zone: vessels,
    origin: origin(556.1, 364.3),
    file: 'vessels187',
    pixels: [2200, 1466],
    year: 2019,
    w: 33.87,
    d: 6.76,
    h: 3.28,
  },
]
export const studyRoom = (z) => floors.find((r) => r.zone === z)
export const cases = [
  // centre, length, depth, orientation, top
  [5.53, 2.455, 3.29, 0.695, 0.68, 2.35],
  [2.42, 1.83, 3.54, 0.71, 0.535, 2.35],
  [8.218, 2.753, 0.93, 0.92, east, 2.35],
  [8.08, 0.154, 3.32, 0.25, 0, 2.87],
  [7.3 + 1.518 + 0.333, 1.34 + 0.941 + 1.3965, 2.793, 0.666, -east, 2.426],
  [7.3 + 4.534 + 0.333, 1.34 + 1.144 + 1.3965, 2.793, 0.666, -east, 2.426],
  [7.3 + 8.579 + 0.333, 1.34 + 1.433 + 1.3965, 2.793, 0.666, -east, 2.426],
]
export function onAxis([x, z, , , yaw], u, v) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [x + c * u + s * v, z - s * u + c * v]
}
export const roomStudyView = ({ zone, origin: [x, z] }) =>
  zone === vessels ? [x + 7.3, z + 1.34, 0.935 - Math.PI, -0.102] : [x + 9.314, z + 1.817, 1.624, -0.134]
export const studies = []
function observe(k, u, v, width, height, kind, area, words, tint) {
  const room = floors[+(k >= 4)],
    spec = cases[k]
  const [px, pz] = onAxis(spec, u, v)
  const [a, b] = room.origin,
    x = a + px,
    z = b + pz
  const y =
    k < 2
      ? 1.966 - (area[1] - 180) * (k ? 0.00485 : 0.00437)
      : k === 2
        ? 1.008 + height / 2
        : k === 3
          ? 1.534
          : (k === 4 ? 1.265 : k === 5 ? 1.079 : 1.22) + height / 2
  const nx = Math.sin(spec[4]),
    nz = Math.cos(spec[4])
  const distance = k === 2 ? 0.98 : k === 3 ? 1.111 : k === 0 && u < 0.195 ? 0.723 : 0.93
  const view = [x + distance * nx, z + distance * nz, spec[4], Math.atan2(y - 1.65, distance)]
  const [zh, en, desc, descEn] = words.split('|')
  const n = 1 + studies.filter((w) => w.zone === room.zone).length
  const id = (k < 4 ? 'ceramic' : 'vessel') + n
  const [cx, cy, rx, ry] = area
  const point = [cx + (k >= 4 ? 195 : 0), cy + (k >= 4 ? 615 : 240), rx, ry]
  studies.push({
    id,
    study: true,
    zone: room.zone,
    room,
    k,
    u,
    v,
    x,
    y,
    z,
    width,
    height,
    point,
    kind,
    tint,
    view,
    nx,
    nz,
    title: [zh, en],
    description: [desc, descEn],
  })
}
// Mark centres and radii in Salle-186…02.jpg after skipping the first 240 rows.
// The panel joint separates two unequal bays. Keep the two photo planes distinct.
function mount(k, kind, cx, cy, rx, ry, words) {
  const u = k === 0 ? (cx < 720 ? (cx - 720) * 0.00575 : (cx - 720) * 0.00478) : (cx - 1310) * 0.00502
  const h = ry * (k ? 0.00968 : 0.00876)
  const w = kind === 'dish' ? h : Math.min(0.34, rx * (k ? 0.0101 : 0.0113))
  observe(
    k,
    u,
    kind === 'dish' ? 0.01 : kind === 'tile' ? -0.013 : 0.063,
    w,
    h,
    kind,
    [cx, cy, rx, ry],
    words,
  )
}
mount(
  0,
  'cup',
  492,
  283,
  10,
  18,
  '褐色筒形器|Brown cylindrical vessel|深褐色的器身上下近乎等宽，浅色细线勾出微微外翻的口沿。|Fine pale lines pick out the slightly flared rim above an almost straight brown body.',
)
mount(
  0,
  'vase',
  525,
  236,
  23,
  33,
  '双耳蓝白瓶|Blue and white vase with two handles|两只小耳贴近圆腹，瓶颈向上舒展，形成宽阔的喇叭口。白地上的蓝纹把上下两段连在一起。|Two small handles hug the rounded body. Blue ornament links it to the neck as it opens into a broad trumpet mouth.',
)
mount(
  0,
  'dish',
  591,
  284,
  30,
  43,
  '卷叶纹蓝白盘|Blue and white dish with scrolls|中心的深蓝色卷纹围绕一小片白地旋转。宽阔的浅色环带把它与边缘细密的花纹分开。|Dark blue scrolls turn around a patch of white at the centre. A broad pale band separates them from the fine ornament on the rim.',
)
mount(
  0,
  'dish',
  662,
  238,
  24,
  34,
  '白地细纹盘|White dish with fine ornament|盘面布满细小的蓝色笔触。它们在口沿附近聚拢，形成一道格外清晰的深色边。|Small blue strokes cover the pale surface. They gather near the lip to give the dish a sharply defined dark edge.',
)
mount(
  0,
  'dish',
  662,
  338,
  28,
  39,
  '同心带纹蓝白盘|Blue and white dish with concentric bands|一圈深蓝色宽带环绕盘心。细小花叶从中心一直铺到宽带的内缘。|A wide blue band encircles the well. Tiny leaves and flowers fill the space between its inner edge and the centre.',
)
mount(
  0,
  'tile',
  515,
  412,
  25,
  11,
  '蓝白长方砖|Rectangular blue and white tile|几个相连的尖叶形重复出现。砖的长边平行于这一列起伏的蓝色轮廓。|A sequence of pointed leaves runs parallel to the long edges of the tile. Their blue outlines rise and fall in a continuous rhythm.',
)
mount(
  0,
  'cup',
  579,
  400,
  10,
  15,
  '蓝斑小杯|Small cup with blue motifs|白色的杯壁上散布着蓝色纹样，口沿处一圈深色线条收住了图案。|Blue motifs punctuate the white sides of this cup. A dark line along the lip forms a border above them.',
)
mount(
  0,
  'bottle',
  614,
  396,
  12,
  17,
  '深蓝小瓶|Small blue bottle|球形腹部向上迅速收窄，接上一段短颈。高光沿着钴蓝色表面勾出器腹的弧线。|The globular body contracts sharply into a short neck. A highlight traces its curve across the cobalt blue surface.',
)
mount(
  0,
  'bottle',
  732,
  300,
  18,
  32,
  '长颈梨形瓶|Pear-shaped bottle|细长的瓶颈落在宽而低的器腹上。蓝色由上至下逐渐加深，在瓶底汇成一圈。|A slender neck rises from a low rounded body. Blue deepens towards the base and gathers in a band along the foot.',
)
mount(
  0,
  'tile',
  773,
  220,
  12,
  34,
  '枝叶纹竖砖|Vertical tile with leafy branches|枝条沿着狭长的白地分叉向上生长。两侧的小叶片顺着枝干的转折改变方向。|A branching stem climbs through a narrow white field. The small leaves change direction with each turn of the stem.',
)
mount(
  0,
  'tile',
  826,
  257,
  23,
  40,
  '蓝绿交织纹砖|Blue and green interlace tile|细长的白色枝干从下方分开，绿色和深蓝色的纹带在两侧交错，向上展开成扇形。|White stems divide near the base. Intertwining green and dark blue bands spread out on either side to form a fan.',
)
mount(
  0,
  'vase',
  876,
  271,
  13,
  20,
  '花枝纹小罐|Jar with flowering stems|小罐的口颈较直，腹部浑圆。蓝绿叶片之间可见红色花朵。|The jar has an upright neck and a round belly. Red flowers stand out among blue and green leaves.',
)
mount(
  0,
  'dish',
  935,
  226,
  32,
  42,
  '直立花枝纹盘|Dish with upright stems|几株细长的花枝从盘底向上舒展，红色花冠高低错落。浅色外缘围着这组竖向的花束。|Slender stems rise from the foot of the design. Red flower heads at different heights form a bouquet inside the pale rim.',
)
mount(
  0,
  'dish',
  938,
  324,
  30,
  39,
  '深蓝花冠纹盘|Deep blue floral dish|深色盘沿上排列着一圈浅蓝色的花冠。盘心的细枝把花朵连成放射形。|A ring of pale blue blossoms punctuates the dark rim. Fine branches tie the flowers into a radiating pattern in the well.',
)
mount(
  0,
  'dish',
  770,
  382,
  24,
  33,
  '蓝色折枝纹盘|Dish with blue sprays|盘心的一簇枝叶顺着弧线斜向伸展，外圈的花瓣沿口沿逐一排列。|A spray of leaves follows a diagonal curve across the well. Separate petals trace the circular edge.',
)
mount(
  0,
  'dish',
  843,
  385,
  29,
  40,
  '双涡纹盘|Dish with paired spirals|鲜蓝色的两个圆形纹样并排铺在盘面下方。上方的枝叶向两侧弯转，填满圆形的空间。|Two bright blue circular motifs lie side by side in the lower field. Foliage above them curves out to fill the round space.',
)
mount(
  0,
  'dish',
  941,
  421,
  29,
  40,
  '扇形花束纹盘|Dish with a fan of flowers|一束花茎从下方的同一点向外散开。蓝色小花和细长叶片在白地上展开，边缘则是一圈密集的蓝纹。|The stems fan out from a single point below. Small blue flowers and narrow leaves spread across a white field within a densely patterned border.',
)
mount(
  1,
  'dish',
  1121,
  249,
  22,
  23,
  '放射叶纹盘|Dish with radiating leaves|绿叶从底部呈扇形向外伸展，细长的叶片之间点缀着红色花苞。|Long green leaves radiate from the base of the design. Red buds appear in the gaps between them.',
)
mount(
  1,
  'dish',
  1121,
  312,
  23,
  25,
  '红绿花环纹盘|Dish with a red and green wreath|一圈红色花蕾交替穿过绿色藤蔓，在白色盘心周围形成连续的花环。|Red buds thread through green vines to form a continuous wreath around the white centre.',
)
mount(
  1,
  'dish',
  1122,
  385,
  29,
  30,
  '圆心细花纹盘|Dish with fine flowers|细枝与小花在圆心附近密集交织。外缘的纹饰较疏，让白色底釉从叶片之间透出来。|Small flowers and stems interlace at the centre. The open border lets the white ground show between the leaves.',
)
mount(
  1,
  'dish',
  1180,
  223,
  25,
  26,
  '红花绿叶纹盘|Dish with red flowers and green leaves|红色花头向两旁倾斜，长叶从下沿向上弯曲。绿色和红色在白地上互相衬托。|Red flowers nod to either side of the tall curved leaves. The white ground heightens the contrast of green and red.',
)
mount(
  1,
  'dish',
  1230,
  275,
  26,
  26,
  '多彩花树纹盘|Dish with a flowering tree|短茎向外分出一组弧形枝条。蓝色花朵与红色花苞交替落在枝梢上。|A short trunk branches into curved stems. Blue blossoms alternate with red buds at their tips.',
)
mount(
  1,
  'vase',
  1178,
  316,
  13,
  20,
  '白地花纹瓶|White vase with flowers|瓶口向外撇开，细长的蓝绿色花枝顺着鼓起的器腹展开。|The rim flares out above a narrow neck. Blue and green stems follow the swelling curve of the body.',
)
mount(
  1,
  'cup',
  1232,
  378,
  14,
  24,
  '花纹直筒杯|Cylindrical floral cup|高而直的杯壁为花叶留下了一整圈连续的白色画面，上下两端各有一道窄边。|Tall straight sides provide a continuous white field for the flowers and leaves, between two narrow borders.',
)
mount(
  1,
  'tile',
  1349,
  206,
  21,
  17,
  '蓝地红花砖|Blue tile with a red flower|红色花心外有一圈浅色细瓣。方形的深蓝底衬出花朵圆整的轮廓。|A pale fringe surrounds a red centre. The dark blue square frames the round outline of the blossom.',
)
mount(
  1,
  'tile',
  1413,
  221,
  21,
  16,
  '蓝地白花砖|Blue tile with a white rosette|浅色花瓣向外逐层展开，边缘呈细小的锯齿状。深蓝色的四角保留了大片素地。|Pale petals unfold in successive layers to a serrated edge. A field of plain blue remains in each corner.',
)
mount(
  1,
  'dish',
  1351,
  290,
  30,
  30,
  '辐条纹彩盘|Dish with radiating bands|八组蓝绿色细带从中心分向盘沿，红色线条在它们之间折回，突出八瓣花的轮廓。|Eight sets of turquoise bands radiate towards the rim. Red lines turn back between them to outline an eight-petalled flower.',
)
mount(
  1,
  'lid',
  1350,
  366,
  23,
  24,
  '彩带纹盖罐|Lidded jar with coloured bands|小巧的顶钮下是弧形盖面。起伏的红绿条纹越过盖沿，接续到宽肩和收拢的底部。|A small finial tops the domed lid. Undulating red and green bands continue over the shoulder towards the narrow foot.',
)
mount(
  1,
  'dish',
  1436,
  292,
  26,
  26,
  '星形花纹盘|Dish with a star-shaped flower|盘心的蓝花四周，红色和绿色线条勾出一层层角度不同的星形。|Red and green outlines trace a succession of rotated stars around a blue flower at the centre.',
)
mount(
  1,
  'dish',
  1437,
  372,
  26,
  26,
  '彩色旋涡纹盘|Multicoloured spiral dish|宽窄不同的彩带绕着盘心打旋，红色外圈把这一组旋转的线条围在中央。|Bands of different widths spiral around the well. A red ring holds the turning lines together at the centre.',
)
mount(
  1,
  'dish',
  1503,
  254,
  26,
  26,
  '绿地菱形纹盘|Dish with a lozenge on green|一个蓝色尖角纹样横跨绿色盘心，白线顺着它的边缘勾出细长的菱形。|A pointed blue form crosses a green field. A white line follows its outline to form an elongated diamond.',
)
mount(
  1,
  'cup',
  1503,
  337,
  12,
  20,
  '斜格纹杯|Cup with diagonal lattice|相交的蓝色斜线把杯面划成小格，格子中的红绿斑点沿对角线排列。|Crossing blue lines divide the surface into lozenges. Red and green dots inside the lattice form diagonal rows.',
)
mount(
  1,
  'dish',
  1574,
  220,
  28,
  28,
  '红地团花盘|Dish with a red floral medallion|红色花瓣环绕浅色盘心，叶状小纹样成对穿插在大花瓣之间。|Red petals surround a pale centre. Small paired leaves fill the spaces between them.',
)
mount(
  1,
  'dish',
  1576,
  291,
  27,
  28,
  '绿地彩花盘|Green dish with scattered flowers|绿色盘面上散布着红白相间的小花。外圈的轮廓线与花心遥相呼应。|Red and white flowers punctuate a green field. A narrow line at the edge repeats the colour of the flower centres.',
)
mount(
  1,
  'dish',
  1580,
  369,
  31,
  31,
  '多层星纹盘|Dish with concentric stars|一组多角星从中心向外逐层扩大。外沿浅色的叶片把尖锐的几何图案包围起来。|Nested stars grow outwards in successive layers. Pale leaves along the rim enclose the angular pattern.',
)
observe(
  2,
  -0.192,
  -0.04,
  0.298,
  0.156,
  'bowl',
  [225, 425, 35, 21],
  '蓝花白地深碗|Deep bowl with blue flowers|碗口下方有一道窄边，蓝花散布在逐渐内收的白色碗壁上。|A narrow border follows the rim. Blue flowers dot the white sides as they taper towards the foot.',
)
observe(
  2,
  0.164,
  0.028,
  0.419,
  0.189,
  'bowl',
  [312, 425, 65, 29],
  '高足蓝白大碗|Large blue and white footed bowl|宽阔的碗口和小巧的圈足之间，蓝色纹饰顺着碗壁铺展。圈足上的小格纹与器腹上的弧形纹路形成对照。|Blue ornament follows the curved sides from the broad lip towards a small ring foot. A grid on the foot contrasts with the sweeping lines above.',
)
observe(
  3,
  -0.945,
  0,
  1.07,
  2.24,
  'panel',
  [1755, 250, 62, 145],
  '蓝白花叶纹墙砖|Wall tiles with blue and white foliage|火焰形尖叶沿着上缘排列。下方密集交缠的细枝在砖缝两侧相接，把多块方砖连成一幅画面。|Flame-shaped leaves form the crest. Below, curling stems meet across the joints to unite separate tiles in a single field.',
)
observe(
  3,
  0.025,
  0,
  0.566,
  2.46,
  'panel',
  [1858, 211, 25, 180],
  '蓝色竖向花带|Vertical blue floral border|两道窄边之间的花朵逐层展开，深蓝色枝叶在浅色底上形成一条连续的竖带。|Blossoms unfold between narrow edges. Dark blue foliage on a pale ground joins them in a continuous vertical band.',
)
observe(
  3,
  0.937,
  0,
  0.997,
  1.99,
  'panel',
  [1964, 245, 31, 113],
  '红蓝花叶纹砖饰|Tile panel with red and blue leaves|白色短叶与红色小花在深蓝色的卷枝之间穿插，底边的一行花头与上方的花纹相接。|Short white leaves and red blossoms alternate among blue scrolls. A row of flower heads along the base echoes the pattern above.',
)
// Pixels below are relative to (195,615) in the full MG_7455 frame.
// Intersect the observed horizontal image coordinate with each shelf plane.
function shelf(k, kind, u, v, rx, ry, tint, words) {
  const r = (((u + 195) * 860) / 2200 - 430) / 562.124
  const c = Math.cos(0.935),
    s = Math.sin(0.935),
    [, z] = cases[k]
  const d = 7.3 - cases[k][0],
    a = (d * (c + r * s)) / (r * c - s)
  const scale = ((a * c - d * s) * 860) / 2200 / 562.124
  observe(
    k,
    a + 1.34 - z,
    u === 414 ? 0.11 : u === 447 ? -0.092 : 0,
    rx * 2 * scale,
    ry * 2 * scale,
    kind,
    [u, v, rx, ry],
    words,
    tint,
  )
}
shelf(
  4,
  'flask',
  868,
  216,
  15,
  52,
  0x824230,
  '棕色长瓶|Tall brown bottle|深棕色器身上可见几道横向的棱线，细颈与直立的瓶腹在肩部相接。|Horizontal ridges encircle the dark brown body. A short shoulder joins its upright sides to the thin neck.',
)
shelf(
  4,
  'bowl',
  981,
  203,
  28,
  18,
  0x61868a,
  '蓝绿色小碗|Small blue-green bowl|碗壁在口沿下方向内弯曲，蓝绿色的器身在下方留出一道较深的窄边。|The sides curve in beneath the mouth. A darker narrow band follows the lower edge of the blue-green body.',
)
shelf(
  4,
  'bowl',
  1067,
  197,
  29,
  18,
  0x527878,
  '深青色圆腹器|Dark teal vessel|青色器腹呈低缓的圆弧。沿着肩部移动的白色光带凸显了这个轮廓。|A low arc defines the teal body. A band of reflected light picks out the curve of the shoulder.',
)
shelf(
  4,
  'long',
  1148,
  191,
  26,
  37,
  0x353143,
  '细颈深色球腹瓶|Dark globular bottle|一段细颈从深色球腹上伸出，瓶肩几乎没有折角。浅色反光在圆弧上聚成小点。|A slender neck rises smoothly from a dark sphere. Reflections gather into bright points on the rounded shoulder.',
)
shelf(
  4,
  'orb',
  1192,
  224,
  19,
  15,
  0x5bb8ac,
  '浅青色小圆瓶|Small pale turquoise bottle|器身近乎球形，底部折向内侧。薄薄的边缘透出比中心更浅的青色。|The almost spherical body curves in at the foot. The edges appear paler than the turquoise centre.',
)
shelf(
  4,
  'cup',
  1287,
  212,
  17,
  17,
  0xb59854,
  '琥珀色小杯|Amber cup|小杯口沿平直，器身向下逐渐变窄，折射的光线使两侧浮现琥珀色的边。|The small cup tapers below its level rim. Refracted light traces amber edges down the sides.',
)
shelf(
  4,
  'vase',
  1350,
  212,
  13,
  17,
  0xa8864a,
  '窄口浅褐瓶|Narrow-mouthed bottle|短颈下方的器身向外展开，接近底部时略微内收，形成轻巧的钟形。|The body widens beneath the short neck and turns in just above the base, forming a delicate bell shape.',
)
shelf(
  4,
  'long',
  1419,
  166,
  20,
  44,
  0xb2ac72,
  '长颈浅色瓶|Pale bottle with a long neck|瓶口向外翻开，细颈向下延伸至低矮的圆腹。颈部一道凸棱在光下格外显眼。|The lip flares above a long neck leading to a low round body. A raised ring on the neck catches the light.',
)
shelf(
  4,
  'cup',
  1452,
  190,
  12,
  21,
  0xd7b469,
  '金色直壁杯|Golden straight-sided cup|杯壁上下一样宽，颜色沿厚实的口沿加深。直线轮廓与身旁圆腹器物形成对照。|The sides remain straight below a heavy golden rim. The vertical outline contrasts with the rounded vessels nearby.',
)
shelf(
  4,
  'long',
  1493,
  160,
  22,
  51,
  0x252363,
  '深蓝长颈瓶|Cobalt blue bottle|细长的瓶颈把小口托在球形腹部之上。瓶底边缘透出的蓝光显出器壁色彩的深浅。|A long narrow neck lifts the mouth above the rounded body. Blue light along the foot reveals variations in colour.',
)
shelf(
  4,
  'bowl',
  1585,
  193,
  26,
  14,
  0xd6963b,
  '黄色敞口碗|Yellow flared bowl|从小底部向上，两侧斜直展开。宽阔的口沿围成一个浅而开敞的空间。|The walls slope out from a small base towards a broad lip enclosing a shallow, open bowl.',
)
shelf(
  5,
  'orb',
  414,
  234,
  30,
  21,
  0x98633a,
  '褐色圆罐|Round brown jar|横向的深色装饰带环绕低矮的器腹，带内浅色的小纹样沿着弧面反复出现。|A dark band encircles the low body. Small light motifs repeat along the curved surface within it.',
)
shelf(
  5,
  'cup',
  447,
  202,
  20,
  38,
  0xc59762,
  '高身浅褐杯|Tall pale brown beaker|杯壁从底部微微向外倾斜，到口沿处展开。浅褐色的器表带有深浅不同的斑纹。|The sides flare gently from the base towards the rim. Pale and darker markings vary the brown surface.',
)
shelf(
  5,
  'bowl',
  514,
  235,
  29,
  17,
  0xe3d1ae,
  '白色小钵|Small pale bowl|宽口下方的器壁向内弯成一条柔和的曲线，在底部形成窄足。|The sides sweep in below the broad lip and end in a narrow foot.',
)
shelf(
  5,
  'long',
  593,
  221,
  19,
  26,
  0xd5a863,
  '扁圆腹小瓶|Small flattened bottle|一根细长的瓶颈从扁圆的浅色器腹上升起，透光的外壁在边缘呈现金黄色。|A thin neck rises from a flattened body. Light passing through the sides gives the edges a golden colour.',
)
shelf(
  6,
  'dish',
  456,
  78,
  42,
  41,
  0xa67b40,
  '金色浅盘|Golden dish|浅盘的宽边围住颜色较深的盘心。边沿一圈细小的凹凸变化在光下连成浅色的弧线。|A broad rim surrounds a darker centre. Tiny variations on the edge catch the light in a pale arc.',
)
shelf(
  6,
  'vase',
  579,
  50,
  17,
  21,
  0xd3b770,
  '敞口短颈壶|Short-necked vessel|较宽的口部接在收窄的肩上，下方的器腹向底部内收。光线集中在腹部最宽的一段。|A wide opening meets a narrower shoulder above a tapering body. Light gathers across its widest section.',
)
export const studyById = (id) => studies.find((w) => w.id === id)
export function studyFixtures(z) {
  const r = studyRoom(z)
  if (!r) return []
  return z === vessels ? [...cases.slice(4), [7.3 + 6.66, 1.22, 0.695, 0.59, 0, 1.025]] : cases.slice(0, 4)
}
export function caseLocal(w, px, pz) {
  const [x, z, , , angle] = w,
    c = Math.cos(angle),
    s = Math.sin(angle)
  return [(px - x) * c - (pz - z) * s, (px - x) * s + (pz - z) * c]
}
export function addStudyCuts(cuts) {
  for (const {
    zone,
    origin: [x, z],
  } of floors)
    for (const spec of studyFixtures(zone)) {
      const [, , w, d, yaw] = spec
      if (Math.abs(Math.sin(2 * yaw)) < 0.001) {
        const turn = Math.abs(yaw) > 1
        cuts.push([x + spec[0], z + spec[1], (turn ? d : w) * 0.5, (turn ? w : d) * 0.5])
      } else {
        const n = Math.ceil(w / 0.12),
          m = Math.ceil(d / 0.12)
        for (let i = 0; i < n; i++)
          for (let j = 0; j < m; j++) {
            const [a, b] = onAxis(spec, w * ((i + 0.5) / n - 0.5), d * ((j + 0.5) / m - 0.5))
            cuts.push([x + a, z + b, (w / n) * 0.5, (d / m) * 0.5])
          }
      }
    }
}
// Block the opaque backboards but keep sight through the clear glass.
export function studySight(p, w) {
  if (w.zone !== p.zone) return false
  if (w.k > 1) return true
  const [a, b] = w.room.origin
  for (const k of [0, 1]) {
    const spec = cases[k]
    const [x, z] = caseLocal(spec, p.x - a, p.z - b),
      [u, v] = caseLocal(spec, w.x - a, w.z - b)
    const t = (z + 0.101) / (z - v)
    if (t > 0 && t < 1 && Math.abs(x + t * (u - x)) < spec[2] / 2 - 0.1) return false
  }
  return true
}
