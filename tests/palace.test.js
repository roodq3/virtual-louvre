import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { Scene } from 'three'
import { levels, zones, states, hall, unit, onFloor } from '../src/core/palace.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { arrival, doors, throughStates } from '../src/core/visit.js'
import { exhibits } from '../src/catalog/gallery.js'
import { visible, inReach, allowed } from '../src/core/walk.js'

test('All four plans map each room to its own legal spawn and every installed work to a clear viewing position', () => {
  const failures = []
  assert.equal(zones.length, 459)
  assert.equal(new Set(zones.map((z) => z.key)).size, zones.length)
  for (const floor of [-1, 0, 1, 2]) {
    const file = PNG.sync.read(readFileSync('public/maps/' + floor + '.png'))
    assert.equal(file.width, 4750)
    const raster = new Uint8Array(file.width * file.height)
    for (let i = 0; i < raster.length; i++) raster[i] = file.data[4 * i]
    const cuts = []
    rooms(new Scene(), floor, cuts)
    if (floor === -1) cuts.push([531 * unit - 9.1, 253.4 * unit - 10.2, 4.15, 4.15])
    const art = exhibits.filter((w) => w.zone?.level === floor)
    for (const w of art) if (w.radius) cuts.push([w.x, w.z, w.radius * 0.93, w.radius * 0.93])
    const m = navigation(floor, raster, cuts)
    if (floor === 1) {
      // A visitor may drift laterally after crossing between the high-detail
      // States model and the plan. Check a one-metre lane, in both directions.
      for (const d of doors.filter((d) => d.floor === null)) {
        const [a, b] = arrival(d.zone, m, d.dest)
        assert.equal(m.at(a, b), d.zone)
        for (let k = -5; k <= 5; k++) {
          const x = a + k * 0.1
          let z = b
          for (let j = 0; j < 65 && m.at(x, z) !== states; j++) {
            assert.ok(m.pass(x, z), 'jamb by ' + d.zone.n + ' at ' + k / 10 + 'm')
            z += d.zone.n === '701' ? 0.04 : -0.04
          }
          assert.equal(m.at(x, z), states)
          assert.ok(m.pass(x, z))
          const dest = throughStates({ x, z, yaw: 0.51, pitch: -0.07 })
          assert.ok(allowed(...dest))
          assert.deepEqual(dest.slice(2), [0.51, -0.07])
          if (d.zone.n !== '701') assert.equal(Math.sign(dest[0]), d.zone.n === '712' ? -1 : 1)
        }
      }
    }
    for (const z of zones.filter((d) => onFloor(d) === floor && d !== states)) {
      if (z !== hall) assert.ok(z.poly.length)
      const [x, y, yaw] = arrival(z, m)
      const clearance = floor === 1 && ['291856', '198807', '291874'].includes(z.id) ? 3.5 : 1
      for (let i = 1; i <= clearance * 20; i++) {
        const d = i / 20
        if (!m.pass(x - Math.sin(yaw) * d, y - Math.cos(yaw) * d)) {
          failures.push('blocked at ' + d + ' m from ' + z.key)
          break
        }
      }
      if (!m.pass(x, y) || m.at(x, y) !== z) failures.push('spawn ' + z.key + ' ' + z.n)
    }
    for (const w of art) {
      const [x, z] = arrival(w.zone, m, w.view)
      const p = { x, z, floor }
      if (!m.pass(x, z) || !m.sight(p, w) || !visible(p, w) || !inReach(p, w)) failures.push('art ' + w.id)
    }
    for (const d of doors.filter((d) => d.floor === floor)) {
      let ok = false
      for (let i = -d.radius; i <= d.radius; i += 0.25)
        for (let j = -d.radius; j <= d.radius; j += 0.25)
          if (Math.hypot(i, j) < d.radius && m.pass(d.x + i, d.y + j)) ok = true
      if (!ok) failures.push('threshold ' + d.id)
    }
  }
  assert.deepEqual(failures, [])
})
test('Médicis cycle is sequential and frames do not intersect', () => {
  const series = exhibits.filter((w) => w.zone?.n === '801')
  assert.equal(series.length, 24)
  for (const a of series)
    for (const b of series)
      if (a !== b && a.wall === b.wall)
        assert.ok(Math.abs(a.s - b.s) > (a.fw + b.fw) / 2, a.id + ' vs ' + b.id)
})
test('Local room photos match the museum index and preserve attribution', () => {
  const refs = zones.filter((z) => z.img && !z.img.includes('placeholder'))
  assert.equal(new Set(refs.map((z) => z.id)).size, 381)
  for (const z of refs) {
    assert.ok(z.credit)
    assert.equal(readFileSync('public/rooms/' + z.id + '.jpg').readUInt16BE(0), 0xffd8)
  }
})

test('Le Brun paintings clear the aisles and the west steps stay within the surveyed gallery', async () => {
  const { eyeHeight, stair } = await import('../src/rooms/lebrun/lebrun.js')
  const { byId } = await import('../src/catalog/gallery.js')
  const z = byId(540).zone
  assert.equal(z.n, '914')
  const file = PNG.sync.read(readFileSync('public/maps/2.png'))
  const raster = new Uint8Array(file.width * file.height)
  for (let i = 0; i < raster.length; i++) raster[i] = file.data[i * 4]
  const cuts = []
  rooms(new Scene(), 2, cuts)
  const nav = navigation(2, raster, cuts)
  const top = byId(546),
    bottom = byId(547)
  assert.ok(top.y - top.fh / 2 > bottom.y + bottom.fh / 2)
  assert.equal(top.z, bottom.z)
  for (const w of exhibits.filter((w) => w.zone === z)) {
    assert.ok(nav.pass(...w.view))
    assert.equal(nav.at(...w.view), z)
  }
  const depth = 164.69 * unit
  let last = 1.65
  for (let i = 0; i <= 40; i++) {
    const x = (stair.start - ((stair.start - stair.end) * i) / 40) * unit
    assert.ok(nav.pass(x, depth))
    const h = eyeHeight(2, x, depth, unit)
    assert.ok(h >= last && h - last < 0.05)
    last = h
  }
  assert.ok(Math.abs(last - 1.65 - stair.rise) < 1e-5)
  assert.equal(eyeHeight(1, stair.end * unit, depth, unit), 1.65)
})
