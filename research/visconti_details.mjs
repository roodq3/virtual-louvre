// A separate ledger, not a set of new collection numbers. Recompute
// from the same per-object points that determine the visitor's focus.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { floors, studies } from '../src/rooms/islam/islamStudies.js'
const photos = new Map(
  floors.map(({ file }) => {
    const data = readFileSync(new URL('../public/rooms/' + file + '.jpg', import.meta.url))
    return [file, createHash('sha256').update(data).digest('hex')]
  }),
)
const rows = [
  [
    '展厅',
    '模型图区',
    '观察点',
    '中文',
    'English',
    '画面组别',
    '横坐标 像素',
    '纵坐标 像素',
    '横半径 像素',
    '纵半径 像素',
    '原图宽',
    '原图高',
    '展位 X 米',
    '展位 Y 米',
    '展位 Z 米',
    '观众 X 米',
    '观众 Z 米',
    '视角偏航 弧度',
    '俯仰 弧度',
    '照片年份',
    '馆方实景',
    '来源署名',
    '原图 SHA-256',
  ],
]
for (const w of studies) {
  const { room, zone } = w
  rows.push([
    zone.n,
    "'" + zone.key,
    '?detail=' + w.id,
    ...w.title,
    ['前排展板', '后排展板', '独立柜', '墙面', '近柜', '中柜', '远柜'][w.k],
    ...w.point,
    ...room.pixels,
    ...[w.x, w.y, w.z, ...w.view].map((x) => x.toFixed(4)),
    room.year,
    zone.img.replace('cache/resolve/room_image_style/', ''),
    zone.credit.trim(),
    photos.get(room.file),
  ])
}
const csv = rows.map((r) => r.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n')
writeFileSync(new URL('visconti-details.csv', import.meta.url), '\ufeff' + csv + '\r\n')
console.log(studies.length + ' display details')
