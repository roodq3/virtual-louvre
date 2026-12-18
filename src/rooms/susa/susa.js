import data from './susa.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'

const text = [
  [
    '脚踏四名败者的立像',
    'Standing figure above four fallen enemies',
    '衣摆斜斜地绕向身后，边缘刻出一排细密的流苏。双脚下的石座上，四个身体沿着弧面横卧。站立者可能是阿卡德国王玛尼什图苏。',
    'A fringed border runs diagonally around the drapery. Below the bare feet, four fallen figures follow the curve of the base. The standing figure may represent Manishtushu, king of Akkad.',
  ],
  [
    '刻有双语铭文的狮首石台',
    'Table with a lion’s head and a bilingual inscription',
    '石台的一角向外探出一颗小小的狮头。沿着狮头旁的平面细看，可以辨出成行的刻痕。铭文分别用线形埃兰文字和记录阿卡德语的楔形文字写成。',
    'A small lion’s head projects from one corner of this stone table. Rows of signs run across the surface beside it. One text is in Linear Elamite and the other in Akkadian written in cuneiform.',
  ],
  [
    '纳伦迪女神坐像',
    'Seated goddess Narundi',
    '女神双手举在胸前，裙摆上一层层毛簇垂到脚踝上方。绕到宝座后面，可以看见两只直立的狮子分列在竖框之中。宝座两侧也雕着狮子。',
    'Narundi raises her hands to her chest. Rows of woolly tufts fall to just above her ankles. On the back of her throne, two upright lions occupy separate panels. More lions appear on the sides.',
  ],
  [
    '王者坐像残部',
    'Lower part of a seated king',
    '石座侧面和衣缘都刻有铭文。宽厚的衣褶从膝部垂下，双足从下摆和石座之间露出。这尊出土于苏萨的坐像可能表现的是国王普祖尔·因舒希纳克。',
    'Inscriptions cover the side of the seat and the edge of the robe. The heavy garment falls from the knees, leaving the feet visible below the hem. This figure from Susa may portray King Puzur-Inshushinak.',
  ],
  [
    '守护狮 · 回卷的长尾',
    'Guardian lion with curling tail',
    '前爪平放在地，狮头却高高扬起。从侧面看，一条尾巴绕着臀部转折，又顺着后腿卷了回来。石匠用几道深浅不同的凹槽分出并拢的趾爪。',
    'The lion rests on its forepaws but holds its head high. A long tail follows the curve of the rump and doubles back along a hind leg. Grooves of varying depth separate the toes of the paired paws.',
  ],
  [
    '守护狮 · 张开的口',
    'Guardian lion with open jaws',
    '狮子的上唇向上翻起，张开的嘴里露出牙齿。它与同组的另一头卧狮背上各有一个圆孔。从上方看，孔口落在鬃毛与隆起的后躯之间。',
    'The raised upper lip reveals teeth in the open mouth. Like its companion, this reclining lion has a circular opening in its back. Seen from above, the opening lies between the mane and the raised haunches.',
  ],
  [
    '刻有奠基图的穿孔石',
    'Perforated stone with a foundation scene',
    '一位神祇在张口的狮子面前把奠基钉打入地下，旁边还有守护女神拉玛。沿着石面向上看，成行的铭文上方盘绕着一条蛇，蛇身刻满菱形鳞片。',
    'A deity drives a foundation peg into the earth before the open jaws of a lion. The protective goddess Lama also appears in the scene. Above the rows of signs, a serpent coils across the stone, its body covered in diamond-shaped scales.',
  ],
  [
    '盘蛇穿孔石',
    'Perforated stone with a coiled serpent',
    '圆石顶端的蛇盘成一圈，蛇头伏在身体上。紧贴蛇身的一道弧形铭文刻有普祖尔·因舒希纳克的名字。浅浅的刻线顺着石头本来的曲面延伸。',
    'A serpent coils across the crown of the rounded stone, resting its head on its body. An inscription follows the curve of the coils and names Puzur-Inshushinak. The fine incisions follow the natural contours of the stone.',
  ],
]
// Origin on the axis of the south window. Positive X is west, positive Z north.
// Each block: centre X,Z, width, depth, top, bearing, extra slab height (metres).
export const blocks = [
  [-2.06, -4.16, 1.07, 1.03, 0.55, 0.32, 0],
  [0, 0.08, 1.05, 1.5, 0.43, 0, 0],
  [0, -1.19, 1.05, 1.04, 0.635, 0, 0],
  [2.06, -4.16, 1.07, 1.03, 0.55, -0.32, 0],
  [-1.05, 0.08, 1.05, 1.5, 0.43, 0, 0.104],
  [1.05, 0.08, 1.05, 1.5, 0.43, 0, 0.111],
  [-4.42, -2.1, 1.2, 1.02, 0.535, 1.16, 0.086],
  [4.42, -2.1, 1.2, 1.02, 0.535, -1.16, 0],
]
export const centre = [680.1 * unit, 159.56 * unit]
const zone = findRoom(231, 0)
export const susa = data.map((entry, i) => {
  const [tx, tz, , , top, bearing, step] = blocks[i]
  const x = centre[0] - tx,
    z = centre[1] - tz,
    y = top + step + entry.height / 2
  const angle = Math.PI + bearing,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const [a, b] = [
    [-1.65, -2.28],
    [0, 1.99],
    [0.475, 1.23],
    [1.83, -2.37],
    [-2.08, 1.84],
    [2.08, 1.84],
    [-2.93, -1.37],
    [2.93, -1.37],
  ][i]
  const dx = tx - a,
    dz = tz - b
  const date =
    i === 0
      ? ['公元前 2269–2255 年', '2269–2255 BC']
      : i === 7
        ? ['约公元前 2100 年', 'c. 2100 BC']
        : ['约公元前 2120–2100 年', 'c. 2120–2100 BC']
  const [zh, en, cn, eng] = text[i]
  return {
    ...entry,
    zone,
    x,
    y,
    z,
    angle,
    nx,
    nz,
    susa: true,
    wall: 'susa' + i,
    fw: entry.width,
    fh: entry.height,
    radius: Math.max(entry.width, entry.depth) / 2,
    view: [x + dx, z + dz, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
    title: [zh, en],
    description: [cn, eng],
    date,
    artist: i ? ['古埃兰 · 苏萨', 'Elam · Susa'] : ['阿卡德时期 · 苏萨', 'Akkadian period · Susa'],
    medium: ['石灰岩', 'Limestone'],
  }
})
