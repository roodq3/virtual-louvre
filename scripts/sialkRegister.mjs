// Rebuild only the maintenance register for the dated Tepe Sialk case.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1394,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const sialk = panels.filter((c) => c.ref === 1394)
const newMatches = {
  154443: '左上缺损的敞口平底钵，前有横向遮挡，按轮廓和口径推定',
  144286: '斜放的大碗，碗内同心纹和碗高口径比',
  144209: '小三角纹盘右侧的列鸟与小平底',
  154446: '鸟纹碗前方，三角形断口与野山羊',
  144229: '右上斜放，器内鸟纹与窄足',
  154449: '外撇的口沿，深色尖端和红色杯身，按轮廓及比例推定',
  142318: '宽肩、折腹和张开的高足，部分遮挡',
  142469: '上宽下窄的蛇纹带，下段被石杯遮住',
  144252: '半透明，腰部浅褐石纹及杯底直径',
  142329: '马科动物及方格，下端左侧缺口',
  142547: '肩部梯形分格，腹棱和收细的圈足',
  142561: '并排的细长人形，底部尖角偏左',
  143942: '红碗，深色网带和鸭列',
  142545: '口沿下卷尾豹，宽腹和高足',
  142994: '网格三角与三个人形，右下角断面',
  142546: '杯口下野山羊的角与棋格，前杯遮挡局部',
  142589: '腹部宽带，下段留白和杯身比例',
  142998: '锯齿在右，斑点豹在左，较单件照顺时针旋转',
  142996: '浅色不规则长方形，两端相向的动物',
  144203: '小椭圆口，竖条纹带，收尖的底',
  154450: '底座左前的长串，前端两颗深色大珠，按串长及珠形推定',
  142588: '左下素面较深的直壁杯和内收底部',
  142883: '底座中央平放深色圆片，左侧被标牌遮挡',
  142614: '低矮粗胎、起伏的斜沿和圈状底',
  142922: '浅色球体，竖槽，前方无开口',
  142610: '素陶宽口锥形杯，底部二次收细',
  152198: '杯后窄颈外撇小红瓶',
}
const fit = {
  144223: '宽度字段 27.5 仅作口沿参考。按馆图最大宽高比和柜照推算最大径 71',
  142547: '以 8.5 为口径参考，最大径按照片比例拟合',
  144232: '以 10.5 为口径参考，最大径按照片比例拟合',
  142322: '直径 7，另计管流伸出长度',
  142883: '镜厚按 1.6 毫米估算',
  154450: '全长 20、最大珠径 1.2，串形和小珠间隔近似',
  154443: '残存深度及弧长按馆图估计',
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
    '实景',
    '实景署名',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
  ],
]
for (const c of sialk) {
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form } = w.shape
    const match = newMatches[w.ark.slice(-6)]
    const update = latest[w.ark]
    const error = '横向约 ±0.2 m'
    lines.push([
      w.ark,
      obj.inv,
      '正面',
      '2020-07-16',
      obj.dims.map((v) => v.join(' ')).join(' / '),
      fit[w.ark.slice(-6)] || '未列尺寸按图拟合',
      ['底座', '下层', '中层', '上层'][tier],
      ...w.mark.slice(0, 2).map((x) => x * 2),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.angle || 0,
      form.turn || 0,
      match || '沿用原照片标记',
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
  new Set(lines.slice(1).map((r) => r[0])).size !== 41 ||
  Object.keys(newMatches).length !== 27 ||
  lookup.size !== 128
)
  throw new Error('Check the Sialk source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-Sialk.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('Sialk gallery, 41 dated positions, 27 additional matches')
