import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { groundVisibility, wallIndex } from '../src/core/wallVisibility.js'

test('Geometry is kept through doorways and through small gaps, including across the angle seam', () => {
  for (const sign of [1, -1]) {
    const x = sign * 2
    const hidden = wallIndex([
      [x, -10, x, -0.001],
      [x, 0.001, x, 10],
    ])(0, 0, 0.15)
    assert.equal(hidden(sign * 12, 0, 1), false)
    assert.equal(hidden(sign * 12, 3, 0.45), true)
    assert.equal(hidden(sign * 12, -3, 0.45), true)
    assert.equal(hidden(sign * 12, 3, 3.01), false)
    assert.equal(hidden(sign * 1, 0, 0.1), false)
    const closed = wallIndex([
      [x, 0, x, -10],
      [x, 0, x, 10],
    ])(0, 0, 0.15)
    assert.equal(closed(sign * 12, 0, 1), true)
    assert.equal(closed(-sign * 12, 0, 1), false)
  }
})

test('Near-plane walls, room corners and overhanging displays remain conservative', () => {
  const walls = [
    [-6, 1, 0, 2],
    [0, 2, 6, 1],
  ]
  assert.equal(wallIndex(walls)(0, 0, 0.14)(0, 7, 1), true)
  assert.equal(wallIndex(walls)(0, 1.92, 0.14)(0, 7, 1), false)
  const s = new T.Scene()
  const g = new T.Group()
  s.add(g)
  g.position.set(0, 1, 9)
  g.rotation.set(0, 0.68, 0)
  const add = (y, h) => {
    const w = new T.Mesh(new T.BoxGeometry(0.7, h, 1), new T.MeshBasicMaterial())
    w.position.y = y
    g.add(w)
    return w
  }
  const behind = add(0, 1),
    high = add(7, 6),
    low = add(0, 2.5)
  const light = new T.DirectionalLight()
  s.add(light)
  const camera = new T.PerspectiveCamera(55, 1.6, 0.08, 80)
  const filter = groundVisibility(s, walls, 9.8)
  camera.position.set(0, 1.6, 0)
  const visible = (o) => camera.layers.test(o.layers)
  filter(camera)
  assert.ok(!visible(behind))
  assert.ok(visible(high) && visible(low) && visible(light))
  assert.ok(behind.layers.isEnabled(0), 'Default picking layer is preserved')
  camera.position.z = 3
  filter(camera)
  assert.ok(visible(behind))
  camera.position.z = 0
  filter(camera)
  assert.ok(!visible(behind))
  camera.position.y = 10
  filter(camera)
  assert.ok(visible(behind))
})

test('Every suppressed circle is screened by an actual wall segment along its entire sampled span', () => {
  let seed = 1
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  let total = 0
  for (let attempt = 0; attempt < 32; attempt++) {
    const walls = Array.from({ length: 18 }, () => {
      const x = random() * 24 - 12,
        z = random() * 24 - 12
      return [x, z, x + random() * 9 - 4.5, z + random() * 9 - 4.5]
    })
    const hidden = wallIndex(walls)(0, 0, 0.2)
    for (let i = 0; i < 200; i++) {
      const d = 5 + random() * 56,
        a = random() * Math.PI * 2,
        r = random() * 2 + 0.05
      if (!hidden(Math.cos(a) * d, Math.sin(a) * d, r)) continue
      total++
      for (let j = -12; j <= 12; j++) {
        const b = a + (j / 12) * Math.asin(r / d)
        const ux = Math.cos(b),
          uz = Math.sin(b)
        assert.ok(
          walls.some(([x, z, endX, endZ]) => {
            const dx = endX - x,
              dz = endZ - z
            const cross = ux * dz - uz * dx
            if (!cross) return false
            const t = (x * dz - z * dx) / cross,
              k = (x * uz - z * ux) / cross
            return t >= 0.2 && t < d - r && k >= 0 && k <= 1
          }),
        )
      }
    }
  }
  assert.ok(total > 1000)
})

test('A concealed plate is requested at the approach, including shader uniforms and shared textures', () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1.6, 0.08, 80)
  const texture = new T.Texture(),
    distant = new T.Texture(),
    unmatched = new T.Texture()
  const loads = [],
    waiting = new Map()
  for (const t of [texture, distant, unmatched]) {
    let pending = true
    waiting.set(t, () => {
      if (pending) loads.push(t)
      pending = false
    })
  }
  for (const [z, map, uniform] of [
    [18, texture, true],
    [20, texture, false],
    [55, distant, false],
  ]) {
    const mat = uniform
      ? new T.ShaderMaterial({ uniforms: { photo: { value: map } } })
      : new T.MeshBasicMaterial({ map })
    const o = new T.Mesh(new T.PlaneGeometry(1, 1), mat)
    o.position.set(0, 1, z)
    scene.add(o)
  }
  const filter = groundVisibility(
    scene,
    [
      [-10, 10, 10, 10],
      [-10, 25, 10, 25],
    ],
    9.8,
    waiting,
  )
  camera.position.set(0, 1.6, 0)
  filter(camera)
  assert.deepEqual(loads, [unmatched])
  camera.position.z = 6
  filter(camera)
  assert.deepEqual(loads, [unmatched, texture])
  camera.position.z = 13
  filter(camera)
  assert.deepEqual(loads, [unmatched, texture])
  camera.position.z = 26
  filter(camera)
  assert.deepEqual(loads, [unmatched, texture, distant])
  camera.position.z = 0
  filter(camera)
  assert.equal(loads.length, 3)
})

test('Room 231 keeps sight in both directions on the east–west axis of the Richelieu galleries', async () => {
  const { physicalWalls } = await import('../src/rooms/apollo/apollo.js')
  const { unit } = await import('../src/core/palace.js')
  const segments = []
  for (const p of physicalWalls(0)) {
    for (let i = 0; i < p.length; i += 2)
      segments.push([p[i], p[i + 1], p[(i + 2) % p.length], p[(i + 3) % p.length]].map((v) => v * unit))
  }
  const from = wallIndex(segments)
  // Follow the axis of the narrow passages past the west door (668–671)
  // and the east door (690–695), at walking speed in both directions.
  for (let x = 658; x <= 702; x += 0.25) {
    const hidden = from(x * unit, 159 * unit, 0.14)
    for (const end of [658, 680, 702]) assert.ok(!hidden(end * unit, 159 * unit, 0.27), x + ' to ' + end)
  }
  const middle = from(680 * unit, 159 * unit, 0.14)
  for (const x of [663, 698]) assert.ok(middle(x * unit, 148 * unit, 0.3))
})
