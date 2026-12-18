// Map the original photo readings to the three panels in case 9.
// These coordinates refer to the projected pictures, not a measured depth.
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import * as T from 'three'
import { PNG } from 'pngjs'
import { craftRoom } from '../src/rooms/crafts/craftScene.js'
import { crafts, craftOrigin, woodPhotos } from '../src/rooms/crafts/crafts.js'
import { craftObject } from '../src/rooms/crafts/craftObjects.js'
import { navigation } from '../src/core/architecture.js'
import { findRoom, unit } from '../src/core/palace.js'

const map = PNG.sync.read(readFileSync('public/maps/0.png'))
const raster = new Uint8Array(map.width * map.height)
for (let i = 0; i < raster.length; i++) raster[i] = map.data[i * 4]
const scene = new T.Scene(),
  cuts = []
const tex = (path) => {
  const texture = new T.Texture()
  texture.name = path
  return texture
}
craftRoom(scene, cuts, tex)
for (const work of crafts) craftObject(scene, work, tex)
scene.updateMatrixWorld()
const panels = new Map()
scene.traverse((mesh) => {
  const name = mesh.material?.map?.name
  if (name?.startsWith('/rooms/wood')) panels.set(name, mesh)
})
assert.equal(panels.size, 3)
const nav = navigation(0, raster, cuts),
  room = findRoom(334)
const [x, z] = craftOrigin
const table = readFileSync('research/334-9-observations.csv', 'utf8').trim().split(/\r?\n/).slice(1)
assert.equal(table.length, 31)
const rows = [
  [
    'ARK',
    '馆藏号',
    '陈列照片',
    '图内横向百分比',
    '图内纵向百分比',
    '屏面图X',
    '屏面图Y',
    '屏面高米',
    '可见起点X米',
    '可见起点Z米',
    '方位弧度',
    '俯仰弧度',
    '档案参数',
  ],
]
for (const row of table) {
  const [ark, identifier, image, width, height, U, V] = row.split(',')
  assert.ok(woodPhotos.includes(Number(image)))
  const panel = panels.get('/rooms/wood' + image + '-full.jpg')
  assert.ok(panel)
  const { width: w, height: h } = panel.geometry.parameters
  const u = U / width,
    v = V / height
  const p = panel.localToWorld(new T.Vector3((u - 0.5) * w, (0.5 - v) * h, 0))
  const ray = new T.Raycaster()
  let chosen
  for (const distance of [1.45, 1.28, 1.61, 1.12]) {
    for (const offset of [0, 0.045, -0.045, 0.15, -0.15, 0.25, -0.25]) {
      const eye = new T.Vector3(Math.min(x + 8.02, p.x + offset), 1.65, z + 4.04 + distance)
      if (!nav.pass(eye.x, eye.z) || nav.at(eye.x, eye.z) !== room) continue
      const dir = p.clone().sub(eye).normalize()
      ray.set(eye, dir)
      const hit = ray.intersectObject(scene).find(({ object }) => !object.material.transparent)
      if (hit?.object !== panel) continue
      assert.ok(Math.hypot(hit.uv.x - u, 1 - hit.uv.y - v) < 1e-5, ark)
      chosen = [eye.x, eye.z, Math.atan2(-dir.x, -dir.z), Math.asin(dir.y)]
      break
    }
    if (chosen) break
  }
  assert.ok(chosen, ark + ' blocked')
  rows.push([ark, identifier, image, u * 100, v * 100, p.x / unit, p.z / unit, p.y, ...chosen, '?ark=' + ark])
}
console.log(
  '\ufeff' +
    rows.map((cols) => cols.map((v) => (typeof v === 'number' ? +v.toFixed(6) : v)).join(',')).join('\r\n'),
)
