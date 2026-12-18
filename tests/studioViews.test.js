import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { radixPack } from '../scripts/portable.mjs'
import { readPlate } from '../scripts/studioViews.mjs'

const bytes = Buffer.from(Array.from({ length: 1024 }, (_, i) => i & 255))
const digest = createHash('sha256').update(bytes).digest('hex')
const packed = radixPack(bytes)
const entry = [3, bytes.length, packed.length, digest]
const url = '/views/cl010000001-2.jpg'

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'studio-views-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(join(dir, 'Louvre.html'), Buffer.concat([Buffer.from('abc'), packed, Buffer.from('xyz')]))
  mkdirSync(join(dir, '.progress'))
  writeFileSync(join(dir, '.progress/packed-views.json'), JSON.stringify({ [url]: entry }))
  return dir
}

test('Studio range decoding rejects invalid metadata, truncated reads and digest mismatches', (t) => {
  const file = join(fixture(t), 'Louvre.html')
  assert.deepEqual(readPlate(file, entry), bytes)
  assert.throws(() => readPlate(file, [-1, ...entry.slice(1)]), /metadata/)
  assert.throws(() => readPlate(file, [3, 1, 1 << 26, digest]), /metadata/)
  assert.throws(() => readPlate(file, [8, ...entry.slice(1)]), /Incomplete/)
  assert.throws(() => readPlate(file, [...entry.slice(0, 3), '0'.repeat(64)]), /digest/)
})

test('A compact studio serves the same bytes in development and static builds without overwriting files', (t) => {
  // The optional index is read from cwd on import. Run outside the project's real cache.
  const cwd = fixture(t)
  const module = new URL('../scripts/studioViews.mjs', import.meta.url).href
  const program = `
    import assert from 'node:assert/strict'
    import { readFileSync, writeFileSync } from 'node:fs'
    import { readPublic, studioViews, writeViews } from '${module}'
    const url = '${url}'
    const original = readPublic(url)
    assert.equal(original.length, ${bytes.length})
    for (const attach of [studioViews.configureServer, studioViews.configurePreviewServer]) {
      let handle
      attach({ middlewares: { use(fn) { handle = fn } } })
      for (const method of ['GET', 'HEAD']) {
        let ended = false
        handle({ method, url: url + '?v=1' }, {
          writeHead(status, headers) {
            assert.equal(status, 200)
            assert.equal(headers['Content-Length'], original.length)
            assert.equal(headers['Content-Type'], 'image/jpeg')
          },
          end(data) {
            ended = true
            assert.deepEqual(data, method === 'GET' ? original : undefined)
          }
        }, () => assert.fail('view bypassed'))
        assert.ok(ended)
      }
      for (const req of [{ method:'POST', url }, { method:'GET', url: '/unknown' }]) {
        let next = false
        handle(req, {}, () => { next = true })
        assert.ok(next)
      }
    }
    studioViews.writeBundle({dir: 'dist'})
    writeViews('dist')
    assert.deepEqual(readFileSync('dist' + url), original)
    writeFileSync('dist' + url, 'different')
    assert.throws(() => writeViews('dist'), /Different photo/)
    assert.equal(readFileSync('dist' + url, 'utf8'), 'different')
  `
  execFileSync(process.execPath, ['--input-type=module', '-e', program], { cwd })
})
