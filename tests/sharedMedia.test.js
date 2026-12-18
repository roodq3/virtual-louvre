import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { runInNewContext } from 'node:vm'

test('The shared edition keeps all names in the reader, page, catalogue and partial restores', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'louvre-test-'))
  const photo = Buffer.from([255, 216, 5, 10, 0, 129, 60, 255, 217])
  const env = { ...process.env, LOUVRE_OUTPUT: 'Louvre.html' }
  const generate = (file, ...args) =>
    execFileSync(process.execPath, [resolve('scripts/' + file + '.mjs'), ...args], { cwd, env })
  try {
    for (const folder of ['art', 'objects', 'rooms'])
      mkdirSync(join(cwd, 'dist', folder), { recursive: true })
    for (const [file, data] of Object.entries({
      'index.html': '<html><body><script type="module" src="/tour.js"></script></body></html>',
      'tour.js': 'export default true',
      'pyramid.svg': '<svg/>',
      'archive.json.gz': Buffer.from([31, 139, 0, 12]),
      'THIRD-PARTY.txt': 'test',
      'art/0.jpg': photo,
      'objects/a.jpg': photo,
      'rooms/291846.jpg': Buffer.concat([photo, Buffer.from([4])]),
      'rooms/x.jpg': photo,
    }))
      writeFileSync(join(cwd, 'dist', file), data)
    for (const option of [[], ['--base64']]) {
      generate('portable', '--shared', ...option)
      const page = readFileSync(join(cwd, 'Louvre.html'), 'latin1')
      assert.equal(page.match(/data-copy="\/art\/0.jpg"/g)?.length, 2)
      // Run the exact inline batch decoder against its resource elements.
      const nodes = [],
        window = {},
        ctx = { window, atob, document: { querySelectorAll: () => nodes } }
      for (const [, attrs, body] of page.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (attrs.includes('data-resource')) {
          const dataset = Object.fromEntries(
            [...attrs.matchAll(/data-(\w+)="([^"]+)"/g)].map(([, k, v]) => [k, v]),
          )
          nodes.push({ dataset, textContent: body, remove() {} })
        } else if (!attrs) {
          runInNewContext(body, ctx)
          nodes.length = 0
        }
      }
      const media = window.louvreMedia
      assert.equal(media.size, 6)
      assert.equal(media.get('/art/0.jpg'), media.get('/objects/a.jpg'))
      media.delete('/art/0.jpg')
      assert.deepEqual(Buffer.from(media.get('/rooms/x.jpg')), photo)
      if (!option.length) {
        generate('reader')
        const file = readFileSync(join(cwd, 'Louvre-reader.html'), 'utf8')
        const index = JSON.parse(file.match(/\)\((\{"\/archive\.json\.gz":.*?\}),\d+,/)[1])
        assert.deepEqual(index['/objects/a.jpg'], index['/art/0.jpg'])
        assert.notDeepEqual(index['/rooms/291846.jpg'], index['/art/0.jpg'])
      }
      const check = String.raw`
from pathlib import Path
from io import BytesIO
from restore_media import media_records, restore, sha
original = Path("Louvre.html")
expected = Path("dist/art/0.jpg").read_bytes()
restore(original, Path("out"), {"/objects/a.jpg": sha(expected)})
assert Path("out/objects/a.jpg").read_bytes() == expected
with original.open("rb") as stream:
    assert dict(media_records(stream))["/rooms/x.jpg"] == expected
for invalid in [b'/missing.jpg',b'/objects/a.jpg',b'/rooms/x.jpg',b'../../other.jpg']:
    damaged = original.read_bytes().replace(b'data-copy="/art/0.jpg"', b'data-copy="'+invalid+b'"', 1)
    try:
        list(media_records(BytesIO(damaged)))
    except ValueError:
        continue
    raise AssertionError("unresolved or cyclic reference was accepted")
`
      execFileSync(process.env.PYTHON || 'python3', ['-S', '-B', '-c', check], {
        cwd,
        env: { ...env, PYTHONPATH: resolve('scripts') },
      })
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})
