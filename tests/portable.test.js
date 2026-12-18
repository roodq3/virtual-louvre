import test from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { readFileSync } from 'node:fs'
import { asset } from '../src/core/assets.js'

test('Portable pictures keep raw bytes on both decoding paths and reuse their object URL', async () => {
  const source = readFileSync('scripts/portable.mjs', 'utf8')
  const decoder = source.match(/window.louvreBytes=function\(text\)\{[\s\S]*?\n  \}/)?.[0]
  assert.ok(decoder)
  const input = Uint8Array.from({ length: 1025 }, (_, i) => i % 256)
  const encoded = Buffer.from(input).toString('base64')
  for (const native of [true, false]) {
    const scope = { window: {}, atob }
    runInNewContext(
      'Uint8Array.fromBase64=' +
        (native ? 'text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0))' : 'undefined') +
        ';' +
        decoder,
      scope,
    )
    const data = scope.window.louvreBytes(encoded)
    assert.deepEqual(Array.from(data), Array.from(input))
    const key = '/art/portable-' + native + '.jpg'
    globalThis.louvreMedia = new Map([[key, data]])
    const url = asset(key)
    try {
      assert.equal(asset(key), url)
      assert.equal(globalThis.louvreMedia.size, 0)
      const response = await fetch(url.split('#')[0])
      assert.equal(response.headers.get('Content-Type'), 'image/jpeg')
      assert.deepEqual(new Uint8Array(await response.arrayBuffer()), input)
      assert.equal(asset('/unbundled.jpg'), '/unbundled.jpg')
    } finally {
      URL.revokeObjectURL(url.split('#')[0])
      delete globalThis.louvreMedia
    }
  }
})
