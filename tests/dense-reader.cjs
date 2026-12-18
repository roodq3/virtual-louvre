const { chromium } = require('playwright-core')
const { execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs')
const { createServer } = require('node:http')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const assert = require('node:assert/strict')
;(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'louvre-dense-'))
  const server = createServer((request, response) => {
    if (!['/Louvre.html', '/Louvre-reader.html'].includes(request.url)) return response.writeHead(404).end()
    response.writeHead(200, {
      'Content-Type': 'text/html',
      'Cache-Control': 'no-store',
    })
    response.end(readFileSync(join(dir, request.url.slice(1))))
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const dist = join(dir, 'dist')
    for (const d of ['rooms', 'art', 'views']) mkdirSync(join(dist, d), { recursive: true })
    const bytes = Buffer.concat([
      Buffer.from(Array.from({ length: 65536 }, (_, i) => i % 256)),
      Buffer.from(Array.from({ length: 65536 }, (_, i) => Math.floor(i / 256))),
      Buffer.from('</script>\0\r\n<script>throw Error("test")</script>\x7f1\x7f0\x7f9'),
    ])
    const expected = createHash('sha256').update(bytes).digest('hex')
    const js = `(async () => {
      const img = window.louvreMedia.get('/views/alias.jpg')
      const digest = await crypto.subtle.digest('SHA-256', img)
      document.body.textContent = Array.from(new Uint8Array(digest), x=> x.toString(16).padStart(2,'0')).join('')
    })()`
    for (const [name, data] of Object.entries({
      'art/0.jpg': bytes,
      'views/alias.jpg': bytes,
      'archive.json.gz': Buffer.from([31, 139, 0, 0, 1]),
      'pyramid.svg': '<svg/>',
      'rooms/291846.jpg': Buffer.from([255, 216, 255, 217]),
      'THIRD-PARTY.txt': 'Credits',
      'index.html':
        '<!doctype html><html><head><meta charset="UTF-8"><title>卢浮宫</title><script type="module" src="/a.js"></script></head><body></body></html>',
      'a.js': js,
    }))
      writeFileSync(join(dist, name), data)
    const html = join(dir, 'Louvre.html')
    const run = (file, ...args) =>
      execFileSync(process.execPath, [resolve('scripts/' + file + '.mjs'), ...args], {
        cwd: dir,
        env: { ...process.env, LOUVRE_OUTPUT: html },
      })
    for (const flags of [[], ['--dense'], ['--radix']]) {
      run('portable', '--shared', ...flags)
      run('reader')
      for (const direct of [true, false]) {
        const f = direct ? '/Louvre.html' : '/Louvre-reader.html'
        await page.goto('http://127.0.0.1:' + server.address().port + f)
        if (!direct) await page.locator('#choose-guide').setInputFiles(html)
        await page.waitForFunction((s) => document.body.textContent === s, expected, { timeout: 6000 })
        assert.equal(await page.title(), '卢浮宫')
        assert.deepEqual(errors, [])
      }
      execFileSync(
        process.env.PYTHON || 'python3',
        [
          '-S',
          '-B',
          '-c',
          'from pathlib import Path;from restore_media import restore,sha; restore(Path("Louvre.html"),Path("out"),{"/views/alias.jpg":sha(Path("dist/art/0.jpg").read_bytes())})',
        ],
        { cwd: dir, env: { ...process.env, PYTHONPATH: resolve('scripts') } },
      )
      assert.deepEqual(readFileSync(join(dir, 'out/views/alias.jpg')), bytes)
    }
    console.log(
      'All three offline formats passed for local HTML, shared assets, byte ranges and partial recovery',
    )
  } finally {
    server.close()
    await browser.close()
    rmSync(dir, { recursive: true, force: true })
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
