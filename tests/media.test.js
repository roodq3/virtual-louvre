import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { loadMedia, validate } from '../scripts/media.mjs'

const item = {
  path: '/art/50123.jpg',
  mode: 'local',
  credit: 'Example',
  source: 'Test fixture',
  license: 'CC0',
}
test('Media paths, remote origins, digests and credits are checked', () => {
  const m = { ...item, sha256: 'a'.repeat(64) }
  validate(m)
  for (const change of [
    { path: '/art/../0.jpg' },
    { credit: '' },
    { license: '' },
    { source: '' },
    { sha256: 'aa' },
    { mode: 'remote', source: 'https://example.org/media/0.jpg' },
    { mode: 'remote', source: 'https://collections.louvre.fr/ark:/53355/cl010000000' },
  ])
    assert.throws(() => validate({ ...m, ...change }))
})
test('Registration, lookup, replacement, duplicate protection and checksum drift', () => {
  const dir = mkdtempSync(join(tmpdir(), 'museum-media-'))
  const run = (...args) =>
    execFileSync(process.execPath, [resolve('scripts/media.mjs'), ...args], {
      cwd: dir,
      encoding: 'utf8',
      stdio: 'pipe',
    })
  try {
    for (const folder of ['resources/media', 'src', 'public/art'])
      mkdirSync(join(dir, folder), { recursive: true })
    const file = join(dir, 'public/art/50123.jpg')
    writeFileSync(file, 'first')
    writeFileSync(join(dir, 'item.json'), JSON.stringify(item))
    run('put', 'item.json')
    assert.match(run('find', '50123'), /Example/)
    assert.throws(() => run('put', 'item.json'), /Already registered/)
    run('check')
    writeFileSync(file, 'second')
    assert.throws(() => run('check'), /File changed/)
    run('put', 'item.json', '--replace')
    run('check')
    writeFileSync(join(dir, 'src/example.js'), "const path='/art/missing.jpg'")
    assert.throws(() => run('check'), /references/)
    writeFileSync(join(dir, 'src/example.js'), '')
    rmSync(file)
    assert.throws(() => run('check'), /Missing file/)
    const base = join(dir, 'resources/media')
    writeFileSync(join(base, 'duplicate.jsonl'), readFileSync(join(base, 'art/additions.jsonl')))
    assert.throws(() => loadMedia(base), /Duplicate path/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
test('Every numbered exhibit and additional view has a registered image', async () => {
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const { exhibits } = await import('../src/catalog/gallery.js')
  const media = loadMedia()
  const ids = new Set()
  for (const w of exhibits) {
    assert.ok(!ids.has(w.id), 'duplicate exhibit ' + w.id)
    ids.add(w.id)
    assert.ok(media.has('/art/' + w.id + '.jpg'), String(w.id))
  }
  for (const list of Object.values(caseViews))
    for (const v of list) {
      const p = (v.roomPhoto ? '/rooms/' : '/views/') + v.file + '.jpg'
      assert.ok(media.has(p), p)
    }
})
