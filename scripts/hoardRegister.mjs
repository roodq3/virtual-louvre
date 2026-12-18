// Rebuild only the maintenance register for the dated hoard case.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1298,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const hoard = panels.filter((c) => c.ref === 1298)
const marks = {
  0: '独立浅色高台，竖波纹罐身，碗盖另列',
  1: '北面背板最下，四把扁斧中最长',
  2: '扁斧组倒数第二把，梯形',
  3: '左搁板后排右侧，刃朝左',
  4: '左搁板后排中间，厚刃与短套筒',
  5: '左搁板前排右侧，套筒残破',
  6: '左搁板后排左端，四锛中最短',
  7: '北面背板扁斧组上方，刃宽超过 5 cm',
  8: '北面背板扁斧组第二把，窄刃',
  9: '中央玻璃板上方横挂，左侧平刃',
  10: '中央玻璃板上方横挂，锯片在匕首右边',
  11: '背板两把长匕首中较短的一把',
  12: '竖立，取馆方合照左起第三把的刀身',
  13: '中央玻璃板最右，弯刃',
  14: '开口镯前下，双层叠合的刃',
  15: '后排短凿，靠细长杆',
  16: '螺旋镯后方，双尖',
  17: '小匕首左侧，柄茎呈锥形',
  18: '南面下板前排，带流罐前',
  19: '镜柄朝上，位于背板横放匕首上方',
  20: '南面下层最左前方',
  21: '南面背板，宽刃铜铲',
  22: '南面背板，长柄向上，滤盘下凹',
  23: '南面下层最左后方',
  24: '背板两把长匕首中较长的一把',
  25: '南面下层后排，管流朝左',
  26: '南面右板最右，较矮',
  27: '南面下层第二列后排，直口',
  28: '南面右板左起第二，颈部偏矮',
  29: '南面右板左起第三，高颈',
  30: '短锛前，套筒脱落，横放',
  31: '南面下层右端，口径 16 cm 的承托盘',
  32: '置于 31 号盘内，按可见沿口区分',
  33: '南面右板最左，宽颈',
  34: '浅碟，套放托盘左边',
  35: '南面背板右端，有两处悬挂孔',
  37: '南面下层第二列前排，边缘缺损',
  38: '中段锯片下，器壁压扁',
  40: '四只指环右后侧，敞口',
  41: '中央玻璃板后排，细杆横贯',
  42: '四圈手镯，双尖器前方',
  43: '上层，束腰形器',
  44: '上层，瓶形，位于束腰形器左侧',
  45: '上层左起第九，红褐纹',
  46: '上层左起第八，浅纹',
  47: '上层最右，宽口',
  48: '小碟组最右，较宽',
  49: '小碟组左起第四，尖底',
  50: '上层右起第二，金黄色条纹',
  51: '小碟组左起第二，窄沿',
  52: '小碟组左起第三，折棱',
  53: '上层最左，绿色斑痕',
  54: '石筹右下方，保留釉面及断边',
  55: '南面后排右，人物与羚羊',
  56: '南面后排左，公牛与狮',
  57: '南面前排右，几何纹',
  58: '南面后排中，树旁人物',
  59: '南面前排左，双层构图',
  60: '南面前排中，交狮与猎物',
  61: '三只细环和一只扭纹环，按一条档案',
  62: '金珠之间的蛙形坠，和 63 共用项链弧线',
  63: '沿蛙形坠两边串排',
  64: '十三枚石筹同置于一块浅托板',
  65: '下层偏右，直径最大，带裂隙',
  66: '下层左侧，黄斑',
  67: '下层最右，粗糙表面',
  68: '下层左起第二，靠前，直径较小',
  69: '倒扣作盖，覆盖罐颈',
}
const fit = {
  0: '馆方高 51、直径 26。按现场照外廓拟合罐身高 40.5、腹径 31.8。带盖总高约 50.9，尺寸口径待核',
  69: '倒置陶碗高 15、口径 25.5。遮住罐颈约 4.6',
  54: '残片高 5.6、宽 6。推算斜置后高度约 4.4，曲率按器壁拟合',
  61: '尺寸为四环陈列范围，分别按各环直径缩放',
  62: '局部照片推断方向和厚度',
  63: '无单列尺寸。金珠大小、数量与间隔按照片近似',
  64: '一组十三枚。尺寸为整组陈列范围，单件按图拟合',
  30: '套筒断片按正面轮廓横放，厚度估计',
  22: '滤孔数量和孔径简化',
  35: '悬挂小孔直径估计',
  42: '直径 4.6，线径 0.4。螺距按四圈拟合',
  31: '浅碗底部藏于托盘，套置深度推算',
  32: '伸入托盘约 0.9，按展照露出的边缘拟合',
  65: '按直径与照片拟合锭形，质量不作尺寸',
  66: '按直径与照片拟合锭形，质量不作尺寸',
  67: '按直径与照片拟合锭形，质量不作尺寸',
  68: '按直径与照片拟合锭形，质量不作尺寸',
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
    '2017 年对照',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
  ],
]
for (const c of hoard) {
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form } = w.shape
    const match = marks[form.no]
    const update = latest[w.ark]
    const error = '横向约 ±0.12 m'
    lines.push([
      w.ark,
      obj.inv,
      c.back ? '南面' : '北面',
      '2016-07-01',
      obj.dims.map((v) => v.join(' ')).join(' / '),
      fit[form.no] || '未列尺寸按图拟合',
      (c.back
        ? ['下层铜碗', '右侧短板', '滚印与印纹', '背板']
        : ['铜锭', '铜锛', '中央玻璃板', '背板', '高台', '上层'])[tier],
      ...w.mark.slice(0, 2).map((x) => Math.round((x * w.detail.imageWidth) / 1100)),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.hoard === 'laid' ? -90 : form.no === 54 ? -44.7 : 0,
      form.yaw || 0,
      match,
      w.detail.source,
      w.detail.credit,
      hoard.find((q) => q !== c).source,
      'https://commons.wikimedia.org/wiki/File:Display_2_room_231-P5280650.jpg',
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
      update.date,
      update.location,
      error + '，高度 ±0.10 m，纵深 ±0.14 m。姿态、支架和缺失厚度为推算。',
    ])
  }
}
if (
  new Set(lines.slice(1).map((r) => r[0])).size !== 68 ||
  Object.keys(marks).length !== 68 ||
  lookup.size !== 70 ||
  lines.slice(1).some((r) => !r[17])
)
  throw new Error('Check the SusaHoard source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-SusaHoard.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('SusaHoard gallery, 68 dated positions, 63 additional matches')
