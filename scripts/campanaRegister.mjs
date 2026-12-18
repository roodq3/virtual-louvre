// Keep dated scene placements separate from the present-day exhibit register.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Scene, Texture, Box3, Vector3 } from 'three'
import { campanaRooms } from '../src/rooms/campana/campanaScene.js'
import { cabinetViews, islands } from '../src/rooms/campana/campanaCases.js'
import { kraters651, vessels652 } from '../src/rooms/attic652/attic652.js'
import { campanaPhotos } from '../src/rooms/campana/campana.js'
import notes from '../src/rooms/campana/campanaNotes.json' with { type: 'json' }
import updates from '../src/rooms/campana/campanaUpdates.json' with { type: 'json' }

const rows = [
  [
    '实景日期',
    '历史展厅',
    '历史展柜',
    '馆藏号',
    'ARK',
    '中文名',
    '英文名',
    '原图横坐标百分比',
    '原图纵坐标百分比',
    '三维中心X米',
    '三维中心Y米',
    '三维中心Z米',
    '模型宽米',
    '模型高米',
    '模型深米',
    '定位方式',
    '馆方后续位置',
    '馆方修订日',
    '现场照片',
    '馆方档案',
    '近看入口',
    '核验依据',
  ],
]
const world = new Scene()
campanaRooms(world, [], () => new Texture())
world.updateMatrixWorld(true)
const pending = new Set(
  Object.values(campanaPhotos).flatMap((photos) => photos.flatMap(({ marks }) => marks.map(([ark]) => ark))),
)
for (const [room, bay] of cabinetViews) {
  const items =
    room === 651
      ? kraters651
      : room === 652
        ? vessels652.filter((k) => k.bay === bay)
        : islands.find((i) => i.room === room && i.bay === bay).items
  for (const { ark, inv } of items) {
    assert.ok(pending.delete(ark), ark)
    const models = world.userData.campana[room].filter(
      (m) => m.userData.reader.model && m.userData.reader.id === ark,
    )
    assert.equal(models.length, 1)
    const photo = campanaPhotos[room].find((p) => p.marks.some(([id]) => id === ark))
    const [, x, y] = photo.marks.find(([id]) => id === ark)
    const bounds = new Box3().setFromObject(models[0])
    const dims = [...bounds.getCenter(new Vector3()).toArray(), ...bounds.getSize(new Vector3()).toArray()]
    rows.push([
      '2019-03-13',
      room,
      bay,
      inv,
      ark,
      ...notes[ark].title,
      x,
      y,
      ...dims.map((v) => v.toFixed(4)),
      '柜内位置据照片估算，厅内绝对坐标待测',
      updates[ark].location,
      updates[ark].date,
      photo.source,
      'https://collections.louvre.fr/ark:/53355/' + ark,
      '?room=' + room + '&vitrine=' + bay,
      'research/' + room + '-sightings.csv',
    ])
  }
}
assert.equal(pending.size, 0)
assert.equal(rows.length, 30)
const csv =
  '\ufeff' +
  rows.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const file = 'reports/Louvre-Campana-2019.csv'
if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8'), csv)
else writeFileSync(file, csv)
console.log('29 dated models, 8 display cases and 6 original photographs matched')
