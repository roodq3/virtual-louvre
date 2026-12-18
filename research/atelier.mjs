// Catalogue axes remain separate from the envelope recorded for the mesh.
import { atelierWorks } from '../src/rooms/crafts/atelier.js'
import { displays } from '../src/rooms/crafts/crafts.js'
const [cx, cz] = displays[7]
const rows = [
  [
    'ARK',
    '馆藏号',
    '互动入口',
    '参照图编号',
    '取点横',
    '取点纵',
    '横向米',
    '支承面米',
    '距玻璃米',
    '模型横宽米',
    '模型纵高米',
    '模型进深米',
    '倾角弧度',
    '可见起点X米',
    '可见起点Z米',
    '偏航弧度',
    '俯仰弧度',
  ],
]
for (const w of atelierWorks) {
  const pose = [cz - w.t, w.base, cx - w.s, w.fw, w.fh, w.modelDepth, w.tilt, ...w.view]
  rows.push([w.ark, w.inv, '?art=' + w.id, w.plate, ...w.mark.slice(0, 2), ...pose.map((v) => v.toFixed(7))])
}
process.stdout.write(
  '\uFEFF' +
    rows.map((r) => r.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
    '\r\n',
)
