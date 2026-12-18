import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { Scene } from 'three'
import { zones, states, onFloor, unit, levels } from '../src/core/palace.js'
import { rooms, navigation } from '../src/core/architecture.js'
import { arrival, doors } from '../src/core/visit.js'
import { exhibits } from '../src/catalog/gallery.js'
import { itineraries } from '../src/ui/trails.js'

test('Every destination can be reached and left on foot using marked changes of space', () => {
  // Build a conservative clearance mask for the same 13 cm cells as the visitor.
  // A 5x5 square contains all 8 collision probes at a pixel centre. Doors do not
  // depend on the catalogue or the map. 711 has a separate local model.
  const graph = new Map(),
    destinations = new Map(),
    ends = new Map(),
    origins = new Map()
  const local = '711'
  graph.set(local, new Set())
  destinations.set(states, local)
  const step = unit / 5
  for (const f of [-1, 0, 1, 2]) {
    const { data, width: W, height: H } = PNG.sync.read(readFileSync('public/maps/' + f + '.png'))
    const N = W * H
    const mask = new Uint8Array(N)
    for (let i = 0; i < N; i++) mask[i] = data[4 * i]
    const cuts = []
    rooms(new Scene(), f, cuts)
    if (f === -1) cuts.push([531 * unit - 9.1, 253.4 * unit - 10.2, 4.15, 4.15])
    for (const w of exhibits)
      if (w.zone?.level === f && w.radius) cuts.push([w.x, w.z, w.radius * 0.93, w.radius * 0.93])
    const nav = navigation(f, mask, cuts)
    const h = new Uint8Array(N),
      ids = new Int32Array(N)
    const skip = f === 1 ? states.index : -1
    for (let i = 2; i < N - 2; i++)
      if (mask[i] && mask[i] !== skip && mask[i - 1] && mask[i + 1] && mask[i - 2] && mask[i + 2]) h[i] = 1
    for (let i = W * 2; i < N - W * 2; i++)
      if (h[i] && h[i - W] && h[i + W] && h[i - W * 2] && h[i + W * 2]) ids[i] = -1
    for (const [x, y, w, d] of cuts) {
      for (let j = Math.floor((y - d - 0.23) / step); j <= (y + d + 0.23) / step; j++)
        for (let i = Math.floor((x - w - 0.23) / step); i <= (x + w + 0.23) / step; i++) ids[j * W + i] = 0
    }
    const queue = new Int32Array(N)
    let n = 0
    for (let i = 0; i < N; i++)
      if (ids[i] === -1) {
        let k = 0
        ids[i] = ++n
        queue[k++] = i
        for (let pos = 0; pos < k; pos++) {
          const p = queue[pos]
          for (const b of [p + 1, p - 1, p + W, p - W])
            if (ids[b] === -1) {
              ids[b] = n
              queue[k++] = b
            }
        }
        graph.set(f + '/' + n, new Set())
      }
    const nearby = (x, y, r) => {
      const found = new Set()
      for (let b = Math.floor((y - r) / step); b <= (y + r) / step; b++)
        for (let a = Math.floor((x - r) / step); a <= (x + r) / step; a++)
          if (ids[b * W + a] && Math.hypot((a + 0.5) * step - x, (b + 0.5) * step - y) <= r)
            found.add(f + '/' + ids[b * W + a])
      return found
    }
    const spot = (pose) => [...nearby(pose[0], pose[1], 0.27)][0]
    for (const z of zones) if (z !== states && onFloor(z) === f) destinations.set(z, spot(arrival(z, nav)))
    for (const door of doors) {
      if (door.floor === f) origins.set(door, nearby(door.x, door.y, door.radius))
      if (door.zone !== states && onFloor(door.zone) === f)
        ends.set(door, spot(arrival(door.zone, nav, door.dest)))
    }
  }
  for (const door of doors) {
    const dst = door.zone === states ? local : ends.get(door)
    for (const src of door.floor === null ? [local] : origins.get(door)) if (dst) graph.get(src).add(dst)
  }
  for (const reverse of [false, true]) {
    const visited = new Set([local])
    for (const v of visited) {
      if (reverse) {
        for (const [a, b] of graph) if (b.has(v)) visited.add(a)
      } else for (const next of graph.get(v)) visited.add(next)
    }
    const problems = zones.filter((z) => !visited.has(destinations.get(z)))
    assert.equal(
      problems.length,
      0,
      (reverse ? 'Cannot exit ' : 'Cannot reach ') +
        problems
          .map((z) => z.level + ' / ' + z.n + ' (' + destinations.get(z) + ')')
          .slice(0, 8)
          .join(', '),
    )
  }
})
test('Tours cover every space and every installed exhibit exactly once in their respective lists', () => {
  for (const route of itineraries) for (const stop of route.stops) assert.ok(zones.includes(stop.zone))
  assert.deepEqual(new Set(itineraries[2].stops.map((s) => s.work)), new Set(exhibits))
  assert.deepEqual(new Set(itineraries[3].stops.map((s) => s.zone)), new Set(zones))
  assert.equal(itineraries[2].stops.length, exhibits.length)
  assert.equal(itineraries[3].stops.length, zones.length)
})
