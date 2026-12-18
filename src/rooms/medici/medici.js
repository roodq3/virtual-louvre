import records from './rubens.json' with { type: 'json' }
import { unit, findRoom } from '../../core/palace.js'
// Louvre Galerie Médicis, historical installation. The paired openings frame the
// Apotheosis at the south end. See the two opposite views listed in SOURCES.md.
const scenes = [
  [
    '命运三女神纺织王后的命运',
    'The Destiny of Marie de’ Medici',
    '三位命运女神拉出生命之线。鲁本斯以神话场景开启王后的一生。',
    'Three Fates draw out a thread of life. Rubens begins the queen’s biography with a scene from mythology.',
  ],
  [
    '王后诞生于佛罗伦萨',
    'The Birth of the Queen in Florence',
    '新生的玛丽被光芒笼罩。画家将 1575 年的诞生描绘成诸神守护的时刻。',
    'The infant Marie glows in the centre. The gods watch over her birth in Florence in 1575.',
  ],
  [
    '王后的教育',
    'The Education of the Queen',
    '密涅瓦、墨丘利和阿波罗环绕年轻的玛丽，分别暗示智慧、口才和艺术。',
    'Minerva, Mercury and Apollo surround the young Marie, suggesting wisdom, eloquence and the arts.',
  ],
  [
    '亨利四世接到玛丽的肖像',
    'Henry IV Receives Marie’s Portrait',
    '小爱神举起未来王后的肖像。国王的目光将一幅画中画变成婚姻故事的开端。',
    'Cupid helps hold up the portrait of the future queen. The king’s gaze turns this painting within a painting into the beginning of a marriage.',
  ],
  [
    '王后的代理婚礼',
    'The Wedding by Proxy',
    '婚礼在佛罗伦萨举行，玛丽的叔父代表远在法国的亨利四世为她戴上婚戒。',
    'At the Florentine ceremony, Marie’s uncle stands in for the absent Henry IV as the ring is placed on her finger.',
  ],
  [
    '王后在马赛登陆',
    'The Landing at Marseilles',
    '沿着红色舷梯往下看，海中翻涌的水神与上方庄重的迎接仪式形成呼应。',
    'Below the red gangway, sea deities surge through the waves beneath the formal reception on land.',
  ],
  [
    '王后抵达里昂',
    'The Meeting at Lyon',
    '玛丽与亨利在云端化身朱诺与朱庇特，脚下是用来指代里昂城的狮子。',
    'Marie and Henry appear in the clouds as Juno and Jupiter. Lions below evoke the city of Lyon.',
  ],
  [
    '王太子诞生',
    'The Birth of the Dauphin',
    '玛丽疲惫地靠在坐垫上，未来的路易十三被抱到她面前。红色帷幔将两人连在一起。',
    'Marie rests against cushions as the future Louis XIII is presented to her. A red curtain links the two figures.',
  ],
  [
    '国王出征前的安排',
    'Henry IV Entrusts the Regency to Marie',
    '国王在出征前将象征治国责任的宝球交给玛丽。孩子站在父母之间。',
    'Before leaving on campaign, Henry hands Marie the orb of authority. Their child stands between his parents.',
  ],
  [
    '王后在圣但尼加冕',
    'The Coronation at Saint-Denis',
    '玛丽跪在教堂中央。宽阔的横幅容纳了见证 1610 年加冕礼的众多宫廷人物。',
    'Marie kneels at the centre of the abbey. The broad format accommodates the court gathered for the coronation of 1610.',
  ],
  [
    '亨利四世升天与王后摄政',
    'The Apotheosis of Henry IV and the Proclamation of the Regency',
    '画家把两个时刻并置。左侧诸神托举逝去的国王，右侧法兰西向玛丽交付权力。',
    'The gods carry the dead king upwards on the left. On the right, the figure of France offers Marie the regency.',
  ],
  [
    '众神会议',
    'The Council of the Gods',
    '在横跨天空的群像中，鲁本斯借奥林匹斯诸神的集会表现对和平的期望。',
    'An assembly of Olympian gods stretches across the sky. The allegory expresses the hope for peace during the regency.',
  ],
  [
    '攻取于利希',
    'The Capture of Jülich',
    '玛丽身着甲胄骑在白马上，身后的战场与头顶的胜利象征共同塑造统帅形象。',
    'Marie rides a white horse in armour. The distant battlefield and the figure above cast her as a victorious commander.',
  ],
  [
    '法国与西班牙公主的交换',
    'The Exchange of the Princesses',
    '两位公主在边界河畔相遇。她们的手势将两桩王室婚姻联结在一起。',
    'The princesses meet at the river marking the border. Their gestures bring the two dynastic marriages into one scene.',
  ],
  [
    '摄政时期的幸福',
    'The Felicity of the Regency',
    '手持权杖的王后居于画面上方。象征丰饶和艺术的人物环绕着她。',
    'The queen holds a sceptre above a gathering of figures associated with abundance and the arts.',
  ],
  [
    '路易十三成年',
    'Louis XIII Comes of Age',
    '国家被描绘成一艘大船。玛丽将船舵交给成年的国王，划桨者使船保持前行。',
    'France takes the form of a ship. Marie passes the helm to the young king while the rowers keep the vessel moving.',
  ],
  [
    '王后逃离布卢瓦城堡',
    'The Flight from Blois',
    '在夜色中，王后被引向前方迎接她的人群。光线沿衣裙和手臂标出逃离的路线。',
    'In the darkness the queen is guided towards a waiting group. Light on sleeves and robes traces the route of her escape.',
  ],
  [
    '昂古莱姆条约',
    'The Treaty of Angoulême',
    '携带橄榄枝的使者前来商谈。鲁本斯通过人物间的视线和手势呈现和谈的紧张感。',
    'An envoy brings an olive branch. Gestures and exchanged glances convey the uncertainty of the negotiations.',
  ],
  [
    '昂热议和',
    'The Conclusion of Peace at Angers',
    '玛丽向象征和平的建筑走去。她身后的骚动表现走向和解时仍有的阻力。',
    'Marie moves towards a temple of peace. The turmoil behind her suggests the resistance to reconciliation.',
  ],
  [
    '王后与儿子和解',
    'The Reconciliation of Marie and Her Son',
    '母子在云端重新相聚。脚下落败的怪物象征使双方失和的力量。',
    'Mother and son reunite above the clouds. The defeated creature beneath them symbolises the forces that had divided them.',
  ],
  [
    '真理的胜利',
    'The Triumph of Truth',
    '时间将真理从阴影中托起。上方母子相对，狭长的画幅与开篇的命运女神遥相呼应。',
    'Time raises Truth out of shadow. Mother and son face each other above, in a narrow composition that echoes the opening scene.',
  ],
  [
    '奥地利的约安娜',
    'Joanna of Austria',
    '玛丽的母亲身着华贵的宫廷礼服。她的肖像与丈夫的画像隔着女儿的寓意肖像相望。',
    'Marie’s mother appears in court dress. Her portrait faces that of her husband across the allegorical likeness of their daughter.',
  ],
  [
    '胜利女王玛丽·德·美第奇',
    'Marie de’ Medici as a Triumphant Queen',
    '玛丽身披甲胄，头顶是环绕着花冠的飞翔人物。鲁本斯将王后塑造成掌握胜利的女神。',
    'Armoured Marie stands beneath flying figures with a garland. Rubens presents the queen as a triumphant goddess.',
  ],
  [
    '托斯卡纳大公弗朗切斯科一世',
    'Francesco I, Grand Duke of Tuscany',
    '披着白色皮毛的托斯卡纳大公是玛丽的父亲。端墙上的家族肖像将王后的权力与她的佛罗伦萨出身相连。',
    'Marie’s father wears a mantle trimmed with white fur. The family portraits on this end wall connect the queen’s authority to her Florentine lineage.',
  ],
]
const zone = findRoom(801)
export const cycle = records.map((w, i) => {
  const [cn, en, zh, eng] = scenes[i]
  const east = i <= 9
  const portrait = i >= 21
  const narrow = i === 0 || i === 20 || portrait
  const end = i === 10
  const angle = narrow ? 0 : end ? Math.PI : east ? -Math.PI / 2 : Math.PI / 2
  const x =
    unit *
    (portrait ? 533 + (i - 22) * 2.86 : narrow ? (east ? 542 : 524) : end ? 533 : east ? 545.84 : 520.36)
  const step = east ? i - 1 : 19 - i
  const z = narrow
    ? 92.02 * unit
    : end
      ? 143.42 * unit
      : 91.76 * unit + (step < 8 ? 1.79 + step * 3.222 : 29.752)
  const y = portrait ? 4.01 : 3.06,
    nx = Math.sin(angle),
    nz = Math.cos(angle)
  const distance = end ? 6.2 : w.width > 5 ? 6.5 : 5.85
  return {
    ...w,
    zone,
    wall: 'medici' + angle,
    s: narrow || end ? x : z,
    x,
    z,
    y,
    angle,
    nx,
    nz,
    fw: w.width + 0.132,
    fh: w.height + 0.132,
    artist: ['彼得·保罗·鲁本斯', 'Peter Paul Rubens'],
    title: [cn, en],
    description: [zh, eng],
    date: ['1622–1625', '1622–1625'],
    medium: ['布面油画', 'Oil on canvas'],
    view: [x + distance * nx, z + distance * nz, angle, Math.atan2(y - 1.65, distance)],
  }
})
