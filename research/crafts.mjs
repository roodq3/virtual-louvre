import { crafts, craftPhoto, carvingPhoto } from '../src/rooms/crafts/crafts.js'
import { unit } from '../src/core/palace.js'
import { placement } from '../scripts/evidence.mjs'
const rows = [
  [
    'ARK',
    '馆藏编号',
    '作品',
    '定位',
    '实物高米',
    '实物长或宽米',
    '实物深米',
    '平面图X',
    '平面图Y',
    '相对地面米',
    '观赏X米',
    '观赏Z米',
    '观察方位弧度',
    '观察俯仰弧度',
    '取点横向百分比',
    '取点纵向百分比',
    '来源',
  ],
]
for (const w of crafts) {
  const [, u, v] = w.pin
  rows.push([
    w.ark,
    w.inv,
    w.title[0],
    placement(w, (s) => s),
    w.height,
    w.width ?? '',
    w.depth ?? '',
    w.x / unit,
    w.z / unit,
    w.y,
    ...w.view,
    u,
    v,
    w.number === 8 ? carvingPhoto : craftPhoto,
  ])
}
const csv = rows
  .map((r) =>
    r
      .map((x) => '"' + String(typeof x === 'number' ? +x.toFixed(6) : x).replaceAll('"', '""') + '"')
      .join(','),
  )
  .join('\r\n')
console.log('\ufeff' + csv)
