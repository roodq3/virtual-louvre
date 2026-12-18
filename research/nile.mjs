// Report model positions relative to the midline of the side piers of room 336.
// Run in the project root with node research/nile.mjs > research/336-model.csv.
import { nile, nileOverview, nileOrigin } from '../src/rooms/nile/nile.js'
import { unit } from '../src/core/palace.js'
import assert from 'node:assert/strict'

const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"'
const line = (r) => r.map(quote).join(',')
const installed = new Set(nile.map((w) => w.ark))
assert.equal(installed.size, 13)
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
    '实物宽或船长米',
    '实物高米',
    '有登记的厚度或船宽米',
    '档案',
  ],
]
for (const w of nile) {
  const [, u, v] = w.pin
  assert.ok(w.x === w.s + nileOrigin[0] && w.z === w.t + nileOrigin[1])
  assert.ok(Math.abs(w.s) < 17 && w.t > -6.045 && w.t < 6.06)
  const pixelHeight = 1000
  output.push([
    w.ark,
    w.inv,
    w.title[0],
    nileOverview,
    Math.round(u * 15),
    Math.round((v * pixelHeight) / 100),
    w.s,
    w.t,
    w.y.toFixed(4),
    w.base,
    Math.round((w.angle * 180) / Math.PI),
    (w.x / unit).toFixed(4),
    (w.z / unit).toFixed(4),
    w.width?.toFixed(3) ?? '',
    w.height.toFixed(3),
    w.depth?.toFixed(3) ?? '',
    'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
  ])
}
process.stdout.write('\uFEFF' + output.map(line).join('\r\n') + '\r\n')
