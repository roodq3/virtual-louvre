// From the project root: node research/caryatids.mjs
// Keep the measured coordinates, photographs and uncertainty estimates out
// of descriptions. Do not turn a room number alone into a physical location.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { caryatids, origin } from '../src/rooms/caryatids/caryatids.js'
import { caseViews } from '../src/catalog/caseViews.js'
import { evidence, placement } from '../scripts/evidence.mjs'
import { wallViews } from '../src/ui/guide.js'
import historicalNames from '../src/rooms/caryatids/caryArchive.json' with { type: 'json' }
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import profiles from '../src/rooms/caryatids/caryProfiles.json' with { type: 'json' }

const read = (path) => readFileSync(new URL('../public/' + path, import.meta.url))
const { rows, places } = JSON.parse(gunzipSync(read('archive.json.gz')))
const stored = new Map(caryatids.map((w) => [w.ark, w]))
const historical = rows.filter((r) => places[r.ref].key === '0_10')
const sources = new Map()
const physical = [
  [
    'ARK',
    '馆藏号',
    '中文名',
    '定位范围',
    '厅内横向m 东正',
    '自北墙向南m',
    '底高m',
    '像高m',
    '模型绕竖轴角度°',
    '观察点横向m',
    '观察点纵向m',
    '快照馆图',
    '本地图',
    '未离线',
    '造型取样序号（主图为0）',
    '位置依据',
    '估算说明',
    '馆方单件',
  ],
]
const angles = [
  ['场景编号', '馆藏号', '实景文件', '原图左上为原点 X%', 'Y%', '来源', '署名', '本地图 SHA256'],
]
const zh = (s) => s
const round = (n) => +n.toFixed(3)
for (const r of historical) {
  const w = stored.get(r.ark)
  const shard = r.ark.slice(0, -3)
  if (!sources.has(shard)) sources.set(shard, JSON.parse(gunzipSync(read('catalog/' + shard + '.json.gz'))))
  const entry = sources.get(shard)[r.ark]
  const local = w ? [w, ...(caseViews[w.ark] || [])] : []
  const n = w ? local.length : Number(Boolean(roomImages[r.ark]))
  assert.ok(n > 0)
  const archived = new Map(entry.image.map((img) => [img.urlImage, img.copyright]))
  for (const v of local) assert.equal(v.credit, archived.get(v.source))
  const [plate, reason] = w?.wall ? evidence(w, zh) : ['', '']
  if (w?.wall) assert.equal(n, entry.image.length)
  const coords = w?.wall
    ? [
        w.s,
        round(w.z - origin[1]),
        round(w.y - w.height / 2),
        w.height,
        round((w.angle * 180) / Math.PI),
        round(w.view[0] - origin[0]),
        round(w.view[1] - origin[1]),
      ]
    : Array(7).fill('')
  const samples = w?.wall
    ? profiles[w.id]?.plates.map((p) => p[0]).join(' / ') || (w.id === 1627 ? '0 / 3' : '0')
    : ''
  physical.push([
    r.ark,
    w?.inv || r.inv,
    w?.title[0] || historicalNames[r.ark].title[0],
    w ? placement(w, zh) : '已转移或未展出',
    ...coords,
    entry.image.length,
    n,
    entry.image.length - n,
    samples,
    plate,
    reason,
    'https://collections.louvre.fr/en/ark:/53355/' + r.ark,
  ])
}
for (const [file, , credit, source, marks] of wallViews[348]) {
  const digest = createHash('sha256')
    .update(read('rooms/' + file + '.jpg'))
    .digest('hex')
  for (const [id, x, y] of marks) {
    const w = caryatids.find((w) => w.id === id)
    assert.ok(w?.wall)
    angles.push([id, w.inv, file + '.jpg', x, y, source, credit, digest])
  }
  if (!marks.length) angles.push(['', '', file + '.jpg', '', '', source, credit, digest])
}
const write = (name, rows) => {
  const quote = (x) => '"' + String(x).replaceAll('"', '""') + '"'
  writeFileSync(
    new URL(name, import.meta.url),
    '\ufeff' + rows.map((r) => r.map(quote).join(',')).join('\r\n') + '\r\n',
  )
}
assert.equal(historical.length, 38)
const total = (column) => physical.slice(1).reduce((sum, row) => sum + row[column], 0)
assert.equal(total(11), 394)
assert.equal(total(13), 394 - total(12))
console.log(
  stored.size,
  'in room,',
  caryatids.filter((w) => w.wall).length,
  'positioned,',
  total(12),
  'historical photographs local,',
  total(13),
  'remaining',
)
write('348-sites.csv', physical)
write('348-plates.csv', angles)
