const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { createServer } = require('node:http')
const { execFileSync } = require('node:child_process')
;(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'offline-louvre-'))
  const server = createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html')
    res.end(readFileSync(join(dir, 'Louvre.html')))
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
  try {
    const p = await b.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const dist = join(dir, 'dist')
    mkdirSync(dist)
    const data = Buffer.from(Array.from({ length: 256 * 24 }, (_, n) => n % 256))
    const suffix = Buffer.from('</script>\r\n<script>alert(1)</script>\u0000\u001bA')
    const input = Buffer.concat([data, suffix])
    writeFileSync(join(dist, 'a.jpg'), input)
    writeFileSync(
      join(dist, 'index.html'),
      '<!doctype html><meta charset="UTF-8"><title>卢浮宫</title><script type="module" src="/app.js"></script><body></body>',
    )
    writeFileSync(join(dist, 'app.js'), 'document.body.textContent="图像 é 𐀀"')
    writeFileSync(join(dist, 'THIRD-PARTY.txt'), 'Attribution')
    for (const args of [[], ['--base64'], ['--dense', '--shared'], ['--radix', '--shared']]) {
      const html = join(dir, 'Louvre.html')
      execFileSync(process.execPath, [resolve('scripts/portable.mjs'), ...args], {
        cwd: dir,
        env: { ...process.env, LOUVRE_OUTPUT: html },
      })
      await p.goto('http://127.0.0.1:' + server.address().port + '/Louvre.html')
      assert.deepEqual(errors, [])
      await p.waitForFunction(() => document.body.textContent.includes('图像 é 𐀀'), null, { timeout: 6000 })
      assert.equal(await p.title(), '卢浮宫')
      assert.deepEqual(
        await p.evaluate(() => Array.from(window.louvreMedia.get('/a.jpg'))),
        Array.from(input),
      )
      execFileSync(
        'python',
        [
          '-c',
          'import sys,pathlib;sys.path.insert(0,sys.argv[1]);from restore_media import restore,manifest; here=pathlib.Path(".");values=manifest(here/"dist");restore(here/"Louvre.html",here/"recovered",values);assert values==manifest(here/"recovered")',
          resolve('scripts'),
        ],
        { cwd: dir },
      )
    }
    console.log(
      'Browser and source recovery passed for all bytes, HTML delimiters, Unicode and all three formats',
    )
  } finally {
    server.close()
    await b.close()
    rmSync(dir, { recursive: true, force: true })
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
