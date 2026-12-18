// Report model positions relative to the axes of N 23 and N 158.
// Run in the project root with node research/crypt.mjs > research/crypt-model.csv.
import { crypt, cryptPlate, cryptAxis, egyptOrigin } from '../src/rooms/crypt/crypt.js'
import { unit } from '../src/core/palace.js'
import assert from 'node:assert/strict'

const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"'
const line = (r) => r.map(quote).join(',')
const installed = new Set(crypt.map((w) => w.ark))
assert.equal(installed.size, 4)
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
for (const w of crypt) {
  const cryptOrigin=w.n==='338'?cryptAxis(-1):egyptOrigin
  const [, u, v] = w.pin
  assert.ok(w.x === w.s + cryptOrigin[0] && w.z === w.t + cryptOrigin[1])
  assert.ok(Math.abs(w.s) < 17 && w.t > -6.045 && w.t < 6.06)
  const pixelHeight = w.n==='338'?694:1000
  output.push([
    w.ark,
    w.inv,
    w.title[0],
    cryptPlate(+w.n),
    Math.round(u * (w.n==='338'?13.18:15)),
    Math.round((v * pixelHeight) / 100),
    w.s,
    w.t,
    w.y.toFixed(4),
    w.base,
    Math.round((w.angle * 180) / Math.PI),
    (w.x / unit).toFixed(4),
    (w.z / unit).toFixed(4),
    w.width?.toFixed(3) ?? "",
    w.height.toFixed(3),
    w.depth.toFixed(3),
    'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
  ])
}
process.stdout.write('\uFEFF' + output.map(line).join('\r\n') + '\r\n')
