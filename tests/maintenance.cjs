const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { readFileSync, existsSync } = require('node:fs')
const { createServer } = require('node:http')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
  const server = createServer((req, res) => {
    if (req.url !== '/Louvre-maintenance.html') {
      res.writeHead(404)
      res.end()
      return
    }
    // Match opening the standalone file. Its meta tag selects the byte codec.
    res.setHeader('Content-Type', 'text/html')
    res.end(readFileSync('Louvre-maintenance.html'))
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const reviewURL = 'http://127.0.0.1:' + server.address().port + '/Louvre-maintenance.html'
  try {
    const p = await b.newPage({
      viewport: { width: 1280, height: 850 },
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(50000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (r.url().startsWith('http') && r.url() !== reviewURL) errors.push('unexpected remote request')
    })
    await p.goto(reviewURL)
    assert.equal(await p.evaluate(() => document.characterSet), 'windows-1252')
    await p.waitForSelector('nav button')
    assert.equal(await p.locator('nav button').count(), 3127)
    for (const [k, count] of [
      ['installed', 2706],
      ['absent', 421],
      ['changed', 211],
      ['', 3127],
    ]) {
      await p.selectOption('#status', k)
      assert.equal(await p.locator('nav button').count(), count)
    }
    await p.selectOption('#room', '231')
    assert.equal(await p.locator('nav button').count(), 207)
    await p.selectOption('#room', '232')
    assert.equal(await p.locator('nav button').count(), 252)
    await p.selectOption('#room', '619')
    assert.equal(await p.locator('nav button').count(), 18)
    await p.selectOption('#room', '620')
    assert.equal(await p.locator('nav button').count(), 47)
    await p.selectOption('#room', '640')
    assert.equal(await p.locator('nav button').count(), 10)
    await p.selectOption('#room', '639')
    assert.equal(await p.locator('nav button').count(), 5)
    await p.selectOption('#room', '638')
    assert.equal(await p.locator('nav button').count(), 7)
    await p.selectOption('#room', '637')
    assert.equal(await p.locator('nav button').count(), 19)
    await p.selectOption('#room', '636')
    assert.equal(await p.locator('nav button').count(), 13)
    await p.selectOption('#room', '635')
    assert.equal(await p.locator('nav button').count(), 7)
    await p.selectOption('#room', '634')
    assert.equal(await p.locator('nav button').count(), 2)
    await p.selectOption('#room', '633')
    assert.equal(await p.locator('nav button').count(), 12)
    await p.selectOption('#room', '632')
    assert.equal(await p.locator('nav button').count(), 11)
    await p.selectOption('#room', '631')
    assert.equal(await p.locator('nav button').count(), 16)
    await p.selectOption('#room', '630')
    assert.equal(await p.locator('nav button').count(), 9)
    await p.selectOption('#room', '629')
    assert.equal(await p.locator('nav button').count(), 12)
    await p.selectOption('#room', '628')
    assert.equal(await p.locator('nav button').count(), 21)
    await p.selectOption('#room', '627')
    assert.equal(await p.locator('nav button').count(), 22)
    await p.selectOption('#room', '626')
    assert.equal(await p.locator('nav button').count(), 9)
    await p.selectOption('#room', '625')
    assert.equal(await p.locator('nav button').count(), 6)
    await p.selectOption('#room', '624')
    assert.equal(await p.locator('nav button').count(), 1)
    await p.selectOption('#room', '623')
    assert.equal(await p.locator('nav button').count(), 8)
    await p.selectOption('#room', '622')
    assert.equal(await p.locator('nav button').count(), 14)
    await p.selectOption('#room', '621')
    assert.equal(await p.locator('nav button').count(), 2)
    await p.selectOption('#room', '618')
    assert.equal(await p.locator('nav button').count(), 5)
    await p.selectOption('#room', '617')
    assert.equal(await p.locator('nav button').count(), 51)
    await p.selectOption('#room', '616')
    assert.equal(await p.locator('nav button').count(), 43)
    await p.selectOption('#room', '615')
    assert.equal(await p.locator('nav button').count(), 26)
    await p.selectOption('#room', '614')
    assert.equal(await p.locator('nav button').count(), 1)
    await p.selectOption('#room', '613')
    assert.equal(await p.locator('nav button').count(), 26)
    await p.selectOption('#room', '612')
    assert.equal(await p.locator('nav button').count(), 26)
    await p.selectOption('#room', '611')
    assert.equal(await p.locator('nav button').count(), 26)
    await p.selectOption('#room', '610')
    assert.equal(await p.locator('nav button').count(), 28)
    await p.selectOption('#room', '609')
    assert.equal(await p.locator('nav button').count(), 31)
    await p.selectOption('#room', '601')
    await p.selectOption('#status', 'changed')
    assert.equal(await p.locator('nav button').count(), 19)
    await p.selectOption('#status', '')
    await p.selectOption('#room', '602')
    await p.selectOption('#status', 'changed')
    assert.equal(await p.locator('nav button').count(), 19)
    await p.selectOption('#status', '')
    await p.selectOption('#room', '603')
    await p.selectOption('#status', 'changed')
    assert.equal(await p.locator('nav button').count(), 13)
    await p.selectOption('#status', '')
    await p.selectOption('#room', '604')
    await p.selectOption('#status', 'changed')
    assert.equal(await p.locator('nav button').count(), 16)
    await p.selectOption('#status', '')
    await p.selectOption('#room', '605')
    assert.equal(await p.locator('nav button').count(), 16)
    await p.selectOption('#status', 'changed')
    assert.equal(await p.locator('nav button').count(), 10)
    await p.selectOption('#status', '')
    for (const [room, total, installed, inv] of [
      ['325', 3, 3, 'N 384'],
      ['327', 4, 4, 'N 383'],
      ['南楼梯平台', 3, 3, 'RF 4637'],
      ['328', 1, 1, 'AF 13586'],
      ['334', 100, 100, 'E 22768'],
      ['335', 14, 14, 'N 43'],
      ['333', 7, 7, 'N 55'],
      ['336', 13, 13, 'E 32566'],
      ['337', 1, 1, 'N 158'],
      ['338', 3, 3, 'N 131 B'],
      ['345', 5, 5, 'Ma 4715'],
      ['344', 6, 6, 'MND 990'],
      ['339', 4, 4, 'LL 93'],
      ['340', 10, 10, 'LP 1739'],
      ['341', 18, 18, 'Ma 709'],
      ['342', 5, 5, 'Cp 3660'],
      ['343', 13, 13, 'MNC 126'],
      ['346', 18, 10, 'MR 791'],
      ['348', 34, 14, 'MR 1094'],
      ['717', 22, 15, 'INV 584'],
      ['718', 20, 12, 'RF 1944 21'],
    ]) {
      await p.selectOption('#room', room)
      assert.equal(await p.locator('nav button').count(), total)
      await p.selectOption('#status', 'installed')
      assert.equal(await p.locator('nav button').count(), installed)
      await p.fill('#q', inv)
      assert.equal(await p.locator('nav button').count(), 1)
      await p.locator('nav button').first().click()
      await p.waitForFunction(() => document.querySelector('#scene img')?.naturalWidth > 0)
      assert.ok(await p.isVisible('#scene i'))
      assert.match(
        await p.innerText('article'),
        ['325', '327', '328', '334', '南楼梯平台'].includes(room)
          ? /±1\.5/
          : room === '335'
            ? /±0\.9/
            : room === '333'
              ? /±0\.16/
              : room === '336'
                ? /±0\.85/
                : room === '337'
                  ? /±0\.12/
                  : room === '338'
                    ? /±0\.10/
                    : room === '345'
                      ? /±1\.3/
                      : room === '344'
                        ? /±0\.65/
                        : room === '339'
                          ? /±0\.20/
                          : room === '340'
                            ? /±0\.55/
                            : room === '341'
                              ? /±0\.65/
                              : room === '342'
                                ? /±0\.15/
                                : room === '343'
                                  ? /±0\.50/
                                  : room === '346'
                                    ? /±0\.08/
                                    : room === '348'
                                      ? /±0\.5/
                                      : room === '718'
                                        ? /±0\.75/
                                        : /±0\.55/,
      )
      await p.fill('#q', '')
      await p.selectOption('#status', '')
    }
    await p.selectOption('#room', '235')
    assert.equal(await p.locator('nav button').count(), 48)
    await p.locator('nav button').first().click()
    // The review file has a 1500 px preview, or the 2200 px original when
    // ImageMagick is unavailable. The percentage pin must stay on the photo.
    await p.waitForFunction(() => document.querySelector('#scene img')?.naturalWidth > 0)
    const photo = await p.locator('#scene').evaluate((scene) => {
      const img = scene.querySelector('img')
      const marker = scene.querySelector('i')
      const box = img.getBoundingClientRect()
      const dot = marker.getBoundingClientRect()
      return {
        width: img.naturalWidth,
        height: img.naturalHeight,
        dx: (dot.x + dot.width / 2 - box.x) / box.width - parseFloat(marker.style.left) / 100,
        dy: (dot.y + dot.height / 2 - box.y) / box.height - parseFloat(marker.style.top) / 100,
      }
    })
    assert.ok([1500, 2200].includes(photo.width), JSON.stringify(photo))
    assert.ok(Math.abs(photo.dx) < 0.003 && Math.abs(photo.dy) < 0.003, JSON.stringify(photo))
    assert.ok(await p.isVisible('#scene i'))
    await p.selectOption('#room', '707')
    assert.equal(await p.locator('nav button').count(), 5)
    await p.fill('#q', 'INV 6626')
    assert.equal(await p.locator('nav button').count(), 1)
    await p.waitForFunction(() => document.querySelector('#scene img')?.naturalWidth > 0)
    assert.match(await p.innerText('article'), /±1.6/)
    assert.ok(await p.isVisible('#scene i'))
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + 'maint.jpg', quality: 91 })
    const note = '测试备注 <b>ABC</b> 56，误差 ±3'
    await p.fill('#comment', note)
    const result = p.waitForEvent('download')
    await p.click('#save')
    const file = await result
    const path = await file.path()
    assert.deepEqual(JSON.parse(readFileSync(path)), [
      { ark: 'cl010060953', title: await p.innerText('h1'), note },
    ])
    await p.reload()
    await p.selectOption('#status', 'noted')
    assert.equal(await p.inputValue('#comment'), note)
    await p.fill('#comment', '')
    await p.reload()
    await p.setInputFiles('#input', path)
    await p.waitForFunction(() => document.querySelector('#message')?.textContent.includes('已保存'))
    await p.selectOption('#status', 'noted')
    assert.equal(await p.inputValue('#comment'), note)
    assert.equal(await p.locator('nav button').count(), 1)
    assert.ok(!existsSync('public/Louvre-maintenance.html') && !existsSync('dist/Louvre-maintenance.html'))
    assert.deepEqual(errors, [])
    console.log('3127 records, position filters, image pins, local notes, export, reload and restore passed')
  } finally {
    server.close()
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
