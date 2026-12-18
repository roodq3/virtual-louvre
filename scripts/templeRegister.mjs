// Rebuild only the maintenance register for the dated temple offerings case.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1367,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const temple = panels.filter((c) => c.ref === 1367)
const marks = {
  174508: '左侧单独高台，怀抱幼兽，朝左，角度推算',
  127983: '黑色短台上的深色长发头像',
  127999: '深色双孔环连方座，后排',
  174500: '2017 年在八字环前，2016 年对照照中在中层。采用 2017 年摆法',
  174503: '立杆上的小头像，鼻部朝右',
  174507: '最高的立像。底部台座到头顶约 50 厘米，比例控制',
  174801: '小型无首合掌像。原先与 SB 78 投影重叠',
  174502: '无头、右前矮座，位于 SB 76 前方',
  179456: '鱼杯左侧，狭长角状轮廓。两片贝壳按 2017 年形状与尺寸推断',
  179455: '牛形贝片右侧，矩形窄片，位置推断',
  174536: '鱼口朝左，右端有断面，鱼眼旁有鳃纹',
  174533: '圆形短吻，支架略高于鱼杯',
  181856: '中层右端小胸像，背板可见图签',
  174469: '左上方，题签为头尾相对的狮和山羊',
  174464: '右上方，四鹰与方格状花纹。下方圆孔浮雕 SB 41 记在 3 号柜',
  174465: '左侧鹰纹，上下两片断口相接',
  174471: '中间不规则断面，上方留竖线，右高左低',
  174467: '右侧横板，下沿残缺',
  176516: '左侧滚印。高 38 毫米，鹰与鹿的印纹在左侧',
  176525: '右侧较长的滚印印纹，白色圆筒在印纹右侧',
  181881: '前方左端立杆上的蓝色展翅小鹰',
  188039: '最大的卷饰和八枚小卷饰共一号，前排排列按两年照片综合推测',
  180340: '滚印右边半圆红色泥块，封泥另有 4 厘米高度记录',
  174515: '较高、胡须下有支柱的石头像',
  179457: '右前缘小马，位置以 2017 照为主',
  174538: '2016 年狮首正朝观众，2017 年向侧方转动',
  192663: '底部横卧，前肩穿孔。以 56 厘米长度核对柜宽',
  174499: '背面左端高托架，无头，双手相接',
  174501: '按 2016 年角度从南面观看，北面可见 SB 398 遮住身体，头部露出',
  127946: '左端深色器皿残片，在较小圆筒形器后侧',
  127947: '左端前方小残片，底部有绳索纹',
  179512: '白色贝形灯，两端展开，独立支架',
  127940: '中间矮杯，双线口沿，实景看见器底',
  182144: '最左蛇头，位于羊纹片的后方',
  181859: '羊纹器壁在前，残断的边缘呈三角形',
  127945: '右端，低矮宽口，有鹰纹',
  186393: '南面单独搁板上有褐色人形的陶片。正面照用于确认柜体',
  127993: '七件中第一件。上部较粗，前侧有牛，支座透明',
  127994: '第二件。口沿下方有弯曲的植物枝条',
  127721: '第三件。狮子和山羊分层，台面有承座',
  127997: '紧邻三件小底座，大口在上，口沿有缺口。以 1271 照确定顺序',
  127996: '最后三件中的左端，野山羊，局部断面',
  127998: '倒数第二件，小型矮座，卧姿野山羊',
  127992: '最右端细长柱体，人物列队',
}
const supplement = {
  174508: '1297',
  127983: '1302',
  127999: '1302',
  174500: '1302',
  174503: '1302',
  174507: '1302',
  174801: '1298',
  174502: '1298',
  179456: '1297',
  179455: '1297',
  174536: '1297',
  174533: '1297',
  181856: '1298',
  174469: '1298',
  174464: '1298',
  174465: '1298',
  174471: '1298',
  174467: '1298',
  176516: '1301',
  176525: '1301',
  181881: '1301',
  188039: '1301',
  180340: '1301',
  174515: '1301',
  179457: '1301',
  174538: '1301',
  192663: '1297',
  174499: '1254',
  174501: '1253',
  127946: '1253',
  127947: '1253',
  179512: '1253',
  127940: '1253',
  182144: '1278',
  181859: '1278',
  127945: '1278',
  186393: '1297',
  127993: '1288',
  127994: '1288',
  127721: '1288',
  127997: '1295',
  127996: '1295',
  127998: '1295',
  127992: '1295',
}
const images = {
  1288: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1288).jpg',
  1295: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1295).jpg',
  1278: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1278).jpg',
  1301: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1301).jpg',
  1302: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1302).jpg',
  1254: 'https://commons.wikimedia.org/wiki/File:Orant_au_mains_jointes,_SB_76_(1254).jpg',
  1253: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1253).jpg',
  1298: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1298).jpg',
  1297: 'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1297).jpg',
}
const fit = {
  188039: '馆方记最大件。其余八枚尺寸、排列及截面按图估计。',
  180340: '残片长度 12、高度 6、宽度 7，另记高度 4',
  174508: '模型记录转向之前的尺寸',
  127945: '口径 7.5，残存器壁前后跨度按照片估算',
  127946: '口径 8.5，残存器壁前后跨度按照片估算',
  127947: '口径 5.8，残存器壁前后跨度按照片估算',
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
    '垂直轴旋转角度',
    '本批核对特征',
    '实景',
    '实景署名',
    '另一面照片',
    '局部对照或展签',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
  ],
]
for (const c of temple) {
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form } = w.shape
    const match = marks[w.ark.slice(-6)]
    const update = latest[w.ark]
    const error = '横向约 ±0.12 m'
    lines.push([
      w.ark,
      obj.inv,
      c.back ? '南面' : '北面',
      c.back ? '2016-07-01' : '2017-05-28',
      obj.dims.map((v) => v.join(' ')).join(' / '),
      fit[w.ark.slice(-6)] || '未列尺寸按图拟合',
      (c.back
        ? ['底座', '长搁板', '短板右', '短板左', '上层']
        : ['底座', '下层左', '下层右', '短板', '背板', '上层', '独立高台'])[tier],
      ...w.mark.slice(0, 2).map((x) => Math.round((x * (c.back ? 1430 : 2200)) / 1100)),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.flat ? -90 : 0,
      form.yaw || 0,
      match || '沿用原照片标记',
      c.source,
      c.credit,
      temple.find((q) => q !== c).source,
      images[supplement[w.ark.slice(-6)]] || '',
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
      update.date,
      update.location,
      error + '，高度 ±0.10 m，纵深 ±0.14 m。姿态、支架和缺失厚度为推算。',
    ])
  }
}
if (
  new Set(lines.slice(1).map((r) => r[0])).size !== 44 ||
  Object.keys(marks).length !== 44 ||
  lookup.size !== 47
)
  throw new Error('Check the SusaTemple source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-SusaTemple.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('SusaTemple gallery, 44 dated positions, 31 additional matches')
