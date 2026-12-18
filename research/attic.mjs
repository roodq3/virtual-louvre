// node research/attic.mjs > research/346-sites.csv
// Historical installation in AD100472. Independent of cabinet numbering today.
import { attic, points, origin, roomPlate } from '../src/rooms/attic/attic.js'
import { placement, evidence } from '../scripts/evidence.mjs'

const matches = [
  [1676, '头盔和高举右臂、低祭坛、右上角缺口，投影高度与实物相符'],
  [1674, '左方坐像、中央两位立像、最右小人、底部中央凸榫'],
  [1673, '右边盾牌与左侧小人、上缘缺口'],
  [1669, '右上斜向缺口与棕榈树干、坐像下方小人'],
  [1675, '下层左边的窄石碑，顶饰轮廓、椅上人物和伸手的小孩'],
  [1661, '上层的宽冠和肩部外扩轮廓。头部受立框遮挡，待正面照确认'],
  [1659, '上层东端小型立像，底座上窄下宽，形体细长。隔玻璃可见，辨识度较低'],
  [1667, '下层左侧独立支起的山墙和下垂头像，位于壶的后方'],
  [1665, '下层圆腹器，三叶形口、短足、把手与近圆形腹部'],
  [1671, '壶右侧浅色窄长石板，无雕刻凸像，高度约为酒壶的两倍。侧边受立框遮挡'],
]
const table = [
  [
    '作品编号',
    '馆藏编号',
    'ARK',
    '展位',
    '判定',
    '依据',
    '厅照横像素',
    '厅照纵像素',
    '距西端米',
    '中心高米',
    '距北壁米',
    '宽米',
    '高米',
    '厚或深米',
    '误差与复核',
    '厅照',
    '馆藏档案',
    '馆藏照片',
    '署名',
  ],
]
for (const [id, reason] of matches) {
  const w = attic.find((w) => w.id === id)
  const [, u, v] = points.find(([n]) => n === id)
  table.push([
    id,
    w.inv,
    w.ark,
    placement(w, (s) => s),
    w.s < 14 ? '透视与轮廓匹配' : '柜内轮廓推断',
    reason,
    Math.round(u * 22),
    Math.round(v * 16.42),
    w.s,
    w.y,
    w.z - origin[1],
    w.width,
    w.height,
    w.depth,
    evidence(w, (s) => s)[1],
    roomPlate,
    'https://collections.louvre.fr/ark:/53355/' + w.ark,
    w.source,
    w.credit,
  ])
}
function cell(v) {
  const text = typeof v === 'number' ? String(+v.toFixed(4)) : String(v)
  return '"' + text.replaceAll('"', '""') + '"'
}
console.log('\ufeff' + table.map((r) => r.map(cell).join(',')).join('\r\n'))
