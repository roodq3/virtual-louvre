// Exercise the visitor's real controls through the adjoining galleries, including
// the two unnumbered stair landings. No teleportation between waypoints.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { Scene } from 'three'
import { findRoom, unit } from '../src/core/palace.js'
import { navigation, rooms } from '../src/core/architecture.js'
import { exhibits } from '../src/catalog/gallery.js'
import { Visitor } from '../src/core/walk.js'
import { arrival } from '../src/core/visit.js'

const image = PNG.sync.read(readFileSync(new URL('../public/maps/1.png', import.meta.url)))
const mask = new Uint8Array(image.width * image.height)
for (let i = 0; i < mask.length; i++) mask[i] = image.data[i * 4]
const cuts = []
rooms(new Scene(), 1, cuts)
for (const w of exhibits.filter((w) => w.zone?.level === 1)) {
  if (w.bust) cuts.push([w.x, w.z, 0.287, 0.287])
  if (w.radius && !w.caryatid) cuts.push([w.x, w.z, w.radius * 0.93, w.radius * 0.93])
}
const nav = navigation(1, mask, cuts)
const visitor = new Visitor()
visitor.clear = nav.pass
// Map-cell spacing is 13 cm. Check cell centres for the breadth-first
// search, then replay each step with the normal 5 cm collision substeps.
const pitch = unit / 5
const chagoury = process.argv.includes('--chagoury')
const decorative = process.argv.includes('--decorative')
const rocaille = process.argv.includes('--rocaille')
const queen = process.argv.includes('--queen')
const cols = chagoury ? 421 : queen ? 360 : rocaille ? 338 : decorative ? 560 : 187,
  rows = chagoury ? 148 : queen ? 158 : rocaille ? 190 : decorative ? 460 : 775
const x0 = (chagoury ? 667 : queen ? 845 : rocaille ? 791 : decorative ? 690 : 714) * unit,
  z0 = (chagoury ? 141 : queen ? 140 : rocaille ? 135 : decorative ? 140 : 213) * unit
const pos = (i) => [x0 + ((i % cols) + 0.5) * pitch, z0 + (Math.floor(i / cols) + 0.5) * pitch]
const index = ([x, z]) => Math.floor((z - z0) / pitch) * cols + Math.floor((x - x0) / pitch)
const open = new Int8Array(rows * cols)
function walk(route) {
  const zones = route.map((n) => findRoom(n, 1))
  const [ox, oz] = pos(index(arrival(zones[0], nav)))
  visitor.go([ox, oz, 0, 0])
  assert.equal(nav.at(ox, oz), zones[0])
  for (const [leg, dest] of zones.slice(1).entries()) {
    const start = index(visitor.pose),
      end = index(arrival(dest, nav))
    const queue = [start],
      parents = new Int32Array(open.length).fill(-1)
    parents[start] = start
    for (let k = 0; k < queue.length && parents[end] === -1; k++) {
      const i = queue[k]
      for (const j of [i + 1, i - 1, i - cols, i + cols]) {
        if (parents[j] !== -1 || Math.abs((i % cols) - (j % cols)) > 1) continue
        if (!open[j]) open[j] = nav.pass(...pos(j)) ? 1 : -1
        if (open[j] === 1) {
          parents[j] = i
          queue.push(j)
        }
      }
    }
    assert.ok(parents[end] >= 0, 'No path to ' + dest.key)
    const reverse = []
    for (let i = end; i !== start; i = parents[i]) reverse.push(i)
    visitor.keys.add('KeyW')
    const via = new Set()
    for (const i of reverse.reverse()) {
      const [x, z] = pos(i)
      visitor.yaw = Math.atan2(visitor.x - x, visitor.z - z)
      visitor.move(pitch / 2.52, 1)
      const posZone = nav.at(visitor.x, visitor.z)
      if (posZone && posZone !== zones[leg] && posZone !== dest) via.add(posZone.n || posZone.id)
      assert.ok(Math.hypot(x - visitor.x, z - visitor.z) < 1e-6, 'Blocked at ' + [x, z])
    }
    assert.equal(nav.at(visitor.x, visitor.z), dest)
    if (chagoury) assert.equal(via.size, 0, "Each leg must cross only one threshold")
    console.log(
      zones[leg].key,
      '→',
      dest.key,
      reverse.length,
      'forward steps',
      ...(via.size ? ['via', ...via] : []),
    )
  }
}
if (chagoury) walk([526, 606, 605, 606, 526])
else if (queen) walk([622, 623, 624, 625, 626, 627, 628, 627, 632, 627, 631, 630, 629, 623])
else if (rocaille) walk([614, 615, 616, 617, 619, 618, 620, 617, 616, 621, 622])
else if (decorative) walk([601, 602, 603, 604, 605, 606, 605, 607, 608, 609, 610, 611, 614, 613, 612, 609])
else walk([660, 662, 663, 232197, 600, 232197, 601])
