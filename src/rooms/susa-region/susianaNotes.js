// Background for room 232 only. The texts describe the objects rather
// than the modelling evidence. The latter lives in scripts/caseEvidence.mjs.
const motifs = [
  [
    /纺轮/,
    '纺轮中间的孔用来穿过纺杆。纺杆转动时，轮缘的重量让它保持旋转，细纤维逐渐捻成一股线。',
    'A spindle passed through the central hole. The weight carried around the edge prolonged its spin as loose fibres twisted together into a thread.',
  ],
  [
    /滚印/,
    '圆柱表面的图案沿周身展开。把印章在软泥上滚过一周，原本分散在各面的形象就会连成一幅连续的画面。',
    'The design wraps around the curved surface. One turn of the cylinder in soft clay brings its different sides together as a continuous picture.',
  ],
  [
    /印章/,
    '印面上的细线刻入表面，在泥上压出的图像则向外凸起。印痕与印面上的左右次序恰好相反。',
    'The fine lines cut into the seal stand out in relief in soft clay. Left and right change places between the engraved surface and its impression.',
  ],
  [
    /封泥球|装有筹码的泥球/,
    '苏萨出土的泥球有些内部留有小筹码，外面还压有印记。泥壳和印痕保存了人们核对物品数量的早期方法。',
    'Some clay balls from Susa enclosed small counting tokens. Impressions on the outer shell preserve evidence of early ways of keeping track of goods.',
  ],
  [
    /封泥|封口/,
    '黏土在柔软时能够留下极细的纹路。印章、绳索和容器表面都可能在封泥的不同面上留下痕迹。',
    'Soft clay can retain very fine textures. Different faces of a sealing may carry traces of a seal, the cords or the surface of the container itself.',
  ],
  [
    /记账筹码/,
    '大小和外形各异的筹码可以排成一组，用来记录货物的数量。在苏萨，类似的筹码也曾被封进空心泥球中。',
    'Tokens of different shapes and sizes could be grouped to keep a tally of goods. At Susa, comparable tokens have also been found inside hollow clay envelopes.',
  ],
  [
    /原始埃兰文/,
    '原始埃兰文泥板上，计数的记号常与表示物品的符号成组排列。沿着一组组记号，可以观察书写者怎样划分账目。',
    'On Proto-Elamite tablets, numerical marks often occur in groups with signs for goods. Following these groups reveals how a scribe separated successive entries.',
  ],
  [
    /带印记的泥板/,
    '书写者在柔软的泥面上记下数字或符号，还可以在上面压印图像。符号与印纹的深浅和排列方式各不相同。',
    'A scribe could mark numbers or signs in soft clay and also impress an image on its surface. The signs and the impressions differ in both depth and arrangement.',
  ],
  [
    /泥板/,
    '泥板为早期记账提供了便于携带的书写面。用不同形状的笔端在湿泥上按压，可以留下圆形、长条形和其他记号。',
    'A clay tablet provided a portable surface for early accounts. Styluses with differently shaped tips made round, elongated and other marks in damp clay.',
  ],
  [
    /野山羊纹|盘羊纹/,
    '伊朗高原的画师尤其善于表现弯曲的兽角。角的弧线常常占据比躯干更大的空间，里面还可以容纳细小的几何图案。',
    'Artists of the Iranian plateau gave particular prominence to curving horns. Their sweep often occupies more space than the animal’s body and can enclose smaller geometric designs.',
  ],
  [
    /猎犬纹|涉禽纹/,
    '画师将动物的长腿或躯干化成连续的细线。同一个形象沿器壁反复出现，远看就像一道细窄的花边。',
    'The long legs or slender bodies of the animals are reduced to fine strokes. Repeated around the vessel, their silhouettes form a narrow decorative border.',
  ],
  [
    /三角纹|菱形纹|几何纹|棋盘格纹|人字纹|网格纹/,
    '反复出现的几何单元把器表分成若干区域。顺着深色线条看去，线条之间的空白也会显出另一组形状。',
    'Repeating geometric units divide the surface into fields. Follow the darker strokes and a second set of shapes emerges in the spaces between them.',
  ],
  [
    /鸟形|犬形|野猪形|鱼形/,
    '工匠把动物的姿态浓缩在很小的轮廓中。头部的朝向和身体的弧线让这件小物有了鲜明的动感。',
    'The maker concentrated the pose of an animal into a very small silhouette. The angle of the head and the curve of the body lend movement to its outline.',
  ],
  [
    /垂饰|挂饰|项链|珠饰/,
    '穿孔的方向决定了饰件串起时的朝向。将孔的位置和外轮廓放在一起看，就能想象饰件自然垂下的姿态。',
    'The direction of a perforation determines how an ornament hangs. Its position in relation to the outline helps suggest the attitude of the suspended piece.',
  ],
  [
    /饰针/,
    '细长的针身把视线引向针头。伊朗高原的早期饰针常在这里变化出卷曲、分叉或动物形的装饰。',
    'The slender shaft draws the eye towards the head. Early pins of the Iranian plateau show a variety of curled, branching and animal-shaped terminals.',
  ],
  [
    /雪花石膏/,
    '浅色雪花石膏容易显出细微的曲面起伏。观察亮面与阴影交接的地方，可以看清石料是怎样逐渐转折的。',
    'Pale alabaster brings out subtle changes of curvature. The transition from light to shadow shows where the carved surface changes direction.',
  ],
]
const sites = {
  1444: [
    '苏西亚纳平原位于伊朗西南部。早期村落出土的器物中，制作陶器、纺线和佩戴饰物的痕迹常常一起出现。',
    'The plain of Susiana lies in south-western Iran. Finds from its early villages preserve evidence of pottery making, spinning and personal adornment.',
  ],
  1297: [
    '这件器物出自苏萨卫城高地的墓地。苏萨早期墓葬中有许多彩陶器，常与小件饰物和印章一同随葬。',
    'This object comes from the cemetery on the Acropolis mound at Susa. Early graves there often contained painted pottery alongside small ornaments and seals.',
  ],
  1296: [
    '苏萨的居民使用陶土、石材和金属制作日用器物。从乌鲁克时期到原始埃兰时期，许多器物都借用了动物的形态。',
    'At Susa people fashioned objects for daily life from clay, stone and metal. Animal forms recur across these materials from the Uruk to the Proto-Elamite period.',
  ],
  1394: [
    '锡亚勒克遗址在今天伊朗的卡尚附近。当地层层叠压的聚落遗存，保存了不同时期的日用器物与手工艺品。',
    'Tepe Sialk lies near Kashan in present-day Iran. Successive layers of settlement have preserved everyday objects and craftwork from different periods.',
  ],
  1327: [
    '苏萨的印章、筹码和泥板保存了早期记账活动的痕迹。人们用可以移动的实物和压入泥面的符号记录数量。',
    'Seals, tokens and tablets from Susa preserve traces of early accounting. Both movable objects and signs impressed in clay served to record quantities.',
  ],
}
export function susianaNote(row, title) {
  if (!sites[row.ref]) return
  if (row.ark === 'cl010122790')
    return [
      '杯身上方有一圈细长的涉禽。往下看，四条并行折线在狭长的画面里反复转向。',
      'Long-legged birds form a narrow frieze near the rim. Below them four closely spaced zigzags turn together within a tall panel.',
    ]
  if (/^cl01018198[3-8]$/.test(row.ark))
    return [
      '这件垂饰属于苏萨出土的一串多股项链。黑色片岩隔件把层层珠串分开，小巧的动物形饰件悬在珠串边缘。',
      'This pendant belongs to a multi-strand necklace from Susa. Black schist spacers separate the rows of beads, with small animal pendants suspended along the edge.',
    ]
  const match = motifs.find(([test]) => test.test(title[0]))
  return match ? match.slice(1) : sites[row.ref]
}
