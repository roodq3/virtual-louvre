// Recalculate from the same anchors that the renderer and visitor controls use.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { oeben, oebenPhotos, axis, rear } from '../src/rooms/oeben/oeben.js'
const notes = [
  ['后墙中央', '粉色石面、四条弯腿、横撑上的天鹅与童子', '特征比对'],
  ['中央长桌上', '泉水女神斜倚在高低不同的山石间，右侧有一株树', '特征比对'],
  ['泉水女神两侧', '螺旋灯柱、童子和不对称的足', '组内次序未定'],
  ['泉水女神两侧', '螺旋灯柱、童子和不对称的足', '组内次序未定'],
  ['后墙正中', '白盘、花枝和底端的贝壳，顶部被裁切', '特征比对'],
  ['壁灯与挂钟下方', '托架向下收成两条交叉的尾巴', '组内次序未定'],
  ['壁灯与挂钟下方', '托架向下收成两条交叉的尾巴', '组内次序未定'],
  ['两座托架上', '浅绿色瓷身、深金色支座与花形钮盖', '组内次序未定'],
  ['两座托架上', '浅绿色瓷身、深金色支座与花形钮盖', '组内次序未定'],
  ['挂钟两侧', '托花枝的五臂壁灯', '组内次序未定'],
  ['挂钟两侧', '托花枝的五臂壁灯', '组内次序未定'],
  ['中央长桌右边', '一张只有两层抽屉的狭长曲腿桌', '特征比对'],
  ['针线桌上', '白瓷碗两旁各有一件小像，下方为暗色托盘', '特征比对'],
  ['左前桌', '第 11 张馆图的菱形锁孔、深色叶片与贴腿铜饰，桌上有 OA 6502', '特征比对'],
  ['左前桌上', '有花纹的椭圆托盘上置四只瓷盂', '特征比对'],
  ['右前方机关桌', '第 3 至 7 张图的黑漆阅读架、菱格和桌面花篮', '特征比对'],
  ['中央柜前地面', '两件炉具从斜角相互遮挡，无法分辨单件边缘', '组内次序未定'],
  ['中央柜前地面', '两件炉具从斜角相互遮挡，无法分辨单件边缘', '组内次序未定'],
  ['左后墙', '小柜立于桌面后缘，前方翻下写字面', '特征比对'],
  ['左后桌柜顶', '两条长槽一高一低，侧壁呈阶梯形', '特征比对'],
  ['最左侧转角', '上方开门后可见两列各三只抽屉', '特征比对'],
  ['立式柜顶', '白瓷双耳瓶，瓶身凸起的花果与绿色耳部', '组内次序未定'],
  ['立式柜顶', '白瓷双耳瓶，瓶身凸起的花果与绿色耳部', '组内次序未定'],
  ['右侧墙前', '柜子顶部升起露出隔层，前面的抽屉已展开', '特征比对'],
  ['勃艮第式桌上', '深绿色瓷狮背上伸出两个金色烛座', '特征比对'],
  ['最右侧墙上', '中央椭圆画面、红帷幔、落花与交叉丰饶角', '特征比对'],
]
assert.equal(oeben.length, notes.length)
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
for (const [i, w] of oeben.entries()) {
  const [part, why, confidence = '特征比对'] = notes[i]
  const plate = oebenPhotos[w.id === 2297 ? 1 : 0]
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
const file = fileURLToPath(new URL('./611-placement.csv', import.meta.url))
const csv =
  '\uFEFF' +
  rows.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
if (process.argv.includes('--write')) writeFileSync(file, csv)
assert.equal(readFileSync(file, 'utf8'), csv)
console.log('611. All 26 models linked to a dated reference point and an accession.')
