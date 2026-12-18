import test from 'node:test'
import assert from 'node:assert/strict'
import { groundFixtures } from '../src/core/finishes.js'

test('Floor light field respects partial footprints, overlaps, raster edges and the finish channel', () => {
  const field = new Uint8Array(8 * 6 * 2)
  for (let i = 0; i < field.length; i += 2) {
    field[i] = 255
    field[i + 1] = (i * 7) % 256
  }
  field[0] = 0
  const original = field.slice()
  const fixtures = [
    [0.2, 0.2, 0.15, 0.1],
    [0, 0, 0.08, 0.08],
    [0.81, 0.58, 0.085, 0.02],
  ]
  groundFixtures(field, 8, 0.1, fixtures)
  const light = (i, j) => field[(j * 8 + i) * 2]
  assert.equal(light(1, 1), 111)
  assert.equal(light(0, 2), 183)
  assert.equal(light(0, 0), 0)
  assert.equal(light(4, 2), 255)
  assert.ok(light(7, 5) < 255)
  for (let k = 1; k < field.length; k += 2) assert.equal(field[k], original[k])
  const first = field.slice()
  groundFixtures(field, 8, 0.1, fixtures)
  assert.deepEqual(field, first)
})
