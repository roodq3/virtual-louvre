import { visitorLevel } from '../src/rooms/visconti/visconti.js'
// Floor-plan diagnostics. A boundary contact only indicates that it is possible
// to step between two labelled polygons. It does not establish a physical door.
import { readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { Scene } from 'three'
import { onFloor, unit, zones, states, hall, levels, label, indexAt, code } from '../src/core/palace.js'
import { rooms, navigation } from '../src/core/architecture.js'
import { arrival, doors } from '../src/core/visit.js'
import { exhibits, room } from '../src/catalog/gallery.js'
import { allowed } from '../src/core/walk.js'

const links = new Map(zones.map((z) => [z, new Set()]))
const quote = (x) => '"' + String(x).replaceAll('"', '""') + '"'
const records = [
  [
    '模型图区',
    '楼层',
    '厅号',
    '名称',
    '起点 X 米',
    '起点 Z 米',
    '视角偏航 度',
    '面向空距 米（至多 20）',
    '前方三线最短空距 米',
    '可直接跨越的相邻标区',
    '场景切换目标',
    '厅内实景图',
    '检查项',
    '网址参数',
  ],
]
const key = (z) => (z.key.startsWith('-') ? "'" + z.key : z.key)
const name = (z) => z.key + ' · ' + code(z) + ' ' + label(z)[0]
for (const f of [-1, 0, 1, 2]) {
  const png = PNG.sync.read(readFileSync('public/maps/' + f + '.png'))
  const W = png.width,
    N = W * png.height,
    mask = new Uint8Array(N)
  for (let j = 0; j < N; j++) mask[j] = png.data[j * 4]
  const cuts = []
  rooms(new Scene(), f, cuts)
  if (f === -1) cuts.push([531 * unit - 9.1, 253.4 * unit - 10.2, 4.15, 4.15])
  for (const w of exhibits.filter((w) => w.zone?.level === f)) {
    if (w.bust) cuts.push([w.x, w.z, 0.287, 0.287])
    if (w.radius && !w.caryatid) cuts.push([w.x, w.z, w.radius * 0.93, w.radius * 0.93])
  }
  const nav = navigation(f, mask, cuts)
  const fromLabel = (i) => (i === 249 ? hall : levels[f].zones[i - 1])
  const xy = (k) => [(((k % W) + 0.5) * unit) / 5, ((Math.floor(k / W) + 0.5) * unit) / 5]
  function pair(a, b) {
    const one = fromLabel(mask[a]),
      two = fromLabel(mask[b])
    if (!one || !two || one === states || two === states || links.get(one).has(two)) return
    if (nav.pass(...xy(a)) && nav.pass(...xy(b))) {
      links.get(one).add(two)
      links.get(two).add(one)
    }
  }
  for (let j = W; j < N; j++) {
    if (!mask[j]) continue
    if (mask[j - 1] && mask[j] !== mask[j - 1]) pair(j - 1, j)
    if (mask[j - W] && mask[j] !== mask[j - W]) pair(j - W, j)
  }
  for (const z of zones.filter((z) => onFloor(z) === f)) {
    const local = z === states
    const [x, y, yaw] = local ? room.spawn : arrival(z, nav)
    const pass = local ? allowed : nav.pass
    if (!pass(x, y) || (!local && nav.at(x, y) !== z)) throw Error(z.key + ' blocked arrival')
    function ray(rot) {
      const a = yaw + rot
      for (let n = 1; n < 400; n++) {
        const d = 0.05 * n
        if (!pass(x - d * Math.sin(a), y - d * Math.cos(a))) return +(d - 0.05).toFixed(2)
      }
      return 20
    }
    const ahead = ray(0),
      shortest = Math.min(ahead, ray(0.31), ray(-0.31))
    const steps = doors.filter((d) =>
      local ? d.floor === null : d.floor === f && indexAt(mask, d.x, d.y) === (z === hall ? 249 : z.index),
    )
    const review = []
    if (ahead < 1) review.push('正前方不足一米')
    if (links.get(z).size === 0 && !steps.length) review.push('经未编号区域或门槛通行')
    const row = [
      key(z),
      visitorLevel(z),
      code(z),
      label(z)[0],
      x.toFixed(3),
      y.toFixed(3),
      ((yaw * 180) / Math.PI).toFixed(1),
      ahead,
      shortest,
      [...links.get(z)].map(name).sort().join(' | ').replace(/^-/, "'-"),
      [...new Set(steps.map((d) => name(d.zone)))].join(' | ').replace(/^-/, "'-"),
      z.img || '',
      review.join('、') || '起点可通行',
      '?room=' + z.id + '&floor=' + visitorLevel(z),
    ]
    records.push(row)
  }
}
if (records.length !== zones.length + 1) throw Error('Incomplete floor survey')
writeFileSync(
  'reports/Louvre-layout.csv',
  '\ufeff' + records.map((a) => a.map(quote).join(',')).join('\r\n') + '\r\n',
)
console.log(
  zones.length,
  'arrivals checked, short front paths:',
  records.filter((a) => a[7] < 1).map((a) => a[0] + '/' + a[2] + ' ' + a[7]),
)
