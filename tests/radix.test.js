import assert from 'node:assert/strict'
import test from 'node:test'
import { radixPack, unradix } from '../scripts/portable.mjs'
import { execFileSync } from 'node:child_process'

test('Base 246 round trips empty and extreme inputs through both CP1252 and byte readers', () => {
  const cp = new TextDecoder('windows-1252')
  const varied = Buffer.from(Array.from({ length: 65536 }, (_, i) => (i * 71 + (i >> 8)) % 256))
  const inputs = [Buffer.alloc(0), Buffer.alloc(1025), Buffer.alloc(100001, 255), varied]
  for (let i = 0; i < 256; i++) inputs.push(Buffer.from([i]), varied.subarray(0, i))
  for (const input of inputs) {
    const code = radixPack(input)
    for (const b of [127, 0, 10, 13, 60, 129, 141, 143, 144, 157]) assert.ok(!code.includes(b))
    assert.ok(code.length <= input.length + 3 + Math.ceil(input.length / 100))
    assert.deepEqual(Buffer.from(unradix(code, input.length)), input)
    assert.deepEqual(Buffer.from(unradix(cp.decode(code), input.length)), input)
  }
  const result = execFileSync(
    'python',
    [
      '-B',
      '-c',
      'import sys;sys.path.insert(0,"scripts");from restore_media import unradix;sys.stdout.buffer.write(unradix(sys.stdin.buffer.read(),65536))',
    ],
    { input: radixPack(varied) },
  )
  assert.deepEqual(result, varied)
})
test('Base 246 rejects illegal header digits, corrupt normalization and trailing digits', () => {
  const input = Buffer.alloc(512, 180)
  const code = radixPack(input)
  for (const j of [0, 1, 2, 3, 211, code.length - 1]) {
    const bad = Buffer.from(code)
    bad[j] = 60
    assert.throws(() => unradix(bad, input.length))
  }
  for (const n of [0, -1, NaN, Infinity, 1.2, 1e14, 511, 513]) assert.throws(() => unradix(code, n))
  assert.throws(() => unradix(code.subarray(1), 512))
  assert.throws(() => unradix(Buffer.concat([code, Buffer.from([1])]), 512))
  assert.throws(() => unradix('x𠮷', 0))
})
