// Rebuild only the maintenance register for the Susiana plain case.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1444,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const plain = panels.filter((c) => c.ref === 1444)
const newMatches = {
  189991: '左侧燧石刃，宽平端与收尖底端。三片次序据长宽比推定，需复查',
  189993: '三刃中最长、斜端的刃片居中。次序需复查',
  189992: '右侧较短的浅色刃片。次序需复查',
  190009: '上层左端的浅色小陶片，深色下缘。图案受反光影响，暂据轮廓推定',
  179649: '圆底锥形器左侧，石灰岩圆身与收腰处',
  178735: '锥形器右侧台架，前突的吻部与深色弓背，需复查',
  189990: '上层最右侧第二个小架，宽度及两端突起，需复查',
  187917: '最左陶片三角底角与交叉网带之间的留白',
  189996: '三段深色横带和右高左低的斜断口',
  175276: '橙黄色不规则陶印，竖向并排印章中左侧一枚',
  175265: '红砂岩扁圆轮廓与大小，反光处不推定印面朝向',
  182121: '圆腹开口与花斑，较大沥青锤头左侧',
  190008: '黑色钟形轮廓，上窄下宽，孔口朝上',
  187914: '锤头右侧浅色棋格长条，门纹与右端耳部',
  190005: '小口沿、肩上穿耳与几何纹圆腹',
  190004: '宽口短底与扇形斜线，折腹罐右侧',
  189997: '平行带小碗左边，素陶带不规则边缘与6厘米高度',
  190001: '石锄上下两色，窄端深色沥青',
  180222: '三条长腿与顶端横线，14.4厘米杯高，对应SB 5882',
  182120: '朝右，深色条纹、两对短腿',
  182119: '朝左，肩与臀部宽带，与条纹动物相对',
  189995: '窄长暗色断片，锯齿刻纹和左下浅色斜边',
  189989: '两排三角形与左下凸角',
  189987: '右短搁板第二组最左，正面六齿星形',
  189998: '较高的截锥侧面与向外展开的深色带，需复查',
  189999: '并排较低的侧面，中央凸起与波形边缘，需复查',
  190000: '最右侧正面朝前的大纺轮，深色放射纹',
}
const fit = {
  175276: '印面直径按5.7厘米，厚度1.9厘米，按缺损推算存宽',
  175265: '正面两径3.1和3.9厘米，厚度估计',
  189990: '长2.5厘米、高1.3厘米，厚度估计',
  179683: '只公布高度，宽度及厚度据图近似',
  177186: '碗径37厘米，内面图旋转180度，托架角度估算',
  189994: '盘身尺寸和流口按图拟合，开口侧向按展柜照',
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
for (const c of plain) {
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
      fit[w.ark.slice(-6)] || (obj.dims.length === 0 ? '未列实测值，整体按照片比例近似' : '未列尺寸按图拟合'),
      form.wall ? '上部背板' : ['底座', '下层', '中层', '上层'][tier],
      ...w.mark.slice(0, 2).map((x) => x * 2),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.angle || 0,
      w.ark === 'cl010177186' ? 180 : form.turn || 0,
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
  new Set(lines.slice(1).map((r) => r[0])).size !== 39 ||
  Object.keys(newMatches).length !== 27 ||
  lookup.size !== 44
)
  throw new Error('Check the SusianaPlain source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-SusianaPlain.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('SusianaPlain gallery, 39 dated positions, 27 additional matches')
