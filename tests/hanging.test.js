import { rothschildOrigin } from '../src/rooms/rothschild/rothschild.js'
import { portals617, south617 } from '../src/rooms/rothschild/rothschildPlan.js'
import { cabinet613Origin, half613 } from '../src/rooms/cabinet613/cabinet613.js'
import { abondantOrigin, half615, abondantCuts } from '../src/rooms/abondant/abondant.js'
import etruriaNotes from '../src/rooms/etruria/etruriaNotes.json' with { type: 'json' }
import heimNotes from '../src/rooms/heim/heimNotes.json' with { type: 'json' }
import meynierNotes from '../src/rooms/meynier/meynierNotes.json' with { type: 'json' }
import myrinaNotes from '../src/rooms/myrina/myrinaNotes.json' with { type: 'json' }
import columnsNotes from '../src/rooms/columns/columnsNotes.json' with { type: 'json' }
import { denonHeader } from '../src/rooms/denon/denon.js'
import { calibrate } from '../src/core/calibration.js'
import { backedByGlassWall } from '../src/rooms/glass/glass.js'
import { septSupport } from '../src/rooms/sept/sept.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { exhibits, byId } from '../src/catalog/gallery.js'
import { states, findRoom, unit } from '../src/core/palace.js'
import { pins, wallViews } from '../src/ui/guide.js'
import { diagram } from '../src/catalog/hanging.js'
import data from '../src/catalog/catalogue.json' with { type: 'json' }

