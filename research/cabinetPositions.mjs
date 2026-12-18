// Recalculate from the same anchors that the renderer and visitor controls use.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { cabinet613, cabinet613Photos, floor613 } from '../src/rooms/cabinet613/cabinet613.js'
// Keep the original photo readings separate from the later mirror evidence.
const notes = new Map([
  ['cl010060085', ['天花', '灰蓝角饰与白地花环，第二张只露出一角', '特征比对']],
  ['cl010098850', ['中央斜放', '黑皮桌面、波形束腰、金色镶边与四角铜饰', '特征比对']],
  ['cl010099881', ['天文学家下方的靠墙桌', '双耳小黑器，2019 年有透明罩', '特征比对']],
  ['cl010100956', ['壁炉台左端', '三枝灯座，下部有盘曲装饰，左右成员顺序不明', '组内待核']],
  ['cl010103538', ['壁炉膛内', '镜框照片炉膛左半的竖边和卷叶纹与单件图相近，人物和右半纹饰在暗处', '候选']],
  ['cl010103562', ['东侧壁炉', '转折横梁、双腿和石纹，馆照可见完整正面', '特征比对']],
  ['cl010103626', ['主桌后偏右', '小桌窄面有三格金边，边角几近直角', '特征比对']],
  ['cl010104595', ['红柜顶部左侧', '一对圆腹黑漆香炉，左右顺序不明', '组内待核']],
  ['cl010107208', ['东墙壁炉上方', '镂雕的上冠与白色直框，镜中能见对墙挂毯', '特征比对']],
  ['cl010112787', ['炉前', '花形冠与织物人物，2021 年图中未见', '特征比对']],
  ['cl010113963', ['天文学家下方', '石面下有宽花饰，两个弯脚之间有低横撑', '特征比对']],
  [
    'cl010114001',
    ['右炉架', '2020 年镜框全景右侧为鸟向右、圆环在左的炉架，人物坐在右侧，与单件图对应', '朝向比对'],
  ],
  ['cl010114008', ['壁炉台中部', '双把手与银灰色釉，右侧为镜像，2021 年同处换成座钟', '特征比对']],
  ['cl010114032', ['舒瓦瑟尔写字桌上', '透明罩下的白瓷盂，正面只见两只', '特征比对']],
  ['cl010114049', ['西墙红柜上方', '蓝边框、左侧黑衣人、右侧红衣女子与悬挂的孔雀翎', '特征比对']],
  ['cl010114511', ['红柜左侧', '浅金弧背和绿地大花，四把同款无法按编号辨别', '组内待核']],
  [
    'cl010114737',
    ['左炉架', '2020 年镜框全景左侧圆环向右，人物坐在左侧，2019 年此处被挡火屏遮挡', '朝向比对'],
  ],
  ['cl010115404', ['挡火屏左边', '浅绿侧垫连成一体，2019 年可辨，修订记录为未展出', '历史陈列']],
  ['cl010115545', ['书桌后', '棕色皮革环形弧背，2021 年移到书桌前', '特征比对']],
  ['cl010116132', ['魔头像下方', '红色鼓面，金色长边与中间人物景物', '特征比对']],
  ['cl010117141', ['红柜顶部右侧', '与另一件共同置于透明罩下，器盖和把手清晰', '组内待核']],
  ['cl010117776', ['红柜右侧', '靠近西北角的绿地弧背，四把同款无法按编号辨别', '组内待核']],
  ['cl010117778', ['靠墙桌左侧', '椅背贴近天文学家挂毯下缘，单件编号待核', '组内待核']],
  ['cl010117779', ['靠墙桌右侧', '靠近东北角的弧背，单件编号待核', '组内待核']],
  ['cl010117795', ['壁炉台右端', '烛台外侧的灯枝有镜中重复，左右成员顺序不明', '组内待核']],
  ['cl010246943', ['正面靠墙桌上方', '人物、天球仪和蓝底百合花边框，2025 年快照登记于卢森堡', '历史陈列']],
])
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
for (const w of cabinet613) {
  const [part, why, confidence = '特征比对'] = notes.get(w.ark)
  const plate = [2337, 2338, 2339].includes(w.id)
    ? cabinet613Photos.find((v) => v[0] === 'mirror613')
    : cabinet613Photos.find((v) => v[4].some(([id]) => id === w.id))
  const pin = plate[4].find(([id]) => id === w.id)
  assert.ok(pin, w.inv)
  rows.push([
    w.id,
    w.ark,
    w.inv,
    part,
    why,
    confidence,
    w.s.toFixed(3),
    w.t.toFixed(3),
    (w.foot - floor613).toFixed(3),
    ((w.angle * 180) / Math.PI).toFixed(2),
    plate[3],
    ...pin.slice(1),
    'https://collections.louvre.fr/ark:/53355/' + w.ark,
  ])
}
const file = fileURLToPath(new URL('./613-placement.csv', import.meta.url))
const csv =
  '\uFEFF' +
  rows.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
if (process.argv.includes('--write')) writeFileSync(file, csv)
assert.equal(readFileSync(file, 'utf8'), csv)
console.log('613. All 26 models linked to a dated reference point and an accession.')
