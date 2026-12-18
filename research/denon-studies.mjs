// From the project root: node research/denon-studies.mjs
import { writeFileSync } from 'node:fs'
import { installationSamples } from '../src/rooms/italian/italianDetails.js'
import { wallViews } from '../src/ui/guide.js'

const rows = [
  [
    '实景细节编号',
    '描述性名称',
    '所在厅',
    '展墙',
    '中心轴位置m',
    '相对本厅地面中心高m',
    '宽m',
    '高m',
    '类型',
    '照片拍摄厅',
    '原图宽px',
    '原图高px',
    '左上X',
    '左上Y',
    '右上X',
    '右上Y',
    '右下X',
    '右下Y',
    '左下X',
    '左下Y',
    '馆方实景',
    '署名',
  ],
  ...installationSamples.map((w) => {
    const [, , credit, url] = wallViews[w.room.zone.n].find(([file]) => file === w.room.file)
    return [
      w.id,
      w.title[0],
      w.zone.n,
      w.italian,
      w.station,
      w.y,
      w.width,
      w.height,
      w.shape,
      w.room.zone.n,
      ...w.room.pixels,
      ...w.quad,
      url,
      credit,
    ]
  }),
]
const encode = (value) => '"' + String(value).replaceAll('"', '""') + '"'
writeFileSync(
  new URL('denon-studies.csv', import.meta.url),
  '\ufeff' + rows.map((row) => row.map(encode).join(',')).join('\r\n') + '\r\n',
)