test('Every numbered room diagram has distinct targets, including stacked paintings', () => {
  const galleries = new Set(exhibits.map((w) => w.zone || states))
  assert.equal(galleries.size, 134)
  for (const z of galleries) {
    if (z === states) continue
    const items = exhibits.filter((w) => w.zone === z)
    const { path, marks } = diagram(z, items)
    assert.ok(path.startsWith('M') && !path.includes('NaN'))
    assert.equal(items.length, marks.length)
    for (const m of marks) {
      assert.ok(m.lx > 14 && m.ly > 14 && m.lx < 586 && m.ly < 418, z.n)
      for (const other of marks) if (m !== other) assert.ok(Math.hypot(other.lx - m.lx, other.ly - m.ly) > 30)
    }
  }
})
test('Pins point to a work displayed in the photographed gallery', () => {
  const present = new Set()
  const check = (z, key, points) => {
    assert.ok(existsSync('public/rooms/' + key + '.jpg'))
    for (const [id, x, y] of points) {
      if (typeof id === 'string') {
        assert.match(id, /^cl[0-9]{9}$/)
        assert.equal(
          z.n,
          id in etruriaNotes
            ? '660'
            : id in heimNotes
              ? '648'
              : id in meynierNotes
                ? '647'
                : id in myrinaNotes
                  ? '646'
                  : id in columnsNotes
                    ? '645'
                    : ['cl010014482', 'cl010011592', 'cl010004407', 'cl010004410'].includes(id)
                      ? '643'
                      : id === 'cl010009353'
                        ? '642'
                        : id === 'cl010009693'
                          ? '641'
                          : '403',
        )
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100 && existsSync('public/objects/' + id + '.jpg'))
        continue
      }
      const w = byId(id)
      assert.ok(w.wall && (w.zone || states).id === z.id, key + ' ' + id)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
      present.add(id)
    }
  }
  for (const [key, points] of Object.entries(pins)) check(findRoom(key), key, points)
  for (const [n, views] of Object.entries(wallViews))
    for (const [key, t, credit, url, points] of views) {
      assert.ok(t[0] && t[1] && credit && url.startsWith('https://'))
      check(findRoom(n), key, points)
    }
  for (const w of exhibits)
    if (
      w.lower ||
      w.michel ||
      (w.manege && w.id !== 1431) ||
      w.sculpture ||
      w.greek ||
      w.caryatid ||
      w.attic ||
      w.monument ||
      w.apulia ||
      w.aigai ||
      (w.ramesside && ![2018, 2020].includes(w.id)) || // No photograph of these two canvases in situ.
      w.kingdom ||
      w.amun ||
      w.salt ||
      w.amarna ||
      w.earlyNew ||
      w.middle ||
      w.thinite ||
      w.naqada ||
      w.marie632 ||
      w.louisXVI ||
      w.turkish ||
      w.grog ||
      w.boudoir ||
      w.antoinette ||
      w.weill ||
      w.guerrand ||
      w.auguste ||
      w.schlichting ||
      w.chevreuse ||
      w.luynes ||
      w.riahiTea ||
      w.porcelain ||
      w.breteuil ||
      w.rothschild ||
      w.piranesi ||
      w.abondant ||
      w.louis614 ||
      w.cabinet613 ||
      w.green612 ||
      w.oeben ||
      w.queen610 ||
      w.landau ||
      w.histoire ||
      w.louis ||
      w.bavaria ||
      w.cressent ||
      w.niarchos ||
      w.chagoury ||
      w.dange ||
      w.camondo ||
      (w.pavillon && (!w.columnSet || w.columnSet[0] === w.id)) ||
      w.midi ||
      w.northCourt ||
      w.chapel ||
      w.craft ||
      w.scribe ||
      w.field ||
      w.nile ||
      w.crypt ||
      w.melos ||
      w.athena ||
      w.lagide ||
      w.pergamon ||
      (w.id >= 500 && w.id < 600) ||
      [1377, 639, 604, 610, 614, 620, 112, 117, 121, 123, 126].includes(w.id)
    )
      assert.ok(present.has(w.id), w.title[1])
})
test('Framed dimensions agree with records. Gallery groups respect order, width and height', () => {
  const groups = [
    [560, 561, 563],
    [559, 557],
    [555, 565],
    [541, 543],
    [542, 540],
    [521, 101, 516, 100],
    [126, 515, 520],
    [103, 513, 514],
    [518, 102, 517],
    [525, 522],
    [505, 506, 507, 508],
    [504, 512, 503, 509],
  ]
  for (const w of exhibits.filter((w) => w.id >= 500 || [100, 103, 112, 121, 123].includes(w.id))) {
    const dims = data[w.ark].dimensions
    for (const [type, value] of [
      ['Hauteur', w.fh + (w.mountHeight || 0)],
      ['Largeur', w.fw],
    ]) {
      const actual = dims.find(([k]) => k === type + ' avec accessoire')
      if (actual)
        assert.ok(
          Math.abs(value - Number(actual[1].replace(',', '.')) * { mm: 0.001, cm: 0.01, m: 1 }[actual[2]]) <
            1e-7,
          w.id,
        )
    }
  }
  for (const list of groups)
    for (let i = 1; i < list.length; i++) {
      const prev = byId(list[i - 1]),
        w = byId(list[i])
      assert.ok((w.x - prev.x) * w.nz - (w.z - prev.z) * w.nx > (prev.fw + w.fw) / 2, 'Overlap near ' + w.id)
    }
  const top = byId(525),
    lower = byId(526)
  assert.equal(top.x, lower.x)
  assert.equal(top.z, lower.z)
  assert.ok(top.y - top.fh / 2 > lower.y + lower.fh / 2)
})
test('New frames are fully inside the plan and have a wall behind both ends', () => {
  for (const f of [1, 2]) {
    const img = PNG.sync.read(readFileSync('public/maps/' + f + '.png'))
    const raster = new Uint8Array(img.width * img.height)
    for (let i = 0; i < raster.length; i++) raster[i] = img.data[4 * i]
    calibrate(f, raster)
    const at = (x, z) => raster[Math.floor((z * 5) / unit) * img.width + Math.floor((x * 5) / unit)]
    for (const w of exhibits.filter(
      (w) =>
        w.zone?.level === f &&
        !w.ceiling &&
        !w.reverse &&
        !w.gate &&
        (w.id >= 500 || [112, 121, 123, 126, 100, 101].includes(w.id)),
    )) {
      for (let k = 0; k <= 10; k++) {
        const d = w.fw * (k / 10 - 0.5)
        const x = w.x + w.nz * d,
          z = w.z - w.nx * d
        // In 613 the wall faces are inset in the thick partitions.
        // The centre of the same raster row must still be in this room.
        if (
          w.kingdom ||
          w.amun ||
          w.salt ||
          w.amarna ||
          w.earlyNew ||
          w.middle ||
          w.thinite ||
          w.naqada ||
          w.marie632 ||
          w.louisXVI ||
          w.turkish ||
          w.grog ||
          w.boudoir ||
          w.antoinette ||
          w.weill ||
          w.guerrand ||
          w.auguste ||
          w.schlichting ||
          w.chevreuse ||
          w.luynes ||
          w.riahiTea ||
          w.porcelain ||
          w.breteuil
        ) {
          assert.equal(at(x, z), w.zone.index)
          assert.equal(at(w.view[0], w.view[1]), w.zone.index)
          continue
        }
        if (w.rothschild) {
          // Visitors must stay outside the cases. Check the actual shelf
          // extent, and check that the viewing position is on the raster.
          const [x0, z0] = rothschildOrigin
          const side = w.s > 0 ? 1 : -1
          const bay = portals617[side === 1 ? 0 : 1]
          assert.equal(at(w.view[0], w.view[1]), w.zone.index)
          const a = side * (x - x0),
            b = z - z0
          if (w.wall === 'first' || w.wall === 'second') {
            assert.ok(
              Math.abs(a - bay.bay) <= bay.glass / 2 && b > south617 && b < south617 + 0.822,
              'case ' + w.id,
            )
          } else {
            assert.ok(a <= bay.back && a > bay.edge + bay.depth && Math.abs(b) < 1.938, 'chamber ' + w.id)
          }
          continue
        }
        if (w.cabinet613) {
          const [cx, cz] = cabinet613Origin
          assert.equal(at(cx, z), w.zone.index, '613 row ' + w.id)
          for (const d of [0, 0.15]) {
            const dz = z - cz + w.nz * d,
              dx = x - cx + w.nx * d
            assert.ok(Math.abs(dx) <= half613 && dz >= 0 && dz <= 4.62, '613 bound ' + w.id)
            if (dz < 1.3) assert.ok(dx < 2.05, 'East door ' + w.id)
          }
          continue
        }
        assert.equal(at(x + w.nx * 0.15, z + w.nz * 0.15), w.zone.index, 'Frame ' + w.id + ' sample ' + k)
        // The iron fireback sits 44 mm in front of the east wall. The
        // 130 mm map cell straddles that wall. Sample the physical face
        // and the fireplace aperture instead of rounding to the cell centre.
        if (w.abondant && w.inv === 'OA 11239') {
          const [cx, cz] = abondantOrigin
          const [sx, sz, hx, hz] = abondantCuts[4]
          assert.ok(0 < cx + half615 - x && cx + half615 - x < unit / 10)
          assert.ok(Math.abs(x - cx - sx) <= hx && Math.abs(z - cz - sz) <= hz)
          assert.equal(at(x - unit / 10, z), w.zone.index, 'Fireback ' + k)
          continue
        }
        if (w.glass) {
          assert.ok(backedByGlassWall(w, x, z), 'Unbacked glass room work ' + w.id)
          continue
        }
        if (w.sept) {
          assert.ok(septSupport(w, x - w.nx * 0.017, z - w.nz * 0.017), 'Backing ' + w.id + ' sample ' + k)
          continue
        }
        // Freestanding pieces do not need a supporting wall.
        if (
          w.piranesi ||
          w.abondant ||
          w.green612 ||
          w.oeben ||
          w.queen610 ||
          w.landau ||
          w.histoire ||
          w.louis ||
          w.bavaria ||
          w.cressent ||
          w.niarchos ||
          w.chagoury ||
          w.dange ||
          w.camondo ||
          w.manege ||
          w.midi ||
          w.ramesside ||
          w.pavillon
        ) {
          assert.equal(at(x, z), w.zone.index)
          continue
        }
        if (w.bust || w.niche) {
          // Freestanding pedestal, with clear floor under both shoulders.
          assert.equal(at(x, z), w.zone.index)
          assert.ok(w.radius >= w.width / 2 && w.y > w.fh / 2)
          continue
        }
        if (w.zone.n === '701' && w.y - w.fh / 2 >= denonHeader.bottom) {
          const { x: cx, z: cz, halfSpan, top } = denonHeader
          assert.ok(w.y + w.fh / 2 < top)
          const along = (x - cx) * w.nz - (z - cz) * w.nx,
            offset = (x - cx) * w.nx + (z - cz) * w.nz
          assert.ok(Math.abs(along) < halfSpan && Math.abs(offset + halfSpan) < 0.13)
          continue
        }
        assert.ok(
          [0.2, 0.32, 0.46, 0.6].some((distance) => !at(x - w.nx * distance, z - w.nz * distance)),
          'Unsupported ' + w.id + ' sample ' + k,
        )
      }
    }
  }
})
