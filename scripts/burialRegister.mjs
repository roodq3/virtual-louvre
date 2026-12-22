// Offline maintenance register. Photo dates refer to individual object views.
// Position and orientation estimates stay out of the public object descriptions.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import { burialShelves } from '../src/rooms/susa/susaBurial.js'
import latest from './caseLocations.json' with { type: 'json' }

const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1272,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const burial = panels.filter((c) => c.ref === 1272)
const dates = { 2016: '2016-07-01', 2017: '2017-05-28' }
const points =
  'https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1205).jpg'

// Keys are primary SB numbers. Left and right are relative to the face in the row.
const marks = {
  13827: '左端大罐，山羊与树木分布在几何分区内',
  5885: '右端大罐，罐肩有两只马科动物',
  13832: '左端大罐旁，后排，卵形器身有三角纹',
  369: '卵形罐前方，山羊低头啃食枝叶',
  3051: '上层最左，颈旁有人形把手',
  6626: '上层中部偏左，银筒形坠悬在鸟纹瓶上方',
  3095: '银饰前方，肩部有一排飞鸟',
  2860: '鸟纹瓶右后方，宽口下有几何纹带',
  3052: '上层最右，浅碗下接中空高足',
  20877: '前排左组靠左，宽身短茎',
  20874: '前排左组靠右，两端收尖，呈杏仁形',
  20876: '前排右组靠左，窄身短茎，四件中最短',
  20875: '前排右组靠右，细长，长 5.2 cm',
  2839: '台面左侧，双山羊纹，右侧为八针',
  2840: '台面右侧，展开双翅的鸟与猎人',
  13992: '两罐之间左起第一，蓝色球头下有小孔',
  9388: '左起第二，双角神灵立于针端',
  13111: '左起第三，指状宽头，八针中最长',
  15061: '左起第四，细杆末端锤平卷起',
  13993: '左起第五，青金石珠头',
  13994: '左起第六，灰色大理石圆片头',
  13110: '左起第七，带纵棱的圆珠下有银托',
  14212: '八针最右，八棱长杆，长 25 cm',
  6814: '右端大罐前，左起第一，带脊套筒，2016 年平放，2017 年立架',
  12202: '套筒斧右侧，三角长刃，长 36.6 cm',
  6810: '长匕首右侧，两凿中较长者，单面刃',
  10773: '长凿右侧，刃部外扩',
  10765: '宽刃凿右侧，平头扁斧',
  12199: '扁斧右侧，三角形短刃，旁侧另一刃未配号',
  11838: '顶层左侧，赭色碗，直径 14 cm',
  4098: '顶层两碗之间，羊首朝左',
  11849: '顶层右侧，抛光碗，口径较大',
  2865: '中层左侧，长流向左斜伸',
  14264: '中层中央，悬挂在双锥形小瓶上方',
  13830: '项链下方，双锥形，绘长腿鸟',
  13831: '中层最右，带足方形滤器',
  376: '下层左侧，条纹壶的流口向右',
  13828: '带流壶右侧，水鸟与鱼纹，矮托上',
  5693: '两件小陶罐之间靠前，开口扭绞耳环',
  2842: '下层最右，野山羊与棕榈叶纹',
  2744: '台面左后，管状杖头带突刺与折线纹',
  6809: '杖头右侧竖置，左侧为套筒，右侧斜刃',
  10206: '杖头与斧前方，横置的小匕首',
  14353: '双尖矛头左起第一，最短，茎末略宽',
  14319: '左起第二，肩角向外张开',
  14355: '左起第三，直茎近全长一半',
  14347: '左起第四，开叉最深，凹口底部呈弧形',
  14373: '双尖矛头最右，器身渐收，短茎',
  9389: '双尖矛头右侧，锥形套内有四件工具',
  14340: '锥形套右侧，三角形残片宽边有三齿',
  14001: '三齿饰件右侧，红玉髓珠头缠铜丝',
  11383: '后排横放，三杆黏连在套内',
  11382: '红玉髓饰针右侧，折弯，青金石珠下包金',
  11373: '台面最右，圆镜与燕尾柄，柄向右',
  15557: '底层左侧，大罐前方的弧列铜钉，按一条档案',
  11213: '底层最左，圈足折腹，三件金属器中最高',
  12687: '圈足器右侧、铜钉左侧，圆腹圆底',
  12649: '铜钉右侧，折腹，底缘有一圈凸棱',
  3064: '底层紧靠台座右侧，小瓶带人形把手',
  2857: '人形把手小瓶右侧，三只小罐连成一体',
}
const fit = {
  2839: '高 38 cm。馆方宽 14 cm 的量取部位待核，腹宽据照片外廓估计',
  2840: '径 34 cm。纵深按台面与相邻器物拟合',
  6626: '馆方两项高度只对应局部。悬挂范围按照片推算',
  14264: '馆方高 18.5、长 42 cm。建模尺寸为悬挂时的外廓',
  15557: '馆方尺寸为单件。陈列范围取整组，间隔与方向按图推算',
  11838: '以高和直径定标。原档厚度 6 cm 未作为碗壁厚度',
  11382: '馆方高 13.3 cm。陈列范围按折弯后的形状拟合',
  14212: '馆方宽 1 cm。针杆断面按图估计',
  6809: '高 11.5、长 17.1 cm。套筒外径由图推算',
  2857: '以三联器整体宽度定标，纵深按图推算',
}
const levels = [
  ['底层', '中央台面', '上层玻璃板'],
  ['底层', '中央台面', '下层玻璃板', '中层玻璃板', '顶层玻璃板'],
]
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
    '陈列姿态',
    '垂直轴旋转角度',
    '本批核对特征',
    '实景',
    '实景署名',
    '另一面照片',
    '同面全景',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
    '柜体宽m',
    '柜体高m',
    '柜体深m',
    '层板高m',
    '抬高m',
    '补充近照',
  ],
]
const pending = new Set(['cl010174470', 'cl010176939', 'cl010120432'])
const seen = new Set()
const numbers = new Set()
if (lookup.size !== 63 || burial.length !== 2 || !burial.some((c) => c.back) || !burial.some((c) => !c.back))
  throw new Error('Check Susa burial case membership and faces')
