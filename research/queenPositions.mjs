// Recalculate from the same anchors that the renderer and visitor controls use.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { queen610, queen610Photos, axis, rear } from '../src/rooms/queen610/queen610.js'
const notes = [
  ['正中斗柜', '两枚卷曲拉手、狩猎画，区别于右柜的连续椭圆开光'],
  ['中央柜面', '黑色表盘、网格和花丛下的两尊卧像'],
  ['左瓶', '成对高耳与束足', '配对'],
  ['右瓶', '成对高耳与束足', '配对'],
  ['左高台', '多臂瓷烛台与人像', '配对'],
  ['右高台', '多臂瓷烛台与人像', '配对'],
  ['右壁灯', '外臂高，内臂低，与单件照比对', '配对'],
  ['左壁灯', '高低灯臂，馆图取右半人物', '配对'],
  ['下排左托架', '春，花篮与垂下的手臂', '组内推定'],
  ['上排左托架', '冬，厚披风', '组内推定'],
  ['上排右托架', '秋，头上举臂', '组内推定'],
  ['下排右托架', '夏，粉红披衣', '组内推定'],
  ['前排右侧', '深色瓷面和弯足，位于浅色桌左侧'],
  ['前排右侧', '浅色顶与下层托板。2014 年在左，随 2018 年画面'],
  ['左后方', '弧形轮廓和花鸟开光，视野左缘有遮挡', '局部推定'],
  ['左侧', '藤背、浅色框和座面，2014 年可见', '局部推定'],
  ['右侧斗柜', '椭圆金饰圈内山水、两侧花饰，与 OA 10456 不同'],
  ['右侧墙壁', '白盘、上方狄安娜和下垂金饰'],
  ['壁钟左侧', '三枝花形灯臂，灯盘一高两低', '配对'],
  ['壁钟右侧', '三枝花形灯臂，外端被照片边界截断', '配对'],
  ['壁钟下左托架', '两个人物相向，蓝衣与粉红裙'],
  ['壁钟下右托架', '横向琴身和右端坐像'],
  ['右柜左后', '黄衣与白马，2014 年在小桌上，随 2018 年画面'],
  ['右柜右后', '枝叶与树下两人'],
  ['右柜正中', '红色长方盘、两端墨盂及人物手中的伞'],
  ['右柜左前', '金色扁足、瓷像与双灯臂', '配对'],
  ['右柜右前', '金色扁足、瓷像与双灯臂', '配对'],
  ['斗柜右脚前', '竖起的黑毛和卷曲尾巴。2025 年 6 月列在 622 厅，复核记录列在 610 厅'],
]
assert.equal(queen610.length, notes.length)
const rows = [
  [
    '编号',
    'ARK',
    '馆藏号',
    '陈列部位',
    '照片判读',
    '关系',
    '中心右向米',
    '中心离背墙米',
    '底标高米',
    '水平相对角度',
    '第一依据',
    '水平百分比',
    '垂直百分比',
    '馆方记录',
  ],
]
for (const [i, w] of queen610.entries()) {
  const [part, why, confidence = '特征比对'] = notes[i]
  const plate = queen610Photos[w.wall === 'left' || w.id === 2248 ? 0 : 1]
  const pin = plate[4].find(([id]) => id === w.id)
  assert.ok(pin, w.inv)
  rows.push([
    w.id,
    w.ark,
    w.inv,
    part,
    why,
    confidence,
    (axis - w.s).toFixed(3),
    (rear - w.t).toFixed(3),
    w.foot.toFixed(3),
    (((w.angle - Math.PI) * 180) / Math.PI).toFixed(2),
    plate[3],
    ...pin.slice(1),
    'https://collections.louvre.fr/ark:/53355/' + w.ark,
  ])
}
const file = fileURLToPath(new URL('./610-placement.csv', import.meta.url))
const csv =
  '\uFEFF' +
  rows.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
if (process.argv.includes('--write')) writeFileSync(file, csv)
assert.equal(readFileSync(file, 'utf8'), csv)
console.log('610. All 28 models linked to a dated reference point and an accession.')
