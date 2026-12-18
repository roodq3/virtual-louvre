import test from 'node:test'
import assert from 'node:assert/strict'
import { dimensionsLabel } from '../src/core/dimensions.js'
import works from '../src/rooms/aigai/aigaiArt.json' with { type: 'json' }

const zh = (a) => a,
  en = (_, b) => b
test('Measurements for all 18 objects in 341 are independent of the display model', () => {
  assert.equal(works.length, 18)
  for (const item of works) {
    for (const translate of [zh, en]) {
      const label = dimensionsLabel(item, translate)
      assert.match(label, /(cm|厘米)$/)
      assert.doesNotMatch(label, /NaN|undefined|±/)
      assert.equal(
        dimensionsLabel({ ...item, width: 99, depth: 77, height: 33, diameter: 44 }, translate),
        label,
      )
    }
  }
  const label = (id, t = zh) =>
    dimensionsLabel(
      works.find((w) => w.id === id),
      t,
    )
  assert.equal(label(1698), '27 × 23.2 cm')
  assert.equal(label(1699), '27.4 × 23 cm')
  assert.equal(label(1707), '103.5 × 83 × 22.5 cm / 93.5 × 79 × 20 cm')
  assert.equal(label(1709), '高 24.8 厘米，直径 35.7 厘米')
  assert.equal(label(1709, en), 'Height 24.8 cm, diameter 35.7 cm')
})

test('Existing labels retain units, single dimensions, hinged pairs and round formats', () => {
  assert.equal(dimensionsLabel({ height: 0.77, width: 0.53 }, en), '77 × 53 cm')
  assert.equal(dimensionsLabel({ height: 0.77 }, zh), '高 77 cm')
  assert.equal(dimensionsLabel({ lower: true, diameter: 0.15 }, en), 'Diameter 15 cm')
  assert.equal(
    dimensionsLabel({ greek: true, height: 0.4, width: 0.325, diameter: 0.325 }, en),
    'Height 40 cm, diameter 32.5 cm',
  )
  assert.equal(dimensionsLabel({ length: 0.295, width: 0.214 }, zh), '长 29.5 × 21.4 cm')
  assert.equal(dimensionsLabel({ lunette: true, width: 0.37 }, zh), '')
  assert.match(dimensionsLabel({ leaves: true }, en), /Each leaf/)
})
