// Run node research/apulia.mjs > research/342-model.csv in the project root.
import { apulia, southItaly, cabinet4 } from '../src/rooms/apulia/apulia.js'
import { plates } from '../src/rooms/monuments/monuments.js'
import { unit } from '../src/core/palace.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const marks = readFileSync('research/342-cabinet4.csv', 'utf8').trim().split(/\r?\n/).slice(1)
assert.equal(apulia.length, 5)
assert.equal(marks.length, apulia.length)
const rows = [
  [
    'ARK',
    '馆藏号',
    '题名',
    '层位',
    '照片',
    '横像素',
    '纵像素',
    '距柜中心向右米',
    '距柜中心向前米',
    '底高米',
    '图纸X',
    '图纸Y',
    '宽米',
    '高米',
    '深米',
    '深度依据',
    '档案',
  ],
]
for (const w of apulia) {
  const u = Math.round(w.pin[1] * 22),
    v = Math.round(w.pin[2] * 16.52)
  assert.ok(marks.some((r) => r.startsWith(w.ark + ',') && r.includes(',' + u + ',' + v + ',')))
  const right = cabinet4[0] - (w.x - southItaly[0]),
    forward = cabinet4[1] - (w.z - southItaly[1])
  assert.ok(Math.abs(right) + w.width / 2 < 0.739 && Math.abs(forward) + w.depth / 2 < 0.354)
  rows.push([
    w.ark,
    w.inv,
    w.title[0],
    w.shelf ? '上' : '下',
    plates[1],
    u,
    v,
    right.toFixed(3),
    forward.toFixed(3),
    w.base,
    (w.x / unit).toFixed(4),
    (w.z / unit).toFixed(4),
    w.width.toFixed(3),
    w.height.toFixed(3),
    w.depth.toFixed(3),
    w.id === 1692 ? '侧照推算' : w.id === 1690 ? '杯口直径' : '馆藏尺寸',
    'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
  ])
}
process.stdout.write(
  '\uFEFF' +
    rows.map((row) => row.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
    '\r\n',
)
