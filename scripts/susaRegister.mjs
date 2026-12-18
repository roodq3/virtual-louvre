// Rebuild only the maintenance register for the two photographed faces.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1297,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const island = panels.filter((c) => c.ref === 1297)
const newMatches = {
  122774: '并行蛇身与点列，2016 年左上，比较 V4 MET',
  122773: '折线之间的展翅鹰与十字圆心',
  190012: '弧线内的三角形人物，右侧细线与下缘缺口',
  122851: '连续锯齿和上下三角带',
  122803: '红胎，扁圆穿耳小罐',
  122780: '鼓腹棱线，外翻口与折腹分格翼纹',
  122741: '梳状放射纹和钵心十字',
  122785: '短杯的上下菱形纹与成组人字带',
  122844: '卷角内人字格与四组棋盘三角形',
  122813: '上部十字及下部竖向窄格内套叠人字纹',
  122843: '长竖格中的野山羊头及十字纹，参看 2023 年东侧照片',
  122812: '细长颈、折肩和尖底三脚托架',
  122747: '两条卧犬间的密折线',
  122742: '高杯圆角内的环状植物纹与细颈鸟带',
  122776: '短直壁与尖端相接的成组套三角',
  122823: '深色小石杯旁白色细锥形石器',
  190011: '底层最左端的半圆提梁',
  122777: '淡紫交叠菱形和网格，参看东侧照片中大杯北侧',
  122835: '铜绿、展宽的刃与扁平矩形轮廓',
  122845: '体表深色斑点和盘角，参看西侧照片',
}
const lines = [
  [
    'ARK',
    '馆藏号',
    '柜面',
    '拍摄日期',
    '层位',
    '照片横坐标px',
    '照片纵坐标px',
    '器高cm',
    '直径或宽cm',
    '深度cm',
    '左右m',
    '支承面高m',
    '距该面玻璃m',
    '前倾角度',
    '本批核对特征',
    '实景',
    '实景署名',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
  ],
]
for (const c of island) {
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form } = w.shape
    const match = newMatches[w.ark.slice(-6)]
    const update = latest[w.ark]
    const error = w.ark === 'cl010122777' ? '横向约 ±0.35 m' : '横向约 ±0.2 m'
    lines.push([
      w.ark,
      obj.inv,
      c.back ? '北' : '南',
      c.back ? '2020-07-16' : '2016-07-01',
      ['底座', '中层', '上层'][tier],
      ...w.mark.slice(0, 2).map((x) => x * 2),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.angle || 0,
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
  new Set(lines.slice(1).map((r) => r[0])).size !== 42 ||
  Object.keys(newMatches).length !== 20 ||
  lookup.size !== 93
)
  throw new Error('Check the Susa I source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-Susa-I.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('Susa I gallery, 42 dated positions, 20 additional matches')
