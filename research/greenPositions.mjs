// Recalculate from the same anchors that the renderer and visitor controls use.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { green612, green612Photos, floor612 } from '../src/rooms/green612/green612.js'
// Room and plate descriptions match the ARK rows of 612-sightings.csv.
const notes = new Map([
  ['cl010113607', ['正对参观者的整墙', '人群、红裙、两级台阶和下部徽章，图三仅见边框', '特征比对']],
  ['cl010101012', ['大挂毯左侧转角', '桑丘双臂举起，图三为镜中反射', '特征比对']],
  ['cl010115706', ['大挂毯右侧转角', '铠甲骑士、长矛、台座和上方的小风车', '特征比对']],
  ['cl010116019', ['大挂毯下方', '大理石顶面，金色锁孔，黑漆底上斜置楼阁', '特征比对']],
  ['cl010113851', ['斗柜上左侧', '白瓷和金色高柄朝外，编号暂按从左到右', '左右待核']],
  ['cl010114786', ['斗柜上右侧', '与左壶成镜像，次序由柄的朝向推断', '左右待核']],
  ['cl010113589', ['左墙镜下', '两足之间的龙形横撑，右足被桌面遮挡', '特征比对']],
  ['cl010097367', ['靠墙桌上方镜面', '第二张见钟壳、圆盘和顶部童子，第三张是镜中反射', '特征比对']],
  ['cl010104581', ['右墙壁炉', '宽横梁正中卷边大纹章，立柱两边对称', '特征比对']],
  ['cl010112772', ['壁炉正中', '黑色犀牛、白色表盘，下有金饰音乐匣', '特征比对']],
  ['cl010100416', ['壁炉前', '右转海神左手持海螺，由转向推定为左边', '左右待核']],
  ['cl010110126', ['壁炉前', '左转海神吹海螺，由转向推定为右边，图一被炉屏遮挡', '左右待核']],
  ['cl010112946', ['壁炉前偏左', '绿色织物和弯脚，2021 年照片中移开，2025 年照片再次出现', '特征比对']],
  ['cl010097371', ['天花中央', '十二枝透明垂饰，图三只见下部', '特征比对']],
  ['cl010114489', ['靠墙桌与斗柜之间', '皮革顶面与中部弧线，四足在图二可见', '特征比对']],
  ['cl010117152', ['斗柜右侧近处', '蓝衣和粉裙女子相依，两人腿部呈三角形', '特征比对']],
  ['cl010117153', ['左墙转角的写字桌后', '画面上部红衣男子，下部有红色衣褶', '特征比对']],
  ['cl010117154', ['壁炉旁靠墙', '画面右侧树冠向外斜伸，旁有浅色衣裙', '特征比对']],
  ['cl010117155', ['斗柜左侧近处', '女子头部向右倾，身后有一片深蓝色树荫', '特征比对']],
  ['cl010117157', ['斗柜与壁炉转角', '上方红色直立身影，下方深蓝色裙摆，右侧白色栏杆', '特征比对']],
  [
    'cl010109282',
    ['写字桌与斗柜之间', '长裙人物直立在两棵树之间，衣摆拖向右方，2021 年移到炉前左排靠近镜头一端', '旧陈列'],
  ],
  ['cl010104662', ['前排中间', '梨树枝上黄梨，梯子在树干左侧', '特征比对']],
  ['cl010099292', ['第一排近写字桌端', '红衣女子坐在树下，右手一侧衣裙下有深蓝色折线', '旧陈列']],
  ['cl010099293', ['写字桌后方', '深色小树之间坐着戴帽的乐师，身旁的小犬被桌面遮住', '特征比对']],
  ['cl010115955', ['斗柜前左侧', '红花、披蓝色长衣的立姿人物与左侧卷叶', '特征比对']],
  ['cl010114485', ['第一排近壁炉端', '俄耳甫斯身穿黄蓝条纹衣，动物围在两侧，另有近照可比', '旧陈列']],
])
assert.equal(green612.length, notes.size)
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
for (const w of green612) {
  const [part, why, confidence = '特征比对'] = notes.get(w.ark)
  const plate = green612Photos.find((v) => v[4].some(([id]) => id === w.id))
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
    (w.foot - floor612).toFixed(3),
    ((w.angle * 180) / Math.PI).toFixed(2),
    plate[3],
    ...pin.slice(1),
    'https://collections.louvre.fr/ark:/53355/' + w.ark,
  ])
}
const file = fileURLToPath(new URL('./612-placement.csv', import.meta.url))
const csv =
  '\uFEFF' +
  rows.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
if (process.argv.includes('--write')) writeFileSync(file, csv)
assert.equal(readFileSync(file, 'utf8'), csv)
console.log('612. All 26 models linked to a dated reference point and an accession.')
