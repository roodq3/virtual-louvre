// Report model positions relative to the measured door axis on niveau0.svg.
// Run in the project root with node research/monuments.mjs > research/343-model.csv.
import { monuments, plates, anchor } from '../src/rooms/monuments/monuments.js'
import { unit } from '../src/core/palace.js'
import assert from 'node:assert/strict'

const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"'
const line = (r) => r.map(quote).join(',')
const installed = new Set(monuments.map((w) => w.ark))
assert.equal(installed.size, 13)
assert.ok(!installed.has('cl010279103'))
const output = [
  [
    'ARK',
    '馆藏号',
    '作品',
    '照片',
    '横像素',
    '纵像素',
    '东向米',
    '南向米',
    '中心高米',
    '底高米',
    '朝向度数（南为零，向东为正）',
    '模型图X',
    '模型图Y',
    '实物宽米',
    '实物高米',
    '实物深米',
    '档案',
  ],
]
for (const w of monuments) {
  const [, u, v] = w.pin
  assert.ok(w.x === w.s + anchor[0] && w.z === w.t + anchor[1])
  assert.ok(w.s > 0 && w.s < 7.02 && w.t > -6.045 && w.t < 5.005)
  const pixelHeight = w.plate ? 1652 : 1635
  output.push([
    w.ark,
    w.inv,
    w.title[0],
    plates[w.plate],
    Math.round(u * 22),
    Math.round((v * pixelHeight) / 100),
    w.s,
    w.t,
    w.y.toFixed(4),
    w.base,
    Math.round((w.angle * 180) / Math.PI),
    (w.x / unit).toFixed(4),
    (w.z / unit).toFixed(4),
    w.width.toFixed(3),
    w.height.toFixed(3),
    w.depth.toFixed(3),
    'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
  ])
}
process.stdout.write('\uFEFF' + output.map(line).join('\r\n') + '\r\n')
