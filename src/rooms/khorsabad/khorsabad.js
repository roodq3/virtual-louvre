import { unit } from '../../core/palace.js'
import records from './khorsabad.json' with { type: 'json' }
const subjects = {
  400: [
    '摩苏尔帕夏参观科尔萨巴德发掘现场',
    'The Pasha of Mosul Visiting the Excavations at Khorsabad',
    '远看像是一片平静的荒原，近处的探沟却让古代宫门重新露出地面。法国建筑师费利克斯·托马参加过科尔萨巴德的考古工作，在画中用地表的人群衬托埋在地下的遗迹。',
    'From a distance the site looks like a quiet plain. A trench in the foreground reveals a monumental gateway. Félix Thomas, an architect who worked at Khorsabad, used the small figures above ground to show the scale of the buried remains.',
  ],
  402: [
    '人首翼牛拉玛苏',
    'Human-headed winged bull (Lamassu)',
    '这种守护神立在萨尔贡二世的宫门旁。正面看，两条前腿并列不动。从侧面看，四条腿似乎正在迈步。雕刻家用五条腿在同一块石料上安排了两种视角。',
    'This guardian stood beside a gateway in Sargon II’s palace. From the front the two forelegs stand still. From the side four legs take a stride. To make both views convincing, the sculptor carved five legs in all.',
  ],
  403: [
    '怀抱雄狮的英雄',
    'Hero grasping a lion',
    '高逾五米的卷发英雄把狮子夹在臂弯里。英雄正面朝向观众，狮子的头却转向一侧。仔细观察手腕的螺旋形手镯和胡须排列整齐的卷纹。',
    'The curly-haired hero stands over five metres tall and holds a lion in the crook of one arm. His face looks straight ahead while the lion’s turns to the side. Look for the spiral bracelets and the ordered curls of the beard.',
  ],
  404: [
    '手持提桶的有翼神灵',
    'Winged spirit carrying a bucket',
    '戴角冠的神灵一手提桶，另一手举起锥形物。这样的祝福形象常出现在亚述宫殿的墙面。羽翼、衣纹和首饰的细部都以很浅的起伏表现。',
    'A winged spirit in a horned headdress carries a bucket and raises a cone. Such figures of blessing recurred on Assyrian palace walls. The feathers, folds and jewellery are worked in shallow relief.',
  ],
  405: [
    '萨尔贡二世与侍从',
    'Sargon II and an attendant',
    '国王与侍从相向而立。两人都留着长须，国王头戴高冠、手执权杖。冠饰与衣袍上的细节让观众在相似的侧面轮廓中分辨人物的身份。',
    'The king faces a bearded attendant. The tall headdress and sceptre identify Sargon II. Small differences in the headgear and robes distinguish two figures carved in closely related profile poses.',
  ],
  406: [
    '抬凳的侍从',
    'Attendants carrying a stool',
    '两名没有胡须的侍从抬着一张凳子。细看他们的手指如何搭在横杆上。连续排列的衣摆和脚步，使宫廷日常事务在长长的石壁上形成行列。',
    'Two clean-shaven attendants carry a stool. Notice how their fingers rest against the rails. Repeated hems and footsteps turn the everyday business of the court into a procession across the stone wall.',
  ],
  407: [
    '搬运带轮座椅的侍从',
    'Attendants carrying a wheeled chair',
    '抬架的长杆横过侍从的肩头，右侧露出带辐条的车轮。座椅的动物装饰、衣缘流苏和佩饰都在细密的刻线中保留下来。',
    'A long pole crosses the shoulders of the bearers, with a spoked wheel visible at the right. Fine carving preserves the animal ornaments of the chair, the fringes on the robes and the attendants’ accessories.',
  ],
  408: [
    '运送雪松木',
    'Transporting cedar logs',
    '人们合力搬运长木料，山坡上的队伍上下错落。画面没有采用单一的透视消失点，雕刻家把不同地点的活动分布在石板的不同高度。',
    'Rows of men carry long timbers across mountainous terrain. The sculptor arranged events at different heights on the slab so that activities in several places can be seen at once.',
  ],
}
// Level 0 plan units. Each entry gives centre, quarter-turn from south,
// lower edge in metres and the observer position on the plan.
const locations = {
  // West side, two gates between three sculpture groups, south to north.
  417: [645.64, 135.46, 1, 0.11, 653.47, 134.27],
  416: [645.98, 130.69, 1, 0.1, 654.17, 129.2],
  403: [645.72, 123.11, 1, 0.1, 656.31, 122.72],
  459: [646.09, 117.52, 1, 0.1, 656.91, 116.25],
  460: [646.01, 103.91, 1, 0.1, 654.57, 104.52],
  // Long sides run along the gate. Visitors see the two heads looking west.
  402: [664.05, 111.14, 0, 0.06, 652.4, 112.86],
  414: [664.07, 114.74, 2, 0.06, 652.7, 112.56],
  405: [660.91, 108.49, -1, 0.11, 654.26, 108.56],
  429: [661.22, 116.11, -1, 0.09, 655.35, 116.12],
  407: [661.35, 118.97, -1, 0.095, 655.33, 118.97],
  438: [661.47, 122.76, -1, 0.11, 655.51, 122.77],
  437: [661.6, 126.24, -1, 0.13, 655.84, 126.24],
  406: [661.72, 129.37, -1, 0.08, 655.72, 129.37],
  433: [661.83, 132.14, -1, 0.08, 655.83, 132.14],
  // Timber transport frieze, left to right from the court.
  444: [654.0, 102.66, 0, 0.11, 654, 108.79],
  443: [657.72, 102.66, 0, 0.12, 657.72, 108.83],
  442: [662.71, 102.66, 0, 0.1, 663.35, 108.36],
  408: [667.6, 102.66, 0, 0.1, 667.6, 108.76],
  // Blessing spirit, attendants and archer.
  421: [651.14, 136.65, 2, 0.13, 651.11, 130.23],
  430: [654.96, 136.65, 2, 0.12, 654.96, 130.14],
  431: [658.11, 136.65, 2, 0.12, 658.13, 130.09],
  // Behind the arch. Two adjacent walls meet above the stone altar.
  447: [663.94, 116.91, 0, 1.98, 664.56, 120.54],
  455: [665.12, 116.91, 0, 1.94, 665.1, 120.69],
  411: [666.42, 116.91, 0, 1.84, 666.8, 120.59],
  446: [667.66, 116.91, 0, 1.98, 667.98, 120.51],
  456: [663.62, 117.91, 1, 1.94, 667.55, 118.21],
  412: [663.67, 118.97, 1, 1.93, 668.04, 119.72],
  415: [663.71, 120.07, 1, 1.86, 667.57, 120.1],
  451: [663.77, 121.51, 1, 1.83, 667.41, 121.52],
  457: [663.81, 122.91, 1, 1.95, 667.33, 122.91],
  450: [665.89, 118.61, 0, 0.22, 665.89, 121.93],
}
function courtPosition(w) {
  if (!locations[w.id]) return {}
  const [px, pz, turn, base, sx, sz] = locations[w.id],
    angle = (turn * Math.PI) / 2,
    y = base + w.height / 2
  const dx = (sx - px) * unit,
    dz = (sz - pz) * unit
  return {
    court: true,
    x: px * unit,
    z: pz * unit,
    y,
    angle,
    nx: Math.sin(angle),
    nz: Math.cos(angle),
    fw: w.width,
    fh: w.height,
    wall: 'court' + w.id,
    view: [sx * unit, sz * unit, Math.atan2(dx, dz), Math.atan2(y - 1.65, Math.hypot(dx, dz))],
  }
}
export const khorsabad = records.map((w) => {
  const [a, b, c, d] = subjects[w.id] || [...w.title, ...w.description]
  const cast = [459, 460].includes(w.id)
  const material = cast
    ? ['石膏翻模', 'Plaster cast']
    : w.id === 450
      ? ['石材', 'Stone']
      : ['石膏质雪花石膏浮雕', 'Gypsum alabaster relief']
  const painter = w.id === 400
  return {
    ...w,
    ...courtPosition(w),
    facts: [
      painter ? ['费利克斯·托马', 'Félix Thomas'] : ['新亚述帝国，科尔萨巴德', 'Neo-Assyrian, Khorsabad'],
      painter ? '1863' : ['公元前 721–705 年', '721–705 BC'],
      a,
      b,
      c,
      d,
      painter ? ['布面油画', 'Oil on canvas'] : material,
    ],
  }
})