for (const c of burial) {
  const side = Number(c.back)
  const other = burial.find((q) => q.back !== c.back)
  if (c.items.length !== (c.back ? 31 : 29)) throw new Error('Check Susa burial case counts')
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form, radians } = w.shape
    const { no, lift = 0 } = form
    const { year, source, credit, imageWidth, imageHeight, group } = w.detail
    const update = latest[w.ark]
    const shelf = burialShelves[side][tier]
    const [x, y] = w.mark
    if (
      seen.has(w.ark) ||
      numbers.has(no) ||
      !marks[no] ||
      obj?.inv.split(' / ')[0] !== 'SB ' + no ||
      !dates[year] ||
      !source ||
      !credit ||
      !update?.date ||
      !update.location ||
      !(x >= 0 && x <= 1100 && y >= 0 && y <= imageHeight && imageWidth > 0) ||
      !levels[side][tier] ||
      Math.abs(shelf + lift - at[1]) > 1e-6
    )
      throw new Error('Check source, SB number and coordinates for ' + w.ark)
    seen.add(w.ark)
    numbers.add(no)
    const pose = [6626, 14264].includes(no)
      ? '悬挂'
      : group === 5 || group === 6 || group === 11 || group === 12 || no === 10206
        ? '平放'
        : no === 15557
          ? '成组排列'
          : lift
            ? '立架'
            : '正置'
    const note =
      group === 5
        ? '八针取 2016 年平放状态，2017 年照片中已改挂。'
        : group === 11
          ? '展签按材质分组，单件顺序按 1205 近照与馆图比对推断。'
          : [12649, 12687].includes(no)
            ? '铜器次序按器形比对，仍待近景确认。'
            : ''
    lines.push([
      w.ark,
      obj.inv,
      c.back ? '南面' : '北面',
      dates[year],
      obj.dims.map((v) => v.join(' ')).join(' / '),
      fit[no] || '未列尺寸按图拟合',
      levels[side][tier],
      ...[x, y].map((v) => Math.round((v * imageWidth) / 1100)),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      pose,
      +((radians * 180) / Math.PI).toFixed(2),
      marks[no],
      source,
      credit,
      other.source,
      c.source,
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
      update.date,
      update.location,
      note + '横向约 ±0.12 m，高度 ±0.10 m，纵深 ±0.14 m。柜体、支架及姿态按照片推算。',
      c.width,
      c.height,
      c.depth,
      shelf,
      lift,
      group === 11 ? points : '',
    ])
  }
}
if (Object.keys(marks).length !== seen.size || entries.some((r) => seen.has(r.ark) === pending.has(r.ark)))
  throw new Error('Check unresolved Susa burial objects')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-SusaBurial.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('SusaBurial gallery, 60 dated positions, 51 additional matches')
