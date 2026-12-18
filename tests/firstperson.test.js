import test from 'node:test'
import assert from 'node:assert/strict'
import { Visitor, allowed } from '../src/core/walk.js'
import { threshold, throughStates, nearest } from '../src/core/visit.js'
import { unit } from '../src/core/palace.js'
import { room } from '../src/catalog/gallery.js'

test('Mouse points to the right and up, movement is level, responsive and independent of pitch and frame rate', () => {
  const v = new Visitor()
  v.clear = () => true
  v.look(100, -80)
  assert.ok(v.yaw < 0 && v.pitch > 0)
  for (const frames of [5, 30, 120])
    for (const diagonal of [false, true]) {
      v.go([0, 0, -Math.PI / 2, 1.51])
      v.keys.add('KeyW')
      if (diagonal) v.keys.add('KeyD')
      for (let i = 0; i < frames; i++) v.move(1 / frames, 1)
      assert.ok(Math.abs(Math.hypot(v.x, v.z) - 2.52) < 1e-6)
      assert.ok(v.x > 0 && (diagonal ? v.z > 0 : Math.abs(v.z) < 1e-6))
      v.keys.clear()
      const pose = v.pose
      assert.equal(v.move(0.05, 1), false)
      assert.deepEqual(v.pose, pose)
    }
  v.look(24000, -50000)
  assert.ok(v.pitch < Math.PI / 2 && v.pitch > 1.569)
  v.look(-24000, 50000)
  assert.ok(v.pitch > -Math.PI / 2 && v.pitch < -1.569)
  v.stop()
})
test('The Denon entrance follows the north axis and the two Cana aisles lead to opposite sides of the Grande Galerie', () => {
  for (const [x, z, yaw, n] of [
    [0, -4, 0, '701'],
    [-7.24, 18, Math.PI, '712'],
    [7.24, 18, Math.PI, '710'],
  ]) {
    const player = new Visitor()
    player.floor = null
    player.go([x, z, yaw, 0.3])
    player.keys.add('KeyW')
    for (let i = 0; i < 43 && !threshold(player); i++) player.move(0.09, 1)
    assert.equal(threshold(player)?.zone.n, n)
    assert.equal(nearest(player)?.zone.n, n)
  }
  for (const x of [-7, 7]) assert.equal(allowed(x, room.back + 0.42), false)
  assert.equal(allowed(0, room.front - 0.46), false)
  for (const [a, b] of [
    [533, 364.4],
    [532.8, 419],
    [534.5, 419],
  ]) {
    const dest = throughStates({ x: a * unit, z: b * unit, yaw: 0.44, pitch: -0.17 })
    assert.deepEqual(dest.slice(2), [0.44, -0.17])
    assert.ok(allowed(...dest))
    assert.equal(Math.sign(dest[1]), b < 392 ? -1 : 1)
  }
})
