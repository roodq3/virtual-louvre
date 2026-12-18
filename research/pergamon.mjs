// Report model positions relative to the measured door axis on niveau0.svg.
// Run in the project root with node research/pergamon.mjs > research/340-model.csv.
import { pergamon, pergamonPlates, pergamonOrigin } from '../src/rooms/pergamon/pergamon.js'
import { unit } from '../src/core/palace.js'
import assert from 'node:assert/strict'

const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"'
const line = (r) => r.map(quote).join(',')
const installed = new Set(pergamon.map((w) => w.ark))
assert.equal(installed.size, 10)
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
    '实物宽或直径米',
    '实物高米',
    '建模深米',
    '档案',
  ],
]
for (const w of pergamon) {
  const [, u, v] = w.pin
  assert.ok(w.x === w.s + pergamonOrigin[0] && w.z === w.t + pergamonOrigin[1])
  assert.ok(Math.abs(w.s) < 3.965 && w.t > -6.045 && w.t < 5.005)
  const pixelHeight = 1642
  output.push([
    w.ark,
    w.inv,
    w.title[0],
    pergamonPlates[w.plate],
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
