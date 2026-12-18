// Rebuild only the maintenance register for the Susa accounting case.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1327,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const accounts = panels.filter((c) => c.ref === 1327)
const details = {
  176885: [
    '大泥板，横贯中部的拼缝与右下缺角',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1027).jpg',
    '对照局部照片',
  ],
  180117: [
    '灰色石板，右下角缺失，左上缘倾斜',
    'https://commons.wikimedia.org/wiki/File:Tablette,_SB_6310_(1028).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  187531: [
    '深色大板右侧的小矩形泥板，长宽比与相邻次序',
    'https://commons.wikimedia.org/wiki/File:Tablette_%C3%A9conomique,_SB_15200_(1029).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  179921: [
    '两块大型刻记板之间浅色泥板，下缘断口',
    'https://commons.wikimedia.org/wiki/File:Tablette,_SB_6410_(1030).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  180160: [
    '横排刻记与阶梯状断边',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_comptabilit%C3%A9,_SB_6353_(1031).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176030: [
    '两块方板中左件，上部一孔。长高字段与正面不符，按柜照拟合',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_scellement,_SB_1973_BIS_%26_SB_1975_BIS_(1032).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176034: [
    '圆角方板中央两处深凹，档案高度与图不符',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_scellement,_SB_1973_BIS_%26_SB_1975_BIS_(1032).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  122878: [
    '左上双记号，方形板，位于多孔板左',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  180096: [
    '左缘纵向排列的六处凹痕',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  176371: [
    '近方形小板，边缘三处凹痕',
    'https://commons.wikimedia.org/wiki/File:Tablette_et_bulle_de_scellement,_SB_2316_%26_SB_2125_(1034).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176193: [
    '斜向断面与小件成对，右件高2.9宽2.2厚1.7厘米',
    'https://commons.wikimedia.org/wiki/File:Tablette_et_bulle_de_scellement,_SB_2316_%26_SB_2125_(1034).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176100: [
    '相邻深色残片中较大者，下端斜断与登梯者',
    'https://commons.wikimedia.org/wiki/File:Scellements,_SB_2027_%26_SB_2141_(1036).jpg',
    '对照局部照片',
  ],
  176209: [
    '较小深色残片，右尖左宽，取馆图左侧俯身者，与前一件同印',
    'https://commons.wikimedia.org/wiki/File:Scellements,_SB_2027_%26_SB_2141_(1036).jpg',
    '对照局部照片',
  ],
  122751: [
    '中央横棱，左边平直、右下尖角',
    'https://commons.wikimedia.org/wiki/File:Scellements,_SB_2148_%26_SB_4851_(1037).jpg',
    '对照局部照片',
  ],
  180176: [
    '左端三个深凹、左缘下端突出，按1027与1089更正原标记',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1089).jpg',
    '对照局部照片',
  ],
  177104: [
    '两个相邻凹点与下部织机条纹，长67毫米',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_comptabilit%C3%A9_de_Suse_(1038).jpg',
    '对照局部照片',
  ],
  176314: [
    '右端第一件深色残片，肩部小突起和右下角',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  176123: [
    '上缘斜向浅色，左侧圆角与右尖吻合',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  180194: [
    '左端长板，底边较短，断缘向右上方延伸',
    'https://commons.wikimedia.org/wiki/File:Tablette,_SB_6412_(1061).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  179898: [
    '右侧斜缺和中线开裂，左端第二件',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_6387_(1060).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  178629: [
    '左上直角、右下小缺与下一块穿孔泥板配列',
    'https://commons.wikimedia.org/wiki/File:Tablette_proto-%C3%A9lamite,_SB_4849_(1059).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  178622: [
    '上缘凸起与左侧穿孔',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_4842_(1058).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  177091: [
    '两块短板中居左者，宽厚比例与图中次序推定',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_22630_(1055).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  178627: [
    '紧靠大断板左侧，小板横放，馆藏长高按横向',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_4847_(1054).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  180196: [
    '倒转，左上角缺口、右侧凸缘及横向拼线',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_6414_(1053).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  187497: [
    '三期泥板最右端，右侧竖直和密排符号',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_15166_(1052).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176019: [
    '大开口封泥球，下方成组立体筹码，需复核两球次序',
    'https://commons.wikimedia.org/wiki/File:Bulle-enveloppe_et_calculus,_SB_1967_(1048).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  175963: [
    '较小泥球下方有扁平和小圆筹码，需复核两球次序',
    'https://commons.wikimedia.org/wiki/File:Bulle_de_scellement_et_calculus,_SB_1932_(1046).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  175928: [
    '大球位于带筹码泥球的左侧，按尺寸及邻接关系推定',
    'https://commons.wikimedia.org/wiki/File:Bulle_de_scellement,_SB_1926_(1043).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  175929: [
    '其下有七枚筹码的封泥球，形状与邻件相对次序',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1042).jpg',
    '对照局部照片',
  ],
  178724: [
    '边缘厚实的圆形印纹及左向角兽',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1042).jpg',
    '对照局部照片',
  ],
  175536: [
    '最右浅色圆形凸面，直径和石色推定',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  179982: [
    '粉色大理石印，副印纹板在左',
    'https://commons.wikimedia.org/wiki/File:Sceau_cylindre,_SB_6166_(1062).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176715: [
    '绿石短柱与山羊纹印板',
    'https://commons.wikimedia.org/wiki/File:Sceau_cylindre,_SB_2675_(1063).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  128017: [
    '黑色沥青印，公牛纹横展开',
    'https://commons.wikimedia.org/wiki/File:Sceau_cylindre,_SB_1484_(1064).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  180230: [
    '左侧第一枚浅色短印，长度次序需复查',
    'https://commons.wikimedia.org/wiki/File:Sceau_cylindre,_SB_6449_(1065).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176389: [
    '右侧第二枚较长的白印，长度次序需复查',
    'https://commons.wikimedia.org/wiki/File:Sceau_cylindre,_SB_2336_(1066).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176014: [
    '盘状宽封口，直径12.8厘米，残长另记7.6',
    'https://commons.wikimedia.org/wiki/File:Bouchon_de_vase_scellement,_SB_1965_bis_(1073).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176004: [
    '宽封口相邻的较小瓶塞，下段收束，上沿外翻',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  176240: [
    '浅色下尖上宽的残片，尺寸与轮廓推定',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  180118: [
    '横置，人物纹椭圆长体',
    'https://commons.wikimedia.org/wiki/File:Bulle_de_scellement,_SB_6311_(1074).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  122873: [
    '左端圆弧与右端小凸角，深色',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_6291_(1075).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  175984: [
    '较宽的深色横椭圆，两端不对称，次序需复核',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  175931: [
    '两端收尖的纺锤状泥球',
    'https://commons.wikimedia.org/wiki/File:Bulle_de_scellement,_SB_1948_BIS_(1076).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  179137: [
    '长轴倾向右上，印纹直径2.5厘米',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1077).jpg',
    '对照局部照片',
  ],
  175365: [
    '带两只鹰的极小圆形印记，单独前置',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1077).jpg',
    '对照局部照片',
  ],
  180562: [
    '环形断片，双梳纹，宽度依照片估算',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1077).jpg',
    '对照局部照片',
  ],
  190172: [
    '底座首块宽大泥板，符号紧密与相邻次序推定',
    'https://commons.wikimedia.org/wiki/File:Tablette_proto-%C3%A9lamite,_SB_19517_(1088).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  189753: [
    '左侧第二块宽板，上排与下排方向不同，次序需复核',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_comptabilit%C3%A9,_SB_19162_(1087).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  177103: [
    '横置长方形，前排居中，三行刻记',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_comptabilit%C3%A9,_SB_3047_(1084).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  180195: [
    '较高的近方板，右缘不规则，后排',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_6413_(1083).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  178628: [
    '前排小板，双涡纹浅色印面',
    'https://commons.wikimedia.org/wiki/File:Tablette_de_scellement,_SB_4848_(1082).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176042: [
    '长条形黑色泥板残片，封泥左侧',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  178721: [
    '浅色封泥的上缘凸起',
    'https://commons.wikimedia.org/wiki/File:Scellement,_SB_4840_(1079).jpg',
    '同号或同组图像索引，未作为独立确认',
  ],
  176129: [
    '最右侧单独陈列，下端呈台阶状',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1090).jpg',
    '对照局部照片',
  ],
  178631: [
    '右侧第10号板，左为SB2148。上部两孔、下部狮与鸟相间，结合另一面照片',
    'https://commons.wikimedia.org/wiki/File:Scellements,_SB_2148_%26_SB_4851_(1037).jpg',
    '对照局部照片',
  ],
  178713: [
    '第13号，舟内屈膝兽与两侧人形，双支架',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1089).jpg',
    '对照局部照片',
  ],
  178718: [
    '第23号，双白印右侧。上缘破损和翼兽、羚羊展签',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1089).jpg',
    '对照局部照片',
  ],
  178722: [
    '第24号双印，山羊和植物展签。长轴横向',
    'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_232,_display_case_5_(1089).jpg',
    '对照局部照片',
  ],
  196096: [
    '第25号，左上斜断和右端拼线，树木分隔公牛。55乘72毫米',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_comptabilit%C3%A9_de_Suse_(1069).jpg',
    '对照局部照片',
  ],
  122891: [
    '第26号，中央裂缝，右端圆缺和相向双牛',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_comptabilit%C3%A9_de_Suse_(1069).jpg',
    '对照局部照片',
  ],
  187409: [
    '第27号，右上穿孔、三角形裂线与内收长边',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_comptabilit%C3%A9_de_Suse_(1069).jpg',
    '对照局部照片',
  ],
  178716: [
    '第28号，回首盘羊和右下尖角，左边上宽下窄',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_comptabilit%C3%A9_de_Suse_(1070).jpg',
    '对照局部照片',
  ],
  122767: [
    '第29号，接缝贯穿中央，横向短板',
    'https://commons.wikimedia.org/wiki/File:Tablettes_de_comptabilit%C3%A9_de_Suse_(1070).jpg',
    '对照局部照片',
  ],
  176254: [
    '第22号尖顶残片，左缘直立，右下斜断，罐塞旁',
    'https://commons.wikimedia.org/wiki/File:Bulles_de_scellement_de_Suse_(1071).jpg',
    '对照局部照片',
  ],
}
const reused = new Set([176885, 180160, 176014, 176042, 178721, 180176])
const fit = {
  176030: '方形实物与档案高2.4、长8.2字段存在冲突。宽高按实景和正面图推算，需复核',
  176034: '实测长5.7厘米，厚2.1厘米，正面按比例估算高5.5厘米，与3厘米字段有别',
  176193: '尺寸取大件，小件另按高2.9、宽2.2、厚1.7厘米',
  196096: '馆方以毫米记录长高，换算为5.5和7.2厘米。未列厚度',
  177104: '馆方长度67毫米换算为6.7厘米',
  176014: '高度与直径取馆方标记，残长另列，朝向估算',
  175365: '印面直径对应高与宽，深度对应器高',
  175536: '印面直径对应高与宽，深度对应器高',
  180118: '长轴横放',
  179137: '长轴斜放，正面外接框按器长、宽取值',
  180562: '直径按印纹计，器宽与厚从正面比例推算',
}
const lines = [
  [
    'ARK',
    '馆藏号',
    '柜面',
    '拍摄日期',
    '馆方测量字段',
    '尺寸推算说明',
    '层位',
    '照片横坐标px',
    '照片纵坐标px',
    '建模高度cm',
    '建模最大宽cm',
    '深度cm',
    '左右m',
    '支承面高m',
    '距该面玻璃m',
    '前倾角度',
    '图面逆时针角度',
    '本批核对特征',
    '补充图片',
    '核对方式',
    '记录分类',
    '实景',
    '实景署名',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
  ],
]
for (const c of accounts) {
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form } = w.shape
    const [match, related, status] = details[w.ark.slice(-6)]
    const update = latest[w.ark]
    const error = '横向约 ±0.2 m'
    lines.push([
      w.ark,
      obj.inv,
      '正面',
      '2020-07-16',
      obj.dims.map((v) => v.join(' ')).join(' / '),
      fit[w.ark.slice(-6)] || (obj.dims.length === 0 ? '未列实测值，整体按照片比例近似' : '未列尺寸按图拟合'),
      form.wall ? '上部背板' : ['底座', '下层', '中层', '上层'][tier],
      ...w.mark.slice(0, 2).map((x) => x * 2),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.angle || 0,
      form.turn || 0,
      match,
      related,
      status,
      w.ark === 'cl010180176'
        ? '照片定位转立体并更正位置'
        : reused.has(Number(w.ark.slice(-6)))
          ? '原照片定位转立体'
          : '新增位置',
      c.source,
      c.credit,
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
      update.date,
      update.location,
      error + '，高度 ±0.2 m，纵深 ±0.25 m。姿态、支架和缺失厚度为推算。',
    ])
  }
}
if (
  new Set(lines.slice(1).map((r) => r[0])).size !== 65 ||
  Object.keys(details).length - reused.size !== 59 ||
  lookup.size !== 100
)
  throw new Error('Check the SusaAccounts source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-SusaAccounts.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('SusaAccounts gallery, 65 dated positions, 59 additional matches')
